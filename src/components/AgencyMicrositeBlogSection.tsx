import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Search, X } from 'lucide-react';
import {
  type AgencyBlogPost,
  type AgencyMicrositeConfig,
  formatSpanishLongDate,
} from '../lib/agencyMicrosite';

interface AgencyMicrositeBlogSectionProps {
  agency: AgencyMicrositeConfig;
  onContactAboutPost: (message: string, subject: string) => void;
}

export function AgencyMicrositeBlogSection({
  agency,
  onContactAboutPost,
}: AgencyMicrositeBlogSectionProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [activePost, setActivePost] = useState<AgencyBlogPost | null>(null);

  const publishedPosts = useMemo(
    () =>
      agency.blogPosts
        .filter((p) => p.published)
        .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || '')),
    [agency.blogPosts]
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of publishedPosts) {
      if (p.category) set.add(p.category);
    }
    return ['Todas', ...Array.from(set)];
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedPosts.filter((p) => {
      if (selectedCategory !== 'Todas' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return `${p.title} ${p.excerpt} ${p.category} ${p.body}`.toLowerCase().includes(q);
    });
  }, [publishedPosts, selectedCategory, query]);

  return (
    <section
      data-testid="microsite-blog-section"
      className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl"
            style={{ color: agency.colors.textDark }}
          >
            Tablón de noticias
          </h1>
          <p className="mt-2.5 text-sm sm:text-base" style={{ color: agency.colors.textMuted }}>
            Novedades, consejos y todo lo que pasa en nuestra oficina.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 opacity-45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar artículo..."
              className="h-10 w-full rounded-lg border border-black/15 bg-white pr-3 pl-9 text-sm text-[#14171D] outline-none focus:border-black/40 sm:w-56"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filtrar por categoría"
            className="h-10 rounded-lg border border-black/15 bg-white px-3 text-sm text-[#14171D] outline-none focus:border-black/40"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-black/15 p-10 text-center">
          <p className="text-sm font-semibold" style={{ color: agency.colors.textDark }}>
            No se han encontrado artículos con ese criterio.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('Todas');
            }}
            className="mt-3 text-xs font-bold underline"
            style={{ color: agency.colors.accent }}
          >
            Mostrar todos los artículos
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              onClick={() => setActivePost(post)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-black/10 bg-white transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECEAE3]">
                <img
                  src={post.coverUrl || '/src/assets/images/barrio_russafa_1798590109417.jpg'}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span
                  className="absolute right-2.5 bottom-2.5 rounded px-2 py-0.5 text-[10px] font-bold tracking-wide"
                  style={{
                    backgroundColor: agency.colors.primaryDark,
                    color: agency.colors.accent,
                  }}
                >
                  {agency.monogram}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <p
                  className="text-[11px] font-bold"
                  style={{ color: agency.colors.accent === '#FFFFFF' ? '#B58B2E' : '#B58B2E' }}
                >
                  {formatSpanishLongDate(post.publishedAt)}
                </p>
                <h2
                  className="mt-1.5 font-editorial-serif text-[17px] leading-snug font-semibold transition-opacity group-hover:opacity-80"
                  style={{ color: agency.colors.textDark }}
                >
                  {post.title}
                </h2>
                <p
                  className="mt-2 line-clamp-4 text-[13px] leading-relaxed"
                  style={{ color: agency.colors.textMuted }}
                >
                  {post.excerpt}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activePost.title}
          onClick={() => setActivePost(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[#ECEAE3]">
              <img
                src={activePost.coverUrl || '/src/assets/images/barrio_russafa_1798590109417.jpg'}
                alt={activePost.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Cerrar artículo"
                className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="rounded px-2 py-0.5 font-bold"
                  style={{
                    backgroundColor: agency.colors.surfaceAlt,
                    color: agency.colors.textDark,
                  }}
                >
                  {activePost.category}
                </span>
                <span style={{ color: agency.colors.textMuted }}>
                  {formatSpanishLongDate(activePost.publishedAt)} · {activePost.readingTime}
                </span>
              </div>

              <h2
                className="font-editorial-serif text-2xl leading-tight font-semibold sm:text-3xl"
                style={{ color: agency.colors.textDark }}
              >
                {activePost.title}
              </h2>

              <div
                className="space-y-3 text-sm leading-relaxed"
                style={{ color: agency.colors.textMuted }}
              >
                {activePost.body.split(/\n+/).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div
                className="mt-6 flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
                style={{ backgroundColor: agency.colors.surfaceAlt }}
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#14171D]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B58B2E]" aria-hidden="true" />
                  <span>¿Te surge alguna duda sobre este tema en {agency.city}?</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const post = activePost;
                    setActivePost(null);
                    onContactAboutPost(
                      `Hola, he leído vuestro artículo "${post.title}" y me gustaría haceros una consulta.`,
                      `Consulta desde blog: ${post.title}`
                    );
                  }}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-4 text-xs font-extrabold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  <span>Consultar a {agency.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
