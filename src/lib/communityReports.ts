export type CommunityReportReason =
  | 'no_answer'
  | 'already_rented'
  | 'unavailable'
  | 'rejected';

export type CommunityReportStatusFlag = 'ok' | 'warning' | 'under_review';

export interface CommunityReportEntry {
  id: string;
  listingId: string;
  userHash: string;
  reason: CommunityReportReason;
  weightMultiplier: number; // 0.5 for new/trial/guest, 1.0 for paid/established
  createdAt: string; // ISO
  archivedAt?: string; // ISO when verifier re-verifies or confirms
  confirmedByVerifier?: boolean;
}

export interface CommunityReportReasonMeta {
  id: CommunityReportReason;
  label: string;
  shortLabel: string;
  baseWeight: number;
  windowHours: number;
  description: string;
  highRisk: boolean;
}

export const COMMUNITY_REPORT_REASONS: ReadonlyArray<CommunityReportReasonMeta> = [
  {
    id: 'no_answer',
    label: 'No contesta',
    shortLabel: 'No contesta',
    baseWeight: 0.5,
    windowHours: 24,
    description: 'El teléfono o WhatsApp no ha respondido tras intentarlo.',
    highRisk: false,
  },
  {
    id: 'already_rented',
    label: 'Ya alquilado',
    shortLabel: 'Ya alquilado',
    baseWeight: 1.5,
    windowHours: 24,
    description: 'El propietario indicó que el inmueble ya está alquilado.',
    highRisk: true,
  },
  {
    id: 'unavailable',
    label: 'No disponible',
    shortLabel: 'No disponible',
    baseWeight: 1.5,
    windowHours: 24,
    description: 'El anuncio sigue publicado pero ya no admite visitas.',
    highRisk: true,
  },
  {
    id: 'rejected',
    label: 'Me descarta / rechaza',
    shortLabel: 'Me descarta',
    baseWeight: 0.25,
    windowHours: 48,
    description: 'No encaja el perfil solicitado (ingresos, mascotas, estancia).',
    highRisk: false,
  },
];

export const COMMUNITY_REPORT_META_BY_ID: Record<
  CommunityReportReason,
  CommunityReportReasonMeta
> = {
  no_answer: COMMUNITY_REPORT_REASONS[0],
  already_rented: COMMUNITY_REPORT_REASONS[1],
  unavailable: COMMUNITY_REPORT_REASONS[2],
  rejected: COMMUNITY_REPORT_REASONS[3],
};

export const WARNING_SCORE_THRESHOLD = 2.0;
export const UNDER_REVIEW_SCORE_THRESHOLD = 3.5;
export const HIGH_RISK_UNIQUE_USER_PAUSE_THRESHOLD = 2;
export const SUMMARY_DISPLAY_WINDOW_HOURS = 48;
export const DUPLICATE_COOLDOWN_HOURS = 24;
export const REWARD_BONUS_HOURS = 12;

export interface CommunityReportSummary {
  listingId: string;
  counts: Record<CommunityReportReason, number>;
  totalActive48h: number;
  score: number;
  uniqueReporters: number;
  distinctHighRiskUsers24h: number;
  lastReportAt: string | null;
  statusFlag: CommunityReportStatusFlag;
  userReportedReasonsToday: CommunityReportReason[];
}

export interface CommunityRewardNotice {
  id: string;
  listingId: string;
  listingRef: string;
  userHash: string;
  reason: 'already_rented' | 'unavailable';
  bonusHours: number;
  createdAt: string;
  seen: boolean;
}

export interface DailyChecklistState {
  dateKey: string; // YYYY-MM-DD
  liveStatus: boolean;
  directParticular: boolean;
  coherentData: boolean;
  bouncesCleaned: boolean;
  traceabilityLogged: boolean;
  updatedAt: string | null;
}

export interface DailyChecklistItemDef {
  key: keyof Pick<
    DailyChecklistState,
    | 'liveStatus'
    | 'directParticular'
    | 'coherentData'
    | 'bouncesCleaned'
    | 'traceabilityLogged'
  >;
  label: string;
  detail: string;
}

