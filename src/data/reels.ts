export type ThemeId = 'mitos' | 'biologia' | 'normativa' | 'herramientas' | 'tmert' | 'mmc';
export type LayerId = 'fundamentos' | 'casos-dosis' | 'individuales' | 'ergonomia';

export interface ThemeGroup {
  id: ThemeId;
  order: string;
  title: string;
  subtitle: string;
  accentHex: string;
}

export interface StoryboardBeat {
  id: string;
  sceneSec: number;
  label: string;
  hint: string;
}

export interface ReelMeta {
  id: number;
  slug: string;
  themeId: ThemeId;
  themeLabel: string;
  accentHex: string;
  durationSec: number;
  previewTimeSec: number;
  title: string;
  hook: string;
  keyStat: string;
  normativeRefs: string;
  platforms: string;
  ctaText: string;
  voiceoverScript: string;
  socialCaption: string;
  storyboardBeats: [StoryboardBeat, StoryboardBeat, StoryboardBeat, StoryboardBeat];
}

export const THEME_GROUPS: ThemeGroup[] = [
  {
    id: 'mitos',
    order: '01',
    title: 'Ruptura de Mitos y Riesgo Invisible',
    subtitle: 'Piezas de alto impacto diseñadas para frenar el scroll y corregir sesgos frecuentes en terreno.',
    accentHex: '#DC2626',
  },
  {
    id: 'biologia',
    order: '02',
    title: 'Biología Visual y Sinergia Química',
    subtitle: 'Explicación gráfica del daño coclear, vía central y catálogo completo de 68 agentes ototóxicos.',
    accentHex: '#D97706',
  },
  {
    id: 'normativa',
    order: '03',
    title: 'Normativa Chilena y Rigor Técnico',
    subtitle: 'Criterios reales de PREXOR v4, correcciones D.S. N° 594 por altura/jornada y biomarcadores médicos.',
    accentHex: '#0A1F44',
  },
  {
    id: 'herramientas',
    order: '04',
    title: 'Herramientas Ototox y Soluciones Aplicadas',
    subtitle: 'Demostración práctica de Selección EPA (RFI ISP / PATT ACHS), Química Verde AGREE y los 7 rubros críticos.',
    accentHex: '#16A34A',
  },
];

