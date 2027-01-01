import { useState } from 'react';
import {
  CheckCircle2,
  ListChecks,
  Power,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  AI_FEATURE_CATALOG,
  type AiFeatureKey,
  type AiSettings,
  countActiveAiFeatures,
} from '../lib/aiSettings';

interface AdminAiSettingsPanelProps {
  aiSettings: AiSettings;
  adminEmail: string;
  onUpdateAiSettings: (next: AiSettings) => void;
}

export function AdminAiSettingsPanel({
  aiSettings,
  adminEmail,
  onUpdateAiSettings,
}: AdminAiSettingsPanelProps) {
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardDraft, setWizardDraft] = useState<Record<AiFeatureKey, boolean>>({
    screenshotExtraction: aiSettings.features.screenshotExtraction,
    lupaAssistant: aiSettings.features.lupaAssistant,
    legalAi: aiSettings.features.legalAi,
  });

  const activeCount = countActiveAiFeatures(aiSettings);

  const handleMasterChoice = (enabled: boolean) => {
    if (!enabled) {
      setWizardOpen(false);
      onUpdateAiSettings({
        masterEnabled: false,
        features: {
          screenshotExtraction: false,
          lupaAssistant: false,
          legalAi: false,
        },
        updatedAt: new Date().toISOString(),
        updatedBy: adminEmail || 'Admin',
      });
      return;
    }
    // Start guided SÍ / NO per-function questionnaire before turning features on
    setWizardDraft({
      screenshotExtraction: aiSettings.features.screenshotExtraction,
      lupaAssistant: aiSettings.features.lupaAssistant,
      legalAi: aiSettings.features.legalAi,
    });
    setWizardStep(0);
    setWizardOpen(true);
  };

  const handleFeatureToggle = (key: AiFeatureKey, enabled: boolean) => {
    onUpdateAiSettings({
      ...aiSettings,
      masterEnabled: true,
      features: {
        ...aiSettings.features,
        [key]: enabled,
      },
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail || 'Admin',
    });
  };

  const handleWizardAnswer = (choice: boolean) => {
    const currentFeature = AI_FEATURE_CATALOG[wizardStep];
    const nextDraft: Record<AiFeatureKey, boolean> = {
      ...wizardDraft,
      [currentFeature.key]: choice,
    };
    setWizardDraft(nextDraft);

    if (wizardStep < AI_FEATURE_CATALOG.length - 1) {
      setWizardStep(wizardStep + 1);
      return;
    }

    const anyEnabled = Object.values(nextDraft).some(Boolean);
    setWizardOpen(false);
    onUpdateAiSettings({
      masterEnabled: anyEnabled,
      features: nextDraft,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail || 'Admin',
    });
  };

  const currentWizardFeature = AI_FEATURE_CATALOG[wizardStep];

  return (
    <section
      data-testid="admin-ai-settings-panel"
      className="mt-4 rounded-xl border border-[#cbd5e1] bg-white p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles
              className={`h-4 w-4 shrink-0 ${
                aiSettings.masterEnabled ? 'text-[#0b7a4b]' : 'text-[#64748b]'
              }`}
              aria-hidden="true"
            />
            <h3 className="text-sm font-extrabold text-[#06143d]">
              Control de Inteligencia Artificial (IA)
            </h3>
            <span
              data-testid="admin-ai-status-badge"
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold uppercase ${
                aiSettings.masterEnabled && activeCount > 0
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {aiSettings.masterEnabled && activeCount > 0
                ? `Activa (${activeCount}/${AI_FEATURE_CATALOG.length})`
                : 'Desactivada'}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-[#0f2342]">
            ¿Quieres activar la IA en RastreaPisos?
          </p>
          <p className="mt-0.5 text-[11.5px] text-[#5c6f84]">
            {aiSettings.masterEnabled
              ? 'Solo se muestran y ejecutan las funciones donde hayas marcado SÍ.'
              : 'IA apagada: no se extraen datos de las pantallas/capturas de los anuncios al cargar imágenes y las funciones con IA permanecen ocultas para los usuarios.'}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {aiSettings.masterEnabled && activeCount > 0 && (
            <button
              type="button"
              data-testid="admin-ai-disable-all-btn"
              onClick={() => handleMasterChoice(false)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#be123c] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#9f1239]"
            >
              <Power className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Desactivar toda la IA</span>
            </button>
          )}
          <button
            type="button"
            data-testid="admin-ai-master-yes"
            onClick={() => handleMasterChoice(true)}
            aria-pressed={aiSettings.masterEnabled}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-4 text-xs font-extrabold transition-colors ${
              aiSettings.masterEnabled
                ? 'border-[#0b7a4b] bg-[#0b7a4b] text-white'
                : 'border-[#bbf7d0] bg-[#f0fdf4] text-[#065f46] hover:bg-[#dcfce7]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SÍ</span>
          </button>
          <button
            type="button"
            data-testid="admin-ai-master-no"
            onClick={() => handleMasterChoice(false)}
            aria-pressed={!aiSettings.masterEnabled}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-4 text-xs font-extrabold transition-colors ${
              !aiSettings.masterEnabled
                ? 'border-[#0f2342] bg-[#0f2342] text-white'
                : 'border-[#fecdd3] bg-[#fff1f2] text-[#9f1239] hover:bg-[#ffe4e6]'
            }`}
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>NO</span>
          </button>
        </div>
      </div>

      {/* Step-by-step guided question per AI function */}
      {wizardOpen && currentWizardFeature && (
        <div
          data-testid="admin-ai-wizard"
          className="mt-4 rounded-xl border border-[#fde68a] bg-[#fffbeb] p-4"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#92400e] uppercase">
            <span className="inline-flex items-center gap-1.5">
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              Pregunta {wizardStep + 1} de {AI_FEATURE_CATALOG.length}
            </span>
            <button
              type="button"
              onClick={() => setWizardOpen(false)}
              className="text-[11px] font-bold text-[#78350f] hover:underline"
            >
              Cancelar
            </button>
          </div>
          <p className="mt-2 text-sm font-extrabold text-[#06143d]">
            {currentWizardFeature.question}
          </p>
          <p className="mt-1 text-xs text-[#78350f]">
            {currentWizardFeature.description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid={`admin-ai-wizard-yes-${currentWizardFeature.key}`}
              onClick={() => handleWizardAnswer(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09643d]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SÍ, activar esta función</span>
            </button>
            <button
              type="button"
              data-testid={`admin-ai-wizard-no-${currentWizardFeature.key}`}
              onClick={() => handleWizardAnswer(false)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-extrabold text-[#334155] hover:bg-slate-50"
            >
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>NO, mantener oculta</span>
            </button>
          </div>
        </div>
      )}

      {/* Per-function SÍ / NO list when master IA is active */}
      {aiSettings.masterEnabled && !wizardOpen && (
        <div className="mt-3 space-y-2 border-t border-[#eef2f6] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold tracking-wide text-[#475569] uppercase">
              Activar o desactivar cada función de IA (SÍ / NO)
            </p>
            <button
              type="button"
              onClick={() => {
                setWizardDraft({ ...aiSettings.features });
                setWizardStep(0);
                setWizardOpen(true);
              }}
              className="text-[11px] font-bold text-[#0073b7] hover:underline"
            >
              Volver a preguntar una por una
            </button>
          </div>

          <div className="divide-y divide-[#eef2f6] rounded-xl border border-[#e2e8f0] bg-[#f8fafc]">
            {AI_FEATURE_CATALOG.map((item) => {
              const isOn = aiSettings.features[item.key] === true;
              return (
                <div
                  key={item.key}
                  className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-[#06143d]">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#5c6f84]">{item.description}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      data-testid={`admin-ai-feature-yes-${item.key}`}
                      onClick={() => handleFeatureToggle(item.key, true)}
                      aria-pressed={isOn}
                      className={`h-8 rounded-lg px-3 text-[11px] font-extrabold transition-colors ${
                        isOn
                          ? 'bg-[#0b7a4b] text-white'
                          : 'border border-[#cbd5e1] bg-white text-[#475569] hover:bg-emerald-50 hover:text-[#065f46]'
                      }`}
                    >
                      SÍ
                    </button>
                    <button
                      type="button"
                      data-testid={`admin-ai-feature-no-${item.key}`}
                      onClick={() => handleFeatureToggle(item.key, false)}
                      aria-pressed={!isOn}
                      className={`h-8 rounded-lg px-3 text-[11px] font-extrabold transition-colors ${
                        !isOn
                          ? 'bg-[#dc2626] text-white'
                          : 'border border-[#cbd5e1] bg-white text-[#475569] hover:bg-rose-50 hover:text-[#9f1239]'
                      }`}
                    >
                      NO
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!aiSettings.masterEnabled && !wizardOpen && (
        <p className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-[#f8fafc] px-3 py-2 text-[11px] font-medium text-[#475569]">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#64748b]" aria-hidden="true" />
          <span>
            Al pulsar <strong>SÍ</strong> te preguntaremos función por función (SÍ o NO) para que solo se active lo que tú autorices.
          </span>
        </p>
      )}
    </section>
  );
}
