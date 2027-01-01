import { ScheduledVisit, VISIT_STATUS_LABELS, VisitStatus } from '../types';

export interface AvailabilitySlot {
  id: string;
  dayOfWeek: number; // 0 = Lunes, 6 = Domingo
  startTime: string; // HH:MM
  endTime: string; // HH:MM
}

export const AVAILABILITY_WEEKDAYS: { value: number; label: string }[] = [
  { value: 0, label: 'Lunes' },
  { value: 1, label: 'Martes' },
  { value: 2, label: 'Miércoles' },
  { value: 3, label: 'Jueves' },
  { value: 4, label: 'Viernes' },
  { value: 5, label: 'Sábado' },
  { value: 6, label: 'Domingo' },
];

export type DateRangePreset = '7d' | '30d' | '90d' | 'all';

export interface VisitReportStats {
  total: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  pending: number;
}

export interface VisitChartBucket {
  key: string;
  label: string;
  confirmed: number;
  cancelled: number;
  pending: number;
}

export function getAvailabilityStorageKey(email?: string | null): string {
  const normalized = (email || 'guest').trim().toLowerCase() || 'guest';
  return `rastreapisos_availability_v1:${normalized}`;
}

export function getWeekdayLabel(dayOfWeek: number): string {
  return AVAILABILITY_WEEKDAYS.find((d) => d.value === dayOfWeek)?.label ?? 'Lunes';
}

export function isValidTimeRange(startTime: string, endTime: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) return false;
  return startTime < endTime;
}

export function sortAvailabilitySlots(slots: AvailabilitySlot[]): AvailabilitySlot[] {
  return slots
    .slice()
    .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime));
}

export function loadAvailabilitySlots(storageKey: string): AvailabilitySlot[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is AvailabilitySlot =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.dayOfWeek === 'number' &&
        item.dayOfWeek >= 0 &&
        item.dayOfWeek <= 6 &&
        typeof item.startTime === 'string' &&
        typeof item.endTime === 'string' &&
        isValidTimeRange(item.startTime, item.endTime)
    );
    return sortAvailabilitySlots(valid);
  } catch {
    return [];
  }
}

export function saveAvailabilitySlots(storageKey: string, slots: AvailabilitySlot[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(storageKey, JSON.stringify(sortAvailabilitySlots(slots)));
  } catch {
    // Ignore storage quota errors safely.
  }
}

function parseIsoDateKey(dateKey: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

export function filterVisitsForReport(
  visits: ScheduledVisit[],
  preset: DateRangePreset,
  statusFilter: VisitStatus | 'todas' = 'todas',
  now: Date = new Date()
): ScheduledVisit[] {
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const days =
    preset === '7d' ? 7 : preset === '30d' ? 30 : preset === '90d' ? 90 : null;
  const minTime = days === null ? null : todayMidnight - (days - 1) * 86_400_000;
  const maxTime = days === null ? null : todayMidnight + 86_400_000 * 30; // Include upcoming 30d inside calendar reports

  return visits
    .filter((v) => {
      if (statusFilter !== 'todas' && v.status !== statusFilter) return false;
      if (minTime === null || maxTime === null) return true;
      const dt = parseIsoDateKey(v.date);
      if (!dt) return false;
      const ms = dt.getTime();
      return ms >= minTime && ms <= maxTime;
    })
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

export function computeVisitReportStats(visits: ScheduledVisit[]): VisitReportStats {
  const stats: VisitReportStats = {
    total: visits.length,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    pending: 0,
  };
  for (const v of visits) {
    if (v.status === 'confirmada') {
      stats.confirmed += 1;
    } else if (v.status === 'realizada') {
      stats.completed += 1;
      stats.confirmed += 1;
    } else if (v.status === 'cancelada') {
      stats.cancelled += 1;
    } else {
      stats.pending += 1;
    }
  }
  return stats;
}

export function buildVisitChartBuckets(visits: ScheduledVisit[]): VisitChartBucket[] {
  const map = new Map<string, VisitChartBucket>();
  for (const v of visits) {
    const existing = map.get(v.date) ?? {
      key: v.date,
      label: formatShortDateEs(v.date),
      confirmed: 0,
      cancelled: 0,
      pending: 0,
    };
    if (v.status === 'confirmada' || v.status === 'realizada') existing.confirmed += 1;
    else if (v.status === 'cancelada') existing.cancelled += 1;
    else existing.pending += 1;
    map.set(v.date, existing);
  }
  return Array.from(map.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-10);
}

function formatShortDateEs(dateKey: string): string {
  const dt = parseIsoDateKey(dateKey);
  if (!dt) return dateKey;
  return dt.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
}

export function getDateRangeLabel(preset: DateRangePreset, now: Date = new Date()): string {
  if (preset === 'all') return 'Todas las fechas';
  const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const fmt = (d: Date) => d.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
  return `${fmt(start)} - ${fmt(now)}`;
}

function escapeCsvCell(value: string): string {
  const raw = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildVisitsReportCsv(visits: ScheduledVisit[]): string {
  const headers = ['Fecha', 'Hora', 'Duración (min)', 'Título', 'Dirección', 'Ciudad', 'Estado', 'Notas'];
  const rows = visits.map((v) =>
    [
      v.date,
      v.time,
      String(v.durationMinutes),
      v.title,
      v.address || '',
      v.city || '',
      VISIT_STATUS_LABELS[v.status] || v.status,
      v.notes || '',
    ]
      .map(escapeCsvCell)
      .join(';')
  );
  return `\uFEFF${headers.map(escapeCsvCell).join(';')}\r\n${rows.join('\r\n')}`;
}
