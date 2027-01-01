export const RAS_CURRENCY_NAME = 'RAS';

export const AGE_RANGE_OPTIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: '18_indiferente', label: '18 años en adelante o indiferente' },
  { id: '18_28', label: '18 años a 28 años máximo' },
  { id: '28_38', label: '28 años a 38 años máximo' },
  { id: '38_48', label: '38 años a 48 años máximo' },
  { id: '48_58', label: '48 años a 58 años máximo' },
  { id: '58_68', label: '58 años a 68 años máximo' },
  { id: '68_78', label: '68 años a 78 años máximo' },
  { id: '78_88', label: '78 años a 88 años máximo' },
  { id: '88_98', label: '88 años a 98 años máximo' },
];

export const NOTARIA_TERM_OPTIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: '<1m', label: 'Menos de 1 mes' },
  { id: '1-2m', label: '1 a 2 meses' },
  { id: '2-3m', label: '2 a 3 meses' },
  { id: '>3m', label: 'Más de 3 meses' },
];

export const CAPTOR_OBJECTION_OPTIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'no_agencias', label: '"No quiero agencias."' },
  { id: 'ya_moviendo', label: '"Ya lo estoy moviendo yo / ya tengo gente."' },
  { id: 'cuanto_cobrais', label: '"¿Cuánto cobráis vosotros?"' },
  { id: 'precio_fijo', label: '"El precio es ese y no se toca."' },
  { id: 'mandame_whatsapp', label: '"Mándame información por WhatsApp y lo veo."' },
  { id: 'otra', label: 'Otra objeción distinta (anotarla en el cuaderno).' },
];

export type QueMeDiraQuestionKind =
  | 'binary_prediction'
  | 'age_range'
  | 'notaria_term'
  | 'captador_objection';

export type QueMeDiraDifficulty = 'basica' | 'media' | 'alta';

export const DIFFICULTY_META: Readonly<
  Record<
    QueMeDiraDifficulty,
    { label: string; winMultiplier: number; lossMultiplier: number; badge: string; colorClass: string }
  >
> = {
  basica: {
    label: 'Básica',
    winMultiplier: 1,
    lossMultiplier: 1,
    badge: '+1 / -1 RAS',
    colorClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  media: {
    label: 'Media',
    winMultiplier: 2,
    lossMultiplier: 1,
    badge: '+2 / -1 RAS',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  alta: {
    label: 'Alta',
    winMultiplier: 3,
    lossMultiplier: 1,
    badge: '+3 / -1 RAS',
    colorClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export type ContradictoryRuleMode = 'allow' | 'block' | 'penalty';

export type ContactChannel = 'whatsapp' | 'llamada' | 'portal_chat';

export const CONTACT_CHANNELS: ReadonlyArray<{
  id: ContactChannel;
  label: string;
  defaultHours: 24 | 48 | 72;
}> = [
  { id: 'whatsapp', label: 'WhatsApp', defaultHours: 24 },
  { id: 'llamada', label: 'Llamada directa', defaultHours: 24 },
  { id: 'portal_chat', label: 'Chat del portal (Idealista/Fotocasa)', defaultHours: 48 },
];

export function getRecommendedDeadlineHoursForChannel(
  channel?: ContactChannel
): 24 | 48 | 72 {
  const found = CONTACT_CHANNELS.find((c) => c.id === channel);
  return found?.defaultHours ?? 48;
}

export type CommercialOutcome =
  | 'sin_respuesta'
  | 'conversacion_abierta'
  | 'visita_captacion';

export const COMMERCIAL_OUTCOMES: ReadonlyArray<{
  id: CommercialOutcome;
  label: string;
  shortLabel: string;
  badgeClass: string;
}> = [
  {
    id: 'sin_respuesta',
    label: 'Sin respuesta / Rechazo seco',
    shortLabel: 'Sin respuesta',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  {
    id: 'conversacion_abierta',
    label: 'Conversación abierta / Seguimiento',
    shortLabel: 'Conversación',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    id: 'visita_captacion',
    label: 'Visita agendada / Captación conseguida',
    shortLabel: 'Visita / Captación',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
];

export interface SurpriseEventCard {
  id: string;
  label: string;
  description: string;
}

export const SURPRISE_EVENT_CARDS: ReadonlyArray<SurpriseEventCard> = [
  {
    id: 'fantasma',
    label: 'El Fantasma',
    description: 'Doble check azul y no responde dentro del plazo límite.',
  },
  {
    id: 'intermediario_oculto',
    label: 'El Intermediario Oculto',
    description: 'Dice «lo lleva mi cuñado / amigo agente».',
  },
  {
    id: 'cambio_titular',
    label: 'Cambio de Titular',
    description: 'Contesta madre, hijo o pareja y tiene que consultar.',
  },
  {
    id: 'oferta_mesa',
    label: 'Oferta en la mesa',
    description: '«Hoy tengo tres visitas» o «ya tengo una señal».',
  },
  {
    id: 'contraataque',
    label: 'Contraataque',
    description: '«¿Tú cuánto me das?» o «¿qué me cobras?».',
  },
  {
    id: 'cambio_opinion',
    label: 'Cambio de opinión',
    description: 'Cambia su criterio sobre mascotas/fianza a mitad de charla.',
  },
  {
    id: 'cuelga_agencia',
    label: 'Cuelga tras oír agencia',
    description: 'Corta la llamada o conversación al mencionar inmobiliaria.',
  },
];

export interface QueMeDiraGameOptions {
  useDifficultyOdds: boolean;
  allowAllInStar: boolean;
  contradictoryRule: ContradictoryRuleMode;
  enableStreakAndRanks: boolean;
  enableDuelMode: boolean;
  silenceDeadlineHours: 24 | 48 | 72;
  enablePhraseSimilarityHint: boolean;
  enableSurpriseEvents: boolean;
  enableConditionalBlocks: boolean;
  enableRadiografiaMode: boolean;
  enablePostPartidaNote: boolean;
  weeklyChallengeGoal?: string;
}

export const DEFAULT_GAME_OPTIONS: QueMeDiraGameOptions = {
  useDifficultyOdds: false,
  allowAllInStar: false,
  contradictoryRule: 'allow',
  enableStreakAndRanks: false,
  enableDuelMode: false,
  silenceDeadlineHours: 48,
  enablePhraseSimilarityHint: true,
  enableSurpriseEvents: false,
  enableConditionalBlocks: true,
  enableRadiografiaMode: false,
  enablePostPartidaNote: true,
  weeklyChallengeGoal: 'Café o comida del equipo',
};

export const PRO_GAME_OPTIONS: QueMeDiraGameOptions = {
  useDifficultyOdds: true,
  allowAllInStar: true,
  contradictoryRule: 'block',
  enableStreakAndRanks: true,
  enableDuelMode: true,
  silenceDeadlineHours: 48,
  enablePhraseSimilarityHint: true,
  enableSurpriseEvents: true,
  enableConditionalBlocks: true,
  enableRadiografiaMode: true,
  enablePostPartidaNote: true,
  weeklyChallengeGoal: 'Café o comida del equipo',
};

export function sanitizeGameOptions(raw?: Partial<QueMeDiraGameOptions> | null): QueMeDiraGameOptions {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_GAME_OPTIONS };
  const rule: ContradictoryRuleMode =
    raw.contradictoryRule === 'block' || raw.contradictoryRule === 'penalty' || raw.contradictoryRule === 'allow'
      ? raw.contradictoryRule
      : DEFAULT_GAME_OPTIONS.contradictoryRule;
  const deadline: 24 | 48 | 72 =
    raw.silenceDeadlineHours === 24 || raw.silenceDeadlineHours === 48 || raw.silenceDeadlineHours === 72
      ? raw.silenceDeadlineHours
      : DEFAULT_GAME_OPTIONS.silenceDeadlineHours;
  return {
    useDifficultyOdds: Boolean(raw.useDifficultyOdds),
    allowAllInStar: Boolean(raw.allowAllInStar),
    contradictoryRule: rule,
    enableStreakAndRanks: Boolean(raw.enableStreakAndRanks),
    enableDuelMode: Boolean(raw.enableDuelMode),
    silenceDeadlineHours: deadline,
    enablePhraseSimilarityHint:
      typeof raw.enablePhraseSimilarityHint === 'boolean'
        ? raw.enablePhraseSimilarityHint
        : DEFAULT_GAME_OPTIONS.enablePhraseSimilarityHint,
    enableSurpriseEvents: Boolean(raw.enableSurpriseEvents),
    enableConditionalBlocks:
      typeof raw.enableConditionalBlocks === 'boolean'
        ? raw.enableConditionalBlocks
        : DEFAULT_GAME_OPTIONS.enableConditionalBlocks,
    enableRadiografiaMode: Boolean(raw.enableRadiografiaMode),
    enablePostPartidaNote:
      typeof raw.enablePostPartidaNote === 'boolean'
        ? raw.enablePostPartidaNote
        : DEFAULT_GAME_OPTIONS.enablePostPartidaNote,
    weeklyChallengeGoal:
      typeof raw.weeklyChallengeGoal === 'string' && raw.weeklyChallengeGoal.trim()
        ? raw.weeklyChallengeGoal.trim().slice(0, 80)
        : DEFAULT_GAME_OPTIONS.weeklyChallengeGoal,
  };
}

export interface RankMeta {
  id: string;
  label: string;
  minRas: number;
  maxRas: number | null;
}

export const QUE_ME_DIRA_RANKS: ReadonlyArray<RankMeta> = [
  { id: 'novato', label: 'Novato', minRas: 0, maxRas: 15 },
  { id: 'ojeador', label: 'Ojeador', minRas: 16, maxRas: 40 },
  { id: 'captador_pro', label: 'Captador Pro', minRas: 41, maxRas: 80 },
  { id: 'francotirador', label: 'Francotirador Inmobiliario', minRas: 81, maxRas: null },
];

export type QueMeDiraPropertyCategory =
  | 'habitacion'
  | 'vivienda'
  | 'vivienda_venta'
  | 'garaje'
  | 'local'
  | 'oficina'
  | 'nave'
  | 'trastero'
  | 'terreno'
  | 'edificio'
  | 'captador';

export interface QueMeDiraCategoryMeta {
  id: QueMeDiraPropertyCategory;
  label: string;
  shortLabel: string;
  description: string;
  operationLabel: 'Alquiler' | 'Venta' | 'Alquiler / Venta';
  subTypes: ReadonlyArray<string>;
}

export const QUE_ME_DIRA_CATEGORIES: ReadonlyArray<QueMeDiraCategoryMeta> = [
  {
    id: 'habitacion',
    label: 'Habitación (Alquiler)',
    shortLabel: 'Habitación',
    description: 'Preguntas adaptadas al alquiler de habitaciones: convivencia, género, estudiantes, parejas y suministros.',
    operationLabel: 'Alquiler',
    subTypes: ['Habitación'],
  },
  {
    id: 'vivienda',
    label: 'Vivienda en alquiler',
    shortLabel: 'Vivienda',
    description: 'Pisos, apartamentos, estudios, áticos, dúplex y casas/chalets en alquiler (incluye extras por subtipo).',
    operationLabel: 'Alquiler',
    subTypes: [
      'Piso',
      'Apartamento',
      'Estudio',
      'Ático',
      'Dúplex',
      'Casa / Chalet',
      'Casa adosada',
      'Casa de campo',
    ],
  },
  {
    id: 'vivienda_venta',
    label: 'Inmueble en venta',
    shortLabel: 'Venta',
    description: 'Viviendas y otros inmuebles residenciales en venta: negociación, arras, hipoteca, cargas, ITE y entrega.',
    operationLabel: 'Venta',
    subTypes: [
      'Piso',
      'Apartamento',
      'Estudio',
      'Ático',
      'Dúplex',
      'Casa / Chalet',
      'Casa adosada',
      'Casa de campo',
    ],
  },
  {
    id: 'garaje',
    label: 'Garaje / Parking',
    shortLabel: 'Garaje',
    description: 'Preguntas específicas de plazas de garaje: tamaño de coche, mando, puerta automática, cargador eléctrico y acceso 24h.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Garaje / Parking'],
  },
  {
    id: 'local',
    label: 'Local comercial',
    shortLabel: 'Local',
    description: 'Fianza de uso distinto, traspaso, carencia de obras, salida de humos, licencia de actividad y suministros.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Local comercial'],
  },
  {
    id: 'oficina',
    label: 'Oficina',
    shortLabel: 'Oficina',
    description: 'Condiciones profesionales: factura con IVA, domiciliación de empresa, acceso 24h, climatización y garaje.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Oficina'],
  },
  {
    id: 'nave',
    label: 'Nave industrial',
    shortLabel: 'Nave',
    description: 'Luz trifásica, acceso para camión/tráiler, muelle de carga, altura libre, normativa contra incendios y carencia.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Nave industrial'],
  },
  {
    id: 'trastero',
    label: 'Trastero',
    shortLabel: 'Trastero',
    description: 'Acceso 24h, vigilancia, ausencia de humedades, zona de carga y descarga y flexibilidad mes a mes.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Trastero'],
  },
  {
    id: 'terreno',
    label: 'Terreno / Parcela',
    shortLabel: 'Terreno',
    description: 'Clasificación urbanística, agua y luz a pie de parcela, acceso asfaltado, vallado y referencia catastral.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Terreno / Parcela'],
  },
  {
    id: 'edificio',
    label: 'Edificio',
    shortLabel: 'Edificio',
    description: 'ITE favorable, cargas, estado de inquilinos, cambio de uso, suministros independientes y documentación.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Edificio'],
  },
  {
    id: 'captador',
    label: 'Captación (Rol Captador)',
    shortLabel: 'Captación',
    description: 'Preguntas reales para agentes captadores: choque inicial, urgencia/motivación, precio, visita, encargo y objeción estrella.',
    operationLabel: 'Alquiler / Venta',
    subTypes: ['Captación'],
  },
];

