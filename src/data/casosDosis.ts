import type { ReelMeta, ThemeGroup } from './reels';

export type CaseLayoutMode =
  | 'standard-calc'
  | 'comparison'
  | 'peak-impulse'
  | 'coexposure'
  | 'altitude-shift';

export type CaseMotifId =
  | 'don-juanito'
  | 'ab-control'
  | 'grinder'
  | 'welding'
  | 'asphalt'
  | 'sawmill'
  | 'printing'
  | 'paint'
  | 'plastics'
  | 'bottling'
  | 'mining-height'
  | 'foundry'
  | 'crusher'
  | 'truck-cab'
  | 'chem-lab'
  | 'agro'
  | 'logistics'
  | 'chile-osha'
  | 'peak-wave'
  | 'dental';

export interface DoseTaskInput {
  name: string;
  detail: string;
  dbA: number;
  minutes: number;
  peakDbC?: number;
  chemical?: string;
}

export interface DoseComparisonSide {
  label: string;
  sub: string;
  drdPct: number;
  npseq: number;
  peakOrNote: string;
  accentHex: string;
}

export interface DoseCaseSpec {
  workerName: string;
  rubroTag: string;
  shiftHours: number;
  altitudeMeters?: number;
  layoutMode: CaseLayoutMode;
  motif: CaseMotifId;
  tasks: DoseTaskInput[];
  peakAlertDbC?: number;
  coExposureChem?: string;
  verdictTitle: string;
  verdictSub: string;
  comparison?: {
    before: DoseComparisonSide;
    after: DoseComparisonSide;
    deltaLabel: string;
  };
}

export interface CaseReelMeta extends ReelMeta {
  layerId: 'casos-dosis';
  caseSpec: DoseCaseSpec;
}

export const CLOSING_LOCUTION =
  'Sitio de difusión gratuita sobre exposición ocupacional a ruido y ototóxicos para higienistas, asesores en prevención y entusiastas de la higiene ocupacional.';

/**
 * Exact Chilean PREXOR / D.S. N° 594 dose math (q = 3 dB).
 * For shifts > 8h, criterion level adjusts by -3 * log2(shiftHours / 8).
 */
export function computePrexorTaskDrd(
  dbA: number,
  minutes: number,
  shiftHours = 8
): { tpMin: number; drdPct: number } {
  const criterionDb = 85 - 3 * Math.log2(Math.max(1, shiftHours) / 8);
  const shiftMinutes = shiftHours * 60;
  const tpMin = shiftMinutes / Math.pow(2, (dbA - criterionDb) / 3);
  const drdPct = (minutes / tpMin) * 100;
  return { tpMin, drdPct };
}

export function computeScenarioTotals(
  tasks: DoseTaskInput[],
  shiftHours = 8
): {
  totalDrdPct: number;
  npseq: number;
  criterionDb: number;
  taskResults: Array<DoseTaskInput & { tpMin: number; drdPct: number }>;
} {
  const criterionDb = 85 - 3 * Math.log2(Math.max(1, shiftHours) / 8);
  const taskResults = tasks.map((task) => {
    const { tpMin, drdPct } = computePrexorTaskDrd(task.dbA, task.minutes, shiftHours);
    return { ...task, tpMin, drdPct };
  });
  const totalDrdPct = taskResults.reduce((acc, r) => acc + r.drdPct, 0);
  const npseq =
    totalDrdPct > 0 ? criterionDb + 3 * Math.log2(totalDrdPct / 100) : 0;
  return { totalDrdPct, npseq, criterionDb, taskResults };
}

export const CASE_THEME_GROUPS: ThemeGroup[] = [
  {
    id: 'mitos',
    order: '01',
    title: 'Construcción, Carpintería y Obras Viales',
    subtitle:
      'Casos reales desde el taller de señaléticas de Don Juanito hasta esmeriles, soldadura y pavimentación.',
    accentHex: '#DC2626',
  },
  {
    id: 'biologia',
    order: '02',
    title: 'Industria Manufacturera, Maderera y Química',
    subtitle:
      'Ingreso de mediciones en aserraderos, imprentas con tolueno, cabinas de pintura, plásticos y embotelladoras.',
    accentHex: '#D97706',
  },
  {
    id: 'normativa',
    order: '03',
    title: 'Minería, Altura Geográfica y Turnos 12h',
    subtitle:
      'Cálculo de %DRD y NPSeq con ajuste por jornada extensa, altitud cordillerana y doble ataque en fundición.',
    accentHex: '#0A1F44',
  },
  {
    id: 'herramientas',
    order: '04',
    title: 'Comparativas Técnicas y Rubros Especiales',
    subtitle:
      'Contrastes entre criterios (q=3 vs q=5), dB(C)peak vs promedio, agroindustria, logística y clínicas.',
    accentHex: '#16A34A',
  },
];

function makeCaseReel(
  config: Omit<
    CaseReelMeta,
    'layerId' | 'keyStat' | 'socialCaption' | 'ctaText' | 'previewTimeSec'
  > & {
    keyStat?: string;
  }
): CaseReelMeta {
  const { totalDrdPct, npseq } = computeScenarioTotals(
    config.caseSpec.tasks,
    config.caseSpec.shiftHours
  );
  const peakText = config.caseSpec.peakAlertDbC
    ? ` · ${config.caseSpec.peakAlertDbC.toFixed(1)} dBCpeak`
    : '';
  const keyStat =
    config.keyStat ??
    `${Math.round(totalDrdPct)}% DRD · NPSeq ${npseq.toFixed(1)} dB(A)${peakText}`;

  return {
    ...config,
    layerId: 'casos-dosis',
    previewTimeSec: 11.8,
    ctaText: 'Simula tus mediciones gratis en oto.consultoria-sso.cl',
    keyStat,
    socialCaption: `📊 Caso práctico en Calculadora de Dosis: ${config.title}\n\n${config.hook}\n\nResultado simulado bajo criterio chileno PREXOR v4 / D.S. 594 (q = 3 dB): ${keyStat}.\n\nIngresa tus propias mediciones de terreno gratis en 👉 https://oto.consultoria-sso.cl`,
  };
}

