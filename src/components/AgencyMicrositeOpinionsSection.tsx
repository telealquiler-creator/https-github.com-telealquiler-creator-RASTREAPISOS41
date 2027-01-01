import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquareHeart,
  Star,
} from 'lucide-react';
import type { AgencyMicrositeConfig } from '../lib/agencyMicrosite';

export type OpinionCategory =
  | 'Atención recibida'
  | 'Proceso de visita'
  | 'Web y herramientas'
  | 'Sugerencia'
  | 'Otra';

export interface AgencyOpinionEntry {
  id: string;
  authorName: string;
  category: OpinionCategory;
  rating?: number;
  comment: string;
  createdAt: string;
}

interface AgencyMicrositeOpinionsSectionProps {
  agency: AgencyMicrositeConfig;
}

const OPINION_CATEGORIES: OpinionCategory[] = [
  'Atención recibida',
  'Proceso de visita',
  'Web y herramientas',
  'Sugerencia',
  'Otra',
];

function getStorageKey(slug: string): string {
  return `rastreapisos_agency_opinions_${slug.toLowerCase()}`;
}

function getDefaultOpinions(agencyName: string): AgencyOpinionEntry[] {
  return [
    {
      id: 'op-seed-1',
      authorName: 'Marta G.',
      category: 'Atención recibida',
      rating: 5,
      comment: `Muy buena comunicación con ${agencyName} desde el primer mensaje. Nos explicaron todos los gastos con transparencia.`,
      createdAt: '2026-12-12T10:00:00.000Z',
    },
    {
      id: 'op-seed-2',
      authorName: 'Carlos R.',
      category: 'Web y herramientas',
      rating: 5,
      comment: 'La calculadora de hipoteca y el mapa ayudan muchísimo a comparar zonas antes de llamar.',
      createdAt: '2026-12-18T16:30:00.000Z',
    },
    {
      id: 'op-seed-3',
      authorName: 'Elena M.',
      category: 'Sugerencia',
      rating: 4,
      comment: 'Estaría genial añadir aún más vídeos cortos en las fichas de alquiler.',
      createdAt: '2026-12-22T09:15:00.000Z',
    },
  ];
}

function loadOpinions(slug: string, agencyName: string): AgencyOpinionEntry[] {
  try {
    const raw = window.localStorage.getItem(getStorageKey(slug));
    if (!raw) return getDefaultOpinions(agencyName);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return getDefaultOpinions(agencyName);
    }
    return parsed;
  } catch {
    return getDefaultOpinions(agencyName);
  }
}

function saveOpinions(slug: string, items: AgencyOpinionEntry[]): void {
  try {
    window.localStorage.setItem(getStorageKey(slug), JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function AgencyMicrositeOpinionsSection({
  agency,
}: AgencyMicrositeOpinionsSectionProps) {
  const [opinions, setOpinions] = useState<AgencyOpinionEntry[]>(() =>
    loadOpinions(agency.slug, agency.name)
  );
  const [filterCat, setFilterCat] = useState<'Todas' | OpinionCategory>('Todas');
  const [authorName, setAuthorName] = useState('');
  const [category, setCategory] = useState<OpinionCategory>('Atención recibida');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const visibleOpinions = useMemo(() => {
    if (filterCat === 'Todas') return opinions;
    return opinions.filter((o) => o.category === filterCat);
  }, [opinions, filterCat]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(false);
    if (comment.trim().length < 8) {
      setError('Escribe tu opinión o sugerencia (mínimo 8 caracteres).');
      return;
    }
    const entry: AgencyOpinionEntry = {
      id: `op-${Date.now().toString(36)}`,
      authorName: authorName.trim() || 'Visitante',
      category,
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...opinions];
    setOpinions(next);
    saveOpinions(agency.slug, next);
    setAuthorName('');
    setComment('');
    setRating(5);
    setSavedNotice(true);
  };

  return (
    <section
      data-testid="microsite-opinions-page"
      className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-16"
    >
      <p
        className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] uppercase"
        style={{ color: '#A68329' }}
      >
        <MessageSquareHeart className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Opiniones y sugerencias</span>
      </p>
      <h1
        className="mt-2 font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl"
        style={{ color: agency.colors.textDark }}
      >
        Tu opinión nos ayuda a mejorar
      </h1>
      <p
        className="mt-2.5 max-w-2xl text-sm leading-relaxed sm:text-base"
        style={{ color: agency.colors.textMuted }}
      >
        Comparte tu experiencia con {agency.name}, propón mejoras para la web o cuéntanos cómo podemos atenderte mejor.
      </p>

      <div className="mt-9 grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-2xl border border-black/10 bg-white p-6 shadow-xs"
        >
          <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
            Deja tu opinión
          </h2>

          <label className="block text-xs font-bold text-[#14171D]">
            <span>Tu nombre (opcional)</span>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Ej.: Laura S."
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>

          <label className="block text-xs font-bold text-[#14171D]">
            <span>Tema</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as OpinionCategory)}
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
            >
              {OPINION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="block text-xs font-bold text-[#14171D]">Valoración rápida</span>
            <div className="mt-1.5 flex items-center gap-1" role="radiogroup" aria-label="Valoración rápida">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={rating === s}
                  aria-label={`${s} estrellas`}
                  onClick={() => setRating(s)}
                  className="p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className="h-6 w-6"
                    fill={s <= rating ? agency.colors.accent : '#D9D5CC'}
                    color={s <= rating ? '#B58B2E' : '#D9D5CC'}
                  />
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs font-bold text-[#14171D]">
            <span>Comentario o sugerencia *</span>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Cuéntanos qué te parece el servicio o qué mejorarías…"
              className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}
          {savedNotice && (
            <p className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>¡Gracias! Tu opinión ya aparece publicada.</span>
            </p>
          )}

          <button
            type="submit"
            className="h-10 w-full rounded-xl text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90"
            style={{
              backgroundColor: agency.colors.accent,
              color: agency.colors.accentText,
            }}
          >
            Publicar opinión
          </button>
        </form>

        {/* Opinions list */}
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['Todas', ...OPINION_CATEGORIES] as const).map((cat) => {
              const active = filterCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#14171D] bg-[#14171D] text-white'
                      : 'border-black/10 bg-white text-[#4B5563] hover:border-black/25'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-3">
            {visibleOpinions.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-black/15 bg-white px-5 py-8 text-center text-xs text-[#5F6570]">
                Todavía no hay opiniones en «{filterCat}». ¡Sé el primero en aportar tu punto de vista!
              </p>
            ) : (
              visibleOpinions.map((op) => (
                <article
                  key={op.id}
                  data-testid="microsite-opinion-card"
                  className="rounded-2xl border border-black/10 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#14171D]">{op.authorName}</span>
                      <span className="rounded-md bg-[#F6F4EE] px-2 py-0.5 text-[10.5px] font-bold text-[#7A6120]">
                        {op.category}
                      </span>
                    </div>
                    {typeof op.rating === 'number' && (
                      <div className="flex items-center gap-0.5" aria-label={`${op.rating} de 5`}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className="h-3.5 w-3.5"
                            fill={s <= op.rating! ? agency.colors.accent : '#D9D5CC'}
                            color={s <= op.rating! ? '#B58B2E' : '#D9D5CC'}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#374151]">{op.comment}</p>
                  <p className="mt-2 text-[11px] text-[#6B7280]">
                    {new Date(op.createdAt).toLocaleDateString('es-ES')}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
