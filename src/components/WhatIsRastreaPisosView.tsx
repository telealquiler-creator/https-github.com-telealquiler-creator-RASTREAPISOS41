import {
  ArrowRight,
  BellRing,
  Clock,
  FileSearch,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { StoreTariffsBand } from './StoreTariffsBand';
import { PageMotionWrapper } from './PageMotionWrapper';
import type { AppView } from '../types';

interface WhatIsRastreaPisosViewProps {
  onNavigate: (view: AppView) => void;
  totalListingsCount?: number;
}

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Recibimos tu contratación',
    description:
      'Nos indicas zona, presupuesto, habitaciones y prioridades en un formulario sencillo de dos minutos.',
    icon: Mail,
    accent: 'text-[#2541ff] bg-[#eef2ff]',
  },
  {
    number: '02',
    title: 'Avisamos a todo el equipo',
    description:
      'Activamos a nuestros House Hunters (cazadores de casas), que buscan manualmente en los portales sin IA ni rastreadores automáticos que infrinjan sus normas.',
    icon: BellRing,
    accent: 'text-[#ff4d36] bg-[#fff1ee]',
  },
  {
    number: '03',
    title: 'Obtenemos la información',
    description:
      'Filtramos duplicados, comprobamos disponibilidad real y descartamos inmobiliarias encubiertas.',
    icon: FileSearch,
    accent: 'text-[#06143d] bg-[#f1f5f9]',
  },
  {
    number: '04',
    title: 'Te lo enviamos al momento',
    description:
      'Recibes las mejores viviendas verificadas ordenadas para que reserves visita antes que nadie.',
    icon: Rocket,
    accent: 'text-[#2541ff] bg-[#eef2ff]',
  },
];

const SUCCESS_STORIES = [
  {
    kicker: 'Alquiler familiar · Valencia',
    title: 'Encontramos piso para este matrimonio en 9 días',
    summary:
      'Buscaban vivienda de 3 habitaciones con ascensor cerca de colegios y presupuesto cerrado. Con alertas directas y llamadas verificadas cerraron contrato sin pagar intermediación.',
    ctaLabel: 'Ver cómo funciona',
    target: 'como-funciona' as AppView,
  },
  {
    kicker: 'Búsqueda prioritaria · Eixample',
    title: 'No hallaban piso de alquiler: así lo resolvimos',
    summary:
      'Después de semanas escribiendo en portales sin respuesta, activaron un perfil verificado y recibieron oportunidades de particulares recién publicadas.',
    ctaLabel: 'Explorar catálogo',
    target: 'buscar' as AppView,
  },
  {
    kicker: 'Guía práctica · Mudanza',
    title: 'Dónde guardar tus muebles mientras encuentras piso',
    summary:
      'Planificar el traslado reduce la presión al negociar fechas de entrada. Reunimos checklists, comparativas de trámites y consejos reales para cada cambio de vivienda.',
    ctaLabel: 'Ver trámites y guías',
    target: 'tramites' as AppView,
  },
];

const TEAM_ROLES = [
  {
    name: 'Coordinación de búsqueda',
    role: 'Escucha tus requisitos y activa el rastreo prioritario en tu ciudad.',
  },
  {
    name: 'Verificación de anuncios',
    role: 'Comprueba teléfonos, disponibilidad y origen particular en cada ficha.',
  },
  {
    name: 'Soporte directo por WhatsApp',
    role: 'Resuelve dudas sobre precios, barrios y preparación de visitas el mismo día.',
  },
  {
    name: 'Apoyo documental y jurídico',
    role: 'Revisa contratos LAU, fianzas, reservas y certificados antes de firmar.',
  },
];

const METRICS = [
  {
    label: 'Porcentaje de clientes que renuevan o contratan por recomendación',
    value: 78,
    detail: '78%',
    color: 'bg-[#2541ff]',
  },
  {
    label: 'Grado de satisfacción con la rapidez de respuesta y el trato',
    value: 92,
    detail: '92%',
    color: 'bg-[#ff4d36]',
  },
  {
    label: 'Solicitudes activas que reciben opciones verificadas en las primeras 48 h',
    value: 87,
    detail: '87%',
    color: 'bg-[#06143d]',
  },
];