export const CASE_REELS: CaseReelMeta[] = [
  // =========================================================================
  // SUB-BLOQUE 01: CONSTRUCCIÓN, CARPINTERÍA Y OBRAS VIALES (#13 - #17)
  // =========================================================================
  makeCaseReel({
    id: 13,
    slug: 'caso-don-juanito-carpintero-vial',
    themeId: 'mitos',
    themeLabel: 'Caso Obras Viales',
    accentHex: '#DC2626',
    durationSec: 18,
    title: 'Don Juanito: Carpintería de Señaléticas Viales',
    hook: 'Sierra circular a 100.6 dB(A), ingletadora a 101.1 dB(A) y martillo con 137.7 dBCpeak en su jornada de 8 horas.',
    normativeRefs: 'PREXOR v4 · D.S. N° 594 Arts. 70–77 · q = 3 dB',
    platforms: 'IG Reels · TikTok · LinkedIn',
    voiceoverScript: `Conoce a Don Juanito, carpintero en una constructora de obras viales que arma señaléticas toda la jornada. Medimos un minuto por tarea: ciento coma seis decibeles en sierra circular cortando tableros, ciento uno coma uno en ingletadora cortando palos, y noventa y cuatro coma siete con pico de ciento treinta y siete coma siete decibeles C al clavar con martillo. Al cargar los tiempos en la Calculadora de Dosis, alcanza mil quinientos sesenta y cuatro por ciento de dosis diaria y noventa y seis coma nueve decibeles equivalentes. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Don Juanito y sierra/ingletadora', hint: 'Presentación de Don Juanito, sierra circular 100.6 dBA e ingletadora 101.1 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Martillo 137.7 dBCpeak e ingreso', hint: 'Golpes de martillo 94.7 dBA y 137.7 dBCpeak y carga en calculadora' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 1564% DRD', hint: 'Cálculo de dosis total 1564% DRD y NPSeq 96.9 dB(A)' },
      { id: 'b4', sceneSec: 13.0, label: 'Alerta Peak y cierre', hint: 'Alerta de pico impulsivo 137.7 dBCpeak y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Don Juanito · Carpintero Vial',
      rubroTag: 'CONSTRUCTORA OBRAS VIALES · SEÑALÉTICAS',
      shiftHours: 8,
      layoutMode: 'peak-impulse',
      motif: 'don-juanito',
      peakAlertDbC: 137.7,
      tasks: [
        { name: 'Sierra circular (tableros)', detail: 'Corte longitudinal · 1 min medido', dbA: 100.6, minutes: 90 },
        { name: 'Ingletadora (palos)', detail: 'Corte transversal · 1 min medido', dbA: 101.1, minutes: 60 },
        { name: 'Martillo carpintero', detail: 'Serie clavos · 137.7 dBCpeak', dbA: 94.7, minutes: 180, peakDbC: 137.7 },
        { name: 'Armado y trazado', detail: 'Ruido de fondo taller', dbA: 78.0, minutes: 150 },
      ],
      verdictTitle: 'Sobreexposición crítica + riesgo impulsivo (137.7 dBCpeak)',
      verdictSub: 'Requiere control en sierra/ingletadora, rotación y selección EPA certificada.',
    },
  }),

  makeCaseReel({
    id: 14,
    slug: 'caso-don-juanito-control-ingenieria',
    themeId: 'mitos',
    themeLabel: 'Control en Taller',
    accentHex: '#16A34A',
    durationSec: 16,
    title: 'Don Juanito: Antes y Después del Control Acústico',
    hook: '¿Cuánto baja el %DRD en el taller vial al usar disco silencioso, rotación y clavadora amortiguada?',
    normativeRefs: 'Jerarquía de Control · PREXOR v4 · EPA ISO 4869-2',
    platforms: 'LinkedIn · IG Reels · Facebook',
    keyStat: '1564% → 159% DRD (-9.9 dB en fuente)',
    voiceoverScript: `Volvemos al taller de Don Juanito para comparar resultados en la Calculadora de Dosis. Sin medidas de control, su jornada marca mil quinientos sesenta y cuatro por ciento de dosis y noventa y seis coma nueve decibeles. Al instalar disco silencioso, reducir la ingletadora mediante rotación y pasar a clavadora amortiguada, la dosis cae a ciento cincuenta y nueve por ciento y ochenta y siete coma cero decibeles, haciendo viable proteger su oído con un fono bien seleccionado. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Escenario base 1564%', hint: 'Recordatorio de la dosis inicial de Don Juanito 1564% y 96.9 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Medidas de control en taller', hint: 'Ingreso de disco silencioso, rotación de ingletadora y clavadora amortiguada' },
      { id: 'b3', sceneSec: 8.6, label: 'Comparación 1564% vs 159%', hint: 'Comparación visual de caída a 159% DRD y 87.0 dB(A)' },
      { id: 'b4', sceneSec: 12.2, label: 'Selección EPA viable', hint: 'Cierre mostrando viabilidad del protector auditivo y frase final' },
    ],
    caseSpec: {
      workerName: 'Taller Vial · Escenario A vs. B',
      rubroTag: 'COMPARATIVA DE CONTROL EN FUENTE',
      shiftHours: 8,
      layoutMode: 'comparison',
      motif: 'ab-control',
      tasks: [
        { name: 'Sierra c/ disco silencioso', detail: 'Atenuación en fuente -7.6 dB', dbA: 93.0, minutes: 45 },
        { name: 'Ingletadora con rotación', detail: 'Encapsulada y turno dividido', dbA: 92.6, minutes: 30 },
        { name: 'Clavadora amortiguada', detail: 'Sin pico impulsivo crítico', dbA: 88.5, minutes: 120, peakDbC: 124.5 },
        { name: 'Armado y despacho', detail: 'Zona segregada del taller', dbA: 76.0, minutes: 285 },
      ],
      comparison: {
        before: {
          label: 'SIN CONTROL',
          sub: 'Jornada original taller',
          drdPct: 1564,
          npseq: 96.9,
          peakOrNote: '137.7 dBCpeak',
          accentHex: '#DC2626',
        },
        after: {
          label: 'CON CONTROL + ROTACIÓN',
          sub: 'Disco -7.6 dB + rotación',
          drdPct: 159,
          npseq: 87.0,
          peakOrNote: '124.5 dBCpeak',
          accentHex: '#16A34A',
        },
        deltaLabel: '-9.9 dB(A) equivalentes · -90% de dosis acumulada',
      },
      verdictTitle: 'Controlar la fuente baja la dosis en 90% antes del EPP',
      verdictSub: 'Permite seleccionar EPA en rango óptimo 68–75 dB(A) bajo el protector.',
    },
  }),

  makeCaseReel({
    id: 15,
    slug: 'caso-obra-gruesa-esmeril-rotomartillo',
    themeId: 'mitos',
    themeLabel: 'Obra Gruesa',
    accentHex: '#DC2626',
    durationSec: 16,
    title: 'Obra Gruesa: 75 Minutos de Esmeril Angular',
    hook: 'En obra civil, 75 minutos cortando fierro a 103.2 dB(A) generan más del 1050% de dosis por sí solos.',
    normativeRefs: 'PREXOR v4 · D.S. N° 594 · Construcción',
    platforms: 'IG Reels · TikTok · Facebook',
    voiceoverScript: `En obra gruesa, un maestro albañil cree que usar el esmeril angular un rato al día no es grave. Medimos sus tareas: ciento tres coma dos decibeles cortando fierro por setenta y cinco minutos, noventa y nueve coma cuatro decibeles en rotomartillo por ciento diez minutos y setenta y cuatro decibeles en fraguado. Al calcular en Ototox, la dosis se dispara a mil seiscientos noventa y un por ciento, demostrando que poco más de una hora de esmeril supera diez veces el límite legal. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Esmeril 103.2 dBA en obra', hint: 'Presentación del maestro con esmeril a 103.2 dB(A) por 75 minutos' },
      { id: 'b2', sceneSec: 4.5, label: 'Rotomartillo y cálculo', hint: 'Ingreso de rotomartillo 99.4 dBA y fraguado en calculadora' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 1691% DRD', hint: 'Explosión de la dosis a 1691% DRD y 97.2 dBA' },
      { id: 'b4', sceneSec: 12.4, label: 'Impacto de 75 minutos', hint: 'Conclusión del peso del esmeril y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Maestro Albañil · Obra Civil',
      rubroTag: 'CONSTRUCCIÓN · CORTE Y DEMOLICIÓN',
      shiftHours: 8,
      layoutMode: 'peak-impulse',
      motif: 'grinder',
      peakAlertDbC: 134.2,
      tasks: [
        { name: 'Esmeril angular 7"', detail: 'Corte fierro estriado', dbA: 103.2, minutes: 75 },
        { name: 'Rotomartillo en losa', detail: 'Impacto hormigón · 134.2 dBCpeak', dbA: 99.4, minutes: 110, peakDbC: 134.2 },
        { name: 'Fraguado y terminaciones', detail: 'Zona baja exposición', dbA: 74.0, minutes: 295 },
      ],
      verdictTitle: '75 min de esmeril = 1051% DRD por sí solos',
      verdictSub: 'Aislamiento acústico de zona de corte + doble protección en demolición.',
    },
  }),

  makeCaseReel({
    id: 16,
    slug: 'caso-maestranza-combo-soldadura-manganeso',
    themeId: 'mitos',
    themeLabel: 'Maestranza Metálica',
    accentHex: '#EA580C',
    durationSec: 17,
    title: 'Maestranza: Golpe de Combo + Soldadura MIG',
    hook: 'Desbaste metálico, soldadura con manganeso y golpes de combo a 139.1 dBCpeak en un mismo turno.',
    normativeRefs: 'PREXOR v4 Cap. 7.2 · D.S. N° 594 · Ototóxicos',
    platforms: 'LinkedIn · IG Reels · Facebook',
    voiceoverScript: `En una maestranza metalmecánica, un calderero arma vigas combinando ruido mecánico y humos de soldadura. Medimos noventa y ocho coma cinco decibeles en desbaste con galletero, ochenta y seis coma ocho en soldadura MIG con presencia de manganeso y monóxido, y noventa y seis coma dos decibeles con pico de ciento treinta y nueve coma uno decibeles C al golpear con combo. La Calculadora entrega setecientos sesenta y ocho por ciento de dosis y alerta sinérgica que exige vigilancia Nivel dos. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Calderero en maestranza', hint: 'Desbaste 98.5 dBA y soldadura MIG con manganeso/CO' },
      { id: 'b2', sceneSec: 4.5, label: 'Golpe combo 139.1 dBCpeak', hint: 'Registro de golpe de combo a 139.1 dBCpeak e ingreso en calculadora' },
      { id: 'b3', sceneSec: 8.6, label: '768% DRD + Sinergia', hint: 'Resultado 768% DRD y 93.8 dBA con co-exposición química' },
      { id: 'b4', sceneSec: 12.8, label: 'Alerta Nivel II', hint: 'Activación vigilancia Nivel II y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Calderero · Maestranza Vigas',
      rubroTag: 'METALMECÁNICA · RUIDO + HUMOS METÁLICOS',
      shiftHours: 8,
      layoutMode: 'coexposure',
      motif: 'welding',
      peakAlertDbC: 139.1,
      coExposureChem: 'Manganeso + Monóxido de Carbono',
      tasks: [
        { name: 'Desbaste con galletero', detail: 'Limpieza de cordones', dbA: 98.5, minutes: 120 },
        { name: 'Soldadura MIG/MAG', detail: 'Humos con Mn y CO', dbA: 86.8, minutes: 240, chemical: 'Mn + CO' },
        { name: 'Ajuste con golpe de combo', detail: 'Impacto acero · 139.1 dBCpeak', dbA: 96.2, minutes: 45, peakDbC: 139.1 },
        { name: 'Trazado en mesa', detail: 'Medición de piezas', dbA: 75.0, minutes: 75 },
      ],
      verdictTitle: 'Pico 139.1 dBCpeak + Co-exposición Manganeso/CO',
      verdictSub: 'Paso obligatorio a Vigilancia Nivel II PREXOR + extracción de humos.',
    },
  }),

  makeCaseReel({
    id: 17,
    slug: 'caso-pavimentacion-vial-asfalto-hidrocarburos',
    themeId: 'mitos',
    themeLabel: 'Pavimentación Vial',
    accentHex: '#D97706',
    durationSec: 16,
    title: 'Pavimentación Vial: Cortadora de Asfalto y Rodillo',
    hook: '45 minutos con cortadora de pavimento a 104.5 dB(A) más 4 horas en rodillo y vapores asfálticos.',
    normativeRefs: 'PREXOR v4 · D.S. N° 594 · Faena Vial',
    platforms: 'IG Reels · LinkedIn · Facebook',
    voiceoverScript: `En faenas de pavimentación urbana, la cuadrilla mezcla ruido intenso y solventes asfálticos. Medimos ciento cuatro coma cinco decibeles en cortadora de pavimento durante cuarenta y cinco minutos, noventa y tres coma ocho decibeles en rodillo vibratorio por cuatro horas y ochenta y tres coma cinco decibeles durante el riego de liga con vapores aromáticos. Al procesar la jornada en la Calculadora de Dosis, resulta mil doscientos cincuenta y nueve por ciento de dosis y noventa y seis coma cero decibeles equivalentes. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Cortadora asfalto 104.5 dBA', hint: 'Apertura con cortadora de pavimento 104.5 dBA y rodillo 93.8 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Riego asfáltico y cálculo', hint: 'Carga de las 3 tareas incluyendo vapores aromáticos en calculadora' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 1259% DRD', hint: 'Dosis de 1259% DRD y NPSeq 96.0 dBA' },
      { id: 'b4', sceneSec: 12.2, label: 'Protección combinada', hint: 'Necesidad de EPA + control respiratorio y cierre' },
    ],
    caseSpec: {
      workerName: 'Operador Vial · Cuadrilla Asfalto',
      rubroTag: 'PAVIMENTACIÓN · RUIDO + HIDROCARBUROS',
      shiftHours: 8,
      layoutMode: 'coexposure',
      motif: 'asphalt',
      coExposureChem: 'Hidrocarburos aromáticos (riego liga)',
      tasks: [
        { name: 'Cortadora de pavimento', detail: 'Disco diamante en asfalto', dbA: 104.5, minutes: 45 },
        { name: 'Rodillo vibratorio', detail: 'Compactación en pista', dbA: 93.8, minutes: 240 },
        { name: 'Riego de liga asfáltico', detail: 'Vapores hidrocarburos', dbA: 83.5, minutes: 195, chemical: 'Solventes' },
      ],
      verdictTitle: '1259% DRD con exposición dérmica/inhalatoria simultánea',
      verdictSub: '45 min de corte de pavimento aportan 848% DRD del turno completo.',
    },
  }),

  // =========================================================================
  // SUB-BLOQUE 02: INDUSTRIA MANUFACTURERA, MADERERA Y QUÍMICA (#18 - #22)
  // =========================================================================
  makeCaseReel({
    id: 18,
    slug: 'caso-aserradero-sierra-huincha-cepilladora',
    themeId: 'biologia',
    themeLabel: 'Industria Maderera',
    accentHex: '#D97706',
    durationSec: 16,
    title: 'Aserradero (Turno 9h): Sierra Huincha y Cepilladora',
    hook: 'En línea maderera con turno de 9 horas, el límite baja a 84.5 dB(A) y la dosis supera el 2640%.',
    normativeRefs: 'D.S. N° 594 Art. 75 · PREXOR · Industria Maderera',
    platforms: 'LinkedIn · IG Reels · TikTok',
    voiceoverScript: `En un aserradero de nueve horas de turno, el criterio diario de exposición baja a ochenta y cuatro coma cinco decibeles. Medimos noventa y nueve coma ocho decibeles en sierra huincha por tres horas y media, ciento dos decibeles en cepilladora de cuatro caras por dos horas y ochenta y cuatro decibeles en apilado. Al ingresar el turno ajustado en la Calculadora de Dosis, el porcentaje alcanza dos mil seiscientos cuarenta y un por ciento, exigiendo cabinas insonorizadas y doble protección. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Aserradero turno 9h', hint: 'Presentación de sierra huincha 99.8 dBA y cepilladora 102.0 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Ajuste criterio 84.5 dBA', hint: 'Ajuste de jornada de 9 horas e ingreso de tiempos en calculadora' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 2641% DRD', hint: 'Dosis extrema de 2641% DRD y NPSeq 98.7 dBA' },
      { id: 'b4', sceneSec: 12.2, label: 'Cabinas y doble EPA', hint: 'Recomendación de cabinas acústicas y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Operador Línea · Aserradero Sur',
      rubroTag: 'INDUSTRIA MADERERA · TURNO 9 HORAS',
      shiftHours: 9,
      layoutMode: 'altitude-shift',
      motif: 'sawmill',
      tasks: [
        { name: 'Sierra huincha principal', detail: 'Aserrío trozos · 3.5 h', dbA: 99.8, minutes: 210 },
        { name: 'Cepilladora 4 caras', detail: 'Alta frecuencia · 2.0 h', dbA: 102.0, minutes: 120 },
        { name: 'Apilado y clasificación', detail: 'Fin de línea · 3.5 h', dbA: 84.0, minutes: 210 },
      ],
      verdictTitle: '2641% DRD · Criterio ajustado 84.5 dB(A) por turno 9h',
      verdictSub: 'Indispensable encapsular cepilladora + implementar doble protección auditiva.',
    },
  }),

  makeCaseReel({
    id: 19,
    slug: 'caso-imprenta-offset-tolueno',
    themeId: 'biologia',
    themeLabel: 'Imprentas y Ototóxicos',
    accentHex: '#D97706',
    durationSec: 16,
    title: 'Imprenta Offset: Ruido Moderado + Lavado con Tolueno',
    hook: '88.1 dB(A) equivalentes parecen manejables, pero limpiar rodillos con Tolueno dispara el riesgo coclear.',
    normativeRefs: 'PREXOR Cap. 7.2 c) · D.S. N° 594 Piel · ACGIH OTO',
    platforms: 'LinkedIn · IG Reels · Facebook',
    voiceoverScript: `En una imprenta offset, un prensista trabaja seis horas a ochenta y nueve coma dos decibeles y dedica sesenta minutos al lavado de rodillos con tolueno y xileno a ochenta y uno coma cinco decibeles. En la Calculadora de Dosis el resultado marca doscientos cuatro por ciento y ochenta y ocho coma un decibeles equivalentes, pero al marcar la presencia de solventes ototóxicos con absorción por piel, el sistema activa alerta sinérgica y exige control químico urgente. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Prensa offset 89.2 dBA', hint: 'Prensista trabajando 6 horas a 89.2 dBA y lavado con tolueno' },
      { id: 'b2', sceneSec: 4.5, label: 'Ingreso Tolueno/Xileno', hint: 'Carga en calculadora y activación de ototóxico dérmico' },
      { id: 'b3', sceneSec: 8.6, label: '204% DRD + Alerta Sinérgica', hint: 'NPSeq 88.1 dBA con alerta sinérgica por solventes' },
      { id: 'b4', sceneSec: 12.2, label: 'Sustitución y Nivel II', hint: 'Sustitución de solvente y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Prensista Gráfico · Turno Noche',
      rubroTag: 'IMPRENTAS · RUIDO + TOLUENO / XILENO',
      shiftHours: 8,
      layoutMode: 'coexposure',
      motif: 'printing',
      coExposureChem: 'Tolueno + Xileno (Piel · ACGIH OTO)',
      tasks: [
        { name: 'Prensa rotativa offset', detail: 'Operación continua 6 h', dbA: 89.2, minutes: 360 },
        { name: 'Lavado rodillos con Tolueno', detail: 'Absorción dérmica/inhalatoria', dbA: 81.5, minutes: 60, chemical: 'Tolueno' },
        { name: 'Control color y preprensa', detail: 'Sala adjunta', dbA: 72.0, minutes: 60 },
      ],
      verdictTitle: '204% DRD amplificado por Tolueno y Xileno',
      verdictSub: 'Sustituir solvente aromático (Química Verde) + guantes y vigilancia Nivel II.',
    },
  }),

  makeCaseReel({
    id: 20,
    slug: 'caso-taller-pintura-automotriz-thinner',
    themeId: 'biologia',
    themeLabel: 'Pintura Automotriz',
    accentHex: '#EA580C',
    durationSec: 16,
    title: 'Pintura Automotriz: Lijadora, Soplete y Thinner',
    hook: 'Solo 35 minutos sopleteando aire comprimido a 97.5 dB(A) suman más que 3 horas en cabina de pintura.',
    normativeRefs: 'PREXOR v4 · D.S. N° 594 · Ototóxicos Aromáticos',
    platforms: 'IG Reels · TikTok · Facebook',
    voiceoverScript: `En un taller de desabolladura y pintura, el trabajador alterna lijado roto-orbital a noventa y dos coma cuatro decibeles, treinta y cinco minutos de soplete neumático a noventa y siete coma cinco decibeles y tres horas pintando con thinner a ochenta y cuatro coma dos decibeles. Al ingresar las tareas en la Calculadora, obtiene trescientos treinta y ocho por ciento de dosis, donde el soplete y los vapores de tolueno y etilbenceno dominan el daño auditivo. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Lijado y soplete 97.5 dBA', hint: 'Lijadora 92.4 dBA y soplete neumático 97.5 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Cabina con thinner', hint: 'Ingreso de cabina de pintura con tolueno/etilbenceno en calculadora' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 338% DRD', hint: 'Cálculo de 338% DRD y NPSeq 90.3 dBA' },
      { id: 'b4', sceneSec: 12.2, label: 'Boquilla silenciosa + PPE', hint: 'Control de soplete y solventes más cierre' },
    ],
    caseSpec: {
      workerName: 'Pintor Automotriz · Cabina',
      rubroTag: 'PINTURA · AIRE COMPRIMIDO + THINNER',
      shiftHours: 8,
      layoutMode: 'coexposure',
      motif: 'paint',
      coExposureChem: 'Tolueno + Etilbenceno + Xileno',
      tasks: [
        { name: 'Lijado roto-orbital', detail: 'Preparación carrocería', dbA: 92.4, minutes: 150 },
        { name: 'Soplete aire comprimido', detail: 'Limpieza alta frecuencia', dbA: 97.5, minutes: 35 },
        { name: 'Pintura en cabina', detail: 'Pistola + mezcla thinner', dbA: 84.2, minutes: 180, chemical: 'Etilbenceno' },
        { name: 'Preparación de mezcla', detail: 'Cuarto de pinturas', dbA: 76.0, minutes: 115 },
      ],
      verdictTitle: '338% DRD · 35 min de soplete aportan 131% DRD',
      verdictSub: 'Cambiar boquilla neumática por modelo silencioso + extracción de cabina.',
    },
  }),

  makeCaseReel({
    id: 21,
    slug: 'caso-plasticos-fibra-estireno-molino',
    themeId: 'biologia',
    themeLabel: 'Plásticos y Resinas',
    accentHex: '#DC2626',
    durationSec: 16,
    title: 'Plásticos y Resinas: Molino 98.9 dB(A) + Estireno',
    hook: 'Moler rechazos 90 minutos y laminar 5 horas con Estireno eleva la dosis a 514% DRD con sinergia coclear.',
    normativeRefs: 'ACGIH OTO 2024 · D.S. N° 594 · PREXOR v4',
    platforms: 'LinkedIn · IG Reels · Facebook',
    voiceoverScript: `En una planta de plásticos y fibra de vidrio, el operario alimenta un molino triturador noventa minutos a noventa y ocho coma nueve decibeles y luego lamina cinco horas a ochenta y tres coma seis decibeles expuesto a estireno. Al cargar ambos procesos en la Calculadora de Dosis, el resultado marca quinientos catorce por ciento de dosis y noventa y dos coma un decibeles equivalentes, sumado a la toxicidad directa del estireno sobre la cóclea. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Molino 98.9 dBA', hint: 'Molienda de plásticos a 98.9 dBA por 90 minutos' },
      { id: 'b2', sceneSec: 4.5, label: 'Laminado con Estireno', hint: '5 horas de laminado con estireno ingresadas a la calculadora' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 514% DRD', hint: '514% DRD, NPSeq 92.1 dBA y sinergia coclear' },
      { id: 'b4', sceneSec: 12.2, label: 'Control dual ruido + estireno', hint: 'Llamado a control en fuente y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Operario Resinas · Planta Fibra',
      rubroTag: 'PLÁSTICOS · MOLINO + ESTIRENO',
      shiftHours: 8,
      layoutMode: 'coexposure',
      motif: 'plastics',
      coExposureChem: 'Estireno (LPP 40 ppm · ACGIH OTO)',
      tasks: [
        { name: 'Molino triturador plásticos', detail: 'Alimentación de rechazos', dbA: 98.9, minutes: 90 },
        { name: 'Laminado fibra y resina', detail: 'Emisión continua Estireno', dbA: 83.6, minutes: 300, chemical: 'Estireno' },
        { name: 'Embalaje y despacho', detail: 'Nave secundaria', dbA: 77.0, minutes: 90 },
      ],
      verdictTitle: '514% DRD · Estireno ataca células ciliadas externas',
      verdictSub: 'Ventilación por dilución insuficiente: requiere captación localizada + EPA.',
    },
  }),

  makeCaseReel({
    id: 22,
    slug: 'caso-embotelladora-sopladora-pet-vidrio',
    themeId: 'biologia',
    themeLabel: 'Alimentos y Bebidas',
    accentHex: '#0284C7',
    durationSec: 16,
    title: 'Embotelladora: Sopladora PET y Choque de Vidrio',
    hook: 'Entre sopladora a 95.4 dB(A) y línea de vidrio con picos de 128.4 dBC, la dosis llega al 703%.',
    normativeRefs: 'PREXOR v4 · NCh 1331 · Bandas Agudas 2–4 kHz',
    platforms: 'IG Reels · LinkedIn · Facebook',
    voiceoverScript: `En una embotelladora de alta velocidad, el ruido agudo de las botellas parece cotidiano para el equipo. Medimos tres horas en sopladora PET a noventa y cinco coma cuatro decibeles y tres horas y media en línea de vidrio a noventa y tres coma un decibeles con picos de ciento veintiocho coma cuatro decibeles C. Al procesar la jornada en la Calculadora de Dosis, el trabajador acumula setecientos tres por ciento de dosis, exigiendo protectores calibrados en frecuencias agudas. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Sopladora PET 95.4 dBA', hint: 'Medición en sopladora PET y línea de envasado de vidrio' },
      { id: 'b2', sceneSec: 4.5, label: 'Ingreso en calculadora', hint: 'Carga de 180 y 210 minutos con picos de 128.4 dBC' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 703% DRD', hint: 'Dosis de 703% DRD y NPSeq 93.4 dBA' },
      { id: 'b4', sceneSec: 12.2, label: 'EPA para bandas agudas', hint: 'Selección de protector por octavas y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Operaria Envasado · Línea 02',
      rubroTag: 'ALIMENTOS Y BEBIDAS · ALTA FRECUENCIA',
      shiftHours: 8,
      layoutMode: 'standard-calc',
      motif: 'bottling',
      tasks: [
        { name: 'Sopladora envases PET', detail: 'Descarga neumática 3.0 h', dbA: 95.4, minutes: 180 },
        { name: 'Llenadora línea vidrio', detail: 'Impacto continuo 128.4 dBC', dbA: 93.1, minutes: 210, peakDbC: 128.4 },
        { name: 'Control calidad y etiquetado', detail: 'Puesto periférico', dbA: 78.5, minutes: 90 },
      ],
      verdictTitle: '703% DRD · Energía concentrada entre 2 y 4 kHz',
      verdictSub: 'Seleccionar EPA mediante método Bandas de Octava (ISO 4869-2).',
    },
  }),

  // =========================================================================
  // SUB-BLOQUE 03: MINERÍA, ALTURA GEOGRÁFICA Y TURNOS 12H (#23 - #27)
  // =========================================================================
  makeCaseReel({
    id: 23,
    slug: 'caso-mineria-altura-turno-12h-jumbo',
    themeId: 'normativa',
    themeLabel: 'Minería 3.800 msnm',
    accentHex: '#0A1F44',
    durationSec: 17,
    title: 'Minería 3.800 msnm (Turno 12h): Perforación Jumbo',
    hook: 'Con turno 7x7 de 12 horas el límite cae a 83.2 dB(A), y el Jumbo a 103.5 dB(A) dispara la dosis a 3747%.',
    normativeRefs: 'D.S. N° 594 Art. 75 · PREXOR Turno 12h · Doble EPA',
    platforms: 'LinkedIn · IG Reels · Minería',
    voiceoverScript: `En gran minería a tres mil ochocientos metros de altura y turnos excepcionales de doce horas, el criterio diario de ruido baja a ochenta y tres coma dos decibeles. Medimos cuatro horas en perforación Jumbo a ciento tres coma cinco decibeles, tres horas en acuñadura a noventa y un decibeles y cinco horas en traslado a setenta y cuatro coma cinco decibeles. La Calculadora entrega tres mil setecientos cuarenta y siete por ciento de dosis, haciendo obligatoria la doble protección auditiva. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Faena 3800 msnm y Jumbo', hint: 'Turno 12h en altura con criterio 83.2 dBA y Jumbo 103.5 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Carga turno 12 horas', hint: 'Ingreso de 240, 180 y 300 minutos en la Calculadora de Dosis' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 3747% DRD', hint: 'Explosión a 3747% DRD y NPSeq 98.9 dBA' },
      { id: 'b4', sceneSec: 12.6, label: 'Doble protección auditiva', hint: 'Exigencia de tapón + fono y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Operador Jumbo · Faena Cordillera',
      rubroTag: 'MINERÍA SUBTERRÁNEA · 3.800 MSNM · 12H',
      shiftHours: 12,
      altitudeMeters: 3800,
      layoutMode: 'altitude-shift',
      motif: 'mining-height',
      tasks: [
        { name: 'Perforación Jumbo frente', detail: '4.0 h frente activo', dbA: 103.5, minutes: 240 },
        { name: 'Acuñadura y carguío', detail: 'Equipo diesel cercano', dbA: 91.0, minutes: 180 },
        { name: 'Traslado y cabina espera', detail: '5.0 h baja exposición', dbA: 74.5, minutes: 300 },
      ],
      verdictTitle: '3747% DRD · Criterio ajustado 83.2 dB(A) por turno 12h',
      verdictSub: 'Exige doble EPA (tapón + fono dieléctrico) y pausa en cámara insonorizada.',
    },
  }),

  makeCaseReel({
    id: 24,
    slug: 'caso-fundicion-cobre-co-plomo',
    themeId: 'normativa',
    themeLabel: 'Fundición y Ototóxicos',
    accentHex: '#DC2626',
    durationSec: 16,
    title: 'Fundición de Cobre: Quemadores + CO y Plomo',
    hook: '969% DRD de ruido combinados con Monóxido de Carbono y Plomo atacan cóclea y vía auditiva central.',
    normativeRefs: 'D.S. N° 594 Arts. 59–66 · PREXOR v4 · ACGIH OTO',
    platforms: 'LinkedIn · IG Reels · Facebook',
    voiceoverScript: `En una nave de fundición de cobre, el riesgo auditivo es doble: mecánico y neurotóxico. El trabajador opera tres horas junto a quemadores de noventa y siete coma ocho decibeles, dos horas y media en limpieza de escoria a noventa y tres coma cinco decibeles y el resto en monitoreo con exposición a monóxido de carbono y plomo. Al simularlo en la Calculadora, la dosis llega a novecientos sesenta y nueve por ciento con ataque simultáneo a cóclea y vía auditiva central. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Quemadores 97.8 dBA', hint: 'Presentación de quemadores de fundición y limpieza de escoria' },
      { id: 'b2', sceneSec: 4.5, label: 'Carga CO y Plomo', hint: 'Ingreso de tareas más agentes centrales CO y Plomo' },
      { id: 'b3', sceneSec: 8.6, label: '969% DRD + Doble ataque', hint: 'Resultado 969% DRD y alerta cóclea + vía central' },
      { id: 'b4', sceneSec: 12.2, label: 'Vigilancia ampliada', hint: 'Importancia de HFA/BAEP y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Operador Convertidor · Fundición',
      rubroTag: 'FUNDICIÓN COBRE · RUIDO + CO + PLOMO',
      shiftHours: 8,
      layoutMode: 'coexposure',
      motif: 'foundry',
      coExposureChem: 'Monóxido de Carbono + Plomo (Vía Central)',
      tasks: [
        { name: 'Quemador y soplado convertidor', detail: 'Alta presión térmica', dbA: 97.8, minutes: 180 },
        { name: 'Limpieza de escoria', detail: 'Martillo neumático y grúa', dbA: 93.5, minutes: 150 },
        { name: 'Monitoreo nave fundición', detail: 'CO + Pb en suspensión', dbA: 84.0, minutes: 150, chemical: 'CO + Pb' },
      ],
      verdictTitle: '969% DRD · Doble daño: cóclea + tronco cerebral',
      verdictSub: 'Control de LPP corregido para CO/Pb + seguimiento con HFA y BAEP.',
    },
  }),

  makeCaseReel({
    id: 25,
    slug: 'caso-chancado-60-minutos-definen-turno',
    themeId: 'normativa',
    themeLabel: 'Chancado de Áridos',
    accentHex: '#EA580C',
    durationSec: 16,
    title: 'Planta Chancadora: 60 Minutos Definen el Turno',
    hook: '6 horas en sala de control a 76 dB(A) no compensan 1 hora destrabando el buzón a 105.2 dB(A).',
    normativeRefs: 'PREXOR v4 · D.S. N° 594 · Regla Logarítmica q = 3',
    platforms: 'IG Reels · TikTok · LinkedIn',
    voiceoverScript: `Un operador de chancadora pasa seis horas en una sala de control tranquila a setenta y seis decibeles, pero durante sesenta minutos sale a destrabar el buzón primario a ciento cinco coma dos decibeles. Muchos creen que el promedio del día será bajo, pero la razón logarítmica de tres decibeles es implacable: la Calculadora de Dosis muestra mil trescientos cuarenta y seis por ciento de dosis y noventa y seis coma tres decibeles equivalentes por esa única hora. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: '6h en sala vs 1h buzón', hint: 'Contraste entre 6h en sala de 76 dBA y 1h a 105.2 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Ingreso en calculadora', hint: 'Carga de 60 min a 105.2 dBA y 360 min a 76 dBA' },
      { id: 'b3', sceneSec: 8.6, label: '1346% DRD por 1 hora', hint: 'Demostración de 1346% DRD y NPSeq 96.3 dBA' },
      { id: 'b4', sceneSec: 12.2, label: 'No subestimar tareas cortas', hint: 'Regla logarítmica q=3 y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Operador Chancado · Áridos',
      rubroTag: 'MINERÍA NO METÁLICA · EXPOSICIÓN INTERMITENTE',
      shiftHours: 8,
      layoutMode: 'standard-calc',
      motif: 'crusher',
      tasks: [
        { name: 'Destrabe buzón primario', detail: 'Solo 1 hora del turno', dbA: 105.2, minutes: 60 },
        { name: 'Sala de control acústica', detail: '6 horas de monitoreo', dbA: 76.0, minutes: 360 },
        { name: 'Inspección correa patio', detail: 'Recorrido 1 hora', dbA: 82.0, minutes: 60 },
      ],
      verdictTitle: '1 hora a 105.2 dB(A) = 1330% DRD (99% de toda la dosis)',
      verdictSub: 'Prohibido ingresar al buzón sin doble protección ni pica hidráulica remota.',
    },
  }),

  makeCaseReel({
    id: 26,
    slug: 'caso-cabina-caex-vs-cargador-sin-sellos',
    themeId: 'normativa',
    themeLabel: 'Mantención de Cabinas',
    accentHex: '#16A34A',
    durationSec: 16,
    title: 'Cabina Presurizada (9% DRD) vs. Sellos Dañados (348%)',
    hook: 'Mismo turno de 8 horas operando maquinaria pesada: un burlete de puerta roto multiplica la dosis por 37.',
    normativeRefs: 'PREXOR Nivel de Acción 50% DRD · Mantenimiento Cabinas',
    platforms: 'LinkedIn · IG Reels · Facebook',
    keyStat: '9.4% DRD (74.8 dBA) vs. 348% DRD (90.4 dBA)',
    voiceoverScript: `Comparamos dos cabinas de maquinaria pesada durante ocho horas en la Calculadora de Dosis. En un camión minero con cabina hermética y sellos en buen estado, el interior marca setenta y cuatro coma ocho decibeles, generando apenas nueve coma cuatro por ciento de dosis, muy bajo el nivel de acción. En un cargador frontal con burletes rotos y ventana mal cerrada a noventa coma cuatro decibeles, la dosis salta a trescientos cuarenta y ocho por ciento, multiplicando el riesgo treinta y siete veces. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Cabina hermética 74.8 dBA', hint: 'Medición dentro de cabina presurizada en buen estado' },
      { id: 'b2', sceneSec: 4.5, label: 'Cabina con sellos rotos', hint: 'Ingreso comparativo de cabina a 90.4 dBA por falta de mantención' },
      { id: 'b3', sceneSec: 8.6, label: '9.4% vs 348% DRD', hint: 'Comparación directa A vs B (37 veces más dosis)' },
      { id: 'b4', sceneSec: 12.2, label: 'Mantención preventiva evita EPA', hint: 'Reparar burletes evita vigilancia y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Operador Equipo Móvil · Faena',
      rubroTag: 'COMPARATIVA CABINA HERMÉTICA VS. SELLOS ROTOS',
      shiftHours: 8,
      layoutMode: 'comparison',
      motif: 'truck-cab',
      tasks: [
        { name: 'Cargador sin sellos de puerta', detail: 'Cabina ruidosa 8 h', dbA: 90.4, minutes: 480 },
      ],
      comparison: {
        before: {
          label: 'SELLOS ROTOS',
          sub: 'Burletes dañados 8 h',
          drdPct: 348,
          npseq: 90.4,
          peakOrNote: 'Vigilancia PREXOR',
          accentHex: '#DC2626',
        },
        after: {
          label: 'CABINA HERMÉTICA',
          sub: 'Sellos y A/C operativos',
          drdPct: 9.4,
          npseq: 74.8,
          peakOrNote: '< Nivel de Acción',
          accentHex: '#16A34A',
        },
        deltaLabel: 'Mantener sellos reduce 37× la dosis diaria sin depender de EPP',
      },
      verdictTitle: 'Un burlete roto dispara el puesto sobre el 100% DRD',
      verdictSub: 'El mantenimiento preventivo de cabinas saca al trabajador de zona de riesgo.',
    },
  }),

  makeCaseReel({
    id: 27,
    slug: 'caso-laboratorio-quimico-pulverizador-hexano',
    themeId: 'normativa',
    themeLabel: 'Laboratorio Minero',
    accentHex: '#0A1F44',
    durationSec: 16,
    title: 'Laboratorio Químico: Pulverizador + n-Hexano',
    hook: '120 minutos pulverizando muestras a 96.8 dB(A) más n-Hexano en campana suman 403% DRD sinérgico.',
    normativeRefs: 'D.S. N° 594 · PREXOR v4 · Neuro/Ototoxicidad',
    platforms: 'LinkedIn · IG Reels · Facebook',
    voiceoverScript: `En un laboratorio químico minero, el analista prepara muestras dos horas en pulverizador de anillos a noventa y seis coma ocho decibeles y luego trabaja cuatro horas en campana con n-hexano y disulfuro de carbono a ochenta y un decibeles. Al cargar la rutina en la Calculadora de Dosis, el resultado marca cuatrocientos tres por ciento de dosis y noventa y un decibeles equivalentes, combinando impacto coclear y riesgo químico neurotóxico. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Pulverizador 96.8 dBA', hint: 'Preparación mecánica de muestras a 96.8 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Campana con n-Hexano', hint: '4 horas con n-Hexano y CS2 ingresadas a la calculadora' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 403% DRD', hint: '403% DRD y NPSeq 91.0 dBA con sinergia química' },
      { id: 'b4', sceneSec: 12.2, label: 'Cabina de molienda y control', hint: 'Encerramiento del pulverizador y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Analista Muestras · Laboratorio',
      rubroTag: 'LABORATORIO QUÍMICO · PULVERIZADOR + SOLVENTES',
      shiftHours: 8,
      layoutMode: 'coexposure',
      motif: 'chem-lab',
      coExposureChem: 'n-Hexano + Disulfuro de Carbono',
      tasks: [
        { name: 'Pulverizador de anillos', detail: 'Sala preparación mecánica', dbA: 96.8, minutes: 120 },
        { name: 'Digestión en campana', detail: 'n-Hexano y CS2 · 4 h', dbA: 81.0, minutes: 240, chemical: 'n-Hexano' },
        { name: 'Registro y balanza', detail: 'Sala limpia', dbA: 70.0, minutes: 120 },
      ],
      verdictTitle: '403% DRD + Neuro/Ototoxicidad por n-Hexano y CS2',
      verdictSub: 'Operar pulverizador en cabina cerrada + verificar velocidad frontal en campana.',
    },
  }),

  // =========================================================================
  // SUB-BLOQUE 04: COMPARATIVAS TÉCNICAS Y RUBROS ESPECIALES (#28 - #32)
  // =========================================================================
  makeCaseReel({
    id: 28,
    slug: 'caso-agroindustria-tractor-organofosforados',
    themeId: 'herramientas',
    themeLabel: 'Agroindustria',
    accentHex: '#16A34A',
    durationSec: 16,
    title: 'Agroindustria: Tractor Atomizador + Organofosforados',
    hook: '5 horas conduciendo tractor abierto a 93.6 dB(A) aplicando organofosforados alcanza 466% DRD.',
    normativeRefs: 'PREXOR v4 · D.S. N° 594 · Evidencia Ototóxica Agrícola',
    platforms: 'IG Reels · Facebook · LinkedIn',
    voiceoverScript: `En temporadas agrícolas, el riesgo auditivo suele pasar inadvertido. Un tractorista aplica fitosanitarios durante cinco horas en un equipo sin cabina a noventa y tres coma seis decibeles expuesto además a organofosforados, y completa tres horas en bodega a setenta y nueve coma cinco decibeles. Al ingresar el escenario en la Calculadora de Dosis, el turno alcanza cuatrocientos sesenta y seis por ciento de dosis y noventa y uno coma siete decibeles con potencia otoneurotóxica. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Tractor abierto 93.6 dBA', hint: 'Operación de tractor atomizador sin cabina a 93.6 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Ingreso Organofosforados', hint: 'Carga de 300 min con organofosforados en la calculadora' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 466% DRD', hint: 'Cálculo de 466% DRD y NPSeq 91.7 dBA' },
      { id: 'b4', sceneSec: 12.2, label: 'Cabina con filtro + EPA', hint: 'Protección combinada y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Tractorista Agrícola · Huerto',
      rubroTag: 'AGROINDUSTRIA · RUIDO + ORGANOFOSFORADOS',
      shiftHours: 8,
      layoutMode: 'coexposure',
      motif: 'agro',
      coExposureChem: 'Plaguicidas Organofosforados',
      tasks: [
        { name: 'Tractor atomizador sin cabina', detail: 'Aplicación 5.0 h huerto', dbA: 93.6, minutes: 300, chemical: 'Organofosf.' },
        { name: 'Carga e insumos en bodega', detail: 'Apoyo logístico 3.0 h', dbA: 79.5, minutes: 180 },
      ],
      verdictTitle: '466% DRD · Sinergia estacional Ruido + Organofosforados',
      verdictSub: 'Priorizar tractor con cabina presurizada filtro carbón + copa auditiva.',
    },
  }),

  makeCaseReel({
    id: 29,
    slug: 'caso-logistica-frigorifico-soplado-aire',
    themeId: 'herramientas',
    themeLabel: 'Logística y Frío',
    accentHex: '#16A34A',
    durationSec: 16,
    title: 'Centro Logístico: 25 Minutos de Soplado Dispararon la Dosis',
    hook: 'Cambiar una boquilla de aire de 98.2 dB(A) por una venturi silenciosa reduce la dosis de 264% a 157% DRD.',
    normativeRefs: 'PREXOR v4 · Control Neumático · D.S. N° 594',
    platforms: 'LinkedIn · IG Reels · Facebook',
    keyStat: '264% → 157% DRD cambiando solo la boquilla',
    voiceoverScript: `En un centro logístico y frigorífico, un operario pasa cuatro horas junto a compresores de ochenta y nueve coma seis decibeles y dedica veinticinco minutos a sopletear pallets con pistola de aire a noventa y ocho coma dos decibeles. La Calculadora muestra doscientos sesenta y cuatro por ciento de dosis, donde casi la mitad proviene de esos veinticinco minutos. Al cambiar la boquilla tradicional por una venturi silenciosa de ochenta y tres decibeles, la dosis cae a ciento cincuenta y siete por ciento. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Centro logístico y soplado', hint: 'Compresores 89.6 dBA y 25 min de pistola neumática 98.2 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Simulación con venturi', hint: 'Comparación en calculadora al cambiar por boquilla venturi 83 dBA' },
      { id: 'b3', sceneSec: 8.6, label: 'Caída 264% → 157% DRD', hint: 'Reducción del 41% de dosis total cambiando la boquilla' },
      { id: 'b4', sceneSec: 12.2, label: 'Solución económica rápida', hint: 'Control de bajo costo y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Operario Centro Distribución',
      rubroTag: 'LOGÍSTICA · BOQUILLA ESTÁNDAR VS. VENTURI',
      shiftHours: 8,
      layoutMode: 'comparison',
      motif: 'logistics',
      tasks: [
        { name: 'Zona compresores / andén', detail: 'Operación 4.0 h', dbA: 89.6, minutes: 240 },
        { name: 'Soplado pallets (pistola)', detail: '25 min a 98.2 dB(A)', dbA: 98.2, minutes: 25 },
        { name: 'Picking y despacho', detail: 'Nave general 3.6 h', dbA: 78.0, minutes: 215 },
      ],
      comparison: {
        before: {
          label: 'BOQUILLA ESTÁNDAR',
          sub: '25 min a 98.2 dB(A)',
          drdPct: 264,
          npseq: 89.2,
          peakOrNote: '110% solo por soplete',
          accentHex: '#DC2626',
        },
        after: {
          label: 'BOQUILLA VENTURI',
          sub: '25 min a 83.0 dB(A)',
          drdPct: 157,
          npseq: 87.0,
          peakOrNote: '-15.2 dB en boquilla',
          accentHex: '#16A34A',
        },
        deltaLabel: '-41% de dosis diaria con recambio de boquilla de bajo costo',
      },
      verdictTitle: 'Un cambio simple en la pistola de aire ahorra 107% DRD',
      verdictSub: 'Regula presión de línea y exige boquillas certificadas anti-turbulencia.',
    },
  }),

  makeCaseReel({
    id: 30,
    slug: 'comparativa-chile-q3-vs-osha-q5-don-juanito',
    themeId: 'herramientas',
    themeLabel: 'Norma Chile vs OSHA',
    accentHex: '#0A1F44',
    durationSec: 17,
    title: 'Don Juanito: Criterio Chile (q = 3) vs. OSHA (q = 5)',
    hook: 'Con las mismas mediciones del carpintero, Chile arroja 1564% DRD mientras una app con q = 5 dice 212%.',
    normativeRefs: 'D.S. N° 594 / PREXOR (q = 3) vs. OSHA PEL (q = 5)',
    platforms: 'LinkedIn · IG Reels · TikTok',
    keyStat: '1564% (Chile q=3) vs. 212% (OSHA q=5)',
    voiceoverScript: `Cuidado con usar calculadoras extranjeras en auditorías chilenas. Tomamos exactamente las mediciones de Don Juanito el carpintero: ciento coma seis en sierra circular, ciento uno coma uno en ingletadora y noventa y cuatro coma siete con martillo. Mientras una fórmula estadounidense con razón cinco y base noventa arroja doscientos doce por ciento, el criterio legal chileno con razón de cambio tres decibeles y base ochenta y cinco marca mil quinientos sesenta y cuatro por ciento de dosis. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Mismos datos Don Juanito', hint: 'Sierra 100.6, ingletadora 101.1 y martillo 94.7 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Cruce q=3 vs q=5', hint: 'Comparación simultánea en calculadora Chile vs OSHA' },
      { id: 'b3', sceneSec: 8.6, label: '1564% vs 212% DRD', hint: 'Diferencia de 7.4 veces entre criterio chileno y OSHA' },
      { id: 'b4', sceneSec: 12.6, label: 'Usar norma chilena D.S. 594', hint: 'Advertencia normativa y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Auditoría Técnica · Chile vs. EE.UU.',
      rubroTag: 'COMPARATIVA NORMATIVA q = 3 dB VS. q = 5 dB',
      shiftHours: 8,
      layoutMode: 'comparison',
      motif: 'chile-osha',
      tasks: [
        { name: 'Sierra circular (90 min)', detail: '100.6 dB(A)', dbA: 100.6, minutes: 90 },
        { name: 'Ingletadora (60 min)', detail: '101.1 dB(A)', dbA: 101.1, minutes: 60 },
        { name: 'Martillo (180 min)', detail: '94.7 dB(A)', dbA: 94.7, minutes: 180 },
        { name: 'Armado y trazado (150 min)', detail: '78.0 dB(A)', dbA: 78.0, minutes: 150 },
      ],
      comparison: {
        before: {
          label: 'CHILE · PREXOR (q=3)',
          sub: 'Base 85 dB(A) · D.S. 594',
          drdPct: 1564,
          npseq: 96.9,
          peakOrNote: 'Exigencia legal real',
          accentHex: '#DC2626',
        },
        after: {
          label: 'OSHA PEL (q=5)',
          sub: 'Base 90 dB(A) · Subestima',
          drdPct: 212,
          npseq: 95.4,
          peakOrNote: '7.4× menor (inválido CL)',
          accentHex: '#0A1F44',
        },
        deltaLabel: 'Usar q = 5 dB en Chile subestima la dosis legal en 7.4 veces',
      },
      verdictTitle: 'Nunca apliques q = 5 dB en evaluaciones chilenas',
      verdictSub: 'Ototox aplica nativamente razón de cambio q = 3 dB del D.S. N° 594.',
    },
  }),

  makeCaseReel({
    id: 31,
    slug: 'comparativa-mismo-npseq-ruido-impulsivo-dbcpeak',
    themeId: 'herramientas',
    themeLabel: 'Impulsivo vs Continuo',
    accentHex: '#DC2626',
    durationSec: 16,
    title: 'Mismo Promedio (84 dBA), Distinto Destino: dBCpeak',
    hook: 'Una remachadora puede marcar 84 dB(A) de dosis diaria (<100% DRD) y aun así superar 138.8 dBCpeak.',
    normativeRefs: 'D.S. N° 594 Art. 77 · Criterio Ruido Impulsivo 135/140 dBC',
    platforms: 'LinkedIn · IG Reels · TikTok',
    keyStat: '79% DRD en ambos · 108 vs 138.8 dBCpeak',
    voiceoverScript: `Dos puestos de trabajo pueden mostrar exactamente el mismo promedio diario y tener un riesgo opuesto. Comparamos una línea continua de ochenta y cuatro decibeles frente a una remachadora de impacto con igual promedio de ochenta y cuatro decibeles, equivalente al setenta y nueve por ciento de dosis. Sin embargo, al revisar el nivel pico en la Calculadora, la remachadora alcanza ciento treinta y ocho coma ocho decibeles C, activando alerta inmediata por trauma acústico agudo. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Dos puestos a 84 dB(A)', hint: 'Presentación de ruido continuo vs remachadora ambos a 84 dBA' },
      { id: 'b2', sceneSec: 4.5, label: 'Ambos marcan 79% DRD', hint: 'Cálculo en calculadora mostrando ambos bajo 100% DRD' },
      { id: 'b3', sceneSec: 8.6, label: 'Pico 138.8 dBCpeak', hint: 'Contraste del oscilograma: 108 dBC vs 138.8 dBCpeak' },
      { id: 'b4', sceneSec: 12.2, label: 'Evaluar siempre dBCpeak', hint: 'Regla de vigilar ruido impulsivo y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Puesto Continuo vs. Remachadora',
      rubroTag: 'COMPARATIVA RUIDO ESTABLE VS. IMPULSIVO',
      shiftHours: 8,
      layoutMode: 'peak-impulse',
      motif: 'peak-wave',
      peakAlertDbC: 138.8,
      tasks: [
        { name: 'Remachadora neumática', detail: 'Impulsos secos · 138.8 dBCpeak', dbA: 84.0, minutes: 480, peakDbC: 138.8 },
      ],
      comparison: {
        before: {
          label: 'REMACHADORA IMPACTO',
          sub: '84.0 dB(A) · 79% DRD',
          drdPct: 79,
          npseq: 84.0,
          peakOrNote: '138.8 dBCpeak (CRÍTICO)',
          accentHex: '#DC2626',
        },
        after: {
          label: 'VENTILACIÓN CONTINUA',
          sub: '84.0 dB(A) · 79% DRD',
          drdPct: 79,
          npseq: 84.0,
          peakOrNote: '108.0 dBCpeak (Normal)',
          accentHex: '#0284C7',
        },
        deltaLabel: 'Igual %DRD (79%), pero +30.8 dB de energía de pico instantáneo',
      },
      verdictTitle: 'El promedio dB(A) oculta picos que fracturan cilios',
      verdictSub: 'Registra siempre Lpico C: >135 dB(C) exige vigilancia y >140 dB(C) es prohibido.',
    },
  }),

  makeCaseReel({
    id: 32,
    slug: 'caso-clinica-dental-turbina-alta-frecuencia',
    themeId: 'herramientas',
    themeLabel: 'Salud y Clínicas',
    accentHex: '#0284C7',
    durationSec: 16,
    title: 'Clínica Dental: Turbina a 87.5 dB(A) y Arenado',
    hook: 'La consulta odontológica supera el Nivel de Acción PREXOR (129% DRD) y ataca directamente los 4–8 kHz.',
    normativeRefs: 'PREXOR v4 Nivel de Acción · HFA 4–8 kHz · EPA Atenuación Plana',
    platforms: 'LinkedIn · IG Reels · Salud',
    voiceoverScript: `El ruido laboral no existe solo en faenas pesadas. En una clínica dental, medimos tres horas y media de turbina de alta velocidad a ochenta y siete coma cinco decibeles, sesenta minutos de micromotor y arenado en laboratorio a noventa y un decibeles y el resto en atención general a sesenta y ocho decibeles. Al ingresar el turno en la Calculadora de Dosis, resulta ciento veintinueve por ciento de dosis, superando el nivel legal y requiriendo filtros planos para hablar con el paciente. ${CLOSING_LOCUTION}`,
    storyboardBeats: [
      { id: 'b1', sceneSec: 0.6, label: 'Turbina dental 87.5 dBA', hint: 'Medición de turbina de alta velocidad y arenado protésico' },
      { id: 'b2', sceneSec: 4.5, label: 'Ingreso en calculadora', hint: 'Carga de 210 y 60 minutos en Calculadora de Dosis' },
      { id: 'b3', sceneSec: 8.6, label: 'Resultado 129% DRD', hint: '129% DRD y NPSeq 86.1 dBA sobre criterio legal' },
      { id: 'b4', sceneSec: 12.2, label: 'Filtros planos en consulta', hint: 'Uso de tapones de atenuación plana y cierre institucional' },
    ],
    caseSpec: {
      workerName: 'Odontólogo / Técnico Protésico',
      rubroTag: 'CLÍNICA DENTAL · ALTA FRECUENCIA 4–8 KHZ',
      shiftHours: 8,
      layoutMode: 'standard-calc',
      motif: 'dental',
      tasks: [
        { name: 'Turbina alta velocidad', detail: 'Tono agudo 4–8 kHz · 3.5 h', dbA: 87.5, minutes: 210 },
        { name: 'Micromotor y arenado', detail: 'Laboratorio prótesis · 1.0 h', dbA: 91.0, minutes: 60 },
        { name: 'Entrevista y consulta', detail: 'Atención sin turbina', dbA: 68.0, minutes: 210 },
      ],
      verdictTitle: '129% DRD · Supera límite legal (86.1 dB(A) NPSeq)',
      verdictSub: 'Recomendar tapones con filtro acústico plano para preservar inteligibilidad verbal.',
    },
  }),
];
