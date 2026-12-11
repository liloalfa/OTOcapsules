import React from 'react';
import {
  cameraPush,
  clamp01,
  expoOut,
  expressiveInOut,
  flashPulse,
  lerp,
  power3In,
  power3InOut,
  seg,
  springAt,
  springCardCascade,
} from '../../utils/anim';
import { CardBorderFlash, SpecularSweep, StudioCursor, VerticalClipTitle } from '../OtoMarks';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 10: 70 PROTECTORES CERTIFICADOS RFI / ACHS EN 1 CLIC (18s)
   Beats: b1 0.6s (GES alterados) · b2 8.7s (Inicio Importar NPSeq) · b3 11.4s (70 modelos + Top 3) · b4 14.8s (Curva ISO)
   ============================================================================ */
export const Scene10SeleccionEPA70: React.FC<SceneProps> = ({ t }) => {
  const hMask = springAt(t, 0.04);

  // ACT 1 (0..8.65s -> hasta ~18s con locución): GES alterados + respaldo unificado (sin buscar EPA por separado)
  const gesCard = springCardCascade(t, 0.14);
  const unifyCard = springCardCascade(t, 2.55);
  const act1Exit = power3In(seg(t, 8.25, 8.65));
  const act1Opacity = clamp01(1 - act1Exit);
  const act1Scale = 1 - act1Exit * 0.06;

  const gesRows = [
    {
      code: 'GES-01 · Chancado',
      sub: 'NPSeq 95.0 dB(A) · 98.5 dB(C)',
      badge: '168% DRD',
      pct: 0.94,
      color: '#DC2626',
      bg: '#FEF2F2',
      delay: 0.45,
    },
    {
      code: 'GES-02 · Calderería',
      sub: 'NPSeq 91.2 dB(A) · 94.8 dB(C)',
      badge: '134% DRD',
      pct: 0.78,
      color: '#DC2626',
      bg: '#FEF2F2',
      delay: 0.9,
    },
    {
      code: 'GES-03 · Pintura',
      sub: '87.5 dB(A) + Tolueno dérmico',
      badge: 'NIVEL II',
      pct: 0.66,
      color: '#EA580C',
      bg: '#FFF7ED',
      delay: 1.35,
    },
  ];

  const legacyTabs = [
    { title: 'PDF Marca A', sub: 'Ficha suelta', x: 98 },
    { title: 'Web Catálogo', sub: 'Info dispersa', x: 402 },
    { title: 'Planilla HML', sub: 'Cálculo manual', x: 706 },
  ];
  const strikeP = expoOut(seg(t, 3.25, 4.2));
  const methodTiles = [
    { label: 'HML', sub: 'dB(A) − dB(C)', color: '#0A1F44', x: 114, delay: 4.55 },
    { label: 'Octavas', sub: '63 Hz – 8 kHz', color: '#0284C7', x: 330, delay: 4.595 },
    { label: 'SNR', sub: 'APV 84% ISP', color: '#16A34A', x: 546, delay: 4.64 },
    { label: 'Informe', sub: 'Respaldo CSV', color: '#D97706', x: 762, delay: 4.685 },
  ];
  const activeTileIdx =
    t >= 5.1 && t < 8.2 ? Math.min(3, Math.floor((t - 5.1) / 0.75)) : -1;

  // ACT 2 (8.70..18s -> comienza ~19s con locución): Importar NPSeq click -> 70 Modelos -> Top 3 -> Curva ISO
  const importCard = springCardCascade(t, 8.7, 9.7);

  // Cursor enters briskly at 9.05s, glides in 0.55s, and clicks "Importar NPSeq" at 9.70s
  const cursorGlide = power3InOut(seg(t, 9.1, 9.65));
  const cursorX = lerp(520, 864, cursorGlide);
  const cursorY = lerp(670, 544, cursorGlide);
  const cursorPressed = t >= 9.7 && t <= 9.92;
  const rippleP = seg(t, 9.73, 10.3);
  const cursorOp = clamp01(springAt(t, 9.05)) * (1 - seg(t, 10.65, 10.95));
  const imported = t >= 9.75;

  // 4 KPI counters staggered at 45ms intervals
  const kpiVals = [70, 51, 61, 22];
  const kpiMeta = [
    { label: 'Modelos', x: 64, color: '#0A1F44', delay: 10.25 },
    { label: 'Octavas', x: 308, color: '#0284C7', delay: 10.295 },
    { label: 'RFI ISP', x: 552, color: '#16A34A', delay: 10.34 },
    { label: 'PATT ACHS', x: 796, color: '#D97706', delay: 10.385 },
  ];

  // Top 3 cascade at 45ms intervals
  const top1Card = springCardCascade(t, 11.35);
  const top2Card = springCardCascade(t, 11.395);
  const top3Card = springCardCascade(t, 11.44);

  // ISO 4869-2 curve draw-on + probe
  const chartCard = springCardCascade(t, 14.7);
  const curveDraw = power3InOut(seg(t, 14.9, 16.9));
  const sweepP = seg(t, 15.8, 17.0);
  const flash = flashPulse(t, 8.65, 0.16);
  const camScale = cameraPush(t, 8.7, 18.0, 1.0, 1.028);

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

      {/* ACT 1: GES Alterados + Respaldo Unificado HML/Octavas para Informe Cuantitativo */}
      {act1Opacity > 0.01 && (
        <g
          opacity={act1Opacity}
          transform={`translate(540, 1030) scale(${act1Scale.toFixed(4)}) translate(-540, -1030)`}
        >
          {/* Card A: GES Alterados */}
          <g
            opacity={gesCard.opacity}
            transform={`translate(540, 702) scale(${gesCard.scale.toFixed(4)}) translate(-540, -702) translate(0, ${gesCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="454" width="952" height="496" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />
            <text x="100" y="502" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#DC2626">
              EVALUACIÓN DE DOSIS · PREXOR / D.S. 594
            </text>
            <VerticalClipTitle
              id="r10-ges-t"
              x={96}
              y={516}
              width={620}
              height={48}
              progress={gesCard.titleClipP}
              offsetY={gesCard.titleOffsetY}
            >
              <text x="100" y="554" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#0A1F44">
                GES Alterados Detectados
              </text>
            </VerticalClipTitle>
            <g opacity={clamp01(gesCard.inner1P)}>
              <rect x="720" y="514" width="260" height="44" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
              <text x="850" y="543" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="19" fontWeight="800" fill="#DC2626">
                3 GES &gt; 100% DRD
              </text>
            </g>

            {gesRows.map((row, idx) => {
              const ry = 588 + idx * 112;
              const rState = springCardCascade(t, row.delay);
              const barP = expoOut(seg(t, row.delay + 0.12, row.delay + 0.85));
              return (
                <g
                  key={row.code}
                  opacity={rState.opacity}
                  transform={`translate(540, ${ry + 48}) scale(${rState.scale.toFixed(4)}) translate(-540, ${-(ry + 48)})`}
                >
                  <rect x="98" y={ry} width="884" height="96" rx="12" fill={row.bg} stroke={row.color} strokeWidth="2" />
                  <text x="122" y={ry + 40} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fontWeight="800" fill="#0A1F44">
                    {row.code}
                  </text>
                  <text x="122" y={ry + 72} fontFamily="JetBrains Mono, monospace" fontSize="19" fontWeight="600" fill="#4B5563">
                    {row.sub}
                  </text>
                  <rect x="528" y={ry + 40} width="246" height="16" rx="8" fill="#E5E7EB" />
                  <rect x="528" y={ry + 40} width={246 * row.pct * barP} height="16" rx="8" fill={row.color} />
                  <line x1={528 + 246 * 0.54} y1={ry + 32} x2={528 + 246 * 0.54} y2={ry + 64} stroke="#0A1F44" strokeWidth="2.5" strokeDasharray="4 3" />
                  <rect x="794" y={ry + 24} width="166" height="48" rx="10" fill={row.color} />
                  <text x="877" y={ry + 55} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#FFFFFF">
                    {row.badge}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Card B: De búsqueda dispersa a respaldo unificado HML / SNR / Octavas */}
          {unifyCard.visible && (
            <g
              opacity={unifyCard.opacity}
              transform={`translate(540, 1291) scale(${unifyCard.scale.toFixed(4)}) translate(-540, -1291) translate(0, ${unifyCard.translateY.toFixed(2)})`}
            >
              <rect x="64" y="976" width="952" height="630" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />
              <text x="100" y="1024" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#0A1F44">
                SIN BUSCAR CADA EPA POR SEPARADO
              </text>
              <VerticalClipTitle
                id="r10-unify-t"
                x={96}
                y={1038}
                width={860}
                height={50}
                progress={unifyCard.titleClipP}
                offsetY={unifyCard.titleOffsetY}
              >
                <text x="100" y="1076" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#0A1F44">
                  Todo Gratis para tu Informe Cuantitativo
                </text>
              </VerticalClipTitle>

              {/* Fragmented Web Tabs getting crossed out & unified */}
              <g opacity={clamp01(unifyCard.inner1P)}>
                {legacyTabs.map((tab) => (
                  <g key={tab.title} opacity={lerp(1, 0.48, strikeP)}>
                    <rect
                      x={tab.x}
                      y="1108"
                      width="276"
                      height="92"
                      rx="12"
                      fill="#F9FAFB"
                      stroke="#CBD5E1"
                      strokeWidth="2"
                      strokeDasharray="8 6"
                    />
                    <text x={tab.x + 138} y="1148" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#374151">
                      {tab.title}
                    </text>
                    <text x={tab.x + 138} y="1180" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="18" fill="#6B7280">
                      {tab.sub}
                    </text>
                    <line
                      x1={tab.x + 22}
                      y1="1154"
                      x2={lerp(tab.x + 22, tab.x + 254, strikeP)}
                      y2="1154"
                      stroke="#DC2626"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </g>
                ))}

                {/* Convergence Arrows */}
                <g opacity={strikeP}>
                  <path d="M 236 1208 L 510 1266" stroke="#16A34A" strokeWidth="3.5" strokeDasharray="8 6" strokeDashoffset={-t * 42} />
                  <path d="M 540 1208 L 540 1266" stroke="#16A34A" strokeWidth="3.5" strokeDasharray="8 6" strokeDashoffset={-t * 42} />
                  <path d="M 844 1208 L 570 1266" stroke="#16A34A" strokeWidth="3.5" strokeDasharray="8 6" strokeDashoffset={-t * 42} />
                  <polygon points="540,1274 526,1254 554,1254" fill="#16A34A" />
                </g>
              </g>

              {/* Unified Report Backup Container */}
              <g opacity={clamp01(unifyCard.inner2P)}>
                <rect x="98" y="1276" width="884" height="302" rx="14" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2.5" />
                <text x="128" y="1324" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#16A34A">
                  RESPALDO TÉCNICO UNIFICADO · 100% GRATUITO
                </text>
                <text x="128" y="1368" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="700" fill="#0A1F44">
                  Elige HML, Octavas o SNR y llévate los datos a tu informe.
                </text>

                {methodTiles.map((m, mIdx) => {
                  const mState = springCardCascade(t, m.delay);
                  const isTileActive = activeTileIdx === mIdx;
                  const tileScale = mState.scale * (isTileActive ? 1.03 : 1);
                  return (
                    <g
                      key={m.label}
                      opacity={mState.opacity}
                      transform={`translate(${m.x + 102}, 1476) scale(${tileScale.toFixed(4)}) translate(${-(m.x + 102)}, -1476)`}
                    >
                      <rect
                        x={m.x}
                        y="1408"
                        width="204"
                        height="136"
                        rx="12"
                        fill={isTileActive ? '#ECFDF5' : '#FFFFFF'}
                        stroke={isTileActive ? '#16A34A' : m.color}
                        strokeWidth={isTileActive ? '3' : '2'}
                      />
                      <text x={m.x + 102} y="1464" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill={m.color}>
                        {m.label}
                      </text>
                      <text x={m.x + 102} y="1508" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="700" fill="#4B5563">
                        {m.sub}
                      </text>
                    </g>
                  );
                })}
              </g>
            </g>
          )}
        </g>
      )}

      {/* ACT 2: "Acá puedes elegir..." -> Importar NPSeq -> 70 Modelos -> Top 3 -> Curva ISO */}
      {importCard.visible && (
        <g transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}>
          {/* Step 1: Import NPSeq Bar (clicks to scale 0.96 + border flash) */}
          <g
            opacity={importCard.opacity}
            transform={`translate(540, 536) scale(${importCard.scale.toFixed(4)}) translate(-540, -536) translate(0, ${importCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="454" width="952" height="164" rx="16" fill="#FFFFFF" stroke={imported ? '#16A34A' : '#E5E7EB'} strokeWidth="2.5" />
            <VerticalClipTitle
              id="r10-imp-t"
              x={96}
              y={476}
              width={600}
              height={40}
              progress={importCard.titleClipP}
              offsetY={importCard.titleOffsetY}
            >
              <text x="104" y="504" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
                ENTRADA DESDE CALCULADORA DE DOSIS
              </text>
            </VerticalClipTitle>
            <g opacity={clamp01(importCard.inner1P)}>
              <text x="104" y="566" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#0A1F44">
                NPSeq: 95.0 dB(A) · 98.5 dB(C)
              </text>
              <rect x="738" y="510" width="246" height="64" rx="12" fill={imported ? '#16A34A' : '#0A1F44'} />
              <text x="861" y="551" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill="#FFFFFF">
                {imported ? 'Importado ✓' : 'Importar NPSeq'}
              </text>
            </g>
            <CardBorderFlash x={64} y={454} width={952} height={164} rx={16} flash={importCard.borderFlash} color="#16A34A" />
          </g>

          {/* Step 2: 4 KPI Filter Tiles (45ms cascade + spring 2% overshoot) */}
          <g>
            {kpiMeta.map((k, idx) => {
              const kCard = springCardCascade(t, k.delay);
              const num = Math.round(lerp(0, kpiVals[idx], expoOut(seg(t, k.delay, k.delay + 0.9))));
              return (
                <g
                  key={k.label}
                  opacity={kCard.opacity}
                  transform={`translate(${k.x + 110}, 710) scale(${kCard.scale.toFixed(4)}) translate(${-(k.x + 110)}, -710) translate(0, ${kCard.translateY.toFixed(2)})`}
                >
                  <rect x={k.x} y="644" width="220" height="132" rx="14" fill="#FFFFFF" stroke={k.color} strokeWidth="2" />
                  <VerticalClipTitle
                    id={`r10-kpi-t-${idx}`}
                    x={k.x + 18}
                    y={662}
                    width={184}
                    height={38}
                    progress={kCard.titleClipP}
                    offsetY={kCard.titleOffsetY}
                  >
                    <text x={k.x + 24} y="688" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="20" fontWeight="700" fill="#6B7280">
                      {k.label}
                    </text>
                  </VerticalClipTitle>
                  <text x={k.x + 24} y="750" fontFamily="JetBrains Mono, monospace" fontSize="50" fontWeight="800" fill={k.color} opacity={clamp01(kCard.inner1P)}>
                    {num}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Step 3: Top 3 Recommendations Cascade (45ms stagger + vertical clip-path titles) */}
          {top1Card.visible && (
            <g
              opacity={top1Card.opacity}
              transform={`translate(540, 891) scale(${top1Card.scale.toFixed(4)}) translate(-540, -891) translate(0, ${top1Card.translateY.toFixed(2)})`}
            >
              <rect x="64" y="802" width="952" height="178" rx="16" fill="#F0FDF4" stroke="#16A34A" strokeWidth="3" />
              <text x="104" y="852" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#16A34A">
                RANKING #1 · MEDIA (ÓPTIMO OPERATIVO)
              </text>
              <VerticalClipTitle
                id="r10-top1-t"
                x={98}
                y={868}
                width={780}
                height={46}
                progress={top1Card.titleClipP}
                offsetY={top1Card.titleOffsetY}
              >
                <text x="104" y="902" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#0A1F44">
                  3M Peltor LiteCom / Copa RFI ISP
                </text>
              </VerticalClipTitle>
              <text x="104" y="948" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#166534" opacity={clamp01(top1Card.inner1P)}>
                L&apos;A = 70.4 dB(A) · H/M/L 33/30/23 · RFI ISP EPP2004
              </text>
              <SpecularSweep id="r10-top1-sweep" x={64} y={802} width={952} height={178} rx={16} progress={sweepP} />
            </g>
          )}

          {top2Card.visible && (
            <g
              opacity={top2Card.opacity}
              transform={`translate(540, 1077) scale(${top2Card.scale.toFixed(4)}) translate(-540, -1077) translate(0, ${top2Card.translateY.toFixed(2)})`}
            >
              <rect x="64" y="1000" width="952" height="154" rx="14" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2" />
              <text x="104" y="1046" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#0A1F44">
                RANKING #2 · ALTA ATENUACIÓN
              </text>
              <VerticalClipTitle
                id="r10-top2-t"
                x={98}
                y={1060}
                width={780}
                height={44}
                progress={top2Card.titleClipP}
                offsetY={top2Card.titleOffsetY}
              >
                <text x="104" y="1092" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="700" fill="#111827">
                  3M 1100 / 1110 Tapón Espuma
                </text>
              </VerticalClipTitle>
              <text x="104" y="1132" fontFamily="JetBrains Mono, monospace" fontSize="21" fill="#4B5563" opacity={clamp01(top2Card.inner1P)}>
                L&apos;A = 64.2 dB(A) · SNR 37 · Cert. ACHS 06-2025 V2
              </text>
            </g>
          )}

          {top3Card.visible && (
            <g
              opacity={top3Card.opacity}
              transform={`translate(540, 1251) scale(${top3Card.scale.toFixed(4)}) translate(-540, -1251) translate(0, ${top3Card.translateY.toFixed(2)})`}
            >
              <rect x="64" y="1174" width="952" height="154" rx="14" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
              <text x="104" y="1220" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
                RANKING #3 · BAJA ATENUACIÓN
              </text>
              <VerticalClipTitle
                id="r10-top3-t"
                x={98}
                y={1234}
                width={780}
                height={44}
                progress={top3Card.titleClipP}
                offsetY={top3Card.titleOffsetY}
              >
                <text x="104" y="1266" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="700" fill="#111827">
                  Howard Leight / Steelpro Casco
                </text>
              </VerticalClipTitle>
              <text x="104" y="1306" fontFamily="JetBrains Mono, monospace" fontSize="21" fill="#4B5563" opacity={clamp01(top3Card.inner1P)}>
                L&apos;A = 75.8 dB(A) · Rango seguro 60–80 dB(A)
              </text>
            </g>
          )}

          {/* Step 4: ISO 4869-2 Curve Card */}
          {chartCard.visible && (
            <g
              opacity={chartCard.opacity}
              transform={`translate(540, 1485) scale(${chartCard.scale.toFixed(4)}) translate(-540, -1485) translate(0, ${chartCard.translateY.toFixed(2)})`}
            >
              <rect x="64" y="1356" width="952" height="258" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="2.5" />
              <VerticalClipTitle
                id="r10-chart-t"
                x={98}
                y={1378}
                width={880}
                height={42}
                progress={chartCard.titleClipP}
                offsetY={chartCard.titleOffsetY}
              >
                <text x="104" y="1408" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#86EFAC">
                  10 MARCAS REALES · CURVA ISO 4869-2 + EXPORTACIÓN CSV
                </text>
              </VerticalClipTitle>
              <text x="104" y="1450" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#CBD5E1" opacity={clamp01(chartCard.inner1P)}>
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
          )}

          <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
        </g>
      )}

      {flash > 0.01 && <rect x="0" y="188" width="1080" height="1480" fill="#FFFFFF" opacity={flash} />}
    </g>
  );
};

/* ============================================================================
   REEL 11: QUÍMICA VERDE (MÉTRICA AGREE) · SUSTITUCIÓN REAL (15s)
   Beats: b1 0.4s (Sustituir en fuente) · b2 2.0s (Cyrene vs Tolueno) · b3 5.2s (DMI · Acuosos 0.88) · b4 8.6s (Jerarquía control)
   ============================================================================ */
export const Scene11QuimicaVerdeAGREE: React.FC<SceneProps> = ({ t }) => {
  const hMask = springAt(t, 0.04);
  const hierCard = springCardCascade(t, 0.25);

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
      delay: 5.045,
    },
    {
      from: 'Tricloroetileno / Adhesivos hexano',
      to: 'Sistemas Acuosos / PU Disperso',
      origin: 'Base acuosa sin COV aromático',
      agree: 0.88,
      delay: 5.09,
    },
  ];

  const footerCard = springCardCascade(t, 8.4, 9.75);
  const cursorGlide = power3InOut(seg(t, 9.05, 9.7));
  const cursorX = lerp(690, 888, cursorGlide);
  const cursorY = lerp(1310, 1522, cursorGlide);
  const cursorPressed = t >= 9.75 && t <= 9.96;
  const rippleP = seg(t, 9.78, 10.45);
  const cursorOp = clamp01(springAt(t, 8.95)) * (1 - seg(t, 12.2, 12.6));

  const sweepP = seg(t, 9.85, 10.95);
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
        {/* Top Priority Strip */}
        <g
          opacity={hierCard.opacity}
          transform={`translate(540, 480) scale(${hierCard.scale.toFixed(4)}) translate(-540, -480)`}
        >
          <rect x="64" y="446" width="952" height="68" rx="12" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
          <VerticalClipTitle
            id="r11-hier-t"
            x={90}
            y={460}
            width={880}
            height={38}
            progress={hierCard.titleClipP}
            offsetY={hierCard.titleOffsetY}
          >
            <text x="96" y="488" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#166534">
              PRIORIDAD 1 → SUSTITUIR SOLVENTES OTOTÓXICOS ANTES DEL EPP
            </text>
          </VerticalClipTitle>
        </g>

        {/* 4 Substitution Cards (Spring 2% overshoot + 45ms vertical clip-path titles) */}
        {items.map((item, idx) => {
          const card = springCardCascade(t, item.delay);
          const barP = expressiveInOut(seg(t, item.delay + 0.35, item.delay + 1.45));
          const y = 534 + idx * 218;
          const scoreNow = item.agree * barP;

          return (
            <g
              key={item.to}
              opacity={card.opacity}
              transform={`translate(540, ${y + 99}) scale(${card.scale.toFixed(4)}) translate(-540, ${-(y + 99)}) translate(0, ${card.translateY.toFixed(2)})`}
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
              <VerticalClipTitle
                id={`r11-item-t-${idx}`}
                x={92}
                y={y + 58}
                width={730}
                height={44}
                progress={card.titleClipP}
                offsetY={card.titleOffsetY}
              >
                <text x="98" y={y + 90} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#0A1F44">
                  → {item.to}
                </text>
              </VerticalClipTitle>
              <text x="98" y={y + 128} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#4B5563" opacity={clamp01(card.inner1P)}>
                Origen: {item.origin}
              </text>

              <g opacity={clamp01(card.inner2P)}>
                <rect x="98" y={y + 152} width="670" height="18" rx="9" fill="#F3F4F6" />
                <rect x="98" y={y + 152} width={670 * scoreNow} height="18" rx="9" fill="#16A34A" />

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
            </g>
          );
        })}

        {/* Bottom Hierarchy Callout (clicks to scale 0.96 + border flash) */}
        {footerCard.visible && (
          <g
            opacity={footerCard.opacity}
            transform={`translate(540, 1517) scale(${footerCard.scale.toFixed(4)}) translate(-540, -1517) translate(0, ${footerCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1420" width="952" height="194" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="3" />
            <text x="104" y="1484" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#86EFAC">
              JERARQUÍA DE CONTROL · ATLAS NORMATIVO
            </text>
            <VerticalClipTitle
              id="r11-footer-t"
              x={98}
              y={1504}
              width={860}
              height={46}
              progress={footerCard.titleClipP}
              offsetY={footerCard.titleOffsetY}
            >
              <text x="104" y="1538" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#FFFFFF">
                Eliminar y Sustituir antes de depender del EPP
              </text>
            </VerticalClipTitle>
            <text x="104" y="1584" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#CBD5E1" opacity={clamp01(footerCard.inner1P)}>
              Cada ficha de sustancia en Ototox incluye su alternativa verde.
            </text>
            <SpecularSweep id="r11-sweep" x={64} y={1420} width={952} height={194} rx={18} progress={sweepP} />
            <CardBorderFlash x={64} y={1420} width={952} height={194} rx={18} flash={footerCard.borderFlash} color="#4ADE80" />
          </g>
        )}

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 12: 7 RUBROS CHILENOS CON ALTO RIESGO SINÉRGICO (16s)
   Beats: b1 0.6s (Minería/Plásticos/Pintura) · b2 3.4s (Metalmecánica/Imprentas) · b3 5.8s (Agro/Calzado) · b4 8.2s (Simular 1 clic)
   ============================================================================ */
export const Scene12RubrosChilenos: React.FC<SceneProps> = ({ t }) => {
  const hMask = springAt(t, 0.04);
  const rubros = [
    { name: 'Minería y Fundiciones', db: '88 – 102 dB(A)', chem: 'CO · Plomo · Altura Fa', pct: 0.96, color: '#DC2626', delay: 0.55 },
    { name: 'Plásticos y Resinas', db: '85 – 96 dB(A)', chem: 'Estireno · Tolueno', pct: 0.86, color: '#DC2626', delay: 0.595 },
    { name: 'Pintura y Recubrimientos', db: '85 – 94 dB(A)', chem: 'Tolueno · Xileno · Piel', pct: 0.82, color: '#EA580C', delay: 0.64 },
    { name: 'Metalmecánica y Maestranzas', db: '83 – 94 dB(A)', chem: 'Manganeso · Solventes', pct: 0.8, color: '#EA580C', delay: 3.35 },
    { name: 'Imprentas y Artes Gráficas', db: '84 – 93 dB(A)', chem: 'Tolueno · Etilbenceno', pct: 0.77, color: '#D97706', delay: 3.395 },
    { name: 'Agricultura y Agroindustria', db: '84 – 92 dB(A)', chem: 'Organofosforados', pct: 0.74, color: '#D97706', delay: 5.75 },
    { name: 'Calzado y Marroquinería', db: '82 – 90 dB(A)', chem: 'n-Hexano · Tolueno', pct: 0.7, color: '#D97706', delay: 5.795 },
  ];

  const simCard = springCardCascade(t, 8.05, 9.15);
  const cursorGlide = power3InOut(seg(t, 8.45, 9.12));
  const cursorX = lerp(420, 868, cursorGlide);
  const cursorY = lerp(1310, 1524, cursorGlide);
  const cursorPressed = t >= 9.15 && t <= 9.4;
  const rippleP = seg(t, 9.18, 9.85);
  const cursorOp = clamp01(springAt(t, 8.25)) * (1 - seg(t, 12.2, 12.6));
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
        {/* 7 Industry Cards arriving in 45ms staggered spring cascades */}
        {rubros.map((r, i) => {
          const card = springCardCascade(t, r.delay, i === 0 ? 9.15 : undefined);
          const barGrow = expoOut(seg(t, r.delay + 0.2, r.delay + 0.95));
          const y = 450 + i * 138;
          const isHighlighted = i === 0 && simClicked;

          return (
            <g
              key={r.name}
              opacity={card.opacity}
              transform={`translate(540, ${y + 60}) scale(${card.scale.toFixed(4)}) translate(-540, ${-(y + 60)}) translate(0, ${card.translateY.toFixed(2)})`}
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

              <VerticalClipTitle
                id={`r12-rubro-t-${i}`}
                x={90}
                y={y + 18}
                width={580}
                height={42}
                progress={card.titleClipP}
                offsetY={card.titleOffsetY}
              >
                <text x="96" y={y + 46} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="800" fill="#111827">
                  {r.name}
                </text>
              </VerticalClipTitle>

              <g opacity={clamp01(card.inner1P)}>
                <text x="96" y={y + 84} fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="600" fill="#6B7280">
                  Agentes: {r.chem}
                </text>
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
              {i === 0 && <CardBorderFlash x={64} y={y} width={952} height={120} rx={14} flash={card.borderFlash} color="#DC2626" />}
            </g>
          );
        })}

        {/* Bottom Interactive CTA Card (clicks to scale 0.96 + border flash) */}
        {simCard.visible && (
          <g
            opacity={simCard.opacity}
            transform={`translate(540, 1524) scale(${simCard.scale.toFixed(4)}) translate(-540, -1524) translate(0, ${simCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1432" width="952" height="184" rx="18" fill="#0A1F44" stroke="#16A34A" strokeWidth="3" />
            <VerticalClipTitle
              id="r12-sim-t"
              x={98}
              y={1462}
              width={560}
              height={46}
              progress={simCard.titleClipP}
              offsetY={simCard.titleOffsetY}
            >
              <text x="104" y="1496" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#FFFFFF">
                Carga tu rubro en 1 clic
              </text>
            </VerticalClipTitle>
            <text x="104" y="1548" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#CBD5E1" opacity={clamp01(simCard.inner1P)}>
              Procesos críticos, ingeniería y Química Verde.
            </text>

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
            <CardBorderFlash x={64} y={1432} width={952} height={184} rx={18} flash={simCard.borderFlash} color="#4ADE80" />
          </g>
        )}

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>
    </g>
  );
};
