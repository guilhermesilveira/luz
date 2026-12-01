export type WritingGuide = {
  lines: Array<{
    name: string;
    expression: string;
    text: string;
  }>;
  tips: Array<{
    token: string;
    meaning: string;
    shortMeaning: string | null;
  }>;
};

const TOKEN_MEANINGS: Record<string, string> = {
  vermelho: "é a quantidade de luz vermelha, de 0 até 1.",
  verde: "é a quantidade de luz verde, de 0 até 1.",
  azul: "é a quantidade de luz azul, de 0 até 1.",
  opacidade: "diz quanto a luz aparece: 0 é invisível e 1 é totalmente visível.",
  alpha: "é o nome técnico que shaders usam para opacidade.",
  x: "é a posição da esquerda para a direita: começa em 0 e termina em 1.",
  y: "é a posição de baixo para cima: começa em 0 e termina em 1.",
  tempo: "é um número que não para de crescer enquanto a animação roda.",
  mouse_x: "é a posição do mouse ou dedo da esquerda para a direita.",
  mouse_y: "é a posição do mouse ou dedo de baixo para cima.",
  espaco: "vale 1 enquanto a barra de espaço está apertada e 0 quando está solta.",
  seta_esquerda: "vale 1 enquanto a seta para a esquerda está apertada e 0 quando está solta.",
  seta_direita: "vale 1 enquanto a seta para a direita está apertada e 0 quando está solta.",
  seta_cima: "vale 1 enquanto a seta para cima está apertada e 0 quando está solta.",
  seta_baixo: "vale 1 enquanto a seta para baixo está apertada e 0 quando está solta.",
  volume: "é a força do som capturado pelo microfone, de 0 até 1.",
  volumemedio: "é a força média do som nos últimos 30 quadros, de 0 até 1.",
  volumemediotempo: "é a quantidade de quadros usada na média do som: começa em 30.",
  rastro: "guarda um pouco do quadro anterior: 0 apaga tudo e valores perto de 1 demoram para sumir.",
  camera_vermelho: "é a luz vermelha capturada pela câmera neste ponto.",
  camera_verde: "é a luz verde capturada pela câmera neste ponto.",
  camera_azul: "é a luz azul capturada pela câmera neste ponto.",
  camera_luz: "é a claridade média capturada pela câmera neste ponto.",
  onda: "faz um valor ir e voltar suavemente entre 0 e 1.",
  distancia: "mede o espaço entre dois pontos usando quatro valores.",
  limite: "segura um resultado entre 0 e 1.",
  degrau: "compara com um corte e devolve apenas 0 ou 1.",
  ruido: "cria manchas suaves e irregulares parecidas com formas da natureza.",
  angulo: "mede a direção ao redor de um ponto.",
  absoluto: "tira o sinal negativo e deixa o número positivo.",
  minimo: "escolhe o menor entre dois valores.",
  maximo: "escolhe o maior entre dois valores.",
  mistura: "mistura dois valores usando um terceiro valor como medida.",
  "=": "quer dizer “recebe”. O nome da esquerda recebe o resultado da direita.",
  "*": "quer dizer “multiplicado por”. Por exemplo, x * 2 é x multiplicado por 2.",
  "/": "quer dizer “dividido por”. Por exemplo, x / 2 é x dividido por 2.",
  "+": "quer dizer “mais”. Ele soma o valor da direita ao valor da esquerda.",
  "-": "quer dizer “menos”. Ele tira o valor da direita do valor da esquerda.",
  "(": "abre os valores que serão entregues a uma palavra mágica.",
  ")": "fecha os valores entregues à palavra mágica.",
  ",": "separa um valor do próximo dentro dos parênteses.",
};

const TOKEN_PATTERN = /[A-Za-zÀ-ÖØ-öø-ÿ_][A-Za-zÀ-ÖØ-öø-ÿ_0-9]*|\d+(?:\.\d+)?|[=+\-*/(),]/g;

