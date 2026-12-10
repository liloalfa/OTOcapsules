import React from 'react';
import {
  anticipatePop,
  backOut,
  cameraPush,
  clamp01,
  easeInOut,
  elasticOut,
  expoOut,
  flashPulse,
  lerp,
  power3InOut,
  power4Out,
  seg,
  slamWithShake,
} from '../../utils/anim';
import { SpecularSweep, StudioCursor } from '../OtoMarks';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 07: 82 dB(A) + SOLVENTE · VIGILANCIA PREXOR v4 (15s)
   Beats: b1 0.5s (Base 82 dB) · b2 3.1s (Activar ototóxico) · b3 5.4s (Índice > 1) · b4 8.0s (Nivel I -> II)
   ============================================================================ */
export const Scene07PrexorVigilancia: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const card1In = expoOut(seg(t, 0.25, 0.9));
  const card2In = backOut(seg(t, 0.6, 1.3), 1.4);

  // Cursor glides to switch and clicks around 3.1s
  const cursorGlide = power3InOut(seg(t, 2.25, 3.05));
  const cursorX = lerp(650, 902, cursorGlide);
  const cursorY = lerp(890, 794, cursorGlide);
  const cursorPressed = t >= 3.05 && t <= 3.28;
  const rippleP = seg(t, 3.1, 3.7);
  const cursorOp = clamp01(seg(t, 2.0, 2.35)) * (1 - seg(t, 4.4, 4.8));

  // Switch flips with elasticOut at 3.15s
  const toggleOn = elasticOut(seg(t, 3.12, 3.88));
  const factorVal = lerp(1.0, 2.4, expoOut(seg(t, 3.2, 4.3)));

  // Preventive index sweeps 0.55 -> 1.58 (crosses 1.00 right near 5.4s!)
  const ipP = power3InOut(seg(t, 4.2, 6.7));
  const ipVal = lerp(0.55, 1.58, ipP);
  const crossShake = t > 5.32 && t < 5.58 ? Math.sin((t - 5.32) * 105) * 6 : 0;

  // Act 4 slam: Nivel I -> Nivel II at 7.9s
  const ruleSlam = slamWithShake(t, 7.9, 0.42, 5);
  const flash = flashPulse(t, 7.95, 0.2);
  const sweepP = seg(t, 9.4, 10.6);
  const camScale = cameraPush(t, 3.2, 15.0, 1.0, 1.03);

  const switchX = lerp(840, 906, clamp01(toggleOn));
  const isSwitchOn = t >= 3.25;
  const isOver = ipVal >= 1.0;

  return (
    <g>
      <defs>
        <clipPath id="r07-hmask">
          <rect x="60" y="250" width="960" height="190" />
        </clipPath>
      </defs>

      <g clipPath="url(#r07-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#0A1F44">
            PREXOR v4 (RES. EX. E5921/25) · NT N° 156 CAP. 7.2
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            82 dB(A) + Solvente:
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#D97706" letterSpacing="-0.025em">
            Cambia la Vigilancia
          </text>
        </g>
      </g>

      <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020) translate(${crossShake}, 0)`}>
        {/* Card 1: Baseline Acoustic Input */}
        <g opacity={card1In} transform={`translate(0, ${lerp(30, 0, card1In)})`}>
          <rect x="64" y="454" width="952" height="194" rx="16" fill="#FFFFFF" stroke="#D97706" strokeWidth="2.5" />
          <text x="104" y="506" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#B45309">
            EXPOSICIÓN ACÚSTICA BASE (CRITERIO DE ACCIÓN)
          </text>
          <text x="104" y="574" fontFamily="JetBrains Mono, monospace" fontSize="52" fontWeight="800" fill="#0A1F44">
            82.5 dB(A) · 56% %DRD
          </text>
          <text x="104" y="620" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#4B5563">
            Nivel de Seguimiento I en ausencia de químicos ototóxicos.
          </text>
        </g>

        {/* Card 2: Interactive Ototoxic Switch */}
        <g opacity={card2In} transform={`translate(0, ${lerp(24, 0, card2In)})`}>
          <rect
            x="64"
            y="678"
            width="952"
            height="220"
            rx="16"
            fill={isSwitchOn ? '#FEF2F2' : '#FFFFFF'}
            stroke={isSwitchOn ? '#DC2626' : '#E5E7EB'}
            strokeWidth={isSwitchOn ? '3' : '2'}
          />
          <text x="104" y="732" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
            MÓDULO 4 · AGENTES OTOTÓXICOS EN PUESTO
          </text>
          <text x="104" y="794" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#111827">
            Presencia de Tolueno / Solvente OTO
          </text>
          <text x="104" y="846" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill={isSwitchOn ? '#DC2626' : '#6B7280'}>
            {isSwitchOn ? `ACTIVO: Factor Sinergia ×${factorVal.toFixed(2)}` : 'INACTIVO: Sin agente químico'}
          </text>

          {/* Toggle Switch Track + Elastic Knob */}
          <rect x="830" y="760" width="144" height="68" rx="34" fill={isSwitchOn ? '#DC2626' : '#CBD5E1'} />
          <circle cx={switchX + 34} cy="794" r="26" fill="#FFFFFF" />
          <text x="902" y="864" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={isSwitchOn ? '#DC2626' : '#6B7280'}>
            {isSwitchOn ? 'SÍ' : 'NO'}
          </text>
        </g>

        {/* Card 3: Preventive Index Gauge */}
        <g opacity={card1In}>
          <rect
            x="64"
            y="930"
            width="952"
            height="340"
            rx="16"
            fill="#FFFFFF"
            stroke={isOver ? '#DC2626' : '#D97706'}
            strokeWidth="2.5"
          />
          <text x="104" y="986" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
            ÍNDICE PREVENTIVO SINÉRGICO (MOTOR OTOTOX)
          </text>
          <text x="104" y="1074" fontFamily="JetBrains Mono, monospace" fontSize="78" fontWeight="800" fill={isOver ? '#DC2626' : '#D97706'}>
            {ipVal.toFixed(2)}
          </text>
          <text x="336" y="1064" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="800" fill={isOver ? '#DC2626' : '#B45309'}>
            {isOver ? 'Sobreexposición Sinérgica Confirmada' : 'Alerta Preventiva Sinérgica'}
          </text>

          {/* Threshold marker at 1.00 */}
          <rect x="104" y="1124" width="872" height="38" rx="19" fill="#F3F4F6" />
          <rect
            x="104"
            y="1124"
            width={Math.min(872, (ipVal / 2.2) * 872)}
            height="38"
            rx="19"
            fill={isOver ? '#DC2626' : '#D97706'}
          />
          <line x1={104 + (1.0 / 2.2) * 872} y1="1112" x2={104 + (1.0 / 2.2) * 872} y2="1174" stroke="#0A1F44" strokeWidth="4" />

          <text x="104" y="1212" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#16A34A">&lt;0.50 Bajo</text>
          <text x="340" y="1212" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#D97706">0.50 Alerta</text>
          <text x="500" y="1212" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#0A1F44">1.00 Límite</text>
          <text x="976" y="1212" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#991B1B">≥2.00 Crítico</text>
        </g>

        {/* Card 4: Literal Legal Shift Slam */}
        <g
          opacity={ruleSlam.opacity}
          transform={`translate(${540 + ruleSlam.shakeX}, ${1460 + ruleSlam.shakeY}) scale(${ruleSlam.scale}) translate(-540, -1460)`}
        >
          <rect x="64" y="1304" width="952" height="312" rx="18" fill="#0A1F44" stroke="#DC2626" strokeWidth="3" />
          <text x="108" y="1366" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#FCA5A5">
            EXIGENCIA NORMATIVA CHILENA (CAP. 7.2 LETRA C)
          </text>
          <text x="108" y="1434" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="38" fontWeight="800" fill="#FFFFFF">
            Nivel de Seguimiento I  ━━▶  Nivel II
          </text>
          <text x="108" y="1494" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#E5E7EB">
            La presencia de ototóxicos laborales aumenta en un grado
          </text>
          <text x="108" y="1534" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#86EFAC" fontWeight="700">
            la periodicidad de la vigilancia de la salud auditiva (OAL).
          </text>
          <SpecularSweep id="r07-sweep" x={64} y={1304} width={952} height={312} rx={18} progress={sweepP} />
        </g>

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>

      {flash > 0.01 && <rect x="0" y="188" width="1080" height="1480" fill="#FFFFFF" opacity={flash} />}
    </g>
  );
};

/* ============================================================================
   REEL 08: ALTURA (>1000 MSNM) Y TURNOS >8H · D.S. 594 (16s)
   Beats: b1 0.5s (LPP sin corregir) · b2 2.8s (Ajuste jornada Fj) · b3 5.6s (Ajuste altura Fa) · b4 8.2s (Cálculo automático Ototox)
   ============================================================================ */
export const Scene08AlturaJornadaDS594: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const baseIn = expoOut(seg(t, 0.25, 0.9));
  const shiftP = easeInOut(seg(t, 2.7, 4.6));
  const altP = easeInOut(seg(t, 5.4, 7.4));
  const autoPop = anticipatePop(t, 8.15, 0.56);

  const hours = Math.round(lerp(8, 12, shiftP));
  const fj = hours > 8 ? (8 / hours) * ((24 - hours) / 16) : 1.0; // 12h -> 0.50
  const altitude = Math.round(lerp(500, 3800, altP));
  const pressure = 760 * Math.pow(1 - 2.25577e-5 * altitude, 5.25588);
  const fa = altitude > 1000 ? pressure / 760 : 1.0;
  const correctedMg = 300 * fj * fa;
  const reductionPct = Math.round((1 - correctedMg / 300) * 100);

  // Mountain elevation pin path
  const pinX = lerp(700, 895, altP);
  const pinY = lerp(612, 496, altP);
  const sweepP = seg(t, 9.6, 10.8);
  const camScale = cameraPush(t, 2.8, 16.0, 1.0, 1.03);

  return (
    <g>
      <defs>
        <clipPath id="r08-hmask">
          <rect x="60" y="250" width="960" height="190" />
        </clipPath>
      </defs>

      <g clipPath="url(#r08-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#EA580C">
            MINERÍA Y TURNOS EXCEPCIONALES · D.S. N° 594 ARTS. 59–64
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            Altura y Turnos &gt;8h:
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#EA580C" letterSpacing="-0.025em">
            Tu LPP Baja Drástico
          </text>
        </g>
      </g>

      <g opacity={baseIn} transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        {/* Card 1: Base Reference + Dynamic Andean Elevation Profile */}
        <rect x="64" y="454" width="952" height="196" rx="16" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
        <text x="104" y="504" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
          REFERENCIA BASE (8h · NIVEL DEL MAR) · TOLUENO
        </text>
        <text x="104" y="576" fontFamily="JetBrains Mono, monospace" fontSize="48" fontWeight="800" fill="#0A1F44">
          LPP = 80 ppm (300 mg/m³)
        </text>
        <text x="104" y="618" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#4B5563">
          Usarlo directo en faena minera subestima la dosis real
        </text>

        {/* Mini Mountain Elevation Profile */}
        <path
          d="M 690 624 L 748 594 L 800 562 L 852 536 L 902 490 L 976 544 L 976 624 Z"
          fill="#FFF7ED"
          stroke="#EA580C"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <line x1="690" y1="598" x2="976" y2="598" stroke="#9CA3AF" strokeWidth="1.5" strokeDasharray="6 6" />
        <circle cx={pinX} cy={pinY} r="14" fill="#EA580C" opacity="0.24" />
        <circle cx={pinX} cy={pinY} r="8" fill="#EA580C" stroke="#FFFFFF" strokeWidth="3" />

        {/* Factor 1: Jornada Fj */}
        <g>
          <rect x="64" y="678" width="456" height="322" rx="16" fill="#FFFFFF" stroke={shiftP > 0.1 ? '#D97706' : '#E5E7EB'} strokeWidth="2.5" />
          <text x="102" y="728" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
            FACTOR JORNADA (Fj)
          </text>
          <text x="102" y="810" fontFamily="JetBrains Mono, monospace" fontSize="64" fontWeight="800" fill="#0A1F44">
            {hours} h/día
          </text>
          <text x="102" y="866" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#D97706">
            Fj = {fj.toFixed(2)}
          </text>
          <text x="102" y="914" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#4B5563">
            (8/h) · ((24 − h)/16)
          </text>
          {/* Animated Slider */}
          <rect x="102" y="948" width="380" height="14" rx="7" fill="#E5E7EB" />
          <rect x="102" y="948" width={380 * fj} height="14" rx="7" fill="#D97706" />
          <circle cx={102 + 380 * fj} cy="955" r="13" fill="#D97706" stroke="#FFFFFF" strokeWidth="3" />
        </g>

        {/* Factor 2: Altitud Fa */}
        <g>
          <rect x="560" y="678" width="456" height="322" rx="16" fill="#FFFFFF" stroke={altP > 0.1 ? '#EA580C' : '#E5E7EB'} strokeWidth="2.5" />
          <text x="598" y="728" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#C2410C">
            FACTOR ALTURA (Fa)
          </text>
          <text x="598" y="810" fontFamily="JetBrains Mono, monospace" fontSize="54" fontWeight="800" fill="#0A1F44">
            {altitude.toLocaleString('es-CL')} m
          </text>
          <text x="598" y="866" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#EA580C">
            Fa = {fa.toFixed(2)}
          </text>
          <text x="598" y="914" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#4B5563">
            P = {Math.round(pressure)} mmHg (&gt;1.000 m)
          </text>
          <rect x="598" y="948" width="380" height="14" rx="7" fill="#E5E7EB" />
          <rect x="598" y="948" width={380 * fa} height="14" rx="7" fill="#EA580C" />
          <circle cx={598 + 380 * fa} cy="955" r="13" fill="#EA580C" stroke="#FFFFFF" strokeWidth="3" />
        </g>

        {/* Card 3: Resulting Corrected Limit */}
        <g>
          <rect x="64" y="1028" width="952" height="308" rx="18" fill="#FEF2F2" stroke="#DC2626" strokeWidth="3" />
          <text x="108" y="1084" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
            LPP CORREGIDO EN FAENA (D.S. 594 ART. 62–64)
          </text>
          <text x="108" y="1182" fontFamily="JetBrains Mono, monospace" fontSize="76" fontWeight="800" fill="#991B1B">
            {correctedMg.toFixed(1)} mg/m³
          </text>

          {/* Dynamic Reduction Pill */}
          <rect x="734" y="1108" width="242" height="84" rx="14" fill="#DC2626" />
          <text x="855" y="1164" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="42" fontWeight="800" fill="#FFFFFF">
            -{reductionPct}%
          </text>

          <text x="108" y="1244" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="700" fill="#111827">
            Reducción del {reductionPct}% respecto al valor base (300 mg/m³)
          </text>
          <text x="108" y="1292" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#7F1D1D">
            Un puesto que “cumplía” a nivel del mar queda sobreexpuesto en altura.
          </text>
        </g>

        {/* Card 4: Auto-Calc Payoff */}
        <g
          opacity={clamp01(autoPop * 2)}
          transform={`translate(540, 1492) scale(${lerp(0.92, 1, autoPop || 0)}) translate(-540, -1492)`}
        >
          <rect x="64" y="1368" width="952" height="248" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="3" />
          <text x="108" y="1434" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#86EFAC">
            MOTOR DE CÁLCULO OTOTOX CHILE
          </text>
          <text x="108" y="1494" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#FFFFFF">
            Cálculo automático de Fj y Fa en segundos
          </text>
          <text x="108" y="1552" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#CBD5E1">
            Ingresa altitud (msnm), presión mmHg o turno &gt; 8h / 45–48h sem.
          </text>
          <SpecularSweep id="r08-sweep" x={64} y={1368} width={952} height={248} rx={18} progress={sweepP} />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 09: LO QUE LA AUDIOMETRÍA COMÚN NO VE · HFA / OAE / BAEP (15s)
   Beats: b1 0.4s (Hasta 8 kHz) · b2 2.2s (Curva normal) · b3 4.8s (Caída HFA 9–20) · b4 7.6s (OAE/BAEP)
   ============================================================================ */
export const Scene09AudiometriaHFA: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const chartIn = expoOut(seg(t, 0.25, 0.9));
  const convDraw = power3InOut(seg(t, 0.7, 2.7));
  const normalPop = backOut(seg(t, 2.2, 2.8), 1.5);

  // At 4.6s, scanner curtain wipes open the hidden 9-20 kHz red zone
  const wipeHfa = power3InOut(seg(t, 4.6, 5.6));
  const hfaDraw = power3InOut(seg(t, 5.0, 7.2));

  // Staggered biomarkers
  const b1 = backOut(seg(t, 7.5, 8.1), 1.4);
  const b2 = backOut(seg(t, 7.72, 8.32), 1.4);
  const b3 = backOut(seg(t, 7.94, 8.54), 1.4);

  const sweepP = seg(t, 9.4, 10.6);
  const camScale = cameraPush(t, 4.8, 15.0, 1.0, 1.03);

  // Moving tracer along HFA drop curve
  const hfaPts = [
    [598, 704],
    [686, 792],
    [774, 868],
    [862, 918],
    [944, 948],
  ];
  const f = hfaDraw * (hfaPts.length - 1);
  const i0 = Math.min(hfaPts.length - 2, Math.floor(f));
  const dotX = lerp(hfaPts[i0][0], hfaPts[i0 + 1][0], f - i0);
  const dotY = lerp(hfaPts[i0][1], hfaPts[i0 + 1][1], f - i0);

  return (
    <g>
      <defs>
        <clipPath id="r09-hmask">
          <rect x="60" y="250" width="960" height="190" />
        </clipPath>
        <clipPath id="r09-hfawipe">
          <rect x="602" y="534" width={388 * wipeHfa} height="476" />
        </clipPath>
      </defs>

      <g clipPath="url(#r09-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#0284C7">
            EVIDENCIA MÓD. 06 · DESCUBRIMIENTOS MÉDICOS
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            Lo Que la Audiometría
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0284C7" letterSpacing="-0.025em">
            Común No Ve a Tiempo
          </text>
        </g>
      </g>

      <g opacity={chartIn} transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        {/* Audiogram Chart Card */}
        <rect x="64" y="454" width="952" height="630" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />
        <text x="104" y="508" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="800" fill="#0A1F44">
          Audiometría Tonal (0.5–8 kHz) vs. Alta Frecuencia (9–20 kHz)
        </text>

        {/* Hidden HFA Zone unveiled via wipe */}
        <g clipPath="url(#r09-hfawipe)">
          <rect x="614" y="544" width="360" height="456" rx="12" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
          <text x="794" y="586" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#DC2626">
            ZONA OCULTA: HFA 9–20 kHz
          </text>
        </g>

        {/* Horizontal dB HL Gridlines */}
        {[610, 690, 770, 850, 930].map((yPos, idx) => (
          <g key={yPos}>
            <line x1="126" y1={yPos} x2="964" y2={yPos} stroke="#E5E7EB" strokeWidth="1.5" />
            <text x="112" y={yPos + 6} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="18" fill="#9CA3AF">
              {idx * 15}
            </text>
          </g>
        ))}

        {/* Normal 25 dB HL dashed threshold */}
        <line x1="126" y1="742" x2="964" y2="742" stroke="#16A34A" strokeWidth="2.5" strokeDasharray="8 6" />
        <text x="140" y="730" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="700" fill="#16A34A">
          UMBRAL NORMAL (≤ 25 dB HL)
        </text>

        {/* Conventional Curve (0.5 to 8 kHz) */}
        <path
          d="M 164 650 L 254 662 L 344 654 L 434 676 L 524 684 L 598 704"
          fill="none"
          stroke="#0A1F44"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="600"
          strokeDashoffset={600 * (1 - convDraw)}
        />

        {/* Deceptive "Normal" Badge */}
        <g opacity={clamp01(normalPop * 2)} transform={`translate(356, 608) scale(${lerp(0.85, 1, normalPop || 0)}) translate(-356, -608)`}>
          <rect x="190" y="582" width="334" height="44" rx="10" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="2" />
          <text x="357" y="611" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill="#16A34A">
            “Normal” en examen estándar
          </text>
        </g>

        {/* HFA Plunge Curve (9 to 20 kHz) */}
        <path
          d="M 598 704 L 686 792 L 774 868 L 862 918 L 944 948"
          fill="none"
          stroke="#DC2626"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="500"
          strokeDashoffset={500 * (1 - hfaDraw)}
        />

        {/* Pulsing HFA Tracer Dot */}
        {hfaDraw > 0.05 && (
          <g transform={`translate(${dotX}, ${dotY})`}>
            <circle cx="0" cy="0" r={18 + Math.sin(t * 10) * 4} fill="#DC2626" opacity="0.24" />
            <circle cx="0" cy="0" r="9" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        )}

        {/* Vertical Scanner Bar during Wipe */}
        {wipeHfa > 0.02 && wipeHfa < 0.98 && (
          <line x1={602 + 388 * wipeHfa} y1="544" x2={602 + 388 * wipeHfa} y2="1000" stroke="#DC2626" strokeWidth="4" />
        )}

        {/* Frequency Labels */}
        {[
          { l: '0.5k', x: 164 },
          { l: '1k', x: 254 },
          { l: '2k', x: 344 },
          { l: '4k', x: 434 },
          { l: '8k', x: 598 },
          { l: '12k', x: 774 },
          { l: '16k', x: 862 },
          { l: '20k', x: 944 },
        ].map((fr) => (
          <text
            key={fr.l}
            x={fr.x}
            y="1044"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="19"
            fontWeight="700"
            fill={fr.x > 600 ? '#DC2626' : '#4B5563'}
          >
            {fr.l}
          </text>
        ))}

        {/* 3 Staggered Biomarker Cards */}
        <g opacity={clamp01(b1 * 2)} transform={`translate(0, ${lerp(28, 0, b1 || 0)})`}>
          <rect x="64" y="1116" width="952" height="148" rx="14" fill="#FFFFFF" stroke="#D97706" strokeWidth="2.5" />
          <text x="104" y="1170" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#B45309">
            1. OAE (Otoemisiones Acústicas)
          </text>
          <text x="104" y="1218" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#374151">
            Detecta daño temprano en células ciliadas externas antes de perder audición clínica.
          </text>
        </g>

        <g opacity={clamp01(b2 * 2)} transform={`translate(0, ${lerp(28, 0, b2 || 0)})`}>
          <rect x="64" y="1288" width="952" height="148" rx="14" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
          <text x="104" y="1342" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#0A1F44">
            2. BAEP / ABR (Potenciales Evocados)
          </text>
          <text x="104" y="1390" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#374151">
            Evalúa daño retrococlear y vía central (Plomo, Monóxido de Carbono, Hg).
          </text>
        </g>

        <g opacity={clamp01(b3 * 2)} transform={`translate(0, ${lerp(28, 0, b3 || 0)})`}>
          <rect x="64" y="1460" width="952" height="154" rx="14" fill="#0A1F44" stroke="#0284C7" strokeWidth="2.5" />
          <text x="104" y="1516" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#7DD3FC">
            3. Biomonitoreo (ROS · Micronúcleos · BEI)
          </text>
          <text x="104" y="1566" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#FFFFFF">
            Respaldado en 27 fuentes y 49 citas literales en Evidencia y Fuentes.
          </text>
          <SpecularSweep id="r09-sweep" x={64} y={1460} width={952} height={154} rx={14} progress={sweepP} />
        </g>
      </g>
    </g>
  );
};
