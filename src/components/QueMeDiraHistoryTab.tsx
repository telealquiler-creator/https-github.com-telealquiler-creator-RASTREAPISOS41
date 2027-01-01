import { useEffect, useMemo, useState } from 'react';
import { Download, Plus, RotateCcw, Trophy } from 'lucide-react';
import {
  COMMERCIAL_OUTCOMES,
  CONTACT_CHANNELS,
  QUE_ME_DIRA_RANKS,
  SURPRISE_EVENT_CARDS,
  type CommercialOutcome,
  type ContactChannel,
  type QueMeDiraUserState,
  getQueMeDiraCategoryMeta,
} from '../lib/queMeDira';

const STORAGE_KEY = 'rastreapisos_qmd_history_manual_v1';
const TOTAL_HISTORY_SLOTS = 100;

export type HistoryModality = 'Alquiler' | 'Compraventa' | 'Captación' | 'Habitación' | 'Otro';

const MODALITY_OPTIONS: HistoryModality[] = [
  'Alquiler',
  'Compraventa',
  'Captación',
  'Habitación',
  'Otro',
];

export interface ManualHistoryEntry {
  slotIndex: number; // 0..99
  date: string;
  modality: HistoryModality;
  zonePrice: string;
  channel: ContactChannel;
  surpriseEvent: string; // '' | card.id
  hits: string;
  fails: string;
  netRas: string;
  commercialOutcome: CommercialOutcome | '';
  note: string;
}