export const DAILY_CHECKLIST_ITEMS: ReadonlyArray<DailyChecklistItemDef> = [
  {
    key: 'liveStatus',
    label: 'Estado vivo',
    detail: 'Confirmar en el día que el inmueble sigue libre y admite visitas (hoy o 24–48 h).',
  },
  {
    key: 'directParticular',
    label: 'Origen particular',
    detail: 'Comprobar que el contacto es propietario o gestor directo sin comisión de agencia.',
  },
  {
    key: 'coherentData',
    label: 'Datos mínimos coherentes',
    detail: 'Zona real, precio, tipología y condiciones básicas (fianza, estancia, mascotas).',
  },
  {
    key: 'bouncesCleaned',
    label: 'Limpieza de rebotes',
    detail: 'Retirar o marcar en revisión cualquier número reportado por 2+ usuarios distintos.',
  },
  {
    key: 'traceabilityLogged',
    label: 'Trazabilidad DD/MM HH:MM',
    detail: 'Registrar fecha y hora exacta de verificación para que el usuario vea la frescura.',
  },
];

const REPORTS_STORAGE_KEY = 'rastreapisos_community_reports_v1';
const REWARDS_STORAGE_KEY = 'rastreapisos_community_rewards_v1';
const CHECKLIST_STORAGE_KEY = 'rastreapisos_daily_checklist_v1';
const ANON_KEY_STORAGE = 'rastreapisos_anon_reporter_key_v1';

/**
 * Deterministic non-reversible hash for anonymous reporter deduplication.
 * Never stores names, emails, or phone numbers in report entries.
 */
export function hashAnonymousUserId(raw: string): string {
  const input = (raw || 'guest').trim().toLowerCase();
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `u_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export function getOrCreateAnonVisitorKey(): string {
  if (typeof window === 'undefined') return 'server-anon';
  try {
    const existing = window.localStorage.getItem(ANON_KEY_STORAGE);
    if (existing) return existing;
    const generated = `anon-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
    window.localStorage.setItem(ANON_KEY_STORAGE, generated);
    return generated;
  } catch {
    return 'browser-anon';
  }
}

export function resolveReporterWeightMultiplier(input: {
  isPaidOrTrusted: boolean;
  accountCreatedAtIso?: string | null;
  nowMs?: number;
}): number {
  if (input.isPaidOrTrusted) return 1.0;
  if (input.accountCreatedAtIso) {
    const createdMs = new Date(input.accountCreatedAtIso).getTime();
    const nowMs = input.nowMs ?? Date.now();
    if (Number.isFinite(createdMs) && nowMs - createdMs >= 7 * 24 * 60 * 60 * 1000) {
      return 1.0;
    }
  }
  return 0.5;
}

export function canUserSubmitReport(
  listingId: string,
  userHash: string,
  reason: CommunityReportReason,
  reports: ReadonlyArray<CommunityReportEntry>,
  nowMs: number = Date.now()
): boolean {
  const cooldownMs = DUPLICATE_COOLDOWN_HOURS * 60 * 60 * 1000;
  return !reports.some((entry) => {
    if (entry.archivedAt) return false;
    if (entry.listingId !== listingId) return false;
    if (entry.userHash !== userHash) return false;
    if (entry.reason !== reason) return false;
    const createdMs = new Date(entry.createdAt).getTime();
    return Number.isFinite(createdMs) && nowMs - createdMs < cooldownMs;
  });
}

