"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type ValueRef<T> = { current: T };

type LessonMediaInputProps = {
  kind: "audio" | "camera";
  volumeRef: ValueRef<number>;
  volumeAverageRef: ValueRef<number>;
  volumeAverageFrames: number;
  cameraVideoRef: ValueRef<HTMLVideoElement | null>;
};

type CameraChoice = {
  deviceId: string;
  label: string;
};

function friendlyMediaError(error: unknown, kind: "audio" | "camera") {
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return `Permita o uso ${kind === "audio" ? "do microfone" : "da câmera"} para brincar com esta atividade.`;
  }
  if (error instanceof DOMException && error.name === "NotFoundError") {
    return `${kind === "audio" ? "Microfone" : "Câmera"} não encontrado neste aparelho.`;
  }
  return `Não consegui ligar ${kind === "audio" ? "o microfone" : "a câmera"}.`;
}

export function LessonMediaInput({
  kind,
  volumeRef,
  volumeAverageRef,
  volumeAverageFrames,
  cameraVideoRef,
}: LessonMediaInputProps) {
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationRef = useRef(0);
  const volumeAverageFramesRef = useRef(volumeAverageFrames);
  const [active, setActive] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volumeDisplay, setVolumeDisplay] = useState(0);
  const [cameras, setCameras] = useState<CameraChoice[]>([]);
  const [selectedCamera, setSelectedCamera] = useState("");

  useEffect(() => {
    volumeAverageFramesRef.current = volumeAverageFrames;
  }, [volumeAverageFrames]);

  const stop = useCallback(() => {
    cancelAnimationFrame(animationRef.current);
    animationRef.current = 0;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (kind === "audio") {
      if (audioContextRef.current) void audioContextRef.current.close();
      audioContextRef.current = null;
      volumeRef.current = 0;
      volumeAverageRef.current = 0;
      setVolumeDisplay(0);
    }
    if (kind === "camera" && cameraVideoRef.current) cameraVideoRef.current.srcObject = null;
    setActive(false);
  }, [cameraVideoRef, kind, volumeAverageRef, volumeRef]);

  const refreshCameras = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    const devices = await navigator.mediaDevices.enumerateDevices();
    const choices = devices
      .filter((device) => device.kind === "videoinput")
      .map((device, index) => ({
        deviceId: device.deviceId,
        label: device.label || `Câmera ${index + 1}`,
      }));
    setCameras(choices);
  }, []);

  useEffect(() => {
    if (kind !== "camera" || !navigator.mediaDevices) return;
    const handleDeviceChange = () => void refreshCameras();
    navigator.mediaDevices.addEventListener("devicechange", handleDeviceChange);
    return () => navigator.mediaDevices.removeEventListener("devicechange", handleDeviceChange);
  }, [kind, refreshCameras]);

  useEffect(() => stop, [stop]);

  const startAudio = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Este navegador não oferece captura de microfone.");
      return;
    }

    stop();
    setRequesting(true);
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
        video: false,
      });
      const context = new AudioContext();
      await context.resume();
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      const recentVolumes: number[] = [];
      let recentVolumeTotal = 0;
      let displayFrame = 0;

      streamRef.current = stream;
      audioContextRef.current = context;
      setActive(true);

      const measure = () => {
        analyser.getByteTimeDomainData(samples);
        let energy = 0;
        for (const sample of samples) {
          const centered = (sample - 128) / 128;
          energy += centered * centered;
        }
        const volume = Math.min(1, Math.sqrt(energy / samples.length) * 6);
        volumeRef.current = volume;
        recentVolumes.push(volume);
        recentVolumeTotal += volume;
        const averageFrames = Math.max(1, Math.min(120, Math.round(volumeAverageFramesRef.current)));
        while (recentVolumes.length > averageFrames) {
          recentVolumeTotal -= recentVolumes.shift() ?? 0;
        }
        const volumeAverage = recentVolumeTotal / recentVolumes.length;
        volumeAverageRef.current = volumeAverage;
        displayFrame += 1;
        if (displayFrame % 4 === 0) setVolumeDisplay(volumeAverage);
        animationRef.current = requestAnimationFrame(measure);
      };
      measure();
    } catch (mediaError) {
      stop();
      setError(friendlyMediaError(mediaError, "audio"));
    } finally {
      setRequesting(false);
    }
  };

  const startCamera = async (deviceId = selectedCamera) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Este navegador não oferece captura de câmera.");
      return;
    }

    stop();
    setRequesting(true);
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: deviceId
          ? { deviceId: { exact: deviceId } }
          : { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      const video = cameraVideoRef.current;
      if (!video) throw new Error("A imagem da câmera ainda não está pronta.");
      video.srcObject = stream;
      await video.play();
      streamRef.current = stream;
      const actualDevice = stream.getVideoTracks()[0]?.getSettings().deviceId ?? deviceId;
      setSelectedCamera(actualDevice);
      setActive(true);
      await refreshCameras();
    } catch (mediaError) {
      stop();
      setError(friendlyMediaError(mediaError, "camera"));
    } finally {
      setRequesting(false);
    }
  };

  if (kind === "audio") {
    return (
      <div className="lesson-media-control">
        <button type="button" onClick={active ? stop : startAudio} disabled={requesting}>
          {requesting ? "Ligando…" : active ? "Desligar microfone" : "Ligar microfone"}
        </button>
        <div className="lesson-volume" aria-label={`Volume ${Math.round(volumeDisplay * 100)}%`}>
          <i style={{ width: `${volumeDisplay * 100}%` }} />
        </div>
        <span>volumeMedio {volumeDisplay.toFixed(2)} · {volumeAverageFrames} quadros</span>
        {error && <p role="alert">{error}</p>}
      </div>
    );
  }

  return (
    <div className="lesson-media-control lesson-camera-control">
      <video ref={cameraVideoRef} muted playsInline aria-hidden="true" />
      <button type="button" onClick={active ? stop : () => void startCamera()} disabled={requesting}>
        {requesting ? "Ligando…" : active ? "Desligar câmera" : "Ligar câmera"}
      </button>
      <label>
        <span>Câmera</span>
        <select
          value={selectedCamera}
          onChange={(event) => {
            const deviceId = event.target.value;
            setSelectedCamera(deviceId);
            if (active) void startCamera(deviceId);
          }}
          disabled={!active || cameras.length === 0}
        >
          {cameras.length === 0 && <option value="">Câmera padrão</option>}
          {cameras.map((camera) => (
            <option value={camera.deviceId} key={camera.deviceId}>{camera.label}</option>
          ))}
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
