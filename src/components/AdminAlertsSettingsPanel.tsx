import { useState } from 'react';
import { Bell, Calculator, CheckCircle2, Info, Mail, XCircle } from 'lucide-react';
import {
  type AlertSettings,
  estimateMonthlyAlertEmailCost,
} from '../lib/alerts';

interface AdminAlertsSettingsPanelProps {
  alertSettings: AlertSettings;
  adminEmail: string;
  totalAlertsCount: number;
  activeAlertsCount: number;
  onUpdateAlertSettings: (next: AlertSettings) => void;
}

const PRESET_VOLUMES = [1000, 3000, 10000, 50000];

export function AdminAlertsSettingsPanel({
  alertSettings,
  adminEmail,
  totalAlertsCount,
  activeAlertsCount,
  onUpdateAlertSettings,
}: AdminAlertsSettingsPanelProps) {
  const [monthlyEmails, setMonthlyEmails] = useState<number>(3000);
  const [showCalculator, setShowCalculator] = useState<boolean>(true);

  const estimate = estimateMonthlyAlertEmailCost(monthlyEmails);

  const handleToggle = (enabled: boolean) => {
    onUpdateAlertSettings({
      enabled,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail || 'Admin',
    });
  };

  return (
    <section
      data-testid="admin-alerts-settings-panel"
      className="mt-4 rounded-xl border border-[#cbd5e1] bg-white p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Bell
              className={`h-4 w-4 shrink-0 ${
                alertSettings.enabled ? 'text-[#0b7a4b]' : 'text-[#64748b]'
              }`}
              aria-hidden="true"
            />
            <h3 className="text-sm font-extrabold text-[#06143d]">
              Alertas por correo para usuarios Premium
            </h3>
            <span
              data-testid="admin-alerts-status-badge"
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold uppercase ${
                alertSettings.enabled
                  ? 'bg-[#e6f7ee] text-[#0b7a4b]'
                  : 'bg-[#f1f5f9] text-[#475569]'
              }`}
            >
              {alertSettings.enabled ? 'ACTIVADAS' : 'DESACTIVADAS'}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Activadas por defecto como ventaja del plan Premium (el cruce de filtros cuesta{' '}
            <strong className="text-[#06143d]">0 €</strong>). Puedes activarlas o
            desactivarlas globalmente aquí y por usuario dentro de su ficha.{' '}
            <span className="font-semibold text-[#06143d]">
              ({activeAlertsCount} activa{activeAlertsCount === 1 ? '' : 's'} de{' '}
              {totalAlertsCount} guardada{totalAlertsCount === 1 ? '' : 's'})
            </span>
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="admin-alerts-toggle-on"
            aria-pressed={alertSettings.enabled}
            onClick={() => handleToggle(true)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-extrabold transition-colors ${
              alertSettings.enabled
                ? 'border-[#0b7a4b] bg-[#0b7a4b] text-white'
                : 'border-[#cbd5e1] bg-white text-[#334155] hover:bg-[#f8fafc]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SÍ, activar</span>
          </button>
          <button
            type="button"
            data-testid="admin-alerts-toggle-off"
            aria-pressed={!alertSettings.enabled}
            onClick={() => handleToggle(false)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-extrabold transition-colors ${
              !alertSettings.enabled
                ? 'border-[#dc2626] bg-[#dc2626] text-white'
                : 'border-[#cbd5e1] bg-white text-[#334155] hover:bg-[#f8fafc]'
            }`}
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>NO, desactivar</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCalculator((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-bold text-[#0f2342] hover:bg-[#eef2f6]"
          >
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showCalculator ? 'Ocultar coste' : 'Ver coste'}</span>
          </button>
        </div>
      </div>

      {showCalculator && (
        <div
          data-testid="admin-alerts-cost-calculator"
          className="mt-3.5 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#06143d]">
              <Mail className="h-3.5 w-3.5 text-[#1d4ed8]" aria-hidden="true" />
              <span>Estimación de coste mensual de envío</span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_VOLUMES.map((vol) => (
                <button
                  key={vol}
                  type="button"
                  onClick={() => setMonthlyEmails(vol)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-bold tabular-nums transition-colors ${
                    monthlyEmails === vol
                      ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]'
                      : 'border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f1f5f9]'
                  }`}
                >
                  {vol.toLocaleString('es-ES')}/mes
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block rounded-lg border border-[#e2e8f0] bg-white px-3 py-2">
              <span className="text-[10.5px] font-bold text-[#64748b] uppercase">
                Correos estimados / mes
              </span>
              <input
                type="number"
                min={0}
                step={500}
                value={monthlyEmails}
                onChange={(e) => setMonthlyEmails(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full rounded border border-[#cbd5e1] px-2 py-1 text-sm font-extrabold text-[#06143d] tabular-nums"
              />
            </label>

            <div className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-2">
              <p className="text-[10.5px] font-bold text-[#64748b] uppercase">
                Cruce y alertas en app
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#0b7a4b] tabular-nums">
                0 €
              </p>
              <p className="text-[10.5px] text-[#64748b]">Sin coste de base de datos</p>
            </div>

            <div className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-2">
              <p className="text-[10.5px] font-bold text-[#64748b] uppercase">
                Cupo gratuito típico
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#06143d] tabular-nums">
                {estimate.freeTierAllowance.toLocaleString('es-ES')}
              </p>
              <p className="text-[10.5px] text-[#64748b]">
                ~100 correos/día (Resend / Brevo)
              </p>
            </div>

            <div className="rounded-lg border border-[#e2e8f0] bg-white px-3 py-2">
              <p className="text-[10.5px] font-bold text-[#64748b] uppercase">
                Coste estimado / mes
              </p>
              <p
                className={`mt-1 text-lg font-extrabold tabular-nums ${
                  estimate.fitsInFreeTier ? 'text-[#0b7a4b]' : 'text-[#1d4ed8]'
                }`}
              >
                {estimate.fitsInFreeTier
                  ? '0 €'
                  : `${estimate.estimatedLowEur.toLocaleString('es-ES')} € – ${estimate.estimatedHighEur.toLocaleString('es-ES')} €`}
              </p>
              <p className="text-[10.5px] text-[#64748b]">
                {estimate.fitsInFreeTier
                  ? 'Entra en el plan gratuito'
                  : `${estimate.extraEmails.toLocaleString('es-ES')} extra (~0,10 €–1 € / 1.000)`}
              </p>
            </div>
          </div>

          <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-[#475569]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748b]" aria-hidden="true" />
            <span>
              Nota: El guardado y el cruce de coincidencias ya funcionan en la app. Para que los
              correos salgan realmente a las bandejas de entrada hace falta conectar una clave de
              un proveedor de correo (Resend, Brevo o SMTP) en el servidor.
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
