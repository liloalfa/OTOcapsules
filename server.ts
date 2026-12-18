import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

// Standard client for Gemini 4 Hydrogen multimodal audio+script choreography alignment
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for Gemini 3.8 TTS speechMetadata & speechConfig
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface StoryboardBeatInput {
  id: string;
  sceneSec: number;
  label: string;
  hint: string;
}

interface VoiceCueOutput {
  startSec: number;
  endSec: number;
  spokenPhrase: string;
  visualBadge: string;
  accentHex: string;
  emphasis: 'pulse' | 'alert' | 'pop';
}

interface VoiceChoreographyOutput {
  beatTimingsSec: [number, number, number, number];
  cues: VoiceCueOutput[];
  voiceEnvelope: number[];
  biasSummary: string;
}

interface CachedTtsPayload {
  audioBase64: string;
  mimeType: string;
  durationSec: number;
  choreography: VoiceChoreographyOutput;
}

const ttsCache = new Map<string, CachedTtsPayload>();

function extractWavMetrics(wavBuffer: Buffer): { durationSec: number; voiceEnvelope: number[] } {
  const byteRate = wavBuffer.length >= 32 ? wavBuffer.readUInt32LE(28) : 48000;
  let dataStart = 44;
  let dataSize = Math.max(0, wavBuffer.length - 44);

  let offset = 12;
  while (offset + 8 <= wavBuffer.length) {
    const id = wavBuffer.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuffer.readUInt32LE(offset + 4);
    if (id === 'data') {
      dataStart = offset + 8;
      dataSize = Math.min(chunkSize, wavBuffer.length - dataStart);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  const safeByteRate = byteRate > 0 ? byteRate : 48000;
  const durationSec = Math.max(1, Number((dataSize / safeByteRate).toFixed(2)));

  // Extract 48 RMS buckets from 16-bit signed LE PCM samples for real-time audio reactivity
  const bucketCount = 48;
  const totalSamples = Math.floor(dataSize / 2);
  const samplesPerBucket = Math.max(1, Math.floor(totalSamples / bucketCount));
  const rawRms: number[] = [];

  for (let b = 0; b < bucketCount; b++) {
    const startSample = b * samplesPerBucket;
    const endSample = b === bucketCount - 1 ? totalSamples : Math.min(totalSamples, startSample + samplesPerBucket);
    let sumSq = 0;
    let count = 0;
    for (let s = startSample; s < endSample; s++) {
      const byteIdx = dataStart + s * 2;
      if (byteIdx + 1 >= wavBuffer.length) break;
      const sample = wavBuffer.readInt16LE(byteIdx) / 32768;
      sumSq += sample * sample;
      count++;
    }
    rawRms.push(count > 0 ? Math.sqrt(sumSq / count) : 0);
  }

  const maxRms = Math.max(0.05, ...rawRms);
  const voiceEnvelope = rawRms.map((v) => Number(Math.min(1, v / maxRms).toFixed(3)));

  return { durationSec, voiceEnvelope };
}

function sanitizeChoreography(
  raw: Record<string, unknown>,
  durationSec: number,
  voiceEnvelope: number[]
): VoiceChoreographyOutput {
  const rawBeats = Array.isArray(raw.beatTimingsSec) ? raw.beatTimingsSec : [];
  const defaults = [0.06, 0.32, 0.62, 0.84].map((f) => Number((f * durationSec).toFixed(2)));
  const beats: [number, number, number, number] = [
    typeof rawBeats[0] === 'number' && Number.isFinite(rawBeats[0]) ? rawBeats[0] : defaults[0],
    typeof rawBeats[1] === 'number' && Number.isFinite(rawBeats[1]) ? rawBeats[1] : defaults[1],
    typeof rawBeats[2] === 'number' && Number.isFinite(rawBeats[2]) ? rawBeats[2] : defaults[2],
    typeof rawBeats[3] === 'number' && Number.isFinite(rawBeats[3]) ? rawBeats[3] : defaults[3],
  ];

  // Clamp & keep strictly monotonic inside (0.1, durationSec - 0.15)
  const maxBeat = Math.max(1.2, durationSec - 0.15);
  beats[0] = Number(Math.max(0.1, Math.min(maxBeat - 0.9, beats[0])).toFixed(2));
  for (let i = 1; i < 4; i++) {
    const minNext = beats[i - 1] + 0.25;
    const maxNext = maxBeat - (3 - i) * 0.25;
    beats[i] = Number(Math.max(minNext, Math.min(maxNext, beats[i])).toFixed(2));
  }

  const allowedColors = new Set(['#DC2626', '#D97706', '#0A1F44', '#16A34A']);
  const allowedEmphasis = new Set(['pulse', 'alert', 'pop']);
  const rawCues = Array.isArray(raw.cues) ? raw.cues : [];

  const cues: VoiceCueOutput[] = rawCues
    .slice(0, 5)
    .map((item) => {
      const c = (item ?? {}) as Record<string, unknown>;
      const start = typeof c.startSec === 'number' && Number.isFinite(c.startSec)
        ? Math.max(0, Math.min(durationSec - 0.4, c.startSec))
        : 0;
      const end = typeof c.endSec === 'number' && Number.isFinite(c.endSec)
        ? Math.max(start + 0.4, Math.min(durationSec, c.endSec))
        : Math.min(durationSec, start + 1.8);
      const hex = typeof c.accentHex === 'string' && allowedColors.has(c.accentHex)
        ? c.accentHex
        : '#0A1F44';
      const emphasis = typeof c.emphasis === 'string' && allowedEmphasis.has(c.emphasis)
        ? (c.emphasis as 'pulse' | 'alert' | 'pop')
        : 'pulse';
      return {
        startSec: Number(start.toFixed(2)),
        endSec: Number(end.toFixed(2)),
        spokenPhrase: String(c.spokenPhrase ?? '').slice(0, 72),
        visualBadge: String(c.visualBadge ?? '').slice(0, 38),
        accentHex: hex,
        emphasis,
      };
    })
    .filter((c) => c.visualBadge.length > 0)
    .sort((a, b) => a.startSec - b.startSec);

  return {
    beatTimingsSec: beats,
    cues,
    voiceEnvelope,
    biasSummary: typeof raw.biasSummary === 'string' ? raw.biasSummary.slice(0, 140) : '',
  };
}

function parseGeminiErrorDetails(err: unknown): { code?: number; status?: string; message: string } {
  if (!err || typeof err !== 'object') {
    return { message: String(err ?? 'Error desconocido') };
  }
  const e = err as { status?: number; code?: number; message?: string };
  let code = typeof e.status === 'number' ? e.status : typeof e.code === 'number' ? e.code : undefined;
  let status: string | undefined;
  let message = typeof e.message === 'string' ? e.message : 'Error inesperado';

  const trimmed = message.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { code?: number; status?: string; message?: string };
        code?: number;
        status?: string;
        message?: string;
      };
      const inner = parsed.error ?? parsed;
      if (typeof inner.code === 'number') code = inner.code;
      if (typeof inner.status === 'string') status = inner.status;
      if (typeof inner.message === 'string') message = inner.message;
    } catch {
      // keep raw message
    }
  }
  return { code, status, message };
}

