import type { ReelMeta, ThemeGroup } from './reels';

export type IndividualMotifId = 'suseso-2026-ototoxicos';

export interface IndividualReelMeta extends ReelMeta {
  layerId: 'individuales';
  motif: IndividualMotifId;
  sourceUrl?: string;
}

export const INDIVIDUAL_THEME_GROUPS: ThemeGroup[] = [
  {
    id: 'normativa',
    order: '01',
    title: 'Coyuntura Normativa, Publicaciones y Piezas Individuales',
    subtitle:
      'Animaciones independientes que traducen publicaciones de LinkedIn, resoluciones SUSESO y análisis técnicos de higiene ocupacional en cápsulas narradas 9:16.',
    accentHex: '#0A1F44',
  },
];

export const INDIVIDUAL_REELS: IndividualReelMeta[] = [
  {
    id: 33,
    layerId: 'individuales',
    motif: 'suseso-2026-ototoxicos',
    slug: 'suseso-2026-especial-ototoxicos',
    themeId: 'normativa',
    themeLabel: 'SUSESO 2026',
    accentHex: '#0A1F44',
    durationSec: 26,
    previewTimeSec: 16.4,
    title: 'SUSESO 2026: El Giro Oficial Hacia los Ototóxicos',
    hook: 'De 8 proyectos especiales definidos por SUSESO, 2 apuntan a audición y ototóxicos (N°7 y N°8). El propio regulador financia la base para dejar de mirar solo el decibel.',
    keyStat: '2/8 especiales · 15% fondo ($249,6M) · +60% proyectos',
    normativeRefs: 'Res. Ex. N° O-01-S-03124-2026 (24 jul 2026) · PREXOR v4 (Res. Ex. E5921/25)',
    platforms: 'LinkedIn · IG Reels · TikTok · Facebook',
    ctaText: 'Simula ruido + ototóxicos gratis en oto.consultoria-sso.cl',
    sourceUrl: 'https://www.suseso.gob.cl/607/articles-785318_recurso_3.pdf',
    voiceoverScript:
      'Leí completa la resolución dos mil veintiséis de la SUSESO y trae un mensaje gigante para higiene ocupacional. De ocho proyectos especiales, dos van directo a audición y ototóxicos: el siete sobre vigilancia y el ocho sobre solventes y plaguicidas; solo silicosis empata esa señal. Ojo con los números: se seleccionan primero hasta el quince por ciento del fondo, doscientos cuarenta y nueve coma seis millones, y la convocatoria saltó sesenta por ciento con más de doscientos sesenta proyectos. Y lo clave del proyecto siete: la evidencia dice que el riesgo auditivo va más allá del ruido, y manda estudiar la hipoacusia por ototóxicos como enfermedad profesional. Ruido y solventes interactúan. Evalúa gratis en oto punto consultoria guion sso punto cl.',
    socialCaption:
      'La SUSESO publicó los lineamientos estratégicos de la convocatoria 2026 (Res. Ex. N° O-01-S-03124-2026, 24 de julio). De los 8 proyectos especiales definidos por la Superintendencia, 2 están dedicados al mismo eje: la audición (N°7 vigilancia de agentes ototóxicos, tope $32M, y N°8 susceptibilidad biológica a solventes y plaguicidas, tope $40M). Solo silicosis tiene también doble asignación.\n\nLas bases (numeral 4.3) ordenan seleccionar primero los proyectos especiales hasta completar el 15% del fondo ($249,6 millones de $1.664 millones), en una convocatoria que superó los 260 proyectos (+60% frente al año anterior), con corte 4,0 y rechazo directo bajo 3,00 en diseño metodológico.\n\nLo que cambia el marco está en la justificación del proyecto N°7: «Si bien el PREXOR ha sido un avance significativo, la evidencia sugiere que los riesgos para la salud auditiva serían más amplios que la exposición a ruido», junto al objetivo específico g) para «el reconocimiento de la hipoacusia por exposición a ototóxicos como enfermedad profesional». Ruido más solventes, metales y plaguicidas no suman: interactúan.\n\nDocumento oficial SUSESO: https://www.suseso.gob.cl/607/articles-785318_recurso_3.pdf\nPlataforma gratuita Ototox (PREXOR v4, 68 sustancias CAS/TLV, 7 industrias, 70 EPA): https://oto.consultoria-sso.cl',
    storyboardBeats: [
      {
        id: 'b1',
        sceneSec: 0.6,
        label: '2 de 8 Especiales',
        hint: 'Apertura con la resolución SUSESO 2026: 8 proyectos especiales, 2 de audición y ototóxicos (N°7 y N°8), empatando solo con silicosis',
      },
      {
        id: 'b2',
        sceneSec: 6.5,
        label: '15% Fondo y +60%',
        hint: 'Cuando detalla los números: selección primero del 15% ($249,6M), más de 260 proyectos (+60%), corte 4,0 y calendario',
      },
      {
        id: 'b3',
        sceneSec: 13.0,
        label: 'Giro del Proyecto N°7',
        hint: 'Cuando cita al proyecto N°7: riesgos más amplios que el ruido y objetivo g) hipoacusia por ototóxicos como enfermedad profesional',
      },
      {
        id: 'b4',
        sceneSec: 20.0,
        label: 'Interacción y Ototox',
        hint: 'Remate: ruido y solventes interactúan, llamado a evaluar gratis en oto.consultoria-sso.cl',
      },
    ],
  },
];
