import React from 'react';
import { easeInOut, easeOut, lerp, seg } from '../../utils/anim';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 07: 82 dB(A) + SOLVENTE · VIGILANCIA PREXOR v4 (15s)
   ============================================================================ */
export const Scene07PrexorVigilancia: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const noiseIn = easeOut(seg(t, 0.7, 1.4));
  const toggleOn = easeOut(seg(t, 3.0, 3.8));
  const ipP = easeInOut(seg(t, 4.2, 6.6));
  const ruleIn = easeOut(seg(t, 7.6, 8.8));

  // Synergy Factor 1.0 -> 2.40; Preventive Index 0.60 -> 1.65
  const factorVal = lerp(1.0, 2.4, toggleOn);
  const ipVal = lerp(0.55, 1.58, ipP);
  const switchX = lerp(840, 906, toggleOn);
  const switchBg = toggleOn > 0.5 ? '#DC2626' : '#CBD5E1';

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#0A1F44">
          PREXOR v4 (RES. EX. E5921/25) · NT N° 156 CAP. 7.2
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          82 dB(A) + Solvente:
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#D97706" letterSpacing="-0.025em">
          Cambia la Vigilancia
        </text>
      </g>

      {/* Step 1: Noise Input Card */}
      <g opacity={noiseIn} transform={`translate(0, ${lerp(24, 0, noiseIn)})`}>
        <rect x="64" y="458" width="952" height="198" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="458" width="10" height="198" rx="5" fill="#D97706" />
        <text x="104" y="510" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#B45309">
          EXPOSICIÓN ACÚSTICA BASE (CRITERIO DE ACCIÓN)
        </text>
        <text x="104" y="576" fontFamily="JetBrains Mono, monospace" fontSize="52" fontWeight="800" fill="#0A1F44">
          82.5 dB(A) · 56% %DRD
        </text>
        <text x="104" y="622" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#4B5563">
          Nivel de Seguimiento I en ausencia de químicos ototóxicos.
        </text>
      </g>

      {/* Step 2: Interactive Ototoxic Switch Card */}
      <g opacity={noiseIn}>
        <rect x="64" y="688" width="952" height="224" rx="16" fill="#FFFFFF" stroke={toggleOn > 0.5 ? '#FCA5A5' : '#E5E7EB'} strokeWidth="2.5" />
        <rect x="64" y="688" width="10" height="224" rx="5" fill={toggleOn > 0.5 ? '#DC2626' : '#9CA3AF'} />
        <text x="104" y="742" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
          MÓDULO 4 · AGENTES OTOTÓXICOS EN PUESTO
        </text>
        <text x="104" y="804" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#111827">
          Presencia de Tolueno / Solvente OTO
        </text>
        <text x="104" y="854" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill={toggleOn > 0.5 ? '#DC2626' : '#6B7280'}>
          {toggleOn > 0.5 ? 'ACTIVO: Factor Sinergia ×' + factorVal.toFixed(2) : 'INACTIVO: Sin agente químico'}
        </text>

        {/* Toggle Switch UI */}
        <rect x="830" y="760" width="144" height="68" rx="34" fill={switchBg} />
        <circle cx={switchX + 34} cy="794" r="26" fill="#FFFFFF" />
        <text x="902" y="864" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={toggleOn > 0.5 ? '#DC2626' : '#6B7280'}>
          {toggleOn > 0.5 ? 'SÍ' : 'NO'}
        </text>
      </g>

      {/* Step 3: Preventive Index Gauge Bar */}
      <g opacity={noiseIn}>
        <rect x="64" y="946" width="952" height="330" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="946" width="10" height="330" rx="5" fill={ipVal >= 1 ? '#DC2626' : '#D97706'} />
        <text x="104" y="1002" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
          ÍNDICE PREVENTIVO SINÉRGICO (MOTOR OTOTOX)
        </text>
        <text x="104" y="1084" fontFamily="JetBrains Mono, monospace" fontSize="72" fontWeight="800" fill={ipVal >= 1 ? '#DC2626' : '#D97706'}>
          {ipVal.toFixed(2)}
        </text>
        <text x="330" y="1076" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="800" fill={ipVal >= 1 ? '#DC2626' : '#B45309'}>
          {ipVal >= 1.0 ? 'Sobreexposición Sinérgica Confirmada' : 'Alerta Preventiva Sinérgica'}
        </text>

        {/* Index Bar Track */}
        <rect x="104" y="1132" width="872" height="34" rx="17" fill="#F3F4F6" />
        <rect
          x="104"
          y="1132"
          width={Math.min(872, (ipVal / 2.2) * 872)}
          height="34"
          rx="17"
          fill={ipVal >= 1.0 ? '#DC2626' : '#D97706'}
        />
        {/* Scale ticks */}
        <text x="104" y="1208" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#16A34A">&lt;0.50 Bajo</text>
        <text x="390" y="1208" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#D97706">0.50 Alerta</text>
        <text x="680" y="1208" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#DC2626">1.00 Confirmado</text>
        <text x="976" y="1208" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#991B1B">≥2.00 Crítico</text>
      </g>

      {/* Step 4: Literal Legal Shift Card */}
      <g opacity={ruleIn} transform={`translate(0, ${lerp(24, 0, ruleIn)})`}>
        <rect x="64" y="1312" width="952" height="304" rx="16" fill="#FEF2F2" stroke="#FECACA" strokeWidth="2" />
        <rect x="64" y="1312" width="12" height="304" rx="6" fill="#DC2626" />
        <text x="108" y="1372" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
          EXIGENCIA NORMATIVA CHILENA (CAP. 7.2 LETRA C)
        </text>
        <text x="108" y="1434" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="34" fontWeight="800" fill="#0A1F44">
          Nivel de Seguimiento I  →  Nivel II
        </text>
        <text x="108" y="1490" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#374151">
          La presencia de ototóxicos laborales aumenta en un grado
        </text>
        <text x="108" y="1530" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#374151">
          la periodicidad de la vigilancia de la salud auditiva (OAL).
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 08: ALTURA (>1000 MSNM) Y TURNOS >8H · D.S. 594 (16s)
   ============================================================================ */
