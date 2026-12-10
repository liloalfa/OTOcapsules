import type { StoryboardBeat } from '../data/reels';

export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Zephyr' | 'Fenrir';

export interface VoiceOption {
  id: VoiceName;
  label: string;
  stylePrompt: string;
}

export const DEFAULT_VOICE_NAME: VoiceName = 'Puck';

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'Puck',
    label: 'Puck · Joven TikTok / liviana (Recomendada)',
    stylePrompt:
      'Locutor chileno joven de TikTok, tono liviano, cercano y natural, ritmo ágil con pausas expresivas para captar atención y enfatizar datos clave.',
  },
  {
    id: 'Charon',
    label: 'Charon · Masculina sobria (técnica)',
    stylePrompt:
      'Locutor chileno profesional de ingeniería y prevención de riesgos, tono claro, seguro y directo, ritmo ágil para video corto.',
  },
  {
    id: 'Kore',
    label: 'Kore · Femenina clara (profesional)',
    stylePrompt:
      'Locutora chilena profesional, dicción nítida, tono confiable y didáctico, ritmo dinámico para redes sociales.',
  },
  {
    id: 'Zephyr',
    label: 'Zephyr · Didáctica (explicativa)',
    stylePrompt:
      'Voz pedagógica cálida y pausada con énfasis claro en cifras técnicas y sitios web.',
  },
];

export function getDefaultStyleForVoice(voiceName: VoiceName): string {
  return (VOICE_OPTIONS.find((v) => v.id === voiceName) ?? VOICE_OPTIONS[0]).stylePrompt;
}

export interface VoiceCue {
  startSec: number;
  endSec: number;
  spokenPhrase: string;
  visualBadge: string;
  accentHex: string;
  emphasis: 'pulse' | 'alert' | 'pop';
}

export interface VoiceChoreography {
  beatTimingsSec: [number, number, number, number];
  cues: VoiceCue[];
  voiceEnvelope: number[]; // Normalized 0..1 amplitude samples evenly spaced across audioDurationSec
  biasSummary?: string;
}

export interface GeneratedVoiceover {
  url: string;
  blob: Blob;
  script: string;
  voice: VoiceName;
  stylePrompt: string;
  durationSec: number;
  choreography: VoiceChoreography;
  source?: 'tts' | 'upload';
  fileName?: string;
  mimeType?: string;
  detectedTranscript?: string;
}

export const VOICEOVER_END_PADDING_SEC = 0.6;

export function getEffectiveDuration(baseDurationSec: number, voiceover?: GeneratedVoiceover): number {
  if (!voiceover || !Number.isFinite(voiceover.durationSec) || voiceover.durationSec <= 0) {
    return baseDurationSec;
  }
  return Math.max(4, Number((voiceover.durationSec + VOICEOVER_END_PADDING_SEC).toFixed(1)));
}

/**
 * Piecewise-linear time warp that maps real audio playback time -> storyboard scene time
 * so the 4 visual storyboard beats trigger right when the speaker mentions them.
 */
export function warpAudioTimeToSceneTime(
  audioTimeSec: number,
  effectiveDurationSec: number,
  baseDurationSec: number,
  beats: [StoryboardBeat, StoryboardBeat, StoryboardBeat, StoryboardBeat],
  choreography?: VoiceChoreography
): number {
  const clampedAudio = Math.max(0, Math.min(effectiveDurationSec, audioTimeSec));
  if (!choreography || choreography.beatTimingsSec.length !== 4) {
    return (clampedAudio / effectiveDurationSec) * baseDurationSec;
  }

  const audioAnchors = [0, ...choreography.beatTimingsSec, effectiveDurationSec];
  const sceneAnchors = [0, beats[0].sceneSec, beats[1].sceneSec, beats[2].sceneSec, beats[3].sceneSec, baseDurationSec];

  // Ensure monotonic audioAnchors
  for (let i = 1; i < audioAnchors.length; i++) {
    if (audioAnchors[i] <= audioAnchors[i - 1]) {
      audioAnchors[i] = Math.min(effectiveDurationSec, audioAnchors[i - 1] + 0.08);
    }
  }

  for (let i = 0; i < audioAnchors.length - 1; i++) {
    const a0 = audioAnchors[i];
    const a1 = audioAnchors[i + 1];
    if (clampedAudio <= a1 || i === audioAnchors.length - 2) {
      const span = Math.max(0.001, a1 - a0);
      const frac = Math.max(0, Math.min(1, (clampedAudio - a0) / span));
      return sceneAnchors[i] + frac * (sceneAnchors[i + 1] - sceneAnchors[i]);
    }
  }

  return baseDurationSec;
}

