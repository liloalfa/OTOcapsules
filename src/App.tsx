import { useCallback, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ExternalLink, Loader2, Mic, Play, Square } from 'lucide-react';
import { REELS, THEME_GROUPS, type ReelMeta, type ThemeId } from './data/reels';
import { ConsultoriaLogoSvg, OtoCircleSvg } from './components/OtoMarks';
import { ReelThumbnailCard } from './components/ReelThumbnailCard';
import { ReelStudioModal } from './components/ReelStudioModal';
import {
  requestVoiceover,
  VOICE_OPTIONS,
  type GeneratedVoiceover,
  type VoiceName,
} from './utils/voiceover';
import {
  loadSavedDefaults,
  persistSavedDefaults,
  resolveReelDefaults,
  type SavedDefaultsStore,
} from './utils/promptDefaults';

export default function App() {
  const [activeFilter, setActiveFilter] = useState<'all' | ThemeId>('all');
  const [globalAutoPlay, setGlobalAutoPlay] = useState(false);
  const [selectedReel, setSelectedReel] = useState<ReelMeta | null>(null);

  const [savedDefaults, setSavedDefaults] = useState<SavedDefaultsStore>(() => loadSavedDefaults());
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>(() => loadSavedDefaults().preferredVoice);
  const [voiceovers, setVoiceovers] = useState<Record<number, GeneratedVoiceover>>({});
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [batchError, setBatchError] = useState('');
  const batchAbortRef = useRef(false);

  const visibleThemes = useMemo(() => {
    if (activeFilter === 'all') return THEME_GROUPS;
    return THEME_GROUPS.filter((g) => g.id === activeFilter);
  }, [activeFilter]);

  const voiceCount = Object.keys(voiceovers).length;

  const handleSaveVoiceover = useCallback((reelId: number, voiceover: GeneratedVoiceover) => {
    setVoiceovers((prev) => {
      if (prev[reelId]?.url) {
        URL.revokeObjectURL(prev[reelId].url);
      }
      return { ...prev, [reelId]: voiceover };
    });
  }, []);

  const handleSavePromptDefault = useCallback(
    (reelId: number, payload: { script: string; voice: VoiceName; stylePrompt: string }) => {
      setSavedDefaults((prev) => {
        const next: SavedDefaultsStore = {
          preferredVoice: payload.voice,
          reels: {
            ...prev.reels,
            [reelId]: {
              ...payload,
              updatedAt: new Date().toISOString(),
            },
          },
        };
        persistSavedDefaults(next);
        return next;
      });
      setSelectedVoice(payload.voice);
    },
    []
  );

  const handleResetPromptDefault = useCallback((reelId: number) => {
    setSavedDefaults((prev) => {
      const nextReels = { ...prev.reels };
      delete nextReels[reelId];
      const next: SavedDefaultsStore = {
        ...prev,
        reels: nextReels,
      };
      persistSavedDefaults(next);
      return next;
    });
  }, []);

  const handleBatchGenerate = async () => {
    if (batchProgress) {
      batchAbortRef.current = true;
      return;
    }

    const pending = REELS.filter((r) => !voiceovers[r.id]);
    const targets = pending.length > 0 ? pending : REELS;

    batchAbortRef.current = false;
    setBatchError('');
    setBatchProgress({ current: 0, total: targets.length });

    for (let i = 0; i < targets.length; i++) {
      if (batchAbortRef.current) break;
      const reel = targets[i];
      setBatchProgress({ current: i + 1, total: targets.length });
      const resolved = resolveReelDefaults(reel.id, reel.voiceoverScript, savedDefaults);
      const voiceToUse = savedDefaults.reels[reel.id] ? resolved.voice : selectedVoice;
      const styleToUse = savedDefaults.reels[reel.id] ? resolved.stylePrompt : undefined;
      try {
        const generated = await requestVoiceover({
          text: resolved.script,
          voiceName: voiceToUse,
          style: styleToUse,
          reelTitle: reel.title,
          storyboardBeats: reel.storyboardBeats,
        });
        handleSaveVoiceover(reel.id, generated);
      } catch (err) {
        setBatchError(
          err instanceof Error
            ? `Error en cápsula #${reel.id}: ${err.message}`
            : `Error al generar locución #${reel.id}`
        );
        break;
      }
    }

    setBatchProgress(null);
  };

  const handlePrevReel = () => {
    if (!selectedReel) return;
    const idx = REELS.findIndex((r) => r.id === selectedReel.id);
    const prevIdx = (idx - 1 + REELS.length) % REELS.length;
    setSelectedReel(REELS[prevIdx]);
  };

  const handleNextReel = () => {
    if (!selectedReel) return;
    const idx = REELS.findIndex((r) => r.id === selectedReel.id);
    const nextIdx = (idx + 1) % REELS.length;
    setSelectedReel(REELS[nextIdx]);
  };

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: 'spring', mass: 0.8, stiffness: 220, damping: 24 }}
    >
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col">
      {/* Top Bar (flat crisp engineering + exact Consultoría SSO Navy logo & OTO mark) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Mark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#0A1F44]"
          >
            <ConsultoriaLogoSvg height={42} color="#0A1F44" className="shrink-0" />
            <span className="text-base sm:text-lg font-bold tracking-tight">
              Consultoría SSO
            </span>
            <OtoCircleSvg size={24} className="shrink-0" />
          </a>

          {/* Zone 2: Thematic Section Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4B5563]">
            {THEME_GROUPS.map((group) => (
              <a
                key={group.id}
                href={`#tema-${group.id}`}
                onClick={() => setActiveFilter('all')}
                className="hover:text-[#0A1F44] transition-colors whitespace-nowrap shrink-0"
              >
                {group.order}.{' '}
                {group.id === 'mitos'
                  ? 'Mitos'
                  : group.id === 'biologia'
                  ? 'Biología'
                  : group.id === 'normativa'
                  ? 'Normativa'
                  : 'Herramientas'}
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary External Action */}
          <div className="flex items-center shrink-0">
            <a
              href="https://oto.consultoria-sso.cl"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0A1F44] text-white text-xs font-semibold hover:bg-[#122E63] transition-colors whitespace-nowrap shrink-0"
            >
              Ir a Ototox
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Hero Intro & Controls */}
        <section className="pb-8 border-b border-[#E5E7EB]">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs text-[#6B7280] tabular-nums-data">
                PREXOR v4 (Res. Ex. E5921/25) · D.S. N° 594 · Formato vertical 9:16 (1080×1920) · {voiceCount}/12 locuciones listas
              </p>
              <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold text-[#0A1F44] tracking-tight text-balance">
                Biblioteca de Animaciones Cortas · Ruido y Ototóxicos
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#4B5563] leading-relaxed">
                12 cápsulas verticales listas para LinkedIn, Instagram Reels, TikTok y Facebook. Genera locuciones en español con IA, previsualiza sincronizado con el audio y exporta cada video con voz en <code>.webm</code> o portada en <code>.png</code>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value as VoiceName)}
                disabled={Boolean(batchProgress)}
                aria-label="Voz para generación de locuciones"
                className="px-3 py-2 rounded-lg border border-[#D1D5DB] bg-white text-xs font-medium text-[#0A1F44] focus:outline-2 focus:outline-[#0A1F44]"
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleBatchGenerate}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0A1F44] text-white text-xs font-semibold hover:bg-[#122E63] transition-colors cursor-pointer whitespace-nowrap"
              >
                {batchProgress ? (
                  <>
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                      className="inline-flex"
                    >
                      <Loader2 className="w-3.5 h-3.5" />
                    </motion.span>
                    Generando {batchProgress.current}/{batchProgress.total} (Detener)
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    {voiceCount === REELS.length
                      ? 'Regenerar todas las locuciones'
                      : `Generar locuciones (${REELS.length - voiceCount} pendientes)`}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setGlobalAutoPlay((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  globalAutoPlay
                    ? 'bg-[#16A34A] border-[#16A34A] text-white hover:bg-[#15803D]'
                    : 'bg-white border-[#D1D5DB] text-[#0A1F44] hover:bg-[#F3F4F6]'
                }`}
              >
                {globalAutoPlay ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Detener grilla
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Animar miniaturas
                  </>
                )}
              </button>
            </div>
          </div>

          {batchError && (
            <p className="mt-3 text-xs font-semibold text-[#DC2626]">{batchError}</p>
          )}

          {/* Segmented Theme Filter */}
          <div
            className="mt-6 inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#F3F4F6] border border-[#E5E7EB] rounded-lg"
            role="tablist"
            aria-label="Filtrar cápsulas por temática"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'all'}
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeFilter === 'all'
                  ? 'bg-white text-[#0A1F44] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              Todas ({REELS.length})
            </button>
            {THEME_GROUPS.map((group) => {
              const count = REELS.filter((r) => r.themeId === group.id).length;
              const isSelected = activeFilter === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(group.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-[#0A1F44] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {group.order}. {group.title.split(' ')[0]} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {/* Stacked Thematic Thumbnail Sections */}
        <div className="mt-10 space-y-14">
          {visibleThemes.map((group) => {
            const groupReels = REELS.filter((r) => r.themeId === group.id);
            return (
              <section
                key={group.id}
                id={`tema-${group.id}`}
                className="scroll-mt-24"
              >
                <div
                  className="pl-4 mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2"
                  style={{ borderLeft: `4px solid ${group.accentHex}` }}
                >
                  <div>
                    <div className="text-xs font-bold text-[#6B7280] tabular-nums-data">
                      BLOQUE {group.order} · {groupReels.length} CÁPSULAS VERTICALES 9:16
                    </div>
                    <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#0A1F44]">
                      {group.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      {group.subtitle}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {groupReels.map((reel, idx) => (
                    <ReelThumbnailCard
                      key={reel.id}
                      reel={reel}
                      index={idx}
                      globalAutoPlay={globalAutoPlay}
                      voiceover={voiceovers[reel.id]}
                      onOpen={setSelectedReel}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      {/* Quiet Footer matching oto.consultoria-sso.cl */}
      <footer className="mt-16 bg-white border-t border-[#E5E7EB]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div className="flex items-center gap-2.5">
            <OtoCircleSvg size={20} className="shrink-0" />
            <span>
              Consultoría SSO · Sitio de difusión y ayuda sobre exposición ocupacional a ruido y ototóxicos · PREXOR v4 y D.S. N° 594
            </span>
          </div>
          <a
            href="https://oto.consultoria-sso.cl"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0A1F44] hover:text-[#16A34A] whitespace-nowrap"
          >
            oto.consultoria-sso.cl
          </a>
        </div>
      </footer>

      {/* 9:16 Interactive Studio Modal */}
      {selectedReel && (
        <ReelStudioModal
          reel={selectedReel}
          totalCount={REELS.length}
          voiceover={voiceovers[selectedReel.id]}
          savedDefault={resolveReelDefaults(
            selectedReel.id,
            selectedReel.voiceoverScript,
            savedDefaults
          )}
          onSaveVoiceover={handleSaveVoiceover}
          onSaveDefault={handleSavePromptDefault}
          onResetDefault={handleResetPromptDefault}
          onClose={() => setSelectedReel(null)}
          onPrev={handlePrevReel}
          onNext={handleNextReel}
        />
      )}
    </div>
    </MotionConfig>
  );
}
