import type { ReelMeta } from '../data/reels';
import {
  getEffectiveDuration,
  VOICEOVER_END_PADDING_SEC,
  type GeneratedVoiceover,
} from './voiceover';

const EXPORT_WIDTH = 1080;
const EXPORT_HEIGHT = 1920;

let cachedEmbeddedFontCssPromise: Promise<string> | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Fetches Google Fonts stylesheet used by the reels and embeds every woff2 file
 * as a data URI so standalone serialized SVGs render the exact vector typography
 * (Plus Jakarta Sans & JetBrains Mono) instead of falling back to system fonts.
 */
async function getEmbeddedSvgFontCss(): Promise<string> {
  if (cachedEmbeddedFontCssPromise) return cachedEmbeddedFontCssPromise;

  cachedEmbeddedFontCssPromise = (async () => {
    try {
      const fontLinks = Array.from(
        document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
      )
        .map((l) => l.href)
        .filter((href) => href.includes('fonts.googleapis.com'));

      if (fontLinks.length === 0) return '';

      const cssTexts = await Promise.all(
        fontLinks.map(async (href) => {
          const res = await fetch(href);
          return res.ok ? res.text() : '';
        })
      );

      let combinedCss = cssTexts.join('\n');
      const urlMatches = Array.from(
        new Set(
          Array.from(combinedCss.matchAll(/url\((https:\/\/[^)]+)\)/g)).map((m) => m[1])
        )
      );

      const urlToDataUri = new Map<string, string>();
      await Promise.all(
        urlMatches.map(async (fontUrl) => {
          try {
            const res = await fetch(fontUrl);
            if (!res.ok) return;
            const buf = await res.arrayBuffer();
            const b64 = arrayBufferToBase64(buf);
            const mime = fontUrl.endsWith('.woff2') ? 'font/woff2' : 'font/ttf';
            urlToDataUri.set(fontUrl, `data:${mime};base64,${b64}`);
          } catch {
            // Keep original URL fallback if fetch fails
          }
        })
      );

      for (const [remoteUrl, dataUri] of urlToDataUri.entries()) {
        combinedCss = combinedCss.split(remoteUrl).join(dataUri);
      }
      return combinedCss;
    } catch {
      return '';
    }
  })();

  return cachedEmbeddedFontCssPromise;
}

async function svgToImage(svgEl: SVGSVGElement, embeddedFontCss: string): Promise<HTMLImageElement> {
  const cloned = svgEl.cloneNode(true) as SVGSVGElement;
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('width', String(EXPORT_WIDTH));
  cloned.setAttribute('height', String(EXPORT_HEIGHT));
  cloned.setAttribute('shape-rendering', 'geometricPrecision');
  cloned.setAttribute('text-rendering', 'geometricPrecision');

  if (embeddedFontCss) {
    const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    styleEl.textContent = embeddedFontCss;
    cloned.insertBefore(styleEl, cloned.firstChild);
  }

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(cloned);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.width = EXPORT_WIDTH;
    img.height = EXPORT_HEIGHT;
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // decode may reject in rare cases even when onload fired; draw anyway
      }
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

function paintSharpFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#F9FAFB';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
}

