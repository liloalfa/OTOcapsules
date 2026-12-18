import type { ReelMeta, ThemeGroup } from './reels';

export type ErgoMotifId = 'tmert-v3-20h-legal' | 'tmert-v3-grupo-4h-oal';

export interface ErgoReelMeta extends ReelMeta {
  layerId: 'ergonomia';
  motif: ErgoMotifId;
}

export const ERGO_THEME_GROUPS: ThemeGroup[] = [
  {
    id: 'tmert',
    order: '01',
    title: 'Protocolo TMERT V3 · Circular N° 3849 SUSESO',
    subtitle:
      'Serie en 2 cápsulas: (51) Requisito legal de 20 horas y alcance del Experto SST frente al Ergónomo; (52) Grupo designado de apoyo (CPHS + Trabajadores + PRP), cursos previos obligatorios y capacitación de 4 horas dictada por la mutualidad.',
    accentHex: '#0D9488',
  },
];

export const ERGO_REELS: ErgoReelMeta[] = [
  {
    id: 51,
    layerId: 'ergonomia',
    motif: 'tmert-v3-20h-legal',
    slug: 'tmert-v3-requisito-legal-curso-20h-experto-sst',
    themeId: 'tmert',
    themeLabel: 'TMERT V3 · Requisito Legal 20h',
    accentHex: '#0D9488',
    durationSec: 29,
    previewTimeSec: 9.2,
    title: 'TMERT V3: ¿Exige Curso de 20h al Experto o Basta el Título?',
    hook: '¿Basta tu título de Prevencionista para aplicar el Protocolo TMERT V3? No: el curso de 20h (50% teo / 50% prác) es requisito obligatorio para caracterizar e identificar hasta la etapa avanzada.',
    keyStat: '20h PRP obligatorio (5 años) · Hasta Id. Avanzada · Ergónomo OAL: Posgrado + 40h',
    normativeRefs: 'Protocolo TMERT V3 (Res. Ex. N° 1.697) · Circular N° 3849 SUSESO',
    platforms: 'LinkedIn · IG Reels · Facebook',
    ctaText: 'Consultoría en Ergonomía en consultoria-sso.cl',
    voiceoverScript:
      '¿Eres Experto en Prevención y vas a implementar el Protocolo TMERT versión tres? ¿Basta tu título profesional para caracterizar e identificar inicialmente? La respuesta es no. El protocolo exige de forma obligatoria el curso de veinte horas, cincuenta por ciento teórico y cincuenta por ciento práctico, con vigencia de cinco años, dictado por tu mutualidad, universidad acreditada o el ISP. Sin esta acreditación, no estás habilitado técnicamente ante la SEREMI. Con tus veinte horas puedes ejecutar la caracterización, identificación inicial y avanzada; dejando las evaluaciones críticas al ergónomo del organismo administrador, que exige posgrado y cuarenta horas. Asesoría experta en ergonomía en consultoria guion sso punto cl.',
    socialCaption:
      '🚨 ¿Eres Experto en Prevención de Riesgos y vas a implementar el Protocolo TMERT V3 (Res. Exenta N° 1.697)?\n\nExiste mucha confusión sobre si basta el título profesional para caracterizar e iniciar el protocolo y hasta dónde llega nuestro rol técnico frente al ergónomo 👇\n\n🔹 1. ¿Tengo que hacer el curso de 20 horas para caracterizar e identificar? ¿Qué pasa si no lo tengo?\nSí, es requisito obligatorio para el profesional de SST. El protocolo exige una formación mínima de 20 horas (50 % teórico y 50 % práctico, con vigencia de 5 años) impartida por el OAL, universidades acreditadas o el ISP. Si no lo tienes, no cuentas con las competencias acreditadas para liderar ni validar técnicamente la gestión del protocolo ante la Autoridad Sanitaria.\n\n🔹 2. ¿Hasta qué etapa llega el Experto en Prevención de Riesgos?\nCon el curso de 20 horas aprobado, el Prevencionista está habilitado para ejecutar:\n• Caracterización de puestos y tareas.\n• Identificación Inicial.\n• Identificación Avanzada (en medianas y grandes empresas; en micro y pequeñas empresas se realiza en conjunto con el OAL).\n\n🔹 3. ¿Cuándo entra el Ergónomo y qué competencias exige?\nEl especialista del Organismo Administrador (OAL) entra en la Evaluación Inicial y Evaluación Avanzada cuando en la identificación persisten condiciones críticas o no aceptables (OCRA, NIOSH, REBA, OWAS, MAC, RAPP). Exige Posgrado mínimo en Ergonomía (Diplomado o Magíster) + Curso técnico de 40 horas (al menos 50 % práctico, vigencia de 5 años).\n\n👉 Para Consultoría en Ergonomía e implementación normativa TMERT V3 y MMC, visítanos en consultoria-sso.cl',
    storyboardBeats: [
      {
        id: 'b1',
        sceneSec: 0.6,
        label: '¿Basta el Título? NO',
        hint: 'Pregunta central: si basta el título profesional del experto para aplicar e iniciar TMERT V3. Respuesta NO: falta acreditación ante SEREMI.',
      },
      {
        id: 'b2',
        sceneSec: 7.8,
        label: 'Curso Obligatorio 20h',
        hint: 'Curso de 20 horas (50% teórico, 50% práctico, vigencia 5 años) dictado por mutualidad OAL, universidades acreditadas o ISP.',
      },
      {
        id: 'b3',
        sceneSec: 15.0,
        label: 'Alcance hasta Id. Avanzada',
        hint: 'Con 20h el experto ejecuta Caracterización, Identificación Inicial e Identificación Avanzada.',
      },
      {
        id: 'b4',
        sceneSec: 22.0,
        label: 'Ergónomo OAL + consultoria-sso.cl',
        hint: 'Frontera del Ergónomo del OAL (Posgrado + 40h en Evaluación Inicial/Avanzada) y cierre hacia consultoria-sso.cl.',
      },
    ],
  },
  {
    id: 52,
    layerId: 'ergonomia',
    motif: 'tmert-v3-grupo-4h-oal',
    slug: 'tmert-v3-grupo-designado-4h-y-cursos-previos-oal',
    themeId: 'tmert',
    themeLabel: 'TMERT V3 · Grupo 4h y Mutualidad',
    accentHex: '#0D9488',
    durationSec: 29,
    previewTimeSec: 15.6,
    title: 'TMERT V3: Grupo Designado (CPHS + Trab. + PRP), Cursos Previos y Curso 4h',
    hook: 'El empleador puede designar un grupo pequeño (CPHS, trabajadores y PRP). Todos deben tener antes sus cursos TMERT según cargo, y luego la mutualidad les dicta la capacitación de 4h (2h teo + 2h prác) para caracterizar.',
    keyStat: 'Grupo: CPHS + Trab. + PRP · Cursos previos (8h/20h) · Curso 4h por Mutualidad (OAL)',
    normativeRefs: 'Circular N° 3849 SUSESO · Protocolo TMERT V3 (Res. Ex. N° 1.697)',
    platforms: 'LinkedIn · IG Reels · Facebook',
    ctaText: 'Consultoría en Ergonomía en consultoria-sso.cl',
    voiceoverScript:
      '¿Quiénes caracterizan los puestos de trabajo en el Protocolo TMERT versión tres? Según la Circular tres mil ochocientos cuarenta y nueve de SUSESO, no participa toda la empresa: el empleador debe designar un grupo pequeño de apoyo compuesto únicamente por integrantes del Comité Paritario, trabajadores representativos y expertos en prevención. Atención: todos deben tener previamente aprobados sus cursos TMERT según su cargo; ocho horas para trabajadores y Comité Paritario, y veinte horas para el prevencionista. Cumplido ese requisito, la mutualidad a la que está adherida la empresa dicta la capacitación de caracterización de cuatro horas: dos horas teóricas y dos horas prácticas obligatoriamente presenciales. Consultoría en ergonomía en consultoria guion sso punto cl.',
    socialCaption:
      '👥 ¿Quiénes pueden apoyar al Experto en la Caracterización de puestos del Protocolo TMERT V3? (Clave: Circular N° 3849 SUSESO)\n\nNo estás solo, pero tampoco participa toda la dotación ni cualquiera puede hacerlo. Según la Circular N° 3849, la entidad empleadora debe designar un grupo pequeño específico de apoyo conformado únicamente por:\n• Integrantes del Comité Paritario de Higiene y Seguridad (CPHS)\n• Trabajadores designados (representativos de los procesos)\n• Expertos en Prevención de Riesgos (PRP)\n\n⚠️ Requisito previo indispensable:\nTodos los integrantes de este grupo deben tener previamente aprobados los cursos obligatorios de TMERT según su cargo al interior de la empresa:\n• Trabajadores y CPHS: Curso de 8 horas (50 % teórico / 50 % práctico, cada 2 años).\n• Experto en Prevención (PRP): Curso de 20 horas (50 % teórico / 50 % práctico, cada 5 años).\n• (Jefaturas: Curso de 16 horas teórico e-learning OAL, cada 2 años).\n\n🎓 Capacitación de Caracterización (4 horas por tu Mutualidad / OAL):\nRealizada obligatoriamente por la mutualidad a la cual está adherida la empresa empleadora, para aprender a caracterizar un puesto de trabajo:\n• 2 horas teóricas (50 %): Presencial o virtual, con evaluación.\n• 2 horas prácticas (50 %): Obligatoriamente presencial con observación directa o simulación, con evaluación.\n\n👉 ¿Necesitas acompañamiento normativo? Visita consultoria-sso.cl para Consultoría en Ergonomía.\n\nColegas, ¿ya coordinaron con su mutualidad el curso de 4 horas para su grupo designado? Los leo en los comentarios 👇',
    storyboardBeats: [
      {
        id: 'b1',
        sceneSec: 0.6,
        label: 'Grupo Pequeño (CPHS+Trab+PRP)',
        hint: 'Circular 3849: el empleador designa un grupo pequeño específico compuesto por CPHS, trabajadores clave y expertos en prevención.',
      },
      {
        id: 'b2',
        sceneSec: 7.8,
        label: 'Cursos Previos por Cargo',
        hint: 'Todos deben tener previamente aprobados los cursos TMERT según su cargo: 8h trabajadores y CPHS, 20h PRP (y 16h jefaturas).',
      },
      {
        id: 'b3',
        sceneSec: 15.0,
        label: 'Curso 4h (2h+2h) Mutualidad',
        hint: 'Capacitación de caracterización de 4 horas (2h teóricas + 2h prácticas presenciales) ejecutada por la mutualidad adherida.',
      },
      {
        id: 'b4',
        sceneSec: 22.0,
        label: 'Cierre consultoria-sso.cl',
        hint: 'Resumen de ruta completa de caracterización y llamado a la acción hacia consultoria-sso.cl para Consultoría en Ergonomía.',
      },
    ],
  },
];
