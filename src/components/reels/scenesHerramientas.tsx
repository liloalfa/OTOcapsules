import React from 'react';
import { easeInOut, easeOut, lerp, seg } from '../../utils/anim';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 10: 70 PROTECTORES CERTIFICADOS RFI / ACHS EN 1 CLIC (15s)
   ============================================================================ */
export const Scene10SeleccionEPA70: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const importIn = easeOut(seg(t, 0.8, 1.8));
  const filterIn = easeOut(seg(t, 2.5, 3.6));
  const top1In = easeOut(seg(t, 4.2, 5.2));
  const top2In = easeOut(seg(t, 5.0, 6.0));
  const top3In = easeOut(seg(t, 5.8, 6.8));
  const chartIn = easeOut(seg(t, 7.2, 9.2));

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#16A34A">
          SELECCIÓN EPA · RES. EX. N° 45 ISP & PATT ACHS
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          70 EPA Certificados
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#16A34A" letterSpacing="-0.025em">
          en un Solo Clic
        </text>
      </g>

      {/* Import NPSeq Step */}
      <g opacity={importIn} transform={`translate(0, ${lerp(24, 0, importIn)})`}>
        <rect x="64" y="458" width="952" height="168" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="458" width="10" height="168" rx="5" fill="#0A1F44" />
        <text x="104" y="510" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
          ENTRADA DESDE CALCULADORA DE DOSIS
        </text>
        <text x="104" y="576" fontFamily="JetBrains Mono, monospace" fontSize="42" fontWeight="800" fill="#0A1F44">
          NPSeq: 95.0 dB(A) · 98.5 dB(C)
        </text>
        <rect x="744" y="516" width="240" height="62" rx="10" fill="#0A1F44" />
        <text x="864" y="556" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#FFFFFF">
          Importar NPSeq ✓
        </text>
      </g>

      {/* 4 KPI Filters Row */}
      <g opacity={filterIn}>
        {[
          { label: 'Modelos', val: '70', x: 64, color: '#0A1F44' },
          { label: 'Octavas', val: '51', x: 308, color: '#0284C7' },
          { label: 'RFI ISP', val: '61', x: 552, color: '#16A34A' },
          { label: 'PATT ACHS', val: '22', x: 796, color: '#D97706' },
        ].map((k) => (
          <g key={k.label}>
            <rect x={k.x} y="654" width="220" height="132" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
            <rect x={k.x} y="654" width="8" height="132" rx="4" fill={k.color} />
            <text x={k.x + 26} y="698" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="20" fontWeight="600" fill="#6B7280">
              {k.label}
            </text>
            <text x={k.x + 26} y="758" fontFamily="JetBrains Mono, monospace" fontSize="48" fontWeight="800" fill={k.color}>
              {k.val}
            </text>
          </g>
        ))}
      </g>

      {/* Top 3 Recommendations */}
      {/* Rank 1: MEDIA (Óptimo) */}
      <g opacity={top1In} transform={`translate(0, ${lerp(24, 0, top1In)})`}>
        <rect x="64" y="818" width="952" height="184" rx="16" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2.5" />
        <rect x="64" y="818" width="12" height="184" rx="6" fill="#16A34A" />
        <text x="104" y="868" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#16A34A">
          RANKING #1 · MEDIA (ÓPTIMO OPERATIVO)
        </text>
        <text x="104" y="918" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#0A1F44">
          3M Peltor LiteCom / Copa RFI ISP
        </text>
        <text x="104" y="966" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="600" fill="#166534">
          L'A = 70.4 dB(A) · H/M/L 33/30/23 · RFI ISP EPP2004
        </text>
      </g>

      {/* Rank 2: ALTA */}
      <g opacity={top2In} transform={`translate(0, ${lerp(24, 0, top2In)})`}>
        <rect x="64" y="1024" width="952" height="156" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="1024" width="10" height="156" rx="5" fill="#0A1F44" />
        <text x="104" y="1070" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#0A1F44">
          RANKING #2 · ALTA ATENUACIÓN
        </text>
        <text x="104" y="1116" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="700" fill="#111827">
          3M 1100 / 1110 Tapón Espuma
        </text>
        <text x="104" y="1156" fontFamily="JetBrains Mono, monospace" fontSize="21" fill="#4B5563">
          L'A = 64.2 dB(A) · SNR 37 · Cert. ACHS 06-2025 V2
        </text>
      </g>

      {/* Rank 3: BAJA */}
      <g opacity={top3In} transform={`translate(0, ${lerp(24, 0, top3In)})`}>
        <rect x="64" y="1202" width="952" height="156" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="1202" width="10" height="156" rx="5" fill="#D97706" />
        <text x="104" y="1248" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
          RANKING #3 · BAJA ATENUACIÓN
        </text>
        <text x="104" y="1294" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="700" fill="#111827">
          Howard Leight / Steelpro Casco
        </text>
        <text x="104" y="1334" fontFamily="JetBrains Mono, monospace" fontSize="21" fill="#4B5563">
          L'A = 75.8 dB(A) · Rango seguro 60–80 dB(A)
        </text>
      </g>

      {/* Mini ISO 4869-2 Curve Footer inside Stage */}
      <g opacity={chartIn} transform={`translate(0, ${lerp(20, 0, chartIn)})`}>
        <rect x="64" y="1384" width="952" height="234" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <text x="104" y="1434" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#0A1F44">
          10 MARCAS REALES · EXPORTACIÓN CSV + MEMORIA DE CÁLCULO
        </text>
        <text x="104" y="1478" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#4B5563">
          3M · Activex · Aviator · Greenway · Honeywell · Libus · Masprot · MSA · Steelpro
        </text>
        <path
          d="M 108 1580 L 228 1564 L 348 1540 L 468 1518 L 588 1502 L 708 1498 L 828 1508 L 960 1516"
          fill="none"
          stroke="#16A34A"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="900"
          strokeDashoffset={900 * (1 - chartIn)}
        />
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 11: QUÍMICA VERDE (MÉTRICA AGREE) · SUSTITUCIÓN REAL (15s)
   ============================================================================ */
