import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  Heart,
  MessageSquare,
  PhoneCall,
  Receipt,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  USER_ROLE_LABELS,
  type AppView,
  type PropertyListing,
  type ScheduledVisit,
  type UserAccountData,
  type UserRole,
} from '../types';
import type { StoredChatLogItem } from '../lib/chatHistory';
import type { UnifiedPropertyRecord } from '../lib/unifiedProperties';
import { computeAccountStats } from '../lib/accountStats';
import { computeVisitReportStats } from '../lib/calendarSchedule';
import { WhatsAppIcon } from './WhatsAppIcon';
import { TelegramIcon } from './TelegramIcon';
import { SectionHelpButton } from './SectionHelpButton';

export interface AccountStatsViewProps {
  listings: readonly PropertyListing[];
  accountData: Pick<
    UserAccountData,
    'favorites' | 'contacted' | 'discarded' | 'unavailable' | 'rented' | 'whatsappMessages'
  >;
  userRole?: UserRole;
  isAdmin?: boolean;
  noAnswerIds?: readonly string[];
  rejectedIds?: readonly string[];
  hiddenAgenciesCount?: number;
  visitsCount?: number;
  visits?: readonly ScheduledVisit[];
  ownerProperties?: readonly UnifiedPropertyRecord[];
  draftsCount?: number;
  verifiedListingsCount?: number;
  pendingInvoicesCount?: number;
  totalInvoicesCount?: number;
  activeProceduresCount?: number;
  completedProceduresCount?: number;
  openTicketsCount?: number;
  savedFiltersCount?: number;
  alertsCount?: number;
  chatLog: readonly StoredChatLogItem[];
  onNavigate: (view: AppView) => void;
  onBackToAccount: () => void;
  onBackToSearch: () => void;
  onOpenHelp?: () => void;
}

interface RoleKpiCard {
  label: string;
  value: number | string;
  color: string;
  Icon: typeof Heart;
  view?: AppView;
}

interface RoleBreakdownRow {
  label: string;
  value: number;
  color: string;
  view: AppView;
}

