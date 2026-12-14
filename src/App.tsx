import { useCallback, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Calculator, ExternalLink, Layers, Loader2, Mic, Play, Square } from 'lucide-react';
import { REELS, THEME_GROUPS, type LayerId, type ReelMeta, type ThemeId } from './data/reels';
import { CASE_REELS, CASE_THEME_GROUPS } from './data/casosDosis';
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
  const [activeLayer, setActiveLayer] = useState<LayerId>('casos-dosis');
  const [activeFilter, setActiveFilter] = useState<'all' | ThemeId>('all');
  const [globalAutoPlay, setGlobalAutoPlay] = useState(false);
  const [selectedReel, setSelectedReel] = useState<ReelMeta | null>(null);

  const [savedDefaults, setSavedDefaults] = useState<SavedDefaultsStore>(() => loadSavedDefaults());
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>(() => loadSavedDefaults().preferredVoice);
  const [voiceovers, setVoiceovers] = useState<Record<number, GeneratedVoiceover>>({});
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [batchError, setBatchError] = useState('');
  const batchAbortRef = useRef(false);

  const activeThemeGroups = activeLayer === 'fundamentos' ? THEME_GROUPS : CASE_THEME_GROUPS;
  const activeReels: ReelMeta[] = activeLayer === 'fundamentos' ? REELS : CASE_REELS;
  const totalCatalogCount = REELS.length + CASE_REELS.length;

  const visibleThemes = useMemo(() => {
    if (activeFilter === 'all') return activeThemeGroups;
    return activeThemeGroups.filter((g) => g.id === activeFilter);
  }, [activeFilter, activeThemeGroups]);

  const activeVoiceCount = useMemo(
    () => activeReels.filter((r) => Boolean(voiceovers[r.id])).length,
    [activeReels, voiceovers]
  );

  const handleSelectLayer = (layer: LayerId) => {
    if (layer === activeLayer) return;
    setActiveLayer(layer);
    setActiveFilter('all');
  };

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

    const pending = activeReels.filter((r) => !voiceovers[r.id]);
    const targets = pending.length > 0 ? pending : activeReels;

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
    const idx = activeReels.findIndex((r) => r.id === selectedReel.id);
    if (idx === -1) return;
    const prevIdx = (idx - 1 + activeReels.length) % activeReels.length;
    setSelectedReel(activeReels[prevIdx]);
  };

  const handleNextReel = () => {
    if (!selectedReel) return;
    const idx = activeReels.findIndex((r) => r.id === selectedReel.id);
    if (idx === -1) return;
    const nextIdx = (idx + 1) % activeReels.length;
    setSelectedReel(activeReels[nextIdx]);
  };

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: 'spring', mass: 0.8, stiffness: 220, damping: 24 }}
    >
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col">
      {/* Top Bar (flat crisp engineering + exact Consultoría SSO Navy logo & OTO mark) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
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
            {activeThemeGroups.map((group) => (
              <a
                key={`${activeLayer}-${group.id}`}
                href={`#tema-${group.id}`}
                onClick={() => setActiveFilter('all')}
                className="hover:text-[#0A1F44] transition-colors whitespace-nowrap shrink-0"
              >
                {group.order}. {group.title.split(',')[0].split(' ')[0]}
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
        {/* Layer Switcher Bar */}
        <div
          className="mb-6 inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-[#E5E7EB] rounded-xl shadow-xs"
          role="tablist"
          aria-label="Seleccionar capa de animaciones"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeLayer === 'fundamentos'}
            onClick={() => handleSelectLayer('fundamentos')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeLayer === 'fundamentos'
                ? 'bg-[#0A1F44] text-white'
                : 'text-[#4B5563] hover:text-[#0A1F44] hover:bg-[#F3F4F6]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Capa 1 · Cápsulas Fundamentales ({REELS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeLayer === 'casos-dosis'}
            onClick={() => handleSelectLayer('casos-dosis')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeLayer === 'casos-dosis'
                ? 'bg-[#16A34A] text-white'
                : 'text-[#4B5563] hover:text-[#0A1F44] hover:bg-[#F3F4F6]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Capa 2 · Casos Calculadora de Dosis ({CASE_REELS.length})
          </button>
        </div>

        {/* Hero Intro & Controls */}
        <section className="pb-8 border-b border-[#E5E7EB]">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs text-[#6B7280] tabular-nums-data">
                PREXOR v4 (Res. Ex. E5921/25) · D.S. N° 594 · Formato vertical 9:16 (1080×1920) · {activeVoiceCount}/{activeReels.length} locuciones listas en esta capa
              </p>
              <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold text-[#0A1F44] tracking-tight text-balance">
                {activeLayer === 'fundamentos'
                  ? 'Biblioteca de Animaciones Cortas · Ruido y Ototóxicos'
                  : 'Capa 2 · Simulaciones Reales en Calculadora de Dosis'}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#4B5563] leading-relaxed">
                {activeLayer === 'fundamentos'
                  ? '12 cápsulas verticales listas para LinkedIn, Instagram Reels, TikTok y Facebook. Genera locuciones en español con IA, previsualiza sincronizado con el audio y exporta cada video con voz en .webm o portada en .png.'
                  : '20 historias reales por rubro —incluyendo el taller de señaléticas de Don Juanito, minería en altura, turnos de 12 horas, solventes ototóxicos y comparativas q = 3 vs q = 5— mostrando el ingreso de mediciones y resultados en la Calculadora de Dosis.'}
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
                    {activeVoiceCount === activeReels.length
                      ? 'Regenerar locuciones de esta capa'
                      : `Generar locuciones (${activeReels.length - activeVoiceCount} pendientes)`}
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
              Todas ({activeReels.length})
            </button>
            {activeThemeGroups.map((group) => {
              const count = activeReels.filter((r) => r.themeId === group.id).length;
              const isSelected = activeFilter === group.id;
              return (
                <button
                  key={`${activeLayer}-${group.id}`}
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
                  {group.order}. {group.title.split(',')[0].split(' ')[0]} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {/* Stacked Thematic Thumbnail Sections */}
        <div className="mt-10 space-y-14">
          {visibleThemes.map((group) => {
            const groupReels = activeReels.filter((r) => r.themeId === group.id);
            return (
              <section
                key={`${activeLayer}-${group.id}`}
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
              Consultoría SSO · Sitio de difusión gratuita sobre exposición ocupacional a ruido y ototóxicos · PREXOR v4 y D.S. N° 594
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
          totalCount={totalCatalogCount}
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
