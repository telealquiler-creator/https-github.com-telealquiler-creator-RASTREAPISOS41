import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from './firebase';

export type QualityCategory =
  | 'Exterior y vistas'
  | 'Interior y acabados'
  | 'Climatización y energía'
  | 'Edificio y servicios'
  | 'Accesibilidad y normas'
  | 'Equipamiento y cocina'
  | 'Otros';

export interface PropertyQualityRecord {
  id: string;
  canonicalName: string;
  category: QualityCategory;
  aliases: string[];
  sourcePortals: string[];
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReconcileQualitiesResult {
  nextCatalog: PropertyQualityRecord[];
  matchedRecords: PropertyQualityRecord[];
  newlyCreated: PropertyQualityRecord[];
  mergedCount: number;
  /** Deduplicated canonical display labels ready to populate any form field. */
  canonicalLabels: string[];
}

const STORAGE_KEY = 'rastreapisos_property_qualities_v1';
const COLLECTION_NAME = 'propertyQualities';

/**
 * Strip accents, punctuation, list markers, and common portal prefixes so the same
 * quality from Idealista, Fotocasa, Pisos.com, Habitaclia, Milanuncios, Yaencontre,
 * and Wallapop resolves to one stable key.
 */
export function normalizeQualityKey(raw: string): string {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^(?:[-•*·]+|\d+[.)]\s*)/, '')
    .replace(
      /^(?:equipamiento|extras?|caracteristicas?(?:\s+basicas)?|calidades?|otros?)\s*:\s*/i,
      ''
    )
    .replace(/[^a-z0-9\s/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifyQualityId(canonicalName: string): string {
  const base = normalizeQualityKey(canonicalName)
    .replace(/\//g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return `q-${base || 'calidad'}`;
}

interface SeedQualityDef {
  canonicalName: string;
  category: QualityCategory;
  aliases: string[];
}

const CANONICAL_SEED_DEFINITIONS: SeedQualityDef[] = [
  {
    canonicalName: 'Aire acondicionado',
    category: 'Climatización y energía',
    aliases: ['a/a', 'a.a.', 'aire acond.', 'aire acond', 'climatizacion', 'aire acondicionado frio/calor', 'bomba frio/calor', 'aa/cc'],
  },
  {
    canonicalName: 'Calefacción',
    category: 'Climatización y energía',
    aliases: ['calefaccion individual', 'calefaccion central', 'calefaccion gas natural', 'calefaccion electrica', 'calefaccion por radiadores'],
  },
  {
    canonicalName: 'Ascensor',
    category: 'Edificio y servicios',
    aliases: ['con ascensor', 'elevador', 'edificio con ascensor'],
  },
  {
    canonicalName: 'Plaza de garaje incluida',
    category: 'Edificio y servicios',
    aliases: ['garaje', 'plaza de garaje', 'plaza de garaje incluida en el precio', 'garaje incluido', 'garaje incluido en el precio', 'parking', 'parking incluido', 'plaza parking'],
  },
  {
    canonicalName: 'Trastero',
    category: 'Edificio y servicios',
    aliases: ['cuarto trastero', 'con trastero', 'trastero incluido'],
  },
  {
    canonicalName: 'Piscina',
    category: 'Exterior y vistas',
    aliases: ['piscina comunitaria', 'con piscina', 'piscina privada', 'zona de piscina'],
  },
  {
    canonicalName: 'Jardín',
    category: 'Exterior y vistas',
    aliases: ['jardin privado', 'jardin comunitario', 'zona ajardinada', 'zonas ajardinadas', 'zonas verdes'],
  },
  {
    canonicalName: 'Terraza',
    category: 'Exterior y vistas',
    aliases: ['con terraza', 'terraza privada', 'terraza amplia'],
  },
  {
    canonicalName: 'Balcón',
    category: 'Exterior y vistas',
    aliases: ['con balcon', 'balcon exterior'],
  },
  {
    canonicalName: 'Armarios empotrados',
    category: 'Interior y acabados',
    aliases: ['armarios', 'armario empotrado', 'con armarios empotrados'],
  },
  {
    canonicalName: 'Amueblado',
    category: 'Interior y acabados',
    aliases: ['piso amueblado', 'vivienda amueblada', 'totalmente amueblado'],
  },
  {
    canonicalName: 'Exterior',
    category: 'Exterior y vistas',
    aliases: ['todo exterior', 'vivienda exterior', 'luminoso exterior'],
  },
  {
    canonicalName: 'Cocina equipada',
    category: 'Equipamiento y cocina',
    aliases: ['cocina amueblada y equipada', 'electrodomesticos', 'cocina con electrodomesticos', 'cocina amueblada'],
  },
  {
    canonicalName: 'Puerta blindada',
    category: 'Edificio y servicios',
    aliases: ['puerta de seguridad', 'puerta acorazada'],
  },
  {
    canonicalName: 'Portero / conserje',
    category: 'Edificio y servicios',
    aliases: ['portero', 'conserje', 'servicio de porteria', 'portero fisico'],
  },
  {
    canonicalName: 'Acceso adaptado movilidad reducida',
    category: 'Accesibilidad y normas',
    aliases: [
      'solo acceso exterior adaptado para personas con movilidad reducida',
      'acceso exterior adaptado para personas con movilidad reducida',
      'adaptado personas con movilidad reducida',
      'adaptado movilidad reducida',
      'apto para personas con movilidad reducida',
      'vivienda adaptada',
      'accesible',
    ],
  },
  {
    canonicalName: 'Admite mascotas',
    category: 'Accesibilidad y normas',
    aliases: ['mascotas permitidas', 'se admiten mascotas', 'acepta mascotas'],
  },
  {
    canonicalName: 'Zonas comunes',
    category: 'Exterior y vistas',
    aliases: ['zona comunitaria', 'urbanizacion con zonas comunes', 'zonas comunes'],
  },
  {
    canonicalName: 'Lavadero',
    category: 'Equipamiento y cocina',
    aliases: ['galeria', 'zona de lavado', 'cuarto de lavadero'],
  },
  {
    canonicalName: 'Ventanas Climalit / doble acristalamiento',
    category: 'Climatización y energía',
    aliases: ['climalit', 'doble acristalamiento', 'ventanas climalit'],
  },
  {
    canonicalName: 'Vigilancia / videovigilancia',
    category: 'Edificio y servicios',
    aliases: ['vigilancia 24h', 'vigilancia privada', 'cctv', 'videovigilancia', 'seguridad 24h', 'alarma'],
  },
  {
    canonicalName: 'Puerta automática',
    category: 'Edificio y servicios',
    aliases: ['puerta automatica de garaje', 'mando a distancia', 'apertura automatica'],
  },
  {
    canonicalName: 'Buen estado',
    category: 'Interior y acabados',
    aliases: ['segunda mano/buen estado', 'segunda mano buen estado', 'en buen estado', 'casi nuevo', 'bien'],
  },
  {
    canonicalName: 'Suelo de parquet / tarima',
    category: 'Interior y acabados',
    aliases: ['parquet', 'suelo parquet', 'tarima flotante', 'suelo de tarima'],
  },
];

const SYNONYM_TO_CANONICAL_MAP: Map<string, SeedQualityDef> = (() => {
  const map = new Map<string, SeedQualityDef>();
  for (const def of CANONICAL_SEED_DEFINITIONS) {
    map.set(normalizeQualityKey(def.canonicalName), def);
    for (const alias of def.aliases) {
      map.set(normalizeQualityKey(alias), def);
    }
  }
  return map;
})();

const STOP_WORDS = new Set([
  'de',
  'del',
  'la',
  'las',
  'el',
  'los',
  'en',
  'con',
  'para',
  'por',
  'un',
  'una',
  'y',
  'o',
  'a',
  'al',
  'su',
]);

function extractContentTokens(raw: string): Set<string> {
  const norm = normalizeQualityKey(raw);
  const tokens = norm
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  return new Set(tokens);
}

function tokenJaccardSimilarity(a: string, b: string): number {
  const ta = extractContentTokens(a);
  const tb = extractContentTokens(b);
  if (ta.size === 0 || tb.size === 0) return 0;
  let inter = 0;
  for (const t of ta) {
    if (tb.has(t)) inter += 1;
  }
  const union = ta.size + tb.size - inter;
  return union > 0 ? inter / union : 0;
}

export function inferQualityCategory(raw: string): QualityCategory {
  const n = normalizeQualityKey(raw);
  if (/(piscina|jardin|terraza|balcon|patio|vistas|exterior|atico|solarium|zonas comunes|zona verde)/.test(n)) {
    return 'Exterior y vistas';
  }
  if (/(aire|calefacc|climalit|acristal|energia|placas|solar|termico|radiador|certificado)/.test(n)) {
    return 'Climatización y energía';
  }
  if (/(ascensor|garaje|parking|trastero|portero|conserje|vigilancia|cctv|alarma|blindada|seguridad|automatica|urbanizacion|mando)/.test(n)) {
    return 'Edificio y servicios';
  }
  if (/(cocina|horno|nevera|lavadora|lavavajillas|microondas|lavadero|electrodomestico|galeria|humos)/.test(n)) {
    return 'Equipamiento y cocina';
  }
  if (/(movilidad|accesib|adaptad|mascota|fumar|estudiante|pareja|norma|tenedor)/.test(n)) {
    return 'Accesibilidad y normas';
  }
  if (/(armario|amueblad|parquet|tarima|marmol|reformad|estado|suite|bano|chimenea|vestidor|trastero|techos)/.test(n)) {
    return 'Interior y acabados';
  }
  return 'Otros';
}

function toDisplayCase(raw: string): string {
  const cleaned = raw
    .replace(/^(?:[-•*·]+|\d+[.)]\s*)/, '')
    .replace(
      /^(?:equipamiento|extras?|caracteristicas?(?:\s+basicas)?|calidades?|otros?)\s*:\s*/i,
      ''
    )
    .replace(/\.+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Splits safe compound phrases like "zonas comunes piscina jardín" or "Piscina y jardín"
 * into atomic qualities while preserving single descriptive phrases.
 */
export function splitCompoundQuality(raw: string): string[] {
  const cleaned = toDisplayCase(raw);
  if (!cleaned) return [];
  const norm = normalizeQualityKey(cleaned);
  // Keep explicit full phrases that have a known canonical mapping
  if (SYNONYM_TO_CANONICAL_MAP.has(norm)) return [cleaned];

  // Explicit Idealista sentence: "zonas comunes piscina jardín"
  if (/zonas?\s+comunes?\s+piscina\s+jardin/.test(norm)) {
    return ['Zonas comunes', 'Piscina', 'Jardín'];
  }

  // Comma / semicolon / bullet lists embedded inside one string
  const parts = cleaned
    .split(/[;•\n]+/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 2);
  if (parts.length > 1) return parts;

  // Short "X y Y" pairs where both sides are known standalone concepts
  if (/^[a-zñáéíóúü\s]{3,28}\s+y\s+[a-zñáéíóúü\s]{3,28}$/i.test(cleaned)) {
    const [left, right] = cleaned.split(/\s+y\s+/i).map((s) => s.trim());
    if (
      left &&
      right &&
      (SYNONYM_TO_CANONICAL_MAP.has(normalizeQualityKey(left)) ||
        SYNONYM_TO_CANONICAL_MAP.has(normalizeQualityKey(right)))
    ) {
      return [left, right];
    }
  }

  return [cleaned];
}

export function buildDefaultQualitiesCatalog(nowIso = new Date().toISOString()): PropertyQualityRecord[] {
  return CANONICAL_SEED_DEFINITIONS.map((def) => ({
    id: slugifyQualityId(def.canonicalName),
    canonicalName: def.canonicalName,
    category: def.category,
    aliases: Array.from(new Set(def.aliases.map((a) => a.trim()).filter(Boolean))).slice(0, 20),
    sourcePortals: ['Base común'],
    usageCount: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
  }));
}

function findMatchingRecordIndex(
  catalog: PropertyQualityRecord[],
  candidateName: string
): number {
  const norm = normalizeQualityKey(candidateName);
  if (!norm) return -1;

  // 1. Built-in cross-portal synonym dictionary
  const seedMatch = SYNONYM_TO_CANONICAL_MAP.get(norm);
  if (seedMatch) {
    const seedKey = normalizeQualityKey(seedMatch.canonicalName);
    const seedId = slugifyQualityId(seedMatch.canonicalName);
    const idx = catalog.findIndex(
      (rec) => rec.id === seedId || normalizeQualityKey(rec.canonicalName) === seedKey
    );
    if (idx >= 0) return idx;
  }

  // 2. Exact match on canonicalName or any existing alias
  for (let i = 0; i < catalog.length; i++) {
    const rec = catalog[i];
    if (normalizeQualityKey(rec.canonicalName) === norm) return i;
    if (rec.aliases.some((al) => normalizeQualityKey(al) === norm)) return i;
  }

  // 3. High token overlap (deduplicate near-identical portal phrasings)
  const candTokens = extractContentTokens(candidateName);
  if (candTokens.size >= 2) {
    let bestIdx = -1;
    let bestScore = 0;
    for (let i = 0; i < catalog.length; i++) {
      const score = tokenJaccardSimilarity(candidateName, catalog[i].canonicalName);
      if (score >= 0.72 && score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
      for (const al of catalog[i].aliases) {
        const alScore = tokenJaccardSimilarity(candidateName, al);
        if (alScore >= 0.78 && alScore > bestScore) {
          bestScore = alScore;
          bestIdx = i;
        }
      }
    }
    if (bestIdx >= 0) return bestIdx;
  }

  return -1;
}

/**
 * Pure reconciler: takes extracted features/qualities from ANY portal screenshot,
 * deduplicates/merges synonyms into the shared common-denominator catalog, and
 * auto-creates new canonical quality records when genuinely new items appear.
 */
export function reconcileAndUpsertQualities(
  currentCatalog: PropertyQualityRecord[],
  rawItems: string[],
  sourcePortal = 'Otro',
  nowIso = new Date().toISOString()
): ReconcileQualitiesResult {
  const portalLabel = (sourcePortal || 'Otro').trim().slice(0, 40) || 'Otro';
  const nextCatalog: PropertyQualityRecord[] = currentCatalog.map((r) => ({
    ...r,
    aliases: [...r.aliases],
    sourcePortals: [...r.sourcePortals],
  }));

  const matchedMap = new Map<string, PropertyQualityRecord>();
  const newlyCreated: PropertyQualityRecord[] = [];
  let mergedCount = 0;

  // Expand compound strings and deduplicate raw tokens first
  const atomicInputs: string[] = [];
  const seenAtomicNorms = new Set<string>();
  for (const raw of rawItems) {
    if (typeof raw !== 'string') continue;
    for (const piece of splitCompoundQuality(raw)) {
      const trimmed = toDisplayCase(piece).slice(0, 80);
      const norm = normalizeQualityKey(trimmed);
      if (!norm || norm.length < 2) continue;
      // Ignore pure numbers/prices/noise
      if (/^[\d\s€.,/m²-]+$/i.test(norm)) continue;
      if (seenAtomicNorms.has(norm)) {
        mergedCount += 1;
        continue;
      }
      seenAtomicNorms.add(norm);
      atomicInputs.push(trimmed);
    }
  }

  for (const rawItem of atomicInputs) {
    const norm = normalizeQualityKey(rawItem);
    const seedMatch = SYNONYM_TO_CANONICAL_MAP.get(norm);
    const canonicalName = seedMatch ? seedMatch.canonicalName : rawItem;
    const matchIdx = findMatchingRecordIndex(nextCatalog, rawItem);

    if (matchIdx >= 0) {
      const existing = nextCatalog[matchIdx];
      const existingNorm = normalizeQualityKey(existing.canonicalName);
      if (norm !== existingNorm) {
        const hasAlias = existing.aliases.some((a) => normalizeQualityKey(a) === norm);
        if (!hasAlias && existing.aliases.length < 25) {
          existing.aliases.push(rawItem);
        }
        mergedCount += 1;
      }
      if (!existing.sourcePortals.includes(portalLabel) && existing.sourcePortals.length < 12) {
        existing.sourcePortals.push(portalLabel);
      }
      existing.usageCount = (existing.usageCount || 0) + 1;
      existing.updatedAt = nowIso;
      matchedMap.set(existing.id, existing);
    } else {
      const newId = slugifyQualityId(canonicalName);
      const newRecord: PropertyQualityRecord = {
        id: newId,
        canonicalName,
        category: seedMatch ? seedMatch.category : inferQualityCategory(canonicalName),
        aliases:
          norm !== normalizeQualityKey(canonicalName)
            ? [rawItem]
            : seedMatch
            ? seedMatch.aliases.slice(0, 20)
            : [],
        sourcePortals: [portalLabel],
        usageCount: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      nextCatalog.push(newRecord);
      newlyCreated.push(newRecord);
      matchedMap.set(newRecord.id, newRecord);
    }
  }

  const matchedRecords = Array.from(matchedMap.values());
  return {
    nextCatalog: sortQualitiesCatalog(nextCatalog),
    matchedRecords,
    newlyCreated,
    mergedCount,
    canonicalLabels: matchedRecords.map((r) => r.canonicalName),
  };
}

/**
 * Deduplicates / triplicates / quadruplicates an entire catalog into a single
 * clean common-denominator set with zero repeated canonical names.
 */
export function consolidateQualitiesCatalog(
  catalog: PropertyQualityRecord[],
  nowIso = new Date().toISOString()
): { catalog: PropertyQualityRecord[]; mergedDuplicates: number } {
  const result: PropertyQualityRecord[] = [];
  let mergedDuplicates = 0;

  for (const item of catalog) {
    const idx = findMatchingRecordIndex(result, item.canonicalName);
    if (idx < 0) {
      const seedMatch = SYNONYM_TO_CANONICAL_MAP.get(normalizeQualityKey(item.canonicalName));
      const canonicalName = seedMatch ? seedMatch.canonicalName : toDisplayCase(item.canonicalName);
      const aliases = new Set<string>(item.aliases.filter(Boolean));
      if (normalizeQualityKey(item.canonicalName) !== normalizeQualityKey(canonicalName)) {
        aliases.add(item.canonicalName);
      }
      result.push({
        id: slugifyQualityId(canonicalName),
        canonicalName,
        category: seedMatch ? seedMatch.category : item.category || inferQualityCategory(canonicalName),
        aliases: Array.from(aliases).slice(0, 25),
        sourcePortals: Array.from(new Set(item.sourcePortals.filter(Boolean))).slice(0, 12),
        usageCount: Math.max(0, item.usageCount || 0),
        createdAt: item.createdAt || nowIso,
        updatedAt: nowIso,
      });
    } else {
      mergedDuplicates += 1;
      const target = result[idx];
      const existingAliasNorms = new Set([
        normalizeQualityKey(target.canonicalName),
        ...target.aliases.map(normalizeQualityKey),
      ]);
      for (const candidateAlias of [item.canonicalName, ...item.aliases]) {
        const n = normalizeQualityKey(candidateAlias);
        if (n && !existingAliasNorms.has(n) && target.aliases.length < 25) {
          existingAliasNorms.add(n);
          target.aliases.push(candidateAlias);
        }
      }
      for (const p of item.sourcePortals) {
        if (p && !target.sourcePortals.includes(p) && target.sourcePortals.length < 12) {
          target.sourcePortals.push(p);
        }
      }
      target.usageCount = (target.usageCount || 0) + (item.usageCount || 0);
      target.updatedAt = nowIso;
    }
  }

  return {
    catalog: sortQualitiesCatalog(result),
    mergedDuplicates,
  };
}

export function sortQualitiesCatalog(catalog: PropertyQualityRecord[]): PropertyQualityRecord[] {
  return [...catalog].sort((a, b) => {
    const catCmp = a.category.localeCompare(b.category, 'es');
    if (catCmp !== 0) return catCmp;
    return a.canonicalName.localeCompare(b.canonicalName, 'es');
  });
}

// ─── LocalStorage Cache ────────────────────────────────────────────────────────

export function loadLocalQualitiesCatalog(): PropertyQualityRecord[] {
  if (typeof window === 'undefined') return buildDefaultQualitiesCatalog();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultQualitiesCatalog();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return buildDefaultQualitiesCatalog();
    const valid = parsed.filter(
      (item): item is PropertyQualityRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as PropertyQualityRecord).id === 'string' &&
        typeof (item as PropertyQualityRecord).canonicalName === 'string'
    );
    return valid.length > 0 ? consolidateQualitiesCatalog(valid).catalog : buildDefaultQualitiesCatalog();
  } catch {
    return buildDefaultQualitiesCatalog();
  }
}

export function saveLocalQualitiesCatalog(catalog: PropertyQualityRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog.slice(0, 250)));
  } catch {
    // ignore quota errors
  }
}

// ─── Firestore Sync ────────────────────────────────────────────────────────────

export async function fetchQualitiesCatalogFromFirestore(): Promise<PropertyQualityRecord[] | null> {
  try {
    const q = query(collection(db, COLLECTION_NAME), limit(250));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const remote: PropertyQualityRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      if (typeof d.canonicalName === 'string' && d.canonicalName.trim()) {
        remote.push({
          id: docSnap.id,
          canonicalName: d.canonicalName.trim().slice(0, 80),
          category:
            typeof d.category === 'string'
              ? (d.category as QualityCategory)
              : inferQualityCategory(d.canonicalName),
          aliases: Array.isArray(d.aliases)
            ? d.aliases.filter((a): a is string => typeof a === 'string').slice(0, 25)
            : [],
          sourcePortals: Array.isArray(d.sourcePortals)
            ? d.sourcePortals.filter((p): p is string => typeof p === 'string').slice(0, 12)
            : [],
          usageCount: typeof d.usageCount === 'number' && Number.isFinite(d.usageCount) ? d.usageCount : 0,
          createdAt: typeof d.createdAt === 'string' ? d.createdAt : new Date().toISOString(),
          updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : new Date().toISOString(),
        });
      }
    });
    if (remote.length === 0) return null;
    const merged = consolidateQualitiesCatalog([...buildDefaultQualitiesCatalog(), ...remote]).catalog;
    saveLocalQualitiesCatalog(merged);
    return merged;
  } catch (error) {
    // Non-fatal offline/unauthenticated read fallback
    console.warn('No se pudo cargar propertyQualities desde Firestore:', error);
    return null;
  }
}

