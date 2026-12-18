import React from 'react';
import {
  cameraPush,
  clamp01,
  expoOut,
  flashPulse,
  lerp,
  power3InOut,
  seg,
  springAt,
  springCardCascade,
  windowOpacity,
} from '../../utils/anim';
import type { IndividualReelMeta } from '../../data/individuales';
import {
  AnatomicalCochlea,
  CardBorderFlash,
  SpecularSweep,
  StudioCursor,
  VerticalClipTitle,
} from '../OtoMarks';

export interface IndividualSceneProps {
  t: number;
  reel: IndividualReelMeta;
}

/* ============================================================================
   REEL 33: SUSESO 2026 — PROYECTOS ESPECIALES N°7 Y N°8 (26s)
   Acts:
     Act 1 (0.0 .. 6.5s)   · La señal: 2 de 8 proyectos especiales (N°7 y N°8)
     Act 2 (6.3 .. 13.0s)  · Letra chica Numeral 4.3: 15% ($249,6M), +60% (>260), corte 4,0
     Act 3 (12.8 .. 20.1s) · Giro N°7: Riesgo más allá del ruido + Obj. g) enf. profesional
     Act 4 (19.9 .. 26.0s) · De la norma al terreno en oto.consultoria-sso.cl
   ============================================================================ */
