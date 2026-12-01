"use client";

import { useEffect, useRef } from "react";

type ShaderCanvasProps = {
  fragmentShader: string | null;
  paused: boolean;
  onShaderError: (message: string | null) => void;
  volumeRef?: { current: number };
  volumeAverageRef?: { current: number };
  cameraVideoRef?: { current: HTMLVideoElement | null };
  trailAmount?: number;
};

type RenderTarget = {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
};

type Renderer = {
  gl: WebGL2RenderingContext;
  vertexShader: WebGLShader;
  buffer: WebGLBuffer;
  program: WebGLProgram | null;
  frame: number;
  observer: ResizeObserver;
  startedAt: number;
  pausedAt: number | null;
  pausedDuration: number;
  mouse: [number, number];
  keys: [number, number, number, number, number];
  cameraTexture: WebGLTexture;
  sceneTarget: RenderTarget;
  historyTargets: [RenderTarget, RenderTarget];
  historyIndex: number;
  compositeProgram: WebGLProgram;
  copyProgram: WebGLProgram;
};

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const TRAIL_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform sampler2D u_current;
uniform sampler2D u_previous;
uniform float u_trail;
out vec4 luz_final;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec4 current = texture(u_current, uv);
  vec4 previous = texture(u_previous, uv) * u_trail;
  luz_final = vec4(max(current.rgb, previous.rgb), max(current.a, previous.a));
}`;

const COPY_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform sampler2D u_image;
out vec4 luz_final;

void main() {
  luz_final = texture(u_image, gl_FragCoord.xy / u_resolution);
}`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Não consegui preparar a luz neste navegador.");

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Erro desconhecido no shader.";
    gl.deleteShader(shader);
    throw new Error(message.replace(/^ERROR:\s*/i, ""));
  }

  return shader;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vertexShader: WebGLShader,
  fragmentSource: string,
): WebGLProgram {
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();

  if (!program) {
    gl.deleteShader(fragmentShader);
    throw new Error("Não consegui ligar as cores desta criação.");
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) ?? "Erro desconhecido ao ligar o shader.";
    gl.deleteProgram(program);
    throw new Error(message);
  }

  return program;
}

function createProgram(renderer: Renderer, fragmentSource: string): WebGLProgram {
  return linkProgram(renderer.gl, renderer.vertexShader, fragmentSource);
}

function createRenderTarget(gl: WebGL2RenderingContext): RenderTarget {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  if (!texture || !framebuffer) throw new Error("Não consegui preparar a memória do rastro.");

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  );
  return { texture, framebuffer };
}

function resizeRenderTarget(
  gl: WebGL2RenderingContext,
  target: RenderTarget,
  width: number,
  height: number,
) {
  gl.bindTexture(gl.TEXTURE_2D, target.texture);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    width,
    height,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null,
  );
}