function isTransientGeminiError(err: unknown): boolean {
  const { code, status, message } = parseGeminiErrorDetails(err);
  if (code === 503 || code === 429 || code === 500 || code === 502 || code === 504) return true;
  if (status === 'UNAVAILABLE' || status === 'RESOURCE_EXHAUSTED' || status === 'INTERNAL') return true;
  const lower = message.toLowerCase();
  return (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('temporarily') ||
    lower.includes('overloaded') ||
    lower.includes('503')
  );
}

function formatGeminiErrorResponse(err: unknown, fallbackMessage: string): { httpStatus: number; error: string } {
  const { code, status, message } = parseGeminiErrorDetails(err);
  const lower = message.toLowerCase();

  if (code === 503 || status === 'UNAVAILABLE' || lower.includes('high demand')) {
    return {
      httpStatus: 503,
      error:
        'El modelo de IA está con alta demanda temporal (503). Se reintentó automáticamente, pero sigue saturado; por favor intenta nuevamente en unos segundos.',
    };
  }
  if (code === 429 || status === 'RESOURCE_EXHAUSTED') {
    return {
      httpStatus: 429,
      error:
        'Se alcanzó temporalmente el límite de solicitudes (429). Espera unos segundos antes de volver a intentar.',
    };
  }
  if (
    code === 403 ||
    status === 'PERMISSION_DENIED' ||
    status === 'API_KEY_INVALID' ||
    lower.includes('api key')
  ) {
    return {
      httpStatus: code === 403 ? 403 : 400,
      error: 'Error de autenticación con GEMINI_API_KEY. Revisa tu clave en Settings > Secrets.',
    };
  }
  return {
    httpStatus: code && code >= 400 && code < 600 ? code : 500,
    error: message || fallbackMessage,
  };
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callWithRetryAndFallback<T>(
  models: string[],
  label: string,
  fn: (model: string) => Promise<T>
): Promise<T> {
  let lastErr: unknown;
  for (let m = 0; m < models.length; m++) {
    const model = models[m];
    const delays = [800, 1800];
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        return await fn(model);
      } catch (err) {
        lastErr = err;
        const transient = isTransientGeminiError(err);
        console.warn(
          `[${label}] model=${model} attempt=${attempt + 1} failed (transient=${transient}):`,
          parseGeminiErrorDetails(err).message
        );
        if (!transient) {
          throw err;
        }
        if (attempt < delays.length) {
          await sleep(delays[attempt]);
        }
      }
    }
  }
  throw lastErr;
}

