import React from 'react';
import type { ReelMeta } from '../../data/reels';
import type { CaseReelMeta } from '../../data/casosDosis';
import type { IndividualReelMeta } from '../../data/individuales';
import type { ErgoReelMeta } from '../../data/ergonomia';
import {
  getActiveVoiceCue,
  getVoiceEnergyAt,
  warpAudioTimeToSceneTime,
  type GeneratedVoiceover,
} from '../../utils/voiceover';
import { ReelFrameChrome } from '../OtoMarks';
import {
  Scene01Paradoja2Min,
  Scene02IlusionNRR,
  Scene03PuntoCiegoEPA,
  Scene04Sobreproteccion,
} from './scenesMitos';
import { Scene05EfectoBomba, Scene06Catalogo68 } from './scenesBiologia';
import {
  Scene07PrexorVigilancia,
  Scene08AlturaJornadaDS594,
  Scene09AudiometriaHFA,
} from './scenesNormativa';
import {
  Scene10SeleccionEPA70,
  Scene11QuimicaVerdeAGREE,
  Scene12RubrosChilenos,
} from './scenesHerramientas';
import { SceneCasoDosis } from './scenesCasosDosis';
import { SceneIndividual } from './scenesIndividuales';
import { SceneErgonomia } from './scenesErgonomia';

interface ReelSvgCanvasProps {
  reel: ReelMeta;
  timeSec: number;
  durationSec?: number;
  voiceover?: GeneratedVoiceover;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  className?: string;
}

export const ReelSvgCanvas: React.FC<ReelSvgCanvasProps> = ({
  reel,
  timeSec,
  durationSec,
  voiceover,
  svgRef,
  className = '',
}) => {
  const activeDuration = durationSec && durationSec > 0 ? durationSec : reel.durationSec;
  const progress = Math.max(0, Math.min(1, timeSec / activeDuration));

  // Couple animation timing to spoken beat landmarks from voiceover choreography
  const sceneT = warpAudioTimeToSceneTime(
    timeSec,
    activeDuration,
    reel.durationSec,
    reel.storyboardBeats,
    voiceover?.choreography
  );

  const voiceEnergy = getVoiceEnergyAt(timeSec, voiceover);
  const { cue: activeCue, progress: cueProgress } = getActiveVoiceCue(timeSec, voiceover);

  // Subtle kinetic stage emphasis on spoken cue hits (never clips or obscures cards)
  const kineticScale = activeCue
    ? 1 + Math.sin(Math.min(1, cueProgress) * Math.PI) * (activeCue.emphasis === 'alert' ? 0.016 : 0.01)
    : 1;

  const isErgo = 'layerId' in reel && (reel as { layerId?: string }).layerId === 'ergonomia';

  const renderScene = () => {
    if ('caseSpec' in reel && (reel as CaseReelMeta).caseSpec) {
      return <SceneCasoDosis t={sceneT} reel={reel as CaseReelMeta} />;
    }
    if (isErgo) {
      return <SceneErgonomia t={sceneT} reel={reel as ErgoReelMeta} />;
    }
    if ('motif' in reel && (reel as IndividualReelMeta).motif) {
      return <SceneIndividual t={sceneT} reel={reel as IndividualReelMeta} />;
    }
    switch (reel.id) {
      case 1:
        return <Scene01Paradoja2Min t={sceneT} />;
      case 2:
        return <Scene02IlusionNRR t={sceneT} />;
      case 3:
        return <Scene03PuntoCiegoEPA t={sceneT} />;
      case 4:
        return <Scene04Sobreproteccion t={sceneT} />;
      case 5:
        return <Scene05EfectoBomba t={sceneT} />;
      case 6:
        return <Scene06Catalogo68 t={sceneT} />;
      case 7:
        return <Scene07PrexorVigilancia t={sceneT} />;
      case 8:
        return <Scene08AlturaJornadaDS594 t={sceneT} />;
      case 9:
        return <Scene09AudiometriaHFA t={sceneT} />;
      case 10:
        return <Scene10SeleccionEPA70 t={sceneT} />;
      case 11:
        return <Scene11QuimicaVerdeAGREE t={sceneT} />;
      case 12:
        return <Scene12RubrosChilenos t={sceneT} />;
      default:
        return <Scene01Paradoja2Min t={sceneT} />;
    }
  };

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1080 1920"
      width="1080"
      height="1920"
      className={className}
      role="img"
      aria-label={`${reel.title} — ${reel.themeLabel}`}
    >
      <ReelFrameChrome
        reelNumber={reel.id}
        categoryLabel={reel.themeLabel}
        accentHex={reel.accentHex}
        ctaText={reel.ctaText}
        brandSubtitle={isErgo ? 'Ergonomía TMERT · MMC · Chile' : undefined}
        footerUrl={isErgo ? 'consultoria-sso.cl' : undefined}
        hideOtoCircle={isErgo}
        footerSubline={
          isErgo
            ? 'Protocolo TMERT V3 (Res. Ex. N° 1.697) · Circular N° 3849 SUSESO'
            : undefined
        }
        progress={progress}
        voiceEnergy={voiceEnergy}
        activeCue={activeCue}
        cueProgress={cueProgress}
        hasVoiceSync={Boolean(voiceover)}
        timeSec={timeSec}
      >
        <g transform={`translate(540, 960) scale(${kineticScale.toFixed(4)}) translate(-540, -960)`}>
          {renderScene()}
        </g>
      </ReelFrameChrome>
    </svg>
  );
};