export function WhatIsRastreaPisosView({
  onNavigate,
  totalListingsCount,
}: WhatIsRastreaPisosViewProps) {
  return (
    <PageMotionWrapper testId="what-is-rastreapisos-view" className="bg-white text-[#06143d]">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 lg:pt-16 lg:pb-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-[#ff4d36]">
              Qué es RastreaPisos
            </p>
            <h1 className="mt-3 text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[1.06] font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
              Fácil y rápido.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4f6278] sm:text-lg">
              Tus House Finders y nuestra plataforma combinan tecnología y verificación
              humana para encontrar viviendas de alquiler y compra directamente, sin
              duplicados ni pérdidas de tiempo.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="que-es-cta-como-funciona"
                onClick={() => onNavigate('como-funciona')}
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-6 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
              >
                <span>Cómo funciona</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-testid="que-es-cta-tienda"
                onClick={() => onNavigate('tienda')}
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-lg bg-[#06143d] px-6 text-sm font-bold text-white transition-colors hover:bg-[#102566]"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span>Ver tarifas en la Tienda</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {typeof totalListingsCount === 'number' && totalListingsCount > 0 && (
              <p className="mt-5 text-sm text-[#64748b] tabular-nums">
                {totalListingsCount.toLocaleString('es-ES')} anuncios en catálogo · Alquiler y compra · particulares y agencias verificadas
              </p>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl bg-[#f8fafc] p-3">
              <img
                src="/src/assets/images/rastreapisos_que_es_hero_1798741892320.jpg"
                alt="Asesor de RastreaPisos revisando viviendas verificadas, mapa y calendario"
                referrerPolicy="no-referrer"
                className="h-auto w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4-step overview */}
      <section className="border-t border-[#e2e8f0] bg-[#f8fafc] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-[clamp(1.85rem,3.2vw,2.6rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
              ¿Qué te ofrecemos?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4f6278]">
              Ayudamos a encontrar el inmueble que necesitas de una manera tan rápida como sencilla.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.number}
                  className="flex flex-col rounded-2xl border border-[#e2e8f0] bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${step.accent}`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-sm font-bold text-[#94a3b8] tabular-nums">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold leading-snug text-[#06143d]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4f6278]">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why RastreaPisos */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl bg-white p-2">
              <img
                src="/src/assets/images/rastreapisos_why_platform_1798741893016.jpg"
                alt="Mapa de viviendas verificadas y panel de control de RastreaPisos"
                referrerPolicy="no-referrer"
                className="h-auto w-full rounded-xl object-contain"
              />
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <h2 className="text-[clamp(1.85rem,3.2vw,2.5rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
              ¡Porque alguien tenía que inventarlo!
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4f6278]">
              Gracias al trabajo de todo el equipo, buscar vivienda deja de depender de
              actualizar diez portales cada hora. RastreaPisos reúne pisos, áticos,
              chalets, estudios, habitaciones y locales en un solo lugar, con filtros
              reales y seguimiento directo.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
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
                onClick={() => onNavigate('certificado')}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-5 text-sm font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
              >
                <span>Certificado de Solvencia</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stories */}
      <section className="border-y border-[#e2e8f0] bg-[#f4f7fc] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            {SUCCESS_STORIES.map((story) => (
              <article
                key={story.title}
                className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-7"
              >
                <div>
                  <p className="text-xs font-semibold text-[#64748b]">
                    {story.kicker}
                  </p>
                  <h3 className="mt-3 text-xl leading-snug font-extrabold text-[#06143d] [text-wrap:balance]">
                    {story.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4f6278]">
                    {story.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(story.target)}
                  className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-bold text-[#06143d] transition-colors hover:text-[#ff4d36]"
                >
                  <span>{story.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h2 className="text-[clamp(1.85rem,3.2vw,2.6rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
              Tecnología al servicio de tus House Finders
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4f6278]">
              Combinamos herramientas propias de filtrado, mapas inteligentes y alertas
              inmediatas con personas reales que conocen cada barrio y revisan el mercado
              a diario.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#334155]">
              <li className="flex items-start gap-3">
                <Search className="mt-0.5 h-5 w-5 shrink-0 text-[#2541ff]" aria-hidden="true" />
                <span>Búsqueda en lenguaje natural, mapa dibujable y comparativa por zonas.</span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#ff4d36]" aria-hidden="true" />
                <span>Detección y bloqueo de inmobiliarias encubiertas y anuncios duplicados.</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#06143d]" aria-hidden="true" />
                <span>Seguimiento de llamadas, visitas, favoritos y trámites desde un mismo panel.</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="mx-auto max-w-md overflow-hidden rounded-2xl bg-white p-2">
              <img
                src="/src/assets/images/rastreapisos_tech_mobile_1798741892912.jpg"
                alt="Aplicación móvil de RastreaPisos con alertas, calendario y mapa"
                referrerPolicy="no-referrer"
                className="h-auto w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="border-y border-[#e2e8f0] bg-[#f8fafc] py-14 lg:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex flex-col items-start gap-6 rounded-2xl border border-[#e2e8f0] bg-white p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-2xl font-extrabold text-[#2541ff]">
              AT
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#06143d]">
                Testimonio de Alberto
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[#4f6278]">
                “Los recomiendo. El trato es muy cercano y familiar, entienden que buscas
                un sitio real donde vivir y se implican de verdad hasta que encuentras
                piso. Les doy un diez.”
              </p>
              <p className="mt-4 text-sm font-bold text-[#06143d]">
                Alberto de la Torre
                <span className="font-normal text-[#64748b]">
                  {' '}· Inquilino de piso de 2 habitaciones · Valencia
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(1.85rem,3.2vw,2.6rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
            Conoce a los House Finders
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4f6278]">
            Especialistas dedicados a investigar el mercado en profundidad y enviarte
            justo la vivienda que encaja contigo en tiempo récord.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl bg-[#f8fafc] p-4 sm:p-6">
          <img
            src="/src/assets/images/rastreapisos_house_finders_team_1798741893352.jpg"
            alt="Equipo de House Finders de RastreaPisos"
            referrerPolicy="no-referrer"
            className="mx-auto h-auto max-h-[380px] w-full object-contain"
          />
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_ROLES.map((item) => (
            <div key={item.name} className="rounded-xl border border-[#e2e8f0] bg-white p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#fff1ee] text-[#ff4d36]">
                <Users className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-sm font-extrabold text-[#06143d]">{item.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">{item.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Metrics */}
      <section className="border-t border-[#e2e8f0] bg-[#f8fafc] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-[clamp(1.85rem,3vw,2.5rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
                Los números hablan por sí solos
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4f6278]">
                Indicadores orientativos de servicio basados en el seguimiento de
                clientes y búsquedas gestionadas por nuestro equipo.
              </p>
            </div>
            <div className="space-y-6 lg:col-span-7">
              {METRICS.map((m) => (
                <div key={m.label}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-semibold text-[#334155]">{m.label}</span>
                    <span className="shrink-0 font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                      {m.detail}
                    </span>
                  </div>
                  <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
                    <div
                      className={`rp-bar-grow-x rp-scroll-bar h-full rounded-full ${m.color}`}
                      style={{ width: `${m.value}%`, transitionDelay: '180ms' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Real Store Tariffs */}
      <StoreTariffsBand
        onNavigate={onNavigate}
        title="Tarifas reales de la Tienda para particulares"
        subtitle="Explora gratis y paga solo cuando quieras contactar con propietarios particulares anunciados en múltiples portales. Acceso suelto, pases de 1 a 60 días o gestión de visitas."
      />

      {/* Brand Contact Band */}
      <section className="bg-[#06143d] py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <h2 className="text-2xl font-extrabold tracking-tight [text-wrap:balance]">
              ¿Quieres empezar hoy con RastreaPisos?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Descubre paso a paso nuestro método o contacta directamente con nuestra
              oficina en Valencia.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-200">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
                Gran Vía Marqués del Turia, 49, 1.ª planta, Oficina 1 · Valencia
              </span>
              <span className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
                info@rastreapisos.com
              </span>
              <span className="inline-flex items-center gap-2 tabular-nums">
                <Phone className="h-4 w-4 text-[#ff4d36]" aria-hidden="true" />
                +34 685 36 75 33
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
            <button
              type="button"
              onClick={() => onNavigate('como-funciona')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
            >
              <span>Ver cómo funciona</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('buscar')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Buscar vivienda</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-transparent px-5 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Contactar</span>
            </button>
          </div>
        </div>
      </section>
    </PageMotionWrapper>
  );
}