async function generateAudioChoreography(params: {
  base64Audio: string;
  mimeType: 'audio/wav' | 'audio/mp3';
  durationSec: number;
  voiceEnvelope: number[];
  script: string;
  reelTitle: string;
  storyboardBeats: StoryboardBeatInput[];
  isUploadedAudio?: boolean;
}): Promise<VoiceChoreographyOutput & { detectedTranscript?: string }> {
  const beatsDesc = params.storyboardBeats
    .map((b, idx) => `Beat ${idx + 1} (${b.label}): ${b.hint}`)
    .join('\n');

  const biasInstruction = params.isUploadedAudio
    ? `El usuario subió su propia grabación de locución (${params.mimeType}). Usa el guion de referencia solo como contexto opcional, pero PRIORIZA SIEMPRE lo que realmente dice el locutor en el audio para fijar los tiempos exactos de beatTimingsSec y las frases de cues.`
    : `Guion usado como bias para esta locución: "${params.script}".`;

  const prompt = `Analiza este audio real en español (duración total exacta: ${params.durationSec} segundos) para acoplar en tiempo real una animación vertical de prevención de riesgos laborales (Consultoría SSO Chile).

Cápsula: "${params.reelTitle}"
Guion de referencia: "${params.script}"
${biasInstruction}

Hitos visuales de la animación (deben ocurrir en orden cronológico):
${beatsDesc}

Instrucciones estrictas:
1. Escucha el audio completo y devuelve exactamente 4 timestamps reales en segundos ("beatTimingsSec") donde la voz entra o enfatiza cada uno de los 4 hitos visuales en orden creciente entre 0.1 y ${(params.durationSec - 0.15).toFixed(2)} segundos.
2. Genera entre 3 y 5 momentos de acoplamiento en vivo ("cues") que acompañen las frases clave que realmente suenan en el audio en tiempo real:
   - "startSec" y "endSec": ventana exacta en segundos mientras el locutor pronuncia esa frase.
   - "spokenPhrase": fragmento breve literal que suena en el audio en ese momento.
   - "visualBadge": rótulo visual corto de 2 a 5 palabras en español para mostrar acoplado al relato.
   - "accentHex": elige uno de "#DC2626" (alerta/peligro), "#D97706" (precaución/químico), "#0A1F44" (técnico/norma) o "#16A34A" (protección/solución).
   - "emphasis": "alert", "pop" o "pulse".
3. "detectedTranscript": transcripción fiel de lo hablado en el audio.
4. "biasSummary": 1 frase breve explicando cómo quedó acoplada la animación al ritmo de la locución.`;

  const response = await callWithRetryAndFallback(
    ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'],
    'Choreography',
    (model) =>
      ai.models.generateContent({
        model,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: params.mimeType,
                data: params.base64Audio,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          ...(model === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              beatTimingsSec: {
                type: Type.ARRAY,
                items: { type: Type.NUMBER },
                description:
                  '4 increasing timestamps in seconds aligning each storyboard beat to the spoken audio.',
              },
              cues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    startSec: { type: Type.NUMBER },
                    endSec: { type: Type.NUMBER },
                    spokenPhrase: { type: Type.STRING },
                    visualBadge: { type: Type.STRING },
                    accentHex: { type: Type.STRING },
                    emphasis: { type: Type.STRING },
                  },
                  required: [
                    'startSec',
                    'endSec',
                    'spokenPhrase',
                    'visualBadge',
                    'accentHex',
                    'emphasis',
                  ],
                },
              },
              detectedTranscript: { type: Type.STRING },
              biasSummary: { type: Type.STRING },
            },
            required: ['beatTimingsSec', 'cues', 'biasSummary'],
          },
        },
      })
  );

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
  const base = sanitizeChoreography(parsed, params.durationSec, params.voiceEnvelope);
  return {
    ...base,
    detectedTranscript:
      typeof parsed.detectedTranscript === 'string' ? parsed.detectedTranscript.trim() : undefined,
  };
}

