import { ArrowRight, Building2, CheckCircle2, GraduationCap, HeartHandshake, KeyRound, ShoppingCart, Star, Truck, Users } from 'lucide-react';
import clientsHeroImg from '../assets/images/rastreapisos_clients_hero_1798742162557.jpg';
import { STORE_PRODUCTS, formatEur } from '../lib/store';
import { StoreTariffsBand } from './StoreTariffsBand';
import { PageMotionWrapper } from './PageMotionWrapper';
import type { AppView } from '../types';

interface SatisfiedClientsViewProps {
  onNavigate: (view: AppView) => void;
}

const CLIENT_PROFILES = [
  {
    id: 'familias',
    title: 'Familias en mudanza',
    detail: 'Encuentran viviendas de particulares sin perder tardes filtrando duplicados.',
    icon: Users,
  },
  {
    id: 'estudiantes',
    title: 'Estudiantes universitarios',
    detail: 'Acceso rápido a pisos compartidos y habitaciones en zonas conectadas de Valencia.',
    icon: GraduationCap,
  },
  {
    id: 'propietarios',
    title: 'Propietarios particulares',
    detail: 'Publican gratis en pocos pasos y reciben interesados reales sin llamadas en frío.',
    icon: KeyRound,
  },
  {
    id: 'agencias',
    title: 'Agencias colaboradoras',
    detail: 'Profesionales locales que buscan producto verificado y herramientas ágiles.',
    icon: Building2,
  },
  {
    id: 'reubicacion',
    title: 'Profesionales desplazados',
    detail: 'Traslados laborales con agenda de visitas organizada antes de llegar a la ciudad.',
    icon: Truck,
  },
  {
    id: 'inversores',
    title: 'Pequeños inversores',
    detail: 'Seguimiento ordenado de precios por barrio y contactos directos.',
    icon: HeartHandshake,
  },
] as const;

const TESTIMONIALS = [
  {
    quote:
      'Necesitábamos un piso en menos de dos semanas en Ruzafa y con RastreaPisos ahorramos horas de llamadas. Hablamos directamente con el propietario.',
    author: 'Marta y David R.',
    role: 'Inquilinos en Valencia',
    rating: 5,
  },
  {
    quote:
      'Lo que más valoro es que los anuncios están filtrados y ves rápido qué sigue disponible. En pocos días ya teníamos tres visitas cerradas.',
    author: 'Elena S.',
    role: 'Estudiante de máster',
    rating: 5,
  },
  {
    quote:
      'Dormí en mi coche toda la noche, pero Toni me ayudó a encontrar piso. Aconsejo a todos que cojan el servicio MEDIO para encontrar piso en Valencia.',
    author: 'Hangin Bengasi',
    role: 'Cliente verificado · Valencia',
    rating: 4,
  },
] as const;

const TRUST_HIGHLIGHTS = [
  { value: '4,5 / 5', label: 'Puntuación media en Google Reseñas' },
  { value: '5 estrellas', label: 'Nuestro objetivo en cada búsqueda' },
  { value: 'Directo', label: 'Contacto con particulares y propietarios' },
] as const;