export const REELS: ReelMeta[] = [
  {
    id: 1,
    slug: 'paradoja-2-minutos',
    themeId: 'mitos',
    themeLabel: 'Mitos y Riesgo',
    accentHex: '#DC2626',
    durationSec: 13,
    previewTimeSec: 8.6,
    title: 'La Paradoja de los 2 Minutos',
    hook: '¿Te sacas el fono solo 2 minutos en una zona de 100 dB(A)? Perdiste casi toda la protección del turno.',
    keyStat: 'q = 3 dB · 99% uso ≠ 99% protección',
    normativeRefs: 'PREXOR v4 · D.S. N° 594 · Evidencia EPA Mód. 03',
    platforms: 'IG Reels · TikTok · Facebook',
    ctaText: 'Simula tu dosis real en oto.consultoria-sso.cl',
    voiceoverScript:
      '¿Te sacas el protector auditivo solo unos minutos estando a cien decibeles? Ojo, que la razón de cambio de tres decibeles usada en Chile, hace que un noventa y nueve por ciento de uso no sea igual que un noventa y nueve por ciento de protección. Yo que tú.. no me lo saco más.',
    socialCaption:
      '🎧 ¿Crees que sacarte el protector auditivo "solo un par de minutos" en 100 dB(A) no afecta?\n\nCon razón de cambio q = 3 dB (PREXOR v4 / D.S. 594), quitarse el EPP apenas 15 minutos en una jornada ruidosa reduce drásticamente su atenuación efectiva.\n\nRevisa el cálculo exacto y la evidencia completa en nuestra plataforma gratuita 👉 https://oto.consultoria-sso.cl\n\n#PREXOR #SaludOcupacional #SSOChile #ProteccionAuditiva #ConsultoriaSSO',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.4, label: '100 dB(A) sin fono', hint: 'Apertura pregunta sobre sacarse el protector a 100 decibeles' },
      { id: 'b2', sceneSec: 3.2, label: 'Razón de cambio 3 dB', hint: 'Mención a razón de cambio de 3 dB en Chile y caída de atenuación' },
      { id: 'b3', sceneSec: 4.2, label: '99% uso ≠ protección', hint: 'Comparación 99% de uso vs 99% de protección y barras DRD' },
      { id: 'b4', sceneSec: 5.2, label: 'Veredicto final', hint: 'Cierre y remate para no sacarse más el protector auditivo' },
    ],
  },
  {
    id: 2,
    slug: 'ilusion-del-nrr',
    themeId: 'mitos',
    themeLabel: 'Mitos y Riesgo',
    accentHex: '#EA580C',
    durationSec: 15,
    previewTimeSec: 9.8,
    title: 'La Ilusión del NRR',
    hook: '¿La caja dice 28 dB? En Chile ese número directo no sirve: el cálculo real exige HML, SNR o Bandas de Octava.',
    keyStat: 'ISO 4869-2 · APV 84% (Att − SD)',
    normativeRefs: 'Guía ISP 01-EPP · NCh 1331 · Evidencia Mód. 02',
    platforms: 'LinkedIn · IG Reels · Facebook',
    ctaText: 'Calcula con 70 modelos reales en oto.consultoria-sso.cl',
    voiceoverScript:
      '¿La caja dice veintiocho decibeles de reducción? En terreno ese número es una ilusión. En Chile, la norma del ISP exige calcular con HML, SNR y bandas de octava al ochenta y cuatro por ciento. Elige bien entre setenta modelos en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '📦 Que la caja diga "NRR 28 dB" NO significa que tu oído reciba 28 dB menos en terreno.\n\nEn Chile, la selección técnica de Protección Auditiva (EPA) bajo criterios ISP e ISO 4869-2 utiliza métodos HML, SNR y bandas de octava con APV al 84%.\n\nPrueba gratis la calculadora con 70 modelos certificados RFI ISP y PATT ACHS 👉 https://oto.consultoria-sso.cl\n\n#HigieneIndustrial #EPPAuditivo #ISPChile #PREXOR #ConsultoriaSSO',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.4, label: 'NRR 28 dB en caja', hint: 'Mención a los 28 decibeles impresos en la caja' },
      { id: 'b2', sceneSec: 2.6, label: 'Tachado de ilusión', hint: 'Explicación de que en terreno ese número es una ilusión' },
      { id: 'b3', sceneSec: 4.8, label: 'HML · SNR · Octavas', hint: 'Métodos oficiales ISP y fórmula APV 84%' },
      { id: 'b4', sceneSec: 8.6, label: 'Curva real y 70 EPA', hint: 'Curva por bandas y cierre con 70 modelos en la plataforma' },
    ],
  },
  {
    id: 3,
    slug: 'punto-ciego-epa',
    themeId: 'mitos',
    themeLabel: 'Mitos y Riesgo',
    accentHex: '#D97706',
    durationSec: 14,
    previewTimeSec: 8.8,
    title: 'El Punto Ciego del Fono Auditivo',
    hook: 'El protector auditivo atenúa ondas sonoras, pero NO bloquea la entrada de tolueno por tu piel ni tus pulmones.',
    keyStat: 'Tolueno Log Kow 2.72 · Vía inhalatoria + dérmica',
    normativeRefs: 'D.S. N° 594 · Nota Técnica ISP · Calculadora Ototox',
    platforms: 'IG Reels · LinkedIn · WhatsApp Faena',
    ctaText: 'Evalúa co-exposición en oto.consultoria-sso.cl',
    voiceoverScript:
      'Tu fono auditivo frena el ruido, pero tiene un punto ciego: no detiene al tolueno ni a los solventes que entran por tu piel y tus pulmones directo a la cóclea. Evalúa el riesgo combinado gratis en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '⚠️ Punto ciego crítico en terreno: el protector auditivo atenúa energía sonora, NO bloquea absorción dérmica ni inhalatoria.\n\nSolventes como el Tolueno (Log Kow 2.72 · notación Piel en D.S. 594) ingresan por vías respiratorias y cutáneas potenciando el daño coclear aunque el trabajador use fonos.\n\nEvalúa el riesgo sinérgico gratis en 👉 https://oto.consultoria-sso.cl\n\n#Ototoxicos #Tolueno #DS594 #HigieneOcupacional #PrevencionDeRiesgos',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.4, label: 'Fono frena el ruido', hint: 'Mención inicial a que el fono frena el ruido pero tiene punto ciego' },
      { id: 'b2', sceneSec: 2.4, label: 'Tolueno piel y pulmón', hint: 'Entrada de tolueno y solventes por piel y pulmones' },
      { id: 'b3', sceneSec: 5.8, label: 'Ataque a la cóclea', hint: 'Llegada a la cóclea y activación de alerta sinérgica' },
      { id: 'b4', sceneSec: 8.0, label: 'Evaluación combinada', hint: 'Advertencia final y llamado a evaluar riesgo combinado' },
    ],
  },
  {
    id: 4,
    slug: 'trampa-sobreproteccion',
    themeId: 'mitos',
    themeLabel: 'Mitos y Riesgo',
    accentHex: '#16A34A',
    durationSec: 14,
    previewTimeSec: 9.2,
    title: 'La Trampa de la Sobreprotección',
    hook: 'Más atenuación no es mejor: bajar de 60 dB(A) aísla al trabajador de alarmas y grúas. La meta es 68–75 dB(A).',
    keyStat: "L'A óptimo: 68 – 75 dB(A) (rango 60–80)",
    normativeRefs: 'Guía ISP · Evidencia EPA Mód. 04',
    platforms: 'LinkedIn · IG Reels · Facebook',
    ctaText: "Encuentra el L'A óptimo en oto.consultoria-sso.cl",
    voiceoverScript:
      'Más atenuación no siempre es mejor. Si el ruido bajo el protector baja de sesenta decibeles, el trabajador queda aislado y no escucha alarmas ni grúas. La meta es atenuar lo justo, entre sesenta y ocho y setenta y cinco decibeles, en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '🎯 En selección de protectores auditivos, la meta es atenuar lo justo, NO lo máximo.\n\nSi el nivel efectivo bajo el protector (L\'A) cae bajo 60 dB(A), el trabajador queda aislado acústicamente y aumenta el riesgo de accidentes con maquinaria y alarmas.\n\nRango óptimo operativo: 68 a 75 dB(A). Verifica tus EPA en 👉 https://oto.consultoria-sso.cl\n\n#ProteccionAuditiva #SeguridadLaboral #EPP #ChileSSO',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.4, label: 'Más no es mejor', hint: 'Apertura cuestionando que más atenuación sea mejor' },
      { id: 'b2', sceneSec: 2.8, label: 'Bajo 60 dB: aislamiento', hint: 'Caída bajo 60 dB donde no escucha alarmas ni grúas' },
      { id: 'b3', sceneSec: 5.8, label: 'Meta 68–75 dB(A)', hint: 'Rebote al rango óptimo operativo de 68 a 75 decibeles' },
      { id: 'b4', sceneSec: 8.4, label: 'Atenuar lo justo', hint: 'Regla final de criterio técnico y sitio web' },
    ],
  },
  {
    id: 5,
    slug: 'efecto-bomba-coclea',
    themeId: 'biologia',
    themeLabel: 'Biología y Sinergia',
    accentHex: '#D97706',
    durationSec: 16,
    previewTimeSec: 10.5,
    title: 'El Oído no es solo un Micrófono (Efecto Bomba)',
    hook: 'El ruido sacude los estereocilios mientras el solvente genera estrés oxidativo (ROS). Juntos multiplican la pérdida.',
    keyStat: '46 Cóclea · 21 Vía Central · Doble ataque',
    normativeRefs: 'Ruta Educativa Láminas 1–3 · EU-OSHA / ISP',
    platforms: 'IG Reels · TikTok · YouTube Shorts',
    ctaText: 'Recorre la Ruta Educativa en oto.consultoria-sso.cl',
    voiceoverScript:
      'El oído no es solo un micrófono. El ruido quiebra los estereocilios y el químico libera estrés oxidativo que destruye la cóclea o daña la vía central. Juntos provocan un efecto bomba que multiplica la pérdida auditiva. Aprende más en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '🔬 El oído no es solo un micrófono mecánico.\n\nMientras el ruido daña físicamente los estereocilios en el Órgano de Corti, los agentes ototóxicos atacan por vía vascular (estrés oxidativo ROS en la cóclea o neurotoxicidad en la vía central).\n\nExplora la Ruta Educativa interactiva completa (4 láminas + Audio Briefing) en 👉 https://oto.consultoria-sso.cl\n\n#Ototoxicidad #SaludAuditiva #HigieneIndustrial #PREXOR',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.4, label: 'No es solo micrófono', hint: 'Apertura diciendo que el oído no es solo un micrófono' },
      { id: 'b2', sceneSec: 3.2, label: 'Estereocilios + ROS', hint: 'Quiebre mecánico y estrés oxidativo químico' },
      { id: 'b3', sceneSec: 6.4, label: 'Efecto Bomba coclear', hint: 'Convergencia de daño mecánico y estrés oxidativo' },
      { id: 'b4', sceneSec: 9.4, label: '46 Cóclea · 21 Central', hint: 'División cóclea vs vía central y cierre' },
    ],
  },
  {
    id: 6,
    slug: 'bd-68-ototoxicos',
    themeId: 'biologia',
    themeLabel: 'Biología y Sinergia',
    accentHex: '#0A1F44',
    durationSec: 15,
    previewTimeSec: 10.0,
    title: '68 Agentes con Notación OTO en Chile',
    hook: 'No es solo tolueno: solventes, metales, monóxido de carbono y fármacos ya suman 68 fichas técnicas cruzadas.',
    keyStat: '68 sustancias · 50 con sinergia comprobada',
    normativeRefs: 'D.S. N° 594 · ACGIH TLVs 2025 · Anexo 7 PREXOR v4',
    platforms: 'LinkedIn · IG Reels · Facebook',
    ctaText: 'Busca por CAS o rubro en oto.consultoria-sso.cl',
    voiceoverScript:
      'No es solo tolueno. Ya reunimos sesenta y ocho sustancias ototóxicas con límites del Decreto Supremo quinientos noventa y cuatro y notación OTO: estireno, monóxido de carbono, plomo y cisplatino. Consulta sus fichas completas gratis en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '🧪 ¿Sabes cuántas sustancias químicas en tu lugar de trabajo tienen evidencia ototóxica?\n\nLa base de datos de Ototox reúne 68 agentes (46 de ataque coclear, 21 de vía central y 50 con sinergia documentada con ruido), cruzando límites D.S. N° 594 (Chile) y notación OTO ACGIH.\n\nConsulta fichas CAS, Log Kow y Química Verde gratis 👉 https://oto.consultoria-sso.cl\n\n#QuimicaIndustrial #DS594 #ACGIH #Ototoxicos #SSO',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.5, label: '68 agentes en BD', hint: 'Presentación del total de 68 sustancias ototóxicas' },
      { id: 'b2', sceneSec: 2.8, label: 'D.S. 594 + Tolueno', hint: 'Mención al D.S. 594 y ejemplos de solventes' },
      { id: 'b3', sceneSec: 5.6, label: 'Gases, metales, fármacos', hint: 'Aparición de monóxido de carbono, plomo y cisplatino' },
      { id: 'b4', sceneSec: 8.6, label: 'Fichas CAS en Ototox', hint: 'Nota legal y llamado a consultar fichas completas' },
    ],
  },
  {
    id: 7,
    slug: 'prexor-v4-vigilancia',
    themeId: 'normativa',
    themeLabel: 'Normativa Chile',
    accentHex: '#0A1F44',
    durationSec: 15,
    previewTimeSec: 10.2,
    title: '82 dB(A) + Solvente: Cambio de Vigilancia',
    hook: 'En Chile, la presencia de ototóxicos laborales eleva al trabajador de Nivel de Seguimiento I a Nivel II.',
    keyStat: '82 dB(A) / 50% DRD · PREXOR Cap. 7.2',
    normativeRefs: 'PREXOR v4 (Res. Ex. E5921/25) · NT N° 156 Cap. 7.2 c)',
    platforms: 'LinkedIn · Facebook · Comités Paritarios',
    ctaText: 'Calcula tu Índice Preventivo en oto.consultoria-sso.cl',
    voiceoverScript:
      'Atención prevencionistas en Chile: cuando un puesto con ochenta y dos decibeles suma agentes ototóxicos, el protocolo PREXOR exige subir al trabajador de Nivel de Seguimiento uno a Nivel dos. Calcula tu Índice Preventivo al instante en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '⚖️ Dato normativo clave en Chile: según el Protocolo PREXOR (NT N° 156 Cap. 7.2 letra c) y criterios de PREXOR v4 (Res. Ex. E5921/25), la exposición simultánea a agentes ototóxicos aumenta la exigencia de vigilancia de la salud auditiva (paso de Nivel I a Nivel II).\n\nCalcula el %DRD y el Índice Preventivo Sinérgico en segundos 👉 https://oto.consultoria-sso.cl\n\n#PREXORv4 #MINSAL #ISPChile #PrevencionChile #MIPER',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.5, label: 'Base 82 dB(A)', hint: 'Apertura con puesto expuesto a 82 decibeles' },
      { id: 'b2', sceneSec: 3.1, label: 'Activar ototóxicos', hint: 'Activación del interruptor cuando suma solvente ototóxico' },
      { id: 'b3', sceneSec: 5.4, label: 'Índice Preventivo > 1', hint: 'Subida de la barra de Índice Preventivo Sinérgico' },
      { id: 'b4', sceneSec: 8.0, label: 'Nivel I → Nivel II', hint: 'Cambio obligatorio de Nivel de Seguimiento I a Nivel II' },
    ],
  },
  {
    id: 8,
    slug: 'correccion-altura-jornada-ds594',
    themeId: 'normativa',
    themeLabel: 'Normativa Chile',
    accentHex: '#EA580C',
    durationSec: 16,
    previewTimeSec: 10.6,
    title: 'Altura (>1.000 msnm) y Turnos >8h: D.S. 594',
    hook: '¿Usas el LPP sin ajustar por jornada ni altitud? En faenas sobre 1.000 msnm o turnos largos el límite baja.',
    keyStat: 'Art. 59–64 D.S. 594 · Factores Fj y Fa',
    normativeRefs: 'D.S. N° 594/1999 Arts. 59–64 · Motor Ototox',
    platforms: 'LinkedIn · Minería · IG Reels',
    ctaText: 'Aplica Fj y Fa automático en oto.consultoria-sso.cl',
    voiceoverScript:
      'En minería y turnos excepcionales en Chile, usar la tabla LPP sin corregir es un error crítico. El Decreto quinientos noventa y cuatro ajusta el límite por jornada y por altitud sobre mil metros. Aplica Fj y Fa automático en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '🏔️ En minería y turnos excepcionales en Chile, aplicar la tabla LPP sin corregir es un error técnico grave.\n\nLos Artículos 59–64 del D.S. N° 594 exigen ajustar el LPP por jornada (Fj) y por presión barométrica sobre 1.000 msnm (Fa).\n\nOtotox calcula automáticamente Fj, Fa y el riesgo sinérgico combinado 👉 https://oto.consultoria-sso.cl\n\n#MineriaChile #DS594 #HigieneIndustrial #AlturaGeografica #SSO',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.5, label: 'LPP sin corregir', hint: 'Advertencia en minería y turnos sobre usar LPP sin ajustar' },
      { id: 'b2', sceneSec: 2.8, label: 'Ajuste jornada Fj', hint: 'Cálculo del factor de corrección por jornada mayor a 8h' },
      { id: 'b3', sceneSec: 5.6, label: 'Ajuste altura Fa', hint: 'Cálculo del factor por altitud sobre 1.000 metros' },
      { id: 'b4', sceneSec: 8.2, label: 'Cálculo automático Ototox', hint: 'Resultado LPP corregido y cierre en plataforma' },
    ],
  },
  {
    id: 9,
    slug: 'audiometria-hfa-oae-baep',
    themeId: 'normativa',
    themeLabel: 'Normativa Chile',
    accentHex: '#0284C7',
    durationSec: 15,
    previewTimeSec: 10.0,
    title: 'Lo que la Audiometría Común No Ve',
    hook: 'Una audiometría hasta 8 kHz puede salir normal mientras las células ciliadas ya sufren en 9–20 kHz.',
    keyStat: 'HFA (9–20 kHz) · OAE · BAEP/ABR',
    normativeRefs: 'Evidencia Mód. 06 Descubrimientos Médicos',
    platforms: 'LinkedIn · Salud Ocupacional · IG',
    ctaText: 'Revisa la evidencia médica en oto.consultoria-sso.cl',
    voiceoverScript:
      'Una audiometría común hasta ocho kilohercios puede salir normal mientras el daño ototóxico ya avanza entre nueve y veinte kilohercios. Conoce la evidencia médica de alta frecuencia, otoemisiones y potenciales evocados en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '🩺 ¿Por qué la audiometría tonal convencional (hasta 8 kHz) puede llegar tarde en trabajadores expuestos a ototóxicos?\n\nLa evidencia clínica apunta a herramientas tempranas como Audiometría de Alta Frecuencia (HFA 9–20 kHz), Otoemisiones Acústicas (OAE) y Potenciales Evocados (BAEP/ABR) para vía central.\n\nLee la revisión bibliográfica con 27 fuentes en 👉 https://oto.consultoria-sso.cl\n\n#SaludAuditiva #OAE #Audiometria #MedicinaDelTrabajo',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.4, label: 'Audiometría hasta 8 kHz', hint: 'Mención a examen común hasta 8 kHz que parece normal' },
      { id: 'b2', sceneSec: 2.2, label: 'Curva normal engañosa', hint: 'Trazado normal hasta 8 kHz' },
      { id: 'b3', sceneSec: 4.8, label: 'Caída HFA 9–20 kHz', hint: 'Caída en alta frecuencia de 9 a 20 kHz' },
      { id: 'b4', sceneSec: 7.6, label: 'OAE · BAEP · Evidencia', hint: 'Otoemisiones, potenciales evocados y cierre' },
    ],
  },
  {
    id: 10,
    slug: 'seleccion-epa-70-modelos',
    themeId: 'herramientas',
    themeLabel: 'Herramientas Ototox',
    accentHex: '#16A34A',
    durationSec: 18,
    previewTimeSec: 15.2,
    title: '70 Protectores Certificados RFI / ACHS en 1 Clic',
    hook: 'Importa tu NPSeq desde la Calculadora de Dosis y obtén el Top 3 normativo de EPP auditivos al instante.',
    keyStat: '70 modelos · 61 RFI ISP · 22 PATT ACHS',
    normativeRefs: 'Res. Ex. N° 45 ISP · NCh 1331 · ISO 4869-2',
    platforms: 'LinkedIn · IG Reels · Facebook',
    ctaText: 'Prueba la Calculadora EPA en oto.consultoria-sso.cl',
    voiceoverScript:
      'Elige protectores auditivos con respaldo legal real. Importa tu nivel sonoro equivalente y obtén al instante el Top tres entre setenta modelos certificados con registro RFI del ISP y PATT de la ACHS, con curva ISO, en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '🛡️ Selecciona protectores auditivos con respaldo técnico real, no al azar.\n\nEn Ototox puedes importar tu NPSeq calculado, elegir entre 70 modelos de 10 marcas (61 con registro RFI ISP y 22 certificados PATT Lab. ACHS) y obtener el Top 3 con curva ISO 4869-2.\n\nDisponible gratis y sin registro 👉 https://oto.consultoria-sso.cl\n\n#RFIISP #ACHS #EPPAuditivo #PREXOR #ConsultoriaSSO',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'GES alterados en dosis', hint: 'Momento inicial cuando menciona haber evaluado dosis y que salieron GES alterados' },
      { id: 'b2', sceneSec: 8.7, label: 'Inicio clic Importar NPSeq', hint: 'Momento exacto cuando termina de decir "respaldo legal real" y comienza "Importa tu nivel sonoro equivalente A y C"' },
      { id: 'b3', sceneSec: 11.4, label: '70 modelos y Top 3', hint: 'Cuando dice "y obtén al instante el Top 3 entre 70 modelos certificados RFI del ISP y PATT"' },
      { id: 'b4', sceneSec: 14.8, label: 'Curva ISO 4869-2', hint: 'Cuando dice "con curva ISO" y menciona el sitio web final' },
    ],
  },
  {
    id: 11,
    slug: 'quimica-verde-agree',
    themeId: 'herramientas',
    themeLabel: 'Herramientas Ototox',
    accentHex: '#16A34A',
    durationSec: 15,
    previewTimeSec: 9.6,
    title: 'Química Verde (Métrica AGREE): Sustitución Real',
    hook: 'Antes de sumar más EPP, sustituye Tolueno o Xileno por solventes bio-basados como Cyrene o DMI.',
    keyStat: 'Cyrene AGREE 0.82 · Acuosos 0.88',
    normativeRefs: 'Atlas Normativo · Métricas AGREE / AGREEprep',
    platforms: 'LinkedIn · IG Reels · Sustentabilidad',
    ctaText: 'Explora la matriz AGREE en oto.consultoria-sso.cl',
    voiceoverScript:
      'Antes de depender solo del protector auditivo, sustituye el riesgo en la fuente. Reemplaza tolueno o xileno por alternativas de Química Verde con métrica AGREE, como Cyrene, DMI o sistemas acuosos, en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '🌿 Jerarquía de control aplicada de verdad: sustituye solventes ototóxicos antes de depender solo del EPP.\n\nNuestra Matriz de Química Verde (métricas AGREE / AGREEprep) compara alternativas seguras como Cyrene (0.82 vs Tolueno), DMI (0.78 vs Xileno/Estireno) y sistemas acuosos (0.88).\n\nDescúbrelo en Atlas Normativo 👉 https://oto.consultoria-sso.cl\n\n#QuimicaVerde #SustitucionSegura #HigieneIndustrial #SSOChile',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.4, label: 'Sustituir en la fuente', hint: 'Apertura: sustituir antes de depender solo del EPP' },
      { id: 'b2', sceneSec: 2.0, label: 'Cyrene vs Tolueno', hint: 'Reemplazo de tolueno por Cyrene y métrica AGREE' },
      { id: 'b3', sceneSec: 5.2, label: 'DMI · Acuosos 0.88', hint: 'Aparición de DMI, 2-MeTHF y sistemas acuosos' },
      { id: 'b4', sceneSec: 8.6, label: 'Jerarquía de control', hint: 'Cierre con jerarquía de control en Atlas Normativo' },
    ],
  },
  {
    id: 12,
    slug: '7-rubros-chilenos-riesgo',
    themeId: 'herramientas',
    themeLabel: 'Herramientas Ototox',
    accentHex: '#0A1F44',
    durationSec: 16,
    previewTimeSec: 10.4,
    title: '7 Rubros Chilenos con Alto Riesgo Sinérgico',
    hook: 'Minería, Plásticos, Pinturas, Metalmecánica, Imprentas, Agroindustria y Calzado: simula tu escenario en 1 clic.',
    keyStat: '7 rubros · 82 a 102 dB(A) + solventes',
    normativeRefs: 'Módulo Rubros e Industrias · Simulación PREXOR v4',
    platforms: 'IG Reels · LinkedIn · Facebook',
    ctaText: 'Simula tu rubro gratis en oto.consultoria-sso.cl',
    voiceoverScript:
      'Minería, plásticos, pintura, metalmecánica, imprentas, agroindustria y calzado: siete rubros chilenos donde ruido y solventes trabajan juntos contra el oído. Carga tu escenario en un clic con el botón Simular en oto punto consultoria guion sso punto cl.',
    socialCaption:
      '🏭 ¿Tu rubro combina maquinaria ruidosa con solventes, resinas o gases?\n\nEn Ototox ya tienes precargados 7 escenarios reales de la industria chilena (desde Minería 88–102 dB(A) hasta Imprentas, Pinturas, Metalmecánica, Plásticos, Agro y Calzado) listos para simular con un clic.\n\nPruébalo ahora 👉 https://oto.consultoria-sso.cl\n\n#IndustriaChilena #Mineria #Metalmecanica #Imprentas #ConsultoriaSSO',
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Minería y Plásticos', hint: 'Mención a minería, plásticos y pintura' },
      { id: 'b2', sceneSec: 3.4, label: 'Metalmecánica e Imprentas', hint: 'Mención a metalmecánica e imprentas' },
      { id: 'b3', sceneSec: 5.8, label: 'Agroindustria y Calzado', hint: 'Mención a agroindustria y calzado (7 rubros)' },
      { id: 'b4', sceneSec: 8.2, label: 'Botón Simular 1 clic', hint: 'Llamado final al botón Simular en la web' },
    ],
  },
];