export const QUE_ME_DIRA_CATEGORY_MAP: Readonly<Record<QueMeDiraPropertyCategory, QueMeDiraCategoryMeta>> =
  QUE_ME_DIRA_CATEGORIES.reduce((acc, meta) => {
    acc[meta.id] = meta;
    return acc;
  }, {} as Record<QueMeDiraPropertyCategory, QueMeDiraCategoryMeta>);

export interface QueMeDiraQuestion {
  id: string;
  category: string;
  text: string;
  kind: QueMeDiraQuestionKind;
  defaultStake: number;
  difficulty?: QueMeDiraDifficulty;
  oppositeGroup?: string;
  isOpenPhrase?: boolean;
  hint?: string;
  propertyCategories?: ReadonlyArray<QueMeDiraPropertyCategory>;
  subTypes?: ReadonlyArray<string>;
  isCustom?: boolean;
  createdBy?: string;
  createdAt?: string;
}

export function inferQuestionDifficulty(q: QueMeDiraQuestion): QueMeDiraDifficulty {
  if (q.difficulty) return q.difficulty;
  if (
    q.kind === 'age_range' ||
    q.kind === 'notaria_term' ||
    q.kind === 'captador_objection'
  ) {
    return 'alta';
  }
  const t = q.text.toLowerCase();
  if (
    t.includes('quién eres') ||
    t.includes('particular tú también') ||
    t.includes('de qué empresa') ||
    t.includes('plazo') && t.includes('notar') ||
    t.includes('arras altas') ||
    t.includes('> 10%')
  ) {
    return 'alta';
  }
  if (
    t.includes('responde') ||
    t.includes('particular') ||
    t.includes('agencia') ||
    t.includes('míralas en el anuncio') ||
    t.includes('te las paso')
  ) {
    return 'basica';
  }
  return 'media';
}

export function isQuestionOpenPhrase(q: QueMeDiraQuestion): boolean {
  if (typeof q.isOpenPhrase === 'boolean') return q.isOpenPhrase;
  const t = q.text.toLowerCase();
  return (
    t.includes('algo parecido a') ||
    t.includes('quién eres') ||
    t.includes('míralas en el anuncio') ||
    t.includes('te las paso')
  );
}

const OPPOSITE_GROUP_PATTERNS: ReadonlyArray<{
  group: string;
  label: string;
  match: (id: string, text: string) => boolean;
}> = [
  {
    group: 'capt_choque',
    label: 'Primer choque (responde vs corta)',
    match: (id) => id === 'qmd_cap_responde_si' || id === 'qmd_cap_corta_no',
  },
  {
    group: 'responde',
    label: 'SÍ/NO responde',
    match: (id, t) => id.endsWith('_responde_si') || id.endsWith('_responde_no') || /el propietario (sí|no) me responde/.test(t),
  },
  {
    group: 'visitar_particular',
    label: 'Particular / Agencia',
    match: (id) => id.endsWith('_visitar_particular_si') || id.endsWith('_visitar_particular_no'),
  },
  {
    group: 'fotos',
    label: 'Fotos (anuncio vs enviar)',
    match: (id) => id.includes('fotos_mirar_anuncio') || id.includes('fotos_te_las_paso'),
  },
  {
    group: 'fianza',
    label: '1 vs 2 meses fianza',
    match: (id) => id.includes('fianza_1_mes') || id.includes('fianza_2_meses'),
  },
  {
    group: 'empadronamiento',
    label: 'Empadronamiento SÍ/NO',
    match: (id) => id.includes('empadronamiento_si') || id.includes('empadronamiento_no'),
  },
  {
    group: 'duracion',
    label: 'Temporada vs Larga estancia',
    match: (id) =>
      id.includes('contrato_corta_duracion') ||
      id.includes('contrato_min_1_ano') ||
      id.includes('contrato_temporada') ||
      id.includes('contrato_habitual'),
  },
  {
    group: 'doc_visita',
    label: 'Doc. antes de visita SÍ/NO',
    match: (id) => id.includes('doc_antes_visita_si') || id.includes('doc_antes_visita_no'),
  },
  {
    group: 'parejas',
    label: 'Parejas SÍ/NO',
    match: (id) => id.includes('parejas_si') || id.includes('parejas_no'),
  },
  {
    group: 'hijos',
    label: 'Hijos/familias SÍ/NO',
    match: (id) => id.includes('hijos_si') || id.includes('hijos_no'),
  },
  {
    group: 'estudiantes',
    label: 'Estudiantes SÍ/NO',
    match: (id) => id.includes('solo_estudiantes') || id.includes('no_estudiantes'),
  },
  {
    group: 'compartir',
    label: 'Compartir piso SÍ/NO',
    match: (id) => id.includes('compartir_si') || id.includes('compartir_no'),
  },
  {
    group: 'fumadores',
    label: 'Fumadores SÍ/NO',
    match: (id) => id.includes('fumadores_si') || id.includes('fumadores_no'),
  },
  {
    group: 'mascotas',
    label: 'Mascotas SÍ/NO',
    match: (id) => id.includes('mascotas_si') || id.includes('mascotas_no'),
  },
  {
    group: 'genero',
    label: 'Solo chicos / Solo chicas',
    match: (id) => id.includes('solo_chicos') || id.includes('solo_chicas'),
  },
  {
    group: 'negociable',
    label: 'Precio negociable SÍ/NO',
    match: (id) => id === 'qmd_ven_precio_negociable' || id === 'qmd_ven_no_negociable',
  },
  {
    group: 'hipoteca',
    label: 'Hipoteca vs Solo contado',
    match: (id) => id === 'qmd_ven_acepta_hipoteca' || id === 'qmd_ven_solo_contado',
  },
  {
    group: 'prisa',
    label: 'Prisa por vender SÍ/NO',
    match: (id) => id === 'qmd_ven_tiene_prisa' || id === 'qmd_ven_no_tiene_prisa',
  },
  {
    group: 'reforma',
    label: 'Necesita reforma SÍ/NO',
    match: (id) => id === 'qmd_ven_necesita_reforma' || id === 'qmd_ven_no_necesita_reforma',
  },
  {
    group: 'agencias_venta',
    label: 'Escucha agencias SÍ/NO',
    match: (id) => id === 'qmd_ven_escucha_agencias' || id === 'qmd_ven_no_quiere_agencias',
  },
  {
    group: 'capt_prisa',
    label: 'Urgencia vs Sin prisa',
    match: (id) => id === 'qmd_cap_urgencia_si' || id === 'qmd_cap_sin_prisa',
  },
  {
    group: 'capt_precio',
    label: 'Precio ajustable vs Inamovible',
    match: (id) => id === 'qmd_cap_precio_ajustable' || id === 'qmd_cap_precio_inamovible',
  },
  {
    group: 'capt_visita',
    label: 'Acepta visita SÍ/NO',
    match: (id) => id === 'qmd_cap_visita_si' || id === 'qmd_cap_visita_no',
  },
  {
    group: 'capt_encargo',
    label: 'Sin exclusividad vs Encargo claro',
    match: (id) => id === 'qmd_cap_sin_exclusividad' || id === 'qmd_cap_encargo_claro',
  },
  {
    group: 'capt_agencias',
    label: 'No quiere agencias vs Abierto a colaborar',
    match: (id) => id === 'qmd_cap_no_agencias' || id === 'qmd_cap_abierto_colaborar',
  },
];

export function inferQuestionOppositeGroup(q: QueMeDiraQuestion): { group: string; label: string } | null {
  if (q.oppositeGroup) return { group: q.oppositeGroup, label: q.oppositeGroup };
  const t = q.text.toLowerCase();
  for (const p of OPPOSITE_GROUP_PATTERNS) {
    if (p.match(q.id, t)) return { group: p.group, label: p.label };
  }
  return null;
}

export function findContradictorySelections(
  selections: Record<string, QuestionBetSelection>,
  questions: ReadonlyArray<QueMeDiraQuestion>
): Array<{ group: string; label: string; questionIds: string[] }> {
  const byGroup = new Map<string, { label: string; questionIds: string[] }>();
  for (const q of questions) {
    const sel = selections[q.id];
    if (!sel || !sel.enabled) continue;
    // Only flag contradictions when both opposing statements are bet as "SÍ" (occurring simultaneously)
    if (q.kind === 'binary_prediction' && sel.prediction === 'no') continue;
    const grp = inferQuestionOppositeGroup(q);
    if (!grp) continue;
    const entry = byGroup.get(grp.group) ?? { label: grp.label, questionIds: [] };
    entry.questionIds.push(q.id);
    byGroup.set(grp.group, entry);
  }
  const conflicts: Array<{ group: string; label: string; questionIds: string[] }> = [];
  for (const [group, entry] of byGroup.entries()) {
    if (entry.questionIds.length >= 2) {
      conflicts.push({ group, label: entry.label, questionIds: entry.questionIds });
    }
  }
  return conflicts;
}

/**
 * Resolves the right ¿QUÉ ME DIRÁ? question category for a listing based on its
 * classified subtype and operation (Alquiler / Venta).
 */
export function resolveQueMeDiraPropertyCategory(
  subType: string,
  operation?: string
): QueMeDiraPropertyCategory {
  const normSub = (subType || '').trim().toLowerCase();
  const isSale = (operation || '').trim().toLowerCase() === 'venta';

  if (normSub === 'garaje / parking' || normSub.includes('garaje') || normSub.includes('parking')) {
    return 'garaje';
  }
  if (normSub === 'local comercial' || normSub.includes('local')) {
    return 'local';
  }
  if (normSub === 'oficina' || normSub.includes('oficina')) {
    return 'oficina';
  }
  if (normSub === 'nave industrial' || normSub.includes('nave')) {
    return 'nave';
  }
  if (normSub === 'trastero' || normSub.includes('trastero')) {
    return 'trastero';
  }
  if (normSub === 'terreno / parcela' || normSub.includes('terreno') || normSub.includes('parcela')) {
    return 'terreno';
  }
  if (normSub === 'edificio' || normSub.includes('edificio')) {
    return 'edificio';
  }
  if (normSub === 'habitación' || normSub === 'habitacion') {
    return isSale ? 'vivienda_venta' : 'habitacion';
  }
  return isSale ? 'vivienda_venta' : 'vivienda';
}

export function getQueMeDiraCategoryMeta(id: QueMeDiraPropertyCategory): QueMeDiraCategoryMeta {
  return QUE_ME_DIRA_CATEGORY_MAP[id] ?? QUE_ME_DIRA_CATEGORY_MAP.vivienda;
}