export const Scene33Suseso2026: React.FC<{ t: number }> = ({ t }) => {
  const hMask = springAt(t, 0.05);
  const actIdx = t < 6.3 ? 0 : t < 12.8 ? 1 : t < 19.9 ? 2 : 3;

  // Smooth Act windows with crisp flash pulses between transitions
  const act1Op = windowOpacity(t, 0.05, 0.35, 6.22, 6.5);
  const act2Op = windowOpacity(t, 6.32, 6.62, 12.75, 13.02);
  const act3Op = windowOpacity(t, 12.84, 13.14, 19.85, 20.12);
  const act4Op = windowOpacity(t, 19.92, 20.22, 27.0, 27.5);

  const flash1 = flashPulse(t, 6.38, 0.22);
  const flash2 = flashPulse(t, 12.9, 0.22);
  const flash3 = flashPulse(t, 19.98, 0.22);

  // Subtle camera push per act to keep holds alive
  const cam1 = cameraPush(t, 0.2, 6.4, 1.0, 1.022);
  const cam2 = cameraPush(t, 6.4, 12.9, 1.0, 1.022);
  const cam3 = cameraPush(t, 12.9, 20.0, 1.0, 1.024);
  const cam4 = cameraPush(t, 20.0, 26.0, 1.0, 1.024);

  // ---------------- ACT 1: 8 Proyectos Especiales (2 audición + silicosis) ----------------
  const a1Matrix = springCardCascade(t, 0.18, 2.35);
  const a1Card7 = springCardCascade(t, 1.35);
  const a1Card8 = springCardCascade(t, 2.55);
  const a1Signal = springCardCascade(t, 3.85);

  const specialSlots = [
    { num: '01', label: 'Otros', kind: 'muted' as const },
    { num: '02', label: 'Otros', kind: 'muted' as const },
    { num: '03', label: 'Otros', kind: 'muted' as const },
    { num: '04', label: 'Otros', kind: 'muted' as const },
    { num: '05', label: 'Silicosis x2', kind: 'silicosis' as const },
    { num: '06', label: 'Otros', kind: 'muted' as const },
    { num: '07', label: 'Ototóxicos', kind: 'hearing' as const },
    { num: '08', label: 'Solventes', kind: 'hearing' as const },
  ];

  // ---------------- ACT 2: Numeral 4.3, Topes, +60%, Corte 4.0, Fechas ----------------
  const a2Fund = springCardCascade(t, 6.42);
  const a2Eval = springCardCascade(t, 8.2);
  const a2Dates = springCardCascade(t, 10.1);
  const bar15P = expoOut(seg(t, 6.9, 8.1));
  const counter260 = Math.round(lerp(163, 262, power3InOut(seg(t, 8.5, 9.8))));
  const timelineLineP = expoOut(seg(t, 10.4, 11.7));

  // ---------------- ACT 3: Proyecto N°7 Quotes + Objetivo g) + Sinergia ----------------
  const a3Quote = springCardCascade(t, 12.95);
  const a3ObjG = springCardCascade(t, 15.1, 16.4);
  const a3Synergy = springCardCascade(t, 16.9);
  const cursorGlide = power3InOut(seg(t, 15.65, 16.36));
  const cursorX = lerp(890, 620, cursorGlide);
  const cursorY = lerp(1170, 1020, cursorGlide);
  const cursorPressed = t >= 16.38 && t <= 16.6;
  const cursorOp = act3Op * clamp01(springAt(t, 15.5)) * (1 - seg(t, 17.5, 17.9));
  const cochleaAlert = clamp01(0.35 + seg(t, 17.0, 19.2) * 0.65);

  // ---------------- ACT 4: Ototox Bridge + Inventory Grid ----------------
  const a4Hero = springCardCascade(t, 20.02);
  const a4Grid1 = springCardCascade(t, 21.05);
  const a4Grid2 = springCardCascade(t, 21.18);
  const a4Grid3 = springCardCascade(t, 21.31);
  const a4Grid4 = springCardCascade(t, 21.44);
  const a4Foot = springCardCascade(t, 22.4);
  const sweep4P = seg(t, 20.9, 22.0);

  const stepTabs = [
    { label: '01 · SEÑAL 2/8', x: 64 },
    { label: '02 · FONDO 15%', x: 304 },
    { label: '03 · GIRO N°7', x: 544 },
    { label: '04 · OTOTOX', x: 784 },
  ];

  return (
    <g>
      <defs>
        <clipPath id="r33-hmask">
          <rect x="56" y="210" width="968" height="170" />
        </clipPath>
      </defs>

      {/* Persistent Editorial Header */}
      <g clipPath="url(#r33-hmask)">
        <g transform={`translate(0, ${lerp(75, 0, hMask).toFixed(2)})`}>
          <text
            x="64"
            y="246"
            fontFamily="JetBrains Mono, monospace"
            fontSize="21"
            fontWeight="700"
            fill="#16A34A"
          >
            SUSESO 2026 · RES. EX. N° O-01-S-03124-2026 (24 JUL)
          </text>
          <text
            x="64"
            y="306"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="48"
            fontWeight="800"
            fill="#0A1F44"
            letterSpacing="-0.025em"
          >
            El Regulador Mira Más
          </text>
          <text
            x="64"
            y="362"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="48"
            fontWeight="800"
            fill="#16A34A"
            letterSpacing="-0.025em"
          >
            Allá del Decibel
          </text>
        </g>
      </g>

      {/* Persistent 4-Act Stepper Strip */}
      <g>
        {stepTabs.map((tab, idx) => {
          const isActive = actIdx === idx;
          const isPast = idx < actIdx;
          return (
            <g key={tab.label} transform={`translate(${tab.x}, 382)`}>
              <rect
                x="0"
                y="0"
                width="232"
                height="40"
                rx="8"
                fill={isActive ? '#0A1F44' : isPast ? '#ECFDF5' : '#FFFFFF'}
                stroke={isActive ? '#0A1F44' : isPast ? '#16A34A' : '#E5E7EB'}
                strokeWidth="2"
              />
              <text
                x="116"
                y="26"
                textAnchor="middle"
                fontFamily="JetBrains Mono, monospace"
                fontSize="17"
                fontWeight="700"
                fill={isActive ? '#FFFFFF' : isPast ? '#15803D' : '#6B7280'}
              >
                {tab.label}
              </text>
            </g>
          );
        })}
      </g>

      {/* ====================================================================
          ACT 1: 8 PROYECTOS ESPECIALES -> 2 DEDICADOS A AUDICIÓN (N°7 Y N°8)
         ==================================================================== */}
      {act1Op > 0.01 && (
        <g
          opacity={act1Op}
          transform={`translate(540, 1020) scale(${cam1.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Matrix Card */}
          <g
            opacity={a1Matrix.opacity}
            transform={`translate(540, 588) scale(${a1Matrix.scale.toFixed(4)}) translate(-540, -588) translate(0, ${a1Matrix.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="288"
              rx="16"
              fill="#FFFFFF"
              stroke="#E5E7EB"
              strokeWidth="2"
            />
            <VerticalClipTitle
              id="r33-a1-t"
              x={92}
              y={464}
              width={896}
              height={42}
              progress={a1Matrix.titleClipP}
              offsetY={a1Matrix.titleOffsetY}
            >
              <text
                x="96"
                y="494"
                fontFamily="JetBrains Mono, monospace"
                fontSize="21"
                fontWeight="700"
                fill="#0A1F44"
              >
                8 PROYECTOS ESPECIALES DEFINIDOS POR SUSESO
              </text>
            </VerticalClipTitle>

            {specialSlots.map((slot, idx) => {
              const col = idx % 4;
              const row = Math.floor(idx / 4);
              const sx = 96 + col * 226;
              const sy = 516 + row * 96;
              const slotP = expoOut(seg(t, 0.35 + idx * 0.14, 0.85 + idx * 0.14));
              const isHearing = slot.kind === 'hearing';
              const isSil = slot.kind === 'silicosis';
              const fill = isHearing ? '#0A1F44' : isSil ? '#FEF3C7' : '#F3F4F6';
              const stroke = isHearing ? '#16A34A' : isSil ? '#D97706' : '#E5E7EB';
              const numFill = isHearing ? '#86EFAC' : isSil ? '#B45309' : '#6B7280';
              const lblFill = isHearing ? '#FFFFFF' : isSil ? '#92400E' : '#4B5563';

              return (
                <g
                  key={slot.num}
                  opacity={slotP}
                  transform={`translate(${sx}, ${sy + lerp(14, 0, slotP)})`}
                >
                  <rect
                    x="0"
                    y="0"
                    width="210"
                    height="82"
                    rx="12"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isHearing ? '3' : '2'}
                  />
                  <text
                    x="16"
                    y="32"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="20"
                    fontWeight="800"
                    fill={numFill}
                  >
                    N°{slot.num}
                  </text>
                  <text
                    x="16"
                    y="62"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="22"
                    fontWeight="700"
                    fill={lblFill}
                  >
                    {slot.label}
                  </text>
                </g>
              );
            })}
            <CardBorderFlash
              x={64}
              y={444}
              width={952}
              height={288}
              rx={16}
              flash={a1Matrix.borderFlash}
              color="#16A34A"
            />
          </g>

          {/* Card N° 7 */}
          <g
            opacity={a1Card7.opacity}
            transform={`translate(540, 890) scale(${a1Card7.scale.toFixed(4)}) translate(-540, -890) translate(0, ${a1Card7.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="756"
              width="952"
              height="268"
              rx="16"
              fill="#FFFFFF"
              stroke="#16A34A"
              strokeWidth="3"
            />
            <rect x="64" y="756" width="14" height="268" rx="6" fill="#16A34A" />
            <text
              x="104"
              y="804"
              fontFamily="JetBrains Mono, monospace"
              fontSize="22"
              fontWeight="800"
              fill="#15803D"
            >
              PROYECTO ESPECIAL N° 7 · TOPE $32.000.000
            </text>
            <VerticalClipTitle
              id="r33-c7-t"
              x={100}
              y={820}
              width={880}
              height={52}
              progress={a1Card7.titleClipP}
              offsetY={a1Card7.titleOffsetY}
            >
              <text
                x="104"
                y="860"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="36"
                fontWeight="800"
                fill="#0A1F44"
              >
                Ototóxicos y Modelo de Vigilancia
              </text>
            </VerticalClipTitle>
            <g opacity={clamp01(a1Card7.inner1P)}>
              <text
                x="104"
                y="918"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="25"
                fontWeight="500"
                fill="#374151"
              >
                Caracterización de exposición ocupacional a agentes
              </text>
              <text
                x="104"
                y="954"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="25"
                fontWeight="500"
                fill="#374151"
              >
                ototóxicos en Chile y prevención de hipoacusia laboral.
              </text>
              <text
                x="104"
                y="998"
                fontFamily="JetBrains Mono, monospace"
                fontSize="19"
                fontWeight="700"
                fill="#16A34A"
              >
                EJE 1 AUDICIÓN · VIGILANCIA NACIONAL
              </text>
            </g>
          </g>

          {/* Card N° 8 */}
          <g
            opacity={a1Card8.opacity}
            transform={`translate(540, 1182) scale(${a1Card8.scale.toFixed(4)}) translate(-540, -1182) translate(0, ${a1Card8.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="1048"
              width="952"
              height="268"
              rx="16"
              fill="#FFFFFF"
              stroke="#D97706"
              strokeWidth="3"
            />
            <rect x="64" y="1048" width="14" height="268" rx="6" fill="#D97706" />
            <text
              x="104"
              y="1096"
              fontFamily="JetBrains Mono, monospace"
              fontSize="22"
              fontWeight="800"
              fill="#B45309"
            >
              PROYECTO ESPECIAL N° 8 · TOPE $40.000.000
            </text>
            <VerticalClipTitle
              id="r33-c8-t"
              x={100}
              y={1112}
              width={880}
              height={52}
              progress={a1Card8.titleClipP}
              offsetY={a1Card8.titleOffsetY}
            >
              <text
                x="104"
                y="1152"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="36"
                fontWeight="800"
                fill="#0A1F44"
              >
                Susceptibilidad: Solventes y Plaguicidas
              </text>
            </VerticalClipTitle>
            <g opacity={clamp01(a1Card8.inner1P)}>
              <text
                x="104"
                y="1210"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="25"
                fontWeight="500"
                fill="#374151"
              >
                Susceptibilidad biológica frente a solventes y plaguicidas
              </text>
              <text
                x="104"
                y="1246"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="25"
                fontWeight="500"
                fill="#374151"
              >
                con criterios diferenciados de vigilancia médica.
              </text>
              <text
                x="104"
                y="1290"
                fontFamily="JetBrains Mono, monospace"
                fontSize="19"
                fontWeight="700"
                fill="#B45309"
              >
                EJE 2 AUDICIÓN · VULNERABILIDAD BIOLÓGICA
              </text>
            </g>
          </g>

          {/* Bottom Signal Banner */}
          <g
            opacity={a1Signal.opacity}
            transform={`translate(540, 1468) scale(${a1Signal.scale.toFixed(4)}) translate(-540, -1468) translate(0, ${a1Signal.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1346" width="952" height="244" rx="18" fill="#0A1F44" />
            <text
              x="104"
              y="1406"
              fontFamily="JetBrains Mono, monospace"
              fontSize="22"
              fontWeight="700"
              fill="#86EFAC"
            >
              DOBLE ASIGNACIÓN EN CONVOCATORIA 2026
            </text>
            <text
              x="104"
              y="1468"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="36"
              fontWeight="800"
              fill="#FFFFFF"
            >
              Solo Silicosis y Audición tienen 2 especiales.
            </text>
            <text
              x="104"
              y="1520"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="25"
              fontWeight="500"
              fill="#CBD5E1"
            >
              En higiene ocupacional, esa prioridad presupuestaria es una señal clara.
            </text>
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 2: LA LETRA CHICA Y LOS NÚMEROS (NUMERAL 4.3, +60%, CORTE, FECHAS)
         ==================================================================== */}
      {act2Op > 0.01 && (
        <g
          opacity={act2Op}
          transform={`translate(540, 1020) scale(${cam2.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Card 1: Fondo 15% Numeral 4.3 */}
          <g
            opacity={a2Fund.opacity}
            transform={`translate(540, 635) scale(${a2Fund.scale.toFixed(4)}) translate(-540, -635) translate(0, ${a2Fund.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="382"
              rx="16"
              fill="#FFFFFF"
              stroke="#0A1F44"
              strokeWidth="2.5"
            />
            <VerticalClipTitle
              id="r33-a2-c1"
              x={96}
              y={468}
              width={888}
              height={42}
              progress={a2Fund.titleClipP}
              offsetY={a2Fund.titleOffsetY}
            >
              <text
                x="104"
                y="498"
                fontFamily="JetBrains Mono, monospace"
                fontSize="21"
                fontWeight="700"
                fill="#0A1F44"
              >
                SELECCIÓN · NUMERAL 4.3 DE LAS BASES
              </text>
            </VerticalClipTitle>

            <text
              x="104"
              y="562"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="36"
              fontWeight="800"
              fill="#0A1F44"
            >
              Especiales se eligen PRIMERO (15% fondo)
            </text>

            <g opacity={clamp01(a2Fund.inner1P)}>
              <text
                x="104"
                y="624"
                fontFamily="JetBrains Mono, monospace"
                fontSize="54"
                fontWeight="800"
                fill="#16A34A"
              >
                $249,6M
              </text>
              <text
                x="390"
                y="624"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="28"
                fontWeight="700"
                fill="#4B5563"
              >
                de $1.664 millones del seguro
              </text>

              {/* Progress bar 15% tranche vs $422M caps */}
              <rect x="104" y="656" width="872" height="44" rx="10" fill="#F3F4F6" />
              <rect
                x="104"
                y="656"
                width={Math.max(12, 872 * 0.254 * bar15P)}
                height="44"
                rx="10"
                fill="#16A34A"
              />
              <line
                x1={104 + 872 * 0.254}
                y1="646"
                x2={104 + 872 * 0.254}
                y2="710"
                stroke="#0A1F44"
                strokeWidth="3"
              />
              <text
                x="118"
                y="685"
                fontFamily="JetBrains Mono, monospace"
                fontSize="19"
                fontWeight="800"
                fill="#FFFFFF"
              >
                15% PRIORIDAD
              </text>
              <text
                x="346"
                y="685"
                fontFamily="JetBrains Mono, monospace"
                fontSize="19"
                fontWeight="700"
                fill="#6B7280"
              >
                Topes 8 especiales = $422M (sobre tranque 15%)
              </text>

              <text
                x="104"
                y="756"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="24"
                fontWeight="600"
                fill="#374151"
              >
                Tope investigación general: 1.300 UTM ($93.143.700) · Especiales no
              </text>
              <text
                x="104"
                y="792"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="24"
                fontWeight="600"
                fill="#374151"
              >
                compiten en igualdad de condiciones contra el resto de postulaciones.
              </text>
            </g>
          </g>

          {/* Card 2: +60% Convocatoria & Corte 4.0 */}
          <g
            opacity={a2Eval.opacity}
            transform={`translate(540, 1044) scale(${a2Eval.scale.toFixed(4)}) translate(-540, -1044) translate(0, ${a2Eval.translateY.toFixed(2)})`}
          >
            {/* Left Card: +60% Interes */}
            <rect
              x="64"
              y="856"
              width="462"
              height="376"
              rx="16"
              fill="#FFFFFF"
              stroke="#16A34A"
              strokeWidth="2.5"
            />
            <text
              x="96"
              y="906"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="700"
              fill="#15803D"
            >
              INTERÉS REAL EN CHILE
            </text>
            <text
              x="96"
              y="996"
              fontFamily="JetBrains Mono, monospace"
              fontSize="82"
              fontWeight="800"
              fill="#16A34A"
            >
              +60%
            </text>
            <text
              x="96"
              y="1054"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="30"
              fontWeight="800"
              fill="#0A1F44"
            >
              &gt; {counter260} proyectos en 2026
            </text>
            <text
              x="96"
              y="1096"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="24"
              fill="#4B5563"
            >
              Frente a 163 el año anterior.
            </text>
            {/* Mini comparison bars */}
            <rect x="96" y="1132" width="230" height="22" rx="6" fill="#CBD5E1" />
            <text
              x="338"
              y="1150"
              fontFamily="JetBrains Mono, monospace"
              fontSize="19"
              fontWeight="700"
              fill="#6B7280"
            >
              2025: 163
            </text>
            <rect
              x="96"
              y="1172"
              width={368 * clamp01((counter260 - 150) / 112)}
              height="26"
              rx="6"
              fill="#16A34A"
            />

            {/* Right Card: Corte 4.0 */}
            <rect
              x="554"
              y="856"
              width="462"
              height="376"
              rx="16"
              fill="#FFFFFF"
              stroke="#DC2626"
              strokeWidth="2.5"
            />
            <text
              x="586"
              y="906"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="700"
              fill="#DC2626"
            >
              EVALUACIÓN Y FILTRO
            </text>
            <text
              x="586"
              y="996"
              fontFamily="JetBrains Mono, monospace"
              fontSize="74"
              fontWeight="800"
              fill="#0A1F44"
            >
              4,0
            </text>
            <text
              x="738"
              y="988"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="26"
              fontWeight="700"
              fill="#4B5563"
            >
              Nota de corte
            </text>
            <text
              x="586"
              y="1056"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="25"
              fontWeight="700"
              fill="#DC2626"
            >
              &lt; 3,00 diseño metodológico
            </text>
            <text
              x="586"
              y="1092"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="24"
              fill="#374151"
            >
              = rechazo directo automático.
            </text>
            <rect x="586" y="1126" width="398" height="74" rx="10" fill="#FEF2F2" />
            <text
              x="606"
              y="1158"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="20"
              fontWeight="700"
              fill="#991B1B"
            >
              Prioritarios: +0,5 sobre media externa.
            </text>
            <text
              x="606"
              y="1186"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="20"
              fontWeight="600"
              fill="#991B1B"
            >
              Especiales no, pero entran primero.
            </text>
          </g>

          {/* Card 3: Fechas Clave */}
          <g
            opacity={a2Dates.opacity}
            transform={`translate(540, 1428) scale(${a2Dates.scale.toFixed(4)}) translate(-540, -1428) translate(0, ${a2Dates.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1262" width="952" height="332" rx="16" fill="#0A1F44" />
            <text
              x="104"
              y="1318"
              fontFamily="JetBrains Mono, monospace"
              fontSize="21"
              fontWeight="700"
              fill="#86EFAC"
            >
              CRONOGRAMA OFICIAL CONVOCATORIA 2026
            </text>

            {/* Connecting horizontal track */}
            <line x1="150" y1="1410" x2="930" y2="1410" stroke="#1E3A8A" strokeWidth="6" />
            <line
              x1="150"
              y1="1410"
              x2={150 + 780 * timelineLineP}
              y2="1410"
              stroke="#16A34A"
              strokeWidth="6"
            />

            {[
              { x: 150, date: '7 AGO', sub: 'Apertura', c: '#FFFFFF' },
              { x: 410, date: '31 AGO', sub: 'Cierre orig.', c: '#94A3B8' },
              { x: 670, date: '4 SEP', sub: 'Ampliado 12:00', c: '#86EFAC' },
              { x: 930, date: '30 OCT', sub: 'Resultados', c: '#FBBF24' },
            ].map((node, i) => {
              const np = expoOut(seg(t, 10.35 + i * 0.25, 10.8 + i * 0.25));
              return (
                <g key={node.date} opacity={np}>
                  <circle
                    cx={node.x}
                    cy="1410"
                    r="18"
                    fill={node.c}
                    stroke="#0A1F44"
                    strokeWidth="5"
                  />
                  <text
                    x={node.x}
                    y="1474"
                    textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="28"
                    fontWeight="800"
                    fill={node.c}
                  >
                    {node.date}
                  </text>
                  <text
                    x={node.x}
                    y="1512"
                    textAnchor="middle"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="21"
                    fontWeight="600"
                    fill="#CBD5E1"
                  >
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 3: CAMBIO DE MARCO EN PROYECTO N°7 & OBJETIVO g)
         ==================================================================== */}
      {act3Op > 0.01 && (
        <g
          opacity={act3Op}
          transform={`translate(540, 1020) scale(${cam3.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Verbatim Quote Card */}
          <g
            opacity={a3Quote.opacity}
            transform={`translate(540, 628) scale(${a3Quote.scale.toFixed(4)}) translate(-540, -628) translate(0, ${a3Quote.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="368"
              rx="16"
              fill="#FFFFFF"
              stroke="#16A34A"
              strokeWidth="3"
            />
            <rect x="64" y="444" width="16" height="368" rx="6" fill="#16A34A" />
            <VerticalClipTitle
              id="r33-a3-q"
              x={108}
              y={472}
              width={868}
              height={42}
              progress={a3Quote.titleClipP}
              offsetY={a3Quote.titleOffsetY}
            >
              <text
                x="112"
                y="502"
                fontFamily="JetBrains Mono, monospace"
                fontSize="21"
                fontWeight="800"
                fill="#15803D"
              >
                JUSTIFICACIÓN TEXTO OFICIAL · PROYECTO N° 7
              </text>
            </VerticalClipTitle>

            <g opacity={clamp01(a3Quote.inner1P)}>
              <text
                x="112"
                y="570"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="33"
                fontWeight="700"
                fill="#0A1F44"
              >
                «Si bien el PREXOR ha sido un avance
              </text>
              <text
                x="112"
                y="620"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="33"
                fontWeight="700"
                fill="#0A1F44"
              >
                significativo, la evidencia sugiere que los
              </text>
              <text
                x="112"
                y="670"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="34"
                fontWeight="800"
                fill="#16A34A"
              >
                riesgos para la salud auditiva serían más
              </text>
              <text
                x="112"
                y="720"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="34"
                fontWeight="800"
                fill="#16A34A"
              >
                amplios que la exposición a ruido.»
              </text>
              <text
                x="112"
                y="776"
                fontFamily="JetBrains Mono, monospace"
                fontSize="20"
                fontWeight="600"
                fill="#6B7280"
              >
                Cita textual · Lineamientos Estratégicos SUSESO 2026
              </text>
            </g>
          </g>

          {/* Navy Card: Objetivo Especifico g) */}
          <g
            opacity={a3ObjG.opacity}
            transform={`translate(540, 1002) scale(${a3ObjG.scale.toFixed(4)}) translate(-540, -1002) translate(0, ${a3ObjG.translateY.toFixed(2)})`}
          >
            <rect x="64" y="842" width="952" height="320" rx="18" fill="#0A1F44" />
            <VerticalClipTitle
              id="r33-a3-obj"
              x={102}
              y={868}
              width={880}
              height={42}
              progress={a3ObjG.titleClipP}
              offsetY={a3ObjG.titleOffsetY}
            >
              <text
                x="108"
                y="898"
                fontFamily="JetBrains Mono, monospace"
                fontSize="22"
                fontWeight="800"
                fill="#86EFAC"
              >
                OBJETIVO ESPECÍFICO g) · MANDATO DIRECTO
              </text>
            </VerticalClipTitle>
            <g opacity={clamp01(a3ObjG.inner1P)}>
              <text
                x="108"
                y="960"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="32"
                fontWeight="700"
                fill="#E2E8F0"
              >
                Elaborar recomendaciones técnicas para:
              </text>
              <text
                x="108"
                y="1020"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="36"
                fontWeight="800"
                fill="#FFFFFF"
              >
                «el reconocimiento de la hipoacusia por
              </text>
              <text
                x="108"
                y="1072"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="36"
                fontWeight="800"
                fill="#86EFAC"
              >
                exposición a ototóxicos como
              </text>
              <text
                x="108"
                y="1124"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="36"
                fontWeight="800"
                fill="#86EFAC"
              >
                enfermedad profesional»
              </text>
            </g>
            <CardBorderFlash
              x={64}
              y={842}
              width={952}
              height={320}
              rx={18}
              flash={a3ObjG.borderFlash}
              color="#86EFAC"
            />
          </g>

          {/* Synergy Equation + Cochlea Card */}
          <g
            opacity={a3Synergy.opacity}
            transform={`translate(540, 1392) scale(${a3Synergy.scale.toFixed(4)}) translate(-540, -1392) translate(0, ${a3Synergy.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="1192"
              width="952"
              height="400"
              rx="16"
              fill="#FEF2F2"
              stroke="#DC2626"
              strokeWidth="3"
            />
            <AnatomicalCochlea
              id="r33-cochlea"
              x={216}
              y={1392}
              scale={1.42}
              alertLevel={cochleaAlert}
              pulsePhase={t * 4.2}
            />
            <text
              x="384"
              y="1268"
              fontFamily="JetBrains Mono, monospace"
              fontSize="21"
              fontWeight="800"
              fill="#991B1B"
            >
              DEL DECIBEL AISLADO A LA SINERGIA
            </text>
            <text
              x="384"
              y="1334"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="34"
              fontWeight="800"
              fill="#0A1F44"
            >
              Ruido + Solventes, Metales
            </text>
            <text
              x="384"
              y="1380"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="34"
              fontWeight="800"
              fill="#0A1F44"
            >
              y Plaguicidas:
            </text>
            <text
              x="384"
              y="1444"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="44"
              fontWeight="800"
              fill="#DC2626"
            >
              NO SUMAN · INTERACTÚAN
            </text>
            <text
              x="384"
              y="1504"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="24"
              fontWeight="600"
              fill="#374151"
            >
              El propio regulador financia superar
            </text>
            <text
              x="384"
              y="1540"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="24"
              fontWeight="600"
              fill="#374151"
            >
              el subdiagnóstico en vigilancia auditiva.
            </text>
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 4: OTOTOX PLATFORM (oto.consultoria-sso.cl)
         ==================================================================== */}
      {act4Op > 0.01 && (
        <g
          opacity={act4Op}
          transform={`translate(540, 1020) scale(${cam4.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Main Platform Hero Card */}
          <g
            opacity={a4Hero.opacity}
            transform={`translate(540, 650) scale(${a4Hero.scale.toFixed(4)}) translate(-540, -650) translate(0, ${a4Hero.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="412"
              rx="18"
              fill="#0A1F44"
              stroke="#16A34A"
              strokeWidth="3"
            />
            <text
              x="108"
              y="506"
              fontFamily="JetBrains Mono, monospace"
              fontSize="22"
              fontWeight="700"
              fill="#86EFAC"
            >
              HERRAMIENTA TÉCNICA DE ACCESO LIBRE
            </text>
            <text
              x="108"
              y="594"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="60"
              fontWeight="800"
              fill="#FFFFFF"
              letterSpacing="-0.025em"
            >
              oto.consultoria-sso.cl
            </text>
            <line x1="108" y1="630" x2="972" y2="630" stroke="#1E3A8A" strokeWidth="2" />
            <text
              x="108"
              y="690"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="31"
              fontWeight="700"
              fill="#E2E8F0"
            >
              Calculadora %DRD bajo PREXOR v4 (Res. Ex. E5921/25)
            </text>
            <text
              x="108"
              y="738"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="29"
              fontWeight="700"
              fill="#86EFAC"
            >
              + Módulo integrado de Sinergia Ototóxica
            </text>
            <text
              x="108"
              y="804"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="600"
              fill="#94A3B8"
            >
              D.S. N° 594 (Fj / Fa) · Cálculo inmediato en terreno sin registro
            </text>
            <SpecularSweep
              id="r33-a4-sweep"
              x={64}
              y={444}
              width={952}
              height={412}
              rx={18}
              progress={sweep4P}
            />
          </g>

          {/* 2x2 Ototox Modules Grid */}
          {[
            {
              state: a4Grid1,
              x: 64,
              y: 892,
              num: '68',
              title: 'Agentes Ototóxicos',
              sub: 'Fichas CAS, TLV y notación OTO',
              color: '#D97706',
            },
            {
              state: a4Grid2,
              x: 554,
              y: 892,
              num: '7',
              title: 'Industrias de Riesgo',
              sub: 'Escenarios combinados reales',
              color: '#0A1F44',
            },
            {
              state: a4Grid3,
              x: 64,
              y: 1130,
              num: '70',
              title: 'Protectores EPA',
              sub: 'Criterio ISP / ACHS e ISO 4869-2',
              color: '#16A34A',
            },
            {
              state: a4Grid4,
              x: 554,
              y: 1130,
              num: '14',
              title: 'Refs. Normativas',
              sub: 'Base científica y legal verificada',
              color: '#0284C7',
            },
          ].map((item) => (
            <g
              key={item.title}
              opacity={item.state.opacity}
              transform={`translate(${item.x + 231}, ${item.y + 104}) scale(${item.state.scale.toFixed(4)}) translate(${-(item.x + 231)}, ${-(item.y + 104)}) translate(0, ${item.state.translateY.toFixed(2)})`}
            >
              <rect
                x={item.x}
                y={item.y}
                width="462"
                height="208"
                rx="16"
                fill="#FFFFFF"
                stroke={item.color}
                strokeWidth="2.5"
              />
              <text
                x={item.x + 32}
                y={item.y + 88}
                fontFamily="JetBrains Mono, monospace"
                fontSize="64"
                fontWeight="800"
                fill={item.color}
              >
                {item.num}
              </text>
              <text
                x={item.x + 32}
                y={item.y + 136}
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="29"
                fontWeight="800"
                fill="#0A1F44"
              >
                {item.title}
              </text>
              <text
                x={item.x + 32}
                y={item.y + 174}
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontSize="21"
                fontWeight="500"
                fill="#4B5563"
              >
                {item.sub}
              </text>
            </g>
          ))}

          {/* Bottom Question / Official PDF Link */}
          <g
            opacity={a4Foot.opacity}
            transform={`translate(540, 1482) scale(${a4Foot.scale.toFixed(4)}) translate(-540, -1482) translate(0, ${a4Foot.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="1374"
              width="952"
              height="216"
              rx="16"
              fill="#ECFDF5"
              stroke="#16A34A"
              strokeWidth="2.5"
            />
            <text
              x="104"
              y="1428"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="700"
              fill="#15803D"
            >
              PDF OFICIAL · SUSESO.GOB.CL (ARTICLES-785318)
            </text>
            <text
              x="104"
              y="1484"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="29"
              fontWeight="800"
              fill="#0A1F44"
            >
              ¿Evaluaste ruido y solventes juntos en terreno?
            </text>
            <text
              x="104"
              y="1532"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="25"
              fontWeight="600"
              fill="#374151"
            >
              ¿Cómo lo estás registrando en tu programa de vigilancia?
            </text>
          </g>
        </g>
      )}

      {/* Simulated Studio Cursor */}
      <StudioCursor
        x={cursorX}
        y={cursorY}
        pressed={cursorPressed}
        rippleP={seg(t, 16.4, 17.0)}
        opacity={cursorOp}
      />

      {/* Crisp White Beat Transition Flashes */}
      {(flash1 > 0.005 || flash2 > 0.005 || flash3 > 0.005) && (
        <rect
          x="0"
          y="188"
          width="1080"
          height="1480"
          fill="#FFFFFF"
          opacity={Math.max(flash1, flash2, flash3)}
          pointerEvents="none"
        />
      )}
    </g>
  );
};

export const SceneIndividual: React.FC<IndividualSceneProps> = ({ t, reel }) => {
  switch (reel.motif) {
    case 'suseso-2026-ototoxicos':
    default:
      return <Scene33Suseso2026 t={t} />;
  }
};
