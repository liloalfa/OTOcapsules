import React from 'react';
import {
  anticipatePop,
  backOut,
  cameraPush,
  clamp01,
  easeInOut,
  easeOut,
  elasticOut,
  expoOut,
  flashPulse,
  lerp,
  lerpColor,
  power2In,
  power3InOut,
  power4Out,
  seededRng,
  seg,
  slamWithShake,
} from '../../utils/anim';
import { SpecularSweep, StudioCursor } from '../OtoMarks';

export interface SceneProps {
  t: number; // elapsed seconds
}

/* ============================================================================
   REEL 01: LA PARADOJA DE LOS 2 MINUTOS (13s)
   Beats: b1 0.4s (100 dB sin fono) · b2 3.2s (q=3 dB) · b3 6.4s (99%≠99%) · b4 8.2s (Veredicto)
   ============================================================================ */
export const Scene01Paradoja2Min: React.FC<SceneProps> = ({ t }) => {
  // Act 1 (0..3.2s): Macro 100 dB(A) acoustic shock + earmuff lift
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const macroDialP = backOut(seg(t, 0.15, 0.85), 1.5);
  const act1Exit = power2In(seg(t, 2.75, 3.15));
  const act1Opacity = clamp01(1 - act1Exit);
  const macroScale = lerp(0.88, 1.0, macroDialP) * (1 + act1Exit * 0.12);

  // Act 2 (3.0..13s): Dual telemetry cards + logarithmic dose surge
  const act2In = expoOut(seg(t, 3.05, 3.75));
  const dropP = easeInOut(seg(t, 3.3, 6.2));
  const usePct = lerp(100, 96.9, dropP);
  const minOff = Math.round(lerp(0, 15, dropP));
  const effAtten = lerp(30, 14.8, dropP);
  const drdPct = Math.round(lerp(42, 168, easeInOut(seg(t, 5.2, 7.2))));

  const bar2In = expoOut(seg(t, 4.4, 5.5));
  const bar3In = expoOut(seg(t, 5.5, 7.1));
  const limitCrossShake = t > 6.55 && t < 6.8 ? Math.sin((t - 6.55) * 95) * 6 : 0;

  // Act 4 (8.1..13s): Verdict slam + specular sweep + continuous camera push
  const verdict = slamWithShake(t, 8.1, 0.42, 5);
  const flash = flashPulse(t, 3.15, 0.22) + flashPulse(t, 8.15, 0.2);
  const sweepP = seg(t, 9.0, 10.1);
  const camScale = cameraPush(t, 3.2, 13.0, 1.0, 1.032);
  const earmuffLift = lerp(0, -34, easeInOut(seg(t, 0.9, 2.5)));
  const dangerColor = dropP > 0.45 ? '#DC2626' : dropP > 0.18 ? '#D97706' : '#16A34A';

  return (
    <g>
      <defs>
        <clipPath id="r01-hmask">
          <rect x="60" y="250" width="960" height="230" />
        </clipPath>
        <clipPath id="r01-wipe2">
          <rect x="0" y="450" width={1080 * power3InOut(seg(t, 3.0, 3.6))} height="1200" />
        </clipPath>
      </defs>

      {/* Masked Headline Reveal */}
      <g clipPath="url(#r01-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="280" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#DC2626">
            MITO EN FAENA · EVIDENCIA EPA MÓD. 03
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="56" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            La Paradoja de los
          </text>
          <text x="64" y="416" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="56" fontWeight="800" fill="#DC2626" letterSpacing="-0.025em">
            2 Minutos sin Fono
          </text>
          <text x="64" y="464" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="500" fill="#4B5563">
            En 100 dB(A), quitarse el protector un instante arruina el turno.
          </text>
        </g>
      </g>

      {/* ACT 1: MACRO HERO — Acoustic Shock + Earmuff Lifting Off Ear (0..3.15s) */}
      {act1Opacity > 0.01 && (
        <g
          opacity={act1Opacity}
          transform={`translate(540, 1020) scale(${macroScale.toFixed(4)}) translate(-540, -1020)`}
        >
          <rect x="64" y="516" width="952" height="1010" rx="24" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />

          {/* Macro Concentric Acoustic Shockwaves */}
          {[0, 1, 2, 3].map((i) => {
            const wavePhase = ((t * 1.4 + i * 0.25) % 1);
            const r = lerp(90, 380, wavePhase);
            return (
              <circle
                key={i}
                cx="340"
                cy="920"
                r={r}
                fill="none"
                stroke="#DC2626"
                strokeWidth={lerp(7, 1.5, wavePhase)}
                opacity={(1 - wavePhase) * 0.45}
              />
            );
          })}

          {/* Stylized Ear Silhouette */}
          <path
            d="M 590 770 C 690 740 760 820 755 930 C 750 1030 685 1075 660 1125 C 642 1160 605 1170 578 1140"
            fill="#F3F4F6"
            stroke="#0A1F44"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 608 855 C 660 845 692 890 682 945 C 675 985 635 1005 620 1035"
            fill="none"
            stroke="#0A1F44"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Earmuff Cup Lifting Off (creating gap!) */}
          <g transform={`translate(${earmuffLift * -1.4}, ${earmuffLift}) rotate(${earmuffLift * 0.35}, 640, 930)`}>
            <rect x="570" y="790" width="110" height="270" rx="55" fill="#0A1F44" stroke="#16A34A" strokeWidth="8" />
            <rect x="605" y="830" width="40" height="190" rx="20" fill="#1E3A8A" />
            <path d="M 625 790 C 625 650 750 610 830 650" fill="none" stroke="#0A1F44" strokeWidth="18" strokeLinecap="round" />
          </g>

          {/* Gap Alert Arrow */}
          <g opacity={clamp01((t - 1.1) * 2)}>
            <line x1="415" y1="920" x2="565" y2="920" stroke="#DC2626" strokeWidth="8" strokeDasharray="14 10" />
            <polygon points="565,920 538,904 538,936" fill="#DC2626" />
          </g>

          {/* Macro dB Display */}
          <rect x="116" y="576" width="848" height="136" rx="16" fill="#FEF2F2" stroke="#FECACA" strokeWidth="2" />
          <text x="156" y="642" fontFamily="JetBrains Mono, monospace" fontSize="64" fontWeight="800" fill="#DC2626">
            100 dB(A)
          </text>
          <text x="530" y="636" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="800" fill="#991B1B">
            Zona de alto impacto
          </text>
          <text x="530" y="676" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="600" fill="#DC2626">
            Solo {Math.round(lerp(0, 2, seg(t, 0.8, 2.3)))} min sin fono → fuga acústica
          </text>

          <text x="540" y="1320" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="38" fontWeight="800" fill="#0A1F44">
            En Chile la razón de cambio es q = 3 dB
          </text>
          <text x="540" y="1378" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fill="#4B5563">
            Cada 3 dB extra duplica la energía sonora en la cóclea
          </text>
        </g>
      )}

      {/* ACT 2, 3, 4: Telemetry Gauges + Logarithmic Dose Surge + Verdict */}
      <g
        clipPath="url(#r01-wipe2)"
        opacity={act2In}
        transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020) translate(${limitCrossShake}, 0)`}
      >
        {/* Dual KPI Cards */}
        <g transform={`translate(0, ${lerp(36, 0, act2In)})`}>
          <rect x="64" y="510" width="456" height="304" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <text x="100" y="562" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
            TIEMPO CON PROTECTOR
          </text>
          <text x="100" y="664" fontFamily="JetBrains Mono, monospace" fontSize="74" fontWeight="800" fill="#0A1F44">
            {usePct.toFixed(1)}%
          </text>
          <text x="100" y="718" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#374151">
            {minOff === 0 ? 'Jornada 8h completa (480 min)' : `Solo ${minOff} min sin EPP en 8h`}
          </text>
          <rect x="100" y="754" width="384" height="20" rx="10" fill="#E5E7EB" />
          <rect x="100" y="754" width={384 * (usePct / 100)} height="20" rx="10" fill="#0A1F44" />

          <rect x="560" y="510" width="456" height="304" rx="16" fill="#FFFFFF" stroke={dangerColor} strokeWidth="2.5" />
          <text x="596" y="562" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
            ATENUACIÓN EFECTIVA
          </text>
          <text x="596" y="664" fontFamily="JetBrains Mono, monospace" fontSize="74" fontWeight="800" fill={dangerColor}>
            {effAtten.toFixed(1)} dB
          </text>
          <text x="596" y="718" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#374151">
            Nominal: 30.0 dB · Pierde {Math.round(30 - effAtten)} dB
          </text>
          <rect x="596" y="754" width="384" height="20" rx="10" fill="#E5E7EB" />
          <rect x="596" y="754" width={384 * (effAtten / 30)} height="20" rx="10" fill={dangerColor} />
        </g>

        {/* Dose Surge Bar Chart */}
        <g>
          <rect x="64" y="846" width="952" height="518" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <text x="104" y="902" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#0A1F44">
            Dosis Diaria Acumulada (%DRD · q = 3 dB)
          </text>
          <text x="104" y="942" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#6B7280">
            Al quitarse el fono unos minutos, la energía se dispara exponencialmente
          </text>

          <line x1="112" y1="1264" x2="968" y2="1264" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="112" y1="1116" x2="968" y2="1116" stroke="#DC2626" strokeWidth="3" strokeDasharray="10 8" />
          <text x="968" y="1098" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#DC2626">
            100% LÍMITE LEGAL D.S. 594
          </text>

          {/* Bar 1 */}
          <rect x="170" y={1264 - 92 * act2In} width="180" height={92 * act2In} rx="10" fill="#16A34A" />
          <text x="260" y="1308" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fontWeight="700" fill="#111827">
            100% uso
          </text>
          <text x="260" y="1152" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#16A34A">
            42% DRD
          </text>

          {/* Bar 2 */}
          <rect x="450" y={1264 - 166 * bar2In} width="180" height={166 * bar2In} rx="10" fill="#D97706" />
          <text x="540" y="1308" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fontWeight="700" fill="#111827">
            -5 min
          </text>
          {bar2In > 0.35 && (
            <text x="540" y={1242 - 166 * bar2In} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#D97706">
              96% DRD
            </text>
          )}

          {/* Bar 3 */}
          <rect x="730" y={1264 - 252 * bar3In} width="180" height={252 * bar3In} rx="10" fill="#DC2626" />
          <text x="820" y="1308" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fontWeight="700" fill="#111827">
            -15 min
          </text>
          {bar3In > 0.25 && (
            <text x="820" y={1242 - 252 * bar3In} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="30" fontWeight="800" fill="#DC2626">
              {drdPct}% DRD
            </text>
          )}
        </g>

        {/* Verdict Slam */}
        <g
          opacity={verdict.opacity}
          transform={`translate(${540 + verdict.shakeX}, ${1510 + verdict.shakeY}) scale(${verdict.scale}) translate(-540, -1510)`}
        >
          <rect x="64" y="1400" width="952" height="216" rx="16" fill="#0A1F44" stroke="#DC2626" strokeWidth="3" />
          <text x="108" y="1456" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#FCA5A5">
            SOBREEXPOSICIÓN LEGAL (%DRD ≥ 100%)
          </text>
          <text x="108" y="1514" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#FFFFFF">
            99% uso ≠ 99% de protección real.
          </text>
          <text x="108" y="1566" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#86EFAC">
            ¡No te lo saques más! Simula tu dosis en Calculadora PREXOR v4.
          </text>
          <SpecularSweep id="r01-sweep" x={64} y={1400} width={952} height={216} progress={sweepP} />
        </g>
      </g>

      {/* Flash-through-white cut */}
      {flash > 0.01 && <rect x="0" y="188" width="1080" height="1480" fill="#FFFFFF" opacity={flash} />}
    </g>
  );
};

/* ============================================================================
   REEL 02: LA ILUSIÓN DEL NRR (15s)
   Beats: b1 0.4s (NRR 28 en caja) · b2 2.6s (Ilusión) · b3 4.8s (HML/SNR/Oct) · b4 8.6s (Curva real)
   ============================================================================ */
export const Scene02IlusionNRR: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const boxPop = backOut(seg(t, 0.15, 0.85), 1.7);
  const slashP = power4Out(seg(t, 2.3, 2.95));
  const boxDim = lerp(1, 0.4, easeOut(seg(t, 2.8, 3.4)));

  // Act 2->3 Transition: Box compresses upward cleanly to make room for ISP/ISO 4869-2
  const compactP = power3InOut(seg(t, 4.3, 5.0));
  const boxY = lerp(520, 444, compactP);
  const boxH = lerp(420, 180, compactP);

  const methodIn = expoOut(seg(t, 4.8, 5.6));
  const chartDraw = power3InOut(seg(t, 6.2, 9.2));
  const probeP = easeInOut(seg(t, 7.6, 11.4));
  const badgePop = anticipatePop(t, 8.6, 0.58);
  const sweepP = seg(t, 9.8, 11.0);
  const camScale = cameraPush(t, 4.8, 15.0, 1.0, 1.03);

  // Interpolate probe position along APV 84% curve
  const pts = [
    [160, 1275],
    [270, 1255],
    [380, 1228],
    [490, 1195],
    [600, 1172],
    [710, 1158],
    [820, 1164],
    [940, 1176],
  ];
  const segFloat = probeP * (pts.length - 1);
  const idx0 = Math.min(pts.length - 2, Math.floor(segFloat));
  const frac = segFloat - idx0;
  const probeX = lerp(pts[idx0][0], pts[idx0 + 1][0], frac);
  const probeY = lerp(pts[idx0][1], pts[idx0 + 1][1], frac);

  return (
    <g>
      <defs>
        <clipPath id="r02-hmask">
          <rect x="60" y="250" width="960" height="200" />
        </clipPath>
      </defs>

      <g clipPath="url(#r02-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="280" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#EA580C">
            SELECCIÓN EPA · EVIDENCIA MÓD. 02
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="56" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            La Ilusión del NRR
          </text>
          <text x="64" y="406" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="500" fill="#4B5563">
            Lo que promete la caja vs. lo que llega a tu oído en Chile.
          </text>
        </g>
      </g>

      <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        {/* Hero Box: Macro at start, smoothly docks upward at 4.3s */}
        <g
          opacity={boxPop}
          transform={`translate(540, ${boxY + boxH / 2}) scale(${lerp(0.86, 1, boxPop)}) translate(-540, ${-(boxY + boxH / 2)})`}
        >
          <rect x="64" y={boxY} width="952" height={boxH} rx="18" fill="#FFFFFF" stroke={slashP > 0.2 ? '#FCA5A5' : '#E5E7EB'} strokeWidth="2.5" />
          <g opacity={boxDim}>
            <text x="108" y={boxY + 50} fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
              ETIQUETA DE CAJA (NO APLICABLE DIRECTO EN CHILE)
            </text>
            <text
              x="108"
              y={boxY + lerp(215, 134, compactP)}
              fontFamily="JetBrains Mono, monospace"
              fontSize={lerp(106, 64, compactP)}
              fontWeight="800"
              fill="#6B7280"
            >
              NRR 28 dB
            </text>
          </g>

          {compactP < 0.7 && (
            <g opacity={1 - compactP / 0.7}>
              <text x="108" y={boxY + 300} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="700" fill="#374151">
                Ensayo ideal de laboratorio · Sin incertidumbre real
              </text>
              <text x="108" y={boxY + 350} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#6B7280">
                Usar 28 dB directo sobreestima la protección en terreno
              </text>
            </g>
          )}

          {compactP >= 0.3 && (
            <g opacity={clamp01((compactP - 0.3) / 0.7)}>
              <text x="530" y={boxY + 114} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="700" fill="#DC2626">
                ✕ Ilusión de laboratorio
              </text>
              <text x="530" y={boxY + 148} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#6B7280">
                Ignora ajuste real y desviación estándar
              </text>
            </g>
          )}

          {/* Heavy Red Slash */}
          <line
            x1="96"
            y1={boxY + lerp(225, 138, compactP)}
            x2={lerp(96, 480, slashP)}
            y2={lerp(boxY + lerp(120, 82, compactP), boxY + lerp(195, 128, compactP), slashP)}
            stroke="#DC2626"
            strokeWidth="10"
            strokeLinecap="round"
            opacity={slashP}
          />
        </g>

        {/* Act 3: ISP / ISO 4869-2 Method Card */}
        <g opacity={methodIn} transform={`translate(0, ${lerp(34, 0, methodIn)})`}>
          <rect x="64" y="656" width="952" height="224" rx="16" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
          <text x="108" y="710" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#0A1F44">
            CÁLCULO OFICIAL EN CHILE · GUÍA ISP / ISO 4869-2
          </text>
          <text x="108" y="772" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="36" fontWeight="800" fill="#111827">
            Métodos HML · SNR · Bandas de Octava
          </text>
          <rect x="104" y="798" width="872" height="58" rx="10" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.5" />
          <text x="128" y="835" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#16A34A">
            APV_f (84%) = Atenuación Media − Desv. Estándar (SD_f)
          </text>
        </g>

        {/* Act 4: Octave Band Attenuation Chart with Uncertainty Band & Probe */}
        <g opacity={methodIn}>
          <rect x="64" y="910" width="952" height="500" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <text x="108" y="964" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="800" fill="#0A1F44">
            Curva Real de Atenuación (63 Hz – 8000 Hz)
          </text>
          <text x="108" y="1002" fontFamily="JetBrains Mono, monospace" fontSize="20" fill="#6B7280">
            --- Media fabricante   ━━ APV 84% (Protección conservadora real)
          </text>

          {[1080, 1150, 1220, 1290].map((yPos, idx) => (
            <g key={yPos}>
              <line x1="130" y1={yPos} x2="968" y2={yPos} stroke="#E5E7EB" strokeWidth="1.5" />
              <text x="116" y={yPos + 6} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="17" fill="#9CA3AF">
                {40 - idx * 10}
              </text>
            </g>
          ))}

          {/* Shaded SD_f gap between Mean and APV 84% */}
          <path
            d="M 160 1230 L 270 1205 L 380 1175 L 490 1140 L 600 1115 L 710 1100 L 820 1108 L 940 1118 L 940 1176 L 820 1164 L 710 1158 L 600 1172 L 490 1195 L 380 1228 L 270 1255 L 160 1275 Z"
            fill="#16A34A"
            opacity={0.14 * chartDraw}
          />

          <path
            d="M 160 1230 L 270 1205 L 380 1175 L 490 1140 L 600 1115 L 710 1100 L 820 1108 L 940 1118"
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="4"
            strokeDasharray="10 8"
            opacity={chartDraw}
          />

          <path
            d="M 160 1275 L 270 1255 L 380 1228 L 490 1195 L 600 1172 L 710 1158 L 820 1164 L 940 1176"
            fill="none"
            stroke="#16A34A"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="900"
            strokeDashoffset={900 * (1 - chartDraw)}
          />

          {/* Moving Calibration Probe */}
          {chartDraw > 0.35 && (
            <g transform={`translate(${probeX}, ${probeY})`}>
              <circle cx="0" cy="0" r="18" fill="#16A34A" opacity="0.22" />
              <circle cx="0" cy="0" r="9" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3" />
            </g>
          )}

          {['63', '125', '250', '500', '1k', '2k', '4k', '8k'].map((hz, i) => (
            <text
              key={hz}
              x={160 + i * 111}
              y="1356"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="19"
              fontWeight="700"
              fill="#4B5563"
            >
              {hz}
            </text>
          ))}
        </g>

        {/* Payoff Card */}
        <g
          opacity={clamp01(badgePop * 2)}
          transform={`translate(540, 1530) scale(${lerp(0.92, 1, badgePop || 0)}) translate(-540, -1530)`}
        >
          <rect x="64" y="1442" width="952" height="174" rx="16" fill="#0A1F44" stroke="#16A34A" strokeWidth="3" />
          <text x="108" y="1506" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#FFFFFF">
            Cálculo conservador automático entre HML y SNR
          </text>
          <text x="108" y="1558" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#86EFAC">
            70 modelos reales verificados (61 RFI ISP + 22 PATT Lab. ACHS).
          </text>
          <SpecularSweep id="r02-sweep" x={64} y={1442} width={952} height={174} progress={sweepP} />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 03: EL PUNTO CIEGO DEL FONO AUDITIVO (14s)
   Beats: b1 0.4s (Fono frena ruido) · b2 2.4s (Tolueno piel/pulmón) · b3 5.8s (Cóclea) · b4 8.0s (Cierre)
   ============================================================================ */
export const Scene03PuntoCiegoEPA: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const acousticIn = backOut(seg(t, 0.2, 0.9), 1.4);
  const bypassWipe = power3InOut(seg(t, 2.3, 3.2));
  const chemFlow = seg(t, 3.0, 8.5);
  const cochleaAlert = easeOut(seg(t, 5.6, 7.2));
  const quoteSlam = slamWithShake(t, 8.0, 0.42, 4);
  const sweepP = seg(t, 9.1, 10.3);
  const camScale = cameraPush(t, 2.5, 14.0, 1.0, 1.032);

  const cochleaColor = lerpColor('#16A34A', '#DC2626', cochleaAlert);
  const rng = seededRng(303);
  const particles = Array.from({ length: 6 }, (_, i) => ({
    xOffset: (rng() - 0.5) * 32,
    phaseOffset: i * 0.16,
    r: 10 + (i % 3) * 3,
  }));

  return (
    <g>
      <defs>
        <clipPath id="r03-hmask">
          <rect x="60" y="250" width="960" height="200" />
        </clipPath>
        <clipPath id="r03-chem-wipe">
          <rect x="540" y="450" width={540 * bypassWipe} height="400" />
        </clipPath>
      </defs>

      <g clipPath="url(#r03-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="280" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#D97706">
            ADVERTENCIA CRÍTICA · D.S. N° 594 & NOTA TÉCNICA ISP
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            El Punto Ciego del
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#D97706" letterSpacing="-0.025em">
            Protector Auditivo
          </text>
        </g>
      </g>

      <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        <rect x="64" y="458" width="952" height="758" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />

        {/* Left Zone: Acoustic Shield */}
        <g opacity={acousticIn}>
          <rect x="104" y="498" width="416" height="310" rx="14" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="2" />
          <text x="132" y="546" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#16A34A">
            ENERGÍA SONORA (dB)
          </text>
          {[0, 1, 2].map((i) => {
            const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 5 - i * 0.7));
            return (
              <path
                key={i}
                d={`M ${150 + i * 28} 605 Q ${185 + i * 28} 655 ${150 + i * 28} 705`}
                fill="none"
                stroke="#0A1F44"
                strokeWidth="6"
                strokeLinecap="round"
                opacity={pulse}
              />
            );
          })}
          {/* Green Shield Cup with recoil */}
          <rect
            x={274 + Math.sin(t * 10) * 1.5}
            y="582"
            width="38"
            height="148"
            rx="19"
            fill="#16A34A"
          />
          <text x="336" y="646" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="800" fill="#166534">
            Bloqueado
          </text>
          <text x="336" y="682" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#15803D">
            por el EPA ✓
          </text>
        </g>

        {/* Right Zone: Chemical Ototoxic Bypass (Mask Wipe Reveal) */}
        <g clipPath="url(#r03-chem-wipe)">
          <rect x="560" y="498" width="416" height="310" rx="14" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="588" y="546" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#B45309">
            TOLUENO (CAS 108-88-3)
          </text>
          <text x="588" y="592" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="700" fill="#92400E">
            Log Kow 2.72 · Notación Piel
          </text>
          <text x="588" y="640" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#78350F">
            1. Vía inhalatoria (pulmones)
          </text>
          <text x="588" y="678" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#78350F">
            2. Absorción dérmica (piel)
          </text>
          <text x="588" y="742" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#DC2626">
            → EVADE EL PROTECTOR AUDITIVO
          </text>
        </g>

        {/* Vascular Streams + Seeded Toxin Particles */}
        {bypassWipe > 0.3 && (
          <g>
            <line x1="768" y1="810" x2="768" y2="886" stroke="#F59E0B" strokeWidth="5" strokeDasharray="10 8" strokeDashoffset={-t * 45} />
            <line x1="660" y1="810" x2="660" y2="886" stroke="#EA580C" strokeWidth="5" strokeDasharray="10 8" strokeDashoffset={-t * 38} />
            {particles.map((pt, idx) => {
              const localP = (chemFlow * 2.2 + pt.phaseOffset) % 1;
              const py = lerp(790, 960, localP);
              const px = (idx % 2 === 0 ? 768 : 660) + pt.xOffset * 0.4;
              return (
                <circle
                  key={idx}
                  cx={px}
                  cy={py}
                  r={pt.r}
                  fill={idx % 2 === 0 ? '#EA580C' : '#D97706'}
                  opacity={Math.sin(localP * Math.PI)}
                />
              );
            })}
          </g>
        )}

        {/* Cochlea Impact Card */}
        <rect x="104" y="886" width="872" height="288" rx="14" fill="#F9FAFB" stroke={cochleaColor} strokeWidth="3" />
        <g transform={`translate(230, 1030) scale(${1 + cochleaAlert * Math.sin(t * 9) * 0.045})`}>
          <circle cx="0" cy="0" r="82" fill="none" stroke={cochleaColor} strokeWidth="10" strokeOpacity="0.22" />
          <path
            d="M 55 0 A 55 55 0 1 1 0 -55 A 38 38 0 1 1 -38 0 A 22 22 0 1 1 0 22 A 10 10 0 1 1 10 0"
            fill="none"
            stroke={cochleaColor}
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
        <text x="356" y="972" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={cochleaColor}>
          {cochleaAlert > 0.4 ? 'DAÑO COCLEAR SINÉRGICO ACTIVO' : 'CÓCLEA (CÉLULAS CILIADAS)'}
        </text>
        <text x="356" y="1028" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#0A1F44">
          Vía sanguínea directa al oído interno
        </text>
        <text x="356" y="1078" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#4B5563">
          Aun con fonos puestos, la exposición química acumula lesión.
        </text>
        <text x="356" y="1124" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#B45309">
          Regla Ototox: Factor Sinergia hasta ×2.60
        </text>

        {/* Bottom Legal Warning Slam */}
        <g
          opacity={quoteSlam.opacity}
          transform={`translate(${540 + quoteSlam.shakeX}, ${1436 + quoteSlam.shakeY}) scale(${quoteSlam.scale}) translate(-540, -1436)`}
        >
          <rect x="64" y="1256" width="952" height="360" rx="18" fill="#0A1F44" stroke="#DC2626" strokeWidth="3" />
          <text x="108" y="1318" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#FCA5A5">
            ADVERTENCIA DE CALCULADORA OTOTOX
          </text>
          <text x="108" y="1384" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="35" fontWeight="800" fill="#FFFFFF">
            “El EPA NO protege contra agentes químicos.”
          </text>
          <text x="108" y="1442" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fill="#E5E7EB">
            Los protectores auditivos atenúan solo energía sonora.
          </text>
          <text x="108" y="1494" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fontWeight="700" fill="#86EFAC">
            Requiere control ambiental, extracción, guantes EN 374 y
          </text>
          <text x="108" y="1534" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fontWeight="700" fill="#86EFAC">
            sustitución por Química Verde.
          </text>
          <SpecularSweep id="r03-sweep" x={64} y={1256} width={952} height={360} progress={sweepP} />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 04: LA TRAMPA DE LA SOBREPROTECCIÓN (14s)
   Beats: b1 0.4s (Más no es mejor) · b2 2.8s (<60 dB) · b3 5.8s (68–75 dB) · b4 8.4s (Criterio)
   ============================================================================ */
export const Scene04Sobreproteccion: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const meterIn = expoOut(seg(t, 0.3, 1.0));

  let currentLa = 94;
  if (t < 5.3) {
    currentLa = lerp(94, 52, power3InOut(seg(t, 1.6, 4.6)));
  } else {
    currentLa = lerp(52, 70, elasticOut(seg(t, 5.4, 7.6)));
  }

  const isTooLoud = currentLa > 80;
  const isOverProtected = currentLa < 60;
  const isOptimal = currentLa >= 68 && currentLa <= 75;
  const statusColor = isTooLoud || isOverProtected ? '#DC2626' : isOptimal ? '#16A34A' : '#D97706';

  const yFromDb = (db: number) => lerp(510, 1210, clamp01((100 - db) / 55));
  const markerY = yFromDb(currentLa);
  const cardPop = anticipatePop(t, 8.2, 0.56);
  const sweepP = seg(t, 9.2, 10.4);
  const camScale = cameraPush(t, 5.4, 14.0, 1.0, 1.03);

  return (
    <g>
      <defs>
        <clipPath id="r04-hmask">
          <rect x="60" y="250" width="960" height="200" />
        </clipPath>
      </defs>

      <g clipPath="url(#r04-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="280" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#16A34A">
            SELECCIÓN EPA · EVIDENCIA MÓD. 04
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            La Trampa de la
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#16A34A" letterSpacing="-0.025em">
            Sobreprotección
          </text>
        </g>
      </g>

      <g opacity={meterIn} transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        <rect x="64" y="454" width="952" height="850" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />

        {/* Vertical dB Zones Bar */}
        <rect x="130" y="510" width="96" height={yFromDb(80) - 510} rx="8" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="2" />
        <rect x="130" y={yFromDb(80)} width="96" height={yFromDb(75) - yFromDb(80)} fill="#FEF3C7" />
        <rect x="130" y={yFromDb(75)} width="96" height={yFromDb(68) - yFromDb(75)} fill="#DCFCE7" stroke="#16A34A" strokeWidth="3.5" />
        <rect x="130" y={yFromDb(68)} width="96" height={yFromDb(60) - yFromDb(68)} fill="#FEF3C7" />
        <rect x="130" y={yFromDb(60)} width="96" height={1210 - yFromDb(60)} rx="8" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="2" />

        {/* Zone Highlights react dynamically when pointer enters zone */}
        <g opacity={isTooLoud ? 1 : 0.55}>
          <text x="260" y="590" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
            &gt; 80 dB(A) · Subprotección
          </text>
          <text x="260" y="624" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#6B7280">
            Daño auditivo no controlado
          </text>
        </g>

        <g>
          <rect
            x="252"
            y={yFromDb(75) - 18}
            width="716"
            height={yFromDb(68) - yFromDb(75) + 36}
            rx="12"
            fill={isOptimal ? '#DCFCE7' : '#F0FDF4'}
            stroke="#16A34A"
            strokeWidth={isOptimal ? '3.5' : '1.5'}
          />
          <text x="278" y={yFromDb(72.5)} fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#16A34A">
            68 – 75 dB(A) · ÓPTIMO OPERATIVO
          </text>
          <text x="278" y={yFromDb(69.2)} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#166534">
            Protege la audición y permite oír voces y alarmas
          </text>
        </g>

        <g opacity={isOverProtected ? 1 : 0.6}>
          <text x="260" y="1098" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
            &lt; 60 dB(A) · Sobreprotección
          </text>
          <text x="260" y="1134" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#991B1B">
            Aislamiento acústico: no oye alarmas ni grúas
          </text>
        </g>

        {/* Live Animated Pointer with Pulse Halo */}
        <g transform={`translate(0, ${markerY})`}>
          <line x1="110" y1="0" x2="244" y2="0" stroke={statusColor} strokeWidth="7" strokeLinecap="round" />
          <circle cx="178" cy="0" r={19 + Math.sin(t * 8) * 3} fill={statusColor} opacity="0.22" />
          <circle cx="178" cy="0" r="14" fill={statusColor} stroke="#FFFFFF" strokeWidth="4" />
        </g>

        {/* Live Readout Box */}
        <rect x="596" y="510" width="372" height="204" rx="14" fill="#F9FAFB" stroke={statusColor} strokeWidth="3" />
        <text x="626" y="556" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
          NIVEL EFECTIVO L'A
        </text>
        <text x="626" y="642" fontFamily="JetBrains Mono, monospace" fontSize="68" fontWeight="800" fill={statusColor}>
          {Math.round(currentLa)} dB(A)
        </text>
        <text x="626" y="688" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill={statusColor}>
          {isTooLoud ? 'Riesgo auditivo' : isOverProtected ? 'Aislamiento peligroso' : isOptimal ? 'Rango ideal ISP ✓' : 'Dentro de rango 60–80'}
        </text>

        {/* Verdict Payoff */}
        <g
          opacity={clamp01(cardPop * 2)}
          transform={`translate(540, 1478) scale(${lerp(0.92, 1, cardPop || 0)}) translate(-540, -1478)`}
        >
          <rect x="64" y="1340" width="952" height="276" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="3" />
          <text x="108" y="1406" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#86EFAC">
            CRITERIO TÉCNICO OTOTOX
          </text>
          <text x="108" y="1474" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="37" fontWeight="800" fill="#FFFFFF">
            “La meta es atenuar lo justo, no lo máximo.”
          </text>
          <text x="108" y="1532" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#CBD5E1">
            Motor de Selección EPA prioriza modelos centrados en 70 dB(A).
          </text>
          <SpecularSweep id="r04-sweep" x={64} y={1340} width={952} height={276} progress={sweepP} />
        </g>
      </g>
    </g>
  );
};