export function SatisfiedClientsView({ onNavigate }: SatisfiedClientsViewProps) {
  return (
    <PageMotionWrapper testId="satisfied-clients-view" className="bg-white text-[#06143d]">
      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-[#e2e8f0] bg-gradient-to-b from-white via-white to-[#f3f6fd] py-14 lg:py-22">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-[#ff4d36]">Opiniones reales</p>
            <h1 className="mt-2 text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06] font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
              Clientes satisfechos.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4f6278]">
              No lo decimos nosotros para vender mejor nuestros servicios: la puntuación que nos dan
              nuestros clientes tras contratar RastreaPisos es de una media de{' '}
              <strong className="font-bold text-[#06143d]">4,5 estrellas en Google Reseñas</strong>,
              lo que nos impulsa a seguir mejorando cada día porque nuestro objetivo es ser una
              empresa <strong className="font-bold text-[#ff4d36]">¡CINCO ESTRELLAS!</strong>
            </p>

            {/* Star summary */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1" aria-label="4,5 de 5 estrellas">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <Star
                    key={idx}
                    className={`h-5 w-5 ${
                      idx < 4
                        ? 'fill-[#f59e0b] text-[#f59e0b]'
                        : 'fill-[#fde68a] text-[#f59e0b]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="text-sm font-extrabold text-[#06143d] tabular-nums">
                4,5 / 5 en Google Reseñas
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('buscar')}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
              >
                <span>Empezar a buscar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('equipo-valencia')}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-5 text-sm font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
              >
                <span>Conoce al Equipo Internacional</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <img
              src={clientsHeroImg}
              alt="Clientes satisfechos con el servicio de búsqueda de vivienda de RastreaPisos"
              className="mx-auto w-full max-w-lg rounded-2xl object-contain"
            />
          </div>
        </div>
      </section>

      {/* Metrics band */}
      <section className="border-b border-[#e2e8f0] bg-white py-10">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-3 sm:px-6">
          {TRUST_HIGHLIGHTS.map((stat) => (
            <div key={stat.label} className="text-center sm:text-left">
              <p className="text-3xl font-extrabold tracking-tight text-[#06143d] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-[#4f6278]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Client profiles grid */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-22">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(2rem,3.6vw,3rem)] leading-tight font-extrabold tracking-tight text-[#06143d]">
            Conoce a nuestros <span className="text-[#ff4d36]">clientes.</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4f6278]">
            Nos sentimos orgullosos de ser sus compañeros de viaje. Estos son los perfiles que
            confían en RastreaPisos para encontrar, alquilar o gestionar vivienda con tranquilidad.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CLIENT_PROFILES.map((profile) => {
            const Icon = profile.icon;
            return (
              <article
                key={profile.id}
                className="flex flex-col rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-6 transition-colors hover:border-[#2541ff] hover:bg-white"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef2ff] text-[#2541ff]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-[#06143d]">{profile.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4f6278]">{profile.detail}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Authentic testimonials */}
      <section className="border-t border-[#e2e8f0] bg-[#f4f7fc] py-16 lg:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#2541ff]">Experiencias destacadas</p>
              <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-[#06143d]">
                Lo que dicen quienes ya han alquilado con nosotros
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tienda')}
              className="inline-flex h-10 items-center gap-2 text-sm font-bold text-[#ff4d36] hover:underline"
            >
              <span>Ver tarifas en la Tienda</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.author}
                className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-7"
              >
                <div>
                  <div className="flex items-center gap-0.5" aria-label={`${item.rating} de 5 estrellas`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < item.rating
                            ? 'fill-[#f59e0b] text-[#f59e0b]'
                            : 'text-[#cbd5e1]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-sm leading-relaxed text-[#334155]">
                    “{item.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-2 border-t border-[#eef2f6] pt-4">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold text-[#06143d]">{item.author}</p>
                    <p className="text-xs text-[#64748b]">{item.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Real Store Tariffs */}
      <StoreTariffsBand
        onNavigate={onNavigate}
        compact
        title="Empieza con las mismas tarifas reales de la Tienda"
        subtitle={`Desbloquea un anuncio particular desde ${formatEur(STORE_PRODUCTS.single_listing.price)}, activa acceso total de 1 a 60 días o deja que gestionemos tus visitas.`}
      />

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#06143d] p-8 text-white sm:flex-row sm:items-center lg:p-10">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              ¿Quieres ser nuestro próximo caso de éxito?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#cbd5e1]">
              Descubre cómo funciona el servicio, revisa la Tienda virtual o habla directamente con nuestro Equipo Internacional.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('tienda')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Ir a la Tienda</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('como-funciona')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20"
            >
              <span>Cómo funciona</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contactar')}
              className="inline-flex h-11 items-center whitespace-nowrap rounded-lg border border-white/25 px-5 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              Contactar
            </button>
          </div>
        </div>
      </section>
    </PageMotionWrapper>
  );
}
