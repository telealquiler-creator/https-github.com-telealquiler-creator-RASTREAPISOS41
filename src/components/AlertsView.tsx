import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  CheckCircle2,
  Filter,
  Info,
  Mail,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { PropertyListing } from '../types';
import {
  type PropertyAlert,
  countMatchingListingsForAlert,
  summarizeAlertFilters,
} from '../lib/alerts';

interface AlertsViewProps {
  alerts: PropertyAlert[];
  listings: ReadonlyArray<PropertyListing>;
  userEmail: string;
  isPremium: boolean;
  globalAlertsEnabled: boolean;
  userAlertsAllowed: boolean;
  currentFilterSummary: string[];
  currentMatchCount: number;
  onCreateAlertFromCurrentFilters: (customName?: string, emailOverride?: string) => void;
  onToggleAlertActive: (alertId: string) => void;
  onApplyAlertFilters: (alert: PropertyAlert) => void;
  onDeleteAlert: (alertId: string) => void;
  onOpenOnboarding: () => void;
  onOpenUpgrade: () => void;
  onBackToSearch: () => void;
}

export function AlertsView({
  alerts,
  listings,
  userEmail,
  isPremium,
  globalAlertsEnabled,
  userAlertsAllowed,
  currentFilterSummary,
  currentMatchCount,
  onCreateAlertFromCurrentFilters,
  onToggleAlertActive,
  onApplyAlertFilters,
  onDeleteAlert,
  onOpenOnboarding,
  onOpenUpgrade,
  onBackToSearch,
}: AlertsViewProps) {
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState(userEmail);

  const canSendAlerts = isPremium && globalAlertsEnabled && userAlertsAllowed;
  const activeCount = alerts.filter((a) => a.active).length;

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSendAlerts) return;
    onCreateAlertFromCurrentFilters(newName, newEmail || userEmail);
    setNewName('');
  };

  return (
    <div data-testid="alerts-view" className="mx-auto max-w-4xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#0f2342] hover:bg-[#f8fafc]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al listado</span>
          </button>
          <div>
            <h1 className="flex items-center gap-2 font-display text-xl font-extrabold text-[#06143d]">
              <Bell className="h-5 w-5 text-[#ff4d36]" aria-hidden="true" />
              <span>Mis alertas</span>
            </h1>
            <p className="text-xs text-[#5c6f84]">
              {activeCount} activa{activeCount === 1 ? '' : 's'} de {alerts.length} guardada
              {alerts.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenOnboarding}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0f2342] bg-white px-3.5 text-xs font-extrabold text-[#0f2342] hover:bg-[#f1f5f9]"
        >
          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Configurar filtros iniciales</span>
        </button>
      </div>

      {/* Status banner */}
      {!globalAlertsEnabled ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-sm text-[#334155]">
          <BellOff className="mt-0.5 h-5 w-5 shrink-0 text-[#64748b]" aria-hidden="true" />
          <div>
            <p className="font-extrabold text-[#06143d]">
              El servicio de alertas está pausado temporalmente por el administrador
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              Tus alertas siguen guardadas y podrás reactivarlas cuando el administrador habilite
              nuevamente el servicio.
            </p>
          </div>
        </div>
      ) : !isPremium ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#fcd34d] bg-[#fffbeb] p-4">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#b45309]" aria-hidden="true" />
            <div>
              <p className="text-sm font-extrabold text-[#92400e]">
                Las alertas por correo están incluidas en el plan Premium
              </p>
              <p className="mt-0.5 text-xs text-[#78350f]">
                Guarda tus filtros preferidos y recibe avisos cuando entren nuevos anuncios de
                particulares que coincidan con tu búsqueda.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="h-9 shrink-0 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28]"
          >
            Ver plan Premium
          </button>
        </div>
      ) : !userAlertsAllowed ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          <BellOff className="mt-0.5 h-5 w-5 shrink-0 text-[#dc2626]" aria-hidden="true" />
          <div>
            <p className="font-extrabold">
              El envío de alertas está desactivado para tu cuenta
            </p>
            <p className="mt-0.5 text-xs text-[#7f1d1d]">
              Contacta con el administrador si necesitas volver a activar las alertas por correo.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3.5 text-xs text-[#166534]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold">
              Alertas incluidas en tu plan Premium · Activadas para{' '}
              <span className="font-extrabold">{userEmail || 'tu correo'}</span>
            </p>
            <p className="flex items-start gap-1 text-[11px] text-[#15803d]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Las coincidencias se calculan en tiempo real aquí. El envío automático a tu bandeja
                de entrada se activará en cuanto el administrador conecte un proveedor de correo
                (Resend, Brevo o SMTP).
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Create alert from current filters */}
      <form
        onSubmit={handleSubmitNew}
        className="rounded-xl border border-[#dce3ec] bg-white p-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#06143d]">
            <Plus className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
            <span>Crear alerta con tus filtros actuales</span>
          </h2>
          <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-bold text-[#334155] tabular-nums">
            {currentMatchCount} anuncio{currentMatchCount === 1 ? '' : 's'} ahora mismo
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {currentFilterSummary.map((chip) => (
            <span
              key={chip}
              className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-semibold text-[#334155]"
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="mt-3.5 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block">
            <span className="text-[11px] font-bold text-[#475569]">
              Nombre de la alerta (opcional)
            </span>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej.: Piso en Ruzafa ≤ 950 €"
              className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d] placeholder:text-[#94a3b8]"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold text-[#475569]">Correo de destino</span>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-3 text-xs text-[#06143d] placeholder:text-[#94a3b8]"
            />
          </label>
          <button
            type="submit"
            disabled={!canSendAlerts}
            data-testid="create-alert-submit-btn"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28] disabled:cursor-not-allowed disabled:bg-[#cbd5e1]"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Crear alerta</span>
          </button>
        </div>
      </form>

      {/* Saved alerts list */}
      {alerts.length === 0 ? (
        <div className="rounded-xl border border-[#dce3ec] bg-white p-10 text-center">
          <Bell className="mx-auto h-9 w-9 text-[#94a3b8]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-base font-extrabold text-[#06143d]">
            Todavía no tienes alertas guardadas
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5c6f84]">
            Configura tus filtros preferidos o pulsa «Crear alerta» arriba. Cuando no haya
            resultados con tus criterios, podrás guardar la búsqueda como alerta para recibir
            avisos similares.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="h-9 rounded-lg bg-[#0f2342] px-4 text-xs font-extrabold text-white hover:bg-[#1a345d]"
            >
              Configurar filtros ahora
            </button>
            <button
              type="button"
              onClick={onBackToSearch}
              className="h-9 rounded-lg border border-[#d6dee8] bg-white px-4 text-xs font-bold text-[#0f2342] hover:bg-[#f8fafc]"
            >
              Ir al listado
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const summary = summarizeAlertFilters(alert);
            const liveMatches = countMatchingListingsForAlert(listings, alert);
            return (
              <article
                key={alert.id}
                data-testid={`alert-card-${alert.id}`}
                className="rounded-xl border border-[#dce3ec] bg-white p-4 transition-shadow hover:shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#06143d]">
                        {alert.name}
                      </h3>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold uppercase ${
                          alert.active && canSendAlerts
                            ? 'bg-[#e6f7ee] text-[#0b7a4b]'
                            : 'bg-[#f1f5f9] text-[#475569]'
                        }`}
                      >
                        {alert.active ? (canSendAlerts ? 'Activa' : 'En espera') : 'Pausada'}
                      </span>
                      <span className="rounded-md bg-[#eff6ff] px-2 py-0.5 text-[10.5px] font-bold text-[#1d4ed8] tabular-nums">
                        {liveMatches} coincidencia{liveMatches === 1 ? '' : 's'} hoy
                      </span>
                    </div>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5c6f84]">
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{alert.email || userEmail || 'Sin correo'}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Creada el{' '}
                        {new Date(alert.createdAt).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })}
                      </span>
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {summary.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-semibold text-[#334155]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onApplyAlertFilters(alert)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0f2342] px-3 text-[11px] font-bold text-white hover:bg-[#1a345d]"
                    >
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ver anuncios</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleAlertActive(alert.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#d6dee8] bg-white px-2.5 text-[11px] font-bold text-[#334155] hover:bg-[#f8fafc]"
                    >
                      {alert.active ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Activar</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar alerta ${alert.name}`}
                      onClick={() => onDeleteAlert(alert.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#fecaca] bg-white text-[#dc2626] hover:bg-[#fef2f2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