export function getVoiceEnergyAt(timeSec: number, voiceover?: GeneratedVoiceover): number {
  const env = voiceover?.choreography?.voiceEnvelope;
  if (!env || env.length === 0 || !voiceover || voiceover.durationSec <= 0) return 0;
  if (timeSec > voiceover.durationSec) return 0;
  const norm = Math.max(0, Math.min(1, timeSec / voiceover.durationSec));
  const exactIdx = norm * (env.length - 1);
  const idx0 = Math.floor(exactIdx);
  const idx1 = Math.min(env.length - 1, idx0 + 1);
  const frac = exactIdx - idx0;
  return env[idx0] * (1 - frac) + env[idx1] * frac;
}

export function getActiveVoiceCue(timeSec: number, voiceover?: GeneratedVoiceover): {
  cue: VoiceCue | null;
  progress: number;
} {
  const cues = voiceover?.choreography?.cues;
  if (!cues || cues.length === 0) return { cue: null, progress: 0 };
  for (const cue of cues) {
    if (timeSec >= cue.startSec && timeSec <= cue.endSec) {
      const span = Math.max(0.2, cue.endSec - cue.startSec);
      return { cue, progress: (timeSec - cue.startSec) / span };
    }
  }
  return { cue: null, progress: 0 };
}

function base64ToWavBlob(base64: string, mimeType = 'audio/wav'): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function parseWavDurationFromBytes(buf: ArrayBuffer): number | null {
  if (buf.byteLength < 44) return null;
  const view = new DataView(buf);
  const byteRate = view.getUint32(28, true);
  if (!byteRate) return null;

  let offset = 12;
  while (offset + 8 <= buf.byteLength) {
    const id =
      String.fromCharCode(view.getUint8(offset)) +
      String.fromCharCode(view.getUint8(offset + 1)) +
      String.fromCharCode(view.getUint8(offset + 2)) +
      String.fromCharCode(view.getUint8(offset + 3));
    const chunkSize = view.getUint32(offset + 4, true);
    if (id === 'data') {
      return chunkSize / byteRate;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  return (buf.byteLength - 44) / byteRate;
}

async function measureAudioDurationSec(blob: Blob): Promise<number> {
  const arrayBuf = await blob.arrayBuffer();
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      try {
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        return decoded.duration;
      } finally {
        await ctx.close().catch(() => undefined);
      }
    }
  } catch {
    // Fallback to WAV header parser
  }
  return parseWavDurationFromBytes(arrayBuf) ?? 14;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de audio.'));
    reader.readAsDataURL(blob);
  });
}

async function extractBrowserAudioMetrics(
  blob: Blob,
  mimeType: 'audio/mp3' | 'audio/wav'
): Promise<{ durationSec: number; voiceEnvelope: number[] }> {
  const arrayBuf = await blob.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

  if (AudioCtx) {
    const ctx = new AudioCtx();
    try {
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      const durationSec = Math.max(1, Number(decoded.duration.toFixed(2)));
      const channel = decoded.getChannelData(0);
      const bucketCount = 48;
      const samplesPerBucket = Math.max(1, Math.floor(channel.length / bucketCount));
      const rawRms: number[] = [];

      for (let b = 0; b < bucketCount; b++) {
        const start = b * samplesPerBucket;
        const end =
          b === bucketCount - 1 ? channel.length : Math.min(channel.length, start + samplesPerBucket);
        let sumSq = 0;
        let count = 0;
        for (let i = start; i < end; i++) {
          const v = channel[i];
          sumSq += v * v;
          count++;
        }
        rawRms.push(count > 0 ? Math.sqrt(sumSq / count) : 0);
      }

      const maxRms = Math.max(0.05, ...rawRms);
      const voiceEnvelope = rawRms.map((v) => Number(Math.min(1, v / maxRms).toFixed(3)));
      return { durationSec, voiceEnvelope };
    } finally {
      await ctx.close().catch(() => undefined);
    }
  }

  const fallbackDur = mimeType === 'audio/wav' ? parseWavDurationFromBytes(arrayBuf) : null;
  return {
    durationSec: fallbackDur ? Number(fallbackDur.toFixed(2)) : 14,
    voiceEnvelope: new Array(48).fill(0.45),
  };
}

