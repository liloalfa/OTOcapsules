import React, { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { motion } from 'motion/react';
import {
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Film,
  Loader2,
  Maximize2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ReelMeta } from '../data/reels';
import { ReelSvgCanvas } from './reels/ReelSvgCanvas';
import { ConsultoriaLogoSvg, OtoCircleSvg } from './OtoMarks';
import {
  downloadPngCover,
  exportMp4Video,
  exportWebmVideo,
  type Mp4ProgressInfo,
} from '../utils/exportReel';
import {
  downloadWavAudio,
  getDefaultStyleForVoice,
  getEffectiveDuration,
  requestVoiceover,
  uploadVoiceoverFile,
  VOICE_OPTIONS,
  type GeneratedVoiceover,
  type VoiceName,
} from '../utils/voiceover';

interface SavedDefaultState {
  script: string;
  voice: VoiceName;
  stylePrompt: string;
  isCustomDefault: boolean;
}

const MODAL_SPRING = {
  type: 'spring' as const,
  mass: 0.8,
  stiffness: 220,
  damping: 24,
  velocity: 1.8,
};

const modalShellVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      ...MODAL_SPRING,
      when: 'beforeChildren' as const,
      staggerChildren: 0.045,
    },
  },
};

const modalCardVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 14 },
  visible: { opacity: 1, scale: 1, y: 0, transition: MODAL_SPRING },
};

const modalTitleClipVariants = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)', y: 12, opacity: 0 },
  visible: { clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1, transition: MODAL_SPRING },
};

