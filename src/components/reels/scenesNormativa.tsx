import React from 'react';
import {
  cameraPush,
  clamp01,
  elasticOut,
  expoOut,
  expressiveInOut,
  flashPulse,
  lerp,
  power3InOut,
  seg,
  springAt,
  springCardCascade,
} from '../../utils/anim';
import { CardBorderFlash, SpecularSweep, StudioCursor, VerticalClipTitle } from '../OtoMarks';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 07: 82 dB(A) + SOLVENTE · VIGILANCIA PREXOR v4 (15s)
   Beats: b1 0.5s (Base 82 dB) · b2 3.1s (Activar ototóxico) · b3 5.4s (Índice > 1) · b4 8.0s (Nivel I -> II)
   ============================================================================ */
export const Scene07PrexorVigilancia: React.FC<SceneProps> = ({ t }) => {
  const hMask = springAt(t, 0.04);
  const card1 = springCardCascade(t, 0.25);
  const card2 = springCardCascade(t, 0.295, 3.05); // +45ms stagger + cursor click at 3.05s
  const card3 = springCardCascade(t, 0.34); // +45ms stagger

  // Cursor glides to switch and clicks around 3.05s
  const cursorGlide = power3InOut(seg(t, 2.25, 3.02));
  const cursorX = lerp(650, 902, cursorGlide);
  const cursorY = lerp(890, 794, cursorGlide);
  const cursorPressed = t >= 3.05 && t <= 3.28;
  const rippleP = seg(t, 3.08, 3.7);
  const cursorOp = clamp01(springAt(t, 2.0)) * (1 - seg(t, 4.4, 4.8));

  // Switch flips with elasticOut at 3.12s
  const toggleOn = elasticOut(seg(t, 3.12, 3.88));

  // Preventive index sweeps 0.55 -> 1.58 (crosses 1.00 right near 5.4s!)
  const ipP = power3InOut(seg(t, 4.2, 6.7));
  const ipVal = lerp(0.55, 1.58, ipP);
  const crossShake = t > 5.32 && t < 5.58 ? Math.sin((t - 5.32) * 105) * 6 : 0;

  // Act 4 Card: Nivel I -> Nivel II at 7.9s with spring + 45ms vertical clip-path
  const ruleCard = springCardCascade(t, 7.9, 9.5);
  const flash = flashPulse(t, 7.95, 0.2);
  const sweepP = seg(t, 9.55, 10.65);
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
        <g
          opacity={card1.opacity}
          transform={`translate(540, 551) scale(${card1.scale.toFixed(4)}) translate(-540, -551) translate(0, ${card1.translateY.toFixed(2)})`}
        >
          <rect x="64" y="454" width="952" height="194" rx="16" fill="#FFFFFF" stroke="#D97706" strokeWidth="2.5" />
          <VerticalClipTitle
            id="r07-c1-t"
            x={96}
            y={476}
            width={820}
            height={44}
            progress={card1.titleClipP}
            offsetY={card1.titleOffsetY}
          >
            <text x="104" y="506" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#B45309">
              EXPOSICIÓN ACÚSTICA BASE (CRITERIO DE ACCIÓN)
            </text>
          </VerticalClipTitle>
          <g opacity={clamp01(card1.inner1P)}>
            <text x="104" y="574" fontFamily="JetBrains Mono, monospace" fontSize="52" fontWeight="800" fill="#0A1F44">
              82.5 dB(A) · 56% %DRD
            </text>
            <text x="104" y="620" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#4B5563">
              Nivel de Seguimiento I en ausencia de químicos ototóxicos.
            </text>
          </g>
        </g>

        {/* Card 2: Interactive Ototoxic Switch (clicks to scale 0.96 + border flash!) */}
        <g
          opacity={card2.opacity}
          transform={`translate(540, 788) scale(${card2.scale.toFixed(4)}) translate(-540, -788) translate(0, ${card2.translateY.toFixed(2)})`}
        >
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
          <VerticalClipTitle
            id="r07-c2-t"
            x={96}
            y={754}
            width={720}
            height={52}
            progress={card2.titleClipP}
            offsetY={card2.titleOffsetY}
          >
            <text x="104" y="794" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#111827">
              Presencia de Tolueno / Solvente OTO
            </text>
          </VerticalClipTitle>
          <text x="104" y="846" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill={isSwitchOn ? '#DC2626' : '#6B7280'} opacity={clamp01(card2.inner1P)}>
            {isSwitchOn ? 'ACTIVO: Co-exposición química presente' : 'INACTIVO: Sin agente químico'}
          </text>

          <rect x="830" y="760" width="144" height="68" rx="34" fill={isSwitchOn ? '#DC2626' : '#CBD5E1'} />
          <circle cx={switchX + 34} cy="794" r="26" fill="#FFFFFF" />
          <text x="902" y="864" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={isSwitchOn ? '#DC2626' : '#6B7280'}>
            {isSwitchOn ? 'SÍ' : 'NO'}
          </text>
          <CardBorderFlash x={64} y={678} width={952} height={220} rx={16} flash={card2.borderFlash} color="#DC2626" />
        </g>

        {/* Card 3: Preventive Index Gauge */}
        <g
          opacity={card3.opacity}
          transform={`translate(540, 1100) scale(${card3.scale.toFixed(4)}) translate(-540, -1100) translate(0, ${card3.translateY.toFixed(2)})`}
        >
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
          <VerticalClipTitle
            id="r07-c3-t"
            x={96}
            y={952}
            width={820}
            height={44}
            progress={card3.titleClipP}
            offsetY={card3.titleOffsetY}
          >
            <text x="104" y="986" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
              ÍNDICE PREVENTIVO SINÉRGICO (MOTOR OTOTOX)
            </text>
          </VerticalClipTitle>
          <g opacity={clamp01(card3.inner1P)}>
            <text x="104" y="1074" fontFamily="JetBrains Mono, monospace" fontSize="78" fontWeight="800" fill={isOver ? '#DC2626' : '#D97706'}>
              {ipVal.toFixed(2)}
            </text>
            <text x="336" y="1064" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="800" fill={isOver ? '#DC2626' : '#B45309'}>
              {isOver ? 'Sobreexposición Sinérgica Confirmada' : 'Alerta Preventiva Sinérgica'}
            </text>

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
        </g>

        {/* Card 4: Literal Legal Shift */}
        {ruleCard.visible && (
          <g
            opacity={ruleCard.opacity}
            transform={`translate(540, 1460) scale(${ruleCard.scale.toFixed(4)}) translate(-540, -1460) translate(0, ${ruleCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1304" width="952" height="312" rx="18" fill="#0A1F44" stroke="#DC2626" strokeWidth="3" />
            <text x="108" y="1366" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#FCA5A5">
              EXIGENCIA NORMATIVA CHILENA (CAP. 7.2 LETRA C)
            </text>
            <VerticalClipTitle
              id="r07-rule-t"
              x={100}
              y={1390}
              width={860}
              height={58}
              progress={ruleCard.titleClipP}
              offsetY={ruleCard.titleOffsetY}
            >
              <text x="108" y="1434" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="38" fontWeight="800" fill="#FFFFFF">
                Nivel de Seguimiento I  ━━▶  Nivel II
              </text>
            </VerticalClipTitle>
            <g opacity={clamp01(ruleCard.inner1P)}>
              <text x="108" y="1494" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#E5E7EB">
                La presencia de ototóxicos laborales aumenta en un grado
              </text>
              <text x="108" y="1534" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#86EFAC" fontWeight="700">
                la periodicidad de la vigilancia de la salud auditiva (OAL).
              </text>
            </g>
            <SpecularSweep id="r07-sweep" x={64} y={1304} width={952} height={312} rx={18} progress={sweepP} />
            <CardBorderFlash x={64} y={1304} width={952} height={312} rx={18} flash={ruleCard.borderFlash} color="#FCA5A5" />
          </g>
        )}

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
  const hMask = springAt(t, 0.04);
  const refCard = springCardCascade(t, 0.2);
  const fjCard = springCardCascade(t, 0.245); // +45ms
  const faCard = springCardCascade(t, 0.29); // +45ms
  const lppCard = springCardCascade(t, 0.335); // +45ms

  const shiftP = expressiveInOut(seg(t, 2.7, 4.6));
  const altP = expressiveInOut(seg(t, 5.4, 7.4));
  const autoCard = springCardCascade(t, 8.15, 9.65);

  const cursorGlide = power3InOut(seg(t, 8.95, 9.6));
  const cursorX = lerp(690, 886, cursorGlide);
  const cursorY = lerp(1310, 1510, cursorGlide);
  const cursorPressed = t >= 9.65 && t <= 9.86;
  const rippleP = seg(t, 9.68, 10.35);
  const cursorOp = clamp01(springAt(t, 8.85)) * (1 - seg(t, 12.2, 12.6));

  const hours = Math.round(lerp(8, 12, shiftP));
  const fj = hours > 8 ? (8 / hours) * ((24 - hours) / 16) : 1.0;
  const altitude = Math.round(lerp(500, 3800, altP));
  const pressure = 760 * Math.pow(1 - 2.25577e-5 * altitude, 5.25588);
  const fa = altitude > 1000 ? pressure / 760 : 1.0;
  const correctedMg = 300 * fj * fa;
  const reductionPct = Math.round((1 - correctedMg / 300) * 100);

  const pinX = lerp(700, 895, altP);
  const pinY = lerp(612, 496, altP);
  const sweepP = seg(t, 9.75, 10.85);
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

      <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        {/* Card 1: Base Reference + Dynamic Andean Elevation Profile */}
        <g
          opacity={refCard.opacity}
          transform={`translate(540, 552) scale(${refCard.scale.toFixed(4)}) translate(-540, -552) translate(0, ${refCard.translateY.toFixed(2)})`}
        >
          <rect x="64" y="454" width="952" height="196" rx="16" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
          <VerticalClipTitle
            id="r08-c1-t"
            x={96}
            y={476}
            width={580}
            height={42}
            progress={refCard.titleClipP}
            offsetY={refCard.titleOffsetY}
          >
            <text x="104" y="504" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
              REFERENCIA BASE (8h · NIVEL DEL MAR) · TOLUENO
            </text>
          </VerticalClipTitle>
          <g opacity={clamp01(refCard.inner1P)}>
            <text x="104" y="574" fontFamily="JetBrains Mono, monospace" fontSize="41" fontWeight="800" fill="#0A1F44">
              LPP = 80 ppm (300 mg/m³)
            </text>
            <text x="104" y="618" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#4B5563">
              Usarlo directo en faena minera subestima la dosis real
            </text>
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
          </g>
        </g>

        {/* Factor 1: Jornada Fj */}
        <g
          opacity={fjCard.opacity}
          transform={`translate(292, 839) scale(${fjCard.scale.toFixed(4)}) translate(-292, -839) translate(0, ${fjCard.translateY.toFixed(2)})`}
        >
          <rect x="64" y="678" width="456" height="322" rx="16" fill="#FFFFFF" stroke={shiftP > 0.1 ? '#D97706' : '#E5E7EB'} strokeWidth="2.5" />
          <VerticalClipTitle
            id="r08-fj-t"
            x={94}
            y={700}
            width={380}
            height={42}
            progress={fjCard.titleClipP}
            offsetY={fjCard.titleOffsetY}
          >
            <text x="102" y="728" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
              FACTOR JORNADA (Fj)
            </text>
          </VerticalClipTitle>
          <g opacity={clamp01(fjCard.inner1P)}>
            <text x="102" y="810" fontFamily="JetBrains Mono, monospace" fontSize="64" fontWeight="800" fill="#0A1F44">
              {hours} h/día
            </text>
            <text x="102" y="866" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#D97706">
              Fj = {fj.toFixed(2)}
            </text>
            <text x="102" y="914" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#4B5563">
              (8/h) · ((24 − h)/16)
            </text>
            <rect x="102" y="948" width="380" height="14" rx="7" fill="#E5E7EB" />
            <rect x="102" y="948" width={380 * fj} height="14" rx="7" fill="#D97706" />
            <circle cx={102 + 380 * fj} cy="955" r="13" fill="#D97706" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        </g>

        {/* Factor 2: Altitud Fa */}
        <g
          opacity={faCard.opacity}
          transform={`translate(788, 839) scale(${faCard.scale.toFixed(4)}) translate(-788, -839) translate(0, ${faCard.translateY.toFixed(2)})`}
        >
          <rect x="560" y="678" width="456" height="322" rx="16" fill="#FFFFFF" stroke={altP > 0.1 ? '#EA580C' : '#E5E7EB'} strokeWidth="2.5" />
          <VerticalClipTitle
            id="r08-fa-t"
            x={590}
            y={700}
            width={380}
            height={42}
            progress={faCard.titleClipP}
            offsetY={faCard.titleOffsetY}
          >
            <text x="598" y="728" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#C2410C">
              FACTOR ALTURA (Fa)
            </text>
          </VerticalClipTitle>
          <g opacity={clamp01(faCard.inner1P)}>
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
        </g>

        {/* Card 3: Resulting Corrected Limit */}
        <g
          opacity={lppCard.opacity}
          transform={`translate(540, 1182) scale(${lppCard.scale.toFixed(4)}) translate(-540, -1182) translate(0, ${lppCard.translateY.toFixed(2)})`}
        >
          <rect x="64" y="1028" width="952" height="308" rx="18" fill="#FEF2F2" stroke="#DC2626" strokeWidth="3" />
          <VerticalClipTitle
            id="r08-lpp-t"
            x={100}
            y={1056}
            width={820}
            height={42}
            progress={lppCard.titleClipP}
            offsetY={lppCard.titleOffsetY}
          >
            <text x="108" y="1084" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
              LPP CORREGIDO EN FAENA (D.S. 594 ART. 62–64)
            </text>
          </VerticalClipTitle>
          <g opacity={clamp01(lppCard.inner1P)}>
            <text x="108" y="1182" fontFamily="JetBrains Mono, monospace" fontSize="76" fontWeight="800" fill="#991B1B">
              {correctedMg.toFixed(1)} mg/m³
            </text>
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
        </g>

        {/* Card 4: Auto-Calc Payoff with 45ms cascade + simulated click */}
        {autoCard.visible && (
          <g
            opacity={autoCard.opacity}
            transform={`translate(540, 1492) scale(${autoCard.scale.toFixed(4)}) translate(-540, -1492) translate(0, ${autoCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1368" width="952" height="248" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="3" />
            <text x="108" y="1434" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#86EFAC">
              MOTOR DE CÁLCULO OTOTOX CHILE
            </text>
            <VerticalClipTitle
              id="r08-auto-t"
              x={100}
              y={1454}
              width={860}
              height={54}
              progress={autoCard.titleClipP}
              offsetY={autoCard.titleOffsetY}
            >
              <text x="108" y="1494" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#FFFFFF">
                Cálculo automático de Fj y Fa en segundos
              </text>
            </VerticalClipTitle>
            <text x="108" y="1552" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#CBD5E1" opacity={clamp01(autoCard.inner1P)}>
              Ingresa altitud (msnm), presión mmHg o turno &gt; 8h / 45–48h sem.
            </text>
            <SpecularSweep id="r08-sweep" x={64} y={1368} width={952} height={248} rx={18} progress={sweepP} />
            <CardBorderFlash x={64} y={1368} width={952} height={248} rx={18} flash={autoCard.borderFlash} color="#4ADE80" />
          </g>
        )}

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 09: LO QUE LA AUDIOMETRÍA COMÚN NO VE · HFA / OAE / BAEP (15s)
   Beats: b1 0.4s (Hasta 8 kHz) · b2 2.2s (Curva normal) · b3 4.8s (Caída HFA 9–20) · b4 7.6s (OAE/BAEP)
   ============================================================================ */
export const Scene09AudiometriaHFA: React.FC<SceneProps> = ({ t }) => {
  const hMask = springAt(t, 0.04);
  const chartCard = springCardCascade(t, 0.25);
  const convDraw = power3InOut(seg(t, 0.7, 2.7));
  const normalPop = springAt(t, 2.2);

  const wipeHfa = power3InOut(seg(t, 4.6, 5.6));
  const hfaDraw = power3InOut(seg(t, 5.0, 7.2));

  // Staggered biomarkers at 45ms intervals + simulated click on Card 3 at 9.45s
  const b1 = springCardCascade(t, 7.5);
  const b2 = springCardCascade(t, 7.545);
  const b3 = springCardCascade(t, 7.59, 9.45);

  const cursorGlide = power3InOut(seg(t, 8.75, 9.4));
  const cursorX = lerp(700, 892, cursorGlide);
  const cursorY = lerp(1360, 1546, cursorGlide);
  const cursorPressed = t >= 9.45 && t <= 9.66;
  const rippleP = seg(t, 9.48, 10.15);
  const cursorOp = clamp01(springAt(t, 8.65)) * (1 - seg(t, 12.2, 12.6));

  const sweepP = seg(t, 9.55, 10.65);
  const camScale = cameraPush(t, 4.8, 15.0, 1.0, 1.03);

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

      <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        {/* Audiogram Chart Card */}
        <g
          opacity={chartCard.opacity}
          transform={`translate(540, 769) scale(${chartCard.scale.toFixed(4)}) translate(-540, -769) translate(0, ${chartCard.translateY.toFixed(2)})`}
        >
          <rect x="64" y="454" width="952" height="630" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />
          <VerticalClipTitle
            id="r09-chart-t"
            x={98}
            y={474}
            width={880}
            height={48}
            progress={chartCard.titleClipP}
            offsetY={chartCard.titleOffsetY}
          >
            <text x="104" y="508" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="800" fill="#0A1F44">
              Audiometría Tonal (0.5–8 kHz) vs. Alta Frecuencia (9–20 kHz)
            </text>
          </VerticalClipTitle>

          <g clipPath="url(#r09-hfawipe)">
            <rect x="614" y="544" width="360" height="456" rx="12" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
            <text x="794" y="586" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#DC2626">
              ZONA OCULTA: HFA 9–20 kHz
            </text>
          </g>

          {[610, 690, 770, 850, 930].map((yPos, idx) => (
            <g key={yPos}>
              <line x1="126" y1={yPos} x2="964" y2={yPos} stroke="#E5E7EB" strokeWidth="1.5" />
              <text x="112" y={yPos + 6} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="18" fill="#9CA3AF">
                {idx * 15}
              </text>
            </g>
          ))}

          <line x1="126" y1="742" x2="964" y2="742" stroke="#16A34A" strokeWidth="2.5" strokeDasharray="8 6" />
          <text x="140" y="730" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="700" fill="#16A34A">
            UMBRAL NORMAL (≤ 25 dB HL)
          </text>

          <path
            d="M 164 650 L 254 662 L 344 654 L 434 676 L 524 684 L 598 704"
            fill="none"
            stroke="#0A1F44"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="600"
            strokeDashoffset={600 * (1 - convDraw)}
          />

          <g opacity={clamp01(normalPop)} transform={`translate(356, 608) scale(${lerp(0.9, 1, normalPop)}) translate(-356, -608)`}>
            <rect x="190" y="582" width="334" height="44" rx="10" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="2" />
            <text x="357" y="611" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill="#16A34A">
              “Normal” en examen estándar
            </text>
          </g>

          <path
            d="M 598 704 L 686 792 L 774 868 L 862 918 L 944 948"
            fill="none"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="500"
            strokeDashoffset={500 * (1 - hfaDraw)}
          />

          {hfaDraw > 0.05 && (
            <g transform={`translate(${dotX}, ${dotY})`}>
              <circle cx="0" cy="0" r={18 + Math.sin(t * 10) * 4} fill="#DC2626" opacity="0.24" />
              <circle cx="0" cy="0" r="9" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
            </g>
          )}

          {wipeHfa > 0.02 && wipeHfa < 0.98 && (
            <line x1={602 + 388 * wipeHfa} y1="544" x2={602 + 388 * wipeHfa} y2="1000" stroke="#DC2626" strokeWidth="4" />
          )}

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
        </g>

        {/* 3 Staggered Biomarker Cards (45ms cascade + vertical clip-path titles) */}
        {b1.visible && (
          <g
            opacity={b1.opacity}
            transform={`translate(540, 1190) scale(${b1.scale.toFixed(4)}) translate(-540, -1190) translate(0, ${b1.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1116" width="952" height="148" rx="14" fill="#FFFFFF" stroke="#D97706" strokeWidth="2.5" />
            <VerticalClipTitle
              id="r09-b1-t"
              x={96}
              y={1140}
              width={780}
              height={44}
              progress={b1.titleClipP}
              offsetY={b1.titleOffsetY}
            >
              <text x="104" y="1170" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#B45309">
                1. OAE (Otoemisiones Acústicas)
              </text>
            </VerticalClipTitle>
            <text x="104" y="1218" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#374151" opacity={clamp01(b1.inner1P)}>
              Detecta daño temprano en células ciliadas antes de pérdida clínica.
            </text>
          </g>
        )}

        {b2.visible && (
          <g
            opacity={b2.opacity}
            transform={`translate(540, 1362) scale(${b2.scale.toFixed(4)}) translate(-540, -1362) translate(0, ${b2.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1288" width="952" height="148" rx="14" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
            <VerticalClipTitle
              id="r09-b2-t"
              x={96}
              y={1312}
              width={780}
              height={44}
              progress={b2.titleClipP}
              offsetY={b2.titleOffsetY}
            >
              <text x="104" y="1342" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#0A1F44">
                2. BAEP / ABR (Potenciales Evocados)
              </text>
            </VerticalClipTitle>
            <text x="104" y="1390" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#374151" opacity={clamp01(b2.inner1P)}>
              Evalúa daño retrococlear y vía central (Plomo, Monóxido de Carbono, Hg).
            </text>
          </g>
        )}

        {b3.visible && (
          <g
            opacity={b3.opacity}
            transform={`translate(540, 1537) scale(${b3.scale.toFixed(4)}) translate(-540, -1537) translate(0, ${b3.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1460" width="952" height="154" rx="14" fill="#0A1F44" stroke="#0284C7" strokeWidth="2.5" />
            <VerticalClipTitle
              id="r09-b3-t"
              x={96}
              y={1484}
              width={820}
              height={46}
              progress={b3.titleClipP}
              offsetY={b3.titleOffsetY}
            >
              <text x="104" y="1516" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#7DD3FC">
                3. Biomonitoreo (ROS · Micronúcleos · BEI)
              </text>
            </VerticalClipTitle>
            <text x="104" y="1566" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#FFFFFF" opacity={clamp01(b3.inner1P)}>
              Respaldado en 27 fuentes y 49 citas literales en Evidencia y Fuentes.
            </text>
            <SpecularSweep id="r09-sweep" x={64} y={1460} width={952} height={154} rx={14} progress={sweepP} />
            <CardBorderFlash x={64} y={1460} width={952} height={154} rx={14} flash={b3.borderFlash} color="#7DD3FC" />
          </g>
        )}

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>
    </g>
  );
};
