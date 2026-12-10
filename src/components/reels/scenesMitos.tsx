import React from 'react';
import { clamp01, easeInOut, easeOut, lerp, lerpColor, seg } from '../../utils/anim';

export interface SceneProps {
  t: number; // elapsed seconds
}

/* ============================================================================
   REEL 01: LA PARADOJA DE LOS 2 MINUTOS (13s)
   ============================================================================ */
export const Scene01Paradoja2Min: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const cardsIn = easeOut(seg(t, 0.7, 1.5));

  // Phase: user removes earmuffs briefly (2.5s -> 7.5s)
  const dropP = easeInOut(seg(t, 2.6, 6.8));
  const usePct = lerp(100, 96.9, dropP); // 15 min out of 8h
  const minOff = Math.round(lerp(0, 15, dropP));
  const effAtten = lerp(30, 14.8, dropP);
  const drdPct = Math.round(lerp(42, 168, dropP));

  const barIn = easeOut(seg(t, 5.2, 6.8));
  const alertIn = easeOut(seg(t, 7.2, 8.2));
  const dangerColor = dropP > 0.45 ? '#DC2626' : dropP > 0.18 ? '#D97706' : '#16A34A';

  return (
    <g>
      {/* Headline */}
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#DC2626">
          MITO FRECUENTE EN FAENA · EVIDENCIA EPA MÓD. 03
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="56" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          La Paradoja de los
        </text>
        <text x="64" y="416" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="56" fontWeight="800" fill="#DC2626" letterSpacing="-0.025em">
          2 Minutos sin Fono
        </text>
        <text x="64" y="468" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="500" fill="#4B5563">
          En 100 dB(A), quitarse el protector un instante arruina el turno.
        </text>
      </g>

      {/* Dual KPI Cards */}
      <g opacity={cardsIn} transform={`translate(0, ${lerp(30, 0, cardsIn)})`}>
        {/* Card Left: Tiempo con EPP */}
        <rect x="64" y="516" width="456" height="310" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="516" width="10" height="310" rx="5" fill="#0A1F44" />
        <text x="104" y="568" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
          TIEMPO CON PROTECTOR
        </text>
        <text x="104" y="672" fontFamily="JetBrains Mono, monospace" fontSize="76" fontWeight="800" fill="#0A1F44">
          {usePct.toFixed(1)}%
        </text>
        <text x="104" y="728" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fontWeight="600" fill="#374151">
          {minOff === 0 ? 'Jornada 8h completa (480 min)' : `Solo ${minOff} min sin EPP en 8h`}
        </text>
        {/* Mini time bar */}
        <rect x="104" y="764" width="380" height="20" rx="10" fill="#E5E7EB" />
        <rect x="104" y="764" width={380 * (usePct / 100)} height="20" rx="10" fill="#0A1F44" />

        {/* Card Right: Atenuación Real */}
        <rect x="560" y="516" width="456" height="310" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="560" y="516" width="10" height="310" rx="5" fill={dangerColor} />
        <text x="600" y="568" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
          ATENUACIÓN EFECTIVA
        </text>
        <text x="600" y="672" fontFamily="JetBrains Mono, monospace" fontSize="76" fontWeight="800" fill={dangerColor}>
          {effAtten.toFixed(1)} dB
        </text>
        <text x="600" y="728" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fontWeight="600" fill="#374151">
          Nominal: 30.0 dB · Real cae {Math.round(30 - effAtten)} dB
        </text>
        <rect x="600" y="764" width="380" height="20" rx="10" fill="#E5E7EB" />
        <rect x="600" y="764" width={380 * (effAtten / 30)} height="20" rx="10" fill={dangerColor} />
      </g>

      {/* Logarithmic Dose Curve Card */}
      <g opacity={cardsIn}>
        <rect x="64" y="868" width="952" height="510" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="868" width="10" height="510" rx="5" fill={dangerColor} />
        <text x="108" y="924" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#0A1F44">
          Dosis Diaria Acumulada (%DRD · q = 3 dB)
        </text>
        <text x="108" y="964" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#6B7280">
          Cada 3 dB extra duplica la energía sonora que llega a la cóclea
        </text>

        {/* Chart Area */}
        <line x1="112" y1="1260" x2="968" y2="1260" stroke="#CBD5E1" strokeWidth="2" />
        {/* Legal 100% Threshold Dashed Line */}
        <line x1="112" y1="1115" x2="968" y2="1115" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="10 8" />
        <text x="968" y="1100" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#DC2626">
          100% LÍMITE LEGAL D.S. 594
        </text>

        {/* Bar 1: 100% Uso */}
        <rect x="170" y={1260 - 95 * Math.min(1, cardsIn * 1.3)} width="180" height={95 * Math.min(1, cardsIn * 1.3)} rx="8" fill="#16A34A" />
        <text x="260" y="1302" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#111827">
          100% uso
        </text>
        <text x="260" y="1148" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#16A34A">
          42% DRD
        </text>

        {/* Bar 2: 5 min sin EPP */}
        <rect x="450" y={1260 - 165 * barIn} width="180" height={165 * barIn} rx="8" fill="#D97706" />
        <text x="540" y="1302" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#111827">
          -5 min
        </text>
        {barIn > 0.5 && (
          <text x="540" y="1078" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#D97706">
            96% DRD
          </text>
        )}

        {/* Bar 3: 15 min sin EPP */}
        <rect x="730" y={1260 - 250 * dropP} width="180" height={250 * dropP} rx="8" fill="#DC2626" />
        <text x="820" y="1302" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#111827">
          -15 min
        </text>
        {dropP > 0.6 && (
          <text x="820" y={1240 - 250 * dropP} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="30" fontWeight="800" fill="#DC2626">
            {drdPct}% DRD
          </text>
        )}
      </g>

      {/* Final Verdict Card */}
      <g opacity={alertIn} transform={`translate(0, ${lerp(24, 0, alertIn)})`}>
        <rect x="64" y="1420" width="952" height="196" rx="16" fill="#FEF2F2" stroke="#FECACA" strokeWidth="2" />
        <rect x="64" y="1420" width="12" height="196" rx="6" fill="#DC2626" />
        <text x="108" y="1474" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
          SOBREEXPOSICIÓN LEGAL (%DRD ≥ 100%)
        </text>
        <text x="108" y="1526" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="700" fill="#991B1B">
          99% del tiempo usando EPP NO garantiza 99% de protección.
        </text>
        <text x="108" y="1574" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#7F1D1D">
          Ajusta el tiempo real de uso efectivo en Calculadora PREXOR v4.
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 02: LA ILUSIÓN DEL NRR (15s)
   ============================================================================ */
export const Scene02IlusionNRR: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const boxIn = easeOut(seg(t, 0.7, 1.4));
  const slashP = easeOut(seg(t, 2.2, 3.0));
  const methodIn = easeOut(seg(t, 3.4, 4.4));
  const chartIn = easeOut(seg(t, 4.8, 7.6));
  const badgeIn = easeOut(seg(t, 8.2, 9.4));

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#EA580C">
          SELECCIÓN EPA · EVIDENCIA MÓD. 02
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="56" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          La Ilusión del NRR
        </text>
        <text x="64" y="408" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="500" fill="#4B5563">
          Lo que dice la caja vs. lo que realmente llega a tu oído en Chile.
        </text>
      </g>

      {/* Myth Box: NRR 28 dB crossed out */}
      <g opacity={boxIn} transform={`translate(0, ${lerp(24, 0, boxIn)})`}>
        <rect x="64" y="454" width="952" height="208" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="454" width="10" height="208" rx="5" fill="#DC2626" />
        <text x="108" y="510" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
          ETIQUETA GENÉRICA DE CAJA (NO APLICABLE DIRECTO)
        </text>
        <text x="108" y="592" fontFamily="JetBrains Mono, monospace" fontSize="64" fontWeight="800" fill="#9CA3AF">
          NRR 28 dB
        </text>
        <text x="515" y="582" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="600" fill="#DC2626">
          ✕ Promedio de laboratorio ideal
        </text>
        <text x="515" y="620" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#6B7280">
          Ignora ajuste real e incertidumbre por frecuencia
        </text>
        {/* Animated Diagonal Red Slash */}
        <line
          x1="98"
          y1="604"
          x2={lerp(98, 456, slashP)}
          y2={lerp(530, 588, slashP)}
          stroke="#DC2626"
          strokeWidth="8"
          strokeLinecap="round"
          opacity={slashP}
        />
      </g>

      {/* Chilean Official Method Card */}
      <g opacity={methodIn} transform={`translate(0, ${lerp(24, 0, methodIn)})`}>
        <rect x="64" y="694" width="952" height="220" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="694" width="10" height="220" rx="5" fill="#0A1F44" />
        <text x="108" y="748" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#0A1F44">
          CÁLCULO OFICIAL EN CHILE · GUÍA ISP / ISO 4869-2
        </text>
        <text x="108" y="808" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#111827">
          Métodos HML · SNR · Bandas de Octava
        </text>
        <text x="108" y="862" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="600" fill="#16A34A">
          APV_f (84%) = Atenuación Media − Desv. Estándar (SD_f)
        </text>
      </g>

      {/* Octave Band Attenuation SVG Chart */}
      <g opacity={methodIn}>
        <rect x="64" y="948" width="952" height="474" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <text x="108" y="1002" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="800" fill="#0A1F44">
          Curva Real de Atenuación (63 Hz – 8000 Hz)
        </text>
        <text x="108" y="1038" fontFamily="JetBrains Mono, monospace" fontSize="20" fill="#6B7280">
          --- Media fabricante   ━━ APV 84% (Protección conservadora real)
        </text>

        {/* Grid lines */}
        {[1100, 1170, 1240, 1310].map((yPos, idx) => (
          <g key={yPos}>
            <line x1="130" y1={yPos} x2="968" y2={yPos} stroke="#E5E7EB" strokeWidth="1.5" />
            <text x="116" y={yPos + 6} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="17" fill="#9CA3AF">
              {40 - idx * 10}
            </text>
          </g>
        ))}

        {/* Manufacturer Mean Dashed Curve */}
        <path
          d="M 160 1240 L 270 1215 L 380 1185 L 490 1150 L 600 1125 L 710 1110 L 820 1118 L 940 1128"
          fill="none"
          stroke="#9CA3AF"
          strokeWidth="4"
          strokeDasharray="10 8"
          opacity={chartIn}
        />

        {/* APV 84% Conservative Curve (lower real protection) */}
        <path
          d="M 160 1285 L 270 1265 L 380 1238 L 490 1205 L 600 1182 L 710 1168 L 820 1174 L 940 1186"
          fill="none"
          stroke="#16A34A"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="900"
          strokeDashoffset={900 * (1 - chartIn)}
        />

        {/* Octave X labels */}
        {['63', '125', '250', '500', '1k', '2k', '4k', '8k'].map((hz, i) => (
          <text
            key={hz}
            x={160 + i * 111}
            y="1364"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="19"
            fontWeight="600"
            fill="#4B5563"
          >
            {hz}
          </text>
        ))}
      </g>

      {/* Bottom Summary Card */}
      <g opacity={badgeIn} transform={`translate(0, ${lerp(24, 0, badgeIn)})`}>
        <rect x="64" y="1454" width="952" height="162" rx="16" fill="#ECFDF5" stroke="#86EFAC" strokeWidth="2" />
        <rect x="64" y="1454" width="12" height="162" rx="6" fill="#16A34A" />
        <text x="108" y="1512" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="800" fill="#166534">
          Cálculo conservador automático entre HML y SNR
        </text>
        <text x="108" y="1564" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#15803D">
          70 modelos reales verificados (61 RFI ISP + 22 PATT Lab. ACHS).
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 03: EL PUNTO CIEGO DEL FONO AUDITIVO (14s)
   ============================================================================ */
export const Scene03PuntoCiegoEPA: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const shieldIn = easeOut(seg(t, 0.8, 1.8));
  const chemP = clamp01((t - 2.2) / 5.5);
  const cochleaAlert = easeOut(seg(t, 5.2, 7.2));
  const quoteIn = easeOut(seg(t, 7.6, 8.8));

  const cochleaColor = lerpColor('#16A34A', '#DC2626', cochleaAlert);
  const particleY1 = lerp(520, 1080, chemP);
  const particleY2 = lerp(580, 1110, clamp01(chemP * 1.15 - 0.1));

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#D97706">
          ADVERTENCIA CRÍTICA · D.S. N° 594 & NOTA TÉCNICA ISP
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          El Punto Ciego del
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#D97706" letterSpacing="-0.025em">
          Protector Auditivo
        </text>
      </g>

      {/* Main Split Stage Diagram */}
      <g opacity={shieldIn}>
        <rect x="64" y="458" width="952" height="758" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />

        {/* Left Zone: Acoustic Protection Works */}
        <rect x="104" y="498" width="416" height="310" rx="14" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="2" />
        <text x="132" y="546" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#16A34A">
          ENERGÍA SONORA (dB)
        </text>
        {/* Sound waves hitting green barrier */}
        {[0, 1, 2].map((i) => {
          const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 4 - i * 0.7));
          return (
            <path
              key={i}
              d={`M ${155 + i * 28} 605 Q ${185 + i * 28} 655 ${155 + i * 28} 705`}
              fill="none"
              stroke="#0A1F44"
              strokeWidth="6"
              strokeLinecap="round"
              opacity={pulse}
            />
          );
        })}
        {/* Earmuff Cup Shield */}
        <rect x="275" y="582" width="38" height="148" rx="19" fill="#16A34A" />
        <text x="340" y="646" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="800" fill="#166534">
          Bloqueado
        </text>
        <text x="340" y="682" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#15803D">
          por el EPA
        </text>

        {/* Right Zone: Chemical Ototoxic Bypass */}
        <rect x="560" y="498" width="416" height="310" rx="14" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="2" />
        <text x="588" y="546" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
          TOLUENO (CAS 108-88-3)
        </text>
        <text x="588" y="592" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fontWeight="700" fill="#92400E">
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

        {/* Animated Flowing Solvent Particles into Cochlea */}
        <line x1="768" y1="810" x2="768" y2="1030" stroke="#F59E0B" strokeWidth="4" strokeDasharray="10 8" />
        <line x1="660" y1="810" x2="660" y2="1030" stroke="#EA580C" strokeWidth="4" strokeDasharray="10 8" />

        {chemP > 0 && chemP < 1 && (
          <g>
            <circle cx="768" cy={particleY1} r="14" fill="#EA580C" />
            <circle cx="660" cy={particleY2} r="12" fill="#D97706" />
          </g>
        )}

        {/* Target Cochlea Visual Card */}
        <rect x="104" y="886" width="872" height="288" rx="14" fill="#F9FAFB" stroke={cochleaColor} strokeWidth="3" />
        {/* Stylized Cochlea Spiral */}
        <g transform="translate(230, 1030)">
          <circle cx="0" cy="0" r="82" fill="none" stroke={cochleaColor} strokeWidth="10" strokeOpacity="0.25" />
          <path
            d="M 55 0 A 55 55 0 1 1 0 -55 A 38 38 0 1 1 -38 0 A 22 22 0 1 1 0 22 A 10 10 0 1 1 10 0"
            fill="none"
            stroke={cochleaColor}
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
        <text x="356" y="972" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={cochleaColor}>
          {cochleaAlert > 0.5 ? 'DAÑO COCLEAR SINÉRGICO ACTIVO' : 'CÓCLEA (CÉLULAS CILIADAS)'}
        </text>
        <text x="356" y="1028" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#0A1F44">
          Vía sanguínea directa al oído interno
        </text>
        <text x="356" y="1078" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#4B5563">
          Aun con fonos puestos, la exposición química acumula lesión.
        </text>
        <text x="356" y="1124" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="700" fill="#B45309">
          Regla Ototox: Factor Sinergia hasta ×2.60
        </text>
      </g>

      {/* Bottom Legal Warning Card (exact text from app) */}
      <g opacity={quoteIn} transform={`translate(0, ${lerp(24, 0, quoteIn)})`}>
        <rect x="64" y="1256" width="952" height="360" rx="16" fill="#FEF2F2" stroke="#FECACA" strokeWidth="2" />
        <rect x="64" y="1256" width="12" height="360" rx="6" fill="#DC2626" />
        <text x="108" y="1316" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
          ADVERTENCIA DE CALCULADORA OTOTOX
        </text>
        <text x="108" y="1380" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#111827">
          “El EPA NO protege contra agentes químicos.”
        </text>
        <text x="108" y="1438" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fill="#374151">
          Los protectores auditivos atenúan solo energía sonora.
        </text>
        <text x="108" y="1484" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="600" fill="#0A1F44">
          Requiere control ambiental, extracción, guantes EN 374 y
        </text>
        <text x="108" y="1524" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="600" fill="#0A1F44">
          sustitución por Química Verde.
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 04: LA TRAMPA DE LA SOBREPROTECCIÓN (14s)
   ============================================================================ */
