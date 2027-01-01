import { useMemo, useState } from 'react';
import {
  Calculator,
  Calendar,
  Edit3,
  FileText,
  Headphones,
  Home,
  Mail,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AppView } from '../types';
import type { OwnerPropertyStatus, UnifiedPropertyRecord } from '../lib/unifiedProperties';

export type MyAdsTabId = 'publicados' | 'no-publicados' | 'borradores';

export interface MyAdDraftItem {
  id: string;
  title: string;
  city: string;
  neighborhood: string;
  price: number;
  operation: string;
  propertyType: string;
  savedAt: string;
}

const SUPPORT_EMAIL = 'info@rastreapisos.com';
const SUPPORT_BCC_EMAIL = 'telealquiler@gmail.com';

const STATUS_BADGES: Record<
  OwnerPropertyStatus,
  { label: string; className: string }
> = {
  activo: {
    label: 'Publicado',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  pausado: {
    label: 'Pausado',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  alquilado: {
    label: 'Alquilado',
    className: 'border-slate-200 bg-slate-100 text-slate-700',
  },
};

function normalizeSearch(value: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export interface MyAdsDashboardSectionProps {
  isAdmin: boolean;
  properties: UnifiedPropertyRecord[];
  drafts: MyAdDraftItem[];
  onPublishNew: () => void;
  onEditProperty: (prop: UnifiedPropertyRecord) => void;
  onChangeStatus: (id: string, status: OwnerPropertyStatus) => void;
  onDeleteProperty: (id: string) => void;
  onDeleteDraft: (id: string) => void;
  onNavigateView?: (view: AppView) => void;
}

export function MyAdsDashboardSection({
  isAdmin,
  properties,
  drafts,
  onPublishNew,
  onEditProperty,
  onChangeStatus,
  onDeleteProperty,
  onDeleteDraft,
  onNavigateView,
}: MyAdsDashboardSectionProps) {
  const [activeTab, setActiveTab] = useState<MyAdsTabId>('publicados');
  const [query, setQuery] = useState('');

  const normQuery = normalizeSearch(query);

  const { published, unpublished, filteredDrafts } = useMemo(() => {
    const matchesProp = (p: UnifiedPropertyRecord) => {
      if (!normQuery) return true;
      const hay = normalizeSearch(
        `${p.rastreaReference || ''} ${p.type} ${p.neighborhood} ${p.city} ${p.province} ${p.street || ''} ${p.advertiserName || ''}`
      );
      return hay.includes(normQuery);
    };
    const matchesDraft = (d: MyAdDraftItem) => {
      if (!normQuery) return true;
      const hay = normalizeSearch(
        `${d.title} ${d.neighborhood} ${d.city} ${d.propertyType} ${d.operation}`
      );
      return hay.includes(normQuery);
    };
    const pub = properties.filter(
      (p) => (!p.ownerStatus || p.ownerStatus === 'activo') && matchesProp(p)
    );
    const unpub = properties.filter(
      (p) =>
        (p.ownerStatus === 'pausado' || p.ownerStatus === 'alquilado') &&
        matchesProp(p)
    );
    const dr = drafts.filter(matchesDraft);
    return { published: pub, unpublished: unpub, filteredDrafts: dr };
  }, [properties, drafts, normQuery]);

  const totalPublished = useMemo(
    () => properties.filter((p) => !p.ownerStatus || p.ownerStatus === 'activo').length,
    [properties]
  );
  const totalUnpublished = useMemo(
    () =>
      properties.filter(
        (p) => p.ownerStatus === 'pausado' || p.ownerStatus === 'alquilado'
      ).length,
    [properties]
  );

  const tabs: Array<{ id: MyAdsTabId; label: string; count: number }> = [
    { id: 'publicados', label: 'Publicados', count: totalPublished },
    { id: 'no-publicados', label: 'No publicados', count: totalUnpublished },
    { id: 'borradores', label: 'Borradores', count: drafts.length },
  ];

  const activeList = activeTab === 'publicados' ? published : unpublished;

  return (
    <div className="space-y-6" data-testid="my-ads-dashboard">
      {/* Main split: Listings & tools left, Quick Utilities right */}
      <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
        {/* Left main column */}
        <div className="space-y-5">
          {/* Search + Tabs card */}
          <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="my-ads-search"
                  className="mb-1.5 block text-xs font-bold text-[#0f2342]"
                >
                  Búsqueda por ubicación o nombre
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
                      aria-hidden="true"
                    />
                    <input
                      id="my-ads-search"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Barrio, ciudad, referencia o anunciante..."
                      className="h-10 w-full rounded-lg border border-[#cfd6df] bg-white pr-3 pl-9 text-sm text-[#0f2342] focus:border-[#0b7a4b] focus:outline-none"
                    />
                  </div>
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="h-10 rounded-lg border border-[#cfd6df] px-3 text-xs font-bold text-[#4f6278] hover:bg-[#f8fafc]"
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>

              {/* Status Tabs */}
              <div
                role="tablist"
                aria-label="Estado de mis anuncios"
                className="flex flex-wrap gap-4 border-b border-[#e2e8f0]"
              >
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      data-testid={`my-ads-tab-${tab.id}`}
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`-mb-px border-b-2 pb-2.5 text-xs font-extrabold transition-colors sm:text-sm ${
                        active
                          ? 'border-[#0b7a4b] text-[#0b7a4b]'
                          : 'border-transparent text-[#64748b] hover:text-[#06143d]'
                      }`}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              {activeTab === 'borradores' ? (
                filteredDrafts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-5 py-8 text-center">
                    <FileText className="h-7 w-7 text-[#94a3b8]" aria-hidden="true" />
                    <p className="mt-2 text-sm font-extrabold text-[#06143d]">
                      No tienes borradores guardados
                    </p>
                    <p className="mt-1 max-w-md text-xs text-[#64748b]">
                      Cuando prepares un anuncio en el formulario superior podrás guardarlo como borrador antes de publicarlo.
                    </p>
                    <button
                      type="button"
                      onClick={onPublishNew}
                      className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#0e935b]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Crear anuncio</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredDrafts.map((d) => (
                      <article
                        key={d.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4"
                      >
                        <div className="min-w-0">
                          <span className="inline-block rounded bg-slate-200 px-2 py-0.5 text-[10px] font-extrabold text-slate-700 uppercase">
                            Borrador
                          </span>
                          <h3 className="mt-1 text-sm font-extrabold text-[#06143d]">
                            {d.title || `${d.propertyType} en ${d.neighborhood || d.city}`}
                            {d.price > 0 ? ` · ${d.price} €` : ''}
                          </h3>
                          <p className="text-xs text-[#64748b]">
                            {d.operation} · {[d.neighborhood, d.city].filter(Boolean).join(', ') || 'Sin ubicación'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteDraft(d.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Eliminar</span>
                        </button>
                      </article>
                    ))}
                  </div>
                )
              ) : activeList.length === 0 ? (
                <div className="flex flex-col items-start gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-5 sm:flex-row sm:items-center">
                  <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#ecfdf5] text-[#0b7a4b] ring-1 ring-[#bbf7d0]">
                    <Home className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-extrabold text-[#06143d]">
                      {activeTab === 'publicados'
                        ? isAdmin
                          ? 'No hay anuncios publicados con este filtro'
                          : 'No tienes anuncios publicados'
                        : 'No tienes anuncios pausados ni alquilados'}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5c6f84]">
                      {activeTab === 'publicados'
                        ? 'Cuanta más información y fotos incluya tu anuncio, más rápido recibirás contactos de interesados.'
                        : 'Aquí aparecerán los anuncios que pauses temporalmente o marques como alquilados.'}
                    </p>
                    {activeTab === 'publicados' && (
                      <button
                        type="button"
                        onClick={onPublishNew}
                        className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#0e935b]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Publicar un anuncio</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeList.map((prop) => {
                    const status = prop.ownerStatus || 'activo';
                    const badge = STATUS_BADGES[status];
                    return (
                      <article
                        key={prop.id}
                        className="flex flex-col gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#0f2342] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                              {prop.rastreaReference}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-sm font-extrabold text-[#06143d]">
                            {prop.type} en {prop.neighborhood}, {prop.city} ·{' '}
                            <span className="tabular-nums">{prop.price} €</span>
                          </h3>
                          <p className="mt-0.5 text-xs text-[#4f6278]">
                            {prop.areaSqm} m² · {prop.rooms} hab. · {prop.advertiserName} ·{' '}
                            {prop.phoneFull}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {status !== 'activo' ? (
                            <button
                              type="button"
                              onClick={() => onChangeStatus(prop.id, 'activo')}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                            >
                              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Publicar</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onChangeStatus(prop.id, 'pausado')}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                            >
                              <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Pausar</span>
                            </button>
                          )}
                          {status !== 'alquilado' && (
                            <button
                              type="button"
                              onClick={() => onChangeStatus(prop.id, 'alquilado')}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-slate-100"
                            >
                              <span>Alquilado</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEditProperty(prop)}
                            aria-label={`Editar ${prop.rastreaReference}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProperty(prop.id)}
                            aria-label={`Eliminar ${prop.rastreaReference}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Eliminar</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Mejora la visibilidad de tu anuncio */}
          <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-[#0b7a4b]" aria-hidden="true" />
              <h2 className="font-display text-base font-extrabold text-[#06143d]">
                Mejora la visibilidad de tu anuncio
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[#5c6f84]">
              Aumenta las visitas y contactos de tus inmuebles publicados con las opciones disponibles en la Tienda.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  title: 'Resaltado visual',
                  desc: 'Mayor contraste y visibilidad para destacar tu anuncio en los listados.',
                },
                {
                  title: 'Destacar en primeras posiciones',
                  desc: 'Coloca tu propiedad arriba en las búsquedas de su zona.',
                },
                {
                  title: 'Verificación destacada',
                  desc: 'Aporta confianza extra mostrando que el anuncio es de propietario real.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-xl border border-[#bbf7d0] bg-[#f8fafc] p-4"
                >
                  <div>
                    <h3 className="text-xs font-extrabold text-[#06143d]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#5c6f84]">
                      {item.desc}
                    </p>
                  </div>
                  {onNavigateView && (
                    <button
                      type="button"
                      onClick={() => onNavigateView('tienda')}
                      className="mt-3 h-8 w-full rounded-lg border border-[#0b7a4b] bg-white text-[11px] font-bold text-[#0b7a4b] hover:bg-[#ecfdf5]"
                    >
                      Ver en Tienda
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* ¿Hablamos? */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#06143d]">
                ¿Hablamos?
              </h2>
              <p className="mt-0.5 text-xs text-[#5c6f84]">
                Si tienes dudas al publicar o gestionar tus anuncios, contacta con el equipo de soporte de RastreaPisos.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:${SUPPORT_EMAIL}?bcc=${encodeURIComponent(SUPPORT_BCC_EMAIL)}&subject=${encodeURIComponent('Ayuda con Mis anuncios')}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3.5 text-xs font-bold text-[#0073b7] hover:bg-[#dbeafe]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{SUPPORT_EMAIL}</span>
              </a>
              {onNavigateView && (
                <button
                  type="button"
                  onClick={() => onNavigateView('tickets')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3.5 text-xs font-extrabold text-white hover:bg-[#0e935b]"
                >
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Crear ticket</span>
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Right utility sidebar */}
        <aside className="space-y-3">
          {[
            {
              title: 'Calculadora de gastos',
              desc: 'Calcula gastos de alquiler o compraventa (ITP) en cualquier operación.',
              cta: 'Abrir calculadora',
              view: 'tramites' as AppView,
              Icon: Calculator,
            },
            {
              title: 'Certificado de solvencia',
              desc: 'Herramienta para valorar el perfil de los inquilinos interesados.',
              cta: 'Ver certificado',
              view: 'certificado' as AppView,
              Icon: ShieldCheck,
            },
            {
              title: 'Calendario de citas',
              desc: 'Organiza fácilmente las citas y horarios con tus interesados.',
              cta: 'Ir a Calendario de citas',
              view: 'visitas' as AppView,
              Icon: Calendar,
            },
            {
              title: '¿Necesitas ayuda?',
              desc: 'Crea un ticket o escríbenos directamente a soporte.',
              cta: 'Crear ticket',
              view: 'tickets' as AppView,
              Icon: Headphones,
            },
          ].map(({ title, desc, cta, view, Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#bbf7d0] bg-white p-4 text-center shadow-xs"
            >
              <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#0b7a4b]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-2.5 text-xs font-extrabold text-[#06143d]">
                {title}
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#5c6f84]">
                {desc}
              </p>
              {onNavigateView && (
                <button
                  type="button"
                  onClick={() => onNavigateView(view)}
                  className="mt-3 h-8 w-full rounded-lg border border-[#0b7a4b] bg-white text-[11px] font-bold text-[#0b7a4b] hover:bg-[#ecfdf5]"
                >
                  {cta}
                </button>
              )}
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
