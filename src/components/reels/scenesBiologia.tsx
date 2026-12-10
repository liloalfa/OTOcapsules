import React from 'react';
import { clamp01, easeOut, lerp, lerpColor, seg } from '../../utils/anim';
import type { SceneProps } from './scenesMitos';

/* ============================================================================
   REEL 05: EL OÍDO NO ES SOLO UN MICRÓFONO · EFECTO BOMBA (16s)
   ============================================================================ */
export const Scene05EfectoBomba: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const mechIn = easeOut(seg(t, 0.8, 1.6));
  const chemIn = easeOut(seg(t, 3.0, 4.0));
  const boomIn = easeOut(seg(t, 6.2, 7.6));
  const targetSplit = easeOut(seg(t, 9.0, 10.4));

  const shake = t > 1.2 && t < 8.5 ? Math.sin(t * 28) * 5 : 0;
  const cellColor = lerpColor('#16A34A', '#DC2626', boomIn);

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#D97706">
          RUTA EDUCATIVA · LÁMINAS 1 A 3
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          El Oído No Es Solo
        </text>
        <text x="64" y="414" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#D97706" letterSpacing="-0.025em">
          un Micrófono
        </text>
      </g>

      {/* Two Attack Vectors Converging on Organ of Corti */}
      <g opacity={mechIn}>
        {/* Attack 1: Mechanical Noise */}
        <rect x="64" y="458" width="456" height="288" rx="16" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="64" y="458" width="10" height="288" rx="5" fill="#0A1F44" />
        <text x="102" y="508" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#0A1F44">
          1. ATAQUE MECÁNICO
        </text>
        <text x="102" y="556" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#111827">
          Ruido Industrial
        </text>
        <text x="102" y="600" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#4B5563">
          Fatiga física y quiebre de
        </text>
        <text x="102" y="632" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#4B5563">
          estereocilios cocleares.
        </text>
        {/* Vibrating Cilia Bars */}
        <g transform={`translate(${102 + shake}, 662)`}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect
              key={i}
              x={i * 34}
              y={0}
              width="14"
              height={46 - (i % 2) * 10}
              rx="7"
              fill="#0A1F44"
              transform={`rotate(${(Math.sin(t * 14 + i) * 10).toFixed(1)}, ${i * 34 + 7}, 46)`}
            />
          ))}
        </g>
      </g>

      {/* Attack 2: Chemical Oxidative Stress */}
      <g opacity={chemIn} transform={`translate(0, ${lerp(24, 0, chemIn)})`}>
        <rect x="560" y="458" width="456" height="288" rx="16" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="2" />
        <rect x="560" y="458" width="10" height="288" rx="5" fill="#D97706" />
        <text x="598" y="508" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
          2. ATAQUE QUÍMICO
        </text>
        <text x="598" y="556" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#78350F">
          Estrés Oxidativo (ROS)
        </text>
        <text x="598" y="600" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#92400E">
          Vía vascular hacia células
        </text>
        <text x="598" y="632" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="23" fill="#92400E">
          ciliadas externas (CCE).
        </text>
        {/* Radical bubbles */}
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx={635 + i * 74}
            cy={685 + Math.sin(t * 5 + i) * 10}
            r="16"
            fill="#F59E0B"
            fillOpacity="0.85"
          />
        ))}
      </g>

      {/* Convergence Arrows */}
      <g opacity={boomIn}>
        <path d="M 292 752 L 460 830" stroke="#0A1F44" strokeWidth="5" strokeDasharray="10 8" />
        <path d="M 788 752 L 620 830" stroke="#D97706" strokeWidth="5" strokeDasharray="10 8" />
      </g>

      {/* Center Card: Efecto Bomba */}
      <g opacity={boomIn} transform={`translate(0, ${lerp(24, 0, boomIn)})`}>
        <rect x="64" y="838" width="952" height="330" rx="16" fill="#FFFFFF" stroke={cellColor} strokeWidth="3" />
        <rect x="64" y="838" width="12" height="330" rx="6" fill={cellColor} />
        <text x="108" y="894" fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="800" fill={cellColor}>
          EFECTO BOMBA · SINERGIA RUIDO + OTOTÓXICO
        </text>
        <text x="108" y="958" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="42" fontWeight="800" fill="#0A1F44">
          Apoptosis Celular Acelerada
        </text>
        <text x="108" y="1014" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fill="#374151">
          El daño combinado supera ampliamente la suma de ambos por separado.
        </text>
        <rect x="108" y="1048" width="864" height="82" rx="12" fill="#FEF2F2" stroke="#FECACA" strokeWidth="1.5" />
        <text x="540" y="1099" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="28" fontWeight="800" fill="#DC2626">
          Factor de Sinergia Ototox: ×1.5 hasta ×2.60
        </text>
      </g>

      {/* Bottom Split: Cóclea (46) vs Vía Central (21) */}
      <g opacity={targetSplit} transform={`translate(0, ${lerp(24, 0, targetSplit)})`}>
        <rect x="64" y="1210" width="456" height="406" rx="16" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="2" />
        <rect x="64" y="1210" width="10" height="406" rx="5" fill="#D97706" />
        <text x="102" y="1264" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#B45309">
          SITIO BLANCO 1 · CÓCLEA
        </text>
        <text x="102" y="1352" fontFamily="JetBrains Mono, monospace" fontSize="74" fontWeight="800" fill="#D97706">
          46
        </text>
        <text x="215" y="1344" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="700" fill="#78350F">
          sustancias
        </text>
        <text x="102" y="1420" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#92400E">
          Solventes aromáticos (Tolueno,
        </text>
        <text x="102" y="1456" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#92400E">
          Xileno, Estireno), aminoglucósidos.
        </text>
        <text x="102" y="1548" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#B45309">
          Color en Ototox: Ámbar #D97706
        </text>

        <rect x="560" y="1210" width="456" height="406" rx="16" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="2" />
        <rect x="560" y="1210" width="10" height="406" rx="5" fill="#0A1F44" />
        <text x="598" y="1264" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#1E3A8A">
          SITIO BLANCO 2 · VÍA CENTRAL
        </text>
        <text x="598" y="1352" fontFamily="JetBrains Mono, monospace" fontSize="74" fontWeight="800" fill="#0A1F44">
          21
        </text>
        <text x="710" y="1344" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fontWeight="700" fill="#1E3A8A">
          sustancias
        </text>
        <text x="598" y="1420" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#1E3A8A">
          Nervio auditivo y tronco cerebral
        </text>
        <text x="598" y="1456" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#1E3A8A">
          (Plomo, Monóxido de Carbono, Hg).
        </text>
        <text x="598" y="1548" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="700" fill="#0A1F44">
          Color en Ototox: Navy #0A1F44
        </text>
      </g>
    </g>
  );
};