const SHORT_MEANINGS: Record<string, string> = {
  opacidade: "diz quanto a imagem aparece",
  alpha: "é outro nome para opacidade",
  x: "é a posição da esquerda para a direita",
  y: "é a posição de baixo para cima",
  tempo: "é um número que sempre cresce",
  mouse_x: "é a posição horizontal do dedo",
  mouse_y: "é a posição vertical do dedo",
  espaco: "vale 1 quando a barra de espaço está apertada",
  seta_esquerda: "vale 1 quando a seta esquerda está apertada",
  seta_direita: "vale 1 quando a seta direita está apertada",
  seta_cima: "vale 1 quando a seta para cima está apertada",
  seta_baixo: "vale 1 quando a seta para baixo está apertada",
  volume: "é a força do som, de 0 até 1",
  volumemedio: "é a média do som nos últimos 30 quadros",
  volumemediotempo: "é a duração da média: 30 quadros",
  rastro: "faz os quadros anteriores demorarem para sumir",
  camera_vermelho: "é o vermelho capturado pela câmera",
  camera_verde: "é o verde capturado pela câmera",
  camera_azul: "é o azul capturado pela câmera",
  camera_luz: "é a claridade capturada pela câmera",
  onda: "faz o valor ir e voltar",
  distancia: "mede o espaço entre pontos",
  limite: "mantém o valor entre 0 e 1",
  degrau: "escolhe entre 0 e 1",
  ruido: "cria manchas suaves",
  angulo: "mede a direção",
  absoluto: "tira o sinal negativo",
  minimo: "escolhe o menor valor",
  maximo: "escolhe o maior valor",
  mistura: "mistura dois valores",
  "=": "significa “recebe”",
  "*": "significa “multiplicado por”",
  "/": "significa “dividido por”",
  "+": "significa “mais”",
  "-": "significa “menos”",
  "(": "abre os valores",
  ")": "fecha os valores",
  ",": "separa os valores",
};

const OUTPUT_NAMES = new Set(["vermelho", "verde", "azul"]);

function shortMeaningFor(token: string): string | null {
  if (SHORT_MEANINGS[token]) return SHORT_MEANINGS[token];
  if (OUTPUT_NAMES.has(token) || /^\d/.test(token)) return null;
  return "é um nome que guarda um resultado";
}

function meaningFor(token: string): string {
  const known = TOKEN_MEANINGS[token];
  if (known) return known;
  if (/^\d/.test(token)) return "é um número escrito diretamente na continha. Você pode trocá-lo e observar o resultado.";
  return "é um nome criado para guardar o resultado de uma continha e usar depois.";
}

export function createWritingGuide(code: string): WritingGuide {
  const sourceLines = code
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const lines = sourceLines.map((line) => {
    const equalIndex = line.indexOf("=");
    const name = equalIndex >= 0 ? line.slice(0, equalIndex).trim() : line;
    const expression = equalIndex >= 0 ? line.slice(equalIndex + 1).trim() : "";
    const operatorMeanings = [
      expression.includes("*") ? "“*” quer dizer “multiplicado por”" : null,
      expression.includes("/") ? "“/” quer dizer “dividido por”" : null,
      expression.includes("+") ? "“+” quer dizer “mais”" : null,
      expression.includes("-") ? "“−” quer dizer “menos”" : null,
    ].filter(Boolean);
    const operatorText = operatorMeanings.length
      ? ` Nesta continha, ${operatorMeanings.join(" e ")}.`
      : "";
    return {
      name,
      expression,
      text: `Escreva “${name}”, depois “=” — que quer dizer “recebe” — e, por último, “${expression}”.${operatorText}`,
    };
  });

  const seen = new Set<string>();
  const tips = (code.match(TOKEN_PATTERN) ?? [])
    .map((token) => token.toLowerCase())
    .filter((token) => {
      if (seen.has(token)) return false;
      seen.add(token);
      return true;
    })
    .map((token) => ({
      token,
      meaning: meaningFor(token),
      shortMeaning: shortMeaningFor(token),
    }));

  return { lines, tips };
}

export function createNewConceptTips(code: string, previousCodes: string[]) {
  const previousTokens = new Set(
    previousCodes.flatMap((previousCode) => createWritingGuide(previousCode).tips.map((tip) => tip.token)),
  );

  return createWritingGuide(code).tips.filter(
    (tip) => tip.shortMeaning && !previousTokens.has(tip.token),
  );
}

export function normalizeLessonCode(code: string): string {
  return code.replace(/\s+/g, "").toLowerCase();
}

export function getLessonLineProgress(targetCode: string, currentCode: string) {
  const targetLines = targetCode.split("\n").map((line) => line.trim()).filter(Boolean);
  const currentLines = currentCode.split("\n").map((line) => line.trim()).filter(Boolean);
  let completedLineCount = 0;

  while (
    completedLineCount < targetLines.length &&
    normalizeLessonCode(currentLines[completedLineCount] ?? "") ===
      normalizeLessonCode(targetLines[completedLineCount])
  ) {
    completedLineCount += 1;
  }

  const isComplete = normalizeLessonCode(currentCode) === normalizeLessonCode(targetCode);
  const currentLineIndex = Math.min(completedLineCount, Math.max(0, targetLines.length - 1));

  return {
    targetLines,
    completedLineCount,
    currentLineIndex,
    currentLine: targetLines[currentLineIndex] ?? "",
    totalLines: targetLines.length,
    isComplete,
  };
}