export const Scene11QuimicaVerdeAGREE: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const items = [
    {
      from: 'Tolueno / NMP / DMF',
      to: 'Cyrene (Dihidrolevoglucosenona)',
      origin: 'Celulosa renovable (biomasa)',
      agree: 0.82,
      delay: 1.0,
    },
    {
      from: 'Xileno / Etilbenceno / Estireno',
      to: 'DMI (Dimetil Isosorbida)',
      origin: 'Sorbitol bio-basado',
      agree: 0.78,
      delay: 2.8,
    },
    {
      from: 'n-Hexano / THF / Cloroformo',
      to: '2-MeTHF (2-Metiltetrahidrofurano)',
      origin: 'Furfural / residuos agrícolas',
      agree: 0.74,
      delay: 4.6,
    },
    {
      from: 'Tricloroetileno / Adhesivos hexano',
      to: 'Sistemas Acuosos / PU Disperso',
      origin: 'Base acuosa sin COV aromático',
      agree: 0.88,
      delay: 6.4,
    },
  ];
  const footerIn = easeOut(seg(t, 8.4, 9.6));

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#16A34A">
          ATLAS NORMATIVO · MÉTRICAS AGREE / AGREEPREP
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          Química Verde:
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#16A34A" letterSpacing="-0.025em">
          Sustitución Real
        </text>
      </g>

      {items.map((item, idx) => {
        const cardP = easeOut(seg(t, item.delay, item.delay + 1.0));
        const barP = easeInOut(seg(t, item.delay + 0.5, item.delay + 1.6));
        const y = 456 + idx * 246;

        return (
          <g key={item.to} opacity={cardP} transform={`translate(0, ${lerp(28, 0, cardP)})`}>
            <rect x="64" y={y} width="952" height="222" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
            <rect x="64" y={y} width="10" height="222" rx="5" fill="#16A34A" />

            {/* Old Ototoxic Agent -> Green Replacement */}
            <text x="104" y={y + 48} fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#DC2626">
              ✕ {item.from}
            </text>
            <text x="104" y={y + 98} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="32" fontWeight="800" fill="#0A1F44">
              → {item.to}
            </text>
            <text x="104" y={y + 138} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#4B5563">
              Origen: {item.origin}
            </text>

            {/* AGREE Score Bar */}
            <rect x="104" y={y + 164} width="640" height="20" rx="10" fill="#F3F4F6" />
            <rect x="104" y={y + 164} width={640 * item.agree * barP} height="20" rx="10" fill="#16A34A" />
            <text x="976" y={y + 182} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#16A34A">
              AGREE {(item.agree * barP).toFixed(2)}
            </text>
          </g>
        );
      })}

      {/* Bottom Hierarchy Callout */}
      <g opacity={footerIn} transform={`translate(0, ${lerp(24, 0, footerIn)})`}>
        <rect x="64" y="1446" width="952" height="172" rx="16" fill="#ECFDF5" stroke="#86EFAC" strokeWidth="2" />
        <rect x="64" y="1446" width="12" height="172" rx="6" fill="#16A34A" />
        <text x="108" y="1508" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#166534">
          Jerarquía de Control: Eliminar y Sustituir antes del EPP
        </text>
        <text x="108" y="1560" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#15803D">
          Cada ficha de sustancia en Ototox incluye su alternativa verde.
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 12: 7 RUBROS CHILENOS CON ALTO RIESGO SINÉRGICO (16s)
   ============================================================================ */
