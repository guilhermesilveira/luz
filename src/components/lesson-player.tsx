"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { getLessonStepStartingCode, LUZ_LESSONS, type LuzLesson } from "@/lib/lessons";
import {
  createNewConceptTips,
  getLessonLineProgress,
  normalizeLessonCode,
} from "@/lib/lesson-writing-guide";
import { compileLuz, DEFAULT_VOLUME_AVERAGE_FRAMES, formatLuzError } from "@/lib/luz-language";
import { LessonMediaInput } from "./lesson-media-input";
import { ShaderCanvas } from "./shader-canvas";

export function LessonPlayer({ lesson }: { lesson: LuzLesson }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [code, setCode] = useState("");
  const [hasEdited, setHasEdited] = useState(false);
  const [shaderError, setShaderError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [formulaCopied, setFormulaCopied] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const celebratedStepsRef = useRef(new Set<string>());
  const volumeRef = useRef(0);
  const volumeAverageRef = useRef(0);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);
  const step = lesson.steps[stepIndex];
  const lessonIndex = LUZ_LESSONS.findIndex((item) => item.slug === lesson.slug);
  const audioLessonIndex = LUZ_LESSONS.findIndex((item) => item.input === "audio");
  const cameraLessonIndex = LUZ_LESSONS.findIndex((item) => item.input === "camera");
  const availableMediaInputs: Array<"audio" | "camera"> = [
    ...(lessonIndex >= audioLessonIndex && audioLessonIndex >= 0 ? ["audio" as const] : []),
    ...(lessonIndex >= cameraLessonIndex && cameraLessonIndex >= 0 ? ["camera" as const] : []),
  ];
  const lineProgress = useMemo(
    () => getLessonLineProgress(step.code, code),
    [code, step.code],
  );
  const remainingLines = lineProgress.totalLines - lineProgress.currentLineIndex - 1;
  const newConceptTips = useMemo(
    () => createNewConceptTips(
      lineProgress.currentLine,
      [
        ...lesson.steps.slice(0, stepIndex).map((item) => item.code),
        ...lineProgress.targetLines.slice(0, lineProgress.currentLineIndex),
      ],
    ),
    [lesson.steps, lineProgress, stepIndex],
  );
  const isEmpty = code.trim().length === 0;
  const previewHint = step.code.includes("espaco") || step.code.includes("seta_")
    ? "Clique na imagem e use espaço ou as setas"
    : step.code.includes("mouse_")
    ? "Mova o mouse ou toque na imagem"
    : lesson.input === "audio"
      ? "Faça um som"
      : lesson.input === "camera"
        ? "Quadrado central da câmera"
        : null;

  const compilation = useMemo(() => {
    if (code.trim().length === 0) {
      return { result: null, error: null };
    }
    try {
      return { result: compileLuz(code), error: null };
    } catch (error) {
      return { result: null, error: formatLuzError(error) };
    }
  }, [code]);

  const currentError = compilation.error ?? shaderError;

  const matchesStep =
    !isEmpty &&
    !currentError &&
    normalizeLessonCode(code) === normalizeLessonCode(step.code);
  const hasCompletedPartOfTarget =
    !matchesStep && lineProgress.totalLines > 1 && lineProgress.completedLineCount > 0;
  const successMessage = matchesStep
    ? `Funcionou! ${step.explanation}`
    : hasCompletedPartOfTarget
      ? `Linha ${lineProgress.completedLineCount} certa! Agora escreva a próxima.`
      : "A fórmula funciona, mas ainda não é a linha proposta.";
  const handleShaderError = useCallback((message: string | null) => {
    setShaderError(message);
  }, []);

  const celebrate = () => {
    const celebrationKey = `${lesson.slug}:${stepIndex}`;
    if (celebratedStepsRef.current.has(celebrationKey)) return;
    celebratedStepsRef.current.add(celebrationKey);

    for (const originX of [0.18, 0.5, 0.82]) {
      void confetti({
        particleCount: 90,
        spread: 88,
        startVelocity: 54,
        gravity: 0.82,
        origin: { x: originX, y: 0.86 },
        colors: ["#c5ff3d", "#ff4f9a", "#6ae4ff", "#ffb347", "#7657ff"],
        disableForReducedMotion: true,
        zIndex: 200,
      });
    }

    const sound = new Audio("/audio/licao-concluida.mp3");
    sound.volume = 0.82;
    void sound.play().catch(() => undefined);
  };

  const changeCode = (nextCode: string) => {
    setCode(nextCode);
    setHasEdited(true);
    setFormulaCopied(false);
    if (normalizeLessonCode(nextCode) === normalizeLessonCode(step.code)) celebrate();
  };

  const copyStepCode = async () => {
    await navigator.clipboard.writeText(lineProgress.currentLine);
    setFormulaCopied(true);
    window.setTimeout(() => setFormulaCopied(false), 1400);
  };

  const loadStep = (nextIndex: number) => {
    const nextStep = lesson.steps[nextIndex];
    if (!nextStep) return;
    setStepIndex(nextIndex);
    setCode(getLessonStepStartingCode(lesson, nextIndex));
    setHasEdited(false);
    setShaderError(null);
    setFormulaCopied(false);
  };

  const toggleFullscreen = async () => {
    if (!previewRef.current) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await previewRef.current.requestFullscreen();
  };

  return (
    <main className="lesson-shell">
      <header className="lesson-topbar">
        <Link className="lesson-brand" href="/">
          <span className="brand-sun" aria-hidden="true">✦</span>
          <span>Luz</span>
        </Link>
        <span className="lesson-current-name">{lesson.title}</span>
        <details className="lesson-menu">
          <summary aria-label="Atividades">
            <span>Atividades</span>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </summary>
          <nav className="lesson-menu-panel" aria-label="Escolher aprendizado">
            <div className="lesson-menu-heading">
              <strong>Aprendizados</strong>
              <small>{LUZ_LESSONS.length} atividades</small>
            </div>
            <div className="lesson-menu-list">
              {LUZ_LESSONS.map((item, index) => (
                <Link
                  key={item.slug}
                  href={`/aprender/${item.slug}`}
                  aria-current={item.slug === lesson.slug ? "page" : undefined}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{item.title}</strong>
                </Link>
              ))}
            </div>
          </nav>
        </details>
      </header>

      <div className="lesson-layout">
        <section className="lesson-copy" aria-label={`${lesson.title}: ${step.title}`}>
          <div className="lesson-task">
            <p className="lesson-instruction">{step.instruction}</p>
            <div className="lesson-task-formula">
              <div className="lesson-formula-heading">
                <span>
                  {lineProgress.isComplete
                    ? "Código completo"
                    : lineProgress.currentLineIndex === 0
                      ? "Monte este código"
                      : "Continue este código"}
                </span>
                {lineProgress.totalLines > 1 && (
                  <small>
                    {lineProgress.isComplete
                      ? `${lineProgress.totalLines} linhas completas`
                      : remainingLines === 0
                        ? `Linha ${lineProgress.totalLines} de ${lineProgress.totalLines} · última linha`
                        : `Linha ${lineProgress.currentLineIndex + 1} de ${lineProgress.totalLines} · ${remainingLines} depois desta`}
                  </small>
                )}
              </div>
              <div className="lesson-formula-code">
                <pre aria-label="Código construído até aqui">
                  <code>
                    {lineProgress.targetLines
                      .slice(0, lineProgress.currentLineIndex + 1)
                      .map((targetLine, index) => (
                        <span
                          className={index < lineProgress.currentLineIndex ? "is-done" : "is-current"}
                          key={`${index}:${targetLine}`}
                        >
                          {targetLine}
                        </span>
                      ))}
                  </code>
                </pre>
                <button
                  type="button"
                  className="lesson-formula-copy"
                  aria-label="Copiar fórmula"
                  title={formulaCopied ? "Copiado!" : "Copiar fórmula"}
                  onClick={() => void copyStepCode()}
                >
                  {formulaCopied ? (
                    <span aria-hidden="true">✓</span>
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <rect x="8" y="8" width="11" height="11" rx="2" />
                      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            {newConceptTips.length > 0 && (
              <p className="lesson-new-concepts">
                <strong>Novidade:</strong>{" "}
                {newConceptTips.map((tip, index) => (
                  <span key={tip.token}>
                    {index > 0 && "; "}<code>{tip.token}</code> {tip.shortMeaning}
                  </span>
                ))}.
              </p>
            )}
            {availableMediaInputs.map((kind) => (
              <LessonMediaInput
                key={kind}
                kind={kind}
                volumeRef={volumeRef}
                volumeAverageRef={volumeAverageRef}
                volumeAverageFrames={compilation.result?.volumeAverageFrames ?? DEFAULT_VOLUME_AVERAGE_FRAMES}
                cameraVideoRef={cameraVideoRef}
              />
            ))}
          </div>

          <div className={`lesson-editor ${currentError ? "has-error" : ""}`}>
            <div className="lesson-editor-field">
              <textarea
                aria-label="Editor da aula"
                value={code}
                onChange={(event) => changeCode(event.target.value)}
                placeholder="Escreva a fórmula aqui…"
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
              />
              <button
                type="button"
                className="lesson-editor-reset"
                aria-label="Resetar editor"
                title="Voltar ao começo deste passo"
                onClick={() => {
                  setCode(getLessonStepStartingCode(lesson, stepIndex));
                  setHasEdited(false);
                  setShaderError(null);
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v5m4-5v5" />
                </svg>
              </button>
            </div>
            {hasEdited && !isEmpty && (
              <div className="lesson-code-status" role="status">
                <span aria-hidden="true">{currentError ? "!" : "✓"}</span>
                {currentError ?? successMessage}
              </div>
            )}
          </div>

          <div className="lesson-navigation">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => loadStep(stepIndex - 1)}
            >
              ← Anterior
            </button>

            {stepIndex < lesson.steps.length - 1 ? (
              <button
                className="lesson-next"
                type="button"
                disabled={!matchesStep}
                onClick={() => loadStep(stepIndex + 1)}
              >
                Próximo <span>→</span>
              </button>
            ) : null}
          </div>
        </section>

        <section className="lesson-visual" aria-label="Resultado da fórmula">
          <div className="lesson-visual-heading">
            <span><i /> SUA LUZ</span>
            {previewHint && <small>{previewHint}</small>}
          </div>
          <div className="lesson-coordinate-frame">
            <span className="lesson-axis lesson-axis-y-one">y=1</span>
            <span className="lesson-axis lesson-axis-y-zero">y=0</span>
            <div className="lesson-preview" ref={previewRef}>
              <ShaderCanvas
                fragmentShader={compilation.result?.fragmentShader ?? null}
                paused={paused}
                onShaderError={handleShaderError}
                volumeRef={volumeRef}
                volumeAverageRef={volumeAverageRef}
                cameraVideoRef={cameraVideoRef}
                trailAmount={compilation.result?.trailAmount ?? 0}
              />
              <div className="canvas-grain" aria-hidden="true" />
              <div className="lesson-preview-actions">
                <button type="button" onClick={() => setPaused((value) => !value)}>
                  {paused ? "▶ Continuar" : "Ⅱ Pausar"}
                </button>
                <button type="button" onClick={toggleFullscreen}>⛶ Tela cheia</button>
              </div>
            </div>
            <span className="lesson-axis lesson-axis-x-zero">x=0</span>
            <span className="lesson-axis lesson-axis-x-one">x=1</span>
          </div>

        </section>
      </div>
    </main>
  );
}
