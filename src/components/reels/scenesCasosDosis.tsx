import React from 'react';
import {
  computeScenarioTotals,
  type CaseMotifId,
  type CaseReelMeta,
} from '../../data/casosDosis';
import {
  cameraPush,
  clamp01,
  expoOut,
  flashPulse,
  lerp,
  power3In,
  power3InOut,
  seg,
  springAt,
  springCardCascade,
} from '../../utils/anim';
import {
  CardBorderFlash,
  SpecularSweep,
  StudioCursor,
  VerticalClipTitle,
} from '../OtoMarks';

function splitHeadline(title: string): [string, string] {
  if (title.length <= 24) return [title, ''];
  const mid = Math.floor(title.length * 0.48);
  let splitIdx = -1;
  let bestDist = Infinity;
  for (let i = 6; i < title.length - 5; i++) {
    if (title[i] === ' ' || title[i] === ':' || title[i] === '·') {
      const dist = Math.abs(i - mid);
      if (dist < bestDist) {
        bestDist = dist;
        splitIdx = title[i] === ':' ? i + 1 : i;
      }
    }
  }
  if (splitIdx === -1) return [title, ''];
  const l1 = title.slice(0, splitIdx).trim();
  const l2 = title.slice(splitIdx).trim();
  return [l1, l2];
}

function fitFontSize(text: string, maxPx: number, maxWidth: number, factor = 0.56): number {
  const est = text.length * maxPx * factor;
  if (est <= maxWidth) return maxPx;
  return Math.max(17, Math.floor((maxWidth / (text.length * factor))));
}

/**
 * Bespoke vector illustration per occupational scenario (never generic emojis or icons).
 * Centered inside a 210x170 visual viewport at (x, y).
 */