// ---------------------------------------------------------------------------
// 1. HABITACIÓN (Alquiler) — Preserves all legacy question IDs
// ---------------------------------------------------------------------------
export const DEFAULT_QUE_ME_DIRA_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  // 1. Respuesta y filtro inicial
  {
    id: 'qmd_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO se puede visitar ya y NO es particular (es agencia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_pregunta_quien_eres',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde algo parecido a «¿Quién eres?».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_pregunta_particular_o_agencia',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde algo parecido a «¿Eres particular tú también o eres agencia inmobiliaria?».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_fotos_mirar_anuncio',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo me responde algo parecido a «¡Míralas en el anuncio!».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_fotos_te_las_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo me responde algo parecido a «¡Vale, te las paso!» o directamente me las envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },

  // 2. Condiciones económicas y contrato (Habitación)
  {
    id: 'qmd_fianza_1_mes',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El propietario solicita 1 mes de fianza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El propietario solicita 2 meses de fianza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hab_gastos_incluidos',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El precio incluye gastos de suministros (luz, agua, gas y/o internet).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_empadronamiento_si',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'SÍ me deja empadronarme el propietario.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hab_empadronamiento_no',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'NO me deja empadronarme el propietario.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_contrato_corta_duracion',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El contrato de alquiler es de corta duración (días, semanas o meses).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_contrato_min_1_ano',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El contrato solicita una duración mínima de 1 año.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_cobro_adelantado',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'El propietario solicita cobrar el nº de meses a contratar de alquiler por adelantado.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hab_contrato_independiente',
    category: '2. Condiciones económicas y contrato (Habitación)',
    text: 'Hace contrato individual por habitación por escrito (no solo acuerdo verbal).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },

  // 3. Documentación y solvencia
  {
    id: 'qmd_doc_antes_visita_si',
    category: '3. Documentación y solvencia',
    text: 'SÍ pide documentación (últimas nóminas y/o contrato de trabajo o renta si es autónomo) antes de hacer la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_doc_antes_visita_no',
    category: '3. Documentación y solvencia',
    text: 'NO pide documentación antes de hacer la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_doc_antes_contrato_si',
    category: '3. Documentación y solvencia',
    text: 'SÍ pide documentación antes de firmar el contrato.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },

  // 4. Perfil admitido y convivencia
  {
    id: 'qmd_parejas_no',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite parejas (la habitación solo es para 1 persona).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_parejas_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ admite parejas.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_solo_chicos',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ solo admite chicos (no admite chicas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_solo_chicas',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite chicos (solo admite chicas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_solo_estudiantes',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ solo admite estudiantes (no trabajadores, autónomos ni pensionistas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_no_estudiantes',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite estudiantes (solo trabajadores, autónomos o pensionistas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hijos_no',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite hijos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hijos_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ admite hijos.',
    kind: 'binary_prediction',
    defaultStake: 1,
  },
  {
    id: 'qmd_fumadores_no',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite fumadores.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_fumadores_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ admite fumadores.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_mascotas_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ admite mascotas (perrito y/o gatito).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_mascotas_no',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario NO admite mascotas (perrito y/o gatito).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
  {
    id: 'qmd_hab_visitas_si',
    category: '4. Perfil de inquilinos y convivencia',
    text: 'El propietario SÍ permite recibir visitas o que se quede un invitado ocasionalmente.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },

  // 5. Edad admitida por el propietario
  {
    id: 'qmd_edad_admitida',
    category: '5. Edad admitida por el propietario',
    text: 'La edad que admite el propietario es de:',
    kind: 'age_range',
    defaultStake: 1,
    propertyCategories: ['habitacion'],
  },
];

// ---------------------------------------------------------------------------
// 2. VIVIENDA EN ALQUILER (Piso, Apartamento, Estudio, Ático, Dúplex, Casas/Chalets)
// ---------------------------------------------------------------------------
export const VIVIENDA_ALQUILER_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  // 1. Respuesta y filtro inicial
  {
    id: 'qmd_viv_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO se puede visitar ya y NO es particular (es agencia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_quien_eres',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde algo parecido a: «¿Quién eres?».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_particular_o_agencia',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde algo parecido a: «¿Eres particular tú también o eres agencia inmobiliaria?».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fotos_mirar_anuncio',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo de la vivienda me responde algo parecido a: «¡Míralas en el anuncio!».',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fotos_te_las_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo de la vivienda me responde algo parecido a: «¡Vale, te las paso!» (o directamente me las envía).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },

  // 2. Condiciones económicas y contrato (Vivienda)
  {
    id: 'qmd_viv_fianza_1_mes',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario solicita 1 mes de fianza legal.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario solicita 2 meses de fianza / garantía adicional (1 de fianza + 1 de garantía).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_seguro_impago',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario solicita seguro de impago (o aval bancario) además de la fianza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_empadronamiento_si',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario SÍ me deja empadronarme en la vivienda.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_empadronamiento_no',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario NO me deja empadronarme en la vivienda.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_contrato_temporada',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El contrato de alquiler es de temporada / corta duración (semanas o meses).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_contrato_habitual',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El contrato de alquiler es de vivienda habitual (mínimo 1 año / larga estancia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_cobro_adelantado',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El propietario solicita cobrar varios meses o la totalidad del contrato por adelantado.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_incluye_garaje',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: '¿Incluye plaza de garaje en el precio?',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_incluye_trastero',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: '¿Incluye trastero en el precio?',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_incluye_comunidad_ibi',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El precio SÍ incluye gastos de comunidad e IBI.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_suministros_incluidos',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El precio incluye suministros (agua, luz, gas y/o internet).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_amueblado',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'La vivienda se entrega amueblada y con electrodomésticos listos para entrar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_subtipo_terraza_privativa',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'La terraza / balcón / patio es de uso totalmente privativo.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
    subTypes: ['Ático', 'Dúplex', 'Casa / Chalet', 'Casa adosada', 'Casa de campo'],
  },
  {
    id: 'qmd_viv_subtipo_mantenimiento_jardin',
    category: '2. Condiciones económicas y contrato (Vivienda)',
    text: 'El mantenimiento de jardín y/o piscina está incluido en el alquiler.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
    subTypes: ['Casa / Chalet', 'Casa adosada', 'Casa de campo'],
  },

  // 3. Documentación y solvencia
  {
    id: 'qmd_viv_doc_antes_visita_si',
    category: '3. Documentación y solvencia',
    text: 'El propietario SÍ pide documentación (últimas nóminas y/o contrato de trabajo, o declaración de la renta si es autónomo) antes de hacer la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_doc_antes_visita_no',
    category: '3. Documentación y solvencia',
    text: 'El propietario NO pide documentación antes de hacer la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_doc_antes_contrato_si',
    category: '3. Documentación y solvencia',
    text: 'El propietario SÍ pide documentación antes de firmar el contrato (y para el estudio de solvencia/seguro de impago).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },

  // 4. Perfil de inquilinos (Adaptado a vivienda)
  {
    id: 'qmd_viv_parejas_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite parejas (prefiere 1 sola persona en la vivienda).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_parejas_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite parejas.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_hijos_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite hijos / familias.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_hijos_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite hijos / familias.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_solo_estudiantes',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ solo admite estudiantes / jóvenes (no trabajadores ni familias).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_no_estudiantes',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite estudiantes (solo trabajadores por cuenta ajena, autónomos o pensionistas).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_compartir_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite compartir piso (por ejemplo, grupo de amigos o compañeros de trabajo).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_compartir_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite compartir piso.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fumadores_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite fumadores.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_fumadores_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite fumadores.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_mascotas_si',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario SÍ admite mascotas (perro y/o gato).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
  {
    id: 'qmd_viv_mascotas_no',
    category: '4. Perfil de inquilinos (Adaptado a vivienda)',
    text: 'El propietario NO admite mascotas (perro y/o gato).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },

  // 5. Edad admitida por el propietario
  {
    id: 'qmd_viv_edad_admitida',
    category: '5. Edad admitida por el propietario',
    text: 'La edad que admite el propietario es de:',
    kind: 'age_range',
    defaultStake: 1,
    propertyCategories: ['vivienda'],
  },
];

// ---------------------------------------------------------------------------
// 3. INMUEBLE EN VENTA
// ---------------------------------------------------------------------------
export const VENTA_INMUEBLE_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_ven_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular (sin comisión de agencia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO se puede visitar ya o resulta ser agencia inmobiliaria.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_quien_eres',
    category: '1. Respuesta y filtro inicial',
    text: 'Responde preguntando si soy comprador particular o agencia inmobiliaria.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_fotos_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo o plano me los envía por WhatsApp.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_precio_negociable',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El propietario SÍ está dispuesto a negociar o rebajar el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    oppositeGroup: 'negociable',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_no_negociable',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El precio NO es negociable (se mantiene firme).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    oppositeGroup: 'negociable',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_tiene_prisa',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El propietario SÍ tiene prisa por vender.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    oppositeGroup: 'prisa',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_no_tiene_prisa',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El propietario NO tiene prisa por vender (puede esperar).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    oppositeGroup: 'prisa',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_escucha_agencias',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ escucha propuestas de agencias inmobiliarias.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    oppositeGroup: 'agencias_venta',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_no_quiere_agencias',
    category: '1. Respuesta y filtro inicial',
    text: 'NO quiere saber nada de agencias inmobiliarias.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'basica',
    oppositeGroup: 'agencias_venta',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_incluye_garaje',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El precio SÍ incluye plaza de garaje.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_incluye_trastero',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El precio SÍ incluye trastero.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_arras',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'Acepta contrato de arras penitenciales con plazo razonable (≤ 10%).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_arras_altas',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'Solicita arras altas (> 10% del precio de venta).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'alta',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_sin_inquilinos',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'El inmueble se vende vacío y libre de inquilinos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_libre_cargas',
    category: '2. Precio, negociación y condiciones de venta',
    text: 'Confirma que está libre de cargas, hipotecas o embargos pendientes.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_acepta_hipoteca',
    category: '3. Documentación y financiación',
    text: 'SÍ acepta esperar a que el comprador tramite hipoteca bancaria.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    oppositeGroup: 'hipoteca',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_solo_contado',
    category: '3. Documentación y financiación',
    text: 'NO acepta hipoteca (solo comprador al contado).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'alta',
    oppositeGroup: 'hipoteca',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_filtra_solvencia',
    category: '3. Documentación y financiación',
    text: 'Filtra solvencia o hipoteca preaprobada antes de dar cita de visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_certificados_regla',
    category: '3. Documentación y financiación',
    text: 'Tiene certificado energético y cédula de habitabilidad en regla.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_sin_derramas',
    category: '3. Documentación y financiación',
    text: 'Confirma que la comunidad está al día y NO hay derramas aprobadas pendientes.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_pide_senal_rapido',
    category: '3. Documentación y financiación',
    text: 'Pide señal/reserva económica rápida para retirar el anuncio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_necesita_reforma',
    category: '4. Estado y entrega',
    text: 'El inmueble SÍ necesita reforma integral o importante.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    oppositeGroup: 'reforma',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_no_necesita_reforma',
    category: '4. Estado y entrega',
    text: 'El inmueble NO necesita reforma (listo para entrar a vivir).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    oppositeGroup: 'reforma',
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_amueblado',
    category: '4. Estado y entrega',
    text: 'Se entrega amueblado tal y como está en las fotos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_entrega_inmediata',
    category: '4. Estado y entrega',
    text: 'La entrega de llaves es inmediata tras firmar escritura.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['vivienda_venta'],
  },
  {
    id: 'qmd_ven_plazo_notaria',
    category: '4. Estado y entrega',
    text: 'Plazo exacto para firmar en notaría:',
    kind: 'notaria_term',
    defaultStake: 1,
    difficulty: 'alta',
    propertyCategories: ['vivienda_venta'],
  },
];

// ---------------------------------------------------------------------------
// 4. GARAJE / PARKING
// ---------------------------------------------------------------------------
export const GARAJE_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_gar_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ puedo probar/ver la plaza ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO puedo verla ya o es agencia / intermediario.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_fotos_rampa',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo de la plaza y la rampa me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_fianza_mando',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'Solicita 1 mes de fianza o depósito por el mando / llave.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_comunidad_incluida',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'El precio SÍ incluye gastos de comunidad e IBI.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_contrato_flexible',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'El alquiler es flexible (mes a mes, sin permanencia larga obligatoria).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_pago_adelantado',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'Pide pagar varios meses o el año completo por adelantado.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_factura_iva',
    category: '2. Condiciones económicas y contrato (Garaje)',
    text: 'Emite factura con IVA (apto para autónomo o empresa).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_coche_grande',
    category: '3. Acceso, dimensiones y uso',
    text: 'Cabe coche grande / SUV / furgoneta sin dificultad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_admite_moto',
    category: '3. Acceso, dimensiones y uso',
    text: 'Admite aparcar moto o coche + moto en la misma plaza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_puerta_automatica',
    category: '3. Acceso, dimensiones y uso',
    text: 'Tiene puerta automática y entrega mando a distancia incluido.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_cargador_ev',
    category: '3. Acceso, dimensiones y uso',
    text: 'Tiene punto de recarga para coche eléctrico o permite instalarlo.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_facil_maniobra',
    category: '3. Acceso, dimensiones y uso',
    text: 'Plaza cubierta, sin columnas molestas y de fácil maniobra.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_acceso_24h',
    category: '3. Acceso, dimensiones y uso',
    text: 'Acceso 24 horas y 365 días al año.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_doc_dni_matricula',
    category: '4. Documentación',
    text: 'Pide DNI y matrícula del vehículo antes de entregar el mando o visitar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
  {
    id: 'qmd_gar_contrato_domiciliacion',
    category: '4. Documentación',
    text: 'Pide firmar contrato por escrito y domiciliación bancaria mensual.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['garaje'],
  },
];

// ---------------------------------------------------------------------------
// 5. LOCAL COMERCIAL
// ---------------------------------------------------------------------------
export const LOCAL_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_loc_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_visitar_particular_no',
    category: '1. Respuesta y filtro inicial',
    text: 'NO se puede visitar ya o resulta ser agencia inmobiliaria.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_fotos_fachada',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo del interior y la fachada me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Solicita 2 meses de fianza legal (uso distinto de vivienda).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_garantia_aval',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Solicita garantía adicional, depósito o aval bancario además de la fianza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_traspaso',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Cobra traspaso económico además del alquiler mensual.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_carencia_obras',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Ofrece meses de carencia en el alquiler para realizar obras.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_comunidad_ibi',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Los gastos de comunidad e IBI están incluidos en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_contrato_largo',
    category: '2. Condiciones económicas y contrato (Local)',
    text: 'Exige contrato de larga duración (mínimo 3 a 5 años).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_salida_humos',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'Dispone de salida de humos (apto para hostelería / restauración).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_licencia_vigente',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'Tiene licencia de actividad vigente o es apto para mi negocio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_permite_reformas',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'SÍ permite hacer reformas y obra de acondicionamiento.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_suministros_alta',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'Tiene los suministros de luz y agua dados de alta.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_bano_escaparate',
    category: '3. Licencias, actividad y acondicionamiento',
    text: 'Tiene baño adaptado y escaparate a pie de calle.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_doc_plan_negocio',
    category: '4. Documentación y solvencia',
    text: 'Pregunta por la actividad o pide documentación antes de la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
  {
    id: 'qmd_loc_doc_solvencia',
    category: '4. Documentación y solvencia',
    text: 'Pide modelos fiscales, nóminas o aval antes de firmar el contrato.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['local'],
  },
];

// ---------------------------------------------------------------------------
// 6. OFICINA
// ---------------------------------------------------------------------------
export const OFICINA_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_ofi_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_fotos_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo o plano de distribución me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Solicita 2 meses de fianza legal.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_comunidad_ibi',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Gastos de comunidad e IBI incluidos en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_suministros_incluidos',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Incluye luz, agua, limpieza y/o wifi en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_carencia',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Ofrece carencia para adaptación o mudanza.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_factura_iva',
    category: '2. Condiciones económicas y contrato (Oficina)',
    text: 'Emite factura mensual con IVA deducible.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_acceso_24h',
    category: '3. Espacios, servicios y acceso',
    text: 'Acceso 24 horas y fines de semana.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_domiciliar_empresa',
    category: '3. Espacios, servicios y acceso',
    text: 'Permite domiciliar sociedad / razón social fiscal en la dirección.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_climatizacion',
    category: '3. Espacios, servicios y acceso',
    text: 'Dispone de climatización (aire acondicionado / calefacción) operativa.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_reuniones_clientes',
    category: '3. Espacios, servicios y acceso',
    text: 'Admite atención presencial a clientes y reuniones.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_incluye_garaje',
    category: '3. Espacios, servicios y acceso',
    text: '¿Incluye plaza de garaje en el precio?',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_doc_cif',
    category: '4. Documentación y solvencia',
    text: 'Pide CIF/actividad antes de concretar la visita.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
  {
    id: 'qmd_ofi_doc_solvencia',
    category: '4. Documentación y solvencia',
    text: 'Pide solvencia o aval bancario antes de firmar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['oficina'],
  },
];

// ---------------------------------------------------------------------------
// 7. NAVE INDUSTRIAL
// ---------------------------------------------------------------------------
export const NAVE_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_nav_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_fotos_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo del interior y acceso me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_fianza_2_meses',
    category: '2. Condiciones económicas y contrato (Nave)',
    text: 'Solicita 2 meses de fianza legal.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_garantia_aval',
    category: '2. Condiciones económicas y contrato (Nave)',
    text: 'Pide aval bancario o garantía adicional.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_comunidad_ibi',
    category: '2. Condiciones económicas y contrato (Nave)',
    text: 'Gastos de comunidad / polígono e IBI incluidos en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_carencia',
    category: '2. Condiciones económicas y contrato (Nave)',
    text: 'Ofrece carencia para adecuar la nave a la actividad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_trifasica',
    category: '3. Instalación técnica y acceso',
    text: 'Dispone de corriente trifásica / alta potencia eléctrica.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_acceso_camion',
    category: '3. Instalación técnica y acceso',
    text: 'Permite acceso de camión / tráiler y tiene portón grande.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_muelle_grua',
    category: '3. Instalación técnica y acceso',
    text: 'Cuenta con muelle de carga o puente grúa.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_contra_incendios',
    category: '3. Instalación técnica y acceso',
    text: 'Cumple normativa contra incendios y dispone de licencia de actividad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_oficina_banos',
    category: '3. Instalación técnica y acceso',
    text: 'Incluye zona de oficina y baños operativos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_doc_actividad',
    category: '4. Documentación y solvencia',
    text: 'Pide detallar la actividad industrial antes de visitar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
  {
    id: 'qmd_nav_doc_solvencia',
    category: '4. Documentación y solvencia',
    text: 'Pide solvencia empresarial o aval antes de firmar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['nave'],
  },
];

// ---------------------------------------------------------------------------
// 8. TRASTERO
// ---------------------------------------------------------------------------
export const TRASTERO_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_tra_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede ver ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_fotos_paso',
    category: '1. Respuesta y filtro inicial',
    text: 'Si le pido fotos/vídeo y medidas exactas me los envía.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_fianza_llave',
    category: '2. Condiciones económicas y contrato (Trastero)',
    text: 'Solicita 1 mes de fianza o depósito por la llave.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_flexible',
    category: '2. Condiciones económicas y contrato (Trastero)',
    text: 'Contrato flexible mes a mes sin permanencia mínima.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_comunidad_incluida',
    category: '2. Condiciones económicas y contrato (Trastero)',
    text: 'Gastos de comunidad incluidos en el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_pago_anual',
    category: '2. Condiciones económicas y contrato (Trastero)',
    text: 'Pide pago adelantado por trimestre o año completo.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_acceso_24h',
    category: '3. Acceso, seguridad y estado',
    text: 'Acceso 24 horas todos los días del año.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_vigilancia',
    category: '3. Acceso, seguridad y estado',
    text: 'Tiene cámaras, alarma o vigilancia de seguridad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_sin_humedades',
    category: '3. Acceso, seguridad y estado',
    text: 'Está seco, ventilado y libre de humedades.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_carga_descarga',
    category: '3. Acceso, seguridad y estado',
    text: 'Permite acercar coche o furgoneta para carga y descarga.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_altura_estanterias',
    category: '3. Acceso, seguridad y estado',
    text: 'Tiene altura suficiente para montar estanterías.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
  {
    id: 'qmd_tra_doc_dni',
    category: '4. Documentación',
    text: 'Pide DNI y contrato por escrito antes de entregar llaves.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['trastero'],
  },
];

// ---------------------------------------------------------------------------
// 9. TERRENO / PARCELA
// ---------------------------------------------------------------------------
export const TERRENO_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_ter_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es particular.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_precio_negociable',
    category: '2. Condiciones económicas y acuerdo',
    text: 'El propietario SÍ admite negociar el precio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_libre_cargas',
    category: '2. Condiciones económicas y acuerdo',
    text: 'Confirma escrituras en regla y libre de cargas.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_opcion_compra',
    category: '2. Condiciones económicas y acuerdo',
    text: 'Acepta contrato largo o alquiler con opción a compra.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_urbano_edificable',
    category: '3. Calificación, suministros y acceso',
    text: 'Es suelo urbano / edificable con permiso de construcción.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_agua_luz',
    category: '3. Calificación, suministros y acceso',
    text: 'Dispone de agua y luz a pie de parcela.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_acceso_asfaltado',
    category: '3. Calificación, suministros y acceso',
    text: 'Tiene acceso asfaltado apto para vehículos normales o pesados.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_vallada',
    category: '3. Calificación, suministros y acceso',
    text: 'La parcela está completamente vallada.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_prefabricada_agricola',
    category: '3. Calificación, suministros y acceso',
    text: 'Permite instalar casa prefabricada, caravana o uso agrícola.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_ref_catastral',
    category: '4. Documentación',
    text: 'Facilita referencia catastral y nota simple sin problema.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
  {
    id: 'qmd_ter_cedula_urbanistica',
    category: '4. Documentación',
    text: 'Tiene cédula urbanística o informe municipal disponible.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['terreno'],
  },
];

// ---------------------------------------------------------------------------
// 10. EDIFICIO
// ---------------------------------------------------------------------------
export const EDIFICIO_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  {
    id: 'qmd_edi_responde_si',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario SÍ me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_responde_no',
    category: '1. Respuesta y filtro inicial',
    text: 'El propietario NO me responde.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_visitar_particular_si',
    category: '1. Respuesta y filtro inicial',
    text: 'SÍ se puede visitar ya y SÍ es propiedad directa (sin agencia).',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_precio_negociable',
    category: '2. Condiciones económicas y situación legal',
    text: 'El precio SÍ es negociable.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_libre_cargas',
    category: '2. Condiciones económicas y situación legal',
    text: 'Libre de cargas y deudas de IBI / comunidad.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_vacio_o_inquilinos',
    category: '2. Condiciones económicas y situación legal',
    text: 'Actualmente está vacío y sin contratos de alquiler vigentes.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_ite_favorable',
    category: '3. Estado técnico y normativa',
    text: 'Tiene ITE favorable y sin obras estructurales pendientes.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_ascensor',
    category: '3. Estado técnico y normativa',
    text: 'Cuenta con ascensor operativo.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_cambio_uso',
    category: '3. Estado técnico y normativa',
    text: 'Permite rehabilitación integral o cambio de uso.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_doc_planos',
    category: '4. Documentación',
    text: 'Facilita nota simple, planos y referencia catastral.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
  {
    id: 'qmd_edi_doc_solvencia',
    category: '4. Documentación',
    text: 'Solicita carta de intención o prueba de fondos antes de visitar.',
    kind: 'binary_prediction',
    defaultStake: 1,
    propertyCategories: ['edificio'],
  },
];

export const CAPTADOR_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  // 1. Primer choque y reacción al saber que eres agente (6)
  {
    id: 'qmd_cap_responde_si',
    category: '1. Primer choque y reacción al saber que eres agente',
    text: 'El propietario SÍ me responde y NO me cuelga ni bloquea de entrada.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'basica',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_corta_no',
    category: '1. Primer choque y reacción al saber que eres agente',
    text: 'El propietario NO me responde o corta en seco al notar que soy agente.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'basica',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_ya_inmobiliarias',
    category: '1. Primer choque y reacción al saber que eres agente',
    text: 'Responde algo parecido a: "Ya tengo inmobiliarias / ya me llaman muchas agencias".',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'basica',
    isOpenPhrase: true,
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_por_mi_cuenta',
    category: '1. Primer choque y reacción al saber que eres agente',
    text: 'Responde algo parecido a: "Yo lo quiero llevar por mi cuenta / no quiero intermediarios".',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'basica',
    isOpenPhrase: true,
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_que_me_ofreces',
    category: '1. Primer choque y reacción al saber que eres agente',
    text: 'Responde algo parecido a: "¿Y tú qué me ofreces / cuánto me cobras o qué gano yo?".',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    isOpenPhrase: true,
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_admite_tiempo',
    category: '1. Primer choque y reacción al saber que eres agente',
    text: 'Admite que lleva tiempo sin cerrarlo o que le cuesta encontrar buen inquilino / comprador.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  // 2. Situación actual y motivación del propietario (4)
  {
    id: 'qmd_cap_urgencia_si',
    category: '2. Situación actual y motivación del propietario',
    text: 'El propietario SÍ tiene una urgencia o motivo claro (vivienda vacía que le cuesta dinero, cambio de ciudad, herencia, falta de tiempo, gestión pesada).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_sin_prisa',
    category: '2. Situación actual y motivación del propietario',
    text: 'El propietario NO tiene prisa ni presión real (dice que está tranquilo o probando a ver qué sale).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'basica',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_cansado_visitas',
    category: '2. Situación actual y motivación del propietario',
    text: 'El propietario SÍ está cansado de visitas inútiles, curiosos o gente sin filtro.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_mala_experiencia',
    category: '2. Situación actual y motivación del propietario',
    text: 'El propietario SÍ ha tenido alguna mala experiencia previa (inquilinos morosos/problemáticos, malos tratos, o promesas vacías de otras agencias).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'alta',
    propertyCategories: ['captador'],
  },
  // 3. Precio, condiciones y expectativas (5)
  {
    id: 'qmd_cap_precio_fuera',
    category: '3. Precio, condiciones y expectativas',
    text: 'El propietario SÍ tiene el precio fuera de mercado (pidiendo por encima de lo que se cierra en la zona).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_precio_ajustable',
    category: '3. Precio, condiciones y expectativas',
    text: 'El propietario SÍ está abierto a revisar o ajustar el precio si le demuestras datos reales de mercado.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'alta',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_precio_inamovible',
    category: '3. Precio, condiciones y expectativas',
    text: 'El propietario NO mueve ni un euro su precio inicial pase lo que pase.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_prioriza_seguridad',
    category: '3. Precio, condiciones y expectativas',
    text: 'En alquiler, el propietario SÍ prioriza seguridad y filtro del inquilino (solvencia, contrato estable, garantías) por encima de sacar unos euros más.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_claro_escritura',
    category: '3. Precio, condiciones y expectativas',
    text: 'En venta, el propietario SÍ tiene claro cómo quiere cobrar/escriturar (plazos, arras o hipoteca) o NO lo tiene nada claro.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  // 4. Apertura a la visita, encargo y colaboración (5)
  {
    id: 'qmd_cap_visita_si',
    category: '4. Apertura a la visita, encargo y colaboración',
    text: 'El propietario SÍ acepta hacer una visita para que conozca el piso y nos veamos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'alta',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_visita_no',
    category: '4. Apertura a la visita, encargo y colaboración',
    text: 'El propietario NO acepta visita en el primer contacto (dice que primero le mande información o que ya verá).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'basica',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_abierto_colaborar',
    category: '4. Apertura a la visita, encargo y colaboración',
    text: 'El propietario SÍ está abierto a colaborar o darnos una oportunidad si le encaja el planteamiento.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_no_agencias',
    category: '4. Apertura a la visita, encargo y colaboración',
    text: 'El propietario NO quiere trabajar con ninguna agencia bajo ningún concepto (ni siquiera sin exclusividad).',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_sin_exclusividad',
    category: '4. Apertura a la visita, encargo y colaboración',
    text: 'El propietario NO quiere firmar exclusividad, pero SÍ podría aceptar visita o colaboración sin ataduras.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'basica',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_encargo_claro',
    category: '4. Apertura a la visita, encargo y colaboración',
    text: 'El propietario SÍ acepta trabajar con encargo o acuerdo claro si ve seriedad y filtro.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'alta',
    propertyCategories: ['captador'],
  },
  // 5. Objeción estrella de la llamada/mensaje (1)
  {
    id: 'qmd_cap_objecion_estrella',
    category: '5. Objeción estrella de la llamada/mensaje',
    text: 'La primera objeción o frase clave que suelta el propietario es:',
    kind: 'captador_objection',
    defaultStake: 1,
    difficulty: 'alta',
    propertyCategories: ['captador'],
  },
  // 6. Gancho / puerta de entrada que funciona (4)
  {
    id: 'qmd_cap_gancho_filtro',
    category: '6. Gancho / puerta de entrada que funciona',
    text: 'El gancho que mejor abre puerta es ofrecer filtro previo de solvencia/inquilinos.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_gancho_valoracion',
    category: '6. Gancho / puerta de entrada que funciona',
    text: 'El gancho que mejor abre puerta es ofrecer valoración o comparativa real de zona.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_gancho_foto',
    category: '6. Gancho / puerta de entrada que funciona',
    text: 'El gancho que mejor abre puerta es ofrecer fotografía o presentación cuidada del anuncio.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'alta',
    propertyCategories: ['captador'],
  },
  {
    id: 'qmd_cap_gancho_cero_molestias',
    category: '6. Gancho / puerta de entrada que funciona',
    text: 'El gancho que mejor abre puerta es garantizar cero molestias y visitas previamente filtradas.',
    kind: 'binary_prediction',
    defaultStake: 1,
    difficulty: 'media',
    propertyCategories: ['captador'],
  },
];

export const ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS: ReadonlyArray<QueMeDiraQuestion> = [
  ...DEFAULT_QUE_ME_DIRA_QUESTIONS,
  ...VIVIENDA_ALQUILER_QUESTIONS,
  ...VENTA_INMUEBLE_QUESTIONS,
  ...GARAJE_QUESTIONS,
  ...LOCAL_QUESTIONS,
  ...OFICINA_QUESTIONS,
  ...NAVE_QUESTIONS,
  ...TRASTERO_QUESTIONS,
  ...TERRENO_QUESTIONS,
  ...EDIFICIO_QUESTIONS,
  ...CAPTADOR_QUESTIONS,
];

export type BinaryChoice = 'si' | 'no';
export type ResolutionOutcome = 'si' | 'no' | 'nula';

export interface QuestionBetSelection {
  enabled: boolean;
  stake: number; // Integer >= 1 RAS when enabled
  prediction?: BinaryChoice; // For binary_prediction
  ageRanges?: string[]; // For age_range multi-check
  notariaTerms?: string[]; // For notaria_term multi-check
  objections?: string[]; // For captador_objection multi-check
  isStar?: boolean; // All-In / Farol (x2 win / -2x loss)
}

export interface RadiografiaClues {
  clues: string[];
  notes?: string;
}

export interface SavedBetTemplate {
  id: string;
  name: string;
  propertyCategory?: QueMeDiraPropertyCategory;
  selections: Record<string, QuestionBetSelection>;
  createdAt: string;
}

export interface ResolvedQuestionResult {
  questionId: string;
  staked: number;
  difficulty?: QueMeDiraDifficulty;
  isStar?: boolean;
  actualBinary?: ResolutionOutcome;
  actualAgeRange?: string;
  actualNotariaTerm?: string;
  actualObjection?: string;
  actualObjectionNote?: string;
  outcome?: 'won' | 'lost' | 'nula';
  won: boolean;
  payout: number;
  net: number;
}

export interface ListingBetRecord {
  listingId: string;
  listingRef: string;
  listingTitle: string;
  listingCity: string;
  listingNeighborhood?: string;
  propertyCategory?: QueMeDiraPropertyCategory;
  propertySubType?: string;
  operation?: string;
  placedAt: string;
  locked: true; // Bets cannot be modified once placed
  selections: Record<string, QuestionBetSelection>;
  totalStaked: number;
  contradictoryPenalty?: number;
  starQuestionId?: string;
  radiografia?: RadiografiaClues;
  channel?: ContactChannel;
  silenceDeadlineHours?: 24 | 48 | 72;
  isBlindDuel?: boolean;
  duelOpponentName?: string;
  streakMultiplierApplied?: number;
  optionsSnapshot?: Partial<QueMeDiraGameOptions>;
  resolvedAt?: string;
  results?: Record<string, ResolvedQuestionResult>;
  totalPayout?: number;
  netDelta?: number;
  hitsCount?: number;
  nulasCount?: number;
  totalBetsCount?: number;
  commercialOutcome?: CommercialOutcome;
  seenNoReply?: boolean;
  surpriseEvents?: string[];
  duelWon?: boolean;
  duelBonus?: number;
  postPartidaNote?: string;
}

export interface QueMeDiraUserState {
  enabled: boolean | null; // null = not yet asked; true = active on all listings; false = disabled
  defaultTemplate: Record<string, QuestionBetSelection>;
  defaultTemplatesByCategory?: Partial<
    Record<QueMeDiraPropertyCategory, Record<string, QuestionBetSelection>>
  >;
  savedTemplates: SavedBetTemplate[];
  betsByListingId: Record<string, ListingBetRecord>;
  gameOptions?: QueMeDiraGameOptions;
}

export interface RasPoolSummary {
  planLabel: string;
  rasPerListing: number;
  roomListingsCount: number;
  assignedTotal: number;
  totalStakedPending: number;
  totalStakedResolved: number;
  totalPayoutResolved: number;
  netFromResolved: number;
  availableRas: number;
}

const MASTER_QUESTIONS_KEY = 'rastreapisos_qmd_master_questions_v1';

export function getUserQueMeDiraStorageKey(userId: string): string {
  return `rastreapisos_qmd_state_v1_${userId || 'guest'}`;
}

export function loadMasterCustomQuestions(): QueMeDiraQuestion[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MASTER_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (q): q is QueMeDiraQuestion =>
        Boolean(q) &&
        typeof q.id === 'string' &&
        typeof q.text === 'string' &&
        typeof q.category === 'string' &&
        (q.kind === 'binary_prediction' ||
          q.kind === 'age_range' ||
          q.kind === 'notaria_term' ||
          q.kind === 'captador_objection')
    );
  } catch {
    return [];
  }
}