export function getListingReportSummary(
  listingId: string,
  reports: ReadonlyArray<CommunityReportEntry>,
  currentUserHash?: string | null,
  nowMs: number = Date.now()
): CommunityReportSummary {
  const counts: Record<CommunityReportReason, number> = {
    no_answer: 0,
    already_rented: 0,
    unavailable: 0,
    rejected: 0,
  };

  const displayWindowMs = SUMMARY_DISPLAY_WINDOW_HOURS * 60 * 60 * 1000;
  const cooldownMs = DUPLICATE_COOLDOWN_HOURS * 60 * 60 * 1000;
  const activeForListing = reports.filter((entry) => {
    if (entry.archivedAt || entry.listingId !== listingId) return false;
    const createdMs = new Date(entry.createdAt).getTime();
    if (!Number.isFinite(createdMs)) return false;
    return nowMs - createdMs <= displayWindowMs && createdMs <= nowMs + 60_000;
  });

  // Deduplicate per user + listing within 24h for anti-abuse scoring:
  // keep the highest-weight entry per (userHash) inside each reason window.
  const latestPerUser = new Map<string, CommunityReportEntry>();
  const highRiskUsers24h = new Set<string>();
  const uniqueReportersSet = new Set<string>();
  const userReportedTodaySet = new Set<CommunityReportReason>();
  let lastReportAtMs = -1;
  let lastReportAt: string | null = null;

  for (const entry of activeForListing) {
    counts[entry.reason] += 1;
    uniqueReportersSet.add(entry.userHash);

    const createdMs = new Date(entry.createdAt).getTime();
    if (createdMs > lastReportAtMs) {
      lastReportAtMs = createdMs;
      lastReportAt = entry.createdAt;
    }

    if (
      currentUserHash &&
      entry.userHash === currentUserHash &&
      nowMs - createdMs < cooldownMs
    ) {
      userReportedTodaySet.add(entry.reason);
    }

    const meta = COMMUNITY_REPORT_META_BY_ID[entry.reason];
    const reasonWindowMs = meta.windowHours * 60 * 60 * 1000;
    if (nowMs - createdMs <= reasonWindowMs) {
      if (meta.highRisk && nowMs - createdMs <= cooldownMs) {
        highRiskUsers24h.add(entry.userHash);
      }
      const prev = latestPerUser.get(entry.userHash);
      const entryScore = meta.baseWeight * entry.weightMultiplier;
      const prevScore = prev
        ? COMMUNITY_REPORT_META_BY_ID[prev.reason].baseWeight *
          prev.weightMultiplier
        : -1;
      if (!prev || entryScore > prevScore) {
        latestPerUser.set(entry.userHash, entry);
      }
    }
  }

  let totalScore = 0;
  for (const entry of latestPerUser.values()) {
    const meta = COMMUNITY_REPORT_META_BY_ID[entry.reason];
    totalScore += meta.baseWeight * entry.weightMultiplier;
  }
  const score = Math.round(totalScore * 100) / 100;
  const uniqueReporters = uniqueReportersSet.size;
  const distinctHighRiskUsers24h = highRiskUsers24h.size;

  let statusFlag: CommunityReportStatusFlag = 'ok';
  if (
    distinctHighRiskUsers24h >= HIGH_RISK_UNIQUE_USER_PAUSE_THRESHOLD ||
    (uniqueReporters >= 2 && score >= UNDER_REVIEW_SCORE_THRESHOLD)
  ) {
    statusFlag = 'under_review';
  } else if (score >= WARNING_SCORE_THRESHOLD) {
    statusFlag = 'warning';
  }

  const totalActive48h =
    counts.no_answer +
    counts.already_rented +
    counts.unavailable +
    counts.rejected;

  return {
    listingId,
    counts,
    totalActive48h,
    score,
    uniqueReporters,
    distinctHighRiskUsers24h,
    lastReportAt,
    statusFlag,
    userReportedReasonsToday: Array.from(userReportedTodaySet),
  };
}

