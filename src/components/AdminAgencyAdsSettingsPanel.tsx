import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Megaphone,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { AgencyMicrositeConfig } from '../lib/agencyMicrosite';
import {
  AGENCY_AD_VARIANTS,
  normalizeEveryNListings,
  resolveAgencyAdSlot,
  type AgencyAdsSettings,
} from '../lib/agencyAds';
import { RecommendedAgencyBanner } from './RecommendedAgencyBanner';

interface AdminAgencyAdsSettingsPanelProps {
  agencyAdsSettings: AgencyAdsSettings;
  agencies: ReadonlyArray<AgencyMicrositeConfig>;
  adminEmail: string;
  onUpdateAgencyAdsSettings: (next: AgencyAdsSettings) => void;
  onOpenAgencyMicrosite?: (slug: string) => void;
}

const FREQUENCY_PRESETS = [4, 5, 6, 8, 10, 12];

export function AdminAgencyAdsSettingsPanel({
  agencyAdsSettings,
  agencies,
  adminEmail,
  onUpdateAgencyAdsSettings,
  onOpenAgencyMicrosite,
}: AdminAgencyAdsSettingsPanelProps) {
  const [previewOffset, setPreviewOffset] = useState(0);
  const [showPreview, setShowPreview] = useState(true);

  const patchSettings = (patch: Partial<AgencyAdsSettings>) => {
    onUpdateAgencyAdsSettings({
      ...agencyAdsSettings,
      ...patch,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail || 'Admin',
    });
  };

  const previewSlots = useMemo(() => {
    if (agencies.length === 0) return [];
    const safeSettings: AgencyAdsSettings = {
      ...agencyAdsSettings,
      enabled: true,
    };
    return [0, 1, 2]
      .map((slotIdx) =>
        resolveAgencyAdSlot(slotIdx, agencies, safeSettings, previewOffset)
      )
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, [agencies, agencyAdsSettings, previewOffset]);

  const activeAgenciesCount = agencies.length;

  return (
    <section
      data-testid="admin-agency-ads-settings-panel"
      className="mt-4 rounded-xl border border-[#cbd5e1] bg-white p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Megaphone
              className={`h-4 w-4 shrink-0 ${
                agencyAdsSettings.enabled ? 'text-[#b45309]' : 'text-[#64748b]'
              }`}
              aria-hidden="true"
            />
            <h3 className="text-sm font-extrabold text-[#06143d]">
              Publicidad de agencias en los listados
            </h3>
            <span
              data-testid="admin-agency-ads-status-badge"
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold uppercase ${
                agencyAdsSettings.enabled
                  ? 'bg-[#fef3c7] text-[#92400e]'
                  : 'bg-[#f1f5f9] text-[#475569]'
              }`}
            >
              {agencyAdsSettings.enabled
                ? `CADA ${agencyAdsSettings.everyNListings} ANUNCIOS`
                : 'DESACTIVADA'}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Inserta anuncios de agencias cada{' '}
            <strong className="text-[#06143d]">
              {agencyAdsSettings.everyNListings} anuncios
            </strong>{' '}
            en Lista 1, Lista 2 y Lista 3.{' '}
            {activeAgenciesCount === 1 ? (
              <>
                Ahora mismo solo hay <strong className="text-[#06143d]">1 agencia</strong> (
                <strong className="text-[#06143d]">{agencies[0]?.name}</strong>), por eso
                rotamos <strong className="text-[#06143d]">{AGENCY_AD_VARIANTS.length} anuncios distintos</strong>{' '}
                (titulares, colores y botones) para evitar el «efecto invisible».
              </>
            ) : (
              <>
                Agencias activas en rotación:{' '}
                <strong className="text-[#06143d]">{activeAgenciesCount}</strong>.
              </>
            )}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="admin-agency-ads-toggle-on"
            aria-pressed={agencyAdsSettings.enabled}
            onClick={() => patchSettings({ enabled: true })}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-extrabold transition-colors ${
              agencyAdsSettings.enabled
                ? 'border-[#0b7a4b] bg-[#0b7a4b] text-white'
                : 'border-[#cbd5e1] bg-white text-[#334155] hover:bg-[#f8fafc]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SÍ, mostrar</span>
          </button>
          <button
            type="button"
            data-testid="admin-agency-ads-toggle-off"
            aria-pressed={!agencyAdsSettings.enabled}
            onClick={() => patchSettings({ enabled: false })}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-extrabold transition-colors ${
              !agencyAdsSettings.enabled
                ? 'border-[#dc2626] bg-[#dc2626] text-white'
                : 'border-[#cbd5e1] bg-white text-[#334155] hover:bg-[#f8fafc]'
            }`}
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>NO, ocultar</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-bold text-[#0f2342] hover:bg-[#eef2f6]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showPreview ? 'Ocultar vista previa' : 'Ver anuncios'}</span>
          </button>
        </div>
      </div>

      {/* Frequency + Anti-invisibility controls */}
      <div className="mt-3.5 grid gap-3 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3.5 lg:grid-cols-2">
        <div>
          <label
            htmlFor="admin-agency-ads-every-n"
            className="block text-[11px] font-extrabold tracking-wide text-[#0f2342] uppercase"
          >
            Mostrar publicidad cada X anuncios
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {FREQUENCY_PRESETS.map((n) => {
              const active = agencyAdsSettings.everyNListings === n;
              return (
                <button
                  key={n}
                  type="button"
                  data-testid={`admin-agency-ads-preset-${n}`}
                  onClick={() => patchSettings({ everyNListings: n })}
                  className={`h-8 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ${
                    active
                      ? 'border-[#0f2342] bg-[#0f2342] text-white'
                      : 'border-[#cbd5e1] bg-white text-[#334155] hover:border-[#0f2342]'
                  }`}
                >
                  Cada {n}
                </button>
              );
            })}
            <input
              id="admin-agency-ads-every-n"
              data-testid="admin-agency-ads-every-n-input"
              type="number"
              min={1}
              max={50}
              value={agencyAdsSettings.everyNListings}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === '') return;
                patchSettings({ everyNListings: normalizeEveryNListings(raw) });
              }}
              aria-label="Cada cuántos anuncios mostrar publicidad"
              className="h-8 w-16 rounded-lg border border-[#cbd5e1] bg-white px-2 text-center text-xs font-extrabold text-[#06143d] tabular-nums focus:border-[#0f2342] focus:outline-none"
            />
          </div>
          <p className="mt-1.5 text-[11px] text-[#64748b]">
            Recomendado entre 5 y 8 anuncios para mantener visibilidad sin saturar la lectura.
          </p>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-lg border border-[#e2e8f0] bg-white p-3">
          <div className="flex items-start gap-2.5">
            <Sparkles
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                agencyAdsSettings.avoidInvisibilityEffect
                  ? 'text-[#b45309]'
                  : 'text-[#94a3b8]'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#06143d]">
                Anuncios diferentes (anti «efecto invisible»)
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#475569]">
                Aunque solo esté INVERSIMEDIA, cada banner cambia titular («Descubre la mejor
                agencia…», «La inmobiliaria mejor valorada…»), tono claro/oscuro y botón.
              </p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 self-start text-xs font-bold text-[#0f2342]">
            <input
              type="checkbox"
              data-testid="admin-agency-ads-rotate-checkbox"
              checked={agencyAdsSettings.avoidInvisibilityEffect}
              onChange={(e) =>
                patchSettings({ avoidInvisibilityEffect: e.target.checked })
              }
              className="h-4 w-4 rounded border-[#9aa9bc] accent-[#0f2342]"
            />
            <span>Rotar diseños y mensajes automáticamente</span>
          </label>
        </div>
      </div>

      {/* Live rotating preview */}
      {showPreview && previewSlots.length > 0 && (
        <div
          data-testid="admin-agency-ads-preview"
          className="mt-3.5 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3.5"
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold tracking-wide text-[#0f2342] uppercase">
              Vista previa de los próximos anuncios en rotación
            </p>
            <button
              type="button"
              data-testid="admin-agency-ads-next-preview"
              onClick={() =>
                setPreviewOffset((prev) => (prev + 3) % AGENCY_AD_VARIANTS.length)
              }
              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#0f2342] hover:bg-[#eef2f6]"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>Ver otros diseños</span>
            </button>
          </div>
          <div className="space-y-1">
            {previewSlots.map((slot) => (
              <RecommendedAgencyBanner
                key={`${slot.slotNumber}-${slot.variant.id}`}
                agency={slot.agency}
                variant={slot.variant}
                onOpenMicrosite={(slug) => onOpenAgencyMicrosite?.(slug)}
                onDismiss={() => {}}
                showDismissButton={false}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