export function saveMasterCustomQuestions(questions: QueMeDiraQuestion[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MASTER_QUESTIONS_KEY, JSON.stringify(questions));
  } catch {
    // ignore storage errors
  }
}

export function getAllMasterQuestions(
  customQuestions: ReadonlyArray<QueMeDiraQuestion>
): QueMeDiraQuestion[] {
  return [...ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, ...customQuestions];
}

/**
 * Returns the exact list of questions applicable to a given property category
 * (and optional subtype within that category, e.g. 'Ático' or 'Casa / Chalet').
 */
export function getQuestionsForPropertyCategory(
  allQuestions: ReadonlyArray<QueMeDiraQuestion>,
  propertyCategory: QueMeDiraPropertyCategory,
  subType?: string
): QueMeDiraQuestion[] {
  const normSub = (subType || '').trim().toLowerCase();
  return allQuestions.filter((q) => {
    const cats = q.propertyCategories;
    const matchesCategory =
      !cats || cats.length === 0
        ? propertyCategory === 'habitacion'
        : cats.includes(propertyCategory);
    if (!matchesCategory) return false;
    if (q.subTypes && q.subTypes.length > 0 && normSub) {
      return q.subTypes.some((s) => s.trim().toLowerCase() === normSub);
    }
    return true;
  });
}