const CaseMotifVisual: React.FC<{
  motif: CaseMotifId;
  t: number;
  accentHex: string;
  x: number;
  y: number;
}> = ({ motif, t, accentHex, x, y }) => {
  const spin = (t * 240) % 360;
  const hammerAngle = Math.sin(t * 9) * 16 - 8;
  const wavePhase = (t * 2.2) % 1;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="0" width="212" height="172" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />

      {motif === 'don-juanito' && (
        <g>
          {/* Yellow Roadwork Signal Diamond (Señalética Vial) */}
          <g transform="translate(154, 52)">
            <rect
              x="-34"
              y="-34"
              width="68"
              height="68"
              rx="8"
              transform="rotate(45)"
              fill="#FACC15"
              stroke="#0A1F44"
              strokeWidth="4"
            />
            <rect
              x="-27"
              y="-27"
              width="54"
              height="54"
              rx="5"
              transform="rotate(45)"
              fill="none"
              stroke="#0A1F44"
              strokeWidth="2"
            />
            <path d="M -8 10 L 0 -10 L 8 10 M -5 4 L 5 4" fill="none" stroke="#0A1F44" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Spinning Circular Saw Blade (100.6 dBA) */}
          <g transform={`translate(56, 60) rotate(${spin})`}>
            <circle cx="0" cy="0" r="32" fill="#E2E8F0" stroke="#0A1F44" strokeWidth="3" />
            <circle cx="0" cy="0" r="24" fill="none" stroke="#64748B" strokeWidth="2" strokeDasharray="6 4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <polygon
                key={a}
                points="-4,-32 4,-32 2,-40 -2,-40"
                fill="#DC2626"
                transform={`rotate(${a})`}
              />
            ))}
            <circle cx="0" cy="0" r="8" fill="#0A1F44" />
          </g>

          {/* Carpenter Hammer + Nail Impact Wave (137.7 dBCpeak) */}
          <g transform="translate(88, 132)">
            <rect x="-56" y="12" width="118" height="12" rx="3" fill="#D97706" opacity="0.28" stroke="#B45309" strokeWidth="2" />
            <line x1="12" y1="-2" x2="12" y2="12" stroke="#334155" strokeWidth="4" />
            <circle cx="12" cy="-2" r={8 + wavePhase * 22} fill="none" stroke="#DC2626" strokeWidth="2.5" opacity={1 - wavePhase} />
            <g transform={`translate(-22, 2) rotate(${hammerAngle})`}>
              <rect x="0" y="-4" width="38" height="7" rx="3" fill="#92400E" />
              <path d="M 32 -14 L 46 -14 L 46 6 L 34 6 L 34 -4 L 24 -8 Z" fill="#0A1F44" />
            </g>
          </g>
        </g>
      )}

      {motif === 'ab-control' && (
        <g>
          {/* Split Before/After Shield + Acoustic Silencer */}
          <rect x="18" y="24" width="80" height="124" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
          <text x="58" y="64" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
            96.9
          </text>
          <text x="58" y="88" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="14" fontWeight="700" fill="#991B1B">
            1564%
          </text>
          <path d="M 34 118 Q 58 98 82 118" fill="none" stroke="#DC2626" strokeWidth="4" />
          <rect x="114" y="24" width="80" height="124" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.5" />
          <text x="154" y="64" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#16A34A">
            87.0
          </text>
          <text x="154" y="88" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="14" fontWeight="700" fill="#166534">
            159%
          </text>
          <path d="M 134 114 L 148 128 L 176 102" fill="none" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {motif === 'grinder' && (
        <g transform="translate(106, 88)">
          <g transform={`rotate(${spin})`}>
            <circle cx="0" cy="0" r="46" fill="#CBD5E1" stroke="#0A1F44" strokeWidth="4" />
            <circle cx="0" cy="0" r="14" fill="#DC2626" />
          </g>
          <path d="M -54 -44 A 62 62 0 0 1 56 -36" fill="none" stroke="#0A1F44" strokeWidth="10" strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1={32 + i * 8}
              y1={28 + i * 4}
              x2={56 + ((t * 60 + i * 15) % 24)}
              y2={42 + i * 8}
              stroke="#EA580C"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}

      {(motif === 'welding' || motif === 'foundry') && (
        <g transform="translate(106, 88)">
          <path d="M -38 -48 L 38 -48 L 46 20 L 0 54 L -46 20 Z" fill="#0A1F44" stroke="#334155" strokeWidth="3" />
          <rect x="-26" y="-24" width="52" height="22" rx="4" fill="#38BDF8" />
          <circle cx="44" cy="36" r={10 + wavePhase * 16} fill="#F97316" opacity={0.85 - wavePhase * 0.6} />
          <path d="M -46 -32 Q -64 -52 -42 -66" fill="none" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <path d="M 46 -32 Q 64 -52 42 -66" fill="none" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </g>
      )}

      {motif === 'asphalt' && (
        <g>
          <rect x="20" y="120" width="172" height="26" rx="4" fill="#334155" />
          <line x1="36" y1="133" x2="176" y2="133" stroke="#FACC15" strokeWidth="4" strokeDasharray="16 10" />
          <g transform={`translate(74, 96) rotate(${spin})`}>
            <circle cx="0" cy="0" r="32" fill="#94A3B8" stroke="#0A1F44" strokeWidth="4" />
            <circle cx="0" cy="0" r="10" fill="#0A1F44" />
          </g>
          <rect x="122" y="54" width="56" height="42" rx="8" fill="#EA580C" stroke="#0A1F44" strokeWidth="3" />
          <circle cx="150" cy="108" r="18" fill="#1E293B" stroke="#0A1F44" strokeWidth="3" />
        </g>
      )}

      {motif === 'sawmill' && (
        <g>
          <rect x="34" y="42" width="144" height="24" rx="12" fill="#B45309" stroke="#78350F" strokeWidth="3" />
          <rect x="34" y="76" width="144" height="24" rx="12" fill="#D97706" stroke="#78350F" strokeWidth="3" />
          <line x1="106" y1="20" x2="106" y2="152" stroke="#0A1F44" strokeWidth="6" strokeDasharray="10 6" />
          <circle cx="106" cy="88" r={16 + wavePhase * 22} fill="none" stroke="#DC2626" strokeWidth="3" opacity={1 - wavePhase} />
          <text x="106" y="142" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="800" fill="#0A1F44">
            TURNO 9H
          </text>
        </g>
      )}

      {(motif === 'printing' || motif === 'paint' || motif === 'plastics' || motif === 'chem-lab') && (
        <g>
          {/* Mechanical gear + chemical Erlenmeyer flask synergy */}
          <g transform={`translate(68, 76) rotate(${spin * 0.4})`}>
            <circle cx="0" cy="0" r="30" fill="#CBD5E1" stroke="#0A1F44" strokeWidth="4" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <rect key={a} x="-5" y="-40" width="10" height="12" rx="2" fill="#0A1F44" transform={`rotate(${a})`} />
            ))}
            <circle cx="0" cy="0" r="10" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="3" />
          </g>
          <g transform="translate(148, 90)">
            <path d="M -12 -46 L 12 -46 L 12 -22 L 34 32 Q 36 44 22 44 L -22 44 Q -36 44 -34 32 L -12 -22 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="3.5" />
            <path d="M -26 14 L 26 14 L 32 32 Q 34 40 22 40 L -22 40 Q -34 40 -32 32 Z" fill="#F59E0B" opacity="0.7" />
            <circle cx="-6" cy="-56" r="5" fill="#D97706" opacity={0.4 + 0.5 * Math.sin(t * 5)} />
            <circle cx="10" cy="-64" r="4" fill="#DC2626" opacity={0.4 + 0.5 * Math.cos(t * 5)} />
          </g>
        </g>
      )}

      {motif === 'bottling' && (
        <g transform="translate(46, 36)">
          {[0, 48, 96].map((bx, i) => (
            <g key={bx} transform={`translate(${bx}, ${Math.sin(t * 10 + i) * 3})`}>
              <path d="M 8 0 L 20 0 L 20 18 L 28 32 L 28 98 L 0 98 L 0 32 L 8 18 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
              <rect x="6" y="46" width="16" height="24" rx="2" fill="#0284C7" opacity="0.35" />
            </g>
          ))}
          <text x="62" y="122" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="16" fontWeight="800" fill="#0284C7">
            2–4 kHz
          </text>
        </g>
      )}

      {motif === 'mining-height' && (
        <g>
          {/* Cordillera mountain peak + 3.800 msnm + drill */}
          <polygon points="18,136 78,36 126,102 152,62 194,136" fill="#CBD5E1" stroke="#0A1F44" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="78,36 62,64 78,58 94,64" fill="#FFFFFF" />
          <rect x="26" y="18" width="160" height="30" rx="6" fill="#0A1F44" />
          <text x="106" y="39" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="16" fontWeight="800" fill="#86EFAC">
            3.800 msnm · 12H
          </text>
        </g>
      )}

      {motif === 'crusher' && (
        <g transform="translate(106, 88)">
          <polygon points="-58,-48 58,-48 26,18 -26,18" fill="#E2E8F0" stroke="#0A1F44" strokeWidth="3.5" />
          <polygon points="-24,-34 0,-12 18,-36 32,-16 -6,-2" fill="#64748B" />
          <rect x="-56" y="34" width="112" height="24" rx="6" fill="#DC2626" />
          <text x="0" y="51" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="15" fontWeight="800" fill="#FFFFFF">
            1h = 99% DOSIS
          </text>
        </g>
      )}

      {motif === 'truck-cab' && (
        <g transform="translate(36, 42)">
          <path d="M 10 20 L 84 20 L 118 52 L 118 92 L 10 92 Z" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="24,32 76,32 100,54 24,54" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
          <circle cx="38" cy="96" r="16" fill="#0A1F44" />
          <circle cx="102" cy="96" r="16" fill="#0A1F44" />
          <text x="70" y="14" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="15" fontWeight="800" fill="#16A34A">
            SELLOS vs ROTO
          </text>
        </g>
      )}

      {motif === 'agro' && (
        <g transform="translate(40, 44)">
          <rect x="26" y="24" width="76" height="44" rx="8" fill="#16A34A" stroke="#0A1F44" strokeWidth="3" />
          <circle cx="40" cy="76" r="24" fill="#0A1F44" />
          <circle cx="40" cy="76" r="10" fill="#86EFAC" />
          <circle cx="98" cy="84" r="15" fill="#0A1F44" />
          <path d="M 108 32 Q 134 18 144 46" fill="none" stroke="#D97706" strokeWidth="4" strokeDasharray="5 4" />
        </g>
      )}

      {motif === 'logistics' && (
        <g transform="translate(32, 38)">
          <rect x="6" y="42" width="72" height="58" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
          <path d="M 86 58 L 138 58 L 154 48 L 154 74 L 138 66 L 86 66 Z" fill="#0A1F44" />
          <path d="M 156 54 L 178 44 M 158 61 L 182 61 M 156 68 L 178 78" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
          <text x="74" y="22" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="16" fontWeight="800" fill="#16A34A">
            VENTURI -15 dB
          </text>
        </g>
      )}

      {motif === 'chile-osha' && (
        <g>
          <rect x="20" y="26" width="80" height="120" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
          <text x="60" y="64" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
            q = 3
          </text>
          <text x="60" y="96" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="800" fill="#991B1B">
            1564%
          </text>
          <text x="60" y="124" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="14" fontWeight="700" fill="#DC2626">
            CHILE
          </text>
          <rect x="112" y="26" width="80" height="120" rx="10" fill="#EFF6FF" stroke="#0A1F44" strokeWidth="2.5" />
          <text x="152" y="64" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#0A1F44">
            q = 5
          </text>
          <text x="152" y="96" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="800" fill="#1E3A8A">
            212%
          </text>
          <text x="152" y="124" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="14" fontWeight="700" fill="#0A1F44">
            OSHA
          </text>
        </g>
      )}

      {motif === 'peak-wave' && (
        <g transform="translate(20, 88)">
          <line x1="0" y1="0" x2="172" y2="0" stroke="#CBD5E1" strokeWidth="2" />
          <path
            d="M 4 0 L 28 0 L 34 -54 L 40 44 L 48 -18 L 56 12 L 88 0 L 106 0 L 112 -64 L 118 50 L 126 -22 L 134 10 L 168 0"
            fill="none"
            stroke="#DC2626"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <text x="86" y="64" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="16" fontWeight="800" fill="#DC2626">
            138.8 dBCpeak
          </text>
        </g>
      )}

      {motif === 'dental' && (
        <g transform="translate(106, 86)">
          <path d="M -24 -44 Q 0 -58 24 -44 Q 38 -20 26 22 Q 18 52 8 44 Q 0 18 -8 44 Q -18 52 -26 22 Q -38 -20 -24 -44 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="4" />
          <line x1="-58" y1="-26" x2="-12" y2="-10" stroke="#0A1F44" strokeWidth="7" strokeLinecap="round" />
          <circle cx="-10" cy="-9" r={10 + wavePhase * 16} fill="none" stroke="#0284C7" strokeWidth="2.5" opacity={1 - wavePhase} />
        </g>
      )}

      {/* Subtle corner accent dot */}
      <circle cx="192" cy="18" r="6" fill={accentHex} />
    </g>
  );
};

