import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Filter,
  MapPin,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ScheduledVisit,
  VISIT_STATUS_LABELS,
  VisitStatus,
} from '../types';
import {
  buildGoogleCalendarUrl,
  deleteVisitReminder,
  downloadVisitIcs,
  findConflictingVisits,
  formatVisitDateEs,
  formatVisitReminderLabel,
  getVisitReminder,
} from '../lib/visits';
import {
  AVAILABILITY_WEEKDAYS,
  AvailabilitySlot,
  DateRangePreset,
  buildVisitChartBuckets,
  buildVisitsReportCsv,
  computeVisitReportStats,
  filterVisitsForReport,
  getAvailabilityStorageKey,
  getDateRangeLabel,
  getWeekdayLabel,
  isValidTimeRange,
  loadAvailabilitySlots,
  saveAvailabilitySlots,
  sortAvailabilitySlots,
} from '../lib/calendarSchedule';
import { SectionHelpButton } from './SectionHelpButton';

interface VisitsCalendarViewProps {
  visits: ScheduledVisit[];
  isAgendaMode?: boolean;
  currentUserEmail?: string | null;
  onBackToSearch: () => void;
  onNewManualVisit: () => void;
  onEditVisit: (visit: ScheduledVisit) => void;
  onDeleteVisit: (visitId: string) => void;
  onUpdateVisitStatus: (visitId: string, status: VisitStatus) => void;
  onOpenHelp?: () => void;
}

const WEEKDAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const STATUS_BADGE_CLASS: Record<VisitStatus, string> = {
  pendiente: 'bg-[#fef3c7] text-[#92400e]',
  confirmada: 'bg-[#ecfdf5] text-[#065f46]',
  realizada: 'bg-[#eff6ff] text-[#1d4ed8]',
  cancelada: 'bg-slate-100 text-slate-500 line-through',
};

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(
    2,
    '0'
  )}`;
}

export function VisitsCalendarView({
  visits,
  isAgendaMode = false,
  currentUserEmail = null,
  onBackToSearch,
  onNewManualVisit,
  onEditVisit,
  onDeleteVisit,
  onUpdateVisitStatus,
  onOpenHelp,
}: VisitsCalendarViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const availabilitySectionRef = useRef<HTMLElement | null>(null);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Availability autoagenda state persisted per user email in localStorage
  const availabilityKey = useMemo(
    () => getAvailabilityStorageKey(currentUserEmail),
    [currentUserEmail]
  );
  const [slots, setSlots] = useState<AvailabilitySlot[]>(() =>
    loadAvailabilitySlots(availabilityKey)
  );
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [slotDay, setSlotDay] = useState<number>(0);
  const [slotStart, setSlotStart] = useState<string>('09:30');
  const [slotEnd, setSlotEnd] = useState<string>('13:30');
  const [slotError, setSlotError] = useState<string>('');

  // Reports state
  const [dateRangePreset, setDateRangePreset] = useState<DateRangePreset>('30d');
  const [statusFilter, setStatusFilter] = useState<VisitStatus | 'todas'>('todas');
  const [showStatusFilter, setShowStatusFilter] = useState(false);

  useEffect(() => {
    setSlots(loadAvailabilitySlots(availabilityKey));
  }, [availabilityKey]);

  const persistSlots = (next: AvailabilitySlot[]) => {
    const sorted = sortAvailabilitySlots(next);
    setSlots(sorted);
    saveAvailabilitySlots(availabilityKey, sorted);
  };

  const openNewSlotForm = () => {
    setEditingSlotId(null);
    setSlotDay(0);
    setSlotStart('09:30');
    setSlotEnd('13:30');
    setSlotError('');
    setShowSlotForm(true);
    availabilitySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleEditSlot = (slot: AvailabilitySlot) => {
    setEditingSlotId(slot.id);
    setSlotDay(slot.dayOfWeek);
    setSlotStart(slot.startTime);
    setSlotEnd(slot.endTime);
    setSlotError('');
    setShowSlotForm(true);
  };

  const handleSaveSlot = () => {
    if (!isValidTimeRange(slotStart, slotEnd)) {
      setSlotError('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }
    const nextSlot: AvailabilitySlot = {
      id: editingSlotId || `slot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dayOfWeek: slotDay,
      startTime: slotStart,
      endTime: slotEnd,
    };
    const next = editingSlotId
      ? slots.map((s) => (s.id === editingSlotId ? nextSlot : s))
      : [...slots, nextSlot];
    persistSlots(next);
    setShowSlotForm(false);
    setEditingSlotId(null);
    setSlotError('');
  };

  const handleDeleteSlot = (id: string) => {
    persistSlots(slots.filter((s) => s.id !== id));
    if (editingSlotId === id) {
      setEditingSlotId(null);
      setShowSlotForm(false);
    }
  };

  const visitsByDate = useMemo(() => {
    const map = new Map<string, ScheduledVisit[]>();
    for (const v of visits) {
      const list = map.get(v.date) || [];
      list.push(v);
      map.set(v.date, list);
    }
    for (const [k, list] of map.entries()) {
      map.set(
        k,
        list.sort((a, b) => a.time.localeCompare(b.time))
      );
    }
    return map;
  }, [visits]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: { day: number | null; dateKey: string | null }[] = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push({ day: null, dateKey: null });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ day: d, dateKey: toDateKey(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const displayedVisits = useMemo(() => {
    const base = selectedDay ? visitsByDate.get(selectedDay) || [] : visits;
    return base
      .slice()
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [selectedDay, visitsByDate, visits]);

  // Real reports computed strictly from user's visits
  const reportVisits = useMemo(
    () => filterVisitsForReport(visits, dateRangePreset, statusFilter, today),
    [visits, dateRangePreset, statusFilter, today]
  );
  const reportStats = useMemo(
    () => computeVisitReportStats(reportVisits),
    [reportVisits]
  );
  const chartBuckets = useMemo(
    () => buildVisitChartBuckets(reportVisits),
    [reportVisits]
  );
  const maxBucketTotal = useMemo(
    () =>
      Math.max(
        1,
        ...chartBuckets.map((b) => b.confirmed + b.cancelled + b.pending)
      ),
    [chartBuckets]
  );

  const handleDownloadCsv = () => {
    const csv = buildVisitsReportCsv(reportVisits);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rastreapisos-calendario-${todayKey}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10" data-testid="calendario-view">
      {/* Top Title Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0f5c4d] sm:text-3xl">
            Calendario de citas · Gestión de Citas y Visitas
          </h1>
          <p className="mt-1 text-xs text-[#5c6f84] sm:text-sm">
            {isAgendaMode
              ? 'Organiza tus eventos, citas, visitas, horarios disponibles y reportes desde un solo lugar.'
              : 'Gestiona tu disponibilidad, citas confirmadas, recordatorios y reportes de solicitudes en RastreaPisos.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isAgendaMode && (
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3 text-xs font-bold text-[#0f2342] hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver al listado</span>
            </button>
          )}
          {onOpenHelp && (
            <SectionHelpButton
              tourId="agenda"
              onClick={onOpenHelp}
              label="Ver recorrido de Calendario de citas"
            />
          )}
          <button
            type="button"
            data-testid="visits-new-reminder-btn"
            onClick={onNewManualVisit}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#ff4d36] bg-white px-3 text-xs font-bold text-[#ff4d36] hover:bg-[#fff3f1]"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Crear recordatorio</span>
          </button>
          <button
            type="button"
            data-tour="visits-new-btn"
            onClick={onNewManualVisit}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#06143d] px-3.5 text-xs font-extrabold text-white hover:bg-[#102766]"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>{isAgendaMode ? 'Nuevo evento' : 'Nueva cita'}</span>
          </button>
        </div>
      </header>

      {/* Características de la Autoagenda + Estados de las Citas */}
      <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
        <h2 className="font-display text-base font-extrabold text-[#06143d] sm:text-lg">
          Características de la Autoagenda
        </h2>
        <p className="mt-0.5 text-xs text-[#64748b]">
          Descubre todas las funcionalidades que ofrece nuestra herramienta de gestión de citas.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              num: '01',
              title: 'Disponibilidad Autoagenda',
              desc: 'Añade tu disponibilidad horaria abajo para organizar qué franjas ofreces a los interesados y evitar solapamientos al agendar visitas.',
            },
            {
              num: '02',
              title: 'Confirmación y Recordatorios',
              desc: 'Prepara avisos rápidos desde tus chats de WhatsApp o Telegram y exporta cada cita a Google Calendar o archivo .ics con un clic.',
            },
            {
              num: '03',
              title: 'Reprograma o Cancela tu Cita',
              desc: 'Actualiza el estado, edita la fecha u hora o cancela cualquier visita directamente desde el calendario interactivo.',
            },
          ].map((card) => (
            <article
              key={card.num}
              className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-2xs"
            >
              <div className="flex items-start pt-3">
                <span className="inline-flex h-11 min-w-[68px] items-center justify-start rounded-r-full bg-[#0b7a4b] px-4 font-display text-lg font-extrabold text-white">
                  {card.num}
                </span>
              </div>
              <div className="p-4 pt-3">
                <h3 className="font-display text-sm font-extrabold text-[#06143d]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5c6f84]">
                  {card.desc}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Estados de las Citas + Interactive Guide Preview Card */}
        <div className="mt-7">
          <h3 className="font-display text-base font-extrabold text-[#06143d]">
            Estados de las Citas
          </h3>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Identifica rápidamente la situación de cada cita o visita desde el calendario y los reportes.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center gap-3.5 rounded-xl border border-[#e2e8f0] bg-[#fcfdfe] px-4 py-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ecfdf5]">
                  <span className="h-4 w-4 rounded-full bg-[#10b981]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-[#06143d]">Cita confirmada</p>
                  <p className="text-[11px] text-[#64748b]">
                    Asistencia confirmada · También incluye visitas ya realizadas en los reportes
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-[#e2e8f0] bg-[#fcfdfe] px-4 py-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fef9c3]">
                  <span className="h-4 w-4 rounded-full bg-[#eab308]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-[#06143d]">
                    Pendiente / Esperando confirmación
                  </p>
                  <p className="text-[11px] text-[#64748b]">
                    Propuesta enviada o pendiente de confirmación por ambas partes
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-[#e2e8f0] bg-[#fcfdfe] px-4 py-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fee2e2]">
                  <span className="h-4 w-4 rounded-full bg-[#ef4444]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-[#06143d]">Cita cancelada</p>
                  <p className="text-[11px] text-[#64748b]">
                    Cancelada por el cliente, propietario o agencia
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-[#06143d] via-[#0b3c49] to-[#0b7a4b] p-5 text-white shadow-sm">
                <div>
                  <span className="inline-block rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-200">
                    Guía rápida · RastreaPisos
                  </span>
                  <h4 className="mt-3 font-display text-lg font-extrabold leading-snug">
                    Calendario de visitas y citas
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                    Recorre paso a paso cómo agendar, detectar solapamientos, exportar a Google Calendar y configurar tu disponibilidad.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {onOpenHelp && (
                    <button
                      type="button"
                      onClick={onOpenHelp}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-extrabold text-[#06143d] hover:bg-emerald-50"
                    >
                      <Play className="h-3.5 w-3.5 fill-current text-[#0b7a4b]" aria-hidden="true" />
                      <span>Ver recorrido</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openNewSlotForm}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Configurar horarios</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tu Calendario de Citas */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#06143d]">
            Tu Calendario de Citas
          </h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Visualiza todas tus citas programadas en un calendario interactivo. Haz clic en cualquier día o cita para ver los detalles completos.
          </p>
        </div>

        {slots.length === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#cbd5e1] bg-slate-50/70 px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5 text-[#334155]">
              <Clock className="h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
              <span>
                <strong className="text-[#06143d]">No hay horarios disponibles.</strong>{' '}
                Todavía no has configurado franjas de disponibilidad para tu calendario.
              </span>
            </div>
            <button
              type="button"
              onClick={openNewSlotForm}
              className="rounded-lg border border-[#0b7a4b] bg-white px-3 py-1.5 text-xs font-bold text-[#0b7a4b] hover:bg-[#ecfdf5]"
            >
              Configurar horarios
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Monthly calendar grid */}
          <div
            data-tour="visits-calendar-grid"
            className="rounded-2xl border border-[#dce3ec] bg-white p-4 shadow-xs lg:col-span-7"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold text-[#06143d]">
                {MONTHS_ES[viewMonth]} {viewYear}
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Mes anterior"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dce3ec] text-[#0f2342] hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewYear(today.getFullYear());
                    setViewMonth(today.getMonth());
                    setSelectedDay('');
                  }}
                  className="h-8 rounded-lg border border-[#dce3ec] px-2.5 text-xs font-bold text-[#0f2342] hover:bg-slate-50"
                >
                  Hoy
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Mes siguiente"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dce3ec] text-[#0f2342] hover:bg-slate-50"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#64748b]">
              {WEEKDAYS_ES.map((d) => (
                <div key={d} className="py-1.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.dateKey) {
                  return (
                    <div key={`empty-${idx}`} className="h-14 rounded-lg bg-slate-50/40" />
                  );
                }
                const dayVisits = visitsByDate.get(cell.dateKey) || [];
                const activeCount = dayVisits.filter((v) => v.status !== 'cancelada').length;
                const isToday = cell.dateKey === todayKey;
                const isSelected = cell.dateKey === selectedDay;
                const hasOverlap = dayVisits.some(
                  (v) =>
                    v.status !== 'cancelada' &&
                    findConflictingVisits(dayVisits, v).length > 0
                );

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() =>
                      setSelectedDay((prev) => (prev === cell.dateKey ? '' : cell.dateKey!))
                    }
                    className={`flex h-14 flex-col items-center justify-between rounded-lg border p-1.5 text-xs transition-colors ${
                      isSelected
                        ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]'
                        : isToday
                        ? 'border-[#06143d] bg-white font-extrabold text-[#06143d]'
                        : 'border-[#eef2f6] bg-white text-[#0f2342] hover:bg-slate-50'
                    }`}
                  >
                    <span className="tabular-nums">{cell.day}</span>
                    {activeCount > 0 && (
                      <span
                        className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-extrabold text-white tabular-nums ${
                          hasOverlap ? 'bg-[#d97706]' : 'bg-[#0b7a4b]'
                        }`}
                      >
                        {activeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visit list */}
          <div className="rounded-2xl border border-[#dce3ec] bg-white p-4 shadow-xs lg:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold text-[#06143d]">
                {selectedDay
                  ? `Citas del ${formatVisitDateEs(selectedDay)}`
                  : `Todas las citas (${visits.length})`}
              </h3>
              {selectedDay && (
                <button
                  type="button"
                  onClick={() => setSelectedDay('')}
                  className="text-xs font-bold text-[#2563eb] hover:underline"
                >
                  Ver todas
                </button>
              )}
            </div>

            {displayedVisits.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#cbd5e1] p-6 text-center text-xs text-[#64748b]">
                {selectedDay
                  ? 'No tienes citas ni visitas programadas este día.'
                  : isAgendaMode
                  ? 'Todavía no has agendado ninguna cita, evento ni visita. Pulsa «Nuevo evento» arriba.'
                  : 'Todavía no has agendado ninguna cita. Pulsa «Agendar visita» en cualquier anuncio o «Nueva cita» arriba.'}
              </p>
            ) : (
              <div className="max-h-[430px] space-y-3 overflow-y-auto pr-1">
                {displayedVisits.map((visit) => {
                  const conflicts = findConflictingVisits(visits, visit);
                  return (
                    <article
                      key={visit.id}
                      className={`rounded-xl border p-3.5 text-xs ${
                        conflicts.length > 0 && visit.status !== 'cancelada'
                          ? 'border-[#fcd34d] bg-[#fffbeb]'
                          : 'border-[#dce3ec] bg-[#f8fafc]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-extrabold text-[#06143d]">{visit.title}</p>
                          <p className="mt-0.5 font-semibold text-[#2563eb] tabular-nums">
                            {formatVisitDateEs(visit.date)} · {visit.time} ({visit.durationMinutes} min)
                          </p>
                          {(() => {
                            const remLabel = formatVisitReminderLabel(getVisitReminder(visit.id));
                            return remLabel ? (
                              <p className="mt-1 inline-flex items-center gap-1 rounded bg-[#fff3f1] px-1.5 py-0.5 text-[10px] font-bold text-[#c2410c]">
                                <Bell className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>{remLabel}</span>
                              </p>
                            ) : null;
                          })()}
                        </div>
                        <select
                          value={visit.status}
                          onChange={(e) =>
                            onUpdateVisitStatus(visit.id, e.target.value as VisitStatus)
                          }
                          aria-label={`Estado de ${visit.title}`}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE_CLASS[visit.status]}`}
                        >
                          {(Object.keys(VISIT_STATUS_LABELS) as VisitStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {VISIT_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                      </div>

                      {(visit.address || visit.city) && (
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#5c6f84]">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {[visit.address, visit.city].filter(Boolean).join(', ')}
                          </span>
                        </p>
                      )}

                      {visit.notes && (
                        <p className="mt-1 text-[11px] text-[#475569]">{visit.notes}</p>
                      )}

                      {conflicts.length > 0 && visit.status !== 'cancelada' && (
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-[#b45309]">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            Coincide con {conflicts.map((c) => c.title).join(', ')}
                          </span>
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#e2e8f0] pt-2.5">
                        <a
                          href={buildGoogleCalendarUrl(visit)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-7 items-center gap-1 rounded-md bg-[#2563eb] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#1d4ed8]"
                        >
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          <span>Google Calendar</span>
                          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadVisitIcs(visit)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-[#cfd6df] bg-white px-2 text-[11px] font-bold text-[#0f2342] hover:bg-slate-50"
                        >
                          <Download className="h-3 w-3" aria-hidden="true" />
                          <span>.ics</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditVisit(visit)}
                          aria-label={isAgendaMode ? 'Editar evento' : 'Editar cita'}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-[#cfd6df] bg-white px-2 text-[11px] font-bold text-[#0f2342] hover:bg-slate-50"
                        >
                          <Edit3 className="h-3 w-3" aria-hidden="true" />
                          <span>Editar</span>
                        </button>
                        {pendingDeleteId === visit.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              deleteVisitReminder(visit.id);
                              onDeleteVisit(visit.id);
                              setPendingDeleteId(null);
                            }}
                            className="h-7 rounded-md bg-[#dc2626] px-2 text-[11px] font-bold text-white"
                          >
                            Sí
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(visit.id)}
                            aria-label={isAgendaMode ? 'Eliminar evento' : 'Eliminar cita'}
                            className="ml-auto flex h-7 w-7 items-center justify-center rounded-md border border-[#fecaca] bg-white text-[#b91c1c] hover:bg-[#fef2f2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Configura tu Disponibilidad */}
      <section
        ref={availabilitySectionRef}
        className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#06143d] sm:text-lg">
              Configura tu Disponibilidad
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">
              Define tus horarios disponibles para que los interesados sepan cuándo agendar visitas a tus propiedades.
            </p>
          </div>
          <button
            type="button"
            data-testid="calendario-config-hours-btn"
            onClick={() => {
              if (showSlotForm && !editingSlotId) {
                setShowSlotForm(false);
              } else {
                openNewSlotForm();
              }
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0b7a4b] bg-white px-3.5 text-xs font-extrabold text-[#0b7a4b] hover:bg-[#ecfdf5]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Configurar horarios</span>
          </button>
        </div>

        {showSlotForm && (
          <div className="mt-4 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-extrabold text-[#065f46]">
                {editingSlotId ? 'Editar franja horaria' : 'Añadir nueva franja horaria'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowSlotForm(false);
                  setEditingSlotId(null);
                  setSlotError('');
                }}
                aria-label="Cerrar formulario de horarios"
                className="rounded p-1 text-[#065f46] hover:bg-white/70"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <label className="text-xs">
                <span className="font-bold text-[#0f2342]">Día</span>
                <select
                  value={slotDay}
                  onChange={(e) => setSlotDay(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-medium text-[#06143d]"
                >
                  {AVAILABILITY_WEEKDAYS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs">
                <span className="font-bold text-[#0f2342]">Hora de Inicio</span>
                <input
                  type="time"
                  value={slotStart}
                  onChange={(e) => setSlotStart(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-medium text-[#06143d]"
                />
              </label>
              <label className="text-xs">
                <span className="font-bold text-[#0f2342]">Hora de Fin</span>
                <input
                  type="time"
                  value={slotEnd}
                  onChange={(e) => setSlotEnd(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-medium text-[#06143d]"
                />
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleSaveSlot}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white hover:bg-[#0e935b]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{editingSlotId ? 'Actualizar' : 'Guardar franja'}</span>
                </button>
              </div>
            </div>
            {slotError && (
              <p className="mt-2 text-xs font-semibold text-[#b91c1c]">{slotError}</p>
            )}
          </div>
        )}

        <div className="mt-4 overflow-x-auto rounded-xl border border-[#eef2f6]">
          <table className="w-full min-w-[460px] text-left text-xs">
            <thead className="bg-[#f8fafc] text-[11px] font-bold text-[#475569]">
              <tr>
                <th className="px-4 py-2.5">Día</th>
                <th className="px-4 py-2.5">Hora de Inicio</th>
                <th className="px-4 py-2.5">Hora de Fin</th>
                <th className="px-4 py-2.5 text-right uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f6]">
              {slots.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-10 text-center text-xs font-medium text-[#94a3b8]"
                  >
                    No hay horarios disponibles
                  </td>
                </tr>
              ) : (
                slots.map((slot) => (
                  <tr key={slot.id} className="hover:bg-[#f8fafc]">
                    <td className="px-4 py-3 font-bold text-[#06143d]">
                      {getWeekdayLabel(slot.dayOfWeek)}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#334155] tabular-nums">
                      {slot.startTime}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#334155] tabular-nums">
                      {slot.endTime}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditSlot(slot)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-[#cfd6df] bg-white px-2 text-[11px] font-bold text-[#0f2342] hover:bg-slate-50"
                        >
                          <Edit3 className="h-3 w-3" aria-hidden="true" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slot.id)}
                          aria-label={`Eliminar horario de ${getWeekdayLabel(slot.dayOfWeek)}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#fecaca] bg-white text-[#b91c1c] hover:bg-[#fef2f2]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Informes y Estadísticas */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#06143d]">
            Informes y Estadísticas
          </h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Visualiza estadísticas reales sobre tus citas y visitas para mejorar tu gestión inmobiliaria.
          </p>
        </div>

        <div className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#06143d]">
                Reportes de Solicitudes
              </h3>
              <p className="mt-0.5 text-xs text-[#64748b]">
                Monitorea todas las solicitudes y citas registradas ({getDateRangeLabel(dateRangePreset, today)}).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={dateRangePreset}
                onChange={(e) => setDateRangePreset(e.target.value as DateRangePreset)}
                aria-label="Rango de fechas del reporte"
                className="h-8 rounded-lg border border-[#cfd6df] bg-white px-2.5 text-xs font-bold text-[#0f2342]"
              >
                <option value="7d">Últimos 7 días</option>
                <option value="30d">Últimos 30 días</option>
                <option value="90d">Últimos 90 días</option>
                <option value="all">Todas las fechas</option>
              </select>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowStatusFilter((prev) => !prev)}
                  aria-label="Filtrar por estado"
                  className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold ${
                    statusFilter !== 'todas'
                      ? 'border-[#0b7a4b] bg-[#ecfdf5] text-[#065f46]'
                      : 'border-[#cfd6df] bg-white text-[#0f2342] hover:bg-slate-50'
                  }`}
                >
                  <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {statusFilter === 'todas' ? 'Estado' : VISIT_STATUS_LABELS[statusFilter]}
                  </span>
                </button>
                {showStatusFilter && (
                  <div className="absolute right-0 z-20 mt-1 w-40 rounded-xl border border-[#dce3ec] bg-white p-1 shadow-lg">
                    {(['todas', 'pendiente', 'confirmada', 'realizada', 'cancelada'] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setStatusFilter(st);
                            setShowStatusFilter(false);
                          }}
                          className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold ${
                            statusFilter === st
                              ? 'bg-[#ecfdf5] text-[#065f46]'
                              : 'text-[#0f2342] hover:bg-slate-50'
                          }`}
                        >
                          {st === 'todas' ? 'Todos los estados' : VISIT_STATUS_LABELS[st]}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleDownloadCsv}
                disabled={reportVisits.length === 0}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3 text-xs font-bold text-[#0f2342] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Descargar reporte</span>
              </button>
            </div>
          </div>

          {/* 4 KPI cards */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
              <p className="text-[11px] font-semibold text-[#64748b]">Solicitudes totales</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                {reportStats.total}
              </p>
            </div>
            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748b]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" aria-hidden="true" />
                <span>Solicitudes confirmadas</span>
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                {reportStats.confirmed}
              </p>
            </div>
            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748b]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" aria-hidden="true" />
                <span>Solicitudes rechazadas</span>
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                {reportStats.cancelled}
              </p>
            </div>
            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748b]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#eab308]" aria-hidden="true" />
                <span>Solicitudes pendientes</span>
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                {reportStats.pending}
              </p>
            </div>
          </div>

          {/* Legend & Stacked Bar Chart */}
          <div className="mt-5 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-[#22c55e]" aria-hidden="true" />
              Solicitudes confirmadas
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-[#ef4444]" aria-hidden="true" />
              Solicitudes rechazadas
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-[#eab308]" aria-hidden="true" />
              Solicitudes pendientes
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-[#e2e8f0] bg-[#fcfdfe] p-4">
            {chartBuckets.length === 0 ? (
              <div className="flex h-44 items-center justify-center text-xs font-medium text-[#94a3b8]">
                Sin datos de solicitudes para mostrar en este rango de fechas
              </div>
            ) : (
              <div className="flex h-44 items-end gap-3 overflow-x-auto pb-2 pt-4">
                {chartBuckets.map((bucket) => {
                  const total = bucket.confirmed + bucket.cancelled + bucket.pending;
                  const confirmedH = Math.round((bucket.confirmed / maxBucketTotal) * 120);
                  const pendingH = Math.round((bucket.pending / maxBucketTotal) * 120);
                  const cancelledH = Math.round((bucket.cancelled / maxBucketTotal) * 120);
                  return (
                    <div
                      key={bucket.key}
                      className="flex min-w-[52px] flex-1 flex-col items-center gap-1"
                    >
                      <span className="font-mono text-[10px] font-bold text-[#64748b] tabular-nums">
                        {total}
                      </span>
                      <div className="flex w-8 flex-col justify-end overflow-hidden rounded-t-md">
                        {bucket.pending > 0 && (
                          <div
                            title={`Pendientes: ${bucket.pending}`}
                            style={{ height: `${Math.max(6, pendingH)}px` }}
                            className="w-full bg-[#eab308]"
                          />
                        )}
                        {bucket.cancelled > 0 && (
                          <div
                            title={`Canceladas: ${bucket.cancelled}`}
                            style={{ height: `${Math.max(6, cancelledH)}px` }}
                            className="w-full bg-[#ef4444]"
                          />
                        )}
                        {bucket.confirmed > 0 && (
                          <div
                            title={`Confirmadas: ${bucket.confirmed}`}
                            style={{ height: `${Math.max(6, confirmedH)}px` }}
                            className="w-full bg-[#22c55e]"
                          />
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-[#64748b]">
                        {bucket.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Listado de Solicitudes */}
        <div className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
          <h3 className="font-display text-base font-extrabold text-[#06143d]">
            Listado de Solicitudes
          </h3>
          {reportVisits.length === 0 ? (
            <p className="py-12 text-center text-xs font-medium text-[#64748b]">
              No hay solicitudes en el rango de fechas seleccionado
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#eef2f6]">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="bg-[#f8fafc] text-[11px] font-bold text-[#475569]">
                  <tr>
                    <th className="px-4 py-2.5">Cita / Propiedad</th>
                    <th className="px-4 py-2.5">Fecha</th>
                    <th className="px-4 py-2.5">Hora</th>
                    <th className="px-4 py-2.5">Ubicación</th>
                    <th className="px-4 py-2.5">Estado</th>
                    <th className="px-4 py-2.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2f6]">
                  {reportVisits.map((visit) => (
                    <tr key={visit.id} className="hover:bg-[#f8fafc]">
                      <td className="px-4 py-3 font-bold text-[#06143d]">{visit.title}</td>
                      <td className="px-4 py-3 text-[#334155] tabular-nums">
                        {formatVisitDateEs(visit.date)}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#334155] tabular-nums">
                        {visit.time}
                      </td>
                      <td className="px-4 py-3 text-[#5c6f84]">
                        {[visit.address, visit.city].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE_CLASS[visit.status]}`}
                        >
                          {VISIT_STATUS_LABELS[visit.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onEditVisit(visit)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-[#cfd6df] bg-white px-2.5 text-[11px] font-bold text-[#0f2342] hover:bg-slate-50"
                        >
                          <Edit3 className="h-3 w-3" aria-hidden="true" />
                          <span>Editar</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