export const Scene12RubrosChilenos: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const rubros = [
    { name: 'Minería y Fundiciones', db: '88 – 102 dB(A)', chem: 'CO · Plomo · Altura Fa', color: '#DC2626', delay: 0.9 },
    { name: 'Plásticos y Resinas', db: '85 – 96 dB(A)', chem: 'Estireno · Tolueno', color: '#DC2626', delay: 1.8 },
    { name: 'Pintura y Recubrimientos', db: '85 – 94 dB(A)', chem: 'Tolueno · Xileno · Piel', color: '#EA580C', delay: 2.7 },
    { name: 'Metalmecánica y Maestranzas', db: '83 – 94 dB(A)', chem: 'Manganeso · Solventes', color: '#EA580C', delay: 3.6 },
    { name: 'Imprentas y Artes Gráficas', db: '84 – 93 dB(A)', chem: 'Tolueno · Etilbenceno', color: '#D97706', delay: 4.5 },
    { name: 'Agricultura y Agroindustria', db: '84 – 92 dB(A)', chem: 'Organofosforados', color: '#D97706', delay: 5.4 },
    { name: 'Calzado y Marroquinería', db: '82 – 90 dB(A)', chem: 'n-Hexano · Tolueno', color: '#D97706', delay: 6.3 },
  ];

  const simIn = easeOut(seg(t, 8.0, 9.2));
  const pulseBtn = t > 9.4 ? 1 + Math.sin((t - 9.4) * 6) * 0.025 : 1;

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#0A1F44">
          MÓDULO RUBROS E INDUSTRIAS · ESCENARIOS PRECARGADOS
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          7 Rubros Chilenos de
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#16A34A" letterSpacing="-0.025em">
          Alto Riesgo Sinérgico
        </text>
      </g>

      {/* 7 Industry Cards */}
      {rubros.map((r, i) => {
        const p = easeOut(seg(t, r.delay, r.delay + 0.75));
        const y = 452 + i * 140;
        return (
          <g key={r.name} opacity={p} transform={`translate(${lerp(-24, 0, p)}, 0)`}>
            <rect x="64" y={y} width="952" height="120" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
            <rect x="64" y={y} width="10" height="120" rx="5" fill={r.color} />

            <text x="102" y={y + 48} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="800" fill="#111827">
              {r.name}
            </text>
            <text x="102" y={y + 88} fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="600" fill="#6B7280">
              Agentes: {r.chem}
            </text>

            <text x="980" y={y + 52} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="27" fontWeight="800" fill={r.color}>
              {r.db}
            </text>
            <text x="980" y={y + 88} textAnchor="end" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="20" fontWeight="700" fill="#16A34A">
              Simular caso →
            </text>
          </g>
        );
      })}

      {/* Bottom Interactive CTA Card */}
      <g opacity={simIn} transform={`translate(540, 1528) scale(${pulseBtn}) translate(-540, -1528)`}>
        <rect x="64" y="1442" width="952" height="174" rx="16" fill="#0A1F44" />
        <rect x="64" y="1442" width="12" height="174" rx="6" fill="#16A34A" />
        <text x="108" y="1506" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#FFFFFF">
          Carga tu rubro en 1 clic con el botón “Simular”
        </text>
        <text x="108" y="1558" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#86EFAC">
          Incluye procesos críticos, controles de ingeniería y Química Verde.
        </text>
      </g>
    </g>
  );
};