export const Scene08AlturaJornadaDS594: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const baseIn = easeOut(seg(t, 0.7, 1.5));
  const shiftP = easeInOut(seg(t, 2.4, 4.4));
  const altP = easeInOut(seg(t, 4.8, 7.2));
  const resIn = easeOut(seg(t, 7.8, 9.2));

  // Tolueno LPP = 80 ppm / 300 mg/m3
  const hours = Math.round(lerp(8, 12, shiftP));
  const fj = hours > 8 ? (8 / hours) * ((24 - hours) / 16) : 1.0; // 12h -> 0.50!
  const altitude = Math.round(lerp(500, 3800, altP));
  const pressure = 760 * Math.pow(1 - 2.25577e-5 * altitude, 5.25588);
  const fa = altitude > 1000 ? pressure / 760 : 1.0;
  const correctedMg = 300 * fj * fa;

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#EA580C">
          MINERÍA Y TURNOS EXCEPCIONALES · D.S. N° 594 ARTS. 59–64
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          Altura y Turnos &gt;8h:
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#EA580C" letterSpacing="-0.025em">
          Tu LPP Baja Drástico
        </text>
      </g>

      {/* Base Reference Card */}
      <g opacity={baseIn}>
        <rect x="64" y="458" width="952" height="184" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="458" width="10" height="184" rx="5" fill="#0A1F44" />
        <text x="104" y="510" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
          REFERENCIA BASE (8h · NIVEL DEL MAR) · TOLUENO
        </text>
        <text x="104" y="580" fontFamily="JetBrains Mono, monospace" fontSize="48" fontWeight="800" fill="#0A1F44">
          LPP = 80 ppm  (300 mg/m³)
        </text>
      </g>

      {/* Factor 1: Jornada Fj */}
      <g opacity={baseIn}>
        <rect x="64" y="674" width="456" height="330" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="674" width="10" height="330" rx="5" fill="#D97706" />
        <text x="102" y="726" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
          FACTOR JORNADA (Fj)
        </text>
        <text x="102" y="810" fontFamily="JetBrains Mono, monospace" fontSize="64" fontWeight="800" fill="#0A1F44">
          {hours} h/día
        </text>
        <text x="102" y="866" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#D97706">
          Fj = {fj.toFixed(2)}
        </text>
        <text x="102" y="924" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#4B5563">
          (8/h) · ((24 − h)/16)
        </text>
        <rect x="102" y="950" width="380" height="14" rx="7" fill="#E5E7EB" />
        <rect x="102" y="950" width={380 * fj} height="14" rx="7" fill="#D97706" />
      </g>

      {/* Factor 2: Altitud Fa */}
      <g opacity={baseIn}>
        <rect x="560" y="674" width="456" height="330" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="560" y="674" width="10" height="330" rx="5" fill="#EA580C" />
        <text x="598" y="726" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#C2410C">
          FACTOR ALTURA (Fa)
        </text>
        <text x="598" y="810" fontFamily="JetBrains Mono, monospace" fontSize="54" fontWeight="800" fill="#0A1F44">
          {altitude.toLocaleString('es-CL')} m
        </text>
        <text x="598" y="866" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#EA580C">
          Fa = {fa.toFixed(2)}
        </text>
        <text x="598" y="924" fontFamily="JetBrains Mono, monospace" fontSize="19" fill="#4B5563">
          P = {Math.round(pressure)} mmHg (&gt;1000 m)
        </text>
        <rect x="598" y="950" width="380" height="14" rx="7" fill="#E5E7EB" />
        <rect x="598" y="950" width={380 * fa} height="14" rx="7" fill="#EA580C" />
      </g>

      {/* Resulting Corrected Limit Card */}
      <g opacity={baseIn}>
        <rect x="64" y="1038" width="952" height="296" rx="16" fill="#FEF2F2" stroke="#FECACA" strokeWidth="2.5" />
        <rect x="64" y="1038" width="12" height="296" rx="6" fill="#DC2626" />
        <text x="108" y="1094" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#DC2626">
          LPP CORREGIDO EN FAENA (D.S. 594 ART. 62–64)
        </text>
        <text x="108" y="1186" fontFamily="JetBrains Mono, monospace" fontSize="72" fontWeight="800" fill="#991B1B">
          {correctedMg.toFixed(1)} mg/m³
        </text>
        <text x="108" y="1244" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="28" fontWeight="700" fill="#111827">
          Reducción de {Math.round((1 - correctedMg / 300) * 100)}% respecto al valor base (300 mg/m³)
        </text>
        <text x="108" y="1290" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#7F1D1D">
          Un puesto que “cumplía” a nivel del mar queda sobreexpuesto en altura.
        </text>
      </g>

      {/* Bottom Auto-Calculation Note */}
      <g opacity={resIn} transform={`translate(0, ${lerp(24, 0, resIn)})`}>
        <rect x="64" y="1370" width="952" height="246" rx="16" fill="#ECFDF5" stroke="#86EFAC" strokeWidth="2" />
        <rect x="64" y="1370" width="12" height="246" rx="6" fill="#16A34A" />
        <text x="108" y="1434" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="32" fontWeight="800" fill="#166534">
          Cálculo automático integrado en Ototox
        </text>
        <text x="108" y="1490" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#15803D">
          Ingresa altitud (msnm), presión mmHg o turno &gt; 8h / 45–48h sem
        </text>
        <text x="108" y="1534" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#15803D">
          y obtén LPP corregido con redondeo reglamentario a 2 decimales.
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 09: LO QUE LA AUDIOMETRÍA COMÚN NO VE · HFA / OAE / BAEP (15s)
   ============================================================================ */
