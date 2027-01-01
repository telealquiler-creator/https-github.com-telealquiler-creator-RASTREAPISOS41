import { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  MapPin,
  Pencil,
  Play,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import type { SavedFilterPreset } from '../types';
import { buildSavedFilterSummary } from '../lib/savedFilters';
import { SectionHelpButton } from './SectionHelpButton';

interface SavedFiltersViewProps {
  savedFilters: SavedFilterPreset[];
  onApplyPreset: (preset: SavedFilterPreset) => void;
  onRenamePreset: (id: string, nextName: string) => void;
  onDeletePreset: (id: string) => void;
  onBackToSearch: () => void;
  onOpenHelp?: () => void;
}

export function SavedFiltersView({
  savedFilters,
  onApplyPreset,
  onRenamePreset,
  onDeletePreset,
  onBackToSearch,
  onOpenHelp,
}: SavedFiltersViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleStartEdit = (preset: SavedFilterPreset) => {
    setEditingId(preset.id);
    setEditingName(preset.name);
  };

  const handleSaveEdit = (id: string) => {
    const clean = editingName.trim();
    if (!clean) return;
    onRenamePreset(id, clean);
    setEditingId(null);
    setEditingName('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBackToSearch}
            className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0073b7] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a buscar</span>
          </button>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#06143d]">
            Mis filtros preferidos
          </h1>
          <p className="mt-1 text-sm text-[#5c6f84]">
            Aplica con un clic tus búsquedas guardadas (incluyendo precio, zona y radio GPS si lo activaste).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onOpenHelp && (
            <SectionHelpButton
              tourId="filtros-preferidos"
              onClick={onOpenHelp}
              label="Ver recorrido"
            />
          )}
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0f2342] px-4 text-xs font-bold text-white transition-colors hover:bg-[#193561]"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Crear nuevo filtro</span>
          </button>
        </div>
      </div>

      {savedFilters.length === 0 ? (
        <div className="rounded-xl border border-[#dce3ec] bg-white px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff] text-[#0073b7]">
            <Bookmark className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-extrabold text-[#06143d]">
            Aún no has guardado ningún filtro
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5c6f84]">
            En la columna de Filtros del buscador, elige tus opciones favoritas y pulsa{' '}
            <strong className="text-[#0f2342]">«Guardar filtros»</strong> para tenerlos siempre a mano aquí en Mi cuenta.
          </p>
          <button
            type="button"
            onClick={onBackToSearch}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e63e28]"
          >
            <span>Ir al buscador</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {savedFilters.map((preset) => {
            const summary = buildSavedFilterSummary(preset);
            const isEditing = editingId === preset.id;
            const dateLabel = (() => {
              const d = new Date(preset.updatedAt || preset.createdAt);
              return Number.isNaN(d.getTime())
                ? ''
                : d.toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  });
            })();

            return (
              <article
                key={preset.id}
                data-testid={`saved-filter-card-${preset.id}`}
                className="flex flex-col justify-between rounded-xl border border-[#dce3ec] bg-white p-4 shadow-xs transition-shadow hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSaveEdit(preset.id);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          aria-label="Nuevo nombre del filtro"
                          maxLength={80}
                          autoFocus
                          className="h-8 min-w-0 flex-1 rounded-lg border border-[#0073b7] bg-white px-2.5 text-sm font-bold text-[#06143d] focus:outline-none"
                        />
                        <button
                          type="submit"
                          aria-label="Guardar nombre"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0b7a4b] text-white hover:bg-[#09643d]"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancelar edición"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#dce3ec] bg-white text-[#5c6f84] hover:bg-slate-50"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </form>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <h2 className="truncate font-display text-base font-extrabold text-[#06143d]">
                          {preset.name}
                        </h2>
                        {dateLabel && (
                          <p className="text-[11px] font-medium text-[#64748b]">
                            Guardado el {dateLabel}
                          </p>
                        )}
                      </div>
                    )}

                    {!isEditing && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(preset)}
                          aria-label={`Renombrar filtro ${preset.name}`}
                          className="rounded-lg p-1.5 text-[#5c6f84] transition-colors hover:bg-[#f4f6f9] hover:text-[#0f2342]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePreset(preset.id)}
                          aria-label={`Eliminar filtro ${preset.name}`}
                          className="rounded-lg p-1.5 text-[#5c6f84] transition-colors hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {summary.map((item, idx) => (
                      <span
                        key={`${preset.id}-s-${idx}`}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          item.startsWith('Cerca de ')
                            ? 'border-[#bbf7d0] bg-[#ecfdf5] text-[#0b7a4b]'
                            : 'border-[#e2e8f0] bg-[#f8fafc] text-[#334155]'
                        }`}
                      >
                        {item.startsWith('Cerca de ') && (
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end border-t border-[#eef2f6] pt-3">
                  <button
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-bold text-white transition-colors hover:bg-[#e63e28]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Aplicar filtro</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
