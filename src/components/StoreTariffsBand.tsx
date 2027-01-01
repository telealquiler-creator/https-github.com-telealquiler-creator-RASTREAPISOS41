import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  FileCheck2,
  KeyRound,
  ShoppingCart,
  Store,
} from 'lucide-react';
import {
  ACCESS_PASS_PRODUCT_IDS,
  STORE_PRODUCTS,
  formatEur,
} from '../lib/store';
import { RENTAL_GUIDES } from '../lib/rentalGuides';
import type { AppView } from '../types';

interface StoreTariffsBandProps {
  onNavigate: (view: AppView) => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

export function StoreTariffsBand({
  onNavigate,
  title = 'Tarifas reales de la Tienda',
  subtitle = 'Tanto si usas cuenta gratuita (Freemium) como si activas acceso total (Premium), solo pagas por lo que necesitas. Pago único, IVA incluido y sin renovaciones automáticas.',
  compact = false,
  className = '',
}: StoreTariffsBandProps) {
  const accessPasses = ACCESS_PASS_PRODUCT_IDS.map((id) => STORE_PRODUCTS[id]);
  const single = STORE_PRODUCTS.single_listing;
  const pack5 = STORE_PRODUCTS.pack_5;
  const pack15 = STORE_PRODUCTS.pack_15;
  const visitPerAppt = STORE_PRODUCTS.visit_per_appointment;
  const visitConcierge = STORE_PRODUCTS.visit_concierge;
  const cert = STORE_PRODUCTS.certificado_solvente;
  const certPack = STORE_PRODUCTS.pack_certificado_10_habs;
  const preStudy = STORE_PRODUCTS.preestudio_aseguradora;
  const waPro = STORE_PRODUCTS.whatsapp_priority;

  return (
    <section
      data-testid="inicio-store-tariffs-band"
      className={`border-y border-[#e2e8f0] bg-[#f8fafc] ${compact ? 'py-12 lg:py-16' : 'py-16 lg:py-22'} ${className}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ff4d36]">
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>Precios oficiales · Búsqueda de particulares multipor­tal</span>
            </p>
            <h2 className="mt-2 text-[clamp(1.85rem,3.2vw,2.6rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
              {title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4f6278] sm:text-base">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            data-testid="store-tariffs-go-store-btn"
            onClick={() => onNavigate('tienda')}
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>Ir a la Tienda</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Access passes (1d, 7d, 15d, 30d, 60d) */}
        <div className="mt-10">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#06143d]">
              Pases de acceso total a todos los contactos (particulares multipor­tal)
            </h3>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400e]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Incluyen las {RENTAL_GUIDES.length} guías descargables Premium</span>
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {accessPasses.map((pass) => {
              const isBestValue = pass.id === 'access_60d';
              const isMonth = pass.id === 'access_30d';
              return (
                <article
                  key={pass.id}
                  data-testid={`tariff-card-${pass.id}`}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                    isBestValue
                      ? 'border-[#06143d] bg-[#06143d] text-white shadow-sm'
                      : isMonth
                      ? 'border-[#2541ff] bg-white'
                      : 'border-[#dce3ec] bg-white hover:border-[#06143d]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold uppercase tracking-wide ${
                          isBestValue
                            ? 'text-[#ff7a66]'
                            : isMonth
                            ? 'text-[#2541ff]'
                            : 'text-[#64748b]'
                        }`}
                      >
                        {pass.durationDays} {pass.durationDays === 1 ? 'día' : 'días'}
                      </span>
                      {pass.badge && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            isBestValue
                              ? 'bg-[#ff4d36] text-white'
                              : isMonth
                              ? 'bg-[#eef2ff] text-[#2541ff]'
                              : 'bg-[#f1f5f9] text-[#475569]'
                          }`}
                        >
                          {pass.badge}
                        </span>
                      )}
                    </div>

                    <p
                      className={`mt-3 text-3xl font-extrabold tracking-tight tabular-nums ${
                        isBestValue ? 'text-white' : 'text-[#06143d]'
                      }`}
                    >
                      {formatEur(pass.price)}
                    </p>
                    <p
                      className={`mt-1 text-[11px] font-medium ${
                        isBestValue ? 'text-slate-300' : 'text-[#64748b]'
                      }`}
                    >
                      Pago único · IVA incl.
                    </p>

                    <ul
                      className={`mt-4 space-y-1.5 border-t pt-3.5 text-xs ${
                        isBestValue
                          ? 'border-white/15 text-slate-200'
                          : 'border-[#eef2f6] text-[#334155]'
                      }`}
                    >
                      <li className="flex items-start gap-1.5">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            isBestValue ? 'text-[#ff7a66]' : 'text-[#0b7a4b]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>Todos los teléfonos y WhatsApp</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            isBestValue ? 'text-[#ff7a66]' : 'text-[#0b7a4b]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>Pruebas de verificación y fotos</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('tienda')}
                    className={`mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                      isBestValue
                        ? 'bg-[#ff4d36] text-white hover:bg-[#e13c26]'
                        : 'bg-[#f1f5f9] text-[#06143d] hover:bg-[#06143d] hover:text-white'
                    }`}
                  >
                    <span>Elegir en Tienda</span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {/* Pay-per-listing + packs + visit concierge + solvency */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {/* Card 1: Single listing & contact packs */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#dce3ec] bg-white p-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff1ee] text-[#ff4d36]">
                  <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-extrabold text-[#06143d]">
                  Pago por anuncio suelto
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#4f6278]">
                Ideal si estás en cuenta gratuita y solo te interesa contactar con uno o varios
                propietarios concretos.
              </p>

              <dl className="mt-4 space-y-2.5 border-t border-[#eef2f6] pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="font-semibold text-[#334155]">
                    {single.shortName}
                  </dt>
                  <dd className="shrink-0 font-mono font-extrabold text-[#06143d] tabular-nums">
                    {formatEur(single.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">
                    {pack5.shortName}{' '}
                    <span className="text-xs text-[#64748b]">(0,80 €/u)</span>
                  </dt>
                  <dd className="shrink-0 font-mono font-bold text-[#06143d] tabular-nums">
                    {formatEur(pack5.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">
                    {pack15.shortName}{' '}
                    <span className="text-xs text-[#64748b]">(0,65 €/u)</span>
                  </dt>
                  <dd className="shrink-0 font-mono font-bold text-[#06143d] tabular-nums">
                    {formatEur(pack15.price)}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('tienda')}
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#cbd5e1] bg-white text-xs font-bold text-[#06143d] transition-colors hover:border-[#06143d] hover:bg-[#f8fafc]"
            >
              <span>Ver desbloqueos en Tienda</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>

          {/* Card 2: Visit management */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#dce3ec] bg-white p-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef2ff] text-[#2541ff]">
                  <CalendarClock className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-extrabold text-[#06143d]">
                  Gestión de visitas por ti
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#4f6278]">
                Nuestro equipo contacta por WhatsApp y teléfono con el propietario particular,
                confirma disponibilidad y te coordina las visitas.
              </p>

              <dl className="mt-4 space-y-2.5 border-t border-[#eef2f6] pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="font-semibold text-[#334155]">
                    Cita concertada confirmada
                  </dt>
                  <dd className="shrink-0 font-mono font-extrabold text-[#06143d] tabular-nums">
                    {formatEur(visitPerAppt.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">
                    {visitConcierge.shortName} (VIP)
                  </dt>
                  <dd className="shrink-0 font-mono font-bold text-[#06143d] tabular-nums">
                    {formatEur(visitConcierge.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">{waPro.shortName}</dt>
                  <dd className="shrink-0 font-mono font-bold text-[#06143d] tabular-nums">
                    {formatEur(waPro.price)}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('tienda')}
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#cbd5e1] bg-white text-xs font-bold text-[#06143d] transition-colors hover:border-[#06143d] hover:bg-[#f8fafc]"
            >
              <span>Contratar en la Tienda</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>

          {/* Card 3: Solvency & bundles */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#dce3ec] bg-white p-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#0b7a4b]">
                  <FileCheck2 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-extrabold text-[#06143d]">
                  Solvencia y packs verificados
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#4f6278]">
                Refuerza tu candidatura frente a propietarios particulares con documentación clara
                y habitaciones comprobadas.
              </p>

              <dl className="mt-4 space-y-2.5 border-t border-[#eef2f6] pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="font-semibold text-[#334155]">
                    {cert.shortName} (A+ a G)
                  </dt>
                  <dd className="shrink-0 font-mono font-extrabold text-[#06143d] tabular-nums">
                    {formatEur(cert.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">
                    {certPack.shortName}{' '}
                    {certPack.originalPrice ? (
                      <span className="text-xs text-[#94a3b8] line-through">
                        {formatEur(certPack.originalPrice)}
                      </span>
                    ) : null}
                  </dt>
                  <dd className="shrink-0 font-mono font-bold text-[#0b7a4b] tabular-nums">
                    {formatEur(certPack.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">{preStudy.shortName}</dt>
                  <dd className="shrink-0 font-mono font-bold text-[#06143d] tabular-nums">
                    {formatEur(preStudy.price)}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('tienda')}
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#cbd5e1] bg-white text-xs font-bold text-[#06143d] transition-colors hover:border-[#06143d] hover:bg-[#f8fafc]"
            >
              <span>Abrir Tienda virtual</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>
        </div>

        <p className="mt-5 text-center text-xs text-[#64748b]">
          Todos los precios corresponden al catálogo real de la Tienda virtual (IVA incluido).
          También dispones de acceso gratuito para explorar el buscador antes de desbloquear cualquier contacto.
        </p>
      </div>
    </section>
  );
}
