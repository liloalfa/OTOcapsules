import React from 'react';
import {
  anticipatePop,
  backOut,
  cameraPush,
  clamp01,
  easeInOut,
  easeOut,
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
  typeOnText,
} from '../../utils/anim';
import { SpecularSweep, StudioCursor } from '../OtoMarks';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 05: EL OÍDO NO ES SOLO UN MICRÓFONO · EFECTO BOMBA (16s)
   Beats: b1 0.4s (No es solo micrófono) · b2 3.2s (Estereocilios + ROS) · b3 6.4s (Efecto Bomba ×2.60) · b4 9.4s (46 Cóclea · 21 Central)
   ============================================================================ */
export const Scene05EfectoBomba: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));

  // Act 1 (0..3.15s): Macro Organ of Corti Stereocilia + Acoustic Shock
  const act1Exit = power2In(seg(t, 2.75, 3.15));
  const act1Opacity = clamp01(1 - act1Exit);
  const macroScale = lerp(0.9, 1.0, backOut(seg(t, 0.12, 0.8), 1.4)) * (1 + act1Exit * 0.1);

  // Act 2..4 (3.05..16s): Dual Vectors -> Efecto Bomba -> Cóclea vs Vía Central
  const act2In = expoOut(seg(t, 3.05, 3.7));
  const chemWipe = power3InOut(seg(t, 3.3, 4.1));
  const boom = slamWithShake(t, 6.25, 0.44, 6);
  const synVal = lerp(1.0, 2.6, expoOut(seg(t, 6.5, 8.2)));
  const cellColor = lerpColor('#D97706', '#DC2626', seg(t, 6.2, 7.2));

  const split1 = anticipatePop(t, 9.2, 0.52);
  const split2 = anticipatePop(t, 9.5, 0.52);
  const countCoclea = Math.round(lerp(0, 46, expoOut(seg(t, 9.3, 10.6))));
  const countCentral = Math.round(lerp(0, 21, expoOut(seg(t, 9.6, 10.9))));

  const flash = flashPulse(t, 3.15, 0.22) + flashPulse(t, 6.3, 0.22);
  const sweepP = seg(t, 10.1, 11.3);
  const camScale = cameraPush(t, 3.2, 16.0, 1.0, 1.032);

  // Deterministic ROS radical particles
  const rng = seededRng(505);
  const rosParticles = Array.from({ length: 6 }, (_, i) => ({
    offset: i * 0.16,
    yJitter: (rng() - 0.5) * 26,
    r: 8 + (i % 3) * 3,
  }));

  return (
    <g>
      <defs>
        <clipPath id="r05-hmask">
          <rect x="60" y="250" width="960" height="200" />
        </clipPath>
        <clipPath id="r05-chem-wipe">
          <rect x="550" y="446" width={480 * chemWipe} height="330" />
        </clipPath>
      </defs>

      <g clipPath="url(#r05-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="280" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#D97706">
            RUTA EDUCATIVA · LÁMINAS 1 A 3
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            El Oído No Es Solo
          </text>
          <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#D97706" letterSpacing="-0.025em">
            un Micrófono
          </text>
        </g>
      </g>

      {/* ACT 1: MACRO ORGAN OF CORTI HAIR-CELL BUNDLE (0..3.15s) */}
      {act1Opacity > 0.01 && (
        <g
          opacity={act1Opacity}
          transform={`translate(540, 1010) scale(${macroScale.toFixed(4)}) translate(-540, -1010)`}
        >
          <rect x="64" y="468" width="952" height="1060" rx="24" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />

          {/* Incoming acoustic shockwaves */}
          {[0, 1, 2, 3].map((i) => {
            const p = (t * 1.45 + i * 0.25) % 1;
            const r = lerp(110, 420, p);
            return (
              <circle
                key={i}
                cx="540"
                cy="620"
                r={r}
                fill="none"
                stroke="#0A1F44"
                strokeWidth={lerp(7, 1.5, p)}
                opacity={(1 - p) * 0.28}
              />
            );
          })}

          {/* Crossed-out Microphone Myth Tag */}
          <rect x="275" y="540" width="530" height="72" rx="14" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
          <text x="540" y="586" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#DC2626">
            ✕ NO ES SOLO DAÑO MECÁNICO
          </text>

          {/* Organ of Corti Stereocilia Bundle */}
          <g transform="translate(230, 810)">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
              const h = 150 + (i % 3) * 44;
              const bend = Math.sin(t * 16 + i * 0.65) * 14;
              const x = i * 72;
              return (
                <g key={i} transform={`rotate(${bend.toFixed(1)}, ${x + 18}, 290)`}>
                  <rect
                    x={x}
                    y={290 - h}
                    width="34"
                    height={h}
                    rx="17"
                    fill={i >= 3 && i <= 5 ? '#D97706' : '#0A1F44'}
                  />
                  <circle cx={x + 17} cy={290 - h + 16} r="7" fill="#FFFFFF" opacity="0.45" />
                </g>
              );
            })}
            {/* Cuticular Plate Base */}
            <rect x="-34" y="286" width="690" height="44" rx="22" fill="#E5E7EB" stroke="#0A1F44" strokeWidth="3" />
          </g>

          <text x="540" y="1260" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="38" fontWeight="800" fill="#0A1F44">
            Órgano de Corti bajo doble asedio
          </text>
          <text x="540" y="1320" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fill="#4B5563">
            El ruido fatiga los cilios; los solventes atacan vía sanguínea.
          </text>
        </g>
      )}

      {/* ACT 2..4: DUAL VECTORS -> EFECTO BOMBA -> 46 CÓCLEA / 21 VÍA CENTRAL */}
      <g
        opacity={act2In}
        transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}
      >
        {/* Vector 1: Mechanical Noise */}
        <g transform={`translate(${lerp(-28, 0, act2In)}, 0)`}>
          <rect x="64" y="454" width="456" height="290" rx="16" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
          <text x="98" y="506" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#0A1F44">
            1. ATAQUE MECÁNICO
          </text>
          <text x="98" y="554" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#111827">
            Ruido Industrial
          </text>
          <text x="98" y="596" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#4B5563">
            Quiebre físico de estereocilios
          </text>
          <g transform="translate(98, 636)">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect
                key={i}
                x={i * 42}
                y={8}
                width="16"
                height={52 - (i % 2) * 12}
                rx="8"
                fill="#0A1F44"
                transform={`rotate(${(Math.sin(t * 16 + i * 0.8) * 12).toFixed(1)}, ${i * 42 + 8}, 60)`}
              />
            ))}
          </g>
        </g>

        {/* Vector 2: Chemical Oxidative Stress (Mask Wipe Reveal + Seeded ROS Flow) */}
        <g clipPath="url(#r05-chem-wipe)">
          <rect x="560" y="454" width="456" height="290" rx="16" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="594" y="506" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
            2. ATAQUE QUÍMICO
          </text>
          <text x="594" y="554" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#78350F">
            Estrés Oxidativo (ROS)
          </text>
          <text x="594" y="596" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#92400E">
            Radicales libres por vía vascular
          </text>

          {/* Capillary Stream + ROS Radicals */}
          <rect x="594" y="644" width="388" height="52" rx="26" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          {rosParticles.map((pt, idx) => {
            const p = (t * 0.7 + pt.offset) % 1;
            const px = lerp(614, 962, p);
            const py = 670 + Math.sin(t * 6 + idx) * 8;
            return (
              <circle
                key={idx}
                cx={px}
                cy={py}
                r={pt.r}
                fill={idx % 2 === 0 ? '#DC2626' : '#D97706'}
                opacity={Math.sin(p * Math.PI)}
              />
            );
          })}
        </g>

        {/* Animated Convergence Streams */}
        <g opacity={seg(t, 5.4, 6.3)}>
          <path d="M 292 746 L 456 814" stroke="#0A1F44" strokeWidth="6" strokeDasharray="12 8" strokeDashoffset={-t * 48} />
          <path d="M 788 746 L 624 814" stroke="#D97706" strokeWidth="6" strokeDasharray="12 8" strokeDashoffset={-t * 48} />
        </g>

        {/* Act 3 Slam: EFECTO BOMBA */}
        <g
          opacity={boom.opacity}
          transform={`translate(${540 + boom.shakeX}, ${996 + boom.shakeY}) scale(${boom.scale}) translate(-540, -996)`}
        >
          <rect x="64" y="818" width="952" height="356" rx="18" fill="#FFFFFF" stroke={cellColor} strokeWidth="3.5" />
          <text x="108" y="876" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={cellColor}>
            EFECTO BOMBA · SINERGIA RUIDO + OTOTÓXICO
          </text>
          <text x="108" y="942" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="42" fontWeight="800" fill="#0A1F44">
            Apoptosis Celular Acelerada
          </text>
          <text x="108" y="998" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#374151">
            La lesión combinada multiplica la pérdida auditiva irreversible.
          </text>

          <rect x="104" y="1034" width="872" height="106" rx="14" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
          <text x="140" y="1098" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="800" fill="#991B1B">
            Factor de Sinergia Ototox:
          </text>
          <text x="940" y="1104" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="54" fontWeight="800" fill="#DC2626">
            ×{synVal.toFixed(2)}
          </text>
          <SpecularSweep id="r05-sweep" x={64} y={818} width={952} height={356} rx={18} progress={sweepP} />
        </g>

        {/* Act 4 Split: Cóclea (46) vs Vía Central (21) */}
        <g
          opacity={clamp01(split1 * 2)}
          transform={`translate(292, 1412) scale(${lerp(0.9, 1, split1 || 0)}) translate(-292, -1412)`}
        >
          <rect x="64" y="1210" width="456" height="404" rx="16" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="100" y="1264" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#B45309">
            SITIO BLANCO 1 · CÓCLEA
          </text>
          <text x="100" y="1358" fontFamily="JetBrains Mono, monospace" fontSize="80" fontWeight="800" fill="#D97706">
            {countCoclea}
          </text>
          <text x="220" y="1348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="700" fill="#78350F">
            sustancias
          </text>
          <text x="100" y="1426" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#92400E">
            Solventes aromáticos (Tolueno,
          </text>
          <text x="100" y="1462" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#92400E">
            Xileno, Estireno), aminoglucósidos.
          </text>
          <rect x="100" y="1518" width="380" height="58" rx="10" fill="#FEF3C7" />
          <text x="290" y="1555" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#B45309">
            Ámbar #D97706 en Ototox
          </text>
        </g>

        <g
          opacity={clamp01(split2 * 2)}
          transform={`translate(788, 1412) scale(${lerp(0.9, 1, split2 || 0)}) translate(-788, -1412)`}
        >
          <rect x="560" y="1210" width="456" height="404" rx="16" fill="#EFF6FF" stroke="#0A1F44" strokeWidth="2.5" />
          <text x="596" y="1264" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#1E3A8A">
            SITIO BLANCO 2 · VÍA CENTRAL
          </text>
          <text x="596" y="1358" fontFamily="JetBrains Mono, monospace" fontSize="80" fontWeight="800" fill="#0A1F44">
            {countCentral}
          </text>
          <text x="716" y="1348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="700" fill="#1E3A8A">
            sustancias
          </text>
          <text x="596" y="1426" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#1E3A8A">
            Nervio auditivo y tronco cerebral
          </text>
          <text x="596" y="1462" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#1E3A8A">
            (Plomo, Monóxido de Carbono, Hg).
          </text>
          <rect x="596" y="1518" width="380" height="58" rx="10" fill="#DBEAFE" />
          <text x="786" y="1555" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#0A1F44">
            Navy #0A1F44 en Ototox
          </text>
        </g>
      </g>

      {flash > 0.01 && <rect x="0" y="188" width="1080" height="1480" fill="#FFFFFF" opacity={flash} />}
    </g>
  );
};

