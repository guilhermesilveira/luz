import assert from "node:assert/strict";
import test from "node:test";
import {
  createNewConceptTips,
  createWritingGuide,
  getLessonLineProgress,
  normalizeLessonCode,
} from "../src/lib/lesson-writing-guide.ts";
import { getLessonStepStartingCode, LUZ_LESSONS, TOTAL_LESSON_STEPS } from "../src/lib/lessons.ts";
import { compileLuz, DEFAULT_VOLUME_AVERAGE_FRAMES, formatLuzError } from "../src/lib/luz-language.ts";

test("compila uma única onda vermelha com as outras cores em zero", () => {
  const result = compileLuz("vermelho = onda(x * 8 + tempo)");

  assert.deepEqual(result.assignedOutputs, ["vermelho"]);
  assert.match(result.fragmentShader, /float verde = 0\.0;/);
  assert.match(result.fragmentShader, /vermelho = \(0\.5 \+ 0\.5 \* sin/);
  assert.match(result.fragmentShader, /vec3\(vermelho, verde, azul\)/);
});

test("aceita variáveis intermediárias e todas as palavras mágicas do currículo", () => {
  const result = compileLuz(`d = distancia(x, y, 0.5, 0.5)
n = ruido(x * 5, y * 5, tempo)
a = angulo(x - 0.5, y - 0.5)
corte = degrau(onda(a), 0.4)
brilho = limite(mistura(d, n, 0.5))
vermelho = maximo(brilho, corte)
verde = minimo(absoluto(a), 1)
azul = onda(d * 20)`);

  assert.equal(result.lineCount, 8);
  assert.deepEqual(result.assignedOutputs, ["vermelho", "verde", "azul"]);
  assert.match(result.fragmentShader, /luzNoise/);
  assert.match(result.fragmentShader, /atan/);
});

test("mostra sugestão amigável para palavra escrita errado", () => {
  assert.throws(
    () => compileLuz("vermelho = ond(x)"),
    (error) => {
      assert.match(formatLuzError(error), /Você quis dizer “onda”/);
      return true;
    },
  );
});

test("não deixa sobrescrever palavras especiais", () => {
  assert.throws(
    () => compileLuz("tempo = 4"),
    (error) => {
      assert.match(formatLuzError(error), /palavra especial/);
      return true;
    },
  );
});

test("aceita comentários e linhas vazias", () => {
  const result = compileLuz(`# meu primeiro desenho

vermelho = onda(x * 8) // listras
azul = vermelho * 0.5`);

  assert.equal(result.lineCount, 2);
});

test("opacidade começa em 1 e alpha funciona como nome técnico alternativo", () => {
  const defaultOpacity = compileLuz("vermelho = 1");
  const alpha = compileLuz(`vermelho = 1
alpha = 0.4`);

  assert.match(defaultOpacity.fragmentShader, /float opacidade = 1\.0;/);
  assert.match(alpha.fragmentShader, /opacidade = 0\.4;/);
  assert.deepEqual(alpha.assignedOutputs, ["vermelho", "opacidade"]);
  assert.match(alpha.fragmentShader, /clamp\(opacidade, 0\.0, 1\.0\)/);
});

test("o currículo tem dezenas de passos e todos compilam", () => {
  assert.ok(TOTAL_LESSON_STEPS >= 50);

  for (const lesson of LUZ_LESSONS) {
    for (const [index, step] of lesson.steps.entries()) {
      assert.doesNotThrow(
        () => compileLuz(step.code),
        `${lesson.title}, passo ${index + 1}: ${step.title}`,
      );
    }
  }
});

test("o primeiro aprendizado segue a progressão aritmética básica", () => {
  assert.deepEqual(
    LUZ_LESSONS[0].steps.slice(0, 6).map((step) => step.code),
    [
      "vermelho = x",
      "vermelho = x * 2",
      "vermelho = x / 2",
      "vermelho = x + 0.1",
      "vermelho = x - 0.1",
      "vermelho = 1 - x",
    ],
  );
});

test("o guia explica como digitar e o significado da divisão", () => {
  const guide = createWritingGuide("vermelho = x / 2");

  assert.deepEqual(guide.lines.map((line) => line.text), [
    "Escreva “vermelho”, depois “=” — que quer dizer “recebe” — e, por último, “x / 2”. Nesta continha, “/” quer dizer “dividido por”.",
  ]);
  assert.match(guide.tips.find((tip) => tip.token === "=").meaning, /recebe/);
  assert.match(guide.tips.find((tip) => tip.token === "/").meaning, /dividido por/);
  assert.equal(guide.tips.find((tip) => tip.token === "/").shortMeaning, "significa “dividido por”");
  assert.match(guide.tips.find((tip) => tip.token === "x").meaning, /esquerda para a direita/);
});

test("todo passo gera instruções e glossário de sintaxe", () => {
  for (const lesson of LUZ_LESSONS) {
    for (const step of lesson.steps) {
      const guide = createWritingGuide(step.code);
      assert.ok(guide.lines.length > 0, `${lesson.title}: ${step.title}`);
      assert.ok(guide.tips.some((tip) => tip.token === "="), `${lesson.title}: ${step.title}`);
    }
  }
});

test("comparação da resposta ignora espaços e letras maiúsculas", () => {
  assert.equal(normalizeLessonCode(" Vermelho = X / 2 "), "vermelho=x/2");
});

test("cada passo destaca somente o conceito que ainda é novo", () => {
  const steps = LUZ_LESSONS[0].steps;

  assert.deepEqual(createNewConceptTips(steps[0].code, []).map((tip) => tip.token), ["=", "x"]);
  assert.deepEqual(createNewConceptTips(steps[1].code, [steps[0].code]).map((tip) => tip.token), ["*"]);
  assert.deepEqual(
    createNewConceptTips(steps[2].code, steps.slice(0, 2).map((step) => step.code)).map((tip) => tip.token),
    ["/"],
  );
});

test("passos de transformação começam com a solução anterior", () => {
  const lesson = LUZ_LESSONS[0];

  assert.equal(getLessonStepStartingCode(lesson, 0), "");
  assert.equal(getLessonStepStartingCode(lesson, 1), lesson.steps[0].code);
  assert.equal(getLessonStepStartingCode(lesson, 2), lesson.steps[1].code);
});

test("passos com uma proposta diferente começam em branco", () => {
  const colors = LUZ_LESSONS.find((lesson) => lesson.slug === "misture-cores");
  const nature = LUZ_LESSONS.find((lesson) => lesson.slug === "crie-natureza");

  assert.equal(getLessonStepStartingCode(colors, 2), "");
  assert.equal(getLessonStepStartingCode(nature, 1), "");
});

test("áudio com média e câmera são entradas simples que começam em zero", () => {
  const media = compileLuz(`vermelho = volumeMedio
verde = camera_luz
azul = camera_azul`);

  assert.match(media.fragmentShader, /uniform float u_volume/);
  assert.match(media.fragmentShader, /uniform float u_volume_medio/);
  assert.match(media.fragmentShader, /uniform sampler2D u_camera/);
  assert.match(media.fragmentShader, /float volume = u_volume/);
  assert.match(media.fragmentShader, /float volumeMedio = u_volume_medio/);
  assert.match(media.fragmentShader, /float volumeMedioTempo = 30\.0/);
  assert.equal(DEFAULT_VOLUME_AVERAGE_FRAMES, 30);
  assert.equal(media.volumeAverageFrames, 30);
  assert.match(media.fragmentShader, /float camera_luz =/);
  assert.ok(LUZ_LESSONS.some((lesson) => lesson.input === "audio"));
  assert.ok(LUZ_LESSONS.some((lesson) => lesson.input === "camera"));
  assert.ok(
    LUZ_LESSONS.find((lesson) => lesson.input === "audio")?.steps.every((step) =>
      step.code.includes("volumeMedio"),
    ),
  );
});

test("volumeMedioTempo muda a janela da média com uma continha simples", () => {
  const configured = compileLuz(`volumeMedioTempo = 30 * 2
vermelho = volumeMedio`);

  assert.equal(configured.volumeAverageFrames, 60);
  assert.match(configured.fragmentShader, /volumeMedioTempo = 60\.0/);
  assert.throws(
    () => compileLuz(`volumeMedioTempo = tempo
vermelho = volumeMedio`),
    /apenas uma continha com números/,
  );
});

test("rastro guarda uma intensidade global entre zero e quase um", () => {
  const trail = compileLuz(`rastro = 0.98
vermelho = onda(tempo)`);

  assert.equal(trail.trailAmount, 0.98);
  assert.match(trail.fragmentShader, /rastro = 0\.98/);
  assert.equal(compileLuz("vermelho = 1").trailAmount, 0);
  assert.throws(() => compileLuz(`rastro = 1
vermelho = 1`), /entre 0 e 0\.99/);
});

test("a aula de rastro vem depois do mouse e reaparece em aulas posteriores", () => {
  const mouseIndex = LUZ_LESSONS.findIndex((lesson) => lesson.slug === "siga-o-mouse");
  const keyboardIndex = LUZ_LESSONS.findIndex((lesson) => lesson.slug === "use-o-teclado");
  const trailIndex = LUZ_LESSONS.findIndex((lesson) => lesson.slug === "deixe-rastros");

  assert.equal(keyboardIndex, mouseIndex + 1);
  assert.equal(trailIndex, keyboardIndex + 1);
  assert.ok(LUZ_LESSONS[trailIndex].steps.some((step) => step.code.includes("rastro =")));
  assert.ok(
    LUZ_LESSONS.slice(trailIndex + 1).filter((lesson) =>
      lesson.steps.some((step) => step.code.includes("rastro =")),
    ).length >= 3,
  );
});

test("espaço e setas chegam ao shader como valores de zero ou um", () => {
  const keyboard = compileLuz(`vermelho = espaco
verde = seta_cima + seta_baixo
azul = seta_esquerda + seta_direita`);

  assert.match(keyboard.fragmentShader, /uniform float u_space/);
  assert.match(keyboard.fragmentShader, /uniform vec4 u_arrows/);
  assert.match(keyboard.fragmentShader, /float espaco = u_space/);
  assert.ok(LUZ_LESSONS.some((lesson) => lesson.slug === "use-o-teclado"));
});

test("fórmulas longas revelam somente a próxima linha necessária", () => {
  const target = `vermelho = x

verde = y
azul = 1 - x`;
  const start = getLessonLineProgress(target, "");
  const second = getLessonLineProgress(target, "vermelho = x");
  const wrong = getLessonLineProgress(target, `vermelho = x
verde = x`);
  const complete = getLessonLineProgress(target, target);

  assert.equal(start.currentLine, "vermelho = x");
  assert.equal(start.totalLines, 3);
  assert.equal(second.currentLine, "verde = y");
  assert.equal(second.currentLineIndex, 1);
  assert.equal(wrong.currentLine, "verde = y");
  assert.equal(complete.currentLine, "azul = 1 - x");
  assert.equal(complete.isComplete, true);
});