function normalizeStoryboardBeats(rawBeats: unknown): StoryboardBeatInput[] {
  const arr = Array.isArray(rawBeats) ? rawBeats : [];
  if (arr.length === 4) {
    return arr.map((b: Record<string, unknown>, idx: number) => ({
      id: String(b?.id ?? `b${idx + 1}`),
      sceneSec: Number(b?.sceneSec ?? idx * 3 + 0.5),
      label: String(b?.label ?? `Hito ${idx + 1}`),
      hint: String(b?.hint ?? `Hito visual ${idx + 1}`),
    }));
  }
  return [
    { id: 'b1', sceneSec: 0.5, label: 'Apertura', hint: 'Inicio del mensaje principal' },
    { id: 'b2', sceneSec: 3.0, label: 'Desarrollo', hint: 'Concepto técnico central' },
    { id: 'b3', sceneSec: 6.0, label: 'Evidencia', hint: 'Dato comparativo o gráfico' },
    { id: 'b4', sceneSec: 8.5, label: 'Cierre', hint: 'Remate final y llamado a la acción' },
  ];
}

interface Mp4Job {
  id: string;
  dir: string;
  fps: number;
  frameCount: number;
  totalBytes: number;
  audioExt: 'wav' | 'mp3' | null;
  createdAt: number;
  finished: boolean;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_MP4_JOBS = 8;
const MAX_MP4_FRAMES = 3600; // 120 seconds @ 30fps
const MAX_MP4_BYTES = 350 * 1024 * 1024;
const MP4_JOB_TTL_MS = 15 * 60 * 1000;
const mp4Jobs = new Map<string, Mp4Job>();

function safeJoinInside(baseDir: string, fileName: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, fileName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Ruta fuera del directorio del trabajo');
  }
  return resolvedTarget;
}

async function cleanupMp4Job(jobId: string): Promise<void> {
  const job = mp4Jobs.get(jobId);
  if (!job) return;
  mp4Jobs.delete(jobId);
  await fs.rm(job.dir, { recursive: true, force: true }).catch(() => undefined);
}

async function reapExpiredMp4Jobs(): Promise<void> {
  const now = Date.now();
  for (const [id, job] of mp4Jobs.entries()) {
    if (now - job.createdAt > MP4_JOB_TTL_MS) {
      await cleanupMp4Job(id);
    }
  }
}

function sanitizeDownloadFilename(raw: unknown): string {
  const base = typeof raw === 'string' ? raw : 'reel';
  const clean = base.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  return `${clean || 'reel'}.mp4`;
}