export function getDefaultTemplateForCategory(
  state: QueMeDiraUserState,
  propertyCategory: QueMeDiraPropertyCategory
): Record<string, QuestionBetSelection> {
  const catTpl = state.defaultTemplatesByCategory?.[propertyCategory];
  if (catTpl && Object.keys(catTpl).length > 0) {
    return catTpl;
  }
  return state.defaultTemplate;
}

export function createEmptyQueMeDiraState(): QueMeDiraUserState {
  return {
    enabled: null,
    defaultTemplate: {},
    defaultTemplatesByCategory: {},
    savedTemplates: [],
    betsByListingId: {},
    gameOptions: { ...DEFAULT_GAME_OPTIONS },
  };
}

export function loadUserQueMeDiraState(userId: string): QueMeDiraUserState {
  if (typeof window === 'undefined') return createEmptyQueMeDiraState();
  try {
    const raw = window.localStorage.getItem(getUserQueMeDiraStorageKey(userId));
    if (!raw) return createEmptyQueMeDiraState();
    const parsed = JSON.parse(raw) as Partial<QueMeDiraUserState>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : null,
      defaultTemplate:
        parsed.defaultTemplate && typeof parsed.defaultTemplate === 'object'
          ? parsed.defaultTemplate
          : {},
      defaultTemplatesByCategory:
        parsed.defaultTemplatesByCategory &&
        typeof parsed.defaultTemplatesByCategory === 'object'
          ? parsed.defaultTemplatesByCategory
          : {},
      savedTemplates: Array.isArray(parsed.savedTemplates)
        ? parsed.savedTemplates
        : [],
      betsByListingId:
        parsed.betsByListingId && typeof parsed.betsByListingId === 'object'
          ? parsed.betsByListingId
          : {},
      gameOptions: sanitizeGameOptions(parsed.gameOptions),
    };
  } catch {
    return createEmptyQueMeDiraState();
  }
}

