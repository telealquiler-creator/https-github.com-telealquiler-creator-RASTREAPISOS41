import { useMemo, useState } from 'react';
import { Check, Layers, Plus, RefreshCw, Sparkles } from 'lucide-react';
import {
  type PropertyQualityRecord,
  type QualityCategory,
  consolidateQualitiesCatalog,
  reconcileAndUpsertQualities,
  saveLocalQualitiesCatalog,
  upsertQualitiesToFirestore,
} from '../lib/propertyQualities';

interface UnifiedQualitiesSectionProps {
  catalog: PropertyQualityRecord[];
  onChangeCatalog: (next: PropertyQualityRecord[]) => void;
  selectedNames: string[];
  onChangeSelectedNames: (next: string[]) => void;
  lastAddedNames?: string[];
  lastSourcePortal?: string;
}

const CATEGORY_ORDER: QualityCategory[] = [
  'Exterior y vistas',
  'Interior y acabados',
  'Climatización y energía',
  'Edificio y servicios',
  'Equipamiento y cocina',
  'Accesibilidad y normas',
  'Otros',
];

export function UnifiedQualitiesSection({
  catalog,
  onChangeCatalog,
  selectedNames,
  onChangeSelectedNames,
  lastAddedNames = [],
  lastSourcePortal = '',
}: UnifiedQualitiesSectionProps) {
  const [newQualityText, setNewQualityText] = useState('');
  const [feedback, setFeedback] = useState('');
  const [syncing, setSyncing] = useState(false);

  const selectedSet = useMemo(
    () => new Set(selectedNames.map((n) => n.toLowerCase())),
    [selectedNames]
  );
  const newSet = useMemo(
    () => new Set(lastAddedNames.map((n) => n.toLowerCase())),
    [lastAddedNames]
  );

  const grouped = useMemo(() => {
    const map = new Map<QualityCategory, PropertyQualityRecord[]>();
    for (const cat of CATEGORY_ORDER) map.set(cat, []);
    for (const rec of catalog) {
      const cat = CATEGORY_ORDER.includes(rec.category) ? rec.category : 'Otros';
      map.get(cat)!.push(rec);
    }
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      items: (map.get(cat) || []).sort((a, b) =>
        a.canonicalName.localeCompare(b.canonicalName, 'es')
      ),
    })).filter((g) => g.items.length > 0);
  }, [catalog]);

  const toggleQuality = (canonicalName: string) => {
    const exists = selectedSet.has(canonicalName.toLowerCase());
    if (exists) {
      onChangeSelectedNames(
        selectedNames.filter((n) => n.toLowerCase() !== canonicalName.toLowerCase())
      );
    } else {
      onChangeSelectedNames([...selectedNames, canonicalName]);
    }
  };

  const handleAddQuality = async () => {
    const raw = newQualityText.trim();
    if (!raw) return;
    const rawItems = raw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (rawItems.length === 0) return;

    const result = reconcileAndUpsertQualities(
      catalog,
      rawItems,
      lastSourcePortal || 'Manual'
    );
    onChangeCatalog(result.nextCatalog);
    saveLocalQualitiesCatalog(result.nextCatalog);

    const nextSelected = new Set(selectedNames);
    for (const label of result.canonicalLabels) {
      nextSelected.add(label);
    }
    onChangeSelectedNames(Array.from(nextSelected));
    setNewQualityText('');

    const parts: string[] = [];
    if (result.newlyCreated.length > 0) {
      parts.push(
        `+${result.newlyCreated.length} calidad${result.newlyCreated.length === 1 ? '' : 'es'} creada${result.newlyCreated.length === 1 ? '' : 's'} en el catálogo común`
      );
    }
    if (result.mergedCount > 0) {
      parts.push(
        `${result.mergedCount} repetida${result.mergedCount === 1 ? '' : 's'} fusionada${result.mergedCount === 1 ? '' : 's'} sin duplicar`
      );
    }
    setFeedback(parts.join(' · ') || 'Calidad marcada en la ficha.');

    setSyncing(true);
    try {
      await upsertQualitiesToFirestore([
        ...result.newlyCreated,
        ...result.matchedRecords,
      ]);
    } catch {
      // Keep local update if offline/unauthenticated
    } finally {
      setSyncing(false);
    }
  };

  const handleConsolidate = async () => {
    const { catalog: clean, mergedDuplicates } = consolidateQualitiesCatalog(catalog);
    onChangeCatalog(clean);
    saveLocalQualitiesCatalog(clean);
    if (mergedDuplicates > 0) {
      setFeedback(
        `Catálogo sintetizado: ${mergedDuplicates} calidad${mergedDuplicates === 1 ? '' : 'es'} duplicada${mergedDuplicates === 1 ? '' : 's'} unificada${mergedDuplicates === 1 ? '' : 's'} (${clean.length} únicas).`
      );
      setSyncing(true);
      try {
        await upsertQualitiesToFirestore(clean);
      } catch {
        // ignore offline fallback
      } finally {
        setSyncing(false);
      }
    } else {
      setFeedback(`Sin duplicados: las ${clean.length} calidades ya están sintetizadas con un único nombre.`);
    }
  };

  return (
    <div
      data-testid="unified-qualities-section"
      className="mt-5 rounded-xl border border-[#D4AD51]/45 bg-[#FAF7EE]/70 p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#14171D]">
            <Layers className="h-3.5 w-3.5 text-[#A68329]" aria-hidden="true" />
            <span>
              Catálogo común de calidades ({catalog.length} únicas · {selectedNames.length} marcadas)
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B7280]">
            Suma deduplicada de Idealista, Fotocasa, Pisos.com, Habitaclia, Milanuncios, Yaencontre y Wallapop. Si una captura trae una calidad nueva, se crea aquí automáticamente.
          </p>
        </div>
        <button
          type="button"
          data-testid="unified-qualities-dedupe-btn"
          onClick={() => void handleConsolidate()}
          disabled={syncing}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#D4AD51]/60 bg-white px-2.5 text-[11px] font-bold text-[#6B5416] hover:bg-[#f4ecd5] disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Deduplicar / sintetizar</span>
        </button>
      </div>

      {/* Add new quality manually (auto-deduplicates & persists) */}
      <div className="mt-3 flex flex-wrap gap-2">
        <input
          type="text"
          value={newQualityText}
          onChange={(e) => setNewQualityText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void handleAddQuality();
            }
          }}
          placeholder="Añadir calidad nueva (ej.: Pérgola bioclimática, Aerotermia…)"
          aria-label="Añadir nueva calidad al catálogo común"
          className="h-9 min-w-[220px] flex-1 rounded-lg border border-black/15 bg-white px-3 text-xs font-medium outline-none focus:border-[#A68329]"
        />
        <button
          type="button"
          data-testid="unified-qualities-add-btn"
          onClick={() => void handleAddQuality()}
          className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#14171D] px-3 text-xs font-bold text-[#F5D78E] hover:bg-[#262b35]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Añadir</span>
        </button>
      </div>

      {feedback && (
        <p
          role="status"
          className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-900"
        >
          <Sparkles className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{feedback}</span>
        </p>
      )}

      <div className="mt-3 space-y-3">
        {grouped.map((group) => (
          <div key={group.category}>
            <p className="text-[10px] font-extrabold tracking-wider text-[#6B5416] uppercase">
              {group.category}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {group.items.map((item) => {
                const isSelected = selectedSet.has(item.canonicalName.toLowerCase());
                const isNewlyCreated = newSet.has(item.canonicalName.toLowerCase());
                const aliasCount = item.aliases.length;
                const portalCount = item.sourcePortals.filter((p) => p !== 'Base común').length;
                const titleHint = [
                  aliasCount > 0 ? `Equivalencias fusionadas: ${item.aliases.join(', ')}` : '',
                  portalCount > 0 ? `Portales: ${item.sourcePortals.join(', ')}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    title={titleHint || item.canonicalName}
                    onClick={() => toggleQuality(item.canonicalName)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                      isSelected
                        ? 'border-[#14171D] bg-[#14171D] text-white'
                        : isNewlyCreated
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-black/10 bg-white text-[#334155] hover:border-[#A68329]/60 hover:bg-amber-50/40'
                    }`}
                  >
                    {isSelected && (
                      <Check className="h-3 w-3 shrink-0 text-[#F5D78E]" aria-hidden="true" />
                    )}
                    <span>{item.canonicalName}</span>
                    {isNewlyCreated && !isSelected && (
                      <span className="rounded bg-emerald-600 px-1 py-0.5 text-[9px] font-extrabold text-white uppercase">
                        Nueva
                      </span>
                    )}
                    {portalCount >= 2 && (
                      <span
                        className={`rounded px-1 text-[9.5px] font-bold ${
                          isSelected ? 'bg-white/20 text-[#F5D78E]' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {portalCount}p
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
