import React, { useEffect, useRef, useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import type { ReelMeta } from '../data/reels';
import { getEffectiveDuration, type GeneratedVoiceover } from '../utils/voiceover';
import { ReelSvgCanvas } from './reels/ReelSvgCanvas';

interface ReelThumbnailCardProps {
  reel: ReelMeta;
  globalAutoPlay: boolean;
  voiceover?: GeneratedVoiceover;
  onOpen: (reel: ReelMeta) => void;
}

export const ReelThumbnailCard: React.FC<ReelThumbnailCardProps> = ({
  reel,
  globalAutoPlay,
  voiceover,
  onOpen,
}) => {
  const effectiveDuration = getEffectiveDuration(reel.durationSec, voiceover);
  const scaledPreviewTime = (reel.previewTimeSec / reel.durationSec) * effectiveDuration;

  const [isHovered, setIsHovered] = useState(false);
  const [timeSec, setTimeSec] = useState(scaledPreviewTime);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  const shouldAnimate = globalAutoPlay || isHovered;

  useEffect(() => {
    if (!shouldAnimate) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastRef.current = null;
      setTimeSec(scaledPreviewTime);
      return;
    }

    let elapsed = isHovered ? 0.35 : scaledPreviewTime;
    lastRef.current = null;

    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;
      elapsed = (elapsed + dt) % effectiveDuration;
      setTimeSec(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [shouldAnimate, isHovered, effectiveDuration, scaledPreviewTime]);

  return (
    <article
      className="group flex flex-col bg-white border border-[#E5E7EB] rounded-lg overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:border-[#9CA3AF]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 9:16 Vertical Thumbnail Stage */}
      <button
        type="button"
        onClick={() => onOpen(reel)}
        className="relative w-full aspect-[9/16] bg-[#F9FAFB] overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-[#0A1F44] cursor-pointer"
        aria-label={`Reproducir cápsula ${reel.id}: ${reel.title}`}
      >
        <ReelSvgCanvas
          reel={reel}
          timeSec={timeSec}
          durationSec={effectiveDuration}
          voiceover={voiceover}
          className="w-full h-full block"
        />

        {/* Subtle Hover Play Affordance */}
        <div className="pointer-events-none absolute inset-0 bg-[#0A1F44]/0 group-hover:bg-[#0A1F44]/10 transition-colors duration-150 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0A1F44] text-white text-xs font-semibold shadow-lg">
            <Play className="w-3.5 h-3.5 fill-current" />
            Abrir reproductor
          </span>
        </div>
      </button>

      {/* Flat Crisp Metadata Footer */}
      <div
        className="p-4 flex-1 flex flex-col justify-between border-t border-[#E5E7EB]"
        style={{ borderLeft: `4px solid ${reel.accentHex}` }}
      >
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] tabular-nums-data">
            <span className="inline-flex items-center gap-1.5">
              #{String(reel.id).padStart(2, '0')} · {voiceover ? effectiveDuration.toFixed(1) : reel.durationSec}s · 9:16
              {voiceover && (
                <span className="inline-flex items-center gap-0.5 text-[#16A34A] font-semibold">
                  · <Volume2 className="w-3 h-3" /> Voz
                </span>
              )}
            </span>
            <span className="truncate">{reel.platforms}</span>
          </div>

          <h3 className="mt-1.5 text-[15px] font-bold text-[#0A1F44] leading-snug">
            <button
              type="button"
              onClick={() => onOpen(reel)}
              className="text-left hover:underline focus-visible:outline-none cursor-pointer"
            >
              {reel.title}
            </button>
          </h3>

          <p className="mt-1.5 text-[13px] text-[#4B5563] leading-relaxed line-clamp-2">
            {reel.hook}
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#F3F4F6] flex items-center justify-between gap-2 text-xs">
          <span className="tabular-nums-data font-semibold text-[#16A34A] truncate">
            {reel.keyStat}
          </span>
          <button
            type="button"
            onClick={() => onOpen(reel)}
            className="shrink-0 font-semibold text-[#0A1F44] hover:text-[#16A34A] transition-colors cursor-pointer"
          >
            Ver / Exportar →
          </button>
        </div>
      </div>
    </article>
  );
};
