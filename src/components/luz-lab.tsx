"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { INITIAL_CODE, LUZ_LESSONS, TOTAL_LESSON_STEPS } from "@/lib/lessons";
import { compileLuz, formatLuzError } from "@/lib/luz-language";
import { ShaderCanvas } from "./shader-canvas";

type NumberControl = {
  index: number;
  value: number;
};

function findNumbers(code: string): NumberControl[] {
  return [...code.matchAll(/\b\d+(?:\.\d+)?\b/g)].map((match, index) => ({
    index,
    value: Number(match[0]),
  }));
}

function replaceNumber(code: string, targetIndex: number, nextValue: number): string {
  let currentIndex = 0;
  return code.replace(/\b\d+(?:\.\d+)?\b/g, (value) => {
    if (currentIndex !== targetIndex) {
      currentIndex += 1;
      return value;
    }
    currentIndex += 1;
    return Number(nextValue.toFixed(2)).toString();
  });
}

export function LuzLab() {
  const [code, setCode] = useState(INITIAL_CODE);
  const [paused, setPaused] = useState(false);
  const [shaderError, setShaderError] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const compilation = useMemo(() => {
    try {
      return { result: compileLuz(code), error: null };
    } catch (error) {
      return { result: null, error: formatLuzError(error) };
    }
  }, [code]);

  const numbers = useMemo(() => findNumbers(code), [code]);
  const currentError = compilation.error ?? shaderError;
  const handleShaderError = useCallback((message: string | null) => {
    setShaderError(message);
  }, []);
  const firstLessonHref = `/aprender/${LUZ_LESSONS[0].slug}`;

  const toggleFullscreen = async () => {
    if (!previewRef.current) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await previewRef.current.requestFullscreen();
  };

  return (
    <main className="lab-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Luz, início">
          <span className="brand-sun" aria-hidden="true">✦</span>
          <span>Luz</span>
        </a>
        <div className="topbar-copy">
          <span className="status-dot" />
          Fórmulas que viram mundos
        </div>
        <Link className="quiet-button" href={firstLessonHref}>Começar</Link>
      </header>

      <section className="hero" id="top">
        <div>
          <p className="eyebrow">Laboratório de luz</p>
          <h1>Faça uma continha.<br /><em>Veja ela ganhar vida.</em></h1>
        </div>
        <p className="hero-intro">
          Vermelho, verde e azul começam apagados. Você só precisa escolher uma cor e inventar uma fórmula.
        </p>
      </section>

      <section className="workspace" aria-label="Laboratório de criação">
        <div className="code-panel">
          <div className="panel-heading">
            <div>
              <span className="step-number">1</span>
              <h2>Escreva sua fórmula</h2>
            </div>
            <span className="line-count">
              {compilation.result?.lineCount ?? 0} {compilation.result?.lineCount === 1 ? "criação" : "criações"}
            </span>
          </div>

          <div className={`editor-frame ${currentError ? "has-error" : "is-valid"}`}>
            <div className="editor-dots" aria-hidden="true"><i /><i /><i /></div>
            <textarea
              aria-label="Editor de fórmulas"
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
              }}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
            />
            <div className="editor-status" role="status">
              <span aria-hidden="true">{currentError ? "!" : "✓"}</span>
              {currentError ?? "Tudo certo — sua luz está viva!"}
            </div>
          </div>

          <div className="number-playground">
            <div className="number-title">
              <span>Mexa nos números</span>
              <small>Arraste e observe</small>
            </div>
            <div className="number-controls">
              {numbers.slice(0, 8).map((number) => {
                const isFraction = number.value <= 1;
                const maximum = isFraction ? 1 : Math.max(20, Math.ceil(number.value * 2));
                return (
                  <label key={`${number.index}-${number.value}`}>
                    <span>{number.value}</span>
                    <input
                      aria-label={`Mudar número ${number.value}`}
                      type="range"
                      min="0"
                      max={maximum}
                      step={isFraction ? "0.05" : "1"}
                      value={number.value}
                      onChange={(event) => {
                        setCode((current) => replaceNumber(current, number.index, Number(event.target.value)));
                      }}
                    />
                  </label>
                );
              })}
            </div>
          </div>

          <div className="editor-actions">
            <Link className="remix-button" href={firstLessonHref}>
              Começar <span aria-hidden="true">→</span>
            </Link>
            <button className="reset-button" type="button" onClick={() => setCode(INITIAL_CODE)}>
              Recomeçar
            </button>
          </div>
        </div>

        <div className="preview-column">
          <div className="panel-heading preview-heading">
            <div>
              <span className="step-number">2</span>
              <h2>Veja o resultado</h2>
            </div>
            <span className="live-pill"><i /> AO VIVO</span>
          </div>
          <div className="preview-frame" ref={previewRef}>
            <ShaderCanvas
              fragmentShader={compilation.result?.fragmentShader ?? null}
              paused={paused}
              onShaderError={handleShaderError}
            />
            <div className="canvas-grain" aria-hidden="true" />
            <div className="preview-toolbar">
              <button type="button" onClick={() => setPaused((value) => !value)}>
                <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
                {paused ? "Continuar" : "Pausar"}
              </button>
              <button type="button" onClick={toggleFullscreen}>
                <span aria-hidden="true">⛶</span>
                Tela cheia
              </button>
            </div>
            <div className="mouse-hint">Mova o mouse sobre a luz</div>
          </div>
        </div>
      </section>

      <section className="examples-section" id="aprendizados">
        <div className="section-title">
          <div>
            <p className="eyebrow">Comece por aqui</p>
            <h2>Escolha um aprendizado</h2>
          </div>
          <p>{LUZ_LESSONS.length} aprendizados e {TOTAL_LESSON_STEPS} passos pequenos, do primeiro x até teclado, rastros, som, câmera e opacidade.</p>
        </div>
        <div className="example-grid">
          {LUZ_LESSONS.map((lesson, index) => (
            <Link
              className="example-card"
              key={lesson.slug}
              href={`/aprender/${lesson.slug}`}
              style={{
                "--card-from": lesson.colors[0],
                "--card-to": lesson.colors[1],
              } as React.CSSProperties}
            >
              <span className="example-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="example-orb" aria-hidden="true" />
              <strong>{lesson.title}</strong>
              <small>{lesson.description}</small>
              <span className="lesson-card-meta">{lesson.level} · {lesson.steps.length} passos</span>
              <span className="try-label">Aprender <b>→</b></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="word-bank">
        <div>
          <p className="eyebrow">Palavras mágicas</p>
          <h2>Onze ideias. Infinitas combinações.</h2>
        </div>
        <div className="word-list">
          <span><b>onda</b> faz pulsar</span>
          <span><b>distancia</b> desenha círculos</span>
          <span><b>ruido</b> cria natureza</span>
          <span><b>angulo</b> faz girar</span>
          <span><b>limite</b> segura a luz</span>
          <span><b>degrau</b> recorta formas</span>
          <span><b>opacidade</b> faz sumir e aparecer</span>
          <span><b>volumeMedio</b> reage ao som sem tremer</span>
          <span><b>camera_luz</b> enxerga claro e escuro</span>
          <span><b>rastro</b> guarda o quadro anterior</span>
          <span><b>espaco e setas</b> controlam a luz</span>
        </div>
      </section>

      <footer>
        <span className="brand"><span className="brand-sun" aria-hidden="true">✦</span> Luz</span>
        <p>Feito para descobrir, errar, mudar e tentar de novo.</p>
      </footer>
    </main>
  );
}