export const Scene04Sobreproteccion: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const meterIn = easeOut(seg(t, 0.7, 1.4));

  // Animate effective level L'A: 95 dB -> drops to 52 dB (danger isolation) -> rebounds to 70 dB (green sweet spot)
  let currentLa = 95;
  if (t < 5.0) {
    currentLa = lerp(95, 52, easeInOut(seg(t, 1.8, 4.8)));
  } else {
    currentLa = lerp(52, 70, easeOut(seg(t, 5.4, 8.2)));
  }

  const isTooLoud = currentLa > 80;
  const isOverProtected = currentLa < 60;
  const isOptimal = currentLa >= 68 && currentLa <= 75;
  const statusColor = isTooLoud || isOverProtected ? '#DC2626' : isOptimal ? '#16A34A' : '#D97706';

  // Map 100 dB -> y=510, 45 dB -> y=1210
  const yFromDb = (db: number) => lerp(510, 1210, clamp01((100 - db) / 55));
  const markerY = yFromDb(currentLa);

  const cardIn = easeOut(seg(t, 8.0, 9.2));

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#16A34A">
          SELECCIÓN EPA · EVIDENCIA MÓD. 04
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          La Trampa de la
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#16A34A" letterSpacing="-0.025em">
          Sobreprotección
        </text>
      </g>

      {/* Main Meter Card */}
      <g opacity={meterIn}>
        <rect x="64" y="454" width="952" height="850" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />

        {/* Vertical dB Zones Bar */}
        {/* >80 dB Danger High */}
        <rect x="130" y="510" width="96" height={yFromDb(80) - 510} rx="8" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="2" />
        {/* 75-80 Acceptable */}
        <rect x="130" y={yFromDb(80)} width="96" height={yFromDb(75) - yFromDb(80)} fill="#FEF3C7" />
        {/* 68-75 Optimal Green */}
        <rect x="130" y={yFromDb(75)} width="96" height={yFromDb(68) - yFromDb(75)} fill="#DCFCE7" stroke="#16A34A" strokeWidth="3" />
        {/* 60-68 Acceptable */}
        <rect x="130" y={yFromDb(68)} width="96" height={yFromDb(60) - yFromDb(68)} fill="#FEF3C7" />
        {/* <60 Isolation Danger */}
        <rect x="130" y={yFromDb(60)} width="96" height={1210 - yFromDb(60)} rx="8" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="2" />

        {/* Zone Labels Right of Bar */}
        <text x="260" y="590" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="700" fill="#DC2626">
          &gt; 80 dB(A) · Subprotección
        </text>
        <text x="260" y="624" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#6B7280">
          Daño auditivo no controlado
        </text>

        <rect x="252" y={yFromDb(75) - 18} width="716" height={yFromDb(68) - yFromDb(75) + 36} rx="12" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="2" />
        <text x="278" y={yFromDb(72.5)} fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#16A34A">
          68 – 75 dB(A) · ÓPTIMO OPERATIVO
        </text>
        <text x="278" y={yFromDb(69.2)} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fill="#166534">
          Protege la audición y permite oír voces y alarmas
        </text>

        <text x="260" y="1098" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="700" fill="#DC2626">
          &lt; 60 dB(A) · Sobreprotección
        </text>
        <text x="260" y="1134" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#991B1B">
          Aislamiento acústico: riesgo de atropello, grúas y fatiga
        </text>

        {/* Live Animated L'A Pointer */}
        <g transform={`translate(0, ${markerY})`}>
          <line x1="112" y1="0" x2="242" y2="0" stroke={statusColor} strokeWidth="6" strokeLinecap="round" />
          <circle cx="178" cy="0" r="14" fill={statusColor} stroke="#FFFFFF" strokeWidth="4" />
        </g>

        {/* Live Readout Box top-right inside meter card */}
        <rect x="596" y="510" width="372" height="198" rx="14" fill="#F9FAFB" stroke={statusColor} strokeWidth="2.5" />
        <text x="626" y="556" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
          NIVEL EFECTIVO L'A
        </text>
        <text x="626" y="640" fontFamily="JetBrains Mono, monospace" fontSize="68" fontWeight="800" fill={statusColor}>
          {Math.round(currentLa)} dB(A)
        </text>
        <text x="626" y="684" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill={statusColor}>
          {isTooLoud ? 'Riesgo auditivo' : isOverProtected ? 'Aislamiento peligroso' : isOptimal ? 'Rango ideal ISP' : 'Dentro de rango 60–80'}
        </text>
      </g>

      {/* Bottom Rule Quote */}
      <g opacity={cardIn} transform={`translate(0, ${lerp(24, 0, cardIn)})`}>
        <rect x="64" y="1340" width="952" height="276" rx="16" fill="#ECFDF5" stroke="#86EFAC" strokeWidth="2" />
        <rect x="64" y="1340" width="12" height="276" rx="6" fill="#16A34A" />
        <text x="108" y="1406" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#16A34A">
          CRITERIO TÉCNICO OTOTOX
        </text>
        <text x="108" y="1474" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="38" fontWeight="800" fill="#0A1F44">
          “La meta es atenuar lo justo, no lo máximo.”
        </text>
        <text x="108" y="1532" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#374151">
          Motor de Selección EPA prioriza modelos centrados en 70 dB(A).
        </text>
      </g>
    </g>
  );
};
