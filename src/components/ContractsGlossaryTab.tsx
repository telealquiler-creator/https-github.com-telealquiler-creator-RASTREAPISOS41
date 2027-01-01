import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  Search,
} from 'lucide-react';
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_ENTRIES,
  REQUIREMENT_LEVEL_LABELS,
  searchGlossary,
} from '../lib/contractsGlossary';
import type {
  ChecklistOperationId,
  ContractTemplateId,
  GlossaryCategoryId,
  LegalRequirementLevel,
} from '../lib/contractsTypes';

interface ContractsGlossaryTabProps {
  onOpenGenerator: (templateId: ContractTemplateId) => void;
}

const OP_LABELS: Record<ChecklistOperationId, string> = {
  venta: 'Venta',
  compra: 'Compra',
  alquiler_vivienda: 'Alquiler vivienda',
  alquiler_habitacion: 'Alquiler habitación',
  hipoteca: 'Hipoteca',
};

export function ContractsGlossaryTab({ onOpenGenerator }: ContractsGlossaryTabProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryCategoryId | 'all'>('all');
  const [operation, setOperation] = useState<ChecklistOperationId | 'all'>('all');
  const [requirement, setRequirement] = useState<LegalRequirementLevel | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(GLOSSARY_ENTRIES[0]?.id ?? null);

  const results = useMemo(
    () => searchGlossary(query, { category, operation, requirement }),
    [query, category, operation, requirement]
  );

  return (
    <div className="space-y-5" data-testid="contracts-glossary-tab">
      {/* Search and filters */}
      <div className="rounded-2xl border border-[#dce3ec] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#06143d]">
              Glosario completo de documentos inmobiliarios (España)
            </h2>
            <p className="mt-0.5 text-xs text-[#4f6278]">
              Catálogo técnico con base legal, emisor, vigencia, qué comprobar antes de firmar y alertas prácticas.
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-[#0f2342] tabular-nums">
            {results.length} de {GLOSSARY_ENTRIES.length} documentos
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="glossary-search-input"
              placeholder="Buscar: nota simple, IRAV, FEIN, arras, IBI, CEE, plusvalía…"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] pr-3 pl-9 text-sm text-[#0f2342] focus:border-[#0f2342] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={operation}
              onChange={(e) => setOperation(e.target.value as ChecklistOperationId | 'all')}
              aria-label="Filtrar por operación"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
            >
              <option value="all">Todas las operaciones</option>
              {(Object.keys(OP_LABELS) as ChecklistOperationId[]).map((op) => (
                <option key={op} value={op}>
                  {OP_LABELS[op]}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={requirement}
              onChange={(e) => setRequirement(e.target.value as LegalRequirementLevel | 'all')}
              aria-label="Filtrar por carácter legal"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold text-[#0f2342] focus:border-[#0f2342] focus:outline-none"
            >
              <option value="all">Cualquier carácter</option>
              <option value="obligatorio_ley">Obligatorio por ley</option>
              <option value="obligatorio_practica">Exigido en la práctica</option>
              <option value="recomendado">Recomendado</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              category === 'all'
                ? 'border-[#0f2342] bg-[#0f2342] text-white'
                : 'border-[#dce3ec] bg-[#f8fafc] text-[#4f6278] hover:border-[#0f2342]/40'
            }`}
          >
            Todas ({GLOSSARY_ENTRIES.length})
          </button>
          {GLOSSARY_CATEGORIES.map((cat) => {
            const count = GLOSSARY_ENTRIES.filter((e) => e.category === cat.id).length;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'border-[#0f2342] bg-[#0f2342] text-white'
                    : 'border-[#dce3ec] bg-[#f8fafc] text-[#4f6278] hover:border-[#0f2342]/40'
                }`}
              >
                {cat.shortLabel} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results list */}
      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-10 text-center">
          <p className="text-sm font-bold text-[#06143d]">No se encontraron documentos para «{query}»</p>
          <p className="mt-1 text-xs text-[#64748b]">Prueba con otro término o restablece los filtros.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setOperation('all');
              setRequirement('all');
            }}
            className="mt-3 inline-flex h-8 items-center rounded-lg bg-[#0f2342] px-4 text-xs font-bold text-white hover:bg-[#ff4d36]"
          >
            Ver todos los documentos
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((entry) => {
            const expanded = expandedId === entry.id;
            const catLabel =
              GLOSSARY_CATEGORIES.find((c) => c.id === entry.category)?.label ?? entry.category;
            return (
              <article
                key={entry.id}
                className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white transition-colors hover:border-[#0f2342]/35"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : entry.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-start justify-between gap-4 p-4 text-left sm:p-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-display text-base font-extrabold text-[#06143d]">
                        {entry.title}
                      </h3>
                      {entry.acronym && (
                        <span className="font-mono text-xs font-semibold text-[#0073b7]">
                          {entry.acronym}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#64748b]">
                      <span>{catLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          entry.requirement === 'obligatorio_ley'
                            ? 'font-bold text-[#b91c1c]'
                            : entry.requirement === 'obligatorio_practica'
                            ? 'font-bold text-[#b45309]'
                            : 'text-[#0b7a4b]'
                        }
                      >
                        {REQUIREMENT_LEVEL_LABELS[entry.requirement]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Aplica en:{' '}
                        {entry.operations
                          .map((op) => OP_LABELS[op])
                          .filter(Boolean)
                          .join(', ') || 'Uso general / local'}
                      </span>
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#334155]">
                      {entry.summary}
                    </p>
                  </div>
                  <span className="mt-1 shrink-0 text-[#64748b]">
                    {expanded ? (
                      <ChevronUp className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {expanded && (
                  <div className="border-t border-[#e2e8f0] bg-[#f8fafc] p-4 sm:p-5 space-y-4">
                    <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <p className="font-bold text-[#0f2342]">Base legal</p>
                        <p className="mt-0.5 text-[#334155] leading-relaxed">{entry.legalBasis}</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#0f2342]">Quién lo emite</p>
                        <p className="mt-0.5 text-[#334155] leading-relaxed">{entry.issuer}</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#0f2342]">Quién lo aporta / firma</p>
                        <p className="mt-0.5 text-[#334155] leading-relaxed">{entry.whoProvides}</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#0f2342]">Vigencia y plazos</p>
                        <p className="mt-0.5 text-[#334155] leading-relaxed">{entry.validity}</p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#dce3ec] bg-white p-4">
                      <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#0f2342]">
                        <CheckCircle2 className="h-4 w-4 text-[#0b7a4b]" aria-hidden="true" />
                        <span>Qué revisar antes de firmar o aceptar</span>
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
                        {entry.verifyChecklist.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0b7a4b]" aria-hidden="true" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
                      <p className="flex min-w-0 flex-1 items-start gap-2 leading-relaxed">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                        <span>
                          <strong>Atención:</strong> {entry.warning}
                        </span>
                      </p>
                      {entry.relatedTemplateId && (
                        <button
                          type="button"
                          onClick={() => onOpenGenerator(entry.relatedTemplateId!)}
                          className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0f2342] px-3 text-xs font-extrabold text-white hover:bg-[#ff4d36]"
                        >
                          <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Generar plantilla</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
