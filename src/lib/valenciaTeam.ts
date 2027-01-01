import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';

export type ValenciaRoleAvatarKey =
  | 'researcher'
  | 'advisor'
  | 'negotiator'
  | 'coordinator'
  | 'scout'
  | 'verifier'
  | 'closer'
  | 'concierge';

export interface ValenciaTeamRoleRecord {
  id: string;
  roleTitle: string;
  memberName: string;
  specialty: string;
  avatarKey: ValenciaRoleAvatarKey;
  customPhotoUrl: string;
  order: number;
  active: boolean;
  isDefault?: boolean;
  updatedByUid?: string;
}

export const VALENCIA_TEAM_STORAGE_KEY = 'rastreapisos_valencia_team_v1';

export const VALENCIA_AVATAR_LABELS: Record<ValenciaRoleAvatarKey, string> = {
  researcher: 'Analista de mercado',
  advisor: 'Asesora inmobiliaria',
  negotiator: 'Negociador',
  coordinator: 'Coordinadora',
  scout: 'Rastreadora de barrios',
  verifier: 'Verificador',
  closer: 'Especialista alquiler',
  concierge: 'Atención al cliente',
};

export const VALENCIA_AVATAR_KEYS: ValenciaRoleAvatarKey[] = [
  'researcher',
  'advisor',
  'negotiator',
  'coordinator',
  'scout',
  'verifier',
  'closer',
  'concierge',
];

export const DEFAULT_VALENCIA_TEAM_ROLES: ValenciaTeamRoleRecord[] = [
  {
    id: 'rastreo-diario',
    roleTitle: 'Analista de Rastreo',
    memberName: 'Equipo Valencia',
    specialty: 'Detección temprana de anuncios de particulares',
    avatarKey: 'researcher',
    customPhotoUrl: '',
    order: 1,
    active: true,
    isDefault: true,
  },
  {
    id: 'asesoria-inquilinos',
    roleTitle: 'Asesora House Finder',
    memberName: 'Equipo Valencia',
    specialty: 'Acompañamiento personalizado en búsqueda',
    avatarKey: 'advisor',
    customPhotoUrl: '',
    order: 2,
    active: true,
    isDefault: true,
  },
  {
    id: 'negociacion-directa',
    roleTitle: 'Negociador de Contratos',
    memberName: 'Equipo Valencia',
    specialty: 'Trato directo con propietarios y condiciones',
    avatarKey: 'negotiator',
    customPhotoUrl: '',
    order: 3,
    active: true,
    isDefault: true,
  },
  {
    id: 'coordinacion-visitas',
    roleTitle: 'Coordinadora de Visitas',
    memberName: 'Equipo Valencia',
    specialty: 'Agenda ágil y confirmación de horarios',
    avatarKey: 'coordinator',
    customPhotoUrl: '',
    order: 4,
    active: true,
    isDefault: true,
  },
  {
    id: 'especialista-barrios',
    roleTitle: 'Especialista de Barrios',
    memberName: 'Equipo Valencia',
    specialty: 'Ruzafa, Benimaclet, El Carmen y Cabanyal',
    avatarKey: 'scout',
    customPhotoUrl: '',
    order: 5,
    active: true,
    isDefault: true,
  },
  {
    id: 'verificador-anuncios',
    roleTitle: 'Verificador de Anuncios',
    memberName: 'Equipo Valencia',
    specialty: 'Comprobación de disponibilidad y particular real',
    avatarKey: 'verifier',
    customPhotoUrl: '',
    order: 6,
    active: true,
    isDefault: true,
  },
  {
    id: 'gestion-alquileres',
    roleTitle: 'Especialista en Alquiler',
    memberName: 'Equipo Valencia',
    specialty: 'Pisos completos, estudios y habitaciones',
    avatarKey: 'closer',
    customPhotoUrl: '',
    order: 7,
    active: true,
    isDefault: true,
  },
  {
    id: 'soporte-clientes',
    roleTitle: 'Atención al Cliente',
    memberName: 'Equipo Valencia',
    specialty: 'Soporte cercano antes y después de reservar',
    avatarKey: 'concierge',
    customPhotoUrl: '',
    order: 8,
    active: true,
    isDefault: true,
  },
];

export function slugifyValenciaRoleId(label: string): string {
  const base = label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || `puesto-${Date.now().toString(36)}`;
}

export function isValidAvatarKey(value: string): value is ValenciaRoleAvatarKey {
  return VALENCIA_AVATAR_KEYS.includes(value as ValenciaRoleAvatarKey);
}

