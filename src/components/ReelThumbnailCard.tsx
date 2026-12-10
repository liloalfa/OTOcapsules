import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Volume2 } from 'lucide-react';
import type { ReelMeta } from '../data/reels';
import { getEffectiveDuration, type GeneratedVoiceover } from '../utils/voiceover';
import { ReelSvgCanvas } from './reels/ReelSvgCanvas';

interface ReelThumbnailCardProps {
  reel: ReelMeta;
  index?: number;
  globalAutoPlay: boolean;
  voiceover?: GeneratedVoiceover;
  onOpen: (reel: ReelMeta) => void;
}

const CARD_SPRING = {
  type: 'spring' as const,
  mass: 0.8,
  stiffness: 220,
  damping: 24,
  velocity: 1.8,
};

const cardContainerVariants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.92,
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...CARD_SPRING,
      delay: Math.min(index, 7) * 0.045,
      when: 'beforeChildren' as const,
      staggerChildren: 0.045,
    },
  }),
};

const metaRevealVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: CARD_SPRING,
  },
};

const titleVerticalClipVariants = {
  hidden: {
    clipPath: 'inset(100% 0% 0% 0%)',
    y: 14,
    opacity: 0,
  },
  visible: {
    clipPath: 'inset(0% 0% 0% 0%)',
    y: 0,
    opacity: 1,
    transition: CARD_SPRING,
  },
};

export const ReelThumbnailCard: React.FC<ReelThumbnailCardProps> = ({
  reel,
  index = 0,
  globalAutoPlay,
  voiceover,
  onOpen,
}) => {
  const effectiveDuration = getEffectiveDuration(reel.durationSec, voiceover);
  const scaledPreviewTime = (reel.previewTimeSec / reel.durationSec) * effectiveDuration;

  const [isHovered, setIsHovered] = useState(false);
  const [clickFlash, setClickFlash] = useState(false);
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

  const handleTriggerOpen = () => {
    setClickFlash(true);
    setTimeout(() => setClickFlash(false), 480);
    onOpen(reel);
  };

  return (
    <motion.article
      custom={index}
      variants={cardContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      whileHover={{ y: -3, transition: CARD_SPRING }}
      whileTap={{ scale: 0.96, transition: CARD_SPRING }}
      className={`group relative flex flex-col bg-white border border-[#E5E7EB] rounded-lg overflow-hidden hover:shadow-md hover:border-[#9CA3AF] ${
        clickFlash ? 'ui-border-flash' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Border flash overlay on click */}
      {clickFlash && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-lg ring-2 ring-[#16A34A] ui-border-flash"
        />
      )}

      {/* 9:16 Vertical Thumbnail Stage */}
      <button
        type="button"
        onClick={handleTriggerOpen}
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

        {/* Spring Hover Play Affordance */}
        <motion.div
          animate={{
            backgroundColor: isHovered ? 'rgba(10, 31, 68, 0.10)' : 'rgba(10, 31, 68, 0)',
          }}
          transition={CARD_SPRING}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <motion.span
            initial={false}
            animate={
              isHovered
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.9, y: 8 }
            }
            transition={CARD_SPRING}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0A1F44] text-white text-xs font-semibold shadow-lg"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Abrir reproductor
          </motion.span>
        </motion.div>
      </button>

      {/* Flat Crisp Metadata Footer with 45ms internal stagger + vertical clip-path title */}
      <div
        className="p-4 flex-1 flex flex-col justify-between border-t border-[#E5E7EB]"
        style={{ borderLeft: `4px solid ${reel.accentHex}` }}
      >
        <div>
          <motion.div
            variants={metaRevealVariants}
            className="flex items-center justify-between gap-2 text-xs text-[#6B7280] tabular-nums-data"
          >
            <span className="inline-flex items-center gap-1.5">
              #{String(reel.id).padStart(2, '0')} · {voiceover ? effectiveDuration.toFixed(1) : reel.durationSec}s · 9:16
              {voiceover && (
                <span className="inline-flex items-center gap-0.5 text-[#16A34A] font-semibold">
                  · <Volume2 className="w-3 h-3" /> Voz
                </span>
              )}
            </span>
            <span className="truncate">{reel.platforms}</span>
          </motion.div>

          <motion.h3
            variants={titleVerticalClipVariants}
            className="mt-1.5 text-[15px] font-bold text-[#0A1F44] leading-snug"
          >
            <button
              type="button"
              onClick={handleTriggerOpen}
              className="text-left hover:underline focus-visible:outline-none cursor-pointer"
            >
              {reel.title}
            </button>
          </motion.h3>

          <motion.p
            variants={metaRevealVariants}
            className="mt-1.5 text-[13px] text-[#4B5563] leading-relaxed line-clamp-2"
          >
            {reel.hook}
          </motion.p>
        </div>

        <motion.div
          variants={metaRevealVariants}
          className="mt-3 pt-2.5 border-t border-[#F3F4F6] flex items-center justify-between gap-2 text-xs"
        >
          <span className="tabular-nums-data font-semibold text-[#16A34A] truncate">
            {reel.keyStat}
          </span>
          <button
            type="button"
            onClick={handleTriggerOpen}
            className="shrink-0 font-semibold text-[#0A1F44] hover:text-[#16A34A] transition-colors cursor-pointer"
          >
            Ver / Exportar →
          </button>
        </motion.div>
      </div>
    </motion.article>
  );
};
