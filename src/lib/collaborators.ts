import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';

export interface CollaboratorRecord {
  id: string;
  name: string;
  category: string;
  websiteUrl: string;
  logoUrl: string;
  accentHex: string;
  order: number;
  active: boolean;
  isDefault?: boolean;
  updatedByUid?: string;
}

export const COLLABORATORS_STORAGE_KEY = 'rastreapisos_collaborators_v1';

export const DEFAULT_COLLABORATORS: CollaboratorRecord[] = [
  {
    id: 'altages',
    name: 'ALTAGES',
    category: 'Gestión inmobiliaria',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#b91c1c',
    order: 1,
    active: true,
    isDefault: true,
  },
  {
    id: 'garantify',
    name: 'GARANTIFY',
    category: 'Garantías de alquiler',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#ca8a04',
    order: 2,
    active: true,
    isDefault: true,
  },
  {
    id: 'apivirtual',
    name: 'apivirtual.com',
    category: 'Tecnología inmobiliaria',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#0284c7',
    order: 3,
    active: true,
    isDefault: true,
  },
  {
    id: 'alerter',
    name: 'ALERTER',
    category: 'Alertas y avisos',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#6366f1',
    order: 4,
    active: true,
    isDefault: true,
  },
  {
    id: 'hipoo',
    name: 'Hipoo',
    category: 'Comparador hipotecario',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#0f2342',
    order: 5,
    active: true,
    isDefault: true,
  },
  {
    id: 'home-box',
    name: 'HOME BOX',
    category: 'Trasteros y guardamuebles',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#e11d48',
    order: 6,
    active: true,
    isDefault: true,
  },
  {
    id: 'registradores-de-espana',
    name: 'Registradores de España',
    category: 'Información registral',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#991b1b',
    order: 7,
    active: true,
    isDefault: true,
  },
  {
    id: 'mudanzas24',
    name: 'Mudanzas24',
    category: 'Mudanzas y traslados',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#059669',
    order: 8,
    active: true,
    isDefault: true,
  },
  {
    id: 'inventario-del-inmueble',
    name: 'Inventario del Inmueble',
    category: 'Actas e inventario',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#1f2937',
    order: 9,
    active: true,
    isDefault: true,
  },
  {
    id: 'habitissimo',
    name: 'habitissimo',
    category: 'Reformas y hogar',
    websiteUrl: '',
    logoUrl: '',
    accentHex: '#b91c1c',
    order: 10,
    active: true,
    isDefault: true,
  },
];

export function slugifyCollaboratorId(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || `colab-${Date.now().toString(36)}`;
}

export function sanitizeWebsiteUrl(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 400);
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(trimmed)) {
    return `https://${trimmed}`.slice(0, 400);
  }
  return '';
}

export function sanitizeLogoUrl(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 500);
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(trimmed) && trimmed.length <= 220_000) {
    return trimmed;
  }
  return '';
}

/**
 * Merges default collaborators with persisted records from Firestore/localStorage.
 * Records explicitly saved with `active: false` remove even default collaborators cleanly.
 */
export function mergeCollaboratorsCatalog(
  persisted: CollaboratorRecord[]
): CollaboratorRecord[] {
  const byId = new Map<string, CollaboratorRecord>();
  for (const def of DEFAULT_COLLABORATORS) {
    byId.set(def.id, { ...def });
  }
  for (const rec of persisted) {
    if (!rec || !rec.id || !rec.name) continue;
    const isDefault = DEFAULT_COLLABORATORS.some((d) => d.id === rec.id);
    byId.set(rec.id, {
      id: rec.id,
      name: rec.name.trim(),
      category: String(rec.category || '').trim(),
      websiteUrl: sanitizeWebsiteUrl(rec.websiteUrl),
      logoUrl: sanitizeLogoUrl(rec.logoUrl),
      accentHex: /^#[0-9a-fA-F]{6}$/.test(rec.accentHex || '') ? rec.accentHex : '#06143d',
      order: Number.isFinite(rec.order) ? rec.order : 99,
      active: rec.active !== false,
      isDefault,
    });
  }
  return Array.from(byId.values()).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'es'));
}

export function getActiveCollaborators(all: CollaboratorRecord[]): CollaboratorRecord[] {
  return all.filter((c) => c.active !== false);
}

export function loadCollaboratorsLocal(): CollaboratorRecord[] {
  if (typeof window === 'undefined') {
    return mergeCollaboratorsCatalog([]);
  }
  try {
    const raw = window.localStorage.getItem(COLLABORATORS_STORAGE_KEY);
    if (!raw) return mergeCollaboratorsCatalog([]);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? mergeCollaboratorsCatalog(parsed) : mergeCollaboratorsCatalog([]);
  } catch {
    return mergeCollaboratorsCatalog([]);
  }
}

export function saveCollaboratorsLocal(list: CollaboratorRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLLABORATORS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchCollaboratorsFromFirestore(): Promise<CollaboratorRecord[] | null> {
  try {
    const snap = await getDocs(collection(db, 'collaborators'));
    const remote: CollaboratorRecord[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (!data || typeof data.name !== 'string') return;
      remote.push({
        id: docSnap.id,
        name: data.name,
        category: typeof data.category === 'string' ? data.category : '',
        websiteUrl: typeof data.websiteUrl === 'string' ? data.websiteUrl : '',
        logoUrl: typeof data.logoUrl === 'string' ? data.logoUrl : '',
        accentHex: typeof data.accentHex === 'string' ? data.accentHex : '#06143d',
        order: typeof data.order === 'number' ? data.order : 99,
        active: data.active !== false,
      });
    });
    const merged = mergeCollaboratorsCatalog(remote);
    saveCollaboratorsLocal(merged);
    return merged;
  } catch {
    return null;
  }
}

export async function upsertCollaboratorInFirestore(
  record: CollaboratorRecord,
  adminUid: string
): Promise<boolean> {
  try {
    const safeId = slugifyCollaboratorId(record.id || record.name);
    await setDoc(doc(db, 'collaborators', safeId), {
      id: safeId,
      name: record.name.trim().slice(0, 80),
      category: record.category.trim().slice(0, 80),
      websiteUrl: sanitizeWebsiteUrl(record.websiteUrl),
      logoUrl: sanitizeLogoUrl(record.logoUrl),
      accentHex: /^#[0-9a-fA-F]{6}$/.test(record.accentHex || '') ? record.accentHex : '#06143d',
      order: Math.max(0, Math.min(999, Math.round(record.order || 1))),
      active: record.active !== false,
      updatedByUid: adminUid,
      updatedAtServer: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function deleteCollaboratorInFirestore(
  record: CollaboratorRecord,
  adminUid: string
): Promise<boolean> {
  try {
    if (record.isDefault || DEFAULT_COLLABORATORS.some((d) => d.id === record.id)) {
      // Mark default collaborator inactive so it stays removed across devices
      return upsertCollaboratorInFirestore({ ...record, active: false }, adminUid);
    }
    await deleteDoc(doc(db, 'collaborators', record.id));
    return true;
  } catch {
    return false;
  }
}
