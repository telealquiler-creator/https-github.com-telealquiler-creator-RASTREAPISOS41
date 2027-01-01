import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';

export interface TeamMemberRecord {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  accentHex: string;
  order: number;
  active: boolean;
  isDefault?: boolean;
  updatedByUid?: string;
}

export const TEAM_MEMBERS_STORAGE_KEY = 'rastreapisos_team_members_v1';

export const DEFAULT_TEAM_MEMBERS: TeamMemberRecord[] = [
  {
    id: 'albert-parell',
    name: 'Albert Parell',
    role: 'CEO',
    bio: 'Dirección general y estrategia de crecimiento de RastreaPisos.',
    photoUrl: '',
    accentHex: '#06143d',
    order: 1,
    active: true,
    isDefault: true,
  },
  {
    id: 'manuel-sanchez',
    name: 'Manuel Sánchez',
    role: 'DISTRIBUIDOR',
    bio: 'Expansión comercial y coordinación de distribuidores locales.',
    photoUrl: '',
    accentHex: '#2541ff',
    order: 2,
    active: true,
    isDefault: true,
  },
  {
    id: 'ana-ma-perez',
    name: 'Ana Mª Pérez',
    role: 'ADMINISTRACIÓN',
    bio: 'Atención administrativa, facturación y soporte al cliente.',
    photoUrl: '',
    accentHex: '#ff4d36',
    order: 3,
    active: true,
    isDefault: true,
  },
  {
    id: 'jose-antonio-valls',
    name: 'Jose Antonio Valls',
    role: 'DESARROLLADOR',
    bio: 'Arquitectura tecnológica y evolución continua de la plataforma.',
    photoUrl: '',
    accentHex: '#0f2342',
    order: 4,
    active: true,
    isDefault: true,
  },
];

export function slugifyTeamMemberId(name: string): string {
  const base = name
    .replace(/ª/g, 'a')
    .replace(/º/g, 'o')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || `member-${Date.now().toString(36)}`;
}

export function getMemberInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'RP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function sanitizePhotoUrl(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 500);
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(trimmed) && trimmed.length <= 260_000) {
    return trimmed;
  }
  return '';
}

export function mergeTeamMembersCatalog(persisted: TeamMemberRecord[]): TeamMemberRecord[] {
  const byId = new Map<string, TeamMemberRecord>();
  for (const def of DEFAULT_TEAM_MEMBERS) {
    byId.set(def.id, { ...def });
  }
  for (const rec of persisted) {
    if (!rec || !rec.id || !rec.name) continue;
    const isDefault = DEFAULT_TEAM_MEMBERS.some((d) => d.id === rec.id);
    byId.set(rec.id, {
      id: rec.id,
      name: rec.name.trim(),
      role: String(rec.role || '').trim(),
      bio: String(rec.bio || '').trim(),
      photoUrl: sanitizePhotoUrl(rec.photoUrl),
      accentHex: /^#[0-9a-fA-F]{6}$/.test(rec.accentHex || '') ? rec.accentHex : '#06143d',
      order: Number.isFinite(rec.order) ? rec.order : 99,
      active: rec.active !== false,
      isDefault,
    });
  }
  return Array.from(byId.values()).sort(
    (a, b) => a.order - b.order || a.name.localeCompare(b.name, 'es')
  );
}

export function getActiveTeamMembers(all: TeamMemberRecord[]): TeamMemberRecord[] {
  return all.filter((m) => m.active !== false);
}

export function loadTeamMembersLocal(): TeamMemberRecord[] {
  if (typeof window === 'undefined') {
    return mergeTeamMembersCatalog([]);
  }
  try {
    const raw = window.localStorage.getItem(TEAM_MEMBERS_STORAGE_KEY);
    if (!raw) return mergeTeamMembersCatalog([]);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? mergeTeamMembersCatalog(parsed) : mergeTeamMembersCatalog([]);
  } catch {
    return mergeTeamMembersCatalog([]);
  }
}

export function saveTeamMembersLocal(list: TeamMemberRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TEAM_MEMBERS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

export async function fetchTeamMembersFromFirestore(): Promise<TeamMemberRecord[] | null> {
  try {
    const snap = await getDocs(collection(db, 'teamMembers'));
    const remote: TeamMemberRecord[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (!data || typeof data.name !== 'string') return;
      remote.push({
        id: docSnap.id,
        name: data.name,
        role: typeof data.role === 'string' ? data.role : '',
        bio: typeof data.bio === 'string' ? data.bio : '',
        photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : '',
        accentHex: typeof data.accentHex === 'string' ? data.accentHex : '#06143d',
        order: typeof data.order === 'number' ? data.order : 99,
        active: data.active !== false,
      });
    });
    const merged = mergeTeamMembersCatalog(remote);
    saveTeamMembersLocal(merged);
    return merged;
  } catch {
    return null;
  }
}

export async function upsertTeamMemberInFirestore(
  record: TeamMemberRecord,
  adminUid: string
): Promise<boolean> {
  try {
    const safeId = slugifyTeamMemberId(record.id || record.name);
    await setDoc(doc(db, 'teamMembers', safeId), {
      id: safeId,
      name: record.name.trim().slice(0, 100),
      role: record.role.trim().slice(0, 80),
      bio: record.bio.trim().slice(0, 300),
      photoUrl: sanitizePhotoUrl(record.photoUrl),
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

export async function deleteTeamMemberInFirestore(
  record: TeamMemberRecord,
  adminUid: string
): Promise<boolean> {
  try {
    if (record.isDefault || DEFAULT_TEAM_MEMBERS.some((d) => d.id === record.id)) {
      return upsertTeamMemberInFirestore({ ...record, active: false }, adminUid);
    }
    await deleteDoc(doc(db, 'teamMembers', record.id));
    return true;
  } catch {
    return false;
  }
}