export function submitCommunityReport(params: {
  reports: ReadonlyArray<CommunityReportEntry>;
  listingId: string;
  userHash: string;
  reason: CommunityReportReason;
  weightMultiplier: number;
  nowMs?: number;
}): {
  ok: boolean;
  duplicate?: boolean;
  reports: CommunityReportEntry[];
  summary: CommunityReportSummary;
} {
  const nowMs = params.nowMs ?? Date.now();
  if (
    !canUserSubmitReport(
      params.listingId,
      params.userHash,
      params.reason,
      params.reports,
      nowMs
    )
  ) {
    return {
      ok: false,
      duplicate: true,
      reports: [...params.reports],
      summary: getListingReportSummary(
        params.listingId,
        params.reports,
        params.userHash,
        nowMs
      ),
    };
  }

  const entry: CommunityReportEntry = {
    id: `rep-${params.listingId}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    listingId: params.listingId,
    userHash: params.userHash,
    reason: params.reason,
    weightMultiplier: params.weightMultiplier,
    createdAt: new Date(nowMs).toISOString(),
  };

  const nextReports = [entry, ...params.reports].slice(0, 5000);
  return {
    ok: true,
    reports: nextReports,
    summary: getListingReportSummary(
      params.listingId,
      nextReports,
      params.userHash,
      nowMs
    ),
  };
}

export function resetListingReports(params: {
  reports: ReadonlyArray<CommunityReportEntry>;
  listingId: string;
  listingRef: string;
  confirmedReason?: 'already_rented' | 'unavailable';
  nowIso?: string;
}): {
  reports: CommunityReportEntry[];
  archivedCount: number;
  newRewards: CommunityRewardNotice[];
} {
  const nowIso = params.nowIso ?? new Date().toISOString();
  let archivedCount = 0;
  const rewardedUsers = new Set<string>();
  const newRewards: CommunityRewardNotice[] = [];

  const nextReports = params.reports.map((entry) => {
    if (entry.listingId !== params.listingId || entry.archivedAt) {
      return entry;
    }
    archivedCount += 1;
    const isConfirmedMatch =
      params.confirmedReason && entry.reason === params.confirmedReason;
    if (isConfirmedMatch && !rewardedUsers.has(entry.userHash)) {
      rewardedUsers.add(entry.userHash);
      newRewards.push({
        id: `rew-${params.listingId}-${entry.userHash.slice(0, 8)}-${Date.now().toString(36)}`,
        listingId: params.listingId,
        listingRef: params.listingRef,
        userHash: entry.userHash,
        reason: params.confirmedReason!,
        bonusHours: REWARD_BONUS_HOURS,
        createdAt: nowIso,
        seen: false,
      });
    }
    return {
      ...entry,
      archivedAt: nowIso,
      confirmedByVerifier: Boolean(isConfirmedMatch),
    };
  });

  return { reports: nextReports, archivedCount, newRewards };
}

export function formatRelativeReportTimeEs(
  iso: string | null | undefined,
  nowMs: number = Date.now()
): string {
  if (!iso) return 'Sin reportes recientes';
  const targetMs = new Date(iso).getTime();
  if (!Number.isFinite(targetMs)) return 'Sin reportes recientes';
  const diffMin = Math.max(0, Math.floor((nowMs - targetMs) / 60_000));
  if (diffMin < 1) return 'hace unos segundos';
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return diffDays === 1 ? 'hace 1 día' : `hace ${diffDays} días`;
}

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTraceabilityEs(iso?: string | null): string {
  if (!iso) return 'Sin registrar hoy';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return 'Sin registrar hoy';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} ${hh}:${min}`;
}

export function createEmptyDailyChecklist(
  dateKey: string = getTodayDateKey()
): DailyChecklistState {
  return {
    dateKey,
    liveStatus: false,
    directParticular: false,
    coherentData: false,
    bouncesCleaned: false,
    traceabilityLogged: false,
    updatedAt: null,
  };
}

export function loadCommunityReports(): CommunityReportEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCommunityReports(reports: ReadonlyArray<CommunityReportEntry>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      REPORTS_STORAGE_KEY,
      JSON.stringify(reports.slice(0, 5000))
    );
  } catch {
    // ignore storage errors
  }
}

export function loadRewardNotices(): CommunityRewardNotice[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(REWARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRewardNotices(notices: ReadonlyArray<CommunityRewardNotice>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      REWARDS_STORAGE_KEY,
      JSON.stringify(notices.slice(0, 200))
    );
  } catch {
    // ignore storage errors
  }
}

export function loadDailyChecklist(): DailyChecklistState {
  const today = getTodayDateKey();
  if (typeof window === 'undefined') return createEmptyDailyChecklist(today);
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return createEmptyDailyChecklist(today);
    const parsed = JSON.parse(raw) as Partial<DailyChecklistState>;
    if (parsed.dateKey !== today) return createEmptyDailyChecklist(today);
    return {
      dateKey: today,
      liveStatus: Boolean(parsed.liveStatus),
      directParticular: Boolean(parsed.directParticular),
      coherentData: Boolean(parsed.coherentData),
      bouncesCleaned: Boolean(parsed.bouncesCleaned),
      traceabilityLogged: Boolean(parsed.traceabilityLogged),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return createEmptyDailyChecklist(today);
  }
}

export function saveDailyChecklist(state: DailyChecklistState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}