export function saveUserQueMeDiraState(
  userId: string,
  state: QueMeDiraUserState
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getUserQueMeDiraStorageKey(userId),
      JSON.stringify(state)
    );
  } catch {
    // ignore storage errors
  }
}

/**
 * Calculates total RAS assigned to a player based on plan and listings count.
 * - Minimum for free trial / 1 unlocked listing: 1 RAS per question in master list (min 30 RAS).
 * - Freemium: 10 RAS × nº anuncios (at least minTrialPool).
 * - Premium: 30 RAS × nº anuncios (at least 3 × minTrialPool).
 * - Admin / Central: 50 RAS × nº anuncios.
 */
export function calculateAssignedRasPool(params: {
  plan: 'trial' | 'freemium' | 'premium' | 'admin';
  roomListingsCount: number;
  questionsCount: number;
}): { assignedTotal: number; rasPerListing: number; planLabel: string } {
  const safeRooms = Math.max(1, Math.round(params.roomListingsCount));
  const minForOneAd = Math.max(30, Math.round(params.questionsCount));

  if (params.plan === 'trial') {
    return {
      assignedTotal: minForOneAd,
      rasPerListing: minForOneAd,
      planLabel: 'Prueba gratuita (1 anuncio)',
    };
  }
  if (params.plan === 'admin') {
    const perAd = 50;
    return {
      assignedTotal: Math.max(minForOneAd * 5, perAd * safeRooms),
      rasPerListing: perAd,
      planLabel: 'Admin Central',
    };
  }
  if (params.plan === 'premium') {
    const perAd = 30;
    return {
      assignedTotal: Math.max(minForOneAd * 3, perAd * safeRooms),
      rasPerListing: perAd,
      planLabel: 'Premium',
    };
  }
  const perAd = 10;
  return {
    assignedTotal: Math.max(minForOneAd, perAd * safeRooms),
    rasPerListing: perAd,
    planLabel: 'Freemium',
  };
}

export function calculateBetStakeTotal(
  selections: Record<string, QuestionBetSelection>,
  questions?: ReadonlyArray<QueMeDiraQuestion>
): number {
  const validIds = questions ? new Set(questions.map((q) => q.id)) : null;
  let total = 0;
  for (const [id, sel] of Object.entries(selections)) {
    if (validIds && !validIds.has(id)) continue;
    if (!sel || !sel.enabled) continue;
    const stake = Math.max(1, Math.floor(Number(sel.stake) || 1));
    if (sel.ageRanges && sel.ageRanges.length > 0) {
      total += stake;
    } else if (sel.prediction === 'si' || sel.prediction === 'no') {
      total += stake;
    } else {
      total += stake;
    }
  }
  return total;
}

export function computeRasSummary(params: {
  plan: 'trial' | 'freemium' | 'premium' | 'admin';
  roomListingsCount: number;
  questionsCount: number;
  state: QueMeDiraUserState;
}): RasPoolSummary {
  const pool = calculateAssignedRasPool({
    plan: params.plan,
    roomListingsCount: params.roomListingsCount,
    questionsCount: params.questionsCount,
  });
  let totalStakedPending = 0;
  let totalStakedResolved = 0;
  let totalPayoutResolved = 0;
  let netFromResolved = 0;

  for (const bet of Object.values(params.state.betsByListingId)) {
    if (bet.resolvedAt) {
      totalStakedResolved += bet.totalStaked;
      totalPayoutResolved += bet.totalPayout ?? 0;
      netFromResolved +=
        typeof bet.netDelta === 'number'
          ? bet.netDelta
          : (bet.totalPayout ?? 0) - bet.totalStaked;
    } else {
      totalStakedPending += bet.totalStaked;
    }
  }

  const availableRas = pool.assignedTotal - totalStakedPending + netFromResolved;

  return {
    planLabel: pool.planLabel,
    rasPerListing: pool.rasPerListing,
    roomListingsCount: Math.max(1, Math.round(params.roomListingsCount)),
    assignedTotal: pool.assignedTotal,
    totalStakedPending,
    totalStakedResolved,
    totalPayoutResolved,
    netFromResolved,
    availableRas,
  };
}

export interface PlayerRankAndStreak {
  score: number;
  rank: RankMeta;
  nextRank: RankMeta | null;
  consecutivePositiveWins: number;
  streakBonusReady: boolean;
}

export function computePlayerRankAndStreak(
  state: QueMeDiraUserState,
  netFromResolved?: number
): PlayerRankAndStreak {
  const resolvedBets = Object.values(state.betsByListingId)
    .filter((b) => Boolean(b.resolvedAt))
    .sort((a, b) => (a.resolvedAt || '').localeCompare(b.resolvedAt || ''));

  const score =
    typeof netFromResolved === 'number'
      ? Math.max(0, netFromResolved)
      : Math.max(
          0,
          resolvedBets.reduce((acc, b) => acc + (b.netDelta ?? 0), 0)
        );

  let rank: RankMeta = QUE_ME_DIRA_RANKS[0];
  let nextRank: RankMeta | null = null;
  for (let i = 0; i < QUE_ME_DIRA_RANKS.length; i++) {
    const r = QUE_ME_DIRA_RANKS[i];
    if (score >= r.minRas && (r.maxRas === null || score <= r.maxRas)) {
      rank = r;
      nextRank = QUE_ME_DIRA_RANKS[i + 1] ?? null;
      break;
    }
  }

  let consecutivePositiveWins = 0;
  for (let i = resolvedBets.length - 1; i >= 0; i--) {
    if ((resolvedBets[i].netDelta ?? 0) > 0) {
      consecutivePositiveWins += 1;
    } else {
      break;
    }
  }

  return {
    score,
    rank,
    nextRank,
    consecutivePositiveWins,
    streakBonusReady: consecutivePositiveWins >= 3,
  };
}

export interface ConditionalListingHint {
  label: string;
  hint: string;
  tone: 'amber' | 'sky' | 'emerald';
}

export function getConditionalListingHints(listing: {
  daysAgo?: number;
  price?: number;
  previousPrice?: number;
  propertyCategory?: QueMeDiraPropertyCategory;
}): ConditionalListingHint[] {
  const hints: ConditionalListingHint[] = [];
  if (
    typeof listing.previousPrice === 'number' &&
    typeof listing.price === 'number' &&
    listing.previousPrice > listing.price
  ) {
    const diff = listing.previousPrice - listing.price;
    hints.push({
      label: `Bajada de precio (-${diff.toLocaleString('es-ES')} €)`,
      hint: 'Mayor probabilidad de prisa o disposición a negociar.',
      tone: 'emerald',
    });
  }
  if (typeof listing.daysAgo === 'number' && listing.daysAgo >= 30) {
    hints.push({
      label: `${listing.daysAgo} días publicado`,
      hint: 'Anuncio maduro: sube la probabilidad de negociación o escucha a agencias.',
      tone: 'amber',
    });
  }
  if (listing.propertyCategory === 'vivienda') {
    hints.push({
      label: 'Bloque Alquiler Vivienda',
      hint: 'Activas fianza, empadronamiento, duración, solvencia y mascotas/familias.',
      tone: 'sky',
    });
  } else if (listing.propertyCategory === 'vivienda_venta') {
    hints.push({
      label: 'Bloque Compraventa',
      hint: 'Activas negociación, hipoteca vs. contado, arras, cargas y plazo de notaría.',
      tone: 'sky',
    });
  }
  return hints;
}

export interface AnalyticsBucket {
  key: string;
  label: string;
  betsCount: number;
  hits: number;
  totalQuestions: number;
  nulas: number;
  hitRate: number;
  netRas: number;
}

export interface QueMeDiraAnalytics {
  totalBetsPlaced: number;
  totalBetsResolved: number;
  totalHits: number;
  totalQuestionsEvaluated: number;
  totalNulas: number;
  globalHitRate: number;
  averageRasPerBet: number;
  bestChannel: AnalyticsBucket | null;
  timeWastersCount: number;
  byCategory: AnalyticsBucket[];
  byZone: AnalyticsBucket[];
  byChannel: AnalyticsBucket[];
  byCommercialOutcome: AnalyticsBucket[];
  surpriseEventCounts: Array<{ id: string; label: string; count: number }>;
  postPartidaNotes: Array<{
    listingId: string;
    listingRef: string;
    listingTitle: string;
    note: string;
    netDelta: number;
    resolvedAt: string;
  }>;
}

export interface BetRiskRewardEstimate {
  activeCount: number;
  totalStaked: number;
  maxPossibleWin: number;
  maxPossibleLoss: number;
}

export function estimateBetRiskAndReward(params: {
  selections: Record<string, QuestionBetSelection>;
  questions: ReadonlyArray<QueMeDiraQuestion>;
  gameOptions?: Partial<QueMeDiraGameOptions>;
  starQuestionId?: string;
  streakMultiplier?: number;
}): BetRiskRewardEstimate {
  const opts = sanitizeGameOptions(params.gameOptions);
  const streakMult = opts.enableStreakAndRanks && (params.streakMultiplier ?? 1) > 1 ? (params.streakMultiplier ?? 1) : 1;
  let activeCount = 0;
  let totalStaked = 0;
  let maxPossibleWin = 0;
  let maxPossibleLoss = 0;
  let assignedStar = false;

  for (const q of params.questions) {
    const sel = params.selections[q.id];
    if (!sel || !sel.enabled) continue;
    const stake = Math.max(1, Math.floor(Number(sel.stake) || 1));
    const isStar =
      opts.allowAllInStar &&
      (params.starQuestionId ? params.starQuestionId === q.id : Boolean(sel.isStar) && !assignedStar);
    if (isStar) assignedStar = true;
    const diff = inferQuestionDifficulty(q);
    const winMult = opts.useDifficultyOdds ? DIFFICULTY_META[diff].winMultiplier : 1;
    activeCount += 1;
    totalStaked += stake;
    maxPossibleWin += Math.round(stake * winMult * (isStar ? 2 : 1) * streakMult);
    maxPossibleLoss += stake * (isStar ? 2 : 1);
  }

  return { activeCount, totalStaked, maxPossibleWin, maxPossibleLoss };
}

export interface WeeklyChallengeSummary {
  weekBetsResolved: number;
  weekNetRas: number;
  weekHits: number;
  weekEvaluated: number;
  weekHitRate: number;
  weekCaptadorReads: number;
  weekVisitsOrCaptaciones: number;
  badgeTitle: string;
  goalLabel: string;
}

