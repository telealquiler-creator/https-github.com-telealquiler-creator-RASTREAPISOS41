import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calculator,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { AppView } from '../types';
import {
  CCAA_ITP_RATES,
  PROCEDURE_CATEGORY_LABELS,
  PROCEDURE_STATUS_LABELS,
  PROCEDURE_TEMPLATES,
  type ProcedureCategory,
  type ProcedureStatus,
  type ProcedureTemplate,
  type UserProcedureRecord,
  calculatePurchaseCostsEstimate,
  calculateRentalMoveInEstimate,
  createCustomProcedure,
  createProcedureFromTemplate,
  saveUserProcedures,
} from '../lib/realEstateProcedures';
import { SectionHelpButton } from './SectionHelpButton';

export interface RealEstateProceduresViewProps {
  userId?: string | null;
  records: UserProcedureRecord[];
  onChangeRecords: (next: UserProcedureRecord[]) => void;
  legalAiEnabled?: boolean;
  onNavigate: (view: AppView) => void;
  onBackToAccount: () => void;
  onBackToSearch: () => void;
  onOpenHelp?: () => void;
}

const STATUS_BADGE_CLASS: Record<ProcedureStatus, string> = {
  pendiente: 'bg-slate-100 text-slate-700',
  'en-curso': 'bg-[#eff6ff] text-[#0073b7]',
  completado: 'bg-[#ecfdf5] text-[#0b7a4b]',
};