function runFfmpegMp4(job: Mp4Job): Promise<string> {
  return new Promise((resolve, reject) => {
    const inputPattern = safeJoinInside(job.dir, 'frame_%05d.png');
    const outputFile = safeJoinInside(job.dir, 'output.mp4');

    const args: string[] = [
      '-y',
      '-framerate',
      String(job.fps),
      '-i',
      inputPattern,
    ];

    if (job.audioExt) {
      const audioFile = safeJoinInside(job.dir, `voiceover.${job.audioExt}`);
      args.push('-i', audioFile);
    } else {
      // Silent stereo 48kHz AAC stream improves instant ingest on Instagram/Facebook/LinkedIn mobile
      args.push('-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000');
    }

    args.push(
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '12',
      '-profile:v',
      'high',
      '-level',
      '4.2',
      '-pix_fmt',
      'yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_range',
      'tv',
      '-g',
      String(job.fps * 2),
      '-keyint_min',
      String(job.fps),
      '-sc_threshold',
      '0',
      '-c:a',
      'aac',
      '-b:a',
      job.audioExt ? '320k' : '128k',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-shortest',
      '-movflags',
      '+faststart',
      outputFile
    );

    const child = spawn('ffmpeg', args, { shell: false });
    let stderrTail = '';
    child.stderr.on('data', (chunk: Buffer) => {
      stderrTail = (stderrTail + chunk.toString('utf8')).slice(-2500);
    });
    child.on('error', (err) => reject(err));
    child.on('close', (code) => {
      if (code === 0) {
        resolve(outputFile);
      } else {
        reject(new Error(`FFmpeg finalizó con código ${code}: ${stderrTail}`));
      }
    });
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'GEMINI_API_KEY no está configurada en el servidor (Settings > Secrets).',
        });
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawVoice = typeof req.body?.voiceName === 'string' ? req.body.voiceName : 'Puck';
      const rawStyle =
        typeof req.body?.style === 'string' && req.body.style.trim()
          ? req.body.style.trim()
          : 'Locutor chileno joven de TikTok, tono liviano, cercano y natural, ritmo ágil.';
      const reelTitle =
        typeof req.body?.reelTitle === 'string' && req.body.reelTitle.trim()
          ? req.body.reelTitle.trim()
          : 'Cápsula SSO';
      const storyboardBeats = normalizeStoryboardBeats(req.body?.storyboardBeats);

      if (!rawText) {
        return res.status(400).json({ error: 'El guion de locución no puede estar vacío.' });
      }
      if (rawText.length > 900) {
        return res.status(400).json({ error: 'El guion excede el máximo de 900 caracteres.' });
      }

      const voiceName = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Puck';
      const beatsKey = storyboardBeats.map((b) => b.label).join('|');
      const cacheKey = `${voiceName}::${rawStyle}::${beatsKey}::${rawText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        return res.json({ ...cached, cached: true });
      }

      const response = await callWithRetryAndFallback(
        ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'],
        'TTS',
        (model) =>
          ttsAi.models.generateContent({
            model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: rawText,
                    speechMetadata: {
                      style: rawStyle,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          })
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        return res.status(502).json({
          error: 'El modelo TTS no devolvió datos de audio.',
        });
      }

      const wavBuffer = Buffer.from(base64Audio, 'base64');
      const { durationSec, voiceEnvelope } = extractWavMetrics(wavBuffer);

      const choreography = await generateAudioChoreography({
        base64Audio,
        mimeType: 'audio/wav',
        durationSec,
        voiceEnvelope,
        script: rawText,
        reelTitle,
        storyboardBeats,
      });

      const payload: CachedTtsPayload = {
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        durationSec,
        choreography,
      };

      if (ttsCache.size >= 60) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, payload);

      return res.json({ ...payload, cached: false });
    } catch (err: unknown) {
      console.error('[TTS Error]', err);
      const { httpStatus, error } = formatGeminiErrorResponse(
        err,
        'Error inesperado al generar la locución.'
      );
      return res.status(httpStatus).json({ error });
    }
  });

  app.post('/api/choreography', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'GEMINI_API_KEY no está configurada en el servidor (Settings > Secrets).',
        });
      }

      const base64Audio = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
      const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.toLowerCase() : '';
      const mimeType: 'audio/wav' | 'audio/mp3' | null =
        rawMime === 'audio/mp3' || rawMime === 'audio/mpeg'
          ? 'audio/mp3'
          : rawMime === 'audio/wav' || rawMime === 'audio/x-wav' || rawMime === 'audio/wave'
          ? 'audio/wav'
          : null;

      if (!base64Audio || !mimeType) {
        return res.status(400).json({
          error: 'Debes subir un archivo de audio válido en formato MP3 o WAV.',
        });
      }

      const clientDuration =
        typeof req.body?.durationSec === 'number' && Number.isFinite(req.body.durationSec)
          ? Math.max(1, Math.min(180, req.body.durationSec))
          : null;

      let durationSec = clientDuration ?? 14;
      let voiceEnvelope: number[] = Array.isArray(req.body?.voiceEnvelope)
        ? req.body.voiceEnvelope
            .slice(0, 64)
            .map((n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0))
        : [];

      if (mimeType === 'audio/wav' && (!clientDuration || voiceEnvelope.length === 0)) {
        const wavMetrics = extractWavMetrics(Buffer.from(base64Audio, 'base64'));
        if (!clientDuration) durationSec = wavMetrics.durationSec;
        if (voiceEnvelope.length === 0) voiceEnvelope = wavMetrics.voiceEnvelope;
      }

      if (voiceEnvelope.length === 0) {
        voiceEnvelope = new Array(48).fill(0.45);
      }

      const script = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const reelTitle =
        typeof req.body?.reelTitle === 'string' && req.body.reelTitle.trim()
          ? req.body.reelTitle.trim()
          : 'Cápsula SSO';
      const storyboardBeats = normalizeStoryboardBeats(req.body?.storyboardBeats);

      const { detectedTranscript, ...choreography } = await generateAudioChoreography({
        base64Audio,
        mimeType,
        durationSec,
        voiceEnvelope,
        script,
        reelTitle,
        storyboardBeats,
        isUploadedAudio: true,
      });

      return res.json({
        durationSec,
        choreography,
        detectedTranscript,
      });
    } catch (err: unknown) {
      console.error('[Choreography Upload Error]', err);
      const { httpStatus, error } = formatGeminiErrorResponse(
        err,
        'Error al analizar la locución cargada.'
      );
      return res.status(httpStatus).json({ error });
    }
  });

  app.post('/api/mp4/start', async (req, res) => {
    try {
      await reapExpiredMp4Jobs();
      if (mp4Jobs.size >= MAX_MP4_JOBS) {
        return res.status(429).json({
          error: 'Hay varias exportaciones MP4 activas en este momento. Espera unos segundos e intenta nuevamente.',
        });
      }
      const rawFps = Number(req.body?.fps);
      const fps = Number.isFinite(rawFps) && rawFps >= 24 && rawFps <= 60 ? Math.round(rawFps) : 30;
      const id = crypto.randomUUID();
      const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'oto-mp4-'));
      mp4Jobs.set(id, {
        id,
        dir,
        fps,
        frameCount: 0,
        totalBytes: 0,
        audioExt: null,
        createdAt: Date.now(),
        finished: false,
      });
      return res.json({ jobId: id, fps });
    } catch (err) {
      console.error('[MP4 Start Error]', err);
      return res.status(500).json({ error: 'No se pudo iniciar la sesión de exportación MP4.' });
    }
  });

  app.post(
    '/api/mp4/audio/:jobId',
    express.raw({ type: ['audio/wav', 'audio/x-wav', 'audio/wave', 'audio/mpeg', 'audio/mp3', 'application/octet-stream'], limit: '25mb' }),
    async (req, res) => {
      try {
        const { jobId } = req.params;
        if (!UUID_REGEX.test(jobId)) {
          return res.status(400).json({ error: 'Identificador de trabajo inválido.' });
        }
        const job = mp4Jobs.get(jobId);
        if (!job || job.finished) {
          return res.status(404).json({ error: 'Sesión de exportación MP4 no encontrada.' });
        }
        const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (buf.length === 0) {
          return res.status(400).json({ error: 'Archivo de audio vacío.' });
        }
        if (job.totalBytes + buf.length > MAX_MP4_BYTES) {
          return res.status(413).json({ error: 'El trabajo excede el tamaño máximo permitido.' });
        }

        const ct = String(req.headers['content-type'] ?? '').toLowerCase();
        const audioExt: 'wav' | 'mp3' =
          ct.includes('mpeg') || ct.includes('mp3') ? 'mp3' : 'wav';
        const audioPath = safeJoinInside(job.dir, `voiceover.${audioExt}`);
        await fs.writeFile(audioPath, buf);
        job.audioExt = audioExt;
        job.totalBytes += buf.length;
        return res.json({ ok: true, bytes: buf.length });
      } catch (err) {
        console.error('[MP4 Audio Error]', err);
        return res.status(500).json({ error: 'No se pudo guardar el audio para el MP4.' });
      }
    }
  );

  app.post(
    '/api/mp4/chunk/:jobId',
    express.raw({ type: 'application/octet-stream', limit: '28mb' }),
    async (req, res) => {
      try {
        const { jobId } = req.params;
        if (!UUID_REGEX.test(jobId)) {
          return res.status(400).json({ error: 'Identificador de trabajo inválido.' });
        }
        const job = mp4Jobs.get(jobId);
        if (!job || job.finished) {
          return res.status(404).json({ error: 'Sesión de exportación MP4 no encontrada.' });
        }

        const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (buf.length < 4) {
          return res.status(400).json({ error: 'Bloque de cuadros vacío o corrupto.' });
        }
        if (job.totalBytes + buf.length > MAX_MP4_BYTES) {
          await cleanupMp4Job(jobId);
          return res.status(413).json({ error: 'El video excede el tamaño máximo temporal.' });
        }

        let offset = 0;
        while (offset < buf.length) {
          if (offset + 4 > buf.length) {
            return res.status(400).json({ error: 'Cabecera de cuadro truncada.' });
          }
          const frameLen = buf.readUInt32LE(offset);
          offset += 4;
          if (frameLen < 8 || offset + frameLen > buf.length) {
            return res.status(400).json({ error: 'Longitud de cuadro inválida.' });
          }
          if (job.frameCount >= MAX_MP4_FRAMES) {
            await cleanupMp4Job(jobId);
            return res.status(400).json({ error: 'El video excede el máximo de 3.600 cuadros.' });
          }

          const frameSlice = buf.subarray(offset, offset + frameLen);
          if (!frameSlice.subarray(0, 8).equals(PNG_MAGIC)) {
            return res.status(400).json({ error: 'Formato de cuadro inválido (se requiere PNG lossless).' });
          }
          offset += frameLen;

          const frameIdx = job.frameCount++;
          const framePath = safeJoinInside(
            job.dir,
            `frame_${String(frameIdx).padStart(5, '0')}.png`
          );
          await fs.writeFile(framePath, frameSlice);
        }

        job.totalBytes += buf.length;
        return res.json({ ok: true, frameCount: job.frameCount });
      } catch (err) {
        console.error('[MP4 Chunk Error]', err);
        return res.status(500).json({ error: 'Error al recibir cuadros PNG del video.' });
      }
    }
  );

  app.post('/api/mp4/finish/:jobId', async (req, res) => {
    const { jobId } = req.params;
    if (!UUID_REGEX.test(jobId)) {
      return res.status(400).json({ error: 'Identificador de trabajo inválido.' });
    }
    const job = mp4Jobs.get(jobId);
    if (!job || job.finished) {
      return res.status(404).json({ error: 'Sesión de exportación MP4 no encontrada.' });
    }
    if (job.frameCount === 0) {
      await cleanupMp4Job(jobId);
      return res.status(400).json({ error: 'No se recibieron cuadros para codificar el MP4.' });
    }

    job.finished = true;
    try {
      const outputPath = await runFfmpegMp4(job);
      const mp4Buffer = await fs.readFile(outputPath);
      const fileName = sanitizeDownloadFilename(req.body?.filename);
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-Length', String(mp4Buffer.length));
      return res.send(mp4Buffer);
    } catch (err) {
      console.error('[MP4 Finish Error]', err);
      return res.status(500).json({
        error: err instanceof Error ? err.message : 'Error al codificar el video MP4.',
      });
    } finally {
      await cleanupMp4Job(jobId);
    }
  });

  app.delete('/api/mp4/cancel/:jobId', async (req, res) => {
    const { jobId } = req.params;
    if (UUID_REGEX.test(jobId)) {
      await cleanupMp4Job(jobId);
    }
    return res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ototox Reels Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