interface ReelStudioModalProps {
  reel: ReelMeta;
  totalCount: number;
  voiceover?: GeneratedVoiceover;
  savedDefault: SavedDefaultState;
  onSaveVoiceover: (reelId: number, voiceover: GeneratedVoiceover) => void;
  onSaveDefault: (
    reelId: number,
    payload: { script: string; voice: VoiceName; stylePrompt: string }
  ) => void;
  onResetDefault: (reelId: number) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const ReelStudioModal: React.FC<ReelStudioModalProps> = ({
  reel,
  totalCount,
  voiceover,
  savedDefault,
  onSaveVoiceover,
  onSaveDefault,
  onResetDefault,
  onClose,
  onPrev,
  onNext,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [timeSec, setTimeSec] = useState(0);
  const [copied, setCopied] = useState(false);
  const [defaultSavedFlash, setDefaultSavedFlash] = useState(false);
  const [exportState, setExportState] = useState<'idle' | 'recording' | 'done' | 'error'>('idle');
  const [exportMode, setExportMode] = useState<'mp4' | 'webm'>('mp4');
  const [exportPhase, setExportPhase] = useState<Mp4ProgressInfo['phase']>('frames');
  const [exportPct, setExportPct] = useState(0);
  const [exportError, setExportError] = useState('');
  const [isMobileSolo, setIsMobileSolo] = useState(false);
  const [mobileFrameSize, setMobileFrameSize] = useState<'390' | 'fit'>('390');

  // Voiceover & prompt states
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>(
    voiceover?.voice ?? savedDefault.voice
  );
  const [stylePrompt, setStylePrompt] = useState(
    voiceover?.stylePrompt ?? savedDefault.stylePrompt
  );
  const [scriptText, setScriptText] = useState(
    voiceover?.script ?? savedDefault.script
  );
  const [ttsLoading, setTtsLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [isDraggingAudio, setIsDraggingAudio] = useState(false);
  const [ttsError, setTtsError] = useState('');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const effectiveDuration = getEffectiveDuration(reel.durationSec, voiceover);

  // Reset timeline & prompt fields when changing reel
  useEffect(() => {
    abortRef.current?.abort();
    setExportState('idle');
    setExportPct(0);
    setExportError('');
    setTtsError('');
    setDefaultSavedFlash(false);
    setScriptText(voiceover?.script ?? savedDefault.script);
    setSelectedVoice(voiceover?.voice ?? savedDefault.voice);
    setStylePrompt(voiceover?.stylePrompt ?? savedDefault.stylePrompt);
    timeRef.current = 0;
    setTimeSec(0);
    setIsPlaying(true);
    setCopied(false);
  }, [
    reel.id,
    savedDefault.script,
    savedDefault.voice,
    savedDefault.stylePrompt,
    voiceover?.script,
    voiceover?.voice,
    voiceover?.stylePrompt,
  ]);

  // Clamp current time if effective duration shrinks after regenerating voiceover
  useEffect(() => {
    if (timeRef.current > effectiveDuration) {
      timeRef.current = 0;
      setTimeSec(0);
    }
  }, [effectiveDuration]);

  // Keep <audio> element synced with play/pause/mute/url
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = isMuted;

    if (!voiceover || !isPlaying || exportState === 'recording') {
      audio.pause();
      return;
    }

    if (Math.abs(audio.currentTime - timeRef.current) > 0.35) {
      audio.currentTime = timeRef.current;
    }
    if (timeRef.current < (audio.duration || effectiveDuration)) {
      audio.play().catch(() => {
        // Browser autoplay policy fallback: user interaction will start it
      });
    }
  }, [voiceover, isPlaying, isMuted, exportState, effectiveDuration]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying || exportState === 'recording') {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastRef.current = null;
      return;
    }

    lastRef.current = null;
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;

      const prev = timeRef.current;
      const next = (prev + dt) % effectiveDuration;
      timeRef.current = next;
      setTimeSec(next);

      // Restart audio smoothly when video loops back to 0
      if (next < prev && audioRef.current && voiceover && !isMuted) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => undefined);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, exportState, effectiveDuration, voiceover, isMuted]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.tagName === 'SELECT')) {
        if (e.key === 'Escape') {
          if (isMobileSolo) setIsMobileSolo(false);
          else onClose();
        }
        return;
      }
      if (e.key === 'Escape') {
        if (isMobileSolo) setIsMobileSolo(false);
        else onClose();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileSolo, onClose, onPrev, onNext]);

  const handleRestart = () => {
    timeRef.current = 0;
    setTimeSec(0);
    if (audioRef.current && voiceover) {
      audioRef.current.currentTime = 0;
      if (!isMuted) audioRef.current.play().catch(() => undefined);
    }
    setIsPlaying(true);
  };

  const seekToTime = (val: number) => {
    const clamped = Math.max(0, Math.min(effectiveDuration, val));
    timeRef.current = clamped;
    setTimeSec(clamped);
    if (audioRef.current && voiceover) {
      const clampedAudio = Math.min(clamped, audioRef.current.duration || clamped);
      audioRef.current.currentTime = clampedAudio;
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    seekToTime(parseFloat(e.target.value));
  };

  const handleVoiceChange = (nextVoice: VoiceName) => {
    const prevDefaultStyle = getDefaultStyleForVoice(selectedVoice);
    setSelectedVoice(nextVoice);
    if (!stylePrompt.trim() || stylePrompt.trim() === prevDefaultStyle.trim()) {
      setStylePrompt(getDefaultStyleForVoice(nextVoice));
    }
  };

  const handleGenerateVoiceover = async () => {
    if (!scriptText.trim()) {
      setTtsError('Escribe el texto de locución antes de generar.');
      return;
    }
    setTtsLoading(true);
    setTtsError('');
    try {
      const generated = await requestVoiceover({
        text: scriptText.trim(),
        voiceName: selectedVoice,
        style: stylePrompt.trim() || getDefaultStyleForVoice(selectedVoice),
        reelTitle: reel.title,
        storyboardBeats: reel.storyboardBeats,
      });
      onSaveVoiceover(reel.id, generated);
      timeRef.current = 0;
      setTimeSec(0);
      setIsPlaying(true);
    } catch (err) {
      setTtsError(err instanceof Error ? err.message : 'No se pudo generar la locución.');
    } finally {
      setTtsLoading(false);
    }
  };

  const handleAudioFile = async (file: File | null | undefined) => {
    if (!file) return;
    setUploadLoading(true);
    setTtsError('');
    try {
      const uploaded = await uploadVoiceoverFile({
        file,
        scriptHint: scriptText.trim(),
        reelTitle: reel.title,
        storyboardBeats: reel.storyboardBeats,
        fallbackVoice: selectedVoice,
        fallbackStyle: stylePrompt.trim(),
      });
      onSaveVoiceover(reel.id, uploaded);
      if (uploaded.detectedTranscript) {
        setScriptText(uploaded.detectedTranscript);
      }
      timeRef.current = 0;
      setTimeSec(0);
      setIsPlaying(true);
    } catch (err) {
      setTtsError(err instanceof Error ? err.message : 'No se pudo cargar el archivo de audio.');
    } finally {
      setUploadLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveAsDefault = () => {
    const cleanScript = scriptText.trim() || reel.voiceoverScript;
    const cleanStyle = stylePrompt.trim() || getDefaultStyleForVoice(selectedVoice);
    onSaveDefault(reel.id, {
      script: cleanScript,
      voice: selectedVoice,
      stylePrompt: cleanStyle,
    });
    setDefaultSavedFlash(true);
    setTimeout(() => setDefaultSavedFlash(false), 2400);
  };

  const handleRestoreOriginal = () => {
    onResetDefault(reel.id);
    const baseVoice: VoiceName = 'Puck';
    setSelectedVoice(baseVoice);
    setStylePrompt(getDefaultStyleForVoice(baseVoice));
    setScriptText(reel.voiceoverScript);
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(reel.socialCaption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadPng = async () => {
    if (!svgRef.current) return;
    try {
      await downloadPngCover(
        svgRef.current,
        `${String(reel.id).padStart(2, '0')}-${reel.slug}-portada.png`
      );
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Error al generar PNG');
    }
  };

  const renderAtTime = useCallback((t: number) => {
    timeRef.current = t;
    flushSync(() => {
      setTimeSec(t);
    });
  }, []);

  const handleExportVideo = async (format: 'mp4' | 'webm' = 'mp4') => {
    if (exportState === 'recording') {
      abortRef.current?.abort();
      setExportState('idle');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsPlaying(false);
    audioRef.current?.pause();
    setExportMode(format);
    setExportPhase('frames');
    setExportState('recording');
    setExportPct(0);
    setExportError('');

    try {
      if (format === 'mp4') {
        await exportMp4Video(
          reel,
          renderAtTime,
          () => svgRef.current,
          ({ pct, phase }) => {
            setExportPct(pct);
            setExportPhase(phase);
          },
          controller.signal,
          voiceover ?? null
        );
      } else {
        await exportWebmVideo(
          reel,
          renderAtTime,
          () => svgRef.current,
          setExportPct,
          controller.signal,
          voiceover?.blob ?? null
        );
      }
      setExportState('done');
      setTimeout(() => setExportState('idle'), 2800);
    } catch (err) {
      if (controller.signal.aborted) {
        setExportState('idle');
      } else {
        setExportState('error');
        setExportError(err instanceof Error ? err.message : 'No se pudo exportar el video');
      }
    }
  };

  const pct = Math.min(100, (timeSec / effectiveDuration) * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A1F44]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Reproductor ${reel.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Hidden synchronized audio track */}
      {voiceover && (
        <audio
          ref={audioRef}
          src={voiceover.url}
          preload="auto"
        />
      )}

      <motion.div
        variants={modalShellVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-5xl bg-white border border-[#E5E7EB] rounded-lg shadow-xl overflow-hidden flex flex-col lg:flex-row max-h-[94dvh]"
      >
        {/* Left: 9:16 Vertical Stage + Discrete Player Bar */}
        <motion.div
          variants={modalCardVariants}
          className="bg-[#F3F4F6] p-4 sm:p-6 flex flex-col items-center justify-center lg:w-[420px] shrink-0 border-b lg:border-b-0 lg:border-r border-[#E5E7EB]"
        >
          <div className="w-full max-w-[295px] sm:max-w-[325px] aspect-[9/16] bg-[#F9FAFB] rounded-lg border border-[#D1D5DB] shadow-sm overflow-hidden">
            <ReelSvgCanvas
              reel={reel}
              timeSec={timeSec}
              durationSec={effectiveDuration}
              voiceover={voiceover}
              svgRef={isMobileSolo ? undefined : svgRef}
              className="w-full h-full block"
            />
          </div>

          {/* Scrub & Playback Controls */}
          <div className="w-full max-w-[325px] mt-4 space-y-2.5">
            <input
              type="range"
              min={0}
              max={effectiveDuration}
              step={0.05}
              value={Math.min(timeSec, effectiveDuration)}
              onChange={handleScrub}
              aria-label="Progreso de la animación"
              className="w-full accent-[#0A1F44] cursor-pointer"
            />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  disabled={exportState === 'recording'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0A1F44] text-white text-xs font-semibold hover:bg-[#122E63] disabled:opacity-50 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Pausar' : 'Reanudar'}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={exportState === 'recording'}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#D1D5DB] text-[#374151] text-xs font-medium hover:bg-[#F9FAFB] disabled:opacity-50 cursor-pointer"
                  aria-label="Reiniciar animación"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                {voiceover && (
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#D1D5DB] text-[#0A1F44] text-xs font-medium hover:bg-[#F9FAFB] cursor-pointer"
                    aria-label={isMuted ? 'Activar audio' : 'Silenciar audio'}
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#DC2626]" /> : <Volume2 className="w-3.5 h-3.5 text-[#16A34A]" />}
                  </button>
                )}
              </div>

              <span className="tabular-nums-data text-xs text-[#4B5563]">
                {timeSec.toFixed(1)}s / {effectiveDuration.toFixed(1)}s ({Math.round(pct)}%)
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setIsMobileSolo(true)}
              disabled={exportState === 'recording'}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#D1D5DB] text-[#0A1F44] text-xs font-semibold hover:bg-[#EFF6FF] hover:border-[#0A1F44] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Abrir solo animación en 1:1 Mobile
            </motion.button>
          </div>
        </motion.div>

        {/* Right: Technical Metadata, Voiceover Studio, Social Copy & Export */}
        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-4">
            {/* Modal Top Row */}
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-2.5">
                {'layerId' in reel && (reel as { layerId?: string }).layerId === 'ergonomia' ? (
                  <ConsultoriaLogoSvg height={28} color="#0A1F44" />
                ) : (
                  <OtoCircleSvg size={28} />
                )}
                <div>
                  <div className="text-xs text-[#6B7280] tabular-nums-data">
                    Cápsula #{String(reel.id).padStart(2, '0')} de {totalCount} · {reel.themeLabel} · 1080×1920
                  </div>
                  <motion.h2
                    key={reel.id}
                    variants={modalTitleClipVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-xl font-bold text-[#0A1F44] leading-tight mt-0.5"
                  >
                    {reel.title}
                  </motion.h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-md text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                aria-label="Cerrar reproductor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Key Info */}
            <motion.div variants={modalCardVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div
                className="p-3 rounded-md bg-[#F9FAFB] border border-[#E5E7EB]"
                style={{ borderLeft: `4px solid ${reel.accentHex}` }}
              >
                <div className="text-[#6B7280] font-medium">Dato técnico</div>
                <div className="mt-0.5 tabular-nums-data font-bold text-[#16A34A]">
                  {reel.keyStat}
                </div>
              </div>
              <div className="p-3 rounded-md bg-[#F9FAFB] border border-[#E5E7EB]">
                <div className="text-[#6B7280] font-medium">Respaldo normativo</div>
                <div className="mt-0.5 font-semibold text-[#0A1F44]">
                  {reel.normativeRefs}
                </div>
              </div>
            </motion.div>

            {/* Voiceover & Real-Time Choreography Generator Studio */}
            <div
              className={`p-4 rounded-lg border space-y-3 transition-colors ${
                isDraggingAudio
                  ? 'bg-[#EFF6FF] border-[#0A1F44]'
                  : 'bg-[#F9FAFB] border-[#E5E7EB]'
              }`}
              style={{ borderLeft: '4px solid #0A1F44' }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingAudio(true);
              }}
              onDragLeave={() => setIsDraggingAudio(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingAudio(false);
                void handleAudioFile(e.dataTransfer.files?.[0]);
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".mp3,.wav,audio/mpeg,audio/mp3,audio/wav,audio/x-wav"
                onChange={(e) => void handleAudioFile(e.target.files?.[0])}
                className="hidden"
                aria-label="Subir locución en MP3 o WAV"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 text-[#0A1F44]" />
                  <span className="text-xs font-bold text-[#0A1F44]">
                    Locución + Animación Acoplada en Tiempo Real
                  </span>
                </div>
                {voiceover ? (
                  <span className="text-xs font-semibold text-[#16A34A] tabular-nums-data">
                    {voiceover.source === 'upload' && voiceover.fileName
                      ? `${voiceover.fileName} (${voiceover.durationSec.toFixed(1)}s)`
                      : `Audio ${voiceover.durationSec.toFixed(1)}s`}{' '}
                    · Video {effectiveDuration.toFixed(1)}s ✓
                  </span>
                ) : savedDefault.isCustomDefault ? (
                  <span className="text-xs font-semibold text-[#0A1F44]">
                    Default personalizado activo
                  </span>
                ) : null}
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                <select
                  value={selectedVoice}
                  onChange={(e) => handleVoiceChange(e.target.value as VoiceName)}
                  disabled={ttsLoading || uploadLoading}
                  aria-label="Seleccionar voz de locución"
                  className="flex-1 min-w-[190px] px-3 py-1.5 rounded-md bg-white border border-[#D1D5DB] text-xs font-medium text-[#111827] focus:outline-2 focus:outline-[#0A1F44]"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleGenerateVoiceover}
                  disabled={ttsLoading || uploadLoading}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#0A1F44] text-white text-xs font-semibold hover:bg-[#122E63] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {ttsLoading ? (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                        className="inline-flex"
                      >
                        <Loader2 className="w-3.5 h-3.5" />
                      </motion.span>
                      Generando voz + sync...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      {voiceover ? 'Regenerar voz y animación' : 'Generar voz y animación'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={ttsLoading || uploadLoading}
                  title="Sube o arrastra un audio .mp3 o .wav para ajustar y acoplar el video"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#0A1F44] text-[#0A1F44] text-xs font-semibold hover:bg-[#EFF6FF] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {uploadLoading ? (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                        className="inline-flex"
                      >
                        <Loader2 className="w-3.5 h-3.5" />
                      </motion.span>
                      Ajustando video...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Cargar .mp3 / .wav
                    </>
                  )}
                </button>

                {voiceover && (
                  <button
                    type="button"
                    onClick={() => {
                      const ext = voiceover.mimeType === 'audio/mp3' ? 'mp3' : 'wav';
                      downloadWavAudio(
                        voiceover.blob,
                        `${String(reel.id).padStart(2, '0')}-${reel.slug}-locucion.${ext}`
                      );
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#D1D5DB] text-[#0A1F44] text-xs font-semibold hover:bg-[#F3F4F6] cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {voiceover.mimeType === 'audio/mp3' ? '.mp3' : '.wav'}
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4B5563] mb-1">
                  Prompt de tono y estilo (dirección del locutor)
                </label>
                <input
                  type="text"
                  value={stylePrompt}
                  onChange={(e) => setStylePrompt(e.target.value)}
                  aria-label="Prompt de tono y estilo de voz"
                  className="w-full px-2.5 py-1.5 rounded-md bg-white border border-[#D1D5DB] text-xs text-[#1F2937] focus:outline-2 focus:outline-[#0A1F44]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4B5563] mb-1">
                  Guion (bias para locución y regeneración de animación)
                </label>
                <textarea
                  value={scriptText}
                  onChange={(e) => setScriptText(e.target.value)}
                  rows={3}
                  aria-label="Guion de locución"
                  className="w-full p-2.5 rounded-md bg-white border border-[#D1D5DB] text-xs text-[#1F2937] leading-relaxed focus:outline-2 focus:outline-[#0A1F44]"
                />
              </div>

              {/* Save Prompt as Default / Restore Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveAsDefault}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#0A1F44] text-[#0A1F44] text-xs font-semibold hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                  >
                    {defaultSavedFlash ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                        Guardado como default ✓
                      </>
                    ) : (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        Guardar prompt como default
                      </>
                    )}
                  </button>

                  {(savedDefault.isCustomDefault || scriptText !== reel.voiceoverScript) && (
                    <button
                      type="button"
                      onClick={handleRestoreOriginal}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#6B7280] hover:text-[#111827] hover:bg-white border border-transparent hover:border-[#D1D5DB] cursor-pointer"
                    >
                      Restaurar base
                    </button>
                  )}
                </div>

                <span className="text-[11px] text-[#6B7280]">
                  Guarda voz, estilo y guion para futuras sesiones
                </span>
              </div>

              {/* Clickable Synchronized Voice Cues */}
              {voiceover && voiceover.choreography.cues.length > 0 && (
                <div className="pt-2 border-t border-[#E5E7EB] space-y-1.5">
                  <div className="text-[11px] font-bold text-[#0A1F44] flex items-center justify-between gap-2">
                    <span>Acoplamiento en tiempo real ({voiceover.choreography.cues.length} hitos de voz)</span>
                    {voiceover.choreography.biasSummary && (
                      <span className="font-normal text-[#6B7280] truncate max-w-[260px]">
                        {voiceover.choreography.biasSummary}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {voiceover.choreography.cues.map((cue, idx) => {
                      const isActive = timeSec >= cue.startSec && timeSec <= cue.endSec;
                      return (
                        <button
                          key={`${cue.startSec}-${idx}`}
                          type="button"
                          onClick={() => seekToTime(cue.startSec)}
                          title={cue.spokenPhrase}
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[11px] font-medium transition-colors cursor-pointer tabular-nums-data ${
                            isActive
                              ? 'bg-[#0A1F44] border-[#0A1F44] text-white'
                              : 'bg-white border-[#D1D5DB] text-[#374151] hover:border-[#0A1F44]'
                          }`}
                        >
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: isActive ? '#86EFAC' : cue.accentHex }}
                          />
                          <span>{cue.startSec.toFixed(1)}s</span>
                          <span>· {cue.visualBadge}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {ttsError && (
                <p className="text-xs font-medium text-[#DC2626]">{ttsError}</p>
              )}
            </div>

            {/* Ready-to-Post Social Caption */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold text-[#0A1F44]">
                  Copy sugerido ({reel.platforms})
                </span>
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#D1D5DB] bg-white text-xs font-semibold text-[#0A1F44] hover:bg-[#F9FAFB] cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copiado' : 'Copiar copy'}
                </button>
              </div>
              <pre className="p-3 rounded-md bg-[#F9FAFB] border border-[#E5E7EB] text-xs text-[#374151] whitespace-pre-wrap font-sans leading-relaxed max-h-28 overflow-y-auto">
                {reel.socialCaption}
              </pre>
            </div>

            {/* Export Tools */}
            <div className="pt-3 border-t border-[#E5E7EB]">
              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleExportVideo('mp4')}
                  disabled={exportState === 'recording' && exportMode !== 'mp4'}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Film className="w-4 h-4" />
                  {exportState === 'recording' && exportMode === 'mp4'
                    ? exportPhase === 'encoding'
                      ? `Codificando MP4 H.264 (${exportPct}%) · Cancelar`
                      : `Renderizando cuadros PNG (${exportPct}%) · Cancelar`
                    : exportState === 'done' && exportMode === 'mp4'
                    ? 'MP4 descargado ✓'
                    : voiceover
                    ? 'Descargar MP4 + Voz (IG / FB / LI)'
                    : 'Descargar MP4 Máx. Calidad (IG / FB / LI)'}
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setIsMobileSolo(true)}
                  disabled={exportState === 'recording'}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-white border border-[#0A1F44] text-[#0A1F44] text-xs font-semibold hover:bg-[#EFF6FF] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  Previsualizar 1:1 Mobile
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleDownloadPng}
                  disabled={exportState === 'recording'}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-white border border-[#D1D5DB] text-[#0A1F44] text-xs font-semibold hover:bg-[#F9FAFB] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Portada (.png)
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleExportVideo('webm')}
                  disabled={exportState === 'recording' && exportMode !== 'webm'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-white border border-[#D1D5DB] text-[#4B5563] text-xs font-medium hover:bg-[#F9FAFB] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {exportState === 'recording' && exportMode === 'webm'
                    ? `WebM (${exportPct}%)`
                    : '.webm'}
                </motion.button>
              </div>

              <p className="mt-1.5 text-[11px] text-[#6B7280]">
                MP4 nativo 1080×1920 · 30 fps exactos · H.264 High@4.2 CRF 12 (BT.709) + AAC 48 kHz · listo para subir directo a Instagram, Facebook y LinkedIn.
              </p>

              {exportState === 'recording' && (
                <div className="mt-2.5 w-full h-2 rounded-full bg-[#E5E7EB] overflow-hidden">
                  <motion.div
                    className="h-full bg-[#16A34A]"
                    animate={{ width: `${exportPct}%` }}
                    transition={MODAL_SPRING}
                  />
                </div>
              )}

              {exportError && (
                <p className="mt-2 text-xs font-medium text-[#DC2626]">{exportError}</p>
              )}
            </div>
          </div>

          {/* Bottom Prev / Next Reel Navigation */}
          <div className="mt-5 pt-3.5 border-t border-[#E5E7EB] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D1D5DB] bg-white text-xs font-semibold text-[#374151] hover:bg-[#F9FAFB] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Cápsula anterior
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D1D5DB] bg-white text-xs font-semibold text-[#374151] hover:bg-[#F9FAFB] cursor-pointer"
            >
              Siguiente cápsula
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Solo 1:1 Mobile Fullscreen Inspection Overlay */}
      {isMobileSolo && (
        <div
          className="fixed inset-0 z-[60] bg-[#07132B]/92 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={`Vista 1:1 Mobile — ${reel.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && exportState !== 'recording') {
              setIsMobileSolo(false);
            }
          }}
        >
          {/* Minimal Floating Header Bar */}
          <div className="w-full max-w-[520px] flex items-center justify-between gap-2 mb-2.5 text-white">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#CBD5E1]">
              <Smartphone className="w-4 h-4 text-[#4ADE80]" />
              <span className="tabular-nums-data">
                #{String(reel.id).padStart(2, '0')} ·{' '}
                {mobileFrameSize === '390' ? 'Mobile 1:1 (390×693)' : '9:16 Ampliado'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMobileFrameSize((m) => (m === '390' ? 'fit' : '390'))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                {mobileFrameSize === '390' ? 'Ampliar' : '1:1 (390px)'}
              </button>

              <button
                type="button"
                onClick={() => handleExportVideo('mp4')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                {exportState === 'recording'
                  ? `${exportPct}% · Cancelar`
                  : exportState === 'done'
                  ? 'MP4 Listo ✓'
                  : 'Descargar .mp4'}
              </button>

              <button
                type="button"
                onClick={() => setIsMobileSolo(false)}
                disabled={exportState === 'recording'}
                aria-label="Salir de vista 1:1 Mobile"
                className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white disabled:opacity-40 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Pure 1:1 Mobile 9:16 Stage (no studio chrome) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={MODAL_SPRING}
            className="aspect-[9/16] rounded-2xl overflow-hidden bg-[#F9FAFB] shadow-2xl ring-1 ring-white/20"
            style={{
              width:
                mobileFrameSize === '390'
                  ? 'min(390px, 92vw, calc((100dvh - 150px) * 9 / 16))'
                  : 'min(520px, 92vw, calc((100dvh - 150px) * 9 / 16))',
            }}
          >
            <ReelSvgCanvas
              reel={reel}
              timeSec={timeSec}
              durationSec={effectiveDuration}
              voiceover={voiceover}
              svgRef={svgRef}
              className="w-full h-full block"
            />
          </motion.div>

          {/* Minimal Floating Scrubber & Transport Controls */}
          <div
            className="mt-3 flex items-center gap-2.5 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-white"
            style={{
              width:
                mobileFrameSize === '390'
                  ? 'min(390px, 92vw, calc((100dvh - 150px) * 9 / 16))'
                  : 'min(520px, 92vw, calc((100dvh - 150px) * 9 / 16))',
            }}
          >
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={exportState === 'recording'}
              aria-label={isPlaying ? 'Pausar animación' : 'Reanudar animación'}
              className="p-1.5 rounded-md bg-white text-[#0A1F44] hover:bg-[#F3F4F6] disabled:opacity-50 cursor-pointer shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              disabled={exportState === 'recording'}
              aria-label="Reiniciar animación"
              className="p-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white disabled:opacity-50 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {voiceover && (
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? 'Activar audio' : 'Silenciar audio'}
                className="p-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#FCA5A5]" /> : <Volume2 className="w-3.5 h-3.5 text-[#4ADE80]" />}
              </button>
            )}

            <input
              type="range"
              min={0}
              max={effectiveDuration}
              step={0.05}
              value={Math.min(timeSec, effectiveDuration)}
              onChange={handleScrub}
              aria-label="Progreso en vista mobile"
              className="flex-1 accent-[#4ADE80] cursor-pointer min-w-0"
            />

            <span className="tabular-nums-data text-[11px] text-[#E2E8F0] shrink-0">
              {timeSec.toFixed(1)}s / {effectiveDuration.toFixed(1)}s
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