export function sanitizeRolePhotoUrl(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 500);
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(trimmed) && trimmed.length <= 260_000) {
    return trimmed;
  }
  return '';
}

export function mergeValenciaTeamCatalog(
  persisted: ValenciaTeamRoleRecord[]
): ValenciaTeamRoleRecord[] {
  const byId = new Map<string, ValenciaTeamRoleRecord>();
  for (const def of DEFAULT_VALENCIA_TEAM_ROLES) {
    byId.set(def.id, { ...def });
  }
  for (const rec of persisted) {
    if (!rec || !rec.id || !rec.roleTitle) continue;
    const isDefault = DEFAULT_VALENCIA_TEAM_ROLES.some((d) => d.id === rec.id);
    byId.set(rec.id, {
      id: rec.id,
      roleTitle: rec.roleTitle.trim().slice(0, 80),
      memberName: String(rec.memberName || '').trim().slice(0, 100),
      specialty: String(rec.specialty || '').trim().slice(0, 180),
      avatarKey: isValidAvatarKey(rec.avatarKey) ? rec.avatarKey : 'researcher',
      customPhotoUrl: sanitizeRolePhotoUrl(rec.customPhotoUrl),
      order: Number.isFinite(rec.order) ? rec.order : 99,
      active: rec.active !== false,
      isDefault,
    });
  }
  return Array.from(byId.values()).sort(
    (a, b) => a.order - b.order || a.roleTitle.localeCompare(b.roleTitle, 'es')
  );
}

export function getActiveValenciaRoles(
  all: ValenciaTeamRoleRecord[]
): ValenciaTeamRoleRecord[] {
  return all.filter((r) => r.active !== false);
}

export function loadValenciaTeamLocal(): ValenciaTeamRoleRecord[] {
  if (typeof window === 'undefined') {
    return mergeValenciaTeamCatalog([]);
  }
  try {
    const raw = window.localStorage.getItem(VALENCIA_TEAM_STORAGE_KEY);
    if (!raw) return mergeValenciaTeamCatalog([]);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? mergeValenciaTeamCatalog(parsed)
      : mergeValenciaTeamCatalog([]);
  } catch {
    return mergeValenciaTeamCatalog([]);
  }
}

export function saveValenciaTeamLocal(list: ValenciaTeamRoleRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VALENCIA_TEAM_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

export async function fetchValenciaTeamFromFirestore(): Promise<ValenciaTeamRoleRecord[] | null> {
  try {
    const snap = await getDocs(collection(db, 'valenciaTeamRoles'));
    const remote: ValenciaTeamRoleRecord[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (!data || typeof data.roleTitle !== 'string') return;
      remote.push({
        id: docSnap.id,
        roleTitle: data.roleTitle,
        memberName: typeof data.memberName === 'string' ? data.memberName : '',
        specialty: typeof data.specialty === 'string' ? data.specialty : '',
        avatarKey:
          typeof data.avatarKey === 'string' && isValidAvatarKey(data.avatarKey)
            ? data.avatarKey
            : 'researcher',
        customPhotoUrl: typeof data.customPhotoUrl === 'string' ? data.customPhotoUrl : '',
        order: typeof data.order === 'number' ? data.order : 99,
        active: data.active !== false,
      });
    });
    const merged = mergeValenciaTeamCatalog(remote);
    saveValenciaTeamLocal(merged);
    return merged;
  } catch {
    return null;
  }
}

export async function upsertValenciaRoleInFirestore(
  record: ValenciaTeamRoleRecord,
  adminUid: string
): Promise<boolean> {
  try {
    const safeId = slugifyValenciaRoleId(record.id || record.roleTitle);
    await setDoc(doc(db, 'valenciaTeamRoles', safeId), {
      id: safeId,
      roleTitle: record.roleTitle.trim().slice(0, 80),
      memberName: record.memberName.trim().slice(0, 100),
      specialty: record.specialty.trim().slice(0, 180),
      avatarKey: isValidAvatarKey(record.avatarKey) ? record.avatarKey : 'researcher',
      customPhotoUrl: sanitizeRolePhotoUrl(record.customPhotoUrl),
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

export async function deleteValenciaRoleInFirestore(
  record: ValenciaTeamRoleRecord,
  adminUid: string
): Promise<boolean> {
  try {
    if (record.isDefault || DEFAULT_VALENCIA_TEAM_ROLES.some((d) => d.id === record.id)) {
      return upsertValenciaRoleInFirestore({ ...record, active: false }, adminUid);
    }
    await deleteDoc(doc(db, 'valenciaTeamRoles', record.id));
    return true;
  } catch {
    return false;
  }
}