/* ============================================================================
   REEL 06: 68 AGENTES CON NOTACIÓN OTO EN CHILE (15s)
   ============================================================================ */
export const Scene06Catalogo68: React.FC<SceneProps> = ({ t }) => {
  const hIn = easeOut(seg(t, 0.1, 0.8));
  const countP = easeOut(seg(t, 0.6, 2.8));
  const countNum = Math.round(lerp(0, 68, countP));
  const synNum = Math.round(lerp(0, 50, countP));

  const rows = [
    {
      name: 'Tolueno',
      cas: 'CAS 108-88-3',
      ds594: 'D.S. 594: 80 ppm · Piel',
      acgih: 'ACGIH: 20 ppm · OTO 2025',
      site: 'Cóclea · Log Kow 2.72',
      color: '#D97706',
      bg: '#FFFBEB',
      delay: 2.5,
    },
    {
      name: 'Estireno',
      cas: 'CAS 100-42-5',
      ds594: 'D.S. 594: 40 ppm · A.4',
      acgih: 'ACGIH: 10 ppm · OTO 2024',
      site: 'Cóclea · Log Kow 2.95',
      color: '#D97706',
      bg: '#FFFBEB',
      delay: 3.6,
    },
    {
      name: 'Monóxido de Carbono',
      cas: 'CAS 630-08-0',
      ds594: 'D.S. 594: 40 ppm (46 mg/m³)',
      acgih: 'ACGIH: 25 ppm · OTO',
      site: 'Vía Central · Asfixiante',
      color: '#0A1F44',
      bg: '#EFF6FF',
      delay: 4.7,
    },
    {
      name: 'Plomo (Compuestos)',
      cas: 'CAS 7439-92-1',
      ds594: 'D.S. 594: 0.05 mg/m³ · A.3',
      acgih: 'ACGIH: 0.05 mg/m³ · OTO',
      site: 'Vía Central · Metal pesado',
      color: '#0A1F44',
      bg: '#EFF6FF',
      delay: 5.8,
    },
    {
      name: 'Cisplatino',
      cas: 'CAS 15663-27-1',
      ds594: 'Protocolo Citostáticos MINSAL',
      acgih: 'Grupo Farmacológico (11)',
      site: 'Cóclea · Log Kow -2.19',
      color: '#EA580C',
      bg: '#FFF7ED',
      delay: 6.9,
    },
  ];

  const footerIn = easeOut(seg(t, 8.2, 9.4));

  return (
    <g>
      <g opacity={hIn} transform={`translate(0, ${lerp(36, 0, hIn)})`}>
        <text x="64" y="278" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" fill="#0A1F44">
          BD OTOTÓXICOS · D.S. N° 594 + ACGIH 2025
        </text>
        <text x="64" y="348" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="54" fontWeight="800" fill="#0A1F44" letterSpacing="-0.025em">
          {countNum} Sustancias Ototóxicas
        </text>
        <text x="64" y="406" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="27" fontWeight="500" fill="#4B5563">
          {synNum} con sinergia comprobada con ruido · Cruce legal directo
        </text>
      </g>

      {/* Substance Cards Stack */}
      {rows.map((r, i) => {
        const p = easeOut(seg(t, r.delay, r.delay + 0.9));
        const y = 446 + i * 194;
        return (
          <g key={r.cas} opacity={p} transform={`translate(0, ${lerp(28, 0, p)})`}>
            <rect x="64" y={y} width="952" height="172" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
            <rect x="64" y={y} width="10" height="172" rx="5" fill={r.color} />

            <text x="104" y={y + 52} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="32" fontWeight="800" fill="#111827">
              {r.name}
            </text>
            <text x="980" y={y + 50} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="700" fill="#6B7280">
              {r.cas}
            </text>

            <text x="104" y={y + 98} fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="600" fill="#0A1F44">
              {r.ds594}
            </text>
            <text x="980" y={y + 98} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="21" fontWeight="600" fill="#4B5563">
              {r.acgih}
            </text>

            <rect x="104" y={y + 118} width="380" height="36" rx="8" fill={r.bg} />
            <text x="122" y={y + 143} fontFamily="JetBrains Mono, monospace" fontSize="19" fontWeight="700" fill={r.color}>
              {r.site}
            </text>
            <text x="980" y={y + 143} textAnchor="end" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="20" fontWeight="700" fill="#16A34A">
              Ver ficha + Química Verde →
            </text>
          </g>
        );
      })}

      {/* Bottom Summary Note */}
      <g opacity={footerIn} transform={`translate(0, ${lerp(20, 0, footerIn)})`}>
        <rect x="64" y="1434" width="952" height="184" rx="16" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="2" />
        <rect x="64" y="1434" width="12" height="184" rx="6" fill="#0A1F44" />
        <text x="108" y="1494" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="29" fontWeight="800" fill="#0A1F44">
          Filtra por categoría, sitio blanco, Log Kow o Anexo 7 PREXOR v4
        </text>
        <text x="108" y="1546" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fill="#1E3A8A">
          Nota: ACGIH es referencial; en Chile rige el D.S. N° 594 y PREXOR v4.
        </text>
      </g>
    </g>
  );
};