export async function downloadPngCover(svgEl: SVGSVGElement, filename: string): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas 2D no disponible');

  const fontCss = await getEmbeddedSvgFontCss();
  const img = await svgToImage(svgEl, fontCss);
  paintSharpFrame(ctx, img, canvas.width, canvas.height);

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

  // Native 1:1 1080x1920 resolution (zero downscale blur on crisp SVG vectors & text)
  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas 2D no disponible');

  const fontCss = await getEmbeddedSvgFontCss();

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
    const firstImg = await svgToImage(initialSvg, fontCss);
    paintSharpFrame(ctx, firstImg, canvas.width, canvas.height);
  }

  const fps = 30;
  const frameIntervalMs = 1000 / fps;
  // captureStream(0) + explicit requestFrame() guarantees complete atomic vector paints per frame
  const videoStream = canvas.captureStream(0);
  const videoTrack = videoStream.getVideoTracks()[0] as MediaStreamTrack & {
    requestFrame?: () => void;
  };
  const pushCanvasFrame = () => {
    if (typeof videoTrack?.requestFrame === 'function') {
      videoTrack.requestFrame();
    }
  };

  const combinedStream: MediaStream = audioDest
    ? new MediaStream([...videoStream.getVideoTracks(), ...audioDest.stream.getAudioTracks()])
    : videoStream;

  const mimeCandidates = voiceoverBlob
    ? [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ]
    : [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

  // High bitrate (16 Mbps) keeps high-contrast 1080x1920 vector strokes & small monospace text razor sharp
  const videoBitsPerSecond = 16_000_000;
  const recorder = new MediaRecorder(
    combinedStream,
    mimeType ? { mimeType, videoBitsPerSecond } : { videoBitsPerSecond }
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
    recorder.start(100);
    pushCanvasFrame();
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

        const img = await svgToImage(svgEl, fontCss);
        paintSharpFrame(ctx, img, canvas.width, canvas.height);
        pushCanvasFrame();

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

export interface Mp4ProgressInfo {
  pct: number;
  phase: 'frames' | 'encoding';
}

function packPngFramesChunk(frames: Uint8Array[]): Uint8Array {
  let totalSize = 0;
  for (const f of frames) {
    totalSize += 4 + f.byteLength;
  }
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);
  let offset = 0;
  for (const f of frames) {
    view.setUint32(offset, f.byteLength, true);
    offset += 4;
    out.set(f, offset);
    offset += f.byteLength;
  }
  return out;
}

async function readApiError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data?.error || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Deterministic 30fps frame-by-frame lossless PNG capture -> server-side FFmpeg
 * H.264 High@4.2 yuv420p (CRF 12, BT.709, faststart) + AAC 48kHz 320kbps MP4.
 * Universally compatible with Instagram Reels, Facebook Reels, and LinkedIn.
 */
export async function exportMp4Video(
  reel: ReelMeta,
  renderAtTime: (timeSec: number) => void | Promise<void>,
  getSvgEl: () => SVGSVGElement | null,
  onProgress: (info: Mp4ProgressInfo) => void,
  signal?: AbortSignal,
  voiceover?: GeneratedVoiceover | null
): Promise<void> {
  const fps = 30;
  const exportDurationSec = voiceover
    ? getEffectiveDuration(reel.durationSec, voiceover)
    : reel.durationSec;

  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas 2D no disponible');

  const fontCss = await getEmbeddedSvgFontCss();
  if (signal?.aborted) throw new Error('Exportación cancelada');

  onProgress({ pct: 1, phase: 'frames' });

  const startRes = await fetch('/api/mp4/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fps }),
    signal,
  });
  if (!startRes.ok) {
    throw new Error(await readApiError(startRes, 'No se pudo iniciar la exportación MP4'));
  }
  const { jobId } = (await startRes.json()) as { jobId: string };

  let finished = false;
  try {
    if (voiceover?.blob) {
      const audioContentType =
        voiceover.mimeType === 'audio/mp3' || voiceover.blob.type.includes('mpeg')
          ? 'audio/mpeg'
          : 'audio/wav';
      const audioRes = await fetch(`/api/mp4/audio/${jobId}`, {
        method: 'POST',
        headers: { 'Content-Type': audioContentType },
        body: voiceover.blob,
        signal,
      });
      if (!audioRes.ok) {
        throw new Error(await readApiError(audioRes, 'No se pudo adjuntar la locución al MP4'));
      }
    }

    const totalFrames = Math.max(1, Math.round(exportDurationSec * fps));
    const CHUNK_FRAME_COUNT = 16;
    const CHUNK_MAX_BYTES = 8 * 1024 * 1024;
    let pendingFrames: Uint8Array[] = [];
    let pendingBytes = 0;
    let inFlightUpload: Promise<void> | null = null;

    const flushChunk = async (framesToSend: Uint8Array[]) => {
      if (framesToSend.length === 0) return;
      const packed = packPngFramesChunk(framesToSend);
      const res = await fetch(`/api/mp4/chunk/${jobId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: packed.buffer as ArrayBuffer,
        signal,
      });
      if (!res.ok) {
        throw new Error(await readApiError(res, 'Error enviando cuadros al codificador MP4'));
      }
    };

    for (let i = 0; i < totalFrames; i++) {
      if (signal?.aborted) {
        throw new Error('Exportación cancelada');
      }

      const t = Math.min(exportDurationSec, i / fps);
      await renderAtTime(t);
      const svgEl = getSvgEl();
      if (!svgEl) {
        throw new Error('No se encontró el lienzo SVG para renderizar el cuadro');
      }

      const img = await svgToImage(svgEl, fontCss);
      paintSharpFrame(ctx, img, canvas.width, canvas.height);

      const pngBlob = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, 'image/png')
      );
      if (!pngBlob) {
        throw new Error('No se pudo generar el cuadro PNG');
      }

      const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
      pendingFrames.push(pngBytes);
      pendingBytes += pngBytes.byteLength;

      if (pendingFrames.length >= CHUNK_FRAME_COUNT || pendingBytes >= CHUNK_MAX_BYTES) {
        if (inFlightUpload) {
          await inFlightUpload;
        }
        const batch = pendingFrames;
        pendingFrames = [];
        pendingBytes = 0;
        inFlightUpload = flushChunk(batch);
      }

      onProgress({
        pct: Math.max(2, Math.min(82, Math.round(((i + 1) / totalFrames) * 82))),
        phase: 'frames',
      });
    }

    if (inFlightUpload) {
      await inFlightUpload;
    }
    if (pendingFrames.length > 0) {
      await flushChunk(pendingFrames);
    }

    if (signal?.aborted) {
      throw new Error('Exportación cancelada');
    }

    onProgress({ pct: 86, phase: 'encoding' });

    const suffix = voiceover ? 'con-locucion' : '9x16';
    const baseName = `${String(reel.id).padStart(2, '0')}-${reel.slug}-${suffix}-1080x1920`;

    // Gentle progress pulse while FFmpeg encodes H.264 High Profile
    let encPct = 86;
    const pulseTimer = window.setInterval(() => {
      encPct = Math.min(98, encPct + 2);
      onProgress({ pct: encPct, phase: 'encoding' });
    }, 550);

    let mp4Blob: Blob;
    try {
      const finishRes = await fetch(`/api/mp4/finish/${jobId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: baseName }),
        signal,
      });
      if (!finishRes.ok) {
        throw new Error(await readApiError(finishRes, 'Error al codificar el video MP4'));
      }
      mp4Blob = await finishRes.blob();
    } finally {
      window.clearInterval(pulseTimer);
    }

    finished = true;
    onProgress({ pct: 100, phase: 'encoding' });

    const dlUrl = URL.createObjectURL(mp4Blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `${baseName}.mp4`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
  } finally {
    if (!finished) {
      fetch(`/api/mp4/cancel/${jobId}`, { method: 'DELETE' }).catch(() => undefined);
    }
  }
}