function clearRenderTargets(gl: WebGL2RenderingContext, targets: RenderTarget[]) {
  gl.clearColor(0, 0, 0, 0);
  for (const target of targets) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

export function ShaderCanvas({
  fragmentShader,
  paused,
  onShaderError,
  volumeRef,
  volumeAverageRef,
  cameraVideoRef,
  trailAmount = 0,
}: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const errorCallbackRef = useRef(onShaderError);
  const pausedRef = useRef(paused);
  const trailAmountRef = useRef(trailAmount);

  useEffect(() => {
    errorCallbackRef.current = onShaderError;
  }, [onShaderError]);

  useEffect(() => {
    if (trailAmountRef.current !== trailAmount && rendererRef.current) {
      clearRenderTargets(rendererRef.current.gl, rendererRef.current.historyTargets);
      rendererRef.current.historyIndex = 0;
    }
    trailAmountRef.current = trailAmount;
  }, [trailAmount]);

  useEffect(() => {
    pausedRef.current = paused;
    const renderer = rendererRef.current;
    if (!renderer) return;

    if (paused && renderer.pausedAt === null) {
      renderer.pausedAt = performance.now();
    } else if (!paused && renderer.pausedAt !== null) {
      renderer.pausedDuration += performance.now() - renderer.pausedAt;
      renderer.pausedAt = null;
    }
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });

    if (!gl) {
      errorCallbackRef.current("Este navegador não conseguiu abrir o WebGL2.");
      return;
    }

    let vertexShader: WebGLShader;
    let buffer: WebGLBuffer | null;
    let cameraTexture: WebGLTexture | null;
    let sceneTarget: RenderTarget;
    let historyTargets: [RenderTarget, RenderTarget];
    let compositeProgram: WebGLProgram;
    let copyProgram: WebGLProgram;

    try {
      vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      buffer = gl.createBuffer();
      if (!buffer) throw new Error("Não consegui criar a tela de desenho.");
      cameraTexture = gl.createTexture();
      if (!cameraTexture) throw new Error("Não consegui preparar a imagem da câmera.");
      sceneTarget = createRenderTarget(gl);
      historyTargets = [createRenderTarget(gl), createRenderTarget(gl)];
      compositeProgram = linkProgram(gl, vertexShader, TRAIL_FRAGMENT_SHADER);
      copyProgram = linkProgram(gl, vertexShader, COPY_FRAGMENT_SHADER);
    } catch (error) {
      errorCallbackRef.current(error instanceof Error ? error.message : String(error));
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    gl.bindTexture(gl.TEXTURE_2D, cameraTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255]),
    );

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        resizeRenderTarget(gl, sceneTarget, width, height);
        historyTargets.forEach((target) => resizeRenderTarget(gl, target, width, height));
        clearRenderTargets(gl, historyTargets);
        if (rendererRef.current) rendererRef.current.historyIndex = 0;
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const renderer: Renderer = {
      gl,
      vertexShader,
      buffer,
      program: null,
      frame: 0,
      observer,
      startedAt: performance.now(),
      pausedAt: null,
      pausedDuration: 0,
      mouse: [0.5, 0.5],
      keys: [0, 0, 0, 0, 0],
      cameraTexture,
      sceneTarget,
      historyTargets,
      historyIndex: 0,
      compositeProgram,
      copyProgram,
    };
    rendererRef.current = renderer;

    const prepareFullscreenProgram = (program: WebGLProgram) => {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const position = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    };

    const draw = (now: number) => {
      resize();
      const current = rendererRef.current;

      if (current?.program) {
        const timeNow = pausedRef.current && current.pausedAt !== null ? current.pausedAt : now;
        const elapsed = (timeNow - current.startedAt - current.pausedDuration) / 1000;
        const activeTrail = trailAmountRef.current;
        gl.bindFramebuffer(
          gl.FRAMEBUFFER,
          activeTrail > 0 ? current.sceneTarget.framebuffer : null,
        );
        gl.viewport(0, 0, canvas.width, canvas.height);
        prepareFullscreenProgram(current.program);
        gl.uniform2f(gl.getUniformLocation(current.program, "u_resolution"), canvas.width, canvas.height);
        gl.uniform1f(gl.getUniformLocation(current.program, "u_time"), elapsed);
        gl.uniform2f(
          gl.getUniformLocation(current.program, "u_mouse"),
          current.mouse[0],
          current.mouse[1],
        );
        gl.uniform1f(gl.getUniformLocation(current.program, "u_space"), current.keys[0]);
        gl.uniform4f(
          gl.getUniformLocation(current.program, "u_arrows"),
          current.keys[1],
          current.keys[2],
          current.keys[3],
          current.keys[4],
        );
        gl.uniform1f(
          gl.getUniformLocation(current.program, "u_volume"),
          volumeRef?.current ?? 0,
        );
        gl.uniform1f(
          gl.getUniformLocation(current.program, "u_volume_medio"),
          volumeAverageRef?.current ?? 0,
        );

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, current.cameraTexture);
        const video = cameraVideoRef?.current;
        let cameraWidth = 1;
        let cameraHeight = 1;
        if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0) {
          cameraWidth = video.videoWidth;
          cameraHeight = video.videoHeight;
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            video,
          );
        }
        gl.uniform1i(gl.getUniformLocation(current.program, "u_camera"), 0);
        gl.uniform2f(
          gl.getUniformLocation(current.program, "u_camera_size"),
          cameraWidth,
          cameraHeight,
        );
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        if (activeTrail > 0) {
          const previous = current.historyTargets[current.historyIndex];
          const nextHistoryIndex = current.historyIndex === 0 ? 1 : 0;
          const next = current.historyTargets[nextHistoryIndex];

          gl.bindFramebuffer(gl.FRAMEBUFFER, next.framebuffer);
          prepareFullscreenProgram(current.compositeProgram);
          gl.uniform2f(
            gl.getUniformLocation(current.compositeProgram, "u_resolution"),
            canvas.width,
            canvas.height,
          );
          gl.uniform1f(
            gl.getUniformLocation(current.compositeProgram, "u_trail"),
            activeTrail,
          );
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, current.sceneTarget.texture);
          gl.uniform1i(gl.getUniformLocation(current.compositeProgram, "u_current"), 1);
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, previous.texture);
          gl.uniform1i(gl.getUniformLocation(current.compositeProgram, "u_previous"), 2);
          gl.drawArrays(gl.TRIANGLES, 0, 3);

          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          prepareFullscreenProgram(current.copyProgram);
          gl.uniform2f(
            gl.getUniformLocation(current.copyProgram, "u_resolution"),
            canvas.width,
            canvas.height,
          );
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, next.texture);
          gl.uniform1i(gl.getUniformLocation(current.copyProgram, "u_image"), 1);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          current.historyIndex = nextHistoryIndex;
        }
      }

      renderer.frame = requestAnimationFrame(draw);
    };

    renderer.frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(renderer.frame);
      observer.disconnect();
      if (renderer.program) gl.deleteProgram(renderer.program);
      gl.deleteProgram(renderer.compositeProgram);
      gl.deleteProgram(renderer.copyProgram);
      gl.deleteShader(vertexShader);
      gl.deleteBuffer(buffer);
      gl.deleteTexture(cameraTexture);
      for (const target of [renderer.sceneTarget, ...renderer.historyTargets]) {
        gl.deleteTexture(target.texture);
        gl.deleteFramebuffer(target.framebuffer);
      }
      rendererRef.current = null;
    };
  }, [cameraVideoRef, volumeAverageRef, volumeRef]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;

    if (!fragmentShader) {
      if (renderer.program) renderer.gl.deleteProgram(renderer.program);
      renderer.program = null;
      clearRenderTargets(renderer.gl, renderer.historyTargets);
      renderer.gl.bindFramebuffer(renderer.gl.FRAMEBUFFER, null);
      renderer.gl.clearColor(0, 0, 0, 0);
      renderer.gl.clear(renderer.gl.COLOR_BUFFER_BIT);
      return;
    }

    try {
      const nextProgram = createProgram(renderer, fragmentShader);
      if (renderer.program) renderer.gl.deleteProgram(renderer.program);
      renderer.program = nextProgram;
      clearRenderTargets(renderer.gl, renderer.historyTargets);
      renderer.historyIndex = 0;
      errorCallbackRef.current(null);
    } catch (error) {
      errorCallbackRef.current(
        error instanceof Error ? `A fórmula é válida, mas a luz reclamou: ${error.message}` : String(error),
      );
    }
  }, [fragmentShader]);

  const updateMouse = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    if (!canvas || !renderer) return;

    const bounds = canvas.getBoundingClientRect();
    renderer.mouse = [
      Math.min(1, Math.max(0, (clientX - bounds.left) / bounds.width)),
      Math.min(1, Math.max(0, 1 - (clientY - bounds.top) / bounds.height)),
    ];
  };

  const updateKey = (code: string, pressed: boolean) => {
    const renderer = rendererRef.current;
    if (!renderer) return false;
    const keyIndex: Record<string, number> = {
      Space: 0,
      ArrowLeft: 1,
      ArrowRight: 2,
      ArrowUp: 3,
      ArrowDown: 4,
    };
    const index = keyIndex[code];
    if (index === undefined) return false;
    renderer.keys[index] = pressed ? 1 : 0;
    return true;
  };

  const releaseKeys = () => {
    const renderer = rendererRef.current;
    if (renderer) renderer.keys = [0, 0, 0, 0, 0];
  };

  return (
    <canvas
      ref={canvasRef}
      className="shader-canvas"
      aria-label="Sua criação de luz em movimento; clique para usar espaço e setas"
      tabIndex={0}
      onPointerMove={(event) => updateMouse(event.clientX, event.clientY)}
      onPointerDown={(event) => {
        event.currentTarget.focus();
        event.currentTarget.setPointerCapture(event.pointerId);
        updateMouse(event.clientX, event.clientY);
      }}
      onKeyDown={(event) => {
        if (updateKey(event.code, true)) event.preventDefault();
      }}
      onKeyUp={(event) => {
        if (updateKey(event.code, false)) event.preventDefault();
      }}
      onBlur={releaseKeys}
    />
  );
}