/* ============================================================================
   REEL 06: 68 AGENTES CON NOTACIÓN OTO EN CHILE (15s)
   Beats: b1 0.5s (68 agentes) · b2 2.8s (D.S. 594 + Tolueno) · b3 5.6s (CO/Plomo/Cisplatino) · b4 8.6s (Fichas CAS + nota legal)
   ============================================================================ */
export const Scene06Catalogo68: React.FC<SceneProps> = ({ t }) => {
  const hMask = power4Out(seg(t, 0.04, 0.62));
  const countP = expoOut(seg(t, 0.25, 2.3));
  const countNum = Math.round(lerp(0, 68, countP));
  const synNum = Math.round(lerp(0, 50, countP));

  // Act 1 Ring Card smoothly docks upward at 2.45..3.1s
  const dockP = power3InOut(seg(t, 2.45, 3.1));
  const ringOpacity = clamp01(1 - dockP * 1.4);
  const compactBarOpacity = clamp01((dockP - 0.35) / 0.65);

  const ringDraw = expoOut(seg(t, 0.45, 2.1));
  const circ = 2 * Math.PI * 140;

  const rows = [
    {
      name: 'Tolueno',
      cas: 'CAS 108-88-3',
      ds594: 'D.S. 594: 80 ppm · Piel',
      acgih: 'ACGIH: 20 ppm · OTO 2025',
      site: 'Cóclea · Log Kow 2.72',
      color: '#D97706',
      bg: '#FFFBEB',
      delay: 2.8,
    },
    {
      name: 'Estireno',
      cas: 'CAS 100-42-5',
      ds594: 'D.S. 594: 40 ppm · A.4',
      acgih: 'ACGIH: 10 ppm · OTO 2024',
      site: 'Cóclea · Log Kow 2.95',
      color: '#D97706',
      bg: '#FFFBEB',
      delay: 3.45,
    },
    {
      name: 'Monóxido de Carbono',
      cas: 'CAS 630-08-0',
      ds594: 'D.S. 594: 40 ppm (46 mg/m³)',
      acgih: 'ACGIH: 25 ppm · OTO',
      site: 'Vía Central · Asfixiante',
      color: '#0A1F44',
      bg: '#EFF6FF',
      delay: 5.3,
    },
    {
      name: 'Plomo (Compuestos)',
      cas: 'CAS 7439-92-1',
      ds594: 'D.S. 594: 0.05 mg/m³ · A.3',
      acgih: 'ACGIH: 0.05 mg/m³ · OTO',
      site: 'Vía Central · Metal pesado',
      color: '#0A1F44',
      bg: '#EFF6FF',
      delay: 5.85,
    },
    {
      name: 'Cisplatino',
      cas: 'CAS 15663-27-1',
      ds594: 'Protocolo Citostáticos MINSAL',
      acgih: 'Grupo Farmacológico (11)',
      site: 'Cóclea · Log Kow -2.19',
      color: '#EA580C',
      bg: '#FFF7ED',
      delay: 6.4,
    },
  ];

  // Act 4: Type-on CAS Search + Cursor Click + Legal Card
  const footerPop = anticipatePop(t, 8.45, 0.56);
  const typed = typeOnText('CAS 108-88-3 · Tolueno', t, 8.6, 18);
  const cursorP = power3InOut(seg(t, 9.2, 9.95));
  const cursorX = lerp(740, 885, cursorP);
  const cursorY = lerp(1460, 1446, cursorP);
  const cursorPressed = t >= 9.95 && t <= 10.18;
  const rippleP = seg(t, 10.0, 10.6);
  const cursorOp = clamp01(seg(t, 9.0, 9.35)) * (1 - seg(t, 12.2, 12.6));
  const sweepP = seg(t, 10.1, 11.3);
  const camScale = cameraPush(t, 2.8, 15.0, 1.0, 1.028);

  return (
    <g>
      <defs>
        <clipPath id="r06-hmask">
          <rect x="60" y="250" width="960" height="185" />
        </clipPath>
      </defs>

      <g clipPath="url(#r06-hmask)">
        <g transform={`translate(0, ${lerp(90, 0, hMask)})`}>
          <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#0A1F44">
            BD OTOTÓXICOS · D.S. N° 594 + ACGIH 2025
          </text>
          <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
            {countNum} Sustancias Ototóxicas
          </text>
          <text x="64" y="406" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="500" fill="#4B5563">
            {synNum} con sinergia comprobada con ruido · Cruce legal directo
          </text>
        </g>
      </g>

      {/* ACT 1 MACRO: Segmented Ototoxic Breakdown Ring (0..2.8s) */}
      {ringOpacity > 0.01 && (
        <g opacity={ringOpacity}>
          <rect x="64" y="454" width="952" height="1060" rx="22" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2.5" />

          <g transform="translate(540, 820) rotate(-90)">
            <circle cx="0" cy="0" r="140" fill="none" stroke="#F3F4F6" strokeWidth="36" />
            <circle
              cx="0"
              cy="0"
              r="140"
              fill="none"
              stroke="#D97706"
              strokeWidth="36"
              strokeDasharray={`${circ * 0.68 * ringDraw} ${circ}`}
              strokeLinecap="round"
            />
            <circle
              cx="0"
              cy="0"
              r="140"
              fill="none"
              stroke="#0A1F44"
              strokeWidth="36"
              strokeDasharray={`${circ * 0.3 * ringDraw} ${circ}`}
              strokeDashoffset={-circ * 0.69 * ringDraw}
              strokeLinecap="round"
            />
          </g>

          <text x="540" y="818" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="92" fontWeight="800" fill="#0A1F44">
            {countNum}
          </text>
          <text x="540" y="864" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="700" fill="#6B7280">
            AGENTES EN BD
          </text>

          {/* Breakdown legend tiles */}
          <rect x="128" y="1080" width="380" height="140" rx="16" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2" />
          <text x="164" y="1142" fontFamily="JetBrains Mono, monospace" fontSize="46" fontWeight="800" fill="#D97706">
            46 Cóclea
          </text>
          <text x="164" y="1186" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#92400E">
            Solventes · Aminoglucósidos
          </text>

          <rect x="572" y="1080" width="380" height="140" rx="16" fill="#EFF6FF" stroke="#0A1F44" strokeWidth="2" />
          <text x="608" y="1142" fontFamily="JetBrains Mono, monospace" fontSize="46" fontWeight="800" fill="#0A1F44">
            21 Central
          </text>
          <text x="608" y="1186" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#1E3A8A">
            Metales · Gases asfixiantes
          </text>

          <text x="540" y="1340" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="700" fill="#374151">
            Cruzado con límites chilenos D.S. N° 594 y notación OTO
          </text>
        </g>
      )}

      {/* ACT 2..4 STAGE */}
      <g
        opacity={compactBarOpacity}
        transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}
      >
        {/* Docked Summary Ribbon */}
        <rect x="64" y="446" width="952" height="86" rx="14" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2" />
        <text x="96" y="498" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#0A1F44">
          68 FICHAS TÉCNICAS
        </text>
        <text x="380" y="498" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="700" fill="#D97706">
          · 46 CÓCLEA
        </text>
        <text x="570" y="498" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="700" fill="#1E3A8A">
          · 21 VÍA CENTRAL
        </text>
        <text x="984" y="498" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill="#16A34A">
          50 SINERGIA
        </text>

        {/* Substance Cards Stack */}
        {rows.map((r, i) => {
          const p = expoOut(seg(t, r.delay, r.delay + 0.72));
          const y = 554 + i * 162;
          const isToluenoSelected = i === 0 && t > 9.95;
          return (
            <g key={r.cas} opacity={p} transform={`translate(${lerp(-24, 0, p)}, ${lerp(22, 0, p)})`}>
              <rect
                x="64"
                y={y}
                width="952"
                height="146"
                rx="14"
                fill={isToluenoSelected ? '#FFFBEB' : '#FFFFFF'}
                stroke={isToluenoSelected ? '#D97706' : '#E5E7EB'}
                strokeWidth={isToluenoSelected ? '3' : '2'}
              />

              <text x="96" y={y + 46} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#111827">
                {r.name}
              </text>
              <text x="984" y={y + 44} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
                {r.cas}
              </text>

              <text x="96" y={y + 86} fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="600" fill="#0A1F44">
                {r.ds594}
              </text>
              <text x="984" y={y + 86} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="600" fill="#4B5563">
                {r.acgih}
              </text>

              <rect x="96" y={y + 102} width="350" height="30" rx="8" fill={r.bg} />
              <text x="112" y={y + 123} fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="700" fill={r.color}>
                {r.site}
              </text>
              <text x="984" y={y + 124} textAnchor="end" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="19" fontWeight="700" fill="#16A34A">
                Ver ficha + Química Verde →
              </text>
            </g>
          );
        })}

        {/* Act 4: Interactive Search Type-On + Legal Note */}
        <g
          opacity={clamp01(footerPop * 2)}
          transform={`translate(540, 1496) scale(${lerp(0.92, 1, footerPop || 0)}) translate(-540, -1496)`}
        >
          <rect x="64" y="1380" width="952" height="236" rx="16" fill="#0A1F44" stroke="#16A34A" strokeWidth="2.5" />

          {/* Search bar with type-on */}
          <rect x="96" y="1408" width="664" height="62" rx="12" fill="#FFFFFF" />
          <text x="122" y="1447" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#0A1F44">
            🔍 {typed.visible}
            {typed.showCaret ? '|' : ''}
          </text>
          <rect x="780" y="1408" width="204" height="62" rx="12" fill={t > 9.95 ? '#16A34A' : '#1E3A8A'} />
          <text x="882" y="1447" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill="#FFFFFF">
            Buscar CAS →
          </text>

          <text x="96" y="1522" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="800" fill="#FFFFFF">
            Filtra por CAS, sitio blanco, Log Kow o Anexo 7 PREXOR v4
          </text>
          <text x="96" y="1568" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#93C5FD">
            Nota: ACGIH es referencial; en Chile rige el D.S. N° 594 y PREXOR v4.
          </text>
          <SpecularSweep id="r06-sweep" x={64} y={1380} width={952} height={236} rx={16} progress={sweepP} />
        </g>

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>
    </g>
  );
};
