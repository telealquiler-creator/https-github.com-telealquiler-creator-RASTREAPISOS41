import { useMemo, useState } from 'react';
import {
  CheckSquare,
  FilePlus2,
  RotateCcw,
  Search,
  Square,
} from 'lucide-react';
import {
  CHECKLIST_GROUPS,
  computeChecklistProgress,
  getCategoryMeta,
} from '../lib/contractsChecklists';
import type {
  ChecklistOperationId,
  ContractTemplateId,
} from '../lib/contractsTypes';

interface ContractsChecklistsTabProps {
  checked: Record<string, boolean>;
  notes: Record<string, string>;
  onToggleItem: (itemId: string) => void;
  onChangeNote: (itemId: string, note: string) => void;
  onResetGroup: (groupId: ChecklistOperationId) => void;
  onOpenGenerator: (templateId: ContractTemplateId) => void;
}

const WHO_LABELS: Record<string, string> = {
  propietario: 'Propietario',
  comprador: 'Comprador',
  inquilino: 'Inquilino',
  solicitante: 'Solicitante',
  agencia: 'Agencia',
  banco: 'Banco / tasadora',
};

export function ContractsChecklistsTab({
  checked,
  notes,
  onToggleItem,
  onChangeNote,
  onResetGroup,
  onOpenGenerator,
}: ContractsChecklistsTabProps) {
  const [activeGroupId, setActiveGroupId] = useState<ChecklistOperationId>('venta');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'all' | 'required' | 'pending'>('all');

  const activeGroup =
    CHECKLIST_GROUPS.find((g) => g.id === activeGroupId) ?? CHECKLIST_GROUPS[0];
  const progress = computeChecklistProgress(activeGroup, checked);

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeGroup.items.filter((item) => {
      if (mode === 'required' && !item.required) return false;
      if (mode === 'pending' && checked[item.id]) return false;
      if (!q) return true;
      return `${item.label} ${item.detail} ${WHO_LABELS[item.who] ?? ''}`.toLowerCase().includes(q);
    });
  }, [activeGroup, checked, mode, query]);

  return (
    <div className="space-y-5" data-testid="contracts-checklists-tab">
      {/* Operation selector */}
      <div className="flex flex-wrap gap-2">
        {CHECKLIST_GROUPS.map((group) => {
          const p = computeChecklistProgress(group, checked);
          const isActive = group.id === activeGroup.id;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => setActiveGroupId(group.id)}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors ${
                isActive
                  ? 'border-[#0f2342] bg-[#0f2342] text-white'
                  : 'border-[#dce3ec] bg-white text-[#0f2342] hover:border-[#0f2342]/40'
              }`}
            >
              <span>{group.shortTitle}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-white/80' : 'text-[#64748b]'
                }`}
              >
                {p.completed}/{p.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Progress & action header */}
      <div className="rounded-2xl border border-[#dce3ec] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-lg font-extrabold text-[#06143d]">
              {activeGroup.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4f6278]">
              {activeGroup.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenGenerator(activeGroup.templateId)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28]"
            >
              <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Generar hoja de solicitud</span>
            </button>
            <button
              type="button"
              onClick={() => onResetGroup(activeGroup.id)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#4f6278] hover:bg-[#f4f6f9]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-bold text-[#0f2342]">
              Progreso: <span className="font-mono tabular-nums">{progress.completed}</span> de{' '}
              <span className="font-mono tabular-nums">{progress.total}</span> documentos
              <span className="mx-2 text-[#cbd5e1]">·</span>
              Obligatorios:{' '}
              <span className="font-mono tabular-nums">
                {progress.requiredDone}/{progress.requiredTotal}
              </span>
            </span>
            <span className="font-mono font-extrabold text-[#0b7a4b] tabular-nums">
              {progress.percent}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
            <div
              className="h-full rounded-full bg-[#0b7a4b] transition-all duration-300"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar documentos de esta lista…"
              className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] pr-3 pl-8 text-xs text-[#0f2342] focus:border-[#0f2342] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="inline-flex rounded-lg border border-[#dce3ec] bg-[#f4f6f9] p-0.5">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'required', label: 'Obligatorios' },
              { id: 'pending', label: 'Pendientes' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id as 'all' | 'required' | 'pending')}
                className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                  mode === opt.id
                    ? 'bg-white text-[#0f2342] shadow-sm'
                    : 'text-[#64748b] hover:text-[#0f2342]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Checklist items */}
      <div className="divide-y divide-[#e2e8f0] overflow-hidden rounded-2xl border border-[#dce3ec] bg-white">
        {visibleItems.length === 0 ? (
          <div className="p-8 text-center text-xs font-semibold text-[#64748b]">
            No hay documentos pendientes que coincidan con el filtro seleccionado.
          </div>
        ) : (
          visibleItems.map((item) => {
            const isChecked = Boolean(checked[item.id]);
            const cat = getCategoryMeta(item.category);
            return (
              <div
                key={item.id}
                className={`flex flex-col gap-2.5 p-4 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                  isChecked ? 'bg-[#f0fdf4]/60' : 'hover:bg-[#f8fafc]'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    aria-label={item.label}
                    onClick={() => onToggleItem(item.id)}
                    className="mt-0.5 shrink-0 text-[#0f2342] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c7ed6]"
                  >
                    {isChecked ? (
                      <CheckSquare className="h-5 w-5 text-[#0b7a4b]" aria-hidden="true" />
                    ) : (
                      <Square className="h-5 w-5 text-[#94a3b8]" aria-hidden="true" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-bold leading-snug ${
                        isChecked ? 'text-[#0b7a4b] line-through' : 'text-[#06143d]'
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4f6278]">
                      {item.detail}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#64748b]">
                      <span>{item.required ? 'Obligatorio' : 'Según caso / recomendado'}</span>
                      <span aria-hidden="true">·</span>
                      <span>Aporta: {WHO_LABELS[item.who] ?? item.who}</span>
                      <span aria-hidden="true">·</span>
                      <span>{cat.shortLabel}</span>
                    </p>
                  </div>
                </div>
                <div className="w-full sm:w-56">
                  <input
                    value={notes[item.id] ?? ''}
                    onChange={(e) => onChangeNote(item.id, e.target.value)}
                    placeholder="Añadir nota (ej. pedido el 12/01)…"
                    aria-label={`Nota para ${item.label}`}
                    className="h-8 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs text-[#0f2342] placeholder:text-[#94a3b8] focus:border-[#0f2342] focus:outline-none"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
