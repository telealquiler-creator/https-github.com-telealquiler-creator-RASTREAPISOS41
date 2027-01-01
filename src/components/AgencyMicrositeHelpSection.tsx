import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import type { AgencyMicrositeConfig } from '../lib/agencyMicrosite';
import type { ExtendedTourDefinition } from '../lib/extendedTours';

interface AgencyMicrositeHelpSectionProps {
  agency: AgencyMicrositeConfig;
  tours: readonly ExtendedTourDefinition[];
  onStartTour: (tour: ExtendedTourDefinition) => void;
  onNavigateSection: (pageSlug: string) => void;
}

export function AgencyMicrositeHelpSection({
  agency,
  tours,
  onStartTour,
  onNavigateSection,
}: AgencyMicrositeHelpSectionProps) {
  const [query, setQuery] = useState('');

  const filteredTours = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (!q) return tours;
    return tours.filter((tour) => {
      const haystack = `${tour.label} ${tour.shortLabel} ${tour.description} ${tour.steps
        .map((s) => `${s.title} ${s.summary}`)
        .join(' ')}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return haystack.includes(q);
    });
  }, [tours, query]);

  return (
    <section
      data-testid="microsite-help-page"
      className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p
            className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] uppercase"
            style={{ color: '#A68329' }}
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ayuda y recorridos guiados</span>
          </p>
          <h1
            className="mt-2 font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl"
            style={{ color: agency.colors.textDark }}
          >
            ¿Cómo usar la web de {agency.name}?
          </h1>
          <p
            className="mt-2 max-w-2xl text-sm leading-relaxed sm:text-base"
            style={{ color: agency.colors.textMuted }}
          >
            Elige cualquier sección para abrir su recorrido paso a paso y descubrir cómo buscar inmuebles, calcular hipoteca, enviar valoraciones, reseñas, opiniones o reclamaciones.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            aria-hidden="true"
          />
          <input
            type="text"
            role="searchbox"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar guía o sección…"
            aria-label="Buscar guía o sección"
            className="h-11 w-full rounded-xl border border-black/15 bg-white pr-9 pl-10 text-sm text-[#14171D] outline-none focus:border-[#A68329]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#6B7280] hover:bg-black/5 hover:text-[#14171D]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Quick tip bar */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AD51]/40 bg-[#FAF7EE] px-5 py-3.5 text-xs text-[#4B4331] sm:text-sm">
        <p>
          <strong>Consejo rápido:</strong> en cualquier página de {agency.name} puedes pulsar el botón{' '}
          <span className="font-bold">«Recorrido»</span> para abrir la ayuda de esa sección sin salir de lo que estás haciendo.
        </p>
        <span className="shrink-0 rounded-lg bg-[#14171D] px-2.5 py-1 text-[11px] font-bold text-[#F5D78E] tabular-nums">
          {tours.length} recorridos disponibles
        </span>
      </div>

      {/* Grid of section tours */}
      {filteredTours.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center">
          <p className="text-sm font-bold text-[#14171D]">
            No hay recorridos que coincidan con «{query}».
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 text-xs font-bold text-[#A68329] underline underline-offset-4"
          >
            Ver todos los recorridos
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTours.map((tour) => (
            <article
              key={tour.id}
              data-testid={`microsite-help-card-${tour.id}`}
              className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#F6F4EE] px-2 py-0.5 text-[10.5px] font-bold tracking-wide text-[#7A6120] uppercase">
                    <Compass className="h-3 w-3" aria-hidden="true" />
                    <span>{tour.shortLabel}</span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#6B7280] tabular-nums">
                    {tour.steps.length} {tour.steps.length === 1 ? 'paso' : 'pasos'}
                  </span>
                </div>
                <h2
                  className="mt-3 font-editorial-serif text-xl font-semibold"
                  style={{ color: agency.colors.textDark }}
                >
                  {tour.label}
                </h2>
                <p
                  className="mt-1.5 text-xs leading-relaxed sm:text-[13px]"
                  style={{ color: agency.colors.textMuted }}
                >
                  {tour.description}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-black/5 pt-4">
                <button
                  type="button"
                  data-testid={`microsite-help-launch-${tour.id}`}
                  onClick={() => onStartTour(tour)}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-extrabold tracking-wide transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ver recorrido</span>
                </button>
                {tour.micrositePageSlug && tour.micrositePageSlug !== 'ayuda' && (
                  <button
                    type="button"
                    onClick={() => onNavigateSection(tour.micrositePageSlug!)}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-black/15 bg-white px-3 text-xs font-bold text-[#14171D] transition-colors hover:bg-[#F6F4EE]"
                  >
                    <span>Ir</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