export function AccountStatsView({
  listings,
  accountData,
  userRole = 'cliente',
  isAdmin = false,
  noAnswerIds,
  rejectedIds,
  hiddenAgenciesCount,
  visitsCount,
  visits = [],
  ownerProperties = [],
  draftsCount = 0,
  verifiedListingsCount = 0,
  pendingInvoicesCount = 0,
  totalInvoicesCount = 0,
  activeProceduresCount = 0,
  completedProceduresCount = 0,
  openTicketsCount = 0,
  savedFiltersCount,
  alertsCount,
  chatLog,
  onNavigate,
  onBackToAccount,
  onBackToSearch,
  onOpenHelp,
}: AccountStatsViewProps) {
  const stats = useMemo(
    () =>
      computeAccountStats({
        listings,
        accountData,
        noAnswerIds,
        rejectedIds,
        hiddenAgenciesCount,
        visitsCount,
        savedFiltersCount,
        alertsCount,
        chatLog,
      }),
    [
      listings,
      accountData,
      noAnswerIds,
      rejectedIds,
      hiddenAgenciesCount,
      visitsCount,
      savedFiltersCount,
      alertsCount,
      chatLog,
    ]
  );

  const visitStats = useMemo(
    () => computeVisitReportStats(visits as ScheduledVisit[]),
    [visits]
  );

  const ownerStats = useMemo(() => {
    let active = 0;
    let paused = 0;
    let rented = 0;
    const prices: number[] = [];
    for (const prop of ownerProperties) {
      if (prop.ownerStatus === 'pausado') paused += 1;
      else if (prop.ownerStatus === 'alquilado') rented += 1;
      else active += 1;
      if (prop.price > 0) prices.push(prop.price);
    }
    const avgPrice =
      prices.length > 0
        ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length)
        : null;
    return {
      total: ownerProperties.length,
      active,
      paused,
      rented,
      avgPrice,
    };
  }, [ownerProperties]);

  const isPublisherRole =
    userRole === 'propietario' ||
    userRole === 'inmobiliaria' ||
    userRole === 'captador';
  const isVerifierRole = userRole === 'verificador';
  const isPartnerRole = userRole === 'afiliado' || userRole === 'distribuidor';
  const isExecutiveRole = isAdmin || userRole === 'central';

  const roleSubtitle = isExecutiveRole
    ? 'Resumen global de la plataforma, anuncios, verificaciones, citas, facturación y soporte.'
    : isPublisherRole
    ? 'Rendimiento real de tus anuncios publicados, borradores, citas en Calendario y facturación.'
    : isVerifierRole
    ? 'Actividad de auditoría y verificación de anuncios, calendario y soporte.'
    : isPartnerRole
    ? 'Resumen comercial de cobros, citas en Calendario, mensajería y soporte.'
    : 'Resumen real de tu búsqueda, contactos, mensajes, trámites y citas en RastreaPisos.';

  const verificationPct =
    listings.length > 0
      ? Math.min(100, Math.round((verifiedListingsCount / listings.length) * 100))
      : 0;

  const topKpis: RoleKpiCard[] = useMemo(() => {
    if (isExecutiveRole) {
      return [
        { label: 'Catálogo activo', value: listings.length, color: 'text-[#06143d]', Icon: Building2, view: 'buscar' },
        { label: 'Verificados', value: verifiedListingsCount, color: 'text-[#0b7a4b]', Icon: ShieldCheck, view: 'verificador' },
        { label: 'Anuncios propios', value: ownerStats.active, color: 'text-[#0e7490]', Icon: Building2, view: 'mis-propiedades' },
        { label: 'Tickets abiertos', value: openTicketsCount, color: 'text-[#d97706]', Icon: Headphones, view: 'tickets' },
      ];
    }
    if (isPublisherRole) {
      return [
        { label: 'Anuncios publicados', value: ownerStats.active, color: 'text-[#0b7a4b]', Icon: Building2, view: 'mis-propiedades' },
        { label: 'Borradores', value: draftsCount, color: 'text-[#64748b]', Icon: ClipboardCheck, view: 'mis-propiedades' },
        { label: 'Alquilados', value: ownerStats.rented, color: 'text-[#0073b7]', Icon: CheckCircle2, view: 'mis-propiedades' },
        { label: 'Calendario de citas', value: stats.visitsCount, color: 'text-[#0f766e]', Icon: Calendar, view: 'visitas' },
      ];
    }
    if (isVerifierRole) {
      return [
        { label: 'Anuncios verificados', value: verifiedListingsCount, color: 'text-[#0b7a4b]', Icon: ShieldCheck, view: 'verificador' },
        { label: 'Catálogo total', value: listings.length, color: 'text-[#06143d]', Icon: Building2, view: 'buscar' },
        { label: 'Calendario de citas', value: stats.visitsCount, color: 'text-[#0f766e]', Icon: Calendar, view: 'visitas' },
        { label: 'Cobros / Facturas', value: totalInvoicesCount, color: 'text-[#334155]', Icon: Receipt, view: 'facturas' },
      ];
    }
    if (isPartnerRole) {
      return [
        { label: 'Cobros registrados', value: totalInvoicesCount, color: 'text-[#06143d]', Icon: Receipt, view: 'facturas' },
        { label: 'Cobros pendientes', value: pendingInvoicesCount, color: 'text-[#d97706]', Icon: Receipt, view: 'facturas' },
        { label: 'Calendario de citas', value: stats.visitsCount, color: 'text-[#0f766e]', Icon: Calendar, view: 'visitas' },
        { label: 'Mensajes preparados', value: stats.totalMessagesSent, color: 'text-[#25D366]', Icon: MessageSquare, view: 'chats' },
      ];
    }
    return [
      { label: 'Favoritos', value: stats.favoritesCount, color: 'text-rose-500', Icon: Heart, view: 'favoritos' },
      { label: 'Contactados', value: stats.contactedCount, color: 'text-[#06143d]', Icon: PhoneCall, view: 'contactados' },
      { label: 'Mensajes preparados', value: stats.totalMessagesSent, color: 'text-[#25D366]', Icon: MessageSquare, view: 'chats' },
      { label: 'Calendario de citas', value: stats.visitsCount, color: 'text-[#0f766e]', Icon: Calendar, view: 'visitas' },
    ];
  }, [
    draftsCount,
    isExecutiveRole,
    isPartnerRole,
    isPublisherRole,
    isVerifierRole,
    listings.length,
    openTicketsCount,
    ownerStats.active,
    ownerStats.rented,
    pendingInvoicesCount,
    stats.contactedCount,
    stats.favoritesCount,
    stats.totalMessagesSent,
    stats.visitsCount,
    totalInvoicesCount,
    verifiedListingsCount,
  ]);

  const roleBreakdownRows: RoleBreakdownRow[] = useMemo(() => {
    if (isExecutiveRole) {
      return [
        { label: 'Catálogo activo en buscador', value: listings.length, color: 'bg-[#06143d]', view: 'buscar' },
        { label: 'Anuncios verificados', value: verifiedListingsCount, color: 'bg-[#0b7a4b]', view: 'verificador' },
        { label: 'Anuncios publicados (propios/admin)', value: ownerStats.active, color: 'bg-[#0e7490]', view: 'mis-propiedades' },
        { label: 'Citas confirmadas / realizadas', value: visitStats.confirmed, color: 'bg-[#0f766e]', view: 'visitas' },
        { label: 'Facturas pendientes', value: pendingInvoicesCount, color: 'bg-amber-500', view: 'facturas' },
        { label: 'Tickets de soporte abiertos', value: openTicketsCount, color: 'bg-rose-500', view: 'tickets' },
      ];
    }
    if (isPublisherRole) {
      return [
        { label: 'Anuncios publicados', value: ownerStats.active, color: 'bg-[#0b7a4b]', view: 'mis-propiedades' },
        { label: 'No publicados / pausados', value: ownerStats.paused, color: 'bg-amber-500', view: 'mis-propiedades' },
        { label: 'Alquilados', value: ownerStats.rented, color: 'bg-[#0073b7]', view: 'mis-propiedades' },
        { label: 'Borradores guardados', value: draftsCount, color: 'bg-slate-500', view: 'mis-propiedades' },
        { label: 'Citas confirmadas / realizadas', value: visitStats.confirmed, color: 'bg-[#0f766e]', view: 'visitas' },
        { label: 'Citas pendientes', value: visitStats.pending, color: 'bg-yellow-500', view: 'visitas' },
      ];
    }
    if (isVerifierRole) {
      return [
        { label: 'Anuncios verificados en la red', value: verifiedListingsCount, color: 'bg-[#0b7a4b]', view: 'verificador' },
        { label: 'Catálogo disponible para auditar', value: listings.length, color: 'bg-[#06143d]', view: 'buscar' },
        { label: 'Citas / eventos en Calendario', value: visitStats.total, color: 'bg-[#0f766e]', view: 'visitas' },
        { label: 'Cobros registrados', value: totalInvoicesCount, color: 'bg-[#334155]', view: 'facturas' },
        { label: 'Tickets de soporte abiertos', value: openTicketsCount, color: 'bg-amber-500', view: 'tickets' },
      ];
    }
    if (isPartnerRole) {
      return [
        { label: 'Cobros registrados', value: totalInvoicesCount, color: 'bg-[#06143d]', view: 'facturas' },
        { label: 'Cobros pendientes', value: pendingInvoicesCount, color: 'bg-amber-500', view: 'facturas' },
        { label: 'Citas / eventos en Calendario', value: visitStats.total, color: 'bg-[#0f766e]', view: 'visitas' },
        { label: 'Chats con mensajes preparados', value: stats.chatsListingsCount, color: 'bg-[#25D366]', view: 'chats' },
        { label: 'Tickets de soporte abiertos', value: openTicketsCount, color: 'bg-rose-500', view: 'tickets' },
      ];
    }
    return [
      { label: 'Trámites en curso', value: activeProceduresCount, color: 'bg-[#0073b7]', view: 'tramites' },
      { label: 'Trámites completados', value: completedProceduresCount, color: 'bg-[#0b7a4b]', view: 'tramites' },
      { label: 'Citas confirmadas / realizadas', value: visitStats.confirmed, color: 'bg-[#0f766e]', view: 'visitas' },
      { label: 'Citas pendientes', value: visitStats.pending, color: 'bg-amber-500', view: 'visitas' },
      { label: 'Tickets de soporte abiertos', value: openTicketsCount, color: 'bg-rose-500', view: 'tickets' },
    ];
  }, [
    activeProceduresCount,
    completedProceduresCount,
    draftsCount,
    isExecutiveRole,
    isPartnerRole,
    isPublisherRole,
    isVerifierRole,
    listings.length,
    openTicketsCount,
    ownerStats.active,
    ownerStats.paused,
    ownerStats.rented,
    pendingInvoicesCount,
    stats.chatsListingsCount,
    totalInvoicesCount,
    verifiedListingsCount,
    visitStats.confirmed,
    visitStats.pending,
    visitStats.total,
  ]);
  const maxRoleRow = Math.max(1, ...roleBreakdownRows.map((r) => r.value));

  const funnelRows: Array<{ label: string; value: number; color: string; view: AppView }> = [
    { label: 'Favoritos guardados', value: stats.favoritesCount, color: 'bg-rose-500', view: 'favoritos' },
    { label: 'Contactados', value: stats.contactedCount, color: 'bg-[#06143d]', view: 'contactados' },
    { label: 'Chats iniciados', value: stats.chatsListingsCount, color: 'bg-[#25D366]', view: 'chats' },
    { label: 'Calendario de citas', value: stats.visitsCount, color: 'bg-[#0f766e]', view: 'visitas' },
    { label: 'No contesta', value: stats.noAnswerCount, color: 'bg-amber-500', view: 'no-contesta' },
    { label: 'Me rechaza', value: stats.rejectedCount, color: 'bg-red-600', view: 'me-rechaza' },
    { label: 'Descartados', value: stats.discardedCount, color: 'bg-slate-500', view: 'descartados' },
    { label: 'Alquilados', value: stats.rentedCount, color: 'bg-emerald-600', view: 'alquilados' },
  ];
  const maxFunnel = Math.max(1, ...funnelRows.map((r) => r.value));

  const roleBadgeText = isExecutiveRole
    ? 'Panel Central / Admin'
    : USER_ROLE_LABELS[userRole] || 'Cliente';

  const rolePanelTitle = isExecutiveRole
    ? 'Indicadores globales de la plataforma'
    : isPublisherRole
    ? 'Resumen de tu cartera y anuncios'
    : isVerifierRole
    ? 'Indicadores de verificación'
    : isPartnerRole
    ? 'Resumen comercial y cobros'
    : 'Trámites, citas y soporte';

  return (
    <section
      aria-label="Mis estadísticas"
      data-testid="estadisticas-view"
      className="mx-auto max-w-6xl space-y-6 pb-10"
    >
      {/* Hero */}
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-sm">
        <div className="bg-[#06143d] px-5 py-5 text-white sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToAccount}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a Mi cuenta</span>
              </button>
              <button
                type="button"
                onClick={onBackToSearch}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ir al buscador</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenHelp && (
                <SectionHelpButton
                  tourId="estadisticas"
                  onClick={onOpenHelp}
                  label="Ver recorrido de Mis estadísticas"
                  className="border-white/30 bg-white text-[#06143d] hover:bg-[#eff6ff]"
                />
              )}
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-extrabold text-white">
                <Users className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>Vista adaptada: {roleBadgeText}</span>
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0073b7] text-white shadow-sm">
              <BarChart3 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Mis estadísticas
              </h1>
              <p className="mt-0.5 text-sm text-white/80">{roleSubtitle}</p>
            </div>
          </div>
        </div>

        {/* Dynamic Role KPI Strip */}
        <div className="grid grid-cols-2 divide-x divide-y divide-[#eef2f6] sm:grid-cols-4 sm:divide-y-0">
          {topKpis.map(({ label, value, color, Icon, view }) => (
            <button
              key={label}
              type="button"
              onClick={() => view && onNavigate(view)}
              className="p-4 text-center transition-colors hover:bg-[#f8fafc] sm:p-5"
            >
              <Icon className={`mx-auto h-5 w-5 ${color}`} aria-hidden="true" />
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                {value}
              </p>
              <p className="text-xs font-semibold text-[#64748b]">{label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Role-specific summary card */}
      <article className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#06143d]">
              {rolePanelTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">
              Datos calculados en tiempo real desde tu actividad en RastreaPisos. Pulsa cualquier fila para ir a esa sección.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {isPublisherRole && ownerStats.avgPrice !== null && (
              <span className="inline-flex items-center rounded-lg bg-[#ecfdf5] px-2.5 py-1 font-bold text-[#065f46] tabular-nums">
                Precio medio cartera: {ownerStats.avgPrice.toLocaleString('es-ES')} €
              </span>
            )}
            {(isVerifierRole || isExecutiveRole) && (
              <span className="inline-flex items-center rounded-lg bg-[#eff6ff] px-2.5 py-1 font-bold text-[#1d4ed8] tabular-nums">
                Cobertura verificada: {verificationPct}%
              </span>
            )}
            <button
              type="button"
              onClick={() => onNavigate(isExecutiveRole || isPartnerRole ? 'crm' : isPublisherRole ? 'mis-propiedades' : isVerifierRole ? 'verificador' : 'tramites')}
              className="inline-flex items-center gap-1 rounded-lg border border-[#dce3ec] bg-white px-2.5 py-1 font-bold text-[#06143d] hover:border-[#0073b7]"
            >
              <span>Abrir panel principal</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {roleBreakdownRows.map((row) => (
            <button
              key={row.label}
              type="button"
              onClick={() => onNavigate(row.view)}
              className="block w-full rounded-xl border border-[#eef2f6] bg-[#fcfdfe] p-3 text-left transition-colors hover:border-[#0073b7]/40 hover:bg-[#f4f9ff]"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#0f2342]">{row.label}</span>
                <span className="font-mono font-extrabold text-[#06143d] tabular-nums">
                  {row.value}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
                <div
                  className={`h-full rounded-full ${row.color} transition-all`}
                  style={{
                    width: `${row.value > 0 ? Math.max(4, Math.round((row.value / maxRoleRow) * 100)) : 0}%`,
                  }}
                />
              </div>
            </button>
          ))}
        </div>
      </article>

      {/* Main grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Funnel (for clients & full visibility) */}
        <article className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm">
          <h2 className="font-display text-base font-extrabold text-[#06143d]">
            Seguimiento de anuncios
          </h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Pulsa cualquier fila para abrir su lista directamente.
          </p>
          <div className="mt-4 space-y-2.5">
            {funnelRows.map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => onNavigate(row.view)}
                className="block w-full rounded-lg p-1.5 text-left transition-colors hover:bg-[#f8fafc]"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0f2342]">{row.label}</span>
                  <span className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {row.value}
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#eef2f6]">
                  <div
                    className={`h-full rounded-full ${row.color} transition-all`}
                    style={{
                      width: `${row.value > 0 ? Math.max(4, Math.round((row.value / maxFunnel) * 100)) : 0}%`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </article>

        {/* Messaging + Ratios + Averages */}
        <div className="space-y-5">
          <article className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm">
            <h2 className="font-display text-base font-extrabold text-[#06143d]">
              Canales de mensajería
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#15803d]">
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                  <span>WhatsApp</span>
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                  {stats.whatsappMessagesCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0369a1]">
                  <TelegramIcon className="h-4 w-4 text-[#229ED9]" />
                  <span>Telegram</span>
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#06143d] tabular-nums">
                  {stats.telegramMessagesCount}
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-[#f8fafc] p-2.5">
                <p className="text-[#64748b]">Ratio favoritos → contactados</p>
                <p className="mt-0.5 font-mono text-base font-extrabold text-[#06143d] tabular-nums">
                  {stats.contactRatePct}%
                </p>
              </div>
              <div className="rounded-lg bg-[#f8fafc] p-2.5">
                <p className="text-[#64748b]">Ratio contactados → citas</p>
                <p className="mt-0.5 font-mono text-base font-extrabold text-[#06143d] tabular-nums">
                  {stats.visitRatePct}%
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm">
            <h2 className="font-display text-base font-extrabold text-[#06143d]">
              Promedios y herramientas activas
            </h2>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-[#f8fafc] p-3">
                <p className="text-[10.5px] font-semibold text-[#64748b]">Precio medio fav.</p>
                <p className="mt-1 font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                  {stats.avgFavoritePrice !== null
                    ? `${stats.avgFavoritePrice.toLocaleString('es-ES')} €`
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl bg-[#f8fafc] p-3">
                <p className="text-[10.5px] font-semibold text-[#64748b]">Precio medio cont.</p>
                <p className="mt-1 font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                  {stats.avgContactedPrice !== null
                    ? `${stats.avgContactedPrice.toLocaleString('es-ES')} €`
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl bg-[#f8fafc] p-3">
                <p className="text-[10.5px] font-semibold text-[#64748b]">Superficie media</p>
                <p className="mt-1 font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                  {stats.avgFavoriteArea !== null ? `${stats.avgFavoriteArea} m²` : '—'}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => onNavigate('filtros-preferidos')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce3ec] bg-white px-3 py-1.5 font-bold text-[#0f2342] hover:border-[#0073b7]"
              >
                <Bookmark className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
                <span>{stats.savedFiltersCount} filtros guardados</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mis-alertas')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce3ec] bg-white px-3 py-1.5 font-bold text-[#0f2342] hover:border-[#0073b7]"
              >
                <Bell className="h-3.5 w-3.5 text-[#d97706]" aria-hidden="true" />
                <span>{stats.alertsCount} alertas</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('inmobiliarias-encubiertas')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce3ec] bg-white px-3 py-1.5 font-bold text-[#0f2342] hover:border-rose-400"
              >
                <ShieldAlert className="h-3.5 w-3.5 text-[#7c2d12]" aria-hidden="true" />
                <span>{stats.hiddenAgenciesCount} agencias ocultas</span>
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
