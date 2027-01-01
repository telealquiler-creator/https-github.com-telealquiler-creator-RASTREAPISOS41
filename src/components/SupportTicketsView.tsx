import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  FileText,
  Mail,
  Plus,
  Search,
  Send,
  Ticket,
  X,
} from 'lucide-react';
import type { AppView, SupportMessage } from '../types';
import {
  TICKET_CATEGORY_LABELS,
  TICKET_STATUS_LABELS,
  type SupportTicketItem,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
  createSupportTicket,
  mergeSupportTickets,
  saveLocalTickets,
} from '../lib/supportTickets';
import { SectionHelpButton } from './SectionHelpButton';

export const SUPPORT_EMAIL = 'info@rastreapisos.com';
const SUPPORT_BCC_EMAIL = 'telealquiler@gmail.com';

export interface SupportTicketsViewProps {
  userId?: string | null;
  userEmail?: string | null;
  localTickets: SupportTicketItem[];
  onChangeLocalTickets: (next: SupportTicketItem[]) => void;
  supportMessages?: readonly SupportMessage[];
  onNavigate: (view: AppView) => void;
  onBackToAccount: () => void;
  onOpenHelp?: () => void;
}

type TicketSortOption = 'newest' | 'oldest' | 'priority' | 'status';

const STATUS_CLASS: Record<TicketStatus, string> = {
  abierto: 'bg-[#eff6ff] text-[#0073b7]',
  'en-revision': 'bg-amber-50 text-amber-800',
  resuelto: 'bg-[#ecfdf5] text-[#0b7a4b]',
};

const PRIORITY_CLASS: Record<TicketPriority, string> = {
  baja: 'text-slate-600',
  media: 'text-[#0073b7]',
  alta: 'text-[#ff4d36]',
};

const PRIORITY_RANK: Record<TicketPriority, number> = {
  alta: 3,
  media: 2,
  baja: 1,
};

const STATUS_RANK: Record<TicketStatus, number> = {
  abierto: 1,
  'en-revision': 2,
  resuelto: 3,
};

function buildSupportMailto(ticket?: Partial<SupportTicketItem>, userEmail?: string | null): string {
  const subjectParts = ['[Soporte RastreaPisos]'];
  if (ticket?.code) subjectParts.push(ticket.code);
  if (ticket?.subject) subjectParts.push(ticket.subject);
  const subject = subjectParts.join(' ');
  const bodyLines = [
    'Hola equipo de soporte de RastreaPisos,',
    '',
    ticket?.message || 'Escribo para solicitar ayuda con:',
    '',
    ticket?.category ? `Categoría: ${TICKET_CATEGORY_LABELS[ticket.category]}` : '',
    ticket?.priority ? `Prioridad: ${ticket.priority.toUpperCase()}` : '',
    ticket?.listingRef ? `Referencia de anuncio: ${ticket.listingRef}` : '',
    userEmail ? `Email de mi cuenta: ${userEmail}` : '',
  ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));
  return `mailto:${SUPPORT_EMAIL}?bcc=${encodeURIComponent(SUPPORT_BCC_EMAIL)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join('\n')
  )}`;
}