export function detectSupportedAudioMime(file: File): 'audio/mp3' | 'audio/wav' | null {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  if (name.endsWith('.mp3') || type === 'audio/mpeg' || type === 'audio/mp3') {
    return 'audio/mp3';
  }
  if (
    name.endsWith('.wav') ||
    type === 'audio/wav' ||
    type === 'audio/x-wav' ||
    type === 'audio/wave'
  ) {
    return 'audio/wav';
  }
  return null;
}

export async function uploadVoiceoverFile(params: {
  file: File;
  scriptHint?: string;
  reelTitle: string;
  storyboardBeats: StoryboardBeat[];
  fallbackVoice?: VoiceName;
  fallbackStyle?: string;
}): Promise<GeneratedVoiceover> {
  const mimeType = detectSupportedAudioMime(params.file);
  if (!mimeType) {
    throw new Error('Formato no soportado. Carga un archivo .mp3 o .wav.');
  }
  if (params.file.size > 10 * 1024 * 1024) {
    throw new Error('El archivo de audio supera el límite de 10 MB.');
  }

  const [{ durationSec, voiceEnvelope }, audioBase64] = await Promise.all([
    extractBrowserAudioMetrics(params.file, mimeType),
    blobToBase64(params.file),
  ]);

  const res = await fetch('/api/choreography', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audioBase64,
      mimeType,
      durationSec,
      voiceEnvelope,
      text: params.scriptHint ?? '',
      reelTitle: params.reelTitle,
      storyboardBeats: params.storyboardBeats,
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    durationSec?: number;
    choreography?: VoiceChoreography;
    detectedTranscript?: string;
    error?: string;
  };

  if (!res.ok || !payload.choreography) {
    throw new Error(payload.error || `Error ${res.status} al analizar el audio cargado.`);
  }

  const url = URL.createObjectURL(params.file);
  const voice = params.fallbackVoice ?? DEFAULT_VOICE_NAME;
  const stylePrompt = params.fallbackStyle ?? getDefaultStyleForVoice(voice);

  return {
    url,
    blob: params.file,
    script: payload.detectedTranscript || params.scriptHint || '',
    voice,
    stylePrompt,
    durationSec: payload.durationSec || durationSec,
    choreography: payload.choreography,
    source: 'upload',
    fileName: params.file.name,
    mimeType,
    detectedTranscript: payload.detectedTranscript,
  };
}

export async function requestVoiceover(params: {
  text: string;
  voiceName: VoiceName;
  style?: string;
  reelTitle?: string;
  storyboardBeats?: StoryboardBeat[];
}): Promise<GeneratedVoiceover> {
  const stylePrompt = (params.style ?? getDefaultStyleForVoice(params.voiceName)).trim();
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: params.text,
      voiceName: params.voiceName,
      style: stylePrompt,
      reelTitle: params.reelTitle,
      storyboardBeats: params.storyboardBeats,
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    audioBase64?: string;
    mimeType?: string;
    durationSec?: number;
    choreography?: VoiceChoreography;
    error?: string;
  };

  if (!res.ok || !payload.audioBase64) {
    throw new Error(payload.error || `Error ${res.status} al generar la locución.`);
  }

  const blob = base64ToWavBlob(payload.audioBase64, payload.mimeType || 'audio/wav');
  const durationSec = payload.durationSec && payload.durationSec > 0
    ? payload.durationSec
    : await measureAudioDurationSec(blob);
  const url = URL.createObjectURL(blob);

  const fallbackBeats: [number, number, number, number] = [
    Number((durationSec * 0.06).toFixed(2)),
    Number((durationSec * 0.3).toFixed(2)),
    Number((durationSec * 0.62).toFixed(2)),
    Number((durationSec * 0.84).toFixed(2)),
  ];

  const choreography: VoiceChoreography = payload.choreography ?? {
    beatTimingsSec: fallbackBeats,
    cues: [],
    voiceEnvelope: [],
  };

  return {
    url,
    blob,
    script: params.text,
    voice: params.voiceName,
    stylePrompt,
    durationSec,
    choreography,
    source: 'tts',
    mimeType: 'audio/wav',
  };
}

export function downloadWavAudio(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