interface SceneCasoDosisProps {
  t: number;
  reel: CaseReelMeta;
}

export const SceneCasoDosis: React.FC<SceneCasoDosisProps> = ({ t, reel }) => {
  const { caseSpec } = reel;
  const totals = computeScenarioTotals(caseSpec.tasks, caseSpec.shiftHours);
  const [line1, line2] = splitHeadline(reel.title);
  const headlineSize = line2 ? fitFontSize(line1.length > line2.length ? line1 : line2, 48, 940, 0.55) : fitFontSize(line1, 52, 940, 0.55);

  const hMask = springAt(t, 0.04);

  // Beat windows (16-18s stories):
  // Act 1: 0.00 -> 4.45s (Worker context, motif visual & 1-min task measurements)
  // Act 2: 4.45 -> 8.55s (Calculadora de Dosis inputs + simulated click -> %DRD rows)
  // Act 3: 8.55 -> end   (Calculated KPIs, specialized layout panel & Verdict card)
  const act1Exit = power3In(seg(t, 4.12, 4.45));
  const act1Opacity = clamp01(1 - act1Exit);
  const act1Scale = 1 - act1Exit * 0.06;

  const act2Enter = t >= 4.42 && t <= 8.6;
  const act2Exit = power3In(seg(t, 8.22, 8.55));
  const act2Opacity = act2Enter ? clamp01(1 - act2Exit) : 0;
  const act2Scale = 1 - act2Exit * 0.05;

  const act3Active = t >= 8.52;

  const flash1 = flashPulse(t, 4.45, 0.16);
  const flash2 = flashPulse(t, 8.55, 0.16);

  // Act 1 Cards
  const storyCard = springCardCascade(t, 0.14);
  const measCard = springCardCascade(t, 0.72);

  // Act 2 Calculator + Cursor Click at 6.00s
  const calcCard = springCardCascade(t, 4.48, 6.0);
  const cursorGlide = power3InOut(seg(t, 5.2, 5.92));
  const cursorX = lerp(420, 826, cursorGlide);
  const cursorY = lerp(890, 1272, cursorGlide);
  const cursorPressed = t >= 6.0 && t <= 6.24;
  const rippleP = seg(t, 6.02, 6.65);
  const cursorOp = clamp01(springAt(t, 5.05)) * (1 - seg(t, 7.6, 7.95));
  const calcDone = t >= 6.06;
  const liveSumP = expoOut(seg(t, 6.12, 7.45));
  const previewCard = springCardCascade(t, 6.25);

  // Act 3 Results & Specialized Analysis
  const camScale = cameraPush(t, 8.6, reel.durationSec, 1.0, 1.024);
  const kpiLeft = springCardCascade(t, 8.62);
  const kpiRight = springCardCascade(t, 8.665); // +45ms stagger
  const kpiCountP = expoOut(seg(t, 8.78, 9.75));
  const detailCard = springCardCascade(t, 9.25);
  const verdictStart = Math.min(11.1, reel.durationSec - 3.8);
  const verdictCard = springCardCascade(t, verdictStart, verdictStart + 0.9);
  const verdictSweep = seg(t, verdictStart + 1.0, verdictStart + 2.2);

  const comp = caseSpec.comparison;
  const maxCompDrd = comp ? Math.max(comp.before.drdPct, comp.after.drdPct, 120) : 100;
  const maxTaskDrd = Math.max(...totals.taskResults.map((r) => r.drdPct), 100);

  return (
    <g>
      <defs>
        <clipPath id={`case-hmask-${reel.id}`}>
          <rect x="60" y="246" width="960" height="196" />
        </clipPath>
      </defs>

      {/* Top Hero Headline */}
      <g clipPath={`url(#case-hmask-${reel.id})`}>
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="276" fontFamily="JetBrains Mono, monospace" fontSize="21.5" fontWeight="800" fill={reel.accentHex}>
            {caseSpec.rubroTag}
          </text>
          <text
            x="64"
            y={line2 ? '342' : '372'}
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize={headlineSize}
            fontWeight="800"
            fill="#0A1F44"
            letterSpacing="-0.025em"
          >
            {line1}
          </text>
          {line2 && (
            <text
              x="64"
              y="404"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize={headlineSize}
              fontWeight="800"
              fill={reel.accentHex}
              letterSpacing="-0.025em"
            >
              {line2}
            </text>
          )}
        </g>
      </g>

      {/* ====================================================================
          ACT 1 (0 .. 4.45s): Historia en Terreno y Mediciones de 1 Minuto
         ==================================================================== */}
      {act1Opacity > 0.01 && (
        <g
          opacity={act1Opacity}
          transform={`translate(540, 1020) scale(${act1Scale.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Story & Context Card */}
          <g
            opacity={storyCard.opacity}
            transform={`translate(540, 586) scale(${storyCard.scale.toFixed(4)}) translate(-540, -586) translate(0, ${storyCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="454" width="952" height="264" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />
            <rect x="64" y="454" width="12" height="264" rx="4" fill={reel.accentHex} />

            <text x="104" y="498" fontFamily="JetBrains Mono, monospace" fontSize="19" fontWeight="800" fill={reel.accentHex}>
              ESCENARIO DE CAMPO · CASO #{String(reel.id).padStart(2, '0')}
            </text>

            <VerticalClipTitle
              id={`c-story-t-${reel.id}`}
              x={98}
              y={512}
              width={636}
              height={46}
              progress={storyCard.titleClipP}
              offsetY={storyCard.titleOffsetY}
            >
              <text
                x="104"
                y="546"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize={fitFontSize(caseSpec.workerName, 33, 620, 0.54)}
                fontWeight="800"
                fill="#0A1F44"
              >
                {caseSpec.workerName}
              </text>
            </VerticalClipTitle>

            <g opacity={clamp01(storyCard.inner1P)}>
              <text x="104" y="592" fontFamily="JetBrains Mono, monospace" fontSize="20.5" fontWeight="700" fill="#374151">
                Jornada: {caseSpec.shiftHours}h · Límite PREXOR: {totals.criterionDb.toFixed(1)} dB(A)
              </text>
              {caseSpec.altitudeMeters ? (
                <text x="104" y="632" fontFamily="JetBrains Mono, monospace" fontSize="19.5" fontWeight="700" fill="#0284C7">
                  Altitud: {caseSpec.altitudeMeters.toLocaleString('es-CL')} msnm · Corrección Fj/Fa activa
                </text>
              ) : caseSpec.coExposureChem ? (
                <text
                  x="104"
                  y="632"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize={fitFontSize(`Ototóxico: ${caseSpec.coExposureChem}`, 19.5, 620, 0.58)}
                  fontWeight="700"
                  fill="#D97706"
                >
                  Ototóxico: {caseSpec.coExposureChem}
                </text>
              ) : caseSpec.peakAlertDbC ? (
                <text x="104" y="632" fontFamily="JetBrains Mono, monospace" fontSize="19.5" fontWeight="700" fill="#DC2626">
                  Medición impulsiva: {caseSpec.peakAlertDbC.toFixed(1)} dBCpeak registrada
                </text>
              ) : (
                <text x="104" y="632" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="20" fontWeight="600" fill="#4B5563">
                  Muestreo sonométrico 1 min por tarea en operación real
                </text>
              )}

              <rect x="104" y="656" width="388" height="36" rx="8" fill="#F3F4F6" />
              <text x="120" y="680" fontFamily="JetBrains Mono, monospace" fontSize="17.5" fontWeight="700" fill="#0A1F44">
                {caseSpec.tasks.length} tareas medidas → ingreso a Calculadora
              </text>
            </g>

            {/* Bespoke Scenario Vector Vignette */}
            <g opacity={clamp01(storyCard.inner2P)}>
              <CaseMotifVisual motif={caseSpec.motif} t={t} accentHex={reel.accentHex} x={774} y={498} />
            </g>
          </g>

          {/* 1-Min Field Measurements Card */}
          {measCard.visible && (
            <g
              opacity={measCard.opacity}
              transform={`translate(540, 1170) scale(${measCard.scale.toFixed(4)}) translate(-540, -1170) translate(0, ${measCard.translateY.toFixed(2)})`}
            >
              <rect x="64" y="742" width="952" height="862" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />
              <text x="102" y="790" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#6B7280">
                REGISTRO SONOMÉTRICO DE TERRENO (MUESTREO 1 MIN)
              </text>
              <VerticalClipTitle
                id={`c-meas-t-${reel.id}`}
                x={98}
                y={804}
                width={860}
                height={48}
                progress={measCard.titleClipP}
                offsetY={measCard.titleOffsetY}
              >
                <text x="102" y="840" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#0A1F44">
                  Niveles Medidos por Tarea de la Jornada
                </text>
              </VerticalClipTitle>

              {caseSpec.tasks.map((task, idx) => {
                const rowDelay = 0.95 + idx * 0.42;
                const rState = springCardCascade(t, rowDelay);
                const rowH = caseSpec.tasks.length >= 4 ? 164 : 206;
                const rowGap = caseSpec.tasks.length >= 4 ? 18 : 24;
                const ry = 876 + idx * (rowH + rowGap);
                const meterP = expoOut(seg(t, rowDelay + 0.15, rowDelay + 0.85));
                const levelPct = clamp01((task.dbA - 65) / 42);
                const isHot = task.dbA >= 95 || Boolean(task.peakDbC && task.peakDbC >= 135);
                const rowStroke = isHot ? '#FCA5A5' : task.chemical ? '#FCD34D' : '#E5E7EB';
                const rowBg = isHot ? '#FEF2F2' : task.chemical ? '#FFFBEB' : '#F9FAFB';

                return (
                  <g
                    key={task.name}
                    opacity={rState.opacity}
                    transform={`translate(540, ${ry + rowH / 2}) scale(${rState.scale.toFixed(4)}) translate(-540, ${-(ry + rowH / 2)})`}
                  >
                    <rect x="98" y={ry} width="884" height={rowH} rx="14" fill={rowBg} stroke={rowStroke} strokeWidth="2.5" />

                    <text
                      x="126"
                      y={ry + 44}
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontSize={fitFontSize(task.name, 27, 560, 0.55)}
                      fontWeight="800"
                      fill="#0A1F44"
                    >
                      {task.name}
                    </text>

                    <text x="126" y={ry + 80} fontFamily="JetBrains Mono, monospace" fontSize="19.5" fontWeight="600" fill="#4B5563">
                      {task.detail} · Tiempo: {task.minutes} min
                    </text>

                    {/* Acoustic Bar */}
                    <rect x="126" y={ry + rowH - 42} width="540" height="16" rx="8" fill="#E5E7EB" />
                    <rect
                      x="126"
                      y={ry + rowH - 42}
                      width={540 * levelPct * meterP}
                      height="16"
                      rx="8"
                      fill={isHot ? '#DC2626' : task.dbA >= 85 ? '#D97706' : '#16A34A'}
                    />

                    {/* Measured dB(A) + Peak/Chem badge */}
                    <text
                      x="954"
                      y={ry + 52}
                      textAnchor="end"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="38"
                      fontWeight="800"
                      fill={isHot ? '#DC2626' : '#0A1F44'}
                    >
                      {task.dbA.toFixed(1)} dB(A)
                    </text>

                    {task.peakDbC ? (
                      <g>
                        <rect x="720" y={ry + 72} width="236" height="36" rx="8" fill="#DC2626" />
                        <text x="838" y={ry + 96} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="18.5" fontWeight="800" fill="#FFFFFF">
                          {task.peakDbC.toFixed(1)} dBCpeak
                        </text>
                      </g>
                    ) : task.chemical ? (
                      <g>
                        <rect x="748" y={ry + 72} width="208" height="36" rx="8" fill="#D97706" />
                        <text x="852" y={ry + 96} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="18.5" fontWeight="800" fill="#FFFFFF">
                          +{task.chemical}
                        </text>
                      </g>
                    ) : (
                      <text x="954" y={ry + 96} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="19" fontWeight="700" fill="#6B7280">
                        {task.minutes} min/turno
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}
        </g>
      )}

      {/* ====================================================================
          ACT 2 (4.45 .. 8.55s): Carga en Calculadora de Dosis + Clic Calcular
         ==================================================================== */}
      {act2Opacity > 0.01 && (
        <g
          opacity={act2Opacity}
          transform={`translate(540, 1020) scale(${act2Scale.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Main Dose Calculator UI Panel */}
          <g
            opacity={calcCard.opacity}
            transform={`translate(540, 896) scale(${calcCard.scale.toFixed(4)}) translate(-540, -896) translate(0, ${calcCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="454" width="952" height="886" rx="18" fill="#FFFFFF" stroke={calcDone ? '#16A34A' : '#0A1F44'} strokeWidth="2.5" />

            {/* Calculator Toolbar */}
            <rect x="64" y="454" width="952" height="84" rx="18" fill="#0A1F44" />
            <rect x="64" y="516" width="952" height="22" fill="#0A1F44" />
            <text x="102" y="492" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="700" fill="#86EFAC">
              OTOTOX · CALCULADORA DE DOSIS DE RUIDO PREXOR (q = 3 dB)
            </text>
            <VerticalClipTitle
              id={`c-calc-t-${reel.id}`}
              x={98}
              y={498}
              width={860}
              height={40}
              progress={calcCard.titleClipP}
              offsetY={calcCard.titleOffsetY}
            >
              <text x="102" y="526" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="800" fill="#FFFFFF">
                Jornada: {caseSpec.shiftHours}h ({caseSpec.shiftHours * 60} min) · Criterio: {totals.criterionDb.toFixed(1)} dB(A)
              </text>
            </VerticalClipTitle>

            {/* Column Headers */}
            <g opacity={clamp01(calcCard.inner1P)}>
              <text x="102" y="576" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="800" fill="#6B7280">
                TAREA INGRESADA
              </text>
              <text x="530" y="576" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="800" fill="#6B7280">
                NIVEL
              </text>
              <text x="678" y="576" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="800" fill="#6B7280">
                TIEMPO
              </text>
              <text x="974" y="576" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="800" fill="#6B7280">
                {calcDone ? '%DRD APORTE' : 'ESTADO'}
              </text>
              <line x1="98" y1="590" x2="982" y2="590" stroke="#E5E7EB" strokeWidth="2" />
            </g>

            {/* Task Rows inside Calculator */}
            {totals.taskResults.map((tr, idx) => {
              const rowAppear = expoOut(seg(t, 4.7 + idx * 0.16, 5.15 + idx * 0.16));
              const rowH = totals.taskResults.length >= 4 ? 140 : 178;
              const ry = 608 + idx * (rowH + 14);
              const drdNow = Math.round(tr.drdPct * liveSumP);
              const barPct = clamp01(tr.drdPct / maxTaskDrd) * liveSumP;
              const isDominant = tr.drdPct >= 100;

              return (
                <g key={tr.name} opacity={rowAppear}>
                  <rect x="98" y={ry} width="884" height={rowH} rx="12" fill="#F9FAFB" stroke="#E5E7EB" strokeWidth="2" />

                  <text
                    x="120"
                    y={ry + 44}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize={fitFontSize(tr.name, 24, 300, 0.55)}
                    fontWeight="800"
                    fill="#0A1F44"
                  >
                    {tr.name}
                  </text>
                  <text x="120" y={ry + 76} fontFamily="JetBrains Mono, monospace" fontSize="17" fill="#6B7280">
                    Tp perm: {tr.tpMin >= 60 ? `${(tr.tpMin / 60).toFixed(1)}h` : `${Math.round(tr.tpMin)}m`}
                    {tr.peakDbC ? ` · ${tr.peakDbC} dBCpeak` : tr.chemical ? ` · ${tr.chemical}` : ''}
                  </text>

                  {/* Input Box: dBA */}
                  <rect x="424" y={ry + 22} width="122" height="52" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                  <text x="485" y={ry + 56} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#0A1F44">
                    {tr.dbA.toFixed(1)}
                  </text>

                  {/* Input Box: minutes */}
                  <rect x="564" y={ry + 22} width="126" height="52" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                  <text x="627" y={ry + 56} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#374151">
                    {tr.minutes}m
                  </text>

                  {/* Computed %DRD Output */}
                  {calcDone ? (
                    <g>
                      <text
                        x="958"
                        y={ry + 56}
                        textAnchor="end"
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="28"
                        fontWeight="800"
                        fill={isDominant ? '#DC2626' : '#16A34A'}
                      >
                        {drdNow}%
                      </text>
                      <rect x="120" y={ry + rowH - 34} width="838" height="14" rx="7" fill="#E5E7EB" />
                      <rect
                        x="120"
                        y={ry + rowH - 34}
                        width={838 * barPct}
                        height="14"
                        rx="7"
                        fill={isDominant ? '#DC2626' : '#16A34A'}
                      />
                    </g>
                  ) : (
                    <text x="958" y={ry + 54} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="19" fontWeight="700" fill="#6B7280">
                      Listo
                    </text>
                  )}
                </g>
              );
            })}

            {/* Action Button inside Calculator */}
            <g>
              <text x="102" y="1276" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#374151">
                Regla logarítmica D.S. N° 594 · Suma aditiva de dosis
              </text>
              <rect
                x="694"
                y="1234"
                width="288"
                height="74"
                rx="14"
                fill={calcDone ? '#16A34A' : '#0A1F44'}
              />
              <text x="838" y="1280" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="800" fill="#FFFFFF">
                {calcDone ? 'Calculado ✓' : 'Calcular %DRD'}
              </text>
            </g>

            <CardBorderFlash x={64} y={454} width={952} height={886} rx={18} flash={calcCard.borderFlash} color="#16A34A" />
          </g>

          {/* Bottom Live Calculation Surge Strip */}
          {previewCard.visible && (
            <g
              opacity={previewCard.opacity}
              transform={`translate(540, 1484) scale(${previewCard.scale.toFixed(4)}) translate(-540, -1484) translate(0, ${previewCard.translateY.toFixed(2)})`}
            >
              <rect x="64" y="1364" width="952" height="240" rx="18" fill="#0A1F44" stroke={totals.totalDrdPct >= 100 ? '#DC2626' : '#16A34A'} strokeWidth="3" />
              <text x="104" y="1414" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#86EFAC">
                RESULTADO EN VIVO · DOSIS DIARIA DE RUIDO
              </text>
              <text x="104" y="1496" fontFamily="JetBrains Mono, monospace" fontSize="66" fontWeight="800" fill="#FFFFFF">
                {Math.round(totals.totalDrdPct * liveSumP)}% DRD
              </text>
              <text x="976" y="1496" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="42" fontWeight="800" fill="#FDE047">
                {lerp(totals.criterionDb, totals.npseq, liveSumP).toFixed(1)} dB(A)
              </text>

              {/* Progress against 100% Legal Threshold */}
              <rect x="104" y="1534" width="872" height="24" rx="12" fill="#1E293B" />
              <rect
                x="104"
                y="1534"
                width={872 * clamp01((totals.totalDrdPct / Math.max(totals.totalDrdPct, 150)) * liveSumP)}
                height="24"
                rx="12"
                fill={totals.totalDrdPct >= 100 ? '#EF4444' : '#22C55E'}
              />
              <line x1={104 + 872 * (100 / Math.max(totals.totalDrdPct, 150))} y1="1524" x2={104 + 872 * (100 / Math.max(totals.totalDrdPct, 150))} y2="1568" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="5 4" />
            </g>
          )}

          <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
        </g>
      )}

      {/* ====================================================================
          ACT 3 (8.55s .. end): KPIs Oficiales + Análisis Especializado + Veredicto
         ==================================================================== */}
      {act3Active && (
        <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
          {/* Top Dual KPI Cards */}
          <g
            opacity={kpiLeft.opacity}
            transform={`translate(295, 566) scale(${kpiLeft.scale.toFixed(4)}) translate(-295, -566) translate(0, ${kpiLeft.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="454"
              width="462"
              height="224"
              rx="18"
              fill={totals.totalDrdPct >= 100 ? '#FEF2F2' : '#F0FDF4'}
              stroke={totals.totalDrdPct >= 100 ? '#DC2626' : '#16A34A'}
              strokeWidth="3"
            />
            <VerticalClipTitle
              id={`c-kl-t-${reel.id}`}
              x={88}
              y={476}
              width={416}
              height={36}
              progress={kpiLeft.titleClipP}
              offsetY={kpiLeft.titleOffsetY}
            >
              <text x="96" y="502" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill={totals.totalDrdPct >= 100 ? '#DC2626' : '#16A34A'}>
                {comp ? comp.before.label : 'DOSIS DIARIA (%DRD)'}
              </text>
            </VerticalClipTitle>
            <text
              x="96"
              y="590"
              fontFamily="JetBrains Mono, monospace"
              fontSize="74"
              fontWeight="800"
              fill={totals.totalDrdPct >= 100 ? '#DC2626' : '#16A34A'}
              opacity={clamp01(kpiLeft.inner1P)}
            >
              {comp
                ? `${Math.round(comp.before.drdPct * kpiCountP)}%`
                : `${Math.round(totals.totalDrdPct * kpiCountP)}%`}
            </text>
            <text x="96" y="644" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#374151" opacity={clamp01(kpiLeft.inner2P)}>
              {comp
                ? `${comp.before.npseq.toFixed(1)} dB(A) · ${comp.before.peakOrNote}`
                : `${(totals.totalDrdPct / 100).toFixed(1)}× sobre límite D.S. 594 (100%)`}
            </text>
          </g>

          <g
            opacity={kpiRight.opacity}
            transform={`translate(785, 566) scale(${kpiRight.scale.toFixed(4)}) translate(-785, -566) translate(0, ${kpiRight.translateY.toFixed(2)})`}
          >
            <rect
              x="554"
              y="454"
              width="462"
              height="224"
              rx="18"
              fill={comp ? '#F0FDF4' : '#FFFFFF'}
              stroke={comp ? comp.after.accentHex : '#0A1F44'}
              strokeWidth="3"
            />
            <VerticalClipTitle
              id={`c-kr-t-${reel.id}`}
              x={578}
              y={476}
              width={416}
              height={36}
              progress={kpiRight.titleClipP}
              offsetY={kpiRight.titleOffsetY}
            >
              <text x="586" y="502" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill={comp ? comp.after.accentHex : '#0A1F44'}>
                {comp ? comp.after.label : 'NPSeq EQUIVALENTE'}
              </text>
            </VerticalClipTitle>
            <text
              x="586"
              y="590"
              fontFamily="JetBrains Mono, monospace"
              fontSize="68"
              fontWeight="800"
              fill={comp ? comp.after.accentHex : '#0A1F44'}
              opacity={clamp01(kpiRight.inner1P)}
            >
              {comp
                ? `${comp.after.drdPct < 20 ? (comp.after.drdPct * kpiCountP).toFixed(1) : Math.round(comp.after.drdPct * kpiCountP)}%`
                : `${lerp(totals.criterionDb - 6, totals.npseq, kpiCountP).toFixed(1)} dBA`}
            </text>
            <text x="586" y="644" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#374151" opacity={clamp01(kpiRight.inner2P)}>
              {comp
                ? `${comp.after.npseq.toFixed(1)} dB(A) · ${comp.after.peakOrNote}`
                : `Criterio ${totals.criterionDb.toFixed(1)} dB(A) (${caseSpec.shiftHours}h · q=3)`}
            </text>
          </g>

          {/* Middle Specialized Visual Panel */}
          {detailCard.visible && (
            <g
              opacity={detailCard.opacity}
              transform={`translate(540, 984) scale(${detailCard.scale.toFixed(4)}) translate(-540, -984) translate(0, ${detailCard.translateY.toFixed(2)})`}
            >
              <rect x="64" y="704" width="952" height="560" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />

              {/* MODE 1: COMPARISON (A vs B) */}
              {caseSpec.layoutMode === 'comparison' && comp && (
                <g>
                  <text x="102" y="752" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill={reel.accentHex}>
                    ANÁLISIS COMPARATIVO EN CALCULADORA DE DOSIS
                  </text>
                  <VerticalClipTitle
                    id={`c-det-t-${reel.id}`}
                    x={98}
                    y={766}
                    width={860}
                    height={48}
                    progress={detailCard.titleClipP}
                    offsetY={detailCard.titleOffsetY}
                  >
                    <text x="102" y="802" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="32" fontWeight="800" fill="#0A1F44">
                      Contraste Directo de Exposición Acumulada
                    </text>
                  </VerticalClipTitle>

                  {[comp.before, comp.after].map((side, idx) => {
                    const barGrow = expoOut(seg(t, 9.4 + idx * 0.25, 10.6 + idx * 0.25));
                    const sy = 838 + idx * 144;
                    const barW = 860 * clamp01(side.drdPct / maxCompDrd) * barGrow;
                    return (
                      <g key={side.label} opacity={clamp01(detailCard.inner1P)}>
                        <text x="102" y={sy + 30} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="800" fill="#0A1F44">
                          {side.label} — {side.sub}
                        </text>
                        <text x="974" y={sy + 30} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="28" fontWeight="800" fill={side.accentHex}>
                          {side.drdPct}% DRD · {side.npseq.toFixed(1)} dB(A)
                        </text>
                        <rect x="102" y={sy + 48} width="872" height="46" rx="12" fill="#F3F4F6" />
                        <rect x="102" y={sy + 48} width={Math.max(24, barW)} height="46" rx="12" fill={side.accentHex} />
                        <line
                          x1={102 + 872 * clamp01(100 / maxCompDrd)}
                          y1={sy + 40}
                          x2={102 + 872 * clamp01(100 / maxCompDrd)}
                          y2={sy + 102}
                          stroke="#0A1F44"
                          strokeWidth="3"
                          strokeDasharray="5 4"
                        />
                      </g>
                    );
                  })}

                  <g opacity={clamp01(detailCard.inner2P)}>
                    <rect x="102" y="1140" width="872" height="92" rx="14" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2.5" />
                    <text
                      x="538"
                      y="1196"
                      textAnchor="middle"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontSize={fitFontSize(comp.deltaLabel, 26, 830, 0.54)}
                      fontWeight="800"
                      fill="#166534"
                    >
                      {comp.deltaLabel}
                    </text>
                  </g>
                </g>
              )}

              {/* MODE 2: PEAK IMPULSE (dBCpeak Gauge + Task Bars) */}
              {caseSpec.layoutMode === 'peak-impulse' && (
                <g>
                  <text x="102" y="752" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#DC2626">
                    RUIDO IMPULSIVO Y TRAUMA ACÚSTICO · D.S. N° 594 ART. 77
                  </text>
                  <VerticalClipTitle
                    id={`c-det-t-${reel.id}`}
                    x={98}
                    y={766}
                    width={860}
                    height={48}
                    progress={detailCard.titleClipP}
                    offsetY={detailCard.titleOffsetY}
                  >
                    <text x="102" y="802" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="32" fontWeight="800" fill="#0A1F44">
                      Nivel Pico Instantáneo: {(caseSpec.peakAlertDbC ?? 137.7).toFixed(1)} dBCpeak
                    </text>
                  </VerticalClipTitle>

                  {/* Peak Oscillogram Box */}
                  <g opacity={clamp01(detailCard.inner1P)}>
                    <rect x="102" y="828" width="872" height="170" rx="14" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
                    {/* 140 dBCpeak Forbidden line & 135 dBC Action line */}
                    <line x1="128" y1="860" x2="948" y2="860" stroke="#991B1B" strokeWidth="2.5" strokeDasharray="8 5" />
                    <text x="944" y="852" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="16" fontWeight="800" fill="#991B1B">
                      140 dBC LÍMITE MÁXIMO PROHIBIDO
                    </text>
                    <line x1="128" y1="900" x2="948" y2="900" stroke="#EA580C" strokeWidth="2" strokeDasharray="6 5" />
                    <text x="944" y="892" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="16" fontWeight="700" fill="#C2410C">
                      135 dBC VIGILANCIA IMPULSIVA
                    </text>

                    {/* Animated Waveform Spikes */}
                    <path
                      d="M 128 960 L 210 960 L 222 872 L 234 982 L 246 936 L 260 960 L 380 960 L 392 864 L 404 986 L 418 930 L 434 960 L 580 960 L 592 866 L 606 984 L 620 936 L 636 960 L 790 960 L 802 872 L 814 980 L 828 940 L 948 960"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="4.5"
                      strokeLinejoin="round"
                      strokeDasharray="1100"
                      strokeDashoffset={1100 * (1 - expoOut(seg(t, 9.45, 10.65)))}
                    />
                  </g>

                  {/* Task breakdown bars below oscillogram */}
                  <g opacity={clamp01(detailCard.inner2P)}>
                    {totals.taskResults.slice(0, 4).map((tr, idx) => {
                      const ty = 1020 + idx * 56;
                      const bw = 420 * clamp01(tr.drdPct / maxTaskDrd) * expoOut(seg(t, 9.5 + idx * 0.1, 10.4 + idx * 0.1));
                      return (
                        <g key={tr.name}>
                          <text x="102" y={ty + 28} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fontWeight="700" fill="#0A1F44">
                            {tr.name} ({tr.dbA.toFixed(1)} dBA)
                          </text>
                          <rect x="444" y={ty + 10} width="410" height="22" rx="8" fill="#F3F4F6" />
                          <rect x="444" y={ty + 10} width={Math.max(10, bw)} height="22" rx="8" fill={tr.peakDbC ? '#DC2626' : '#0A1F44'} />
                          <text x="974" y={ty + 28} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill={tr.drdPct >= 100 ? '#DC2626' : '#374151'}>
                            {Math.round(tr.drdPct)}%
                          </text>
                        </g>
                      );
                    })}
                  </g>
                </g>
              )}

              {/* MODE 3: COEXPOSURE (Noise + Ototoxics -> Nivel II PREXOR) */}
              {caseSpec.layoutMode === 'coexposure' && (
                <g>
                  <text x="102" y="752" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#D97706">
                    CO-EXPOSICIÓN RUIDO + OTOTÓXICOS · PREXOR CAP. 7.2
                  </text>
                  <VerticalClipTitle
                    id={`c-det-t-${reel.id}`}
                    x={98}
                    y={766}
                    width={860}
                    height={48}
                    progress={detailCard.titleClipP}
                    offsetY={detailCard.titleOffsetY}
                  >
                    <text
                      x="102"
                      y="802"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontSize={fitFontSize(`Sinergia Coclear: ${caseSpec.coExposureChem ?? ''}`, 31, 860, 0.55)}
                      fontWeight="800"
                      fill="#0A1F44"
                    >
                      Sinergia Coclear: {caseSpec.coExposureChem}
                    </text>
                  </VerticalClipTitle>

                  {/* Dual Attack Strip */}
                  <g opacity={clamp01(detailCard.inner1P)}>
                    <rect x="102" y="832" width="420" height="128" rx="14" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2.5" />
                    <text x="128" y="876" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="800" fill="#DC2626">
                      ATAQUE MECÁNICO (RUIDO)
                    </text>
                    <text x="128" y="924" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#0A1F44">
                      {Math.round(totals.totalDrdPct)}% DRD · {totals.npseq.toFixed(1)} dBA
                    </text>

                    <rect x="554" y="832" width="420" height="128" rx="14" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
                    <text x="580" y="876" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="800" fill="#B45309">
                      VIGILANCIA OBLIGATORIA
                    </text>
                    <text x="580" y="924" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="32" fontWeight="800" fill="#92400E">
                      Nivel I → Nivel II PREXOR
                    </text>
                  </g>

                  {/* Task DRD bars */}
                  <g opacity={clamp01(detailCard.inner2P)}>
                    {totals.taskResults.slice(0, 4).map((tr, idx) => {
                      const ty = 988 + idx * 64;
                      const bw = 390 * clamp01(tr.drdPct / maxTaskDrd) * expoOut(seg(t, 9.5 + idx * 0.1, 10.4 + idx * 0.1));
                      return (
                        <g key={tr.name}>
                          <text x="102" y={ty + 30} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#0A1F44">
                            {tr.name}
                          </text>
                          <rect x="464" y={ty + 10} width="390" height="24" rx="8" fill="#F3F4F6" />
                          <rect x="464" y={ty + 10} width={Math.max(10, bw)} height="24" rx="8" fill={tr.chemical ? '#D97706' : '#DC2626'} />
                          <text x="974" y={ty + 30} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={tr.chemical ? '#B45309' : '#DC2626'}>
                            {tr.chemical ? `+${tr.chemical}` : `${Math.round(tr.drdPct)}%`}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                </g>
              )}

              {/* MODE 4 & 5: ALTITUDE/SHIFT & STANDARD CALC */}
              {(caseSpec.layoutMode === 'altitude-shift' || caseSpec.layoutMode === 'standard-calc') && (
                <g>
                  <text x="102" y="752" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill={reel.accentHex}>
                    {caseSpec.layoutMode === 'altitude-shift'
                      ? 'CORRECCIÓN D.S. N° 594 ART. 75 · JORNADA EXTENSA'
                      : 'DISTRIBUCIÓN LOGARÍTMICA DE DOSIS POR TAREA (q = 3 dB)'}
                  </text>
                  <VerticalClipTitle
                    id={`c-det-t-${reel.id}`}
                    x={98}
                    y={766}
                    width={860}
                    height={48}
                    progress={detailCard.titleClipP}
                    offsetY={detailCard.titleOffsetY}
                  >
                    <text x="102" y="802" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#0A1F44">
                      {caseSpec.layoutMode === 'altitude-shift'
                        ? `Turno ${caseSpec.shiftHours}h${caseSpec.altitudeMeters ? ` · ${caseSpec.altitudeMeters} msnm` : ''} → Límite ${totals.criterionDb.toFixed(1)} dB(A)`
                        : 'Peso Real de Cada Tarea en la Dosis Diaria'}
                    </text>
                  </VerticalClipTitle>

                  {/* Contribution Bars */}
                  <g opacity={clamp01(detailCard.inner1P)}>
                    {totals.taskResults.map((tr, idx) => {
                      const rowH = totals.taskResults.length >= 4 ? 88 : 114;
                      const ty = 838 + idx * (rowH + 14);
                      const sharePct = totals.totalDrdPct > 0 ? (tr.drdPct / totals.totalDrdPct) * 100 : 0;
                      const barP = expoOut(seg(t, 9.4 + idx * 0.14, 10.5 + idx * 0.14));
                      const bw = 872 * clamp01(tr.drdPct / maxTaskDrd) * barP;
                      return (
                        <g key={tr.name}>
                          <rect x="102" y={ty} width="872" height={rowH} rx="12" fill="#F9FAFB" stroke="#E5E7EB" strokeWidth="2" />
                          <text x="124" y={ty + 36} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="800" fill="#0A1F44">
                            {tr.name} ({tr.minutes} min · {tr.dbA.toFixed(1)} dB(A))
                          </text>
                          <text x="952" y={ty + 36} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill={tr.drdPct >= 100 ? '#DC2626' : '#16A34A'}>
                            {Math.round(tr.drdPct)}% DRD ({Math.round(sharePct)}% del total)
                          </text>
                          <rect x="124" y={ty + rowH - 36} width="828" height="18" rx="9" fill="#E5E7EB" />
                          <rect
                            x="124"
                            y={ty + rowH - 36}
                            width={Math.max(14, bw * (828 / 872))}
                            height="18"
                            rx="9"
                            fill={tr.drdPct >= 100 ? '#DC2626' : '#0284C7'}
                          />
                        </g>
                      );
                    })}
                  </g>
                </g>
              )}
            </g>
          )}

          {/* Bottom Verdict Card with SpecularSweep & BorderFlash */}
          {verdictCard.visible && (
            <g
              opacity={verdictCard.opacity}
              transform={`translate(540, 1450) scale(${verdictCard.scale.toFixed(4)}) translate(-540, -1450) translate(0, ${verdictCard.translateY.toFixed(2)})`}
            >
              <rect x="64" y="1290" width="952" height="318" rx="18" fill="#0A1F44" stroke={reel.accentHex} strokeWidth="3" />

              <text x="104" y="1346" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#86EFAC">
                VEREDICTO TÉCNICO · CALCULADORA OTOTOX
              </text>

              <VerticalClipTitle
                id={`c-ver-t-${reel.id}`}
                x={98}
                y={1362}
                width={880}
                height={52}
                progress={verdictCard.titleClipP}
                offsetY={verdictCard.titleOffsetY}
              >
                <text
                  x="104"
                  y="1402"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontSize={fitFontSize(caseSpec.verdictTitle, 32, 870, 0.55)}
                  fontWeight="800"
                  fill="#FFFFFF"
                >
                  {caseSpec.verdictTitle}
                </text>
              </VerticalClipTitle>

              <text
                x="104"
                y="1456"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize={fitFontSize(caseSpec.verdictSub, 23, 870, 0.52)}
                fontWeight="500"
                fill="#CBD5E1"
                opacity={clamp01(verdictCard.inner1P)}
              >
                {caseSpec.verdictSub}
              </text>

              <g opacity={clamp01(verdictCard.inner2P)}>
                <rect x="104" y="1496" width="872" height="76" rx="12" fill="#16A34A" />
                <text x="540" y="1542" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="800" fill="#FFFFFF">
                  Calcula tu jornada gratis en oto.consultoria-sso.cl →
                </text>
              </g>

              <SpecularSweep id={`c-sweep-${reel.id}`} x={64} y={1290} width={952} height={318} rx={18} progress={verdictSweep} />
              <CardBorderFlash x={64} y={1290} width={952} height={318} rx={18} flash={verdictCard.borderFlash} color="#4ADE80" />
            </g>
          )}
        </g>
      )}

      {flash1 > 0.01 && <rect x="0" y="188" width="1080" height="1480" fill="#FFFFFF" opacity={flash1} />}
      {flash2 > 0.01 && <rect x="0" y="188" width="1080" height="1480" fill="#FFFFFF" opacity={flash2} />}
    </g>
  );
};
