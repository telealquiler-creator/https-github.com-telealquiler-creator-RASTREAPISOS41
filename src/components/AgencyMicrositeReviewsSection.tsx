import { useState } from 'react';
import { CheckCircle2, ExternalLink, Star } from 'lucide-react';
import type { AgencyMicrositeConfig } from '../lib/agencyMicrosite';

interface AgencyMicrositeReviewsSectionProps {
  agency: AgencyMicrositeConfig;
  onSubmitFeedback: (payload: {
    rating: number;
    authorName: string;
    comment: string;
  }) => Promise<void>;
}

export function AgencyMicrositeReviewsSection({
  agency,
  onSubmitFeedback,
}: AgencyMicrositeReviewsSectionProps) {
  const [hovered, setHovered] = useState(0);
  const [rating, setRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const googleUrl =
    agency.googleReviewsUrl ||
    `https://www.google.com/search?q=${encodeURIComponent(`${agency.name} ${agency.city} reseñas`)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    setSubmitting(true);
    try {
      await onSubmitFeedback({
        rating,
        authorName: authorName.trim() || 'Cliente',
        comment: comment.trim(),
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      data-testid="microsite-reviews-page"
      className="flex min-h-[62vh] flex-col items-center justify-center bg-white px-5 py-16 sm:px-8"
    >
      <div className="w-full max-w-lg text-center">
        <h1
          className="font-editorial-serif text-3xl font-bold tracking-tight sm:text-[42px]"
          style={{ color: '#111317' }}
        >
          ¿Qué tal con {agency.name}?
        </h1>
        <p className="mt-2.5 text-sm text-[#374151] sm:text-base">
          Toca las estrellas. Es un minuto y nos ayuda mucho.
        </p>

        <div className="mt-8">
          <p className="text-sm font-bold text-[#111317]">Tu puntuación</p>
          <div
            className="mt-4 flex items-center justify-center gap-2 sm:gap-3"
            role="radiogroup"
            aria-label="Tu puntuación"
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hovered || rating);
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} estrella${star === 1 ? '' : 's'}`}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => {
                    setRating(star);
                    setSubmitted(false);
                  }}
                  className="p-1 transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className="h-11 w-11 sm:h-12 sm:w-12"
                    strokeWidth={1.25}
                    fill={active ? agency.colors.accent : '#D9D5CC'}
                    color={active ? '#B58B2E' : '#D9D5CC'}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {rating > 0 && !submitted && (
          <form onSubmit={handleSubmit} className="mt-7 space-y-3 rounded-2xl border border-black/10 bg-[#FAF9F6] p-5 text-left">
            <p className="text-xs font-semibold text-[#14171D]">
              {rating >= 4
                ? `¡Gracias por tu valoración de ${rating}/5! Si te apetece, déjanos un comentario breve.`
                : `Lamentamos no haber cumplido al 100%. Cuéntanos qué podemos mejorar y lo revisaremos en ${agency.contactEmail}.`}
            </p>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Tu nombre (opcional)"
              className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm"
            />
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                rating >= 4
                  ? '¿Qué es lo que más te ha gustado?'
                  : '¿Qué podríamos mejorar?'
              }
              className="w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="h-10 w-full rounded-lg text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              {submitting ? 'Enviando...' : 'Enviar reseña'}
            </button>
          </form>
        )}

        {submitted && (
          <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-left">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  ¡Muchas gracias por tu valoración!
                </p>
                <p className="mt-1 text-xs text-emerald-900/80">
                  Hemos registrado tu puntuación ({rating}/5) para el equipo de {agency.name}.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6">
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111317] underline underline-offset-4 hover:opacity-75"
          >
            <span>Escribir directamente en Google</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {agency.reviews && agency.reviews.length > 0 && (
          <div className="mt-12 border-t border-black/10 pt-8 text-left">
            <h2 className="text-xs font-extrabold tracking-widest text-[#5F6570] uppercase">
              Últimas opiniones de clientes
            </h2>
            <div className="mt-4 space-y-3">
              {agency.reviews.slice(0, 6).map((rev) => (
                <div key={rev.id} className="rounded-xl border border-black/10 bg-[#FAF9F6] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#14171D]">{rev.authorName}</span>
                    <span className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className="h-3.5 w-3.5"
                          fill={s <= rev.rating ? agency.colors.accent : '#D9D5CC'}
                          color={s <= rev.rating ? '#B58B2E' : '#D9D5CC'}
                        />
                      ))}
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">{rev.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