export function RealEstateProceduresView({
  userId,
  records,
  onChangeRecords,
  legalAiEnabled = false,
  onNavigate,
  onBackToAccount,
  onBackToSearch,
  onOpenHelp,
}: RealEstateProceduresViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProcedureCategory>('all');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<ProcedureCategory>('alquiler');
  const [customRef, setCustomRef] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Calculator state
  const [calcMode, setCalcMode] = useState<'alquiler' | 'compra'>('alquiler');
  const [rentAmount, setRentAmount] = useState('950');
  const [depositMonths, setDepositMonths] = useState('1');
  const [extraMonths, setExtraMonths] = useState('1');
  const [purchasePrice, setPurchasePrice] = useState('220000');
  const [ccaaCode, setCcaaCode] = useState('madrid');
  const [isNewBuild, setIsNewBuild] = useState(false);

  const commit = (next: UserProcedureRecord[]) => {
    onChangeRecords(next);
    saveUserProcedures(userId, next);
  };

  const filteredTemplates = useMemo(
    () =>
      categoryFilter === 'all'
        ? PROCEDURE_TEMPLATES
        : PROCEDURE_TEMPLATES.filter((t) => t.category === categoryFilter),
    [categoryFilter]
  );

  const completedCount = useMemo(
    () => records.filter((r) => r.status === 'completado').length,
    [records]
  );
  const activeCount = useMemo(
    () => records.filter((r) => r.status !== 'completado').length,
    [records]
  );

  const handleStartTemplate = (template: ProcedureTemplate) => {
    const created = createProcedureFromTemplate(template);
    const next = [created, ...records];
    commit(next);
    setExpandedId(created.id);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const created = createCustomProcedure({
      title: customTitle,
      category: customCategory,
      listingRef: customRef,
      notes: customNotes,
    });
    commit([created, ...records]);
    setCustomTitle('');
    setCustomRef('');
    setCustomNotes('');
    setShowCustomForm(false);
    setExpandedId(created.id);
  };

  const handleToggleStep = (recordId: string, stepId: string) => {
    const next = records.map((rec) => {
      if (rec.id !== recordId) return rec;
      const steps = rec.steps.map((st) =>
        st.id === stepId ? { ...st, done: !st.done } : st
      );
      const allDone = steps.length > 0 && steps.every((s) => s.done);
      const anyDone = steps.some((s) => s.done);
      const status: ProcedureStatus = allDone
        ? 'completado'
        : anyDone
        ? 'en-curso'
        : 'pendiente';
      return {
        ...rec,
        steps,
        status,
        updatedAt: new Date().toISOString(),
      };
    });
    commit(next);
  };

  const handleChangeStatus = (recordId: string, status: ProcedureStatus) => {
    commit(
      records.map((rec) =>
        rec.id === recordId
          ? { ...rec, status, updatedAt: new Date().toISOString() }
          : rec
      )
    );
  };

  const handleChangeNotes = (recordId: string, notes: string) => {
    commit(
      records.map((rec) =>
        rec.id === recordId
          ? { ...rec, notes, updatedAt: new Date().toISOString() }
          : rec
      )
    );
  };

  const handleDeleteRecord = (recordId: string) => {
    commit(records.filter((rec) => rec.id !== recordId));
    if (expandedId === recordId) setExpandedId(null);
  };

  const rentalEstimate = calculateRentalMoveInEstimate({
    monthlyRent: Number(rentAmount) || 0,
    depositMonths: Number(depositMonths) || 0,
    additionalGuaranteeMonths: Number(extraMonths) || 0,
  });

  const selectedCcaa =
    CCAA_ITP_RATES.find((c) => c.code === ccaaCode) ?? CCAA_ITP_RATES[0];
  const purchaseEstimate = calculatePurchaseCostsEstimate({
    price: Number(purchasePrice) || 0,
    itpPct: selectedCcaa.itpPct,
    isNewBuild,
  });

  return (
    <section
      aria-label="Mis trámites inmobiliarios"
      data-testid="tramites-view"
      className="mx-auto max-w-6xl space-y-6 pb-10"
    >
      {/* Hero header */}
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-sm">
        <div className="bg-[#06143d] px-5 py-5 text-white sm:px-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onBackToAccount}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Volver a Mi cuenta</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToSearch}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ir al buscador</span>
                </button>
                <button
                  type="button"
                  data-testid="tramites-new-custom-btn"
                  onClick={() => setShowCustomForm((v) => !v)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#0e935b]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Nuevo trámite</span>
                </button>
                {onOpenHelp && (
                  <SectionHelpButton
                    tourId="tramites"
                    onClick={onOpenHelp}
                    label="Ver recorrido de Mis trámites"
                    className="border-white/30 bg-white text-[#06143d] hover:bg-[#eff6ff]"
                  />
                )}
              </div>
              <div className="flex items-center gap-3 pt-1">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b7a4b] text-white shadow-sm">
                  <Briefcase className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Mis trámites inmobiliarios
                  </h1>
                  <p className="mt-0.5 text-sm text-white/80">
                    Checklists guiados de alquiler, compraventa, hipoteca y suministros + calculadora de gastos.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-3">
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-center">
                <p className="font-mono text-lg font-extrabold text-white tabular-nums">
                  {activeCount}
                </p>
                <p className="text-[10.5px] font-semibold text-white/75">Activos</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-center">
                <p className="font-mono text-lg font-extrabold text-white tabular-nums">
                  {completedCount}
                </p>
                <p className="text-[10.5px] font-semibold text-white/75">Completados</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-center">
                <p className="font-mono text-lg font-extrabold text-white tabular-nums">
                  {PROCEDURE_TEMPLATES.length}
                </p>
                <p className="text-[10.5px] font-semibold text-white/75">Guías</p>
              </div>
            </div>
          </div>
        </div>

        {/* Custom procedure form */}
        {showCustomForm && (
          <form
            onSubmit={handleCreateCustom}
            data-testid="tramites-custom-form"
            className="border-t border-[#e2e8f0] bg-[#f8fafc] px-5 py-4 sm:px-7"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-[#06143d]">
                Añadir trámite personalizado
              </p>
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                aria-label="Cerrar formulario"
                className="rounded p-1 text-[#64748b] hover:bg-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Ej.: Revisar contrato de arras..."
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-medium text-[#0f2342] sm:col-span-2"
              />
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ProcedureCategory)}
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold text-[#0f2342]"
              >
                {(Object.keys(PROCEDURE_CATEGORY_LABELS) as ProcedureCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {PROCEDURE_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={customRef}
                onChange={(e) => setCustomRef(e.target.value)}
                placeholder="Ref. anuncio (opcional, ej.: RP-0124)"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-medium text-[#0f2342]"
              />
              <input
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Notas breves (opcional)"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-medium text-[#0f2342] sm:col-span-2"
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#475569]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-8 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#0e935b]"
              >
                Crear trámite
              </button>
            </div>
          </form>
        )}

        {/* Quick links to built-in legal/solvency tools */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-xs sm:px-7">
          <span className="font-bold text-[#64748b]">Accesos rápidos:</span>
          <button
            type="button"
            onClick={() => onNavigate('certificado')}
            className="inline-flex items-center gap-1 rounded-lg border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 py-1 font-bold text-[#0b7a4b] hover:bg-[#d1fae5]"
          >
            <span>Certificado de Solvencia</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="inline-flex items-center gap-1 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-1 font-bold text-[#0073b7] hover:bg-[#dbeafe]"
          >
            <span>FAQ´S legales (44)</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
          {legalAiEnabled && (
            <button
              type="button"
              onClick={() => onNavigate('asesoria-ia')}
              className="inline-flex items-center gap-1 rounded-lg border border-[#c7d2fe] bg-[#eef2ff] px-2.5 py-1 font-bold text-[#4338ca] hover:bg-[#e0e7ff]"
            >
              <span>Asesoría jurídica (IA)</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Active user dossiers */}
      {records.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-extrabold text-[#06143d]">
            Mis trámites en seguimiento ({records.length})
          </h2>
          <div className="space-y-3">
            {records.map((rec) => {
              const doneSteps = rec.steps.filter((s) => s.done).length;
              const pct = rec.steps.length
                ? Math.round((doneSteps / rec.steps.length) * 100)
                : 0;
              const isOpen = expandedId === rec.id;
              return (
                <article
                  key={rec.id}
                  data-testid={`tramite-record-${rec.id}`}
                  className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10.5px] font-extrabold ${STATUS_BADGE_CLASS[rec.status]}`}
                        >
                          {PROCEDURE_STATUS_LABELS[rec.status]}
                        </span>
                        <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 text-[10.5px] font-bold text-[#334155]">
                          {PROCEDURE_CATEGORY_LABELS[rec.category]}
                        </span>
                        {rec.listingRef && (
                          <span className="rounded-md bg-[#06143d] px-2 py-0.5 font-mono text-[10.5px] font-bold text-white">
                            {rec.listingRef}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-extrabold text-[#06143d]">
                        {rec.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-[#e2e8f0]">
                          <div
                            className="h-full rounded-full bg-[#0b7a4b] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[#475569] tabular-nums">
                          {doneSteps}/{rec.steps.length} pasos ({pct}%)
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Cambiar estado del trámite"
                        value={rec.status}
                        onChange={(e) =>
                          handleChangeStatus(rec.id, e.target.value as ProcedureStatus)
                        }
                        className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs font-bold text-[#0f2342]"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="en-curso">En curso</option>
                        <option value="completado">Completado</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : rec.id)}
                        className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#06143d] hover:border-[#0073b7]"
                      >
                        {isOpen ? 'Ocultar pasos' : 'Ver checklist'}
                      </button>
                      <button
                        type="button"
                        aria-label="Eliminar trámite"
                        onClick={() => handleDeleteRecord(rec.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#fecaca] bg-white text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-[#eef2f6] bg-[#f8fafc] px-4 py-4 sm:px-5">
                      <div className="space-y-2">
                        {rec.steps.map((step) => (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => handleToggleStep(rec.id, step.id)}
                            className="flex w-full items-start gap-2.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-left text-xs transition-colors hover:border-[#0073b7]"
                          >
                            {step.done ? (
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]"
                                aria-hidden="true"
                              />
                            ) : (
                              <Circle
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#94a3b8]"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={
                                step.done
                                  ? 'text-[#64748b] line-through'
                                  : 'font-medium text-[#0f2342]'
                              }
                            >
                              {step.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="mt-3">
                        <label className="mb-1 block text-[11px] font-bold text-[#475569]">
                          Notas y fechas clave
                        </label>
                        <textarea
                          rows={2}
                          value={rec.notes}
                          onChange={(e) => handleChangeNotes(rec.id, e.target.value)}
                          placeholder="Apunta citas, notaría, persona de contacto o importes..."
                          className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-xs text-[#0f2342]"
                        />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Template catalog + expense calculator grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#06143d]">
              Catálogo de trámites y checklists
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'alquiler', label: 'Alquiler' },
                  { id: 'compra', label: 'Compra' },
                  { id: 'financiacion', label: 'Hipoteca' },
                  { id: 'documentacion', label: 'Docs' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCategoryFilter(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                    categoryFilter === opt.id
                      ? 'bg-[#06143d] text-white'
                      : 'border border-[#dce3ec] bg-white text-[#475569] hover:border-[#0073b7]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredTemplates.map((tpl) => (
              <article
                key={tpl.id}
                data-testid={`tramite-template-${tpl.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[#dce3ec] bg-white p-4 shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-[#eff6ff] px-2 py-0.5 text-[10.5px] font-bold text-[#0073b7]">
                      {PROCEDURE_CATEGORY_LABELS[tpl.category]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#64748b]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {tpl.estimatedTime}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-extrabold text-[#06143d]">
                    {tpl.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5c6f84]">
                    {tpl.shortDesc}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0b7a4b]">
                    <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{tpl.costHint}</span>
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#eef2f6] pt-3">
                  <button
                    type="button"
                    data-testid={`start-tramite-${tpl.id}`}
                    onClick={() => handleStartTemplate(tpl)}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#06143d] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#163461]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Iniciar checklist</span>
                  </button>
                  {tpl.linkedView && (
                    <button
                      type="button"
                      onClick={() => onNavigate(tpl.linkedView!)}
                      className="inline-flex h-8 items-center rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0073b7] hover:bg-[#eff6ff]"
                    >
                      Abrir
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Sticky interactive calculator */}
        <aside className="h-fit rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff4d36] text-white">
              <Calculator className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-sm font-extrabold text-[#06143d]">
                Calculadora de gastos
              </h2>
              <p className="text-[11px] text-[#64748b]">Estimación orientativa España</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-[#dce3ec] bg-[#f8fafc] p-0.5">
            <button
              type="button"
              onClick={() => setCalcMode('alquiler')}
              className={`rounded-md py-1.5 text-xs font-extrabold ${
                calcMode === 'alquiler'
                  ? 'bg-[#06143d] text-white'
                  : 'text-[#475569]'
              }`}
            >
              Alquiler
            </button>
            <button
              type="button"
              onClick={() => setCalcMode('compra')}
              className={`rounded-md py-1.5 text-xs font-extrabold ${
                calcMode === 'compra'
                  ? 'bg-[#06143d] text-white'
                  : 'text-[#475569]'
              }`}
            >
              Compra
            </button>
          </div>

          {calcMode === 'alquiler' ? (
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-[#334155]">
                  Renta mensual (€)
                </label>
                <input
                  type="number"
                  min={0}
                  value={rentAmount}
                  onChange={(e) => setRentAmount(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono font-bold text-[#06143d]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-bold text-[#334155]">
                    Fianza (meses)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={depositMonths}
                    onChange={(e) => setDepositMonths(e.target.value)}
                    className="h-9 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono font-bold text-[#06143d]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#334155]">
                    Garantía extra
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={extraMonths}
                    onChange={(e) => setExtraMonths(e.target.value)}
                    className="h-9 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono font-bold text-[#06143d]"
                  />
                </div>
              </div>
              <div className="space-y-1.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
                <div className="flex justify-between">
                  <span className="text-[#475569]">Primer mes</span>
                  <strong className="font-mono tabular-nums">
                    {rentalEstimate.firstMonth.toLocaleString('es-ES')} €
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569]">Fianza legal</span>
                  <strong className="font-mono tabular-nums">
                    {rentalEstimate.legalDeposit.toLocaleString('es-ES')} €
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569]">Garantía adicional</span>
                  <strong className="font-mono tabular-nums">
                    {rentalEstimate.extraGuarantee.toLocaleString('es-ES')} €
                  </strong>
                </div>
                <div className="flex justify-between border-t border-[#cbd5e1] pt-2 text-sm font-extrabold text-[#0b7a4b]">
                  <span>Total entrada</span>
                  <span className="font-mono tabular-nums">
                    {rentalEstimate.totalMoveIn.toLocaleString('es-ES')} €
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-[#334155]">
                  Precio de compra (€)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono font-bold text-[#06143d]"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-[#334155]">
                  Comunidad Autónoma (ITP)
                </label>
                <select
                  value={ccaaCode}
                  onChange={(e) => setCcaaCode(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 font-semibold text-[#06143d]"
                >
                  {CCAA_ITP_RATES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#334155]">
                <input
                  type="checkbox"
                  checked={isNewBuild}
                  onChange={(e) => setIsNewBuild(e.target.checked)}
                  className="h-4 w-4 accent-[#06143d]"
                />
                <span>Obra nueva (IVA 10 % + AJD ~1,2 %)</span>
              </label>
              <div className="space-y-1.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
                <div className="flex justify-between">
                  <span className="text-[#475569]">
                    {isNewBuild ? 'IVA (10 %)' : `ITP (${selectedCcaa.itpPct} %)`}
                  </span>
                  <strong className="font-mono tabular-nums">
                    {purchaseEstimate.mainTax.toLocaleString('es-ES')} €
                  </strong>
                </div>
                {isNewBuild && (
                  <div className="flex justify-between">
                    <span className="text-[#475569]">AJD (estimado)</span>
                    <strong className="font-mono tabular-nums">
                      {purchaseEstimate.ajdTax.toLocaleString('es-ES')} €
                    </strong>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#475569]">Notaría + Registro + Gestoría</span>
                  <strong className="font-mono tabular-nums">
                    {(
                      purchaseEstimate.notaryEstimate +
                      purchaseEstimate.registryEstimate +
                      purchaseEstimate.agencyGestoriaEstimate
                    ).toLocaleString('es-ES')}{' '}
                    €
                  </strong>
                </div>
                <div className="flex justify-between border-t border-[#cbd5e1] pt-2 text-xs font-extrabold text-[#0073b7]">
                  <span>Total gastos e impuestos</span>
                  <span className="font-mono tabular-nums">
                    {purchaseEstimate.totalTaxesAndFees.toLocaleString('es-ES')} €
                  </span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#06143d]">
                  <span>Total necesario</span>
                  <span className="font-mono tabular-nums">
                    {purchaseEstimate.totalNeeded.toLocaleString('es-ES')} €
                  </span>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
