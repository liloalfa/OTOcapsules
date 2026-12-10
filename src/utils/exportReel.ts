import type { ReelMeta } from '../data/reels';
import { VOICEOVER_END_PADDING_SEC } from './voiceover';

function svgToImage(svgEl: SVGSVGElement): Promise<HTMLImageElement> {
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgEl);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function downloadPngCover(svgEl: SVGSVGElement, filename: string): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');

  const img = await svgToImage(svgEl);
  ctx.fillStyle = '#F9FAFB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) throw new Error('No se pudo generar la imagen PNG');

  const dlUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = dlUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(dlUrl);
}

export async function exportWebmVideo(
  reel: ReelMeta,
  renderAtTime: (timeSec: number) => void | Promise<void>,
  getSvgEl: () => SVGSVGElement | null,
  onProgress: (pct: number) => void,
  signal?: AbortSignal,
  voiceoverBlob?: Blob | null
): Promise<void> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Tu navegador no soporta grabación MediaRecorder.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');

  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let audioDest: MediaStreamAudioDestinationNode | null = null;
  let exportDurationSec = reel.durationSec;

  if (voiceoverBlob) {
    audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
    const arrayBuf = await voiceoverBlob.arrayBuffer();
    const audioBuf = await audioCtx.decodeAudioData(arrayBuf);
    exportDurationSec = Math.max(
      4,
      Number((audioBuf.duration + VOICEOVER_END_PADDING_SEC).toFixed(2))
    );

    audioDest = audioCtx.createMediaStreamDestination();
    audioSource = audioCtx.createBufferSource();
    audioSource.buffer = audioBuf;
    audioSource.connect(audioDest);
  }

  // Paint initial frame at t = 0 before starting MediaRecorder
  await renderAtTime(0);
  const initialSvg = getSvgEl();
  if (initialSvg) {
    const firstImg = await svgToImage(initialSvg);
    ctx.fillStyle = '#F9FAFB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(firstImg, 0, 0, canvas.width, canvas.height);
  }

  const fps = 30;
  const frameIntervalMs = 1000 / fps;
  const videoStream = canvas.captureStream(fps);
  const combinedStream: MediaStream = audioDest
    ? new MediaStream([...videoStream.getVideoTracks(), ...audioDest.stream.getAudioTracks()])
    : videoStream;

  const mimeCandidates = voiceoverBlob
    ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

  const recorder = new MediaRecorder(
    combinedStream,
    mimeType
      ? { mimeType, videoBitsPerSecond: 4_500_000 }
      : { videoBitsPerSecond: 4_500_000 }
  );

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
    };
    recorder.onerror = () => reject(new Error('Error durante la codificación de video'));
  });

  let videoBlob: Blob;
  try {
    recorder.start();
    const startPerf = performance.now();
    if (audioSource && audioCtx) {
      audioSource.start(audioCtx.currentTime);
    }

    try {
      let nextFramePerf = startPerf;

      while (true) {
        if (signal?.aborted) {
          throw new Error('Exportación cancelada');
        }

        const now = performance.now();
        const elapsedSec = (now - startPerf) / 1000;
        const t = Math.min(exportDurationSec, elapsedSec);

        await renderAtTime(t);
        const svgEl = getSvgEl();
        if (!svgEl) break;

        const img = await svgToImage(svgEl);
        ctx.fillStyle = '#F9FAFB';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        onProgress(Math.min(100, Math.round((t / exportDurationSec) * 100)));

        if (elapsedSec >= exportDurationSec) {
          break;
        }

        nextFramePerf += frameIntervalMs;
        const remainingMs = Math.min(
          nextFramePerf - performance.now(),
          Math.max(0, exportDurationSec * 1000 - (performance.now() - startPerf))
        );
        if (remainingMs > 2) {
          await new Promise((r) => setTimeout(r, remainingMs));
        } else {
          nextFramePerf = performance.now();
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    } finally {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      try {
        audioSource?.stop();
      } catch {
        // ignore if already finished
      }
    }

    videoBlob = await stopped;
  } finally {
    for (const track of combinedStream.getTracks()) {
      track.stop();
    }
    if (audioCtx) {
      await audioCtx.close().catch(() => undefined);
    }
  }

  const dlUrl = URL.createObjectURL(videoBlob);
  const a = document.createElement('a');
  a.href = dlUrl;
  const suffix = voiceoverBlob ? 'con-locucion' : '9x16';
  a.download = `${String(reel.id).padStart(2, '0')}-${reel.slug}-${suffix}.webm`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(dlUrl);
}