export function computeWeeklyChallenge(
  state: QueMeDiraUserState,
  now: Date = new Date()
): WeeklyChallengeSummary {
  const opts = sanitizeGameOptions(state.gameOptions);
  const cutoffMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const resolved = Object.values(state.betsByListingId).filter((b) => {
    if (!b.resolvedAt) return false;
    const t = Date.parse(b.resolvedAt);
    return Number.isFinite(t) && t >= cutoffMs;
  });

  let weekNetRas = 0;
  let weekHits = 0;
  let weekEvaluated = 0;
  let weekCaptadorReads = 0;
  let weekVisitsOrCaptaciones = 0;

  for (const b of resolved) {
    weekNetRas += b.netDelta ?? 0;
    const nulas = b.nulasCount ?? 0;
    weekHits += b.hitsCount ?? 0;
    weekEvaluated += Math.max(0, (b.totalBetsCount ?? 0) - nulas);
    if (b.propertyCategory === 'captador') weekCaptadorReads += 1;
    if (b.commercialOutcome === 'visita_captacion') weekVisitsOrCaptaciones += 1;
  }

  const weekHitRate = weekEvaluated > 0 ? Math.round((weekHits / weekEvaluated) * 100) : 0;
  const badgeTitle =
    resolved.length === 0
      ? 'Reto semanal abierto'
      : weekNetRas >= 20 || weekVisitsOrCaptaciones >= 2
      ? 'Campeón Semanal'
      : weekHitRate >= 65
      ? 'Lectura Afilada'
      : 'Calentando motores';

  return {
    weekBetsResolved: resolved.length,
    weekNetRas,
    weekHits,
    weekEvaluated,
    weekHitRate,
    weekCaptadorReads,
    weekVisitsOrCaptaciones,
    badgeTitle,
    goalLabel: opts.weeklyChallengeGoal || 'Café o comida del equipo',
  };
}

export function computeGameAnalytics(state: QueMeDiraUserState): QueMeDiraAnalytics {
  const allBets = Object.values(state.betsByListingId);
  const resolved = allBets
    .filter((b) => Boolean(b.resolvedAt))
    .sort((a, b) => (b.resolvedAt || '').localeCompare(a.resolvedAt || ''));

  const addBucket = (
    map: Map<string, AnalyticsBucket>,
    key: string,
    label: string,
    bet: ListingBetRecord
  ) => {
    const existing = map.get(key) ?? {
      key,
      label,
      betsCount: 0,
      hits: 0,
      totalQuestions: 0,
      nulas: 0,
      hitRate: 0,
      netRas: 0,
    };
    const nulas = bet.nulasCount ?? 0;
    const evaluated = Math.max(0, (bet.totalBetsCount ?? 0) - nulas);
    existing.betsCount += 1;
    existing.hits += bet.hitsCount ?? 0;
    existing.totalQuestions += evaluated;
    existing.nulas += nulas;
    existing.netRas += bet.netDelta ?? 0;
    existing.hitRate = existing.totalQuestions > 0 ? Math.round((existing.hits / existing.totalQuestions) * 100) : 0;
    map.set(key, existing);
  };

  const catMap = new Map<string, AnalyticsBucket>();
  const zoneMap = new Map<string, AnalyticsBucket>();
  const channelMap = new Map<string, AnalyticsBucket>();
  const outcomeMap = new Map<string, AnalyticsBucket>();
  const eventCountMap = new Map<string, number>();
  const postPartidaNotes: QueMeDiraAnalytics['postPartidaNotes'] = [];

  let totalHits = 0;
  let totalQuestionsEvaluated = 0;
  let totalNulas = 0;
  let totalNetAll = 0;
  let timeWastersCount = 0;

  for (const bet of resolved) {
    const cat = bet.propertyCategory ?? 'habitacion';
    addBucket(catMap, cat, getQueMeDiraCategoryMeta(cat).shortLabel, bet);

    const zone = (bet.listingNeighborhood || bet.listingCity || 'Sin zona').trim();
    addBucket(zoneMap, zone.toLowerCase(), zone, bet);

    const ch = bet.channel ?? 'whatsapp';
    const chLabel = CONTACT_CHANNELS.find((c) => c.id === ch)?.label ?? 'WhatsApp';
    addBucket(channelMap, ch, chLabel, bet);

    if (bet.commercialOutcome) {
      const oLabel =
        COMMERCIAL_OUTCOMES.find((o) => o.id === bet.commercialOutcome)?.label ?? bet.commercialOutcome;
      addBucket(outcomeMap, bet.commercialOutcome, oLabel, bet);
    }

    // Detect "time wasters": predicted urgency/visit/response=SI but ended in sin_respuesta
    if (bet.commercialOutcome === 'sin_respuesta') {
      const optimisticKeys = [
        'qmd_cap_urgencia_si',
        'qmd_cap_visita_si',
        'qmd_cap_responde_si',
        'qmd_ven_tiene_prisa',
      ];
      const wasOptimistic = optimisticKeys.some(
        (k) => bet.selections[k]?.enabled && bet.selections[k]?.prediction === 'si'
      );
      if (wasOptimistic) timeWastersCount += 1;
    }

    const nulas = bet.nulasCount ?? 0;
    totalHits += bet.hitsCount ?? 0;
    totalQuestionsEvaluated += Math.max(0, (bet.totalBetsCount ?? 0) - nulas);
    totalNulas += nulas;
    totalNetAll += bet.netDelta ?? 0;

    for (const evId of bet.surpriseEvents ?? []) {
      eventCountMap.set(evId, (eventCountMap.get(evId) ?? 0) + 1);
    }

    if (bet.postPartidaNote && bet.postPartidaNote.trim()) {
      postPartidaNotes.push({
        listingId: bet.listingId,
        listingRef: bet.listingRef,
        listingTitle: bet.listingTitle,
        note: bet.postPartidaNote.trim(),
        netDelta: bet.netDelta ?? 0,
        resolvedAt: bet.resolvedAt || '',
      });
    }
  }

  const surpriseEventCounts = SURPRISE_EVENT_CARDS.map((card) => ({
    id: card.id,
    label: card.label,
    count: eventCountMap.get(card.id) ?? 0,
  })).filter((item) => item.count > 0);

  const byChannel = Array.from(channelMap.values()).sort((a, b) => b.netRas - a.netRas || b.hitRate - a.hitRate);
  const byCommercialOutcome = Array.from(outcomeMap.values()).sort((a, b) => b.betsCount - a.betsCount);

  return {
    totalBetsPlaced: allBets.length,
    totalBetsResolved: resolved.length,
    totalHits,
    totalQuestionsEvaluated,
    totalNulas,
    globalHitRate:
      totalQuestionsEvaluated > 0
        ? Math.round((totalHits / totalQuestionsEvaluated) * 100)
        : 0,
    averageRasPerBet:
      resolved.length > 0 ? Math.round((totalNetAll / resolved.length) * 10) / 10 : 0,
    bestChannel: byChannel[0] ?? null,
    timeWastersCount,
    byCategory: Array.from(catMap.values()).sort((a, b) => b.betsCount - a.betsCount),
    byZone: Array.from(zoneMap.values()).sort((a, b) => b.betsCount - a.betsCount),
    byChannel,
    byCommercialOutcome,
    surpriseEventCounts,
    postPartidaNotes,
  };
}

export function buildDefaultDraftForQuestions(
  questions: ReadonlyArray<QueMeDiraQuestion>,
  template: Record<string, QuestionBetSelection>
): Record<string, QuestionBetSelection> {
  const out: Record<string, QuestionBetSelection> = {};
  for (const q of questions) {
    const existing = template[q.id];
    if (existing) {
      out[q.id] = {
        enabled: Boolean(existing.enabled),
        stake: Math.max(1, Math.floor(Number(existing.stake) || q.defaultStake || 1)),
        prediction: existing.prediction ?? 'si',
        ageRanges: Array.isArray(existing.ageRanges) ? [...existing.ageRanges] : [],
        notariaTerms: Array.isArray(existing.notariaTerms) ? [...existing.notariaTerms] : [],
        objections: Array.isArray(existing.objections) ? [...existing.objections] : [],
        isStar: Boolean(existing.isStar),
      };
    } else {
      out[q.id] = {
        enabled: false,
        stake: Math.max(1, q.defaultStake || 1),
        prediction: q.kind === 'binary_prediction' ? 'si' : undefined,
        ageRanges: q.kind === 'age_range' ? ['18_indiferente'] : [],
        notariaTerms: q.kind === 'notaria_term' ? ['1-2m'] : [],
        objections: q.kind === 'captador_objection' ? ['no_agencias'] : [],
        isStar: false,
      };
    }
  }
  return out;
}

export function placeListingBet(params: {
  state: QueMeDiraUserState;
  availableRas: number;
  listingId: string;
  listingRef: string;
  listingTitle: string;
  listingCity: string;
  listingNeighborhood?: string;
  propertyCategory?: QueMeDiraPropertyCategory;
  propertySubType?: string;
  operation?: string;
  selections: Record<string, QuestionBetSelection>;
  questions: ReadonlyArray<QueMeDiraQuestion>;
  saveAsDefault?: boolean;
  starQuestionId?: string;
  radiografia?: RadiografiaClues;
  channel?: ContactChannel;
  silenceDeadlineHours?: 24 | 48 | 72;
  isBlindDuel?: boolean;
  duelOpponentName?: string;
  gameOptions?: QueMeDiraGameOptions;
  now?: Date;
}): { ok: true; nextState: QueMeDiraUserState; bet: ListingBetRecord } | { ok: false; error: string } {
  if (params.state.betsByListingId[params.listingId]) {
    return {
      ok: false,
      error: 'Ya hay una apuesta bloqueada en este anuncio. No se puede modificar una apuesta realizada.',
    };
  }

  const opts = sanitizeGameOptions(params.gameOptions ?? params.state.gameOptions);
  const normalized: Record<string, QuestionBetSelection> = {};
  let totalStaked = 0;
  let chosenStarId: string | undefined;

  for (const q of params.questions) {
    const sel = params.selections[q.id];
    if (!sel || !sel.enabled) continue;
    const stake = Math.max(1, Math.floor(Number(sel.stake) || 1));
    const isStar =
      opts.allowAllInStar &&
      (params.starQuestionId ? params.starQuestionId === q.id : Boolean(sel.isStar) && !chosenStarId);
    if (isStar) chosenStarId = q.id;

    if (q.kind === 'age_range') {
      const ages = Array.isArray(sel.ageRanges) ? sel.ageRanges.filter(Boolean) : [];
      if (ages.length === 0) {
        return {
          ok: false,
          error: 'Selecciona al menos un rango de edad para apostar en la pregunta de edad.',
        };
      }
      normalized[q.id] = { enabled: true, stake, ageRanges: ages, ...(isStar ? { isStar: true } : {}) };
      totalStaked += stake;
    } else if (q.kind === 'notaria_term') {
      const terms = Array.isArray(sel.notariaTerms) ? sel.notariaTerms.filter(Boolean) : [];
      if (terms.length === 0) {
        return {
          ok: false,
          error: 'Selecciona al menos un plazo de notaría para apostar en esa pregunta.',
        };
      }
      normalized[q.id] = { enabled: true, stake, notariaTerms: terms, ...(isStar ? { isStar: true } : {}) };
      totalStaked += stake;
    } else if (q.kind === 'captador_objection') {
      const objs = Array.isArray(sel.objections) ? sel.objections.filter(Boolean) : [];
      if (objs.length === 0) {
        return {
          ok: false,
          error: 'Selecciona al menos una objeción estrella para apostar en esa pregunta.',
        };
      }
      normalized[q.id] = { enabled: true, stake, objections: objs, ...(isStar ? { isStar: true } : {}) };
      totalStaked += stake;
    } else {
      const pred: BinaryChoice = sel.prediction === 'no' ? 'no' : 'si';
      normalized[q.id] = { enabled: true, stake, prediction: pred, ...(isStar ? { isStar: true } : {}) };
      totalStaked += stake;
    }
  }

  if (totalStaked <= 0) {
    return {
      ok: false,
      error: 'Activa al menos una pregunta para confirmar tu apuesta.',
    };
  }

  const conflicts = findContradictorySelections(normalized, params.questions);
  let contradictoryPenalty = 0;
  if (conflicts.length > 0) {
    if (opts.contradictoryRule === 'block') {
      return {
        ok: false,
        error: `Apuesta contradictoria detectada (${conflicts.map((c) => c.label).join(', ')}). Desactiva una de las dos opciones opuestas.`,
      };
    }
    if (opts.contradictoryRule === 'penalty') {
      contradictoryPenalty = conflicts.length;
      totalStaked += contradictoryPenalty;
    }
  }

  if (totalStaked > params.availableRas) {
    return {
      ok: false,
      error: `No tienes suficientes RAS disponibles (${params.availableRas} RAS disponibles vs. ${totalStaked} RAS necesarios).`,
    };
  }

  const streakInfo = opts.enableStreakAndRanks
    ? computePlayerRankAndStreak(params.state)
    : null;
  const streakMultiplierApplied = streakInfo?.streakBonusReady ? 1.5 : 1;

  const bet: ListingBetRecord = {
    listingId: params.listingId,
    listingRef: params.listingRef,
    listingTitle: params.listingTitle,
    listingCity: params.listingCity,
    listingNeighborhood: params.listingNeighborhood,
    propertyCategory: params.propertyCategory,
    propertySubType: params.propertySubType,
    operation: params.operation,
    placedAt: (params.now ?? new Date()).toISOString(),
    locked: true,
    selections: normalized,
    totalStaked,
    ...(contradictoryPenalty > 0 ? { contradictoryPenalty } : {}),
    ...(chosenStarId ? { starQuestionId: chosenStarId } : {}),
    ...(params.radiografia ? { radiografia: params.radiografia } : {}),
    ...(params.channel ? { channel: params.channel } : {}),
    silenceDeadlineHours:
      params.silenceDeadlineHours ??
      getRecommendedDeadlineHoursForChannel(params.channel),
    ...(params.isBlindDuel ? { isBlindDuel: true } : {}),
    ...(params.duelOpponentName?.trim()
      ? { duelOpponentName: params.duelOpponentName.trim() }
      : {}),
    streakMultiplierApplied,
    optionsSnapshot: { ...opts },
  };

  const nextDefaultByCategory = { ...(params.state.defaultTemplatesByCategory ?? {}) };
  if (params.saveAsDefault && params.propertyCategory) {
    nextDefaultByCategory[params.propertyCategory] = {
      ...(nextDefaultByCategory[params.propertyCategory] ?? {}),
      ...params.selections,
    };
  }

  const nextState: QueMeDiraUserState = {
    ...params.state,
    defaultTemplate: params.saveAsDefault
      ? { ...params.state.defaultTemplate, ...params.selections }
      : params.state.defaultTemplate,
    defaultTemplatesByCategory: nextDefaultByCategory,
    betsByListingId: {
      ...params.state.betsByListingId,
      [params.listingId]: bet,
    },
  };

  return { ok: true, nextState, bet };
}

