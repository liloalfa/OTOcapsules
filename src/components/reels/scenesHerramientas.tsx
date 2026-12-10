import React from 'react';
import {
  anticipatePop,
  backOut,
  cameraPush,
  clamp01,
  easeInOut,
  expoOut,
  lerp,
  power3InOut,
  power4Out,
  seg,
} from '../../utils/anim';
import { SpecularSweep, StudioCursor } from '../OtoMarks';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 10: 70 PROTECTORES CERTIFICADOS RFI / ACHS EN 1 CLIC (15s)
   Beats: b1 0.8s (Importar NPSeq) · b2 2.8s (70/61/22 KPI) · b3 5.0s (Top 3) · b4 7.8s (Curva ISO 4869-2)
   ============================================================================ */
export const Scene10SeleccionEPA70: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const importIn = expoOut(seg(t, 0.25, 0.85));

  // Cursor glides to click "Importar NPSeq" at 0.85..1.15s
  const cursorGlide = power3InOut(seg(t, 0.3, 0.85));
  const cursorX = lerp(520, 864, cursorGlide);
  const cursorY = lerp(630, 544, cursorGlide);
  const cursorPressed = t >= 0.85 && t <= 1.1;
  const rippleP = seg(t, 0.9, 1.5);
  const cursorOp = clamp01(seg(t, 0.2, 0.45)) * (1 - seg(t, 2.2, 2.55));
  const imported = t >= 0.95;

  // 4 KPI counters staggered at 2.6s
  const kpiVals = [70, 51, 61, 22];
  const kpiMeta = [
    { label: 'Modelos', x: 64, color: '#0A1F44', delay: 2.6 },
    { label: 'Octavas', x: 308, color: '#0284C7', delay: 2.72 },
    { label: 'RFI ISP', x: 552, color: '#16A34A', delay: 2.84 },
    { label: 'PATT ACHS', x: 796, color: '#D97706', delay: 2.96 },
  ];

  // Top 3 cascade
  const top1 = backOut(seg(t, 4.9, 5.5), 1.45);
  const top2 = backOut(seg(t, 5.25, 5.85), 1.35);
  const top3 = backOut(seg(t, 5.6, 6.2), 1.35);

  // ISO 4869-2 curve draw-on + probe
  const chartIn = expoOut(seg(t, 7.6, 8.3));
  const curveDraw = power3InOut(seg(t, 7.8, 9.8));
  const sweepP = seg(t, 9.2, 10.4);
  const camScale = cameraPush(t, 2.8, 15.0, 1.0, 1.03);

  const isoPts = [
    [108, 1580],
    [228, 1564],
    [348, 1540],
    [468, 1518],
    [588, 1502],
    [708, 1498],
    [828, 1508],
    [960, 1516],
  ];
  const f = curveDraw * (isoPts.length - 1);
  const i0 = Math.min(isoPts.length - 2, Math.floor(f));
  const probeX = lerp(isoPts[i0][0], isoPts[i0 + 1][0], f - i0);
  const probeY = lerp(isoPts[i0][1], isoPts[i0 + 1][1], f - i0);

  return (
    <g>
      <defs>
        <clipPath id="r10-hmask">
          <rect x="60" y="250" width="960" height="190" />
        </clipPath>
      </defs>

      <g clipPath="url(#r10-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#16A34A">
            SELECCIÓN EPA · RES. EX. N° 45 ISP & PATT ACHS
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            70 EPA Certificados
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#16A34A" letterSpacing="-0.025em">
            en un Solo Clic
          </text>
        </g>
      </g>

      <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        {/* Step 1: Import NPSeq Bar */}
        <g opacity={importIn} transform={`translate(0, ${lerp(24, 0, importIn)})`}>
          <rect x="64" y="454" width="952" height="164" rx="16" fill="#FFFFFF" stroke={imported ? '#16A34A' : '#E5E7EB'} strokeWidth="2.5" />
          <text x="104" y="504" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
            ENTRADA DESDE CALCULADORA DE DOSIS
          </text>
          <text x="104" y="572" fontFamily="JetBrains Mono, monospace" fontSize="42" fontWeight="800" fill="#0A1F44">
            NPSeq: 95.0 dB(A) · 98.5 dB(C)
          </text>
          <rect x="738" y="510" width="246" height="64" rx="12" fill={imported ? '#16A34A' : '#0A1F44'} />
          <text x="861" y="551" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill="#FFFFFF">
            {imported ? 'Importado ✓' : 'Importar NPSeq'}
          </text>
        </g>

        {/* Step 2: 4 KPI Filter Tiles */}
        <g>
          {kpiMeta.map((k, idx) => {
            const p = backOut(seg(t, k.delay, k.delay + 0.55), 1.45);
            const num = Math.round(lerp(0, kpiVals[idx], expoOut(seg(t, k.delay, k.delay + 0.9))));
            return (
              <g
                key={k.label}
                opacity={clamp01(p * 2)}
                transform={`translate(${k.x + 110}, 710) scale(${lerp(0.84, 1, p || 0)}) translate(${-(k.x + 110)}, -710)`}
              >
                <rect x={k.x} y="644" width="220" height="132" rx="14" fill="#FFFFFF" stroke={k.color} strokeWidth="2" />
                <text x={k.x + 24} y="688" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="20" fontWeight="700" fill="#6B7280">
                  {k.label}
                </text>
                <text x={k.x + 24} y="750" fontFamily="JetBrains Mono, monospace" fontSize="50" fontWeight="800" fill={k.color}>
                  {num}
                </text>
              </g>
            );
          })}
        </g>

        {/* Step 3: Top 3 Recommendations Cascade */}
        <g opacity={clamp01(top1 * 2)} transform={`translate(0, ${lerp(30, 0, top1 || 0)})`}>
          <rect x="64" y="802" width="952" height="178" rx="16" fill="#F0FDF4" stroke="#16A34A" strokeWidth="3" />
          <text x="104" y="852" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#16A34A">
            RANKING #1 · MEDIA (ÓPTIMO OPERATIVO)
          </text>
          <text x="104" y="902" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#0A1F44">
            3M Peltor LiteCom / Copa RFI ISP
          </text>
          <text x="104" y="948" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#166534">
            L&apos;A = 70.4 dB(A) · H/M/L 33/30/23 · RFI ISP EPP2004
          </text>
          <SpecularSweep id="r10-top1-sweep" x={64} y={802} width={952} height={178} rx={16} progress={sweepP} />
        </g>

        <g opacity={clamp01(top2 * 2)} transform={`translate(0, ${lerp(28, 0, top2 || 0)})`}>
          <rect x="64" y="1000" width="952" height="154" rx="14" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2" />
          <text x="104" y="1046" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#0A1F44">
            RANKING #2 · ALTA ATENUACIÓN
          </text>
          <text x="104" y="1092" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="700" fill="#111827">
            3M 1100 / 1110 Tapón Espuma
          </text>
          <text x="104" y="1132" fontFamily="JetBrains Mono, monospace" fontSize="21" fill="#4B5563">
            L&apos;A = 64.2 dB(A) · SNR 37 · Cert. ACHS 06-2025 V2
          </text>
        </g>

        <g opacity={clamp01(top3 * 2)} transform={`translate(0, ${lerp(28, 0, top3 || 0)})`}>
          <rect x="64" y="1174" width="952" height="154" rx="14" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
          <text x="104" y="1220" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
            RANKING #3 · BAJA ATENUACIÓN
          </text>
          <text x="104" y="1266" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="700" fill="#111827">
            Howard Leight / Steelpro Casco
          </text>
          <text x="104" y="1306" fontFamily="JetBrains Mono, monospace" fontSize="21" fill="#4B5563">
            L&apos;A = 75.8 dB(A) · Rango seguro 60–80 dB(A)
          </text>
        </g>

        {/* Step 4: ISO 4869-2 Curve Card */}
        <g opacity={chartIn} transform={`translate(0, ${lerp(24, 0, chartIn)})`}>
          <rect x="64" y="1356" width="952" height="258" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="2.5" />
          <text x="104" y="1408" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#86EFAC">
            10 MARCAS REALES · CURVA ISO 4869-2 + EXPORTACIÓN CSV
          </text>
          <text x="104" y="1450" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#CBD5E1">
            3M · Activex · Aviator · Greenway · Honeywell · Libus · Masprot · MSA · Steelpro
          </text>
          <path
            d="M 108 1580 L 228 1564 L 348 1540 L 468 1518 L 588 1502 L 708 1498 L 828 1508 L 960 1516"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="900"
            strokeDashoffset={900 * (1 - curveDraw)}
          />
          {curveDraw > 0.05 && (
            <g transform={`translate(${probeX}, ${probeY})`}>
              <circle cx="0" cy="0" r={16 + Math.sin(t * 10) * 3} fill="#4ADE80" opacity="0.28" />
              <circle cx="0" cy="0" r="8" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="3" />
            </g>
          )}
        </g>

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 11: QUÍMICA VERDE (MÉTRICA AGREE) · SUSTITUCIÓN REAL (15s)
   Beats: b1 0.4s (Sustituir en fuente) · b2 2.0s (Cyrene vs Tolueno) · b3 5.2s (DMI · Acuosos 0.88) · b4 8.6s (Jerarquía control)
   ============================================================================ */
export const Scene11QuimicaVerdeAGREE: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const hierBannerIn = expoOut(seg(t, 0.25, 0.85));

  const items = [
    {
      from: 'Tolueno / NMP / DMF',
      to: 'Cyrene (Dihidrolevoglucosenona)',
      origin: 'Celulosa renovable (biomasa)',
      agree: 0.82,
      delay: 1.9,
    },
    {
      from: 'Xileno / Etilbenceno / Estireno',
      to: 'DMI (Dimetil Isosorbida)',
      origin: 'Sorbitol bio-basado',
      agree: 0.78,
      delay: 5.0,
    },
    {
      from: 'n-Hexano / THF / Cloroformo',
      to: '2-MeTHF (2-Metiltetrahidrofurano)',
      origin: 'Furfural / residuos agrícolas',
      agree: 0.74,
      delay: 5.45,
    },
    {
      from: 'Tricloroetileno / Adhesivos hexano',
      to: 'Sistemas Acuosos / PU Disperso',
      origin: 'Base acuosa sin COV aromático',
      agree: 0.88,
      delay: 5.9,
    },
  ];

  const footerPop = anticipatePop(t, 8.4, 0.56);
  const sweepP = seg(t, 9.4, 10.6);
  const camScale = cameraPush(t, 2.0, 15.0, 1.0, 1.03);
  const ringC = 2 * Math.PI * 46;

  return (
    <g>
      <defs>
        <clipPath id="r11-hmask">
          <rect x="60" y="250" width="960" height="190" />
        </clipPath>
      </defs>

      <g clipPath="url(#r11-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#16A34A">
            ATLAS NORMATIVO · MÉTRICAS AGREE / AGREEPREP
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            Química Verde:
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#16A34A" letterSpacing="-0.025em">
            Sustitución Real
          </text>
        </g>
      </g>

      <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        {/* Top Priority Strip visible from frame 1 */}
        <g opacity={hierBannerIn}>
          <rect x="64" y="446" width="952" height="68" rx="12" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
          <text x="96" y="488" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#166534">
            PRIORIDAD 1 → SUSTITUIR SOLVENTES OTOTÓXICOS ANTES DEL EPP
          </text>
        </g>

        {/* 4 Substitution Cards with Radial Circular AGREE Gauge + Animated Bar */}
        {items.map((item, idx) => {
          const cardP = backOut(seg(t, item.delay, item.delay + 0.72), 1.35);
          const barP = easeInOut(seg(t, item.delay + 0.35, item.delay + 1.45));
          const y = 534 + idx * 218;
          const scoreNow = item.agree * barP;

          return (
            <g
              key={item.to}
              opacity={clamp01(cardP * 2)}
              transform={`translate(${lerp(-24, 0, cardP || 0)}, ${lerp(24, 0, cardP || 0)})`}
            >
              <rect
                x="64"
                y={y}
                width="952"
                height="198"
                rx="16"
                fill="#FFFFFF"
                stroke={idx === 0 || idx === 3 ? '#16A34A' : '#E5E7EB'}
                strokeWidth={idx === 0 || idx === 3 ? '2.5' : '2'}
              />

              <text x="98" y={y + 44} fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#DC2626">
                ✕ {item.from}
              </text>
              <text x="98" y={y + 90} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#0A1F44">
                → {item.to}
              </text>
              <text x="98" y={y + 128} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#4B5563">
                Origen: {item.origin}
              </text>

              {/* Progress Bar */}
              <rect x="98" y={y + 152} width="670" height="18" rx="9" fill="#F3F4F6" />
              <rect x="98" y={y + 152} width={670 * scoreNow} height="18" rx="9" fill="#16A34A" />

              {/* Circular AGREE Radial Gauge on Right */}
              <g transform={`translate(918, ${y + 98})`}>
                <circle cx="0" cy="0" r="46" fill="#F0FDF4" stroke="#DCFCE7" strokeWidth="10" />
                <circle
                  cx="0"
                  cy="0"
                  r="46"
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${ringC * scoreNow} ${ringC}`}
                  transform="rotate(-90)"
                />
                <text x="0" y="9" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#0A1F44">
                  {scoreNow.toFixed(2)}
                </text>
                <text x="0" y="68" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="15" fontWeight="800" fill="#16A34A">
                  AGREE
                </text>
              </g>
            </g>
          );
        })}

        {/* Bottom Hierarchy Callout */}
        <g
          opacity={clamp01(footerPop * 2)}
          transform={`translate(540, 1516) scale(${lerp(0.92, 1, footerPop || 0)}) translate(-540, -1516)`}
        >
          <rect x="64" y="1420" width="952" height="194" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="3" />
          <text x="104" y="1484" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#86EFAC">
            JERARQUÍA DE CONTROL · ATLAS NORMATIVO
          </text>
          <text x="104" y="1538" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#FFFFFF">
            Eliminar y Sustituir antes de depender del EPP
          </text>
          <text x="104" y="1584" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#CBD5E1">
            Cada ficha de sustancia en Ototox incluye su alternativa verde.
          </text>
          <SpecularSweep id="r11-sweep" x={64} y={1420} width={952} height={194} rx={18} progress={sweepP} />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 12: 7 RUBROS CHILENOS CON ALTO RIESGO SINÉRGICO (16s)
   Beats: b1 0.6s (Minería/Plásticos/Pintura) · b2 3.4s (Metalmecánica/Imprentas) · b3 5.8s (Agro/Calzado) · b4 8.2s (Simular 1 clic)
   ============================================================================ */
export const Scene12RubrosChilenos: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const rubros = [
    { name: 'Minería y Fundiciones', db: '88 – 102 dB(A)', chem: 'CO · Plomo · Altura Fa', pct: 0.96, color: '#DC2626', delay: 0.55 },
    { name: 'Plásticos y Resinas', db: '85 – 96 dB(A)', chem: 'Estireno · Tolueno', pct: 0.86, color: '#DC2626', delay: 0.78 },
    { name: 'Pintura y Recubrimientos', db: '85 – 94 dB(A)', chem: 'Tolueno · Xileno · Piel', pct: 0.82, color: '#EA580C', delay: 1.01 },
    { name: 'Metalmecánica y Maestranzas', db: '83 – 94 dB(A)', chem: 'Manganeso · Solventes', pct: 0.8, color: '#EA580C', delay: 3.35 },
    { name: 'Imprentas y Artes Gráficas', db: '84 – 93 dB(A)', chem: 'Tolueno · Etilbenceno', pct: 0.77, color: '#D97706', delay: 3.58 },
    { name: 'Agricultura y Agroindustria', db: '84 – 92 dB(A)', chem: 'Organofosforados', pct: 0.74, color: '#D97706', delay: 5.75 },
    { name: 'Calzado y Marroquinería', db: '82 – 90 dB(A)', chem: 'n-Hexano · Tolueno', pct: 0.7, color: '#D97706', delay: 5.98 },
  ];

  const simPop = backOut(seg(t, 8.05, 8.75), 1.45);
  const cursorGlide = power3InOut(seg(t, 8.45, 9.15));
  const cursorX = lerp(420, 868, cursorGlide);
  const cursorY = lerp(1310, 1524, cursorGlide);
  const cursorPressed = t >= 9.15 && t <= 9.4;
  const rippleP = seg(t, 9.2, 9.85);
  const cursorOp = clamp01(seg(t, 8.25, 8.55)) * (1 - seg(t, 12.2, 12.6));
  const simClicked = t >= 9.25;
  const sweepP = seg(t, 9.4, 10.6);
  const camScale = cameraPush(t, 3.4, 16.0, 1.0, 1.028);

  return (
    <g>
      <defs>
        <clipPath id="r12-hmask">
          <rect x="60" y="250" width="960" height="190" />
        </clipPath>
      </defs>

      <g clipPath="url(#r12-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#0A1F44">
            MÓDULO RUBROS E INDUSTRIAS · ESCENARIOS PRECARGADOS
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            7 Rubros Chilenos de
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#16A34A" letterSpacing="-0.025em">
            Alto Riesgo Sinérgico
          </text>
        </g>
      </g>

      <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
        {/* 7 Industry Cards arriving in 3 wave groups */}
        {rubros.map((r, i) => {
          const p = backOut(seg(t, r.delay, r.delay + 0.62), 1.3);
          const barGrow = expoOut(seg(t, r.delay + 0.25, r.delay + 1.0));
          const y = 450 + i * 138;
          const isHighlighted = i === 0 && simClicked;

          return (
            <g
              key={r.name}
              opacity={clamp01(p * 2)}
              transform={`translate(${lerp(-28, 0, p || 0)}, 0)`}
            >
              <rect
                x="64"
                y={y}
                width="952"
                height="120"
                rx="14"
                fill={isHighlighted ? '#FEF2F2' : '#FFFFFF'}
                stroke={isHighlighted ? '#DC2626' : '#E5E7EB'}
                strokeWidth={isHighlighted ? '2.5' : '2'}
              />

              <text x="96" y={y + 46} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="800" fill="#111827">
                {r.name}
              </text>
              <text x="96" y={y + 84} fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="600" fill="#6B7280">
                Agentes: {r.chem}
              </text>

              {/* Live dB meter bar under right label */}
              <text x="984" y={y + 48} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill={r.color}>
                {r.db}
              </text>
              <rect x="734" y={y + 68} width="250" height="12" rx="6" fill="#F3F4F6" />
              <rect
                x="734"
                y={y + 68}
                width={250 * r.pct * barGrow}
                height="12"
                rx="6"
                fill={r.color}
              />
            </g>
          );
        })}

        {/* Bottom Interactive CTA Card */}
        <g
          opacity={clamp01(simPop * 2)}
          transform={`translate(540, 1524) scale(${lerp(0.9, 1, simPop || 0)}) translate(-540, -1524)`}
        >
          <rect x="64" y="1432" width="952" height="184" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="3" />
          <text x="104" y="1496" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#FFFFFF">
            Carga tu rubro en 1 clic
          </text>
          <text x="104" y="1548" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#CBD5E1">
            Procesos críticos, controles de ingeniería y Química Verde.
          </text>

          {/* Interactive Simular Button Pill */}
          <rect
            x="732"
            y="1484"
            width="248"
            height="78"
            rx="14"
            fill={simClicked ? '#16A34A' : '#22C55E'}
          />
          <text x="856" y="1532" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="800" fill="#FFFFFF">
            {simClicked ? 'Simulando ✓' : 'Simular →'}
          </text>

          <SpecularSweep id="r12-sweep" x={64} y={1432} width={952} height={184} rx={18} progress={sweepP} />
        </g>

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>
    </g>
  );
};