function loadManualEntries(): Record<number, ManualHistoryEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveManualEntries(entries: Record<number, ManualHistoryEntry>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

function makeBlankEntry(slotIndex: number): ManualHistoryEntry {
  return {
    slotIndex,
    date: '',
    modality: 'Captación',
    zonePrice: '',
    channel: 'whatsapp',
    surpriseEvent: '',
    hits: '',
    fails: '',
    netRas: '',
    commercialOutcome: '',
    note: '',
  };
}

function isManualFilled(e?: ManualHistoryEntry): boolean {
  if (!e) return false;
  return Boolean(
    e.date.trim() ||
      e.zonePrice.trim() ||
      e.hits.trim() ||
      e.fails.trim() ||
      e.netRas.trim() ||
      e.commercialOutcome ||
      e.surpriseEvent ||
      e.note.trim()
  );
}

function rankFromNetRas(score: number): string {
  let found = QUE_ME_DIRA_RANKS[0];
  for (const r of QUE_ME_DIRA_RANKS) {
    if (score >= r.minRas) found = r;
  }
  return found.label;
}

interface QueMeDiraHistoryTabProps {
  userState: QueMeDiraUserState;
  isExportingXlsx: boolean;
  onDownloadXlsx: () => void;
}

export function QueMeDiraHistoryTab({
  userState,
  isExportingXlsx,
  onDownloadXlsx,
}: QueMeDiraHistoryTabProps) {
  const [manualMap, setManualMap] = useState<Record<number, ManualHistoryEntry>>(() =>
    loadManualEntries()
  );
  const [showAll100, setShowAll100] = useState(false);

  useEffect(() => {
    saveManualEntries(manualMap);
  }, [manualMap]);

  const appRows = useMemo(() => {
    return Object.values(userState.betsByListingId)
      .sort((a, b) => (b.resolvedAt || b.placedAt).localeCompare(a.resolvedAt || a.placedAt))
      .map((b) => {
        const modality: HistoryModality =
          b.propertyCategory === 'captador'
            ? 'Captación'
            : b.propertyCategory === 'vivienda_venta'
            ? 'Compraventa'
            : b.propertyCategory === 'vivienda'
            ? 'Alquiler'
            : b.propertyCategory === 'habitacion'
            ? 'Habitación'
            : 'Otro';
        const hits = b.resolvedAt ? b.hitsCount ?? 0 : 0;
        const evaluated = b.resolvedAt
          ? Math.max(0, (b.totalBetsCount ?? 0) - (b.nulasCount ?? 0))
          : 0;
        const fails = Math.max(0, evaluated - hits);
        const catLabel = b.propertyCategory
          ? getQueMeDiraCategoryMeta(b.propertyCategory).shortLabel
          : modality;
        return {
          id: b.listingId,
          date: (b.resolvedAt || b.placedAt).slice(0, 10),
          modality,
          zonePrice: `${b.listingNeighborhood || b.listingCity} · ${b.listingTitle}`,
          channelLabel:
            CONTACT_CHANNELS.find((c) => c.id === b.channel)?.label ?? 'WhatsApp',
          surpriseLabel:
            (b.surpriseEvents ?? [])
              .map((id) => SURPRISE_EVENT_CARDS.find((c) => c.id === id)?.label ?? id)
              .join(', ') || 'Ninguno',
          hits,
          fails,
          netRas: b.resolvedAt ? b.netDelta ?? 0 : 0,
          isResolved: Boolean(b.resolvedAt),
          commercialOutcome: b.commercialOutcome ?? '',
          note: b.postPartidaNote || (b.resolvedAt ? '' : `Pendiente (${catLabel})`),
        };
      });
  }, [userState.betsByListingId]);

  const manualStartSlot = appRows.length;
  const maxManualSlots = Math.max(0, TOTAL_HISTORY_SLOTS - manualStartSlot);

  const filledManualList = useMemo(() => {
    const out: ManualHistoryEntry[] = [];
    for (let i = 0; i < maxManualSlots; i++) {
      const entry = manualMap[i];
      if (isManualFilled(entry)) out.push(entry);
    }
    return out;
  }, [manualMap, maxManualSlots]);

  const stats = useMemo(() => {
    let totalGames = 0;
    let totalHits = 0;
    let totalFails = 0;
    let totalNetRas = 0;
    let visitsCaptaciones = 0;

    for (const r of appRows) {
      if (!r.isResolved) continue;
      totalGames += 1;
      totalHits += r.hits;
      totalFails += r.fails;
      totalNetRas += r.netRas;
      if (r.commercialOutcome === 'visita_captacion') visitsCaptaciones += 1;
    }

    for (const m of filledManualList) {
      totalGames += 1;
      totalHits += Math.max(0, Math.floor(Number(m.hits) || 0));
      totalFails += Math.max(0, Math.floor(Number(m.fails) || 0));
      totalNetRas += Number(m.netRas) || 0;
      if (m.commercialOutcome === 'visita_captacion') visitsCaptaciones += 1;
    }

    const totalEval = totalHits + totalFails;
    const hitRate = totalEval > 0 ? Math.round((totalHits / totalEval) * 100) : 0;
    const avgRas = totalGames > 0 ? Math.round((totalNetRas / totalGames) * 10) / 10 : 0;
    return {
      totalGames,
      hitRate,
      totalNetRas,
      avgRas,
      visitsCaptaciones,
      rankLabel: rankFromNetRas(totalNetRas),
    };
  }, [appRows, filledManualList]);

  const updateManualField = <K extends keyof ManualHistoryEntry>(
    slotIndex: number,
    key: K,
    value: ManualHistoryEntry[K]
  ) => {
    setManualMap((prev) => {
      const current = prev[slotIndex] ?? makeBlankEntry(slotIndex);
      return {
        ...prev,
        [slotIndex]: {
          ...current,
          [key]: value,
        },
      };
    });
  };

  const handleAddQuickRow = () => {
    for (let i = 0; i < maxManualSlots; i++) {
      if (!isManualFilled(manualMap[i])) {
        const today = new Date().toISOString().slice(0, 10);
        setManualMap((prev) => ({
          ...prev,
          [i]: { ...(prev[i] ?? makeBlankEntry(i)), date: today },
        }));
        break;
      }
    }
  };

  const visibleManualIndices = useMemo(() => {
    if (showAll100) {
      return Array.from({ length: maxManualSlots }, (_, i) => i);
    }
    const filledIndices: number[] = [];
    for (let i = 0; i < maxManualSlots; i++) {
      if (isManualFilled(manualMap[i])) filledIndices.push(i);
    }
    // Always show 5 ready-to-fill blank rows after the filled ones
    const extra: number[] = [];
    for (let i = 0; i < maxManualSlots && extra.length < 5; i++) {
      if (!filledIndices.includes(i)) extra.push(i);
    }
    return [...filledIndices, ...extra].sort((a, b) => a - b);
  }, [showAll100, maxManualSlots, manualMap]);

  return (
    <div className="space-y-4">
      {/* Panel superior automático */}
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="flex flex-col justify-between rounded-xl border border-[#dce3ec] bg-white p-3">
          <p className="text-[10px] font-bold tracking-wide text-[#64748b] uppercase">
            Partidas jugadas
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#06143d] tabular-nums">
            {stats.totalGames}
          </p>
          <p className="text-[10px] text-[#64748b]">de 100 espacios</p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#dce3ec] bg-white p-3">
          <p className="text-[10px] font-bold tracking-wide text-[#64748b] uppercase">
            % Acierto global
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#0073b7] tabular-nums">
            {stats.hitRate}%
          </p>
          <p className="text-[10px] text-[#64748b]">Aciertos vs. fallos</p>
        </div>

        <div
          className={`flex flex-col justify-between rounded-xl border p-3 ${
            stats.totalNetRas > 0
              ? 'border-emerald-200 bg-emerald-50'
              : stats.totalNetRas < 0
              ? 'border-rose-200 bg-rose-50'
              : 'border-[#dce3ec] bg-white'
          }`}
        >
          <p className="text-[10px] font-bold tracking-wide text-[#64748b] uppercase">
            RAS netos acum.
          </p>
          <p
            className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${
              stats.totalNetRas > 0
                ? 'text-emerald-800'
                : stats.totalNetRas < 0
                ? 'text-rose-800'
                : 'text-[#06143d]'
            }`}
          >
            {stats.totalNetRas > 0 ? '+' : ''}
            {stats.totalNetRas}
          </p>
          <p className="text-[10px] text-[#64748b]">Saldo acumulado</p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#dce3ec] bg-white p-3">
          <p className="text-[10px] font-bold tracking-wide text-[#64748b] uppercase">
            Promedio RAS/anun.
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#0f2342] tabular-nums">
            {stats.avgRas > 0 ? '+' : ''}
            {stats.avgRas}
          </p>
          <p className="text-[10px] text-[#64748b]">Por partida resuelta</p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-[10px] font-bold tracking-wide text-emerald-900 uppercase">
            Visitas / Captac.
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald-800 tabular-nums">
            {stats.visitsCaptaciones}
          </p>
          <p className="text-[10px] text-emerald-900/80">Conseguidas</p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3">
          <p className="text-[10px] font-bold tracking-wide text-[#92400e] uppercase">
            Tu rango actual
          </p>
          <p className="mt-1 flex items-center gap-1 font-display text-sm font-extrabold leading-tight text-[#78350f]">
            <Trophy className="h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
            <span>{stats.rankLabel}</span>
          </p>
          <p className="text-[10px] text-[#92400e]">Según RAS netos</p>
        </div>
      </section>

      {/* Toolbar */}
      <section className="rounded-xl border border-[#dce3ec] bg-white p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2f6] pb-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#0f2342]">
              Registro de Histórico (100 anuncios)
            </h2>
            <p className="text-xs text-[#5c6f84]">
              Numeración automática, desplegables de Modalidad, Canal, Evento Sorpresa y Resultado Comercial, y color automático en RAS Netos.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAddQuickRow}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0f2342] px-3 text-[11px] font-bold text-white hover:bg-[#1a345c]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Añadir partida</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAll100((p) => !p)}
              className="inline-flex h-8 items-center rounded-lg border border-[#cbd5e1] bg-white px-3 text-[11px] font-bold text-[#334155] hover:bg-slate-50"
            >
              {showAll100 ? 'Ver compacta' : 'Ver las 100 filas'}
            </button>
            {filledManualList.length > 0 && (
              <button
                type="button"
                onClick={() => setManualMap({})}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-bold text-rose-800 hover:bg-rose-100"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Limpiar manuales</span>
              </button>
            )}
            <button
              type="button"
              onClick={onDownloadXlsx}
              disabled={isExportingXlsx}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-[11px] font-bold text-white hover:bg-[#09643d] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isExportingXlsx ? 'Generando...' : 'Excel (.xlsx)'}</span>
            </button>
          </div>
        </div>

        {/* 100-row table */}
        <div className="mt-3 max-h-[540px] overflow-auto rounded-lg border border-[#e2e8f0]">
          <table className="min-w-[900px] w-full table-fixed border-collapse text-[10.5px]">
            <thead className="sticky top-0 z-10 bg-[#0f2342] text-left text-[9.5px] font-extrabold tracking-wide text-white uppercase">
              <tr>
                <th className="w-[34px] px-1 py-2 text-center">Nº</th>
                <th className="w-[100px] px-1.5 py-2">Fecha</th>
                <th className="w-[86px] px-1.5 py-2">Modalidad</th>
                <th className="w-[118px] px-1.5 py-2">Zona / Precio</th>
                <th className="w-[84px] px-1.5 py-2">Canal</th>
                <th className="w-[92px] px-1.5 py-2">Evento</th>
                <th className="w-[54px] px-1 py-2 text-center">Aciertos</th>
                <th className="w-[46px] px-1 py-2 text-center">Fallos</th>
                <th className="w-[54px] px-1 py-2 text-center">RAS</th>
                <th className="w-[118px] px-1.5 py-2">Resultado</th>
                <th className="px-1.5 py-2">Qué me despistó / Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f6]">
              {/* App-synced bets */}
              {appRows.map((row, idx) => (
                <tr key={row.id} className="bg-slate-50/70">
                  <td className="px-2 py-1.5 text-center font-extrabold text-[#0f2342] tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="px-2 py-1.5 text-[#334155] tabular-nums">{row.date}</td>
                  <td className="px-2 py-1.5 font-bold text-[#0f2342]">{row.modality}</td>
                  <td className="px-2 py-1.5 text-[#334155]">{row.zonePrice}</td>
                  <td className="px-2 py-1.5 text-[#334155]">{row.channelLabel}</td>
                  <td className="px-2 py-1.5 text-[#334155]">{row.surpriseLabel}</td>
                  <td className="px-2 py-1.5 text-center font-bold tabular-nums">{row.hits}</td>
                  <td className="px-2 py-1.5 text-center font-bold tabular-nums">{row.fails}</td>
                  <td className="px-2 py-1.5 text-center">
                    <span
                      className={`inline-block min-w-[44px] rounded px-1.5 py-0.5 font-extrabold tabular-nums ${
                        !row.isResolved
                          ? 'bg-slate-100 text-slate-600'
                          : row.netRas > 0
                          ? 'bg-emerald-100 text-emerald-900'
                          : row.netRas < 0
                          ? 'bg-rose-100 text-rose-900'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {row.isResolved ? `${row.netRas > 0 ? '+' : ''}${row.netRas}` : '—'}
                    </span>
                  </td>
                  <td className="px-2 py-1.5 text-[#334155]">
                    {COMMERCIAL_OUTCOMES.find((o) => o.id === row.commercialOutcome)?.shortLabel || '—'}
                  </td>
                  <td className="px-2 py-1.5 text-[#475569]">{row.note || '—'}</td>
                </tr>
              ))}

              {/* Editable manual slots up to 100 */}
              {visibleManualIndices.map((slotIdx) => {
                const entry = manualMap[slotIdx] ?? makeBlankEntry(slotIdx);
                const rowNum = manualStartSlot + slotIdx + 1;
                const rasNum = entry.netRas.trim() === '' ? null : Number(entry.netRas);
                const rasClass =
                  rasNum === null || !Number.isFinite(rasNum)
                    ? 'border-[#cbd5e1] bg-white text-[#0f2342]'
                    : rasNum > 0
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 font-extrabold'
                    : rasNum < 0
                    ? 'border-rose-300 bg-rose-50 text-rose-900 font-extrabold'
                    : 'border-[#cbd5e1] bg-slate-50 text-slate-700 font-bold';
                return (
                  <tr key={`manual-${slotIdx}`} className="bg-white hover:bg-amber-50/30">
                    <td className="px-2 py-1 text-center font-bold text-[#64748b] tabular-nums">
                      {rowNum}
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="date"
                        value={entry.date}
                        onChange={(e) => updateManualField(slotIdx, 'date', e.target.value)}
                        className="h-7 w-full rounded border border-[#cbd5e1] px-1.5 text-[10.5px]"
                      />
                    </td>
                    <td className="px-1 py-1">
                      <select
                        value={entry.modality}
                        onChange={(e) =>
                          updateManualField(slotIdx, 'modality', e.target.value as HistoryModality)
                        }
                        className="h-7 w-full rounded border border-[#cbd5e1] bg-white px-1 text-[10.5px] font-semibold"
                      >
                        {MODALITY_OPTIONS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="text"
                        value={entry.zonePrice}
                        onChange={(e) => updateManualField(slotIdx, 'zonePrice', e.target.value)}
                        placeholder="Ej: Russafa · 950 €"
                        className="h-7 w-full rounded border border-[#cbd5e1] px-1.5 text-[10.5px]"
                      />
                    </td>
                    <td className="px-1 py-1">
                      <select
                        value={entry.channel}
                        onChange={(e) =>
                          updateManualField(slotIdx, 'channel', e.target.value as ContactChannel)
                        }
                        className="h-7 w-full rounded border border-[#cbd5e1] bg-white px-1 text-[10.5px]"
                      >
                        {CONTACT_CHANNELS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-1 py-1">
                      <select
                        value={entry.surpriseEvent}
                        onChange={(e) =>
                          updateManualField(slotIdx, 'surpriseEvent', e.target.value)
                        }
                        className="h-7 w-full rounded border border-[#cbd5e1] bg-white px-1 text-[10.5px]"
                      >
                        <option value="">Ninguno</option>
                        {SURPRISE_EVENT_CARDS.map((card) => (
                          <option key={card.id} value={card.id}>
                            {card.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="number"
                        min={0}
                        value={entry.hits}
                        onChange={(e) => updateManualField(slotIdx, 'hits', e.target.value)}
                        placeholder="0"
                        className="h-7 w-full rounded border border-[#cbd5e1] px-1 text-center text-[10.5px] tabular-nums"
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="number"
                        min={0}
                        value={entry.fails}
                        onChange={(e) => updateManualField(slotIdx, 'fails', e.target.value)}
                        placeholder="0"
                        className="h-7 w-full rounded border border-[#cbd5e1] px-1 text-center text-[10.5px] tabular-nums"
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="number"
                        value={entry.netRas}
                        onChange={(e) => updateManualField(slotIdx, 'netRas', e.target.value)}
                        placeholder="0"
                        className={`h-7 w-full rounded border px-1 text-center text-[10.5px] tabular-nums ${rasClass}`}
                      />
                    </td>
                    <td className="px-1 py-1">
                      <select
                        value={entry.commercialOutcome}
                        onChange={(e) =>
                          updateManualField(
                            slotIdx,
                            'commercialOutcome',
                            e.target.value as CommercialOutcome | ''
                          )
                        }
                        className="h-7 w-full rounded border border-[#cbd5e1] bg-white px-1 text-[10.5px]"
                      >
                        <option value="">— Seleccionar —</option>
                        {COMMERCIAL_OUTCOMES.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="text"
                        value={entry.note}
                        onChange={(e) => updateManualField(slotIdx, 'note', e.target.value)}
                        placeholder="¿Qué me despistó / nota clave?"
                        className="h-7 w-full rounded border border-[#cbd5e1] px-1.5 text-[10.5px]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!showAll100 && (
          <p className="mt-2 text-center text-[11px] text-[#64748b]">
            Mostrando {appRows.length + visibleManualIndices.length} de {TOTAL_HISTORY_SLOTS} filas disponibles. Pulsa{' '}
            <button
              type="button"
              onClick={() => setShowAll100(true)}
              className="font-bold text-[#0073b7] hover:underline"
            >
              Ver las 100 filas
            </button>{' '}
            para desplegar la tabla completa.
          </p>
        )}
      </section>
    </div>
  );
}