export async function upsertQualitiesToFirestore(
  records: PropertyQualityRecord[]
): Promise<{ saved: number; skippedAuth: boolean }> {
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) {
    return { saved: 0, skippedAuth: true };
  }
  const toWrite = records.slice(0, 40);
  if (toWrite.length === 0) return { saved: 0, skippedAuth: false };

  try {
    if (toWrite.length === 1) {
      const rec = toWrite[0];
      await setDoc(
        doc(db, COLLECTION_NAME, rec.id),
        {
          id: rec.id,
          canonicalName: rec.canonicalName.slice(0, 80),
          category: rec.category.slice(0, 40),
          aliases: rec.aliases.slice(0, 25).map((a) => a.slice(0, 80)),
          sourcePortals: rec.sourcePortals.slice(0, 12).map((p) => p.slice(0, 40)),
          usageCount: Math.max(0, Math.min(1_000_000, Math.round(rec.usageCount || 0))),
          createdByUid: uid,
          updatedAtServer: serverTimestamp(),
        },
        { merge: true }
      );
      return { saved: 1, skippedAuth: false };
    }

    const batch = writeBatch(db);
    for (const rec of toWrite) {
      batch.set(
        doc(db, COLLECTION_NAME, rec.id),
        {
          id: rec.id,
          canonicalName: rec.canonicalName.slice(0, 80),
          category: rec.category.slice(0, 40),
          aliases: rec.aliases.slice(0, 25).map((a) => a.slice(0, 80)),
          sourcePortals: rec.sourcePortals.slice(0, 12).map((p) => p.slice(0, 40)),
          usageCount: Math.max(0, Math.min(1_000_000, Math.round(rec.usageCount || 0))),
          createdByUid: uid,
          updatedAtServer: serverTimestamp(),
        },
        { merge: true }
      );
    }
    await batch.commit();
    return { saved: toWrite.length, skippedAuth: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COLLECTION_NAME);
  }
}