export const Scene09AudiometriaHFA: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const convDraw = easeOut(seg(t, 0.9, 3.2));
  const hfaDraw = easeOut(seg(t, 3.8, 6.4));
  const bioIn = easeOut(seg(t, 7.2, 8.8));

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#0284C7">
          EVIDENCIA MÓD. 06 · DESCUBRIMIENTOS MÉDICOS
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          Lo Que la Audiometría
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0284C7" letterSpacing="-0.025em">
          Común No Ve a Tiempo
        </text>
      </g>

      {/* Audiogram Split Chart Card */}
      <g opacity={hIn}>
        <rect x="64" y="458" width="952" height="636" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <text x="104" y="512" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="800" fill="#0A1F44">
          Audiometría Tonal (0.5–8 kHz) vs. Alta Frecuencia (9–20 kHz)
        </text>

        {/* Highlighted Hidden HFA Zone */}
        <rect x="616" y="544" width="356" height="456" rx="12" fill="#FEF2F2" stroke="#FECACA" strokeWidth="2" opacity={hfaDraw} />
        <text x="794" y="586" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="800" fill="#DC2626" opacity={hfaDraw}>
          ZONA OCULTA: HFA 9–20 kHz
        </text>

        {/* Gridlines (0 dB to 60 dB HL) */}
        {[610, 690, 770, 850, 930].map((yPos, idx) => (
          <g key={yPos}>
            <line x1="126" y1={yPos} x2="964" y2={yPos} stroke="#E5E7EB" strokeWidth="1.5" />
            <text x="112" y={yPos + 6} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="18" fill="#9CA3AF">
              {idx * 15}
            </text>
          </g>
        ))}

        {/* Normal 25 dB threshold */}
        <line x1="126" y1="742" x2="964" y2="742" stroke="#16A34A" strokeWidth="2" strokeDasharray="8 6" />
        <text x="140" y="730" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="700" fill="#16A34A">
          UMBRAL NORMAL (≤ 25 dB HL)
        </text>

        {/* Conventional curve (flat/normal up to 8 kHz) */}
        <path
          d="M 164 650 L 254 662 L 344 654 L 434 676 L 524 684 L 598 704"
          fill="none"
          stroke="#0A1F44"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="600"
          strokeDashoffset={600 * (1 - convDraw)}
        />

        {/* HFA drop curve (9 to 20 kHz!) */}
        <path
          d="M 598 704 L 686 792 L 774 868 L 862 918 L 944 948"
          fill="none"
          stroke="#DC2626"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="500"
          strokeDashoffset={500 * (1 - hfaDraw)}
        />

        {/* X Axis Frequencies */}
        {[
          { l: '0.5k', x: 164 },
          { l: '1k', x: 254 },
          { l: '2k', x: 344 },
          { l: '4k', x: 434 },
          { l: '8k', x: 598 },
          { l: '12k', x: 774 },
          { l: '16k', x: 862 },
          { l: '20k', x: 944 },
        ].map((f) => (
          <text
            key={f.l}
            x={f.x}
            y="1044"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="19"
            fontWeight="700"
            fill={f.x > 600 ? '#DC2626' : '#4B5563'}
          >
            {f.l}
          </text>
        ))}

        <text x="360" y="616" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fontWeight="800" fill="#16A34A" opacity={convDraw}>
          “Normal” en examen estándar
        </text>
      </g>

      {/* 3 Early Detection Biomarker Cards */}
      <g opacity={bioIn} transform={`translate(0, ${lerp(24, 0, bioIn)})`}>
        <rect x="64" y="1126" width="952" height="148" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="1126" width="10" height="148" rx="5" fill="#D97706" />
        <text x="104" y="1178" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#B45309">
          1. OAE (Otoemisiones Acústicas)
        </text>
        <text x="104" y="1226" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#374151">
          Detecta daño temprano en células ciliadas externas antes de perder audición clínica.
        </text>

        <rect x="64" y="1296" width="952" height="148" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="1296" width="10" height="148" rx="5" fill="#0A1F44" />
        <text x="104" y="1348" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#0A1F44">
          2. BAEP / ABR (Potenciales Evocados)
        </text>
        <text x="104" y="1396" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#374151">
          Evalúa daño retrococlear y vía central (Plomo, Monóxido de Carbono, Hg).
        </text>

        <rect x="64" y="1466" width="952" height="148" rx="14" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="2" />
        <rect x="64" y="1466" width="10" height="148" rx="5" fill="#EA580C" />
        <text x="104" y="1518" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="800" fill="#C2410C">
          3. Biomonitoreo (ROS · Micronúcleos · BEI)
        </text>
        <text x="104" y="1566" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#7C2D12">
          Respaldado en 27 fuentes y 49 citas literales en Evidencia y Fuentes.
        </text>
      </g>
    </g>
  );
};