export function resolveListingBet(params: {
  state: QueMeDiraUserState;
  listingId: string;
  actualBinaryAnswers: Record<string, ResolutionOutcome>;
  actualAgeRange?: string;
  actualNotariaTerm?: string;
  actualObjection?: string;
  actualObjectionNote?: string;
  surpriseEvents?: string[];
  commercialOutcome?: CommercialOutcome;
  seenNoReply?: boolean;
  duelWon?: boolean;
  postPartidaNote?: string;
  questions?: ReadonlyArray<QueMeDiraQuestion>;
  gameOptions?: QueMeDiraGameOptions;
  now?: Date;
}): { ok: true; nextState: QueMeDiraUserState; bet: ListingBetRecord } | { ok: false; error: string } {
  const existing = params.state.betsByListingId[params.listingId];
  if (!existing) {
    return { ok: false, error: 'No se encontró la apuesta para este anuncio.' };
  }
  if (existing.resolvedAt) {
    return { ok: false, error: 'Este cuestionario ya está resuelto y guardado.' };
  }

  const opts = sanitizeGameOptions(
    params.gameOptions ?? existing.optionsSnapshot ?? params.state.gameOptions
  );
  const questionPool = params.questions ?? ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS;
  const questionMap = new Map(questionPool.map((q) => [q.id, q]));

  const results: Record<string, ResolvedQuestionResult> = {};
  let totalPayout = 0;
  let totalNet = 0;
  let hitsCount = 0;
  let nulasCount = 0;
  let totalBetsCount = 0;

  const streakMult =
    opts.enableStreakAndRanks && (existing.streakMultiplierApplied ?? 1) > 1
      ? existing.streakMultiplierApplied ?? 1
      : 1;

  for (const [questionId, sel] of Object.entries(existing.selections)) {
    if (!sel.enabled) continue;
    totalBetsCount += 1;
    const staked = Math.max(1, Math.floor(Number(sel.stake) || 1));
    const q = questionMap.get(questionId);
    const difficulty: QueMeDiraDifficulty = q ? inferQuestionDifficulty(q) : 'basica';
    const isStar = opts.allowAllInStar && (existing.starQuestionId === questionId || Boolean(sel.isStar));
    const baseWinMult = opts.useDifficultyOdds ? DIFFICULTY_META[difficulty].winMultiplier : 1;

    if (params.actualBinaryAnswers[questionId] === 'nula') {
      nulasCount += 1;
      totalPayout += staked;
      results[questionId] = {
        questionId,
        staked,
        difficulty,
        isStar,
        actualBinary: 'nula',
        outcome: 'nula',
        won: false,
        payout: staked,
        net: 0,
      };
      continue;
    }

    let won = false;
    let extraFields: Partial<ResolvedQuestionResult> = {};

    if (Array.isArray(sel.ageRanges) && sel.ageRanges.length > 0) {
      const actualAge = params.actualAgeRange || '18_indiferente';
      won = sel.ageRanges.includes(actualAge);
      extraFields = { actualAgeRange: actualAge };
    } else if (Array.isArray(sel.notariaTerms) && sel.notariaTerms.length > 0) {
      const actualTerm = params.actualNotariaTerm || '1-2m';
      won = sel.notariaTerms.includes(actualTerm);
      extraFields = { actualNotariaTerm: actualTerm };
    } else if (Array.isArray(sel.objections) && sel.objections.length > 0) {
      const actualObj = params.actualObjection || 'no_agencias';
      won = sel.objections.includes(actualObj);
      extraFields = {
        actualObjection: actualObj,
        ...(params.actualObjectionNote?.trim()
          ? { actualObjectionNote: params.actualObjectionNote.trim() }
          : {}),
      };
    } else {
      const rawActual = params.actualBinaryAnswers[questionId];
      const actual: BinaryChoice = rawActual === 'no' ? 'no' : 'si';
      const predicted: BinaryChoice = sel.prediction === 'no' ? 'no' : 'si';
      won = actual === predicted;
      extraFields = { actualBinary: actual };
    }

    let net: number;
    let payout: number;
    if (won) {
      hitsCount += 1;
      const winProfit = Math.round(staked * baseWinMult * (isStar ? 2 : 1) * streakMult);
      net = winProfit;
      payout = staked + winProfit;
    } else {
      const lossMult = isStar ? 2 : 1;
      net = -staked * lossMult;
      payout = Math.max(0, staked + net);
    }

    totalPayout += payout;
    totalNet += net;

    results[questionId] = {
      questionId,
      staked,
      difficulty,
      isStar,
      ...extraFields,
      outcome: won ? 'won' : 'lost',
      won,
      payout,
      net,
    };
  }

  // Subtract contradictory-pair extra penalty if it was applied on placement
  const penalty = existing.contradictoryPenalty ?? 0;
  totalNet -= penalty;

  const duelBonus =
    opts.enableDuelMode && existing.duelOpponentName && params.duelWon === true ? 2 : 0;
  totalNet += duelBonus;
  totalPayout += duelBonus;

  const resolvedBet: ListingBetRecord = {
    ...existing,
    resolvedAt: (params.now ?? new Date()).toISOString(),
    results,
    totalPayout,
    netDelta: totalNet,
    hitsCount,
    nulasCount,
    totalBetsCount,
    ...(params.commercialOutcome ? { commercialOutcome: params.commercialOutcome } : {}),
    ...(params.seenNoReply ? { seenNoReply: true } : {}),
    ...(params.surpriseEvents && params.surpriseEvents.length > 0
      ? { surpriseEvents: params.surpriseEvents }
      : {}),
    ...(existing.duelOpponentName && typeof params.duelWon === 'boolean'
      ? { duelWon: params.duelWon, duelBonus }
      : {}),
    ...(params.postPartidaNote?.trim()
      ? { postPartidaNote: params.postPartidaNote.trim() }
      : {}),
  };

  return {
    ok: true,
    nextState: {
      ...params.state,
      betsByListingId: {
        ...params.state.betsByListingId,
        [params.listingId]: resolvedBet,
      },
    },
    bet: resolvedBet,
  };
}

export function createMasterQuestion(input: {
  category: string;
  text: string;
  kind: QueMeDiraQuestionKind;
  defaultStake?: number;
  propertyCategories?: ReadonlyArray<QueMeDiraPropertyCategory>;
  subTypes?: ReadonlyArray<string>;
  createdBy: string;
  now?: Date;
}): QueMeDiraQuestion {
  return {
    id: `qmd_custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    category: input.category.trim() || 'Personalizada',
    text: input.text.trim(),
    kind: input.kind,
    defaultStake: Math.max(1, Math.floor(Number(input.defaultStake) || 1)),
    propertyCategories:
      input.propertyCategories && input.propertyCategories.length > 0
        ? [...input.propertyCategories]
        : ['habitacion'],
    subTypes:
      input.subTypes && input.subTypes.length > 0 ? [...input.subTypes] : undefined,
    isCustom: true,
    createdBy: input.createdBy,
    createdAt: (input.now ?? new Date()).toISOString(),
  };
}

export const QMD_PROMO_COOLDOWN_MS = 12 * 60 * 60 * 1000; // 12 horas entre ventanas automáticas

export interface QueMeDiraPromoPrefs {
  neverShowAgain: boolean;
  lastShownAt: number | null;
  neverShowPreContact?: boolean;
}

export function getQueMeDiraPromoStorageKey(userId: string): string {
  return `rastreapisos_qmd_promo_v1_${userId || 'guest'}`;
}

export function loadQueMeDiraPromoPrefs(userId: string): QueMeDiraPromoPrefs {
  if (typeof window === 'undefined') {
    return { neverShowAgain: false, lastShownAt: null, neverShowPreContact: false };
  }
  try {
    const raw = window.localStorage.getItem(getQueMeDiraPromoStorageKey(userId));
    if (!raw) {
      return { neverShowAgain: false, lastShownAt: null, neverShowPreContact: false };
    }
    const parsed = JSON.parse(raw) as Partial<QueMeDiraPromoPrefs>;
    return {
      neverShowAgain: Boolean(parsed.neverShowAgain),
      lastShownAt:
        typeof parsed.lastShownAt === 'number' && Number.isFinite(parsed.lastShownAt)
          ? parsed.lastShownAt
          : null,
      neverShowPreContact: Boolean(parsed.neverShowPreContact),
    };
  } catch {
    return { neverShowAgain: false, lastShownAt: null, neverShowPreContact: false };
  }
}

export function saveQueMeDiraPromoPrefs(
  userId: string,
  prefs: QueMeDiraPromoPrefs
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getQueMeDiraPromoStorageKey(userId),
      JSON.stringify(prefs)
    );
  } catch {
    // ignore storage errors
  }
}

export function shouldAutoShowQueMeDiraPromo(params: {
  enabled: boolean | null;
  prefs: QueMeDiraPromoPrefs;
  sessionAlreadyShown: boolean;
  nowMs?: number;
  cooldownMs?: number;
}): boolean {
  if (params.enabled === true) return false;
  if (params.prefs.neverShowAgain) return false;
  if (params.sessionAlreadyShown) return false;
  const now = params.nowMs ?? Date.now();
  const cooldown = params.cooldownMs ?? QMD_PROMO_COOLDOWN_MS;
  if (params.prefs.lastShownAt !== null && now - params.prefs.lastShownAt < cooldown) {
    return false;
  }
  return true;
}

export function shouldPromptQueMeDiraBeforeContact(params: {
  enabled: boolean | null;
  neverShowPreContact?: boolean;
  hasExistingBet: boolean;
}): boolean {
  if (params.enabled !== true) return false;
  if (params.neverShowPreContact === true) return false;
  if (params.hasExistingBet) return false;
  return true;
}
