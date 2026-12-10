import React from 'react';
import {
  backOut,
  cameraPush,
  clamp01,
  expoOut,
  flashPulse,
  lerp,
  lerpColor,
  power3In,
  power3InOut,
  seededRng,
  seg,
  springAt,
  springCardCascade,
  typeOnText,
} from '../../utils/anim';
import { CardBorderFlash, SpecularSweep, StudioCursor, VerticalClipTitle } from '../OtoMarks';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 05: EL OÍDO NO ES SOLO UN MICRÓFONO · EFECTO BOMBA (16s)
   Beats: b1 0.4s (No es solo micrófono) · b2 3.2s (Estereocilios + ROS) · b3 6.4s (Efecto Bomba) · b4 9.4s (46 Cóclea · 21 Central)
   ============================================================================ */
export const Scene05EfectoBomba: React.FC<SceneProps> = ({ t }) => {
  const hMask = springAt(t, 0.04);

  // Act 1 (0..3.15s): Macro Organ of Corti Stereocilia + Acoustic Shock
  const act1Card = springCardCascade(t, 0.12);
  const act1Exit = power3In(seg(t, 2.75, 3.15));
  const act1Opacity = clamp01(act1Card.opacity * (1 - act1Exit));
  const macroScale = act1Card.scale * (1 + act1Exit * 0.1);

  // Act 2..4 (3.05..16s): Dual Vectors (45ms cascade) -> Efecto Bomba -> Cóclea vs Vía Central
  const mechCard = springCardCascade(t, 3.05);
  const chemCard = springCardCascade(t, 3.095); // +45ms stagger
  const chemWipe = power3InOut(seg(t, 3.3, 4.1));

  const boomCard = springCardCascade(t, 6.25);
  const cellColor = lerpColor('#D97706', '#DC2626', seg(t, 6.2, 7.2));

  // Split cards with 45ms cascade + simulated cursor click on Cóclea card at 10.65s
  const split1Card = springCardCascade(t, 9.2, 10.65);
  const split2Card = springCardCascade(t, 9.245); // +45ms stagger
  const countCoclea = Math.round(lerp(0, 46, expoOut(seg(t, 9.3, 10.6))));
  const countCentral = Math.round(lerp(0, 21, expoOut(seg(t, 9.6, 10.9))));

  const cursorGlide = power3InOut(seg(t, 9.95, 10.6));
  const cursorX = lerp(520, 390, cursorGlide);
  const cursorY = lerp(1160, 1520, cursorGlide);
  const cursorPressed = t >= 10.65 && t <= 10.86;
  const rippleP = seg(t, 10.68, 11.35);
  const cursorOp = clamp01(springAt(t, 9.85)) * (1 - seg(t, 13.0, 13.4));

  const flash = flashPulse(t, 3.15, 0.22) + flashPulse(t, 6.3, 0.22);
  const sweepP = seg(t, 10.75, 11.9);
  const camScale = cameraPush(t, 3.2, 16.0, 1.0, 1.032);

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

          <rect x="275" y="540" width="530" height="72" rx="14" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
          <text x="540" y="586" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="26" fontWeight="800" fill="#DC2626">
            ✕ NO ES SOLO DAÑO MECÁNICO
          </text>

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
            <rect x="-34" y="286" width="690" height="44" rx="22" fill="#E5E7EB" stroke="#0A1F44" strokeWidth="3" />
          </g>

          <VerticalClipTitle
            id="r05-act1-t"
            x={100}
            y={1216}
            width={880}
            height={60}
            progress={act1Card.titleClipP}
            offsetY={act1Card.titleOffsetY}
          >
            <text x="540" y="1260" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="38" fontWeight="800" fill="#0A1F44">
              Órgano de Corti bajo doble asedio
            </text>
          </VerticalClipTitle>
          <text x="540" y="1320" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fill="#4B5563" opacity={clamp01(act1Card.inner1P)}>
            El ruido fatiga los cilios; los solventes atacan vía sanguínea.
          </text>
        </g>
      )}

      {/* ACT 2..4: DUAL VECTORS -> EFECTO BOMBA -> 46 CÓCLEA / 21 VÍA CENTRAL */}
      <g
        opacity={mechCard.opacity}
        transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}
      >
        {/* Vector 1: Mechanical Noise */}
        <g
          opacity={mechCard.opacity}
          transform={`translate(292, 599) scale(${mechCard.scale.toFixed(4)}) translate(-292, -599) translate(0, ${mechCard.translateY.toFixed(2)})`}
        >
          <rect x="64" y="454" width="456" height="290" rx="16" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
          <text x="98" y="506" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#0A1F44">
            1. ATAQUE MECÁNICO
          </text>
          <VerticalClipTitle
            id="r05-mech-t"
            x={92}
            y={518}
            width={400}
            height={48}
            progress={mechCard.titleClipP}
            offsetY={mechCard.titleOffsetY}
          >
            <text x="98" y="554" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#111827">
              Ruido Industrial
            </text>
          </VerticalClipTitle>
          <text x="98" y="596" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#4B5563" opacity={clamp01(mechCard.inner1P)}>
            Quiebre físico de estereocilios
          </text>
          <g transform="translate(98, 636)" opacity={clamp01(mechCard.inner2P)}>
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

        {/* Vector 2: Chemical Oxidative Stress */}
        <g clipPath="url(#r05-chem-wipe)">
          <g
            opacity={chemCard.opacity}
            transform={`translate(788, 599) scale(${chemCard.scale.toFixed(4)}) translate(-788, -599)`}
          >
            <rect x="560" y="454" width="456" height="290" rx="16" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
            <text x="594" y="506" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
              2. ATAQUE QUÍMICO
            </text>
            <VerticalClipTitle
              id="r05-chem-t"
              x={588}
              y={518}
              width={400}
              height={48}
              progress={chemCard.titleClipP}
              offsetY={chemCard.titleOffsetY}
            >
              <text x="594" y="554" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#78350F">
                Estrés Oxidativo (ROS)
              </text>
            </VerticalClipTitle>
            <text x="594" y="596" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#92400E" opacity={clamp01(chemCard.inner1P)}>
              Radicales libres por vía vascular
            </text>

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
        </g>

        {/* Animated Convergence Streams */}
        <g opacity={seg(t, 5.4, 6.3)}>
          <path d="M 292 746 L 456 814" stroke="#0A1F44" strokeWidth="6" strokeDasharray="12 8" strokeDashoffset={-t * 48} />
          <path d="M 788 746 L 624 814" stroke="#D97706" strokeWidth="6" strokeDasharray="12 8" strokeDashoffset={-t * 48} />
        </g>

        {/* Act 3 Card: EFECTO BOMBA (spring 2% overshoot + 45ms clip-path title) */}
        {boomCard.visible && (
          <g
            opacity={boomCard.opacity}
            transform={`translate(540, 996) scale(${boomCard.scale.toFixed(4)}) translate(-540, -996) translate(0, ${boomCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="818" width="952" height="356" rx="18" fill="#FFFFFF" stroke={cellColor} strokeWidth="3.5" />
            <text x="108" y="876" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={cellColor}>
              EFECTO BOMBA · SINERGIA RUIDO + OTOTÓXICO
            </text>
            <VerticalClipTitle
              id="r05-boom-t"
              x={100}
              y={896}
              width={860}
              height={58}
              progress={boomCard.titleClipP}
              offsetY={boomCard.titleOffsetY}
            >
              <text x="108" y="942" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="42" fontWeight="800" fill="#0A1F44">
                Apoptosis Celular Acelerada
              </text>
            </VerticalClipTitle>
            <text x="108" y="998" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fill="#374151" opacity={clamp01(boomCard.inner1P)}>
              La lesión combinada multiplica la pérdida auditiva irreversible.
            </text>

            <g opacity={clamp01(boomCard.inner2P)}>
              <rect x="104" y="1034" width="872" height="106" rx="14" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
              <text x="140" y="1098" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="800" fill="#991B1B">
                Exposición combinada Ruido + Ototóxicos
              </text>
              <text x="940" y="1098" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="30" fontWeight="800" fill="#DC2626">
                DAÑO ACELERADO
              </text>
            </g>
            <SpecularSweep id="r05-sweep" x={64} y={818} width={952} height={356} rx={18} progress={sweepP} />
          </g>
        )}

        {/* Act 4 Split Cards (45ms cascade + simulated click on Cóclea card -> scale 0.96 + border flash) */}
        {split1Card.visible && (
          <g
            opacity={split1Card.opacity}
            transform={`translate(292, 1412) scale(${split1Card.scale.toFixed(4)}) translate(-292, -1412) translate(0, ${split1Card.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1210" width="456" height="404" rx="16" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
            <VerticalClipTitle
              id="r05-split1-t"
              x={94}
              y={1232}
              width={400}
              height={46}
              progress={split1Card.titleClipP}
              offsetY={split1Card.titleOffsetY}
            >
              <text x="100" y="1264" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#B45309">
                SITIO BLANCO 1 · CÓCLEA
              </text>
            </VerticalClipTitle>
            <g opacity={clamp01(split1Card.inner1P)}>
              <text x="100" y="1358" fontFamily="JetBrains Mono, monospace" fontSize="80" fontWeight="800" fill="#D97706">
                {countCoclea}
              </text>
              <text x="220" y="1348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="700" fill="#78350F">
                sustancias
              </text>
              <text x="100" y="1426" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fontWeight="600" fill="#92400E">
                Tolueno, Xileno, Estireno
              </text>
              <text x="100" y="1462" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fontWeight="600" fill="#92400E">
                y antibióticos aminoglucósidos.
              </text>
              <rect x="100" y="1518" width="380" height="58" rx="10" fill="#FEF3C7" />
              <text x="290" y="1555" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#B45309">
                Daño en células ciliadas
              </text>
            </g>
            <CardBorderFlash x={64} y={1210} width={456} height={404} rx={16} flash={split1Card.borderFlash} color="#F59E0B" />
          </g>
        )}

        {split2Card.visible && (
          <g
            opacity={split2Card.opacity}
            transform={`translate(788, 1412) scale(${split2Card.scale.toFixed(4)}) translate(-788, -1412) translate(0, ${split2Card.translateY.toFixed(2)})`}
          >
            <rect x="560" y="1210" width="456" height="404" rx="16" fill="#EFF6FF" stroke="#0A1F44" strokeWidth="2.5" />
            <VerticalClipTitle
              id="r05-split2-t"
              x={590}
              y={1232}
              width={400}
              height={46}
              progress={split2Card.titleClipP}
              offsetY={split2Card.titleOffsetY}
            >
              <text x="596" y="1264" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#1E3A8A">
                SITIO BLANCO 2 · VÍA CENTRAL
              </text>
            </VerticalClipTitle>
            <g opacity={clamp01(split2Card.inner1P)}>
              <text x="596" y="1358" fontFamily="JetBrains Mono, monospace" fontSize="80" fontWeight="800" fill="#0A1F44">
                {countCentral}
              </text>
              <text x="716" y="1348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="700" fill="#1E3A8A">
                sustancias
              </text>
              <text x="596" y="1426" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fontWeight="600" fill="#1E3A8A">
                Nervio auditivo y tronco
              </text>
              <text x="596" y="1462" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fontWeight="600" fill="#1E3A8A">
                cerebral (Plomo, CO, Hg).
              </text>
              <rect x="596" y="1518" width="380" height="58" rx="10" fill="#DBEAFE" />
              <text x="786" y="1555" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#0A1F44">
                Neurotoxicidad central
              </text>
            </g>
          </g>
        )}

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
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
  const hMask = springAt(t, 0.04);
  const countP = expoOut(seg(t, 0.25, 2.3));
  const countNum = Math.round(lerp(0, 68, countP));
  const synNum = Math.round(lerp(0, 50, countP));

  // Act 1 Ring Card
  const ringCard = springCardCascade(t, 0.14);
  const dockP = power3InOut(seg(t, 2.45, 3.1));
  const ringOpacity = clamp01(ringCard.opacity * (1 - dockP * 1.4));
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
      delay: 2.845,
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
      delay: 5.345,
    },
    {
      name: 'Cisplatino',
      cas: 'CAS 15663-27-1',
      ds594: 'Protocolo Citostáticos MINSAL',
      acgih: 'Grupo Farmacológico (11)',
      site: 'Cóclea · Log Kow -2.19',
      color: '#EA580C',
      bg: '#FFF7ED',
      delay: 5.39,
    },
  ];

  // Act 4: Search Card with 45ms cascade + cursor click triggering scale(0.96) + border flash
  const footerCard = springCardCascade(t, 8.45, 9.95);
  const typed = typeOnText('CAS 108-88-3 · Tolueno', t, 8.6, 18);
  const cursorP = power3InOut(seg(t, 9.2, 9.9));
  const cursorX = lerp(740, 885, cursorP);
  const cursorY = lerp(1460, 1446, cursorP);
  const cursorPressed = t >= 9.95 && t <= 10.18;
  const rippleP = seg(t, 9.98, 10.65);
  const cursorOp = clamp01(springAt(t, 9.0)) * (1 - seg(t, 12.2, 12.6));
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
        <g
          opacity={ringOpacity}
          transform={`translate(540, 984) scale(${ringCard.scale.toFixed(4)}) translate(-540, -984)`}
        >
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
          <VerticalClipTitle
            id="r06-ring-t"
            x={320}
            y={836}
            width={440}
            height={42}
            progress={ringCard.titleClipP}
            offsetY={ringCard.titleOffsetY}
          >
            <text x="540" y="864" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="700" fill="#6B7280">
              AGENTES EN BD
            </text>
          </VerticalClipTitle>

          <g opacity={clamp01(ringCard.inner1P)}>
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
          </g>

          <text x="540" y="1340" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="700" fill="#374151" opacity={clamp01(ringCard.inner2P)}>
            Cruzado con límites chilenos D.S. N° 594 y notación OTO
          </text>
        </g>
      )}

      {/* ACT 2..4 STAGE */}
      <g
        opacity={compactBarOpacity}
        transform={`translate(540, 1020) scale(${camScale.toFixed(4)}) translate(-540, -1020)`}
      >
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

        {/* Substance Cards Stack (Spring 2% overshoot + 45ms vertical clip-path title) */}
        {rows.map((r, i) => {
          const card = springCardCascade(t, r.delay, i === 0 ? 9.95 : undefined);
          const y = 554 + i * 162;
          const isToluenoSelected = i === 0 && t > 9.95;
          return (
            <g
              key={r.cas}
              opacity={card.opacity}
              transform={`translate(540, ${y + 73}) scale(${card.scale.toFixed(4)}) translate(-540, ${-(y + 73)}) translate(0, ${card.translateY.toFixed(2)})`}
            >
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

              <VerticalClipTitle
                id={`r06-row-t-${i}`}
                x={90}
                y={y + 16}
                width={540}
                height={44}
                progress={card.titleClipP}
                offsetY={card.titleOffsetY}
              >
                <text x="96" y={y + 46} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#111827">
                  {r.name}
                </text>
              </VerticalClipTitle>

              <g opacity={clamp01(card.inner1P)}>
                <text x="984" y={y + 44} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#6B7280">
                  {r.cas}
                </text>
                <text x="96" y={y + 86} fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="600" fill="#0A1F44">
                  {r.ds594}
                </text>
                <text x="984" y={y + 86} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="600" fill="#4B5563">
                  {r.acgih}
                </text>
              </g>

              <g opacity={clamp01(card.inner2P)}>
                <rect x="96" y={y + 102} width="350" height="30" rx="8" fill={r.bg} />
                <text x="112" y={y + 123} fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="700" fill={r.color}>
                  {r.site}
                </text>
                <text x="984" y={y + 124} textAnchor="end" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="19" fontWeight="700" fill="#16A34A">
                  Ver ficha + Química Verde →
                </text>
              </g>
              {i === 0 && <CardBorderFlash x={64} y={y} width={952} height={146} rx={14} flash={card.borderFlash} color="#D97706" />}
            </g>
          );
        })}

        {/* Act 4: Interactive Search Type-On + Scale(0.96) + Border Flash */}
        {footerCard.visible && (
          <g
            opacity={footerCard.opacity}
            transform={`translate(540, 1498) scale(${footerCard.scale.toFixed(4)}) translate(-540, -1498) translate(0, ${footerCard.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1380" width="952" height="236" rx="16" fill="#0A1F44" stroke="#16A34A" strokeWidth="2.5" />

            <rect x="96" y="1408" width="664" height="62" rx="12" fill="#FFFFFF" />
            <text x="122" y="1447" fontFamily="JetBrains Mono, monospace" fontSize="23" fontWeight="700" fill="#0A1F44">
              🔍 {typed.visible}
              {typed.showCaret ? '|' : ''}
            </text>
            <rect x="780" y="1408" width="204" height="62" rx="12" fill={t > 9.95 ? '#16A34A' : '#1E3A8A'} />
            <text x="882" y="1447" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill="#FFFFFF">
              Buscar CAS →
            </text>

            <VerticalClipTitle
              id="r06-footer-t"
              x={90}
              y={1492}
              width={880}
              height={46}
              progress={footerCard.titleClipP}
              offsetY={footerCard.titleOffsetY}
            >
              <text x="96" y="1522" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="800" fill="#FFFFFF">
                Filtra por CAS, sitio blanco, Log Kow o Anexo 7 PREXOR v4
              </text>
            </VerticalClipTitle>
            <text x="96" y="1568" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fill="#93C5FD" opacity={clamp01(footerCard.inner1P)}>
              Nota: ACGIH es referencial; en Chile rige el D.S. N° 594 y PREXOR v4.
            </text>
            <SpecularSweep id="r06-sweep" x={64} y={1380} width={952} height={236} rx={16} progress={sweepP} />
            <CardBorderFlash x={64} y={1380} width={952} height={236} rx={16} flash={footerCard.borderFlash} color="#4ADE80" />
          </g>
        )}

        <StudioCursor x={cursorX} y={cursorY} pressed={cursorPressed} rippleP={rippleP} opacity={cursorOp} />
      </g>
    </g>
  );
};
