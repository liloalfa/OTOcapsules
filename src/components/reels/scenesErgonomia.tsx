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
import type { ErgoReelMeta } from '../../data/ergonomia';
import {
  CardBorderFlash,
  SpecularSweep,
  StudioCursor,
} from '../OtoMarks';

export interface ErgoSceneProps {
  t: number;
  reel: ErgoReelMeta;
}

/* ============================================================================
   REEL 51: TMERT V3 · REQUISITO LEGAL DEL EXPERTO (CURSO 20H Y ALCANCE) (29s)
   Acts:
     Act 1 (0.0 .. 7.5s)   · ¿Basta el título profesional para iniciar TMERT V3? NO: 20h obligatorio.
     Act 2 (7.3 .. 15.0s)  · Curso 20h (50% teo / 50% prác, vigencia 5 años, OAL / Univ / ISP).
     Act 3 (14.8 .. 22.0s) · Alcance del Experto con 20h: Caracterización, Id. Inicial, Id. Avanzada.
     Act 4 (21.8 .. 29.0s) · Frontera con el Ergónomo OAL (Posgrado + 40h) -> consultoria-sso.cl
   ============================================================================ */
export const Scene51Tmert20hLegal: React.FC<{ t: number }> = ({ t }) => {
  const hMask = springAt(t, 0.05);
  const actIdx = t < 7.4 ? 0 : t < 14.9 ? 1 : t < 21.9 ? 2 : 3;

  const act1Op = windowOpacity(t, 0.05, 0.35, 7.22, 7.5);
  const act2Op = windowOpacity(t, 7.32, 7.62, 14.72, 15.0);
  const act3Op = windowOpacity(t, 14.82, 15.12, 21.72, 22.0);
  const act4Op = windowOpacity(t, 21.82, 22.12, 30.0, 30.5);

  const flash1 = flashPulse(t, 7.35, 0.22);
  const flash2 = flashPulse(t, 14.9, 0.22);
  const flash3 = flashPulse(t, 21.9, 0.22);

  const cam1 = cameraPush(t, 0.2, 7.4, 1.0, 1.022);
  const cam2 = cameraPush(t, 7.4, 14.9, 1.0, 1.022);
  const cam3 = cameraPush(t, 14.9, 21.9, 1.0, 1.022);
  const cam4 = cameraPush(t, 21.9, 29.0, 1.0, 1.024);

  // Act 1
  const a1Title = springCardCascade(t, 0.22);
  const a1BoxNo = springCardCascade(t, 0.65, 2.3);
  const a1BoxYes = springCardCascade(t, 1.85);
  const a1Bottom = springCardCascade(t, 2.75);

  const c1Glide = power3InOut(seg(t, 1.45, 2.25));
  const c1X = lerp(290, 790, c1Glide);
  const c1Y = lerp(700, 660, c1Glide);
  const c1Pressed = t >= 2.3 && t <= 2.52;
  const c1Op = act1Op * clamp01(springAt(t, 1.35)) * (1 - seg(t, 3.4, 3.8));

  // Act 2
  const a2Prp20 = springCardCascade(t, 7.42);
  const split20P = expoOut(seg(t, 8.2, 9.4));

  // Act 3
  const a3Scope = springCardCascade(t, 14.92);

  // Act 4
  const a4Ergo = springCardCascade(t, 21.95, 23.3);
  const a4Cta = springCardCascade(t, 24.4);
  const sweep4P = seg(t, 23.6, 24.9);

  const stepTabs = [
    { label: '01 · ¿BASTA TÍTULO?', x: 64 },
    { label: '02 · CURSO 20H', x: 304 },
    { label: '03 · HASTA QUÉ ETAPA', x: 544 },
    { label: '04 · ERGÓNOMO OAL', x: 784 },
  ];

  return (
    <g>
      <defs>
        <clipPath id="r51-hmask">
          <rect x="56" y="210" width="968" height="170" />
        </clipPath>
      </defs>

      {/* Persistent Editorial Header */}
      <g clipPath="url(#r51-hmask)">
        <g transform={`translate(0, ${lerp(75, 0, hMask).toFixed(2)})`}>
          <text
            x="64"
            y="246"
            fontFamily="JetBrains Mono, monospace"
            fontSize="20"
            fontWeight="700"
            fill="#0D9488"
          >
            TMERT V3 (RES. EX. N° 1.697) · REQUISITO LEGAL PRP
          </text>
          <text
            x="64"
            y="306"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="47"
            fontWeight="800"
            fill="#0A1F44"
            letterSpacing="-0.025em"
          >
            ¿Basta tu Título de PRP
          </text>
          <text
            x="64"
            y="362"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="47"
            fontWeight="800"
            fill="#0D9488"
            letterSpacing="-0.025em"
          >
            para Aplicar el TMERT V3?
          </text>
        </g>
      </g>

      {/* Persistent 4-Act Stepper */}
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
                fill={isActive ? '#0A1F44' : isPast ? '#CCFBF1' : '#FFFFFF'}
                stroke={isActive ? '#0A1F44' : isPast ? '#0D9488' : '#E5E7EB'}
                strokeWidth="2"
              />
              <text
                x="116"
                y="26"
                textAnchor="middle"
                fontFamily="JetBrains Mono, monospace"
                fontSize="15.5"
                fontWeight="700"
                fill={isActive ? '#FFFFFF' : isPast ? '#0F766E' : '#6B7280'}
              >
                {tab.label}
              </text>
            </g>
          );
        })}
      </g>

      {/* ====================================================================
          ACT 1: ¿BASTA EL TÍTULO PROFESIONAL? RESPUESTA: NO
         ==================================================================== */}
      {act1Op > 0.01 && (
        <g
          opacity={act1Op}
          transform={`translate(540, 1020) scale(${cam1.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Question Banner */}
          <g
            opacity={a1Title.opacity}
            transform={`translate(540, 526) scale(${a1Title.scale.toFixed(4)}) translate(-540, -526) translate(0, ${a1Title.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="164"
              rx="16"
              fill="#0A1F44"
              stroke="#0D9488"
              strokeWidth="2.5"
            />
            <text
              x="104"
              y="490"
              fontFamily="JetBrains Mono, monospace"
              fontSize="19"
              fontWeight="700"
              fill="#5EEAD4"
            >
              DUDA LEGAL CLAVE ANTE FISCALIZACIÓN
            </text>
            <text
              x="104"
              y="538"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="31"
              fontWeight="800"
              fill="#FFFFFF"
            >
              ¿Es obligatorio el curso de 20 horas para
            </text>
            <text
              x="104"
              y="578"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="31"
              fontWeight="800"
              fill="#5EEAD4"
            >
              caracterizar e identificar inicialmente?
            </text>
          </g>

          {/* Left Box: Solo Título -> NO */}
          <g
            opacity={a1BoxNo.opacity}
            transform={`translate(295, 749) scale(${a1BoxNo.scale.toFixed(4)}) translate(-295, -749) translate(0, ${a1BoxNo.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="624"
              width="462"
              height="250"
              rx="16"
              fill="#FEF2F2"
              stroke="#DC2626"
              strokeWidth="3"
            />
            <text
              x="96"
              y="668"
              fontFamily="JetBrains Mono, monospace"
              fontSize="19"
              fontWeight="800"
              fill="#DC2626"
            >
              ¿BASTA SOLO EL TÍTULO?
            </text>
            <text
              x="96"
              y="754"
              fontFamily="JetBrains Mono, monospace"
              fontSize="72"
              fontWeight="800"
              fill="#DC2626"
            >
              NO ❌
            </text>
            <text
              x="96"
              y="816"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="22"
              fontWeight="700"
              fill="#991B1B"
            >
              Sin respaldo técnico legal.
            </text>
            <CardBorderFlash
              x={64}
              y={624}
              width={462}
              height={250}
              rx={16}
              flash={a1BoxNo.borderFlash}
              color="#DC2626"
            />
          </g>

          {/* Right Box: Curso 20h -> SÍ */}
          <g
            opacity={a1BoxYes.opacity}
            transform={`translate(785, 749) scale(${a1BoxYes.scale.toFixed(4)}) translate(-785, -749) translate(0, ${a1BoxYes.translateY.toFixed(2)})`}
          >
            <rect
              x="554"
              y="624"
              width="462"
              height="250"
              rx="16"
              fill="#F0FDFA"
              stroke="#0D9488"
              strokeWidth="3"
            />
            <text
              x="586"
              y="668"
              fontFamily="JetBrains Mono, monospace"
              fontSize="19"
              fontWeight="800"
              fill="#0F766E"
            >
              REQUISITO OBLIGATORIO
            </text>
            <text
              x="586"
              y="752"
              fontFamily="JetBrains Mono, monospace"
              fontSize="56"
              fontWeight="800"
              fill="#0D9488"
            >
              CURSO 20h
            </text>
            <text
              x="586"
              y="816"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="22"
              fontWeight="700"
              fill="#0F766E"
            >
              Exigido al experto SST.
            </text>
            <CardBorderFlash
              x={554}
              y={624}
              width={462}
              height={250}
              rx={16}
              flash={a1BoxYes.borderFlash}
              color="#0D9488"
            />
          </g>

          {/* Bottom Explanatory Card */}
          <g
            opacity={a1Bottom.opacity}
            transform={`translate(540, 1082) scale(${a1Bottom.scale.toFixed(4)}) translate(-540, -1082) translate(0, ${a1Bottom.translateY.toFixed(2)})`}
          >
            <rect x="64" y="896" width="952" height="372" rx="16" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="2.5" />
            <text
              x="104"
              y="950"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="800"
              fill="#DC2626"
            >
              ¿QUÉ PASA SI NO TIENES EL CURSO DE 20 HORAS?
            </text>
            <text
              x="104"
              y="1012"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="28"
              fontWeight="800"
              fill="#0A1F44"
            >
              No cuentas con competencias acreditadas para
            </text>
            <text
              x="104"
              y="1054"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="28"
              fontWeight="800"
              fill="#0A1F44"
            >
              liderar ni validar técnicamente la gestión del
            </text>
            <text
              x="104"
              y="1102"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="28"
              fontWeight="800"
              fill="#0D9488"
            >
              Protocolo TMERT V3 ante la Autoridad Sanitaria
            </text>
            <text
              x="104"
              y="1166"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="24"
              fontWeight="600"
              fill="#4B5563"
            >
              (SEREMI de Salud) ni ante la Inspección del Trabajo
            </text>
            <text
              x="104"
              y="1204"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="24"
              fontWeight="600"
              fill="#4B5563"
            >
              o tu Organismo Administrador (OAL).
            </text>
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 2: EL CURSO DE 20 HORAS OBLIGATORIO PARA EL PRP
         ==================================================================== */}
      {act2Op > 0.01 && (
        <g
          opacity={act2Op}
          transform={`translate(540, 1020) scale(${cam2.toFixed(4)}) translate(-540, -1020)`}
        >
          <g
            opacity={a2Prp20.opacity}
            transform={`translate(540, 856) scale(${a2Prp20.scale.toFixed(4)}) translate(-540, -856) translate(0, ${a2Prp20.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="824"
              rx="18"
              fill="#0A1F44"
              stroke="#0D9488"
              strokeWidth="3"
            />
            <text
              x="104"
              y="502"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="800"
              fill="#5EEAD4"
            >
              FORMACIÓN MÍNIMA EXIGIDA AL EXPERTO SST
            </text>
            <text
              x="104"
              y="592"
              fontFamily="JetBrains Mono, monospace"
              fontSize="80"
              fontWeight="800"
              fill="#FFFFFF"
            >
              20 HORAS
            </text>
            <rect x="580" y="524" width="396" height="72" rx="12" fill="#CCFBF1" />
            <text
              x="778"
              y="568"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="25"
              fontWeight="800"
              fill="#0F766E"
            >
              VIGENCIA: 5 AÑOS
            </text>

            {/* Split 50/50 bar */}
            <rect x="104" y="638" width="872" height="64" rx="12" fill="#132D5E" />
            <rect
              x="104"
              y="638"
              width={Math.max(12, 434 * split20P)}
              height="64"
              rx="12"
              fill="#0D9488"
            />
            <rect
              x={542}
              y="638"
              width={Math.max(12, 434 * split20P)}
              height="64"
              rx="12"
              fill="#0284C7"
            />
            <text
              x="321"
              y="678"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="22"
              fontWeight="800"
              fill="#FFFFFF"
            >
              50% TEÓRICO (10h)
            </text>
            <text
              x="759"
              y="678"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="22"
              fontWeight="800"
              fill="#FFFFFF"
            >
              50% PRÁCTICO (10h)
            </text>

            {/* SVG <g> rows (pure SVG, zero HTML elements) */}
            <g transform="translate(104, 736)">
              {[
                { title: 'Impartido por OAL, Universidades o ISP', sub: 'Entidades acreditadas por la normativa vigente' },
                { title: 'Modalidad presencial o b-learning', sub: 'Mitad teoría y mitad práctica evaluada' },
                { title: 'Acreditación válida ante SEREMI y DT', sub: 'Respaldo técnico legal para liderar el TMERT V3' },
              ].map((feat, idx) => (
                <g key={feat.title} transform={`translate(0, ${idx * 144})`}>
                  <rect x="0" y="0" width="872" height="122" rx="12" fill="#132D5E" stroke="#1E3A8A" strokeWidth="1.5" />
                  <circle cx="42" cy="61" r="16" fill="#0D9488" />
                  <text
                    x="42"
                    y="69"
                    textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="20"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    ✓
                  </text>
                  <text
                    x="80"
                    y="52"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="27"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {feat.title}
                  </text>
                  <text
                    x="80"
                    y="90"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="21"
                    fontWeight="500"
                    fill="#CBD5E1"
                  >
                    {feat.sub}
                  </text>
                </g>
              ))}
            </g>

            <CardBorderFlash
              x={64}
              y={444}
              width={952}
              height={824}
              rx={18}
              flash={a2Prp20.borderFlash}
              color="#5EEAD4"
            />
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 3: ¿HASTA QUÉ ETAPA LLEGA EL EXPERTO CON 20 HORAS?
         ==================================================================== */}
      {act3Op > 0.01 && (
        <g
          opacity={act3Op}
          transform={`translate(540, 1020) scale(${cam3.toFixed(4)}) translate(-540, -1020)`}
        >
          <g
            opacity={a3Scope.opacity}
            transform={`translate(540, 856) scale(${a3Scope.scale.toFixed(4)}) translate(-540, -856) translate(0, ${a3Scope.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="824"
              rx="18"
              fill="#FFFFFF"
              stroke="#0A1F44"
              strokeWidth="3"
            />
            <text
              x="104"
              y="502"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="800"
              fill="#0D9488"
            >
              ALCANCE LEGAL DEL EXPERTO CON CURSO 20H
            </text>
            <text
              x="104"
              y="562"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="36"
              fontWeight="800"
              fill="#0A1F44"
            >
              ¿Hasta qué etapa estás habilitado?
            </text>
            <text
              x="104"
              y="606"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="23"
              fontWeight="600"
              fill="#4B5563"
            >
              Con 20h aprobadas ejecutas estas tres primeras etapas:
            </text>

            {[
              {
                badge: 'ETAPA 1',
                title: 'Caracterización de puestos',
                sub: 'Levantamiento inicial de tareas junto al equipo',
              },
              {
                badge: 'ETAPA 2',
                title: 'Identificación Inicial',
                sub: 'Detección temprana de factores de riesgo TMERT',
              },
              {
                badge: 'ETAPA 3',
                title: 'Identificación Avanzada',
                sub: 'Medianas/grandes; micro y pequeñas junto al OAL',
              },
            ].map((stage, idx) => {
              const my = 656 + idx * 184;
              return (
                <g key={stage.badge} transform={`translate(104, ${my})`}>
                  <rect x="0" y="0" width="872" height="156" rx="14" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.5" />
                  <rect x="24" y="28" width="136" height="100" rx="10" fill="#0A1F44" />
                  <text
                    x="92"
                    y="86"
                    textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="21"
                    fontWeight="800"
                    fill="#5EEAD4"
                  >
                    {stage.badge}
                  </text>
                  <text
                    x="184"
                    y="66"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="29"
                    fontWeight="800"
                    fill="#0A1F44"
                  >
                    {stage.title}
                  </text>
                  <text
                    x="184"
                    y="108"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="22"
                    fontWeight="600"
                    fill="#0F766E"
                  >
                    {stage.sub}
                  </text>
                </g>
              );
            })}

            <CardBorderFlash
              x={64}
              y={444}
              width={952}
              height={824}
              rx={18}
              flash={a3Scope.borderFlash}
              color="#0D9488"
            />
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 4: FRONTERA DEL ERGÓNOMO DEL OAL -> CONSULTORIA-SSO.CL
         ==================================================================== */}
      {act4Op > 0.01 && (
        <g
          opacity={act4Op}
          transform={`translate(540, 1020) scale(${cam4.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Card: Ergónomo del OAL */}
          <g
            opacity={a4Ergo.opacity}
            transform={`translate(540, 654) scale(${a4Ergo.scale.toFixed(4)}) translate(-540, -654) translate(0, ${a4Ergo.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="420"
              rx="18"
              fill="#0A1F44"
              stroke="#0D9488"
              strokeWidth="3"
            />
            <text
              x="104"
              y="498"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="800"
              fill="#5EEAD4"
            >
              ¿CUÁNDO ENTRA EL ERGÓNOMO DEL OAL?
            </text>
            <text
              x="104"
              y="550"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="33"
              fontWeight="800"
              fill="#FFFFFF"
            >
              Evaluación Inicial y Evaluación Avanzada
            </text>
            <text
              x="104"
              y="590"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="22"
              fontWeight="500"
              fill="#CBD5E1"
            >
              Si persisten condiciones críticas (OCRA, NIOSH, REBA, MAC):
            </text>

            {/* Left requirement */}
            <g transform="translate(104, 622)">
              <rect x="0" y="0" width="424" height="206" rx="14" fill="#132D5E" stroke="#38BDF8" strokeWidth="2" />
              <text x="28" y="46" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#38BDF8">
                POSGRADO EXIGIDO
              </text>
              <text x="28" y="102" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#FFFFFF">
                Diplomado o Magíster
              </text>
              <text x="28" y="144" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="600" fill="#BAE6FD">
                en Ergonomía
              </text>
            </g>

            {/* Right requirement */}
            <g transform="translate(552, 622)">
              <rect x="0" y="0" width="424" height="206" rx="14" fill="#0D9488" stroke="#5EEAD4" strokeWidth="2.5" />
              <text x="28" y="46" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#FEF08A">
                CAPACITACIÓN ESPECÍFICA
              </text>
              <text x="28" y="102" fontFamily="JetBrains Mono, monospace" fontSize="36" fontWeight="800" fill="#FFFFFF">
                CURSO 40 HRS
              </text>
              <text x="28" y="144" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" fill="#ECFDF5">
                ≥50% práctico · Vigencia 5 años
              </text>
            </g>

            <CardBorderFlash
              x={64}
              y={444}
              width={952}
              height={420}
              rx={18}
              flash={a4Ergo.borderFlash}
              color="#5EEAD4"
            />
          </g>

          {/* Bottom CTA Card: consultoria-sso.cl */}
          <g
            opacity={a4Cta.opacity}
            transform={`translate(540, 1068) scale(${a4Cta.scale.toFixed(4)}) translate(-540, -1068) translate(0, ${a4Cta.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="894"
              width="952"
              height="348"
              rx="18"
              fill="#F0FDFA"
              stroke="#0D9488"
              strokeWidth="3"
            />
            <SpecularSweep id="r51-cta-sweep" x={64} y={894} width={952} height={348} rx={18} progress={sweep4P} />
            <text
              x="104"
              y="952"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="800"
              fill="#0F766E"
            >
              CONSULTORÍA EN ERGONOMÍA · PROTOCOLO TMERT V3
            </text>
            <text
              x="104"
              y="1036"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="60"
              fontWeight="800"
              fill="#0A1F44"
              letterSpacing="-0.025em"
            >
              consultoria-sso.cl
            </text>
            <line x1="104" y1="1070" x2="976" y2="1070" stroke="#99F6E4" strokeWidth="2" />
            <text
              x="104"
              y="1126"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="26"
              fontWeight="700"
              fill="#0A1F44"
            >
              Implementación TMERT V3, cierre de brechas
            </text>
            <text
              x="104"
              y="1166"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="26"
              fontWeight="700"
              fill="#0F766E"
            >
              y respaldo técnico experto ante fiscalización.
            </text>
          </g>
        </g>
      )}

      {/* Simulated Studio Cursor */}
      <StudioCursor
        x={c1X}
        y={c1Y}
        pressed={c1Pressed}
        rippleP={seg(t, 2.53, 3.12)}
        opacity={c1Op}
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

/* ============================================================================
   REEL 52: CIRCULAR 3849 · GRUPO DESIGNADO, CURSOS PREVIOS Y CURSO 4H OAL (29s)
   Acts:
     Act 1 (0.0 .. 7.5s)   · Empleador designa grupo pequeño (CPHS + Trabajadores + PRP).
     Act 2 (7.3 .. 15.0s)  · Todos deben tener previamente aprobados los cursos TMERT según su cargo.
     Act 3 (14.8 .. 22.0s) · Curso 4h (2h teóricas + 2h prácticas presenciales) dictado por Mutualidad (OAL).
     Act 4 (21.8 .. 29.0s) · Ruta de cumplimiento en caracterización -> consultoria-sso.cl
   ============================================================================ */
export const Scene52GrupoDesignado4h: React.FC<{ t: number }> = ({ t }) => {
  const hMask = springAt(t, 0.05);
  const actIdx = t < 7.4 ? 0 : t < 14.9 ? 1 : t < 21.9 ? 2 : 3;

  const act1Op = windowOpacity(t, 0.05, 0.35, 7.22, 7.5);
  const act2Op = windowOpacity(t, 7.32, 7.62, 14.72, 15.0);
  const act3Op = windowOpacity(t, 14.82, 15.12, 21.72, 22.0);
  const act4Op = windowOpacity(t, 21.82, 22.12, 30.0, 30.5);

  const flash1 = flashPulse(t, 7.35, 0.22);
  const flash2 = flashPulse(t, 14.9, 0.22);
  const flash3 = flashPulse(t, 21.9, 0.22);

  const cam1 = cameraPush(t, 0.2, 7.4, 1.0, 1.022);
  const cam2 = cameraPush(t, 7.4, 14.9, 1.0, 1.022);
  const cam3 = cameraPush(t, 14.9, 21.9, 1.0, 1.022);
  const cam4 = cameraPush(t, 21.9, 29.0, 1.0, 1.024);

  // Act 1: Grupo pequeño designado
  const a1Head = springCardCascade(t, 0.2);
  const a1C1 = springCardCascade(t, 0.7);
  const a1C2 = springCardCascade(t, 1.15);
  const a1C3 = springCardCascade(t, 1.6, 2.35);

  // Act 2: Cursos previos según cargo
  const a2Card = springCardCascade(t, 7.42);

  // Act 3: Curso 4h Mutualidad (2h + 2h)
  const a3Course = springCardCascade(t, 14.92, 16.3);
  const split4P = expoOut(seg(t, 15.35, 16.4));

  const c3Glide = power3InOut(seg(t, 16.0, 16.9));
  const c3X = lerp(310, 760, c3Glide);
  const c3Y = lerp(890, 960, c3Glide);
  const c3Pressed = t >= 16.95 && t <= 17.18;
  const c3Op = act3Op * clamp01(springAt(t, 15.9)) * (1 - seg(t, 18.2, 18.6));

  // Act 4: Ruta + CTA
  const a4Summary = springCardCascade(t, 21.95);
  const a4Cta = springCardCascade(t, 23.6);
  const sweep4P = seg(t, 24.0, 25.2);

  const stepTabs = [
    { label: '01 · GRUPO PEQUEÑO', x: 64 },
    { label: '02 · CURSOS PREVIOS', x: 304 },
    { label: '03 · CURSO 4H OAL', x: 544 },
    { label: '04 · CONSULTORÍA', x: 784 },
  ];

  return (
    <g>
      <defs>
        <clipPath id="r52-hmask">
          <rect x="56" y="210" width="968" height="170" />
        </clipPath>
      </defs>

      {/* Persistent Editorial Header */}
      <g clipPath="url(#r52-hmask)">
        <g transform={`translate(0, ${lerp(75, 0, hMask).toFixed(2)})`}>
          <text
            x="64"
            y="246"
            fontFamily="JetBrains Mono, monospace"
            fontSize="20"
            fontWeight="700"
            fill="#0D9488"
          >
            CIRCULAR N° 3849 SUSESO · CARACTERIZACIÓN TMERT V3
          </text>
          <text
            x="64"
            y="306"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="47"
            fontWeight="800"
            fill="#0A1F44"
            letterSpacing="-0.025em"
          >
            Grupo Designado y Curso 4h
          </text>
          <text
            x="64"
            y="362"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="47"
            fontWeight="800"
            fill="#0D9488"
            letterSpacing="-0.025em"
          >
            para Caracterizar Puestos
          </text>
        </g>
      </g>

      {/* Persistent 4-Act Stepper */}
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
                fill={isActive ? '#0A1F44' : isPast ? '#CCFBF1' : '#FFFFFF'}
                stroke={isActive ? '#0A1F44' : isPast ? '#0D9488' : '#E5E7EB'}
                strokeWidth="2"
              />
              <text
                x="116"
                y="26"
                textAnchor="middle"
                fontFamily="JetBrains Mono, monospace"
                fontSize="15.5"
                fontWeight="700"
                fill={isActive ? '#FFFFFF' : isPast ? '#0F766E' : '#6B7280'}
              >
                {tab.label}
              </text>
            </g>
          );
        })}
      </g>

      {/* ====================================================================
          ACT 1: EMPLEADOR DESIGNA UN GRUPO PEQUEÑO DE APOYO
         ==================================================================== */}
      {act1Op > 0.01 && (
        <g
          opacity={act1Op}
          transform={`translate(540, 1020) scale(${cam1.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Header Banner */}
          <g
            opacity={a1Head.opacity}
            transform={`translate(540, 526) scale(${a1Head.scale.toFixed(4)}) translate(-540, -526) translate(0, ${a1Head.translateY.toFixed(2)})`}
          >
            <rect x="64" y="444" width="952" height="166" rx="16" fill="#0A1F44" stroke="#0D9488" strokeWidth="2.5" />
            <text x="104" y="490" fontFamily="JetBrains Mono, monospace" fontSize="19" fontWeight="800" fill="#5EEAD4">
              NO PARTICIPA TODA LA DOTACIÓN
            </text>
            <text x="104" y="538" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#FFFFFF">
              El empleador debe designar un grupo
            </text>
            <text x="104" y="578" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#5EEAD4">
              pequeño de apoyo compuesto por:
            </text>
          </g>

          {/* Member 1: CPHS */}
          <g
            opacity={a1C1.opacity}
            transform={`translate(540, 720) scale(${a1C1.scale.toFixed(4)}) translate(-540, -720) translate(0, ${a1C1.translateY.toFixed(2)})`}
          >
            <rect x="64" y="636" width="952" height="168" rx="16" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />
            <rect x="92" y="666" width="136" height="108" rx="12" fill="#0A1F44" />
            <text x="160" y="730" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="28" fontWeight="800" fill="#5EEAD4">
              CPHS
            </text>
            <text x="256" y="704" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#0A1F44">
              Integrantes del Comité Paritario
            </text>
            <text x="256" y="748" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="600" fill="#4B5563">
              Representantes designados de higiene y seguridad
            </text>
          </g>

          {/* Member 2: Trabajadores */}
          <g
            opacity={a1C2.opacity}
            transform={`translate(540, 912) scale(${a1C2.scale.toFixed(4)}) translate(-540, -912) translate(0, ${a1C2.translateY.toFixed(2)})`}
          >
            <rect x="64" y="828" width="952" height="168" rx="16" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />
            <rect x="92" y="858" width="136" height="108" rx="12" fill="#0D9488" />
            <text x="160" y="922" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="25" fontWeight="800" fill="#FFFFFF">
              TRAB.
            </text>
            <text x="256" y="896" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#0A1F44">
              Trabajadores Designados
            </text>
            <text x="256" y="940" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="600" fill="#4B5563">
              Representativos de los procesos (no la masa total)
            </text>
          </g>

          {/* Member 3: PRP */}
          <g
            opacity={a1C3.opacity}
            transform={`translate(540, 1104) scale(${a1C3.scale.toFixed(4)}) translate(-540, -1104) translate(0, ${a1C3.translateY.toFixed(2)})`}
          >
            <rect x="64" y="1020" width="952" height="168" rx="16" fill="#F0FDFA" stroke="#0A1F44" strokeWidth="3" />
            <rect x="92" y="1050" width="136" height="108" rx="12" fill="#0A1F44" />
            <text x="160" y="1114" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="28" fontWeight="800" fill="#FFFFFF">
              PRP
            </text>
            <text x="256" y="1088" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="30" fontWeight="800" fill="#0A1F44">
              Expertos en Prevención de Riesgos
            </text>
            <text x="256" y="1132" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="600" fill="#0F766E">
              Profesionales SST que lideran la implementación
            </text>
            <CardBorderFlash
              x={64}
              y={1020}
              width={952}
              height={168}
              rx={16}
              flash={a1C3.borderFlash}
              color="#0D9488"
            />
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 2: REQUISITO PREVIO — TODOS CON SUS CURSOS TMERT SEGÚN CARGO
         ==================================================================== */}
      {act2Op > 0.01 && (
        <g
          opacity={act2Op}
          transform={`translate(540, 1020) scale(${cam2.toFixed(4)}) translate(-540, -1020)`}
        >
          <g
            opacity={a2Card.opacity}
            transform={`translate(540, 856) scale(${a2Card.scale.toFixed(4)}) translate(-540, -856) translate(0, ${a2Card.translateY.toFixed(2)})`}
          >
            <rect x="64" y="444" width="952" height="824" rx="18" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="3" />
            <rect x="64" y="444" width="952" height="148" rx="18" fill="#0A1F44" />
            <rect x="64" y="572" width="952" height="20" fill="#0A1F44" />
            <text x="104" y="492" fontFamily="JetBrains Mono, monospace" fontSize="19" fontWeight="800" fill="#FDE047">
              REQUISITO PREVIO OBLIGATORIO
            </text>
            <text x="104" y="538" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="31" fontWeight="800" fill="#FFFFFF">
              Todos deben aprobar antes su curso TMERT
            </text>
            <text x="104" y="574" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="600" fill="#CBD5E1">
              según el cargo que tengan al interior de la empresa:
            </text>

            {/* 4 Role Training Table Rows matching MINSAL/SUSESO */}
            {[
              {
                role: 'TRABAJADORES',
                hours: '8 hrs',
                meta: 'Empresa · 50% Teo / 50% Prác · Cada 2 años',
                bg: '#F0FDFA',
                border: '#0D9488',
                badgeBg: '#0D9488',
              },
              {
                role: 'CPHS (Paritario)',
                hours: '8 hrs',
                meta: 'Empresa · 50% Teo / 50% Prác · Cada 2 años',
                bg: '#F0FDFA',
                border: '#0D9488',
                badgeBg: '#0D9488',
              },
              {
                role: 'PRP (Prevencionista)',
                hours: '20 hrs',
                meta: 'OAL / Univ / ISP · 50% Teo / 50% Prác · Cada 5 años',
                bg: '#EFF6FF',
                border: '#0A1F44',
                badgeBg: '#0A1F44',
              },
              {
                role: 'JEFATURAS (Referencia)',
                hours: '16 hrs',
                meta: 'OAL · 100% Teórico E-learning · Cada 2 años',
                bg: '#F9FAFB',
                border: '#CBD5E1',
                badgeBg: '#475569',
              },
            ].map((row, idx) => {
              const ry = 626 + idx * 150;
              return (
                <g key={row.role} transform={`translate(104, ${ry})`}>
                  <rect x="0" y="0" width="872" height="128" rx="14" fill={row.bg} stroke={row.border} strokeWidth="2.5" />
                  <rect x="20" y="24" width="132" height="80" rx="10" fill={row.badgeBg} />
                  <text
                    x="86"
                    y="75"
                    textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="28"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {row.hours}
                  </text>
                  <text
                    x="176"
                    y="58"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="28"
                    fontWeight="800"
                    fill="#0A1F44"
                  >
                    {row.role}
                  </text>
                  <text
                    x="176"
                    y="98"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontSize="21"
                    fontWeight="600"
                    fill="#334155"
                  >
                    {row.meta}
                  </text>
                </g>
              );
            })}

            <CardBorderFlash
              x={64}
              y={444}
              width={952}
              height={824}
              rx={18}
              flash={a2Card.borderFlash}
              color="#0D9488"
            />
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 3: CAPACITACIÓN DE 4 HORAS REALIZADA POR LA MUTUALIDAD (OAL)
         ==================================================================== */}
      {act3Op > 0.01 && (
        <g
          opacity={act3Op}
          transform={`translate(540, 1020) scale(${cam3.toFixed(4)}) translate(-540, -1020)`}
        >
          <g
            opacity={a3Course.opacity}
            transform={`translate(540, 856) scale(${a3Course.scale.toFixed(4)}) translate(-540, -856) translate(0, ${a3Course.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="444"
              width="952"
              height="824"
              rx="18"
              fill="#0A1F44"
              stroke="#0D9488"
              strokeWidth="3"
            />
            <text
              x="104"
              y="502"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="800"
              fill="#5EEAD4"
            >
              CAPACITACIÓN ESPECÍFICA EN CARACTERIZACIÓN
            </text>
            <text
              x="104"
              y="586"
              fontFamily="JetBrains Mono, monospace"
              fontSize="74"
              fontWeight="800"
              fill="#FFFFFF"
            >
              CURSO 4 HORAS
            </text>

            {/* Mutualidad Badge */}
            <rect x="104" y="616" width="872" height="106" rx="14" fill="#132D5E" stroke="#38BDF8" strokeWidth="2" />
            <text x="136" y="660" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#7DD3FC">
              REALIZADA POR LA MUTUALIDAD (OAL)
            </text>
            <text x="136" y="698" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="700" fill="#FFFFFF">
              A la cual está adherida la empresa empleadora
            </text>

            {/* Split 2h Teóricas + 2h Prácticas Presenciales */}
            <g transform="translate(104, 754)">
              <rect
                x="0"
                y="0"
                width={420 * split4P}
                height="344"
                rx="16"
                fill="#132D5E"
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
              <text x="28" y="54" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#38BDF8">
                2 HORAS
              </text>
              <text x="28" y="96" fontFamily="JetBrains Mono, monospace" fontSize="28" fontWeight="800" fill="#FFFFFF">
                TEÓRICAS (50%)
              </text>
              <line x1="28" y1="126" x2="392" y2="126" stroke="#1E3A8A" strokeWidth="2" />
              <text x="28" y="176" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="24" fontWeight="700" fill="#E0F2FE">
                Presencial o virtual
              </text>
              <text x="28" y="218" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fontWeight="500" fill="#CBD5E1">
                Contenidos base TMERT V3
              </text>
              <text x="28" y="256" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fontWeight="500" fill="#CBD5E1">
                con evaluación aprobada.
              </text>
            </g>

            <g transform="translate(556, 754)">
              <rect
                x="0"
                y="0"
                width={420 * split4P}
                height="344"
                rx="16"
                fill="#0D9488"
                stroke="#5EEAD4"
                strokeWidth="3"
              />
              <text x="28" y="54" fontFamily="JetBrains Mono, monospace" fontSize="34" fontWeight="800" fill="#FFFFFF">
                2 HORAS
              </text>
              <text x="28" y="96" fontFamily="JetBrains Mono, monospace" fontSize="28" fontWeight="800" fill="#FEF08A">
                PRÁCTICAS (50%)
              </text>
              <line x1="28" y1="126" x2="392" y2="126" stroke="#14B8A6" strokeWidth="2" />
              <text x="28" y="176" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill="#FEF08A">
                OBLIGATORIO PRESENCIAL
              </text>
              <text x="28" y="218" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fontWeight="600" fill="#FFFFFF">
                Observación directa o
              </text>
              <text x="28" y="256" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="21" fontWeight="600" fill="#FFFFFF">
                simulación + evaluación.
              </text>
            </g>

            {/* Bottom Goal Banner inside Act 3 Card */}
            <rect x="104" y="1128" width="872" height="96" rx="12" fill="#0F766E" />
            <text x="540" y="1186" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fontWeight="800" fill="#FFFFFF">
              Objetivo: Aprender a caracterizar un puesto de trabajo ✓
            </text>

            <CardBorderFlash
              x={64}
              y={444}
              width={952}
              height={824}
              rx={18}
              flash={a3Course.borderFlash}
              color="#5EEAD4"
            />
          </g>
        </g>
      )}

      {/* ====================================================================
          ACT 4: RUTA DE CUMPLIMIENTO -> CONSULTORIA-SSO.CL
         ==================================================================== */}
      {act4Op > 0.01 && (
        <g
          opacity={act4Op}
          transform={`translate(540, 1020) scale(${cam4.toFixed(4)}) translate(-540, -1020)`}
        >
          {/* Summary Card */}
          <g
            opacity={a4Summary.opacity}
            transform={`translate(540, 654) scale(${a4Summary.scale.toFixed(4)}) translate(-540, -654) translate(0, ${a4Summary.translateY.toFixed(2)})`}
          >
            <rect x="64" y="444" width="952" height="420" rx="18" fill="#FFFFFF" stroke="#0A1F44" strokeWidth="3" />
            <text x="104" y="500" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#0D9488">
              RESUMEN OPERATIVO · CIRCULAR N° 3849
            </text>
            <text x="104" y="550" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="32" fontWeight="800" fill="#0A1F44">
              3 pasos para caracterizar sin brechas:
            </text>

            {[
              { n: '1', text: 'Cursos previos aprobados según cargo (8h / 20h)' },
              { n: '2', text: 'Designar grupo pequeño (CPHS + Trabajadores + PRP)' },
              { n: '3', text: 'Curso de 4h (2h teo + 2h prác) en tu Mutualidad' },
            ].map((item, idx) => {
              const iy = 584 + idx * 86;
              return (
                <g key={item.n} transform={`translate(104, ${iy})`}>
                  <rect x="0" y="0" width="872" height="70" rx="12" fill="#F0FDFA" stroke="#99F6E4" strokeWidth="2" />
                  <circle cx="38" cy="35" r="18" fill="#0A1F44" />
                  <text x="38" y="42" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="20" fontWeight="800" fill="#5EEAD4">
                    {item.n}
                  </text>
                  <text x="74" y="43" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="25" fontWeight="700" fill="#0A1F44">
                    {item.text}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Bottom CTA Card: consultoria-sso.cl */}
          <g
            opacity={a4Cta.opacity}
            transform={`translate(540, 1068) scale(${a4Cta.scale.toFixed(4)}) translate(-540, -1068) translate(0, ${a4Cta.translateY.toFixed(2)})`}
          >
            <rect
              x="64"
              y="894"
              width="952"
              height="348"
              rx="18"
              fill="#F0FDFA"
              stroke="#0D9488"
              strokeWidth="3"
            />
            <SpecularSweep id="r52-cta-sweep" x={64} y={894} width={952} height={348} rx={18} progress={sweep4P} />
            <text
              x="104"
              y="952"
              fontFamily="JetBrains Mono, monospace"
              fontSize="20"
              fontWeight="800"
              fill="#0F766E"
            >
              CONSULTORÍA EN ERGONOMÍA · PROTOCOLO TMERT V3
            </text>
            <text
              x="104"
              y="1036"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="60"
              fontWeight="800"
              fill="#0A1F44"
              letterSpacing="-0.025em"
            >
              consultoria-sso.cl
            </text>
            <line x1="104" y1="1070" x2="976" y2="1070" stroke="#99F6E4" strokeWidth="2" />
            <text
              x="104"
              y="1126"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="26"
              fontWeight="700"
              fill="#0A1F44"
            >
              Acompañamiento para conformar tu grupo designado,
            </text>
            <text
              x="104"
              y="1166"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontSize="26"
              fontWeight="700"
              fill="#0F766E"
            >
              coordinar con tu mutualidad e implementar TMERT V3.
            </text>
          </g>
        </g>
      )}

      {/* Simulated Studio Cursor */}
      <StudioCursor
        x={c3X}
        y={c3Y}
        pressed={c3Pressed}
        rippleP={seg(t, 17.18, 17.75)}
        opacity={c3Op}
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

export const SceneErgonomia: React.FC<ErgoSceneProps> = ({ t, reel }) => {
  switch (reel.motif) {
    case 'tmert-v3-grupo-4h-oal':
      return <Scene52GrupoDesignado4h t={t} />;
    case 'tmert-v3-20h-legal':
    default:
      return <Scene51Tmert20hLegal t={t} />;
  }
};
