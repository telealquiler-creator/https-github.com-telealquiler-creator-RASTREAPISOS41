import {
  ArrowRight,
  ClipboardCheck,
  FileText,
  FolderCheck,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Send,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { STORE_PRODUCTS, formatEur } from '../lib/store';
import { StoreTariffsBand } from './StoreTariffsBand';
import { PageMotionWrapper } from './PageMotionWrapper';
import type { AppView } from '../types';

interface HowItWorksViewProps {
  onNavigate: (view: AppView) => void;
}

const METHOD_STEPS = [
  {
    number: '01',
    title: 'Contratas el servicio que mejor se adapta a tus necesidades',
    description:
      'Rellenas un formulario rápido con tu zona, presupuesto y requisitos imprescindibles y ponemos la búsqueda en marcha de inmediato.',
    icon: ClipboardCheck,
    side: 'left' as const,
  },
  {
    number: '02',
    title: 'Te entregamos lo que has pedido rápidamente',
    description:
      'Nuestro equipo de House Finders rastrea particulares y agencias verificadas, filtra duplicados y te envía opciones reales que encajan contigo.',
    icon: Send,
    side: 'right' as const,
  },
  {
    number: '03',
    title: 'Cualquier duda, contacta con nosotros',
    description:
      'Te acompañamos durante todo el proceso por WhatsApp, correo o teléfono para resolver preguntas sobre barrios, precios o negociación.',
    icon: MessageCircle,
    side: 'left' as const,
  },
  {
    number: '04',
    title: 'Y si quieres, te ayudamos con el papeleo',
    description:
      '¿Tienes dudas con tu contrato de alquiler o compra? Nuestro equipo revisa condiciones, fianzas y documentación antes de que firmes.',
    icon: FolderCheck,
    side: 'right' as const,
  },
];

const QUICK_DESTINATIONS: {
  title: string;
  description: string;
  view: AppView;
  icon: typeof Search;
}[] = [
  {
    title: 'Explorar viviendas ahora',
    description: 'Busca en el catálogo actualizado por mapa, barrio o voz.',
    view: 'buscar',
    icon: Search,
  },
  {
    title: 'Tienda y tarifas reales',
    description: `Desde ${formatEur(STORE_PRODUCTS.single_listing.price)} por anuncio o acceso total desde ${formatEur(STORE_PRODUCTS.access_1d.price)} hasta ${formatEur(STORE_PRODUCTS.access_60d.price)}.`,
    view: 'tienda',
    icon: ShoppingCart,
  },
  {
    title: 'Certificado de Solvencia',
    description: 'Destaca tu perfil frente a propietarios con respaldo claro.',
    view: 'certificado',
    icon: ShieldCheck,
  },
  {
    title: 'Trámites y dudas legales',
    description: 'Checklists y preguntas frecuentes de alquiler y compraventa.',
    view: 'faq',
    icon: FileText,
  },
];

export function HowItWorksView({ onNavigate }: HowItWorksViewProps) {
  return (
    <PageMotionWrapper testId="how-it-works-view" className="bg-white text-[#06143d]">
      {/* Hero */}
      <section className="border-b border-[#e2e8f0] bg-[#f8fafc]">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 lg:pt-16 lg:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-[#ff4d36]">
                Cómo funciona
              </p>
              <h1 className="mt-3 text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[1.06] font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
                Lo hacemos por ti.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4f6278] sm:text-lg">
                Sabemos lo difícil que es encontrar la vivienda que necesitas. Nuestros
                House Finders y nuestra plataforma te acompañan de principio a fin para
                ahorrarte llamadas, visitas fallidas y papeleo.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="como-funciona-cta-tienda"
                  onClick={() => onNavigate('tienda')}
                  className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-6 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  <span>Ver tarifas en la Tienda</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="como-funciona-cta-que-es"
                  onClick={() => onNavigate('que-es')}
                  className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-6 text-sm font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
                >
                  <span>¿Qué es RastreaPisos?</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl bg-white p-3">
                <img
                  src="/src/assets/images/rastreapisos_how_hero_1798741914580.jpg"
                  alt="Panel de búsqueda, alertas y calendario de visitas de RastreaPisos"
                  referrerPolicy="no-referrer"
                  className="h-auto w-full rounded-xl object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Alternating 4-step Method Timeline */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
            ¿Cuál es nuestro método?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4f6278]">
            Un proceso claro en cuatro pasos, pensado para que encuentres vivienda con
            seguridad y sin ruido.
          </p>
        </div>

        <div className="relative mt-14">
          {/* Central vertical connector (desktop) */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-6 w-0.5 bg-[#e2e8f0] md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-10 md:space-y-12">
            {METHOD_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isLeft = step.side === 'left';
              return (
                <div
                  key={step.number}
                  data-motion-card=""
                  className="relative grid items-center gap-6 pl-16 md:grid-cols-2 md:gap-12 md:pl-0 rounded-2xl p-2"
                >
                  {/* Node marker */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-6 left-6 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-4 border-white font-mono text-xs font-extrabold text-white shadow-sm md:top-1/2 md:left-1/2 md:-translate-y-1/2 ${
                      idx === 0 ? 'bg-[#ff4d36]' : 'bg-[#06143d]'
                    }`}
                  >
                    {idx + 1}
                  </div>

                  {/* Text column */}
                  <div
                    className={
                      isLeft
                        ? 'md:pr-8 md:text-right'
                        : 'md:order-2 md:pl-8 md:text-left'
                    }
                  >
                    <p className="font-mono text-xs font-bold text-[#2541ff] tabular-nums">
                      Paso {step.number}
                    </p>
                    <h3 className="mt-1.5 text-xl leading-snug font-extrabold text-[#06143d] [text-wrap:balance]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4f6278] sm:text-base">
                      {step.description}
                    </p>
                  </div>

                  {/* Icon card column */}
                  <div
                    className={`flex ${
                      isLeft ? 'md:justify-start md:pl-8' : 'md:order-1 md:justify-end md:pr-8'
                    }`}
                  >
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] text-[#2541ff]">
                      <Icon className="h-9 w-9" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Revolutionary System Highlight */}
      <section className="border-y border-[#e2e8f0] bg-[#f4f7fc] py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl bg-white p-3">
                <img
                  src="/src/assets/images/rastreapisos_how_system_1798741917187.jpg"
                  alt="Asesor de House Finders gestionando verificación y documentación"
                  referrerPolicy="no-referrer"
                  className="h-auto w-full rounded-xl object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <h2 className="text-[clamp(1.85rem,3.2vw,2.6rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
                ¡Sistema revolucionario!
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4f6278]">
                Nuestro equipo de House Finders combina tecnología de seguimiento en
                tiempo real con trato humano cercano para localizar las viviendas que
                encajan con tu perfil. Escuchamos el mercado todos los días para
                adelantarte oportunidades antes de que desaparezcan.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('que-es')}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
                >
                  <span>Leer más sobre RastreaPisos</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('buscar')}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#06143d] px-5 text-sm font-bold text-white transition-colors hover:bg-[#102566]"
                >
                  <span>Buscar anuncios</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Store Tariffs */}
      <StoreTariffsBand
        onNavigate={onNavigate}
        compact
        title="¿Cuánto cuesta encontrar pisos de particulares?"
        subtitle="Elige entre pagar un único anuncio en cuenta gratuita, un pase temporal de acceso total o que nuestro equipo gestione las visitas por ti."
      />

      {/* Quick Destinations */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_DESTINATIONS.map((dest) => {
            const Icon = dest.icon;
            return (
              <button
                key={dest.view}
                type="button"
                data-motion-card=""
                onClick={() => onNavigate(dest.view)}
                className="group flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-6 text-left transition-colors hover:border-[#06143d]"
              >
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef2ff] text-[#2541ff] transition-colors group-hover:bg-[#06143d] group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[#06143d]">
                    {dest.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">
                    {dest.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4d36]">
                  Ir ahora
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Contact Band */}
      <section className="bg-[#06143d] py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <h2 className="text-2xl font-extrabold tracking-tight [text-wrap:balance]">
              ¿Tienes alguna duda sobre nuestro método?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Escríbenos o llámanos y te orientamos según tu ciudad, presupuesto y plazo.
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
              onClick={() => onNavigate('tienda')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Ir a la Tienda</span>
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
          </div>
        </div>
      </section>
    </PageMotionWrapper>
  );
}