export function SupportTicketsView({
  userId,
  userEmail,
  localTickets,
  onChangeLocalTickets,
  supportMessages = [],
  onNavigate,
  onBackToAccount,
  onOpenHelp,
}: SupportTicketsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>('all');
  const [sortBy, setSortBy] = useState<TicketSortOption>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<TicketCategory>('soporte');
  const [priority, setPriority] = useState<TicketPriority>('media');
  const [listingRef, setListingRef] = useState('');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [lastCreatedTicket, setLastCreatedTicket] = useState<SupportTicketItem | null>(null);

  const allTickets = useMemo(
    () => mergeSupportTickets(localTickets, supportMessages),
    [localTickets, supportMessages]
  );

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allTickets.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!q) return true;
      return `${t.code} ${t.subject} ${t.message} ${t.listingRef || ''}`
        .toLowerCase()
        .includes(q);
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') return (a.createdAt || '').localeCompare(b.createdAt || '');
      if (sortBy === 'priority') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      if (sortBy === 'status') return STATUS_RANK[a.status] - STATUS_RANK[b.status];
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [allTickets, statusFilter, searchQuery, sortBy]);

  const openCount = allTickets.filter((t) => t.status !== 'resuelto').length;
  const resolvedCount = allTickets.filter((t) => t.status === 'resuelto').length;

  const commit = (next: SupportTicketItem[]) => {
    onChangeLocalTickets(next);
    saveLocalTickets(userId, next);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const created = createSupportTicket({
      subject,
      message,
      category,
      priority,
      listingRef,
      existingCount: allTickets.length,
    });
    commit([created, ...localTickets]);
    setLastCreatedTicket(created);
    setSubject('');
    setMessage('');
    setListingRef('');
    setCategory('soporte');
    setPriority('media');
    setShowNewForm(false);
  };

  const handleUpdateStatus = (ticket: SupportTicketItem, status: TicketStatus) => {
    const exists = localTickets.some((t) => t.id === ticket.id);
    if (exists) {
      commit(
        localTickets.map((t) =>
          t.id === ticket.id
            ? { ...t, status, updatedAt: new Date().toISOString() }
            : t
        )
      );
    } else {
      commit([
        { ...ticket, status, updatedAt: new Date().toISOString(), source: 'ticket' },
        ...localTickets,
      ]);
    }
  };

  return (
    <section
      aria-label="Soporte y mis tickets de ayuda"
      data-testid="tickets-view"
      className="mx-auto max-w-6xl space-y-5 pb-10"
    >
      {/* Top title & breadcrumb matching clean support layout */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <nav
            aria-label="Ruta de navegación"
            className="flex flex-wrap items-center gap-1 text-xs font-semibold text-[#64748b]"
          >
            <button
              type="button"
              onClick={() => onNavigate('buscar')}
              className="text-[#0b7a4b] hover:underline"
            >
              RastreaPisos
            </button>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <button
              type="button"
              onClick={onBackToAccount}
              className="hover:text-[#06143d] hover:underline"
            >
              Mi cuenta
            </button>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-bold text-[#06143d]">Mis tickets</span>
          </nav>
          <div className="mt-1.5 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0284c7] text-white shadow-sm">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#06143d] sm:text-3xl">
                Soporte · Mis tickets de ayuda
              </h1>
              <p className="text-xs text-[#5c6f84] sm:text-sm">
                Gestiona tus consultas o escribe directamente a soporte en{' '}
                <a
                  href={buildSupportMailto(undefined, userEmail)}
                  className="font-bold text-[#0073b7] underline underline-offset-2 hover:text-[#06143d]"
                >
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenHelp && (
            <SectionHelpButton
              tourId="tickets"
              onClick={onOpenHelp}
              label="Ver recorrido de Soporte"
            />
          )}
          <button
            type="button"
            onClick={onBackToAccount}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#06143d] hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mi cuenta</span>
          </button>
          <button
            type="button"
            data-testid="tickets-new-btn"
            onClick={() => setShowNewForm((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#0e935b]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Crear nuevo ticket</span>
          </button>
        </div>
      </div>

      {/* Direct email support banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0073b7] text-white">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-[#06143d]">
              Contacto directo con soporte
            </p>
            <p className="mt-0.5 text-xs text-[#334155]">
              Correo oficial de atención:{' '}
              <strong className="font-mono text-[#0073b7]" data-testid="support-email-text">
                {SUPPORT_EMAIL}
              </strong>{' '}
              · Abiertos: <strong>{openCount}</strong> · Resueltos:{' '}
              <strong>{resolvedCount}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="support-copy-email-btn"
            onClick={handleCopyEmail}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#93c5fd] bg-white px-3 text-xs font-bold text-[#0073b7] hover:bg-[#dbeafe]"
          >
            {copiedEmail ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Correo copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar correo</span>
              </>
            )}
          </button>
          <a
            href={buildSupportMailto(undefined, userEmail)}
            data-testid="support-mailto-btn"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0073b7] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#005f97]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Escribir a {SUPPORT_EMAIL}</span>
          </a>
        </div>
      </div>

      {/* Confirmation after creating a ticket with one-click email send */}
      {lastCreatedTicket && (
        <div
          data-testid="ticket-created-banner"
          className="flex flex-col gap-3 rounded-2xl border border-[#bbf7d0] bg-[#ecfdf5] px-5 py-3.5 text-xs text-[#065f46] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
            <p>
              Ticket <strong>{lastCreatedTicket.code}</strong> guardado en tu lista. Si quieres
              enviarlo ahora mismo por correo al equipo de soporte, pulsa el botón de la derecha.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={buildSupportMailto(lastCreatedTicket, userEmail)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white hover:bg-[#0e935b]"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enviar a soporte</span>
            </a>
            <button
              type="button"
              onClick={() => setLastCreatedTicket(null)}
              aria-label="Cerrar aviso"
              className="rounded p-1 text-[#065f46] hover:bg-[#d1fae5]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* New ticket form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateTicket}
          data-testid="tickets-new-form"
          className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#06143d]">
                Crear nuevo ticket de ayuda
              </h2>
              <p className="text-xs text-[#64748b]">
                Quedará registrado aquí y podrás enviarlo también a {SUPPORT_EMAIL}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              aria-label="Cerrar formulario de ticket"
              className="rounded-lg p-1 text-[#64748b] hover:bg-slate-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                Asunto
              </label>
              <input
                type="text"
                required
                data-testid="ticket-subject-input"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ej.: Duda con un anuncio o problema técnico"
                className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342] focus:border-[#0073b7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TicketCategory)}
                className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold text-[#0f2342]"
              >
                {(Object.keys(TICKET_CATEGORY_LABELS) as TicketCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {TICKET_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                Prioridad
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold text-[#0f2342]"
              >
                <option value="baja">Prioridad baja</option>
                <option value="media">Prioridad media</option>
                <option value="alta">Prioridad alta</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                Referencia de anuncio (opcional)
              </label>
              <input
                type="text"
                value={listingRef}
                onChange={(e) => setListingRef(e.target.value)}
                placeholder="Ej.: RP-0042"
                className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342] focus:border-[#0073b7] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                Descripción
              </label>
              <textarea
                required
                rows={4}
                data-testid="ticket-message-input"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe qué ha ocurrido o qué ayuda necesitas..."
                className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#0f2342] focus:border-[#0073b7] focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#475569] hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              data-testid="ticket-submit-btn"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#06143d] px-5 text-xs font-extrabold text-white hover:bg-[#163461]"
            >
              <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Guardar ticket</span>
            </button>
          </div>
        </form>
      )}

      {/* Main tickets card matching reference layout */}
      <div className="rounded-2xl border border-[#dce3ec] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
              aria-hidden="true"
            />
            <input
              type="search"
              data-testid="tickets-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar ticket por asunto o número"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white pr-3 pl-9 text-xs font-medium text-[#0f2342] placeholder:text-[#94a3b8] focus:border-[#0073b7] focus:outline-none"
            />
          </div>

          <select
            aria-label="Ordenar tickets"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as TicketSortOption)}
            className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#0f2342] focus:border-[#0073b7] focus:outline-none"
          >
            <option value="newest">Ordenar por: Más recientes</option>
            <option value="oldest">Ordenar por: Más antiguos</option>
            <option value="priority">Ordenar por: Prioridad</option>
            <option value="status">Ordenar por: Estado</option>
          </select>

          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TicketStatus)}
            className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#0f2342] focus:border-[#0073b7] focus:outline-none"
          >
            <option value="all">Estado: Todos</option>
            <option value="abierto">Abierto</option>
            <option value="en-revision">En revisión</option>
            <option value="resuelto">Resuelto</option>
          </select>
        </div>

        <div className="mt-6">
          {filteredTickets.length === 0 ? (
            <div className="py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1f5f9] text-[#64748b]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 font-display text-base font-extrabold text-[#06143d]">
                No se encontraron tickets
              </h2>
              <p className="mt-1 text-xs text-[#64748b]">
                {allTickets.length === 0
                  ? 'No hay tickets de ayuda disponibles'
                  : 'Prueba a cambiar el estado o limpiar el buscador'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewForm(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#0e935b]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Crear nuevo ticket</span>
                </button>
                <a
                  href={buildSupportMailto(undefined, userEmail)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#0073b7] hover:bg-[#eff6ff]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Contactar con {SUPPORT_EMAIL}</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTickets.map((ticket) => (
                <article
                  key={ticket.id}
                  data-testid={`ticket-card-${ticket.code}`}
                  className="rounded-xl border border-[#e2e8f0] bg-[#fcfdff] p-4 transition-colors hover:border-[#cbd5e1]"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#06143d] px-2 py-0.5 font-mono text-[11px] font-extrabold text-white">
                          {ticket.code}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold ${STATUS_CLASS[ticket.status]}`}
                        >
                          {TICKET_STATUS_LABELS[ticket.status]}
                        </span>
                        <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-bold text-[#334155]">
                          {TICKET_CATEGORY_LABELS[ticket.category]}
                        </span>
                        <span
                          className={`text-[11px] font-extrabold uppercase ${PRIORITY_CLASS[ticket.priority]}`}
                        >
                          {ticket.priority}
                        </span>
                        {ticket.listingRef && (
                          <span className="rounded-md border border-[#cbd5e1] bg-white px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#0f2342]">
                            {ticket.listingRef}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-sm font-extrabold text-[#06143d]">
                        {ticket.subject}
                      </h3>
                      <p className="whitespace-pre-line text-xs leading-relaxed text-[#475569]">
                        {ticket.message}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-[#64748b]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {new Date(ticket.createdAt).toLocaleString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <a
                        href={buildSupportMailto(ticket, userEmail)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-2.5 text-xs font-bold text-[#0073b7] hover:bg-[#dbeafe]"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Enviar email</span>
                      </a>
                      {ticket.status !== 'resuelto' ? (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(ticket, 'resuelto')}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 text-xs font-bold text-[#0b7a4b] hover:bg-[#d1fae5]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Marcar resuelto</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(ticket, 'abierto')}
                          className="inline-flex h-8 items-center rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#475569] hover:bg-slate-50"
                        >
                          Reabrir
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
