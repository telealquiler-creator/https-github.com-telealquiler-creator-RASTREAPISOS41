import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Languages,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  LANGUAGE_EASTER_EGG_CARDS,
  formatLanguagePopupIntervalLabel,
  type LanguagePopupIntervalUnit,
  type LanguagePopupSettings,
} from '../lib/languageEasterEggs';
import { FlagBadge } from './LanguageSwitcher';

interface AdminLanguagePopupsPanelProps {
  settings: LanguagePopupSettings;
  adminEmail: string;
  userMutedLocal: boolean;
  onUpdateSettings: (next: LanguagePopupSettings) => void;
  onTestPopup: (cardId?: string | null) => void;
  onUnmuteLocal: () => void;
}

export function AdminLanguagePopupsPanel({
  settings,
  adminEmail,
  userMutedLocal,
  onUpdateSettings,
  onTestPopup,
  onUnmuteLocal,
}: AdminLanguagePopupsPanelProps) {
  const [selectedTestCardId, setSelectedTestCardId] = useState<string>('ee-klingon');

  const patchSettings = (patch: Partial<LanguagePopupSettings>) => {
    onUpdateSettings({
      ...settings,
      ...patch,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail || 'Admin',
    });
  };

  const intervalLabel = formatLanguagePopupIntervalLabel(settings);

  return (
    <section
      data-testid="admin-language-popups-panel"
      className="mt-4 rounded-xl border border-[#cbd5e1] bg-white p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Languages
              className={`h-4 w-4 shrink-0 ${
                settings.enabled ? 'text-[#0284c7]' : 'text-[#64748b]'
              }`}
              aria-hidden="true"
            />
            <h3 className="text-sm font-extrabold text-[#06143d]">
              Mensajes emergentes de idiomas (Huevo de Pascua)
            </h3>
            <span
              data-testid="admin-lang-popups-status-badge"
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold uppercase ${
                settings.enabled
                  ? 'bg-sky-50 text-sky-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {settings.enabled ? intervalLabel : 'Desactivados'}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Muestra avisos con humor reutilizando las banderas ya creadas (sin coste de IA ni imágenes extra):
            <em> «Se acaba de registrar un Klingon»</em>, <em>«Un Señor del Tiempo acaba de entrar»</em>,
            <em> «Se ha registrado un seguidor de Juego de Tronos»</em>, etc., con botones para
            <strong> probar</strong>, <strong>deshacer</strong> y <strong>desactivar</strong>.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            data-testid="admin-lang-popups-yes"
            onClick={() => patchSettings({ enabled: true })}
            aria-pressed={settings.enabled}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-4 text-xs font-extrabold transition-colors ${
              settings.enabled
                ? 'border-[#0284c7] bg-[#0284c7] text-white'
                : 'border-[#bae6fd] bg-[#f0f9ff] text-[#0369a1] hover:bg-[#e0f2fe]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SÍ</span>
          </button>
          <button
            type="button"
            data-testid="admin-lang-popups-no"
            onClick={() => patchSettings({ enabled: false })}
            aria-pressed={!settings.enabled}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-4 text-xs font-extrabold transition-colors ${
              !settings.enabled
                ? 'border-[#0f2342] bg-[#0f2342] text-white'
                : 'border-[#fecdd3] bg-[#fff1f2] text-[#9f1239] hover:bg-[#ffe4e6]'
            }`}
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>NO</span>
          </button>
        </div>
      </div>

      {/* Frequency controls */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="lang-popup-interval-value"
            className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
          >
            <Clock className="h-3.5 w-3.5 text-[#0284c7]" aria-hidden="true" />
            <span>Mostrar cada</span>
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              id="lang-popup-interval-value"
              data-testid="lang-popup-interval-value"
              type="number"
              min={settings.intervalUnit === 'seconds' ? 5 : 1}
              max={
                settings.intervalUnit === 'hours'
                  ? 168
                  : settings.intervalUnit === 'minutes'
                  ? 720
                  : 3600
              }
              value={settings.intervalValue}
              onChange={(e) => {
                const raw = Number(e.target.value);
                if (!Number.isFinite(raw)) return;
                patchSettings({ intervalValue: raw });
              }}
              className="h-9 w-20 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0284c7] focus:outline-none"
            />
            <select
              data-testid="lang-popup-interval-unit"
              value={settings.intervalUnit}
              onChange={(e) => {
                const unit = e.target.value as LanguagePopupIntervalUnit;
                patchSettings({
                  intervalUnit: unit,
                  intervalValue:
                    unit === 'seconds'
                      ? Math.max(5, settings.intervalValue)
                      : Math.max(1, Math.min(unit === 'hours' ? 168 : 720, settings.intervalValue)),
                });
              }}
              aria-label="Unidad de tiempo para los mensajes emergentes"
              className="h-9 flex-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#06143d] focus:border-[#0284c7] focus:outline-none"
            >
              <option value="seconds">segundos</option>
              <option value="minutes">minutos</option>
              <option value="hours">horas</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="lang-popup-initial-delay"
            className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
          >
            Primer aviso al entrar (seg)
          </label>
          <input
            id="lang-popup-initial-delay"
            type="number"
            min={1}
            max={300}
            value={settings.initialDelaySeconds}
            onChange={(e) => {
              const raw = Number(e.target.value);
              if (!Number.isFinite(raw)) return;
              patchSettings({ initialDelaySeconds: raw });
            }}
            className="mt-1.5 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0284c7] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="lang-popup-display-seconds"
            className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
          >
            Tiempo visible (seg)
          </label>
          <input
            id="lang-popup-display-seconds"
            type="number"
            min={4}
            max={60}
            value={settings.displaySeconds}
            onChange={(e) => {
              const raw = Number(e.target.value);
              if (!Number.isFinite(raw)) return;
              patchSettings({ displaySeconds: raw });
            }}
            className="mt-1.5 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0284c7] focus:outline-none"
          />
        </div>
      </div>

      {/* Mix inside Freemium promo banner toggle */}
      <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-2.5 transition-colors hover:bg-[#f8fafc]">
        <input
          type="checkbox"
          data-testid="lang-popup-mix-promo-checkbox"
          checked={settings.includeInPromoBanner}
          onChange={(e) => patchSettings({ includeInPromoBanner: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-[#cbd5e1] text-[#0284c7] focus:ring-[#0284c7]"
        />
        <span className="text-xs leading-snug text-[#334155]">
          <strong className="text-[#06143d]">
            Mezclar también en los mensajes emergentes de compra (Freemium):
          </strong>{' '}
          cuando a un usuario Freemium le salten los avisos para pasar a Premium, se intercalarán también estos mensajes de Klingon, Alto Valyrio, Doctor Who, etc. con botón «Ver» y «Deshacer».
        </span>
      </label>

      {/* Preview row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#eef2f6] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedTestCardId}
            onChange={(e) => setSelectedTestCardId(e.target.value)}
            aria-label="Elegir mensaje de prueba"
            className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold text-[#0f2342]"
          >
            <option value="">Aleatorio ({LANGUAGE_EASTER_EGG_CARDS.length} idiomas)</option>
            {LANGUAGE_EASTER_EGG_CARDS.map((card) => (
              <option key={card.id} value={card.id}>
                {card.ctaLabel} — {card.headline}
              </option>
            ))}
          </select>
          <button
            type="button"
            data-testid="admin-lang-popups-test-btn"
            onClick={() => onTestPopup(selectedTestCardId || null)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0284c7] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#0369a1]"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Probar mensaje ahora</span>
          </button>
        </div>

        {userMutedLocal && (
          <button
            type="button"
            onClick={onUnmuteLocal}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#0f2342] hover:bg-[#f1f5f9]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a activarlos en este navegador</span>
          </button>
        )}
      </div>

      {/* Compact preview strip of featured flags */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {LANGUAGE_EASTER_EGG_CARDS.slice(0, 8).map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => {
              setSelectedTestCardId(card.id);
              onTestPopup(card.id);
            }}
            title={card.headline}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2 py-1 text-[11px] font-semibold text-[#334155] transition-colors hover:border-[#0284c7] hover:bg-[#f0f9ff]"
          >
            <FlagBadge flagCode={card.flagCode} label={card.ctaLabel} size="xs" />
            <span>{card.ctaLabel.replace(/^Ver (en |como )/, '')}</span>
          </button>
        ))}
        <span className="text-[11px] text-[#64748b]">
          y {LANGUAGE_EASTER_EGG_CARDS.length - 8} más
        </span>
      </div>
    </section>
  );
}
