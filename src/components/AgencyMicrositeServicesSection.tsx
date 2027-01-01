import { useState } from 'react';
import { ArrowRight, ChevronDown, Zap } from 'lucide-react';
import type { AgencyMicrositeConfig } from '../lib/agencyMicrosite';

interface AgencyMicrositeServicesSectionProps {
  agency: AgencyMicrositeConfig;
  onRequestCall: (message: string, subject: string) => void;
  onOpenFastSale?: () => void;
}

const SELL_STEPS = [
  {
    n: 1,
    title: 'Primera reunión y valoración',
    desc: 'Hablamos contigo para conocer tus plazos y prioridades, y visitamos la vivienda. Después te presentamos una valoración con comparables reales de la zona.',
  },
  {
    n: 2,
    title: 'Encargo de venta',
    desc: 'Si decides trabajar con nosotros, firmamos un encargo por escrito donde constan precio, duración y condiciones con claridad desde el primer día.',
  },
  {
    n: 3,
    title: 'Revisión de documentación',
    desc: 'Reunimos escritura, nota simple, último recibo del IBI, certificado de comunidad y certificado de eficiencia energética. Comprobamos posibles cargas.',
  },
  {
    n: 4,
    title: 'Fotos y publicidad',
    desc: 'Preparamos la vivienda antes de las fotos, hacemos reportaje editorial y redactamos un anuncio honesto y detallado difundido en nuestros canales.',
  },
  {
    n: 5,
    title: 'Visitas con interesados',
    desc: 'Filtramos solicitudes y concertamos visitas en horarios cómodos para ti. Tras cada una, te resumimos la impresión y comentarios del visitante.',
  },
  {
    n: 6,
    title: 'Negociación y reserva con arras',
    desc: 'Estudiamos contigo cada oferta, negociamos precio y plazos, y formalizamos un contrato de arras claro con todas las garantías.',
  },
  {
    n: 7,
    title: 'Notaría y entrega de llaves',
    desc: 'Coordinamos la escritura con el notario, revisamos cancelación de cargas, impuestos y pagos, y te acompañamos hasta la entrega de llaves.',
  },
];

const RENT_STEPS = [
  {
    n: 1,
    title: 'Valoración y precio de alquiler',
    desc: 'Visitamos tu piso y proponemos una renta ajustada a la zona y al estado de la vivienda, analizando qué perfil de inquilino encaja mejor.',
  },
  {
    n: 2,
    title: 'Documentación del piso',
    desc: 'Comprobamos certificado de eficiencia energética y los documentos necesarios según la normativa, así como gastos de comunidad e IBI.',
  },
  {
    n: 3,
    title: 'Fotos y publicación del anuncio',
    desc: 'Reportaje fotográfico cuidado y anuncio claro con lo que incluye la renta y los gastos a cargo del inquilino para atraer solicitudes cualificadas.',
  },
  {
    n: 4,
    title: 'Visitas y selección de inquilinos',
    desc: 'Enseñamos el piso y verificamos identidad, nóminas o ingresos y solvencia para presentarte únicamente candidatos contrastados.',
  },
  {
    n: 5,
    title: 'Contrato de alquiler',
    desc: 'Redactamos contrato conforme a la Ley de Arrendamientos Urbanos, con renta, actualización, duración, suministros y condiciones de uso.',
  },
  {
    n: 6,
    title: 'Fianza y garantías',
    desc: 'Gestionamos la fianza legal obligatoria y cualquier garantía adicional pactada por escrito dentro de los límites que marca la ley.',
  },
  {
    n: 7,
    title: 'Inventario y entrega de llaves',
    desc: 'Preparamos inventario fotográfico del estado y mobiliario, lecturas de contadores y cambio de titularidad de los suministros.',
  },
];

const SERVICE_FAQS = [
  {
    q: '¿Cuánto cuesta que valoréis mi vivienda?',
    a: 'La valoración orientativa y la primera reunión para estudiar tu caso son completamente gratuitas y sin compromiso.',
  },
  {
    q: '¿Qué documentos necesito para vender mi casa?',
    a: 'Escritura de propiedad, nota simple actualizada, certificado de eficiencia energética (CEE), último recibo del IBI y certificado de estar al corriente con la comunidad.',
  },
  {
    q: '¿Qué son las arras y por qué se firman?',
    a: 'El contrato de arras es el compromiso previo a la notaría donde se fija el precio, el plazo de escritura y la señal económica que protege tanto al comprador como al vendedor.',
  },
  {
    q: '¿Quién paga los gastos en una compraventa?',
    a: 'Salvo pacto distinto, el vendedor asume la plusvalía municipal y la cancelación de su hipoteca previa; el comprador asume impuestos (ITP/IVA), registro y notaría según normativa.',
  },
  {
    q: '¿Cuánto es la fianza de un alquiler de vivienda?',
    a: 'En vivienda habitual la fianza legal obligatoria es de 1 mensualidad de renta, y pueden pactarse hasta 2 mensualidades adicionales de garantía.',
  },
  {
    q: '¿Qué pasa con las llaves y el estado del piso al empezar un alquiler?',
    a: 'Realizamos un acta de entrega con fotografías, lecturas de luz, agua y gas e inventario firmado por ambas partes para evitar malentendidos.',
  },
];

const EXTRA_SERVICES = [
  {
    title: 'Gestión de documentación',
    description:
      'Te orientamos para reunir nota simple, certificado energético, certificados de comunidad y todos los papeles necesarios antes de firmar.',
  },
  {
    title: 'Presentación y publicidad',
    description:
      'Preparamos fotografías cuidadas, plano orientativo y una descripción fiel publicada en los canales donde buscan los interesados reales.',
  },
];

export function AgencyMicrositeServicesSection({
  agency,
  onRequestCall,
  onOpenFastSale,
}: AgencyMicrositeServicesSectionProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const combinedServices = [
    ...agency.services.map((s) => ({ title: s.title, description: s.description })),
    ...EXTRA_SERVICES,
  ];

  return (
    <div
      data-testid="microsite-services-view"
      style={{ backgroundColor: agency.colors.canvas }}
    >
      {/* Editorial Intro + Mandatory Image */}
      <section className="px-5 pt-14 pb-10 sm:px-8">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p
              className="text-[11px] font-bold uppercase tracking-[0.14em]"
              style={{ color: agency.colors.accent }}
            >
              Servicios de {agency.name}
            </p>
            <h1
              className="mt-2 font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl"
              style={{ color: agency.colors.textDark }}
            >
              Qué hacemos
            </h1>
            <p
              className="mt-3 max-w-lg text-sm leading-relaxed sm:text-base"
              style={{ color: agency.colors.textMuted }}
            >
              Todo lo que hacemos por ti, de principio a fin: valoración real, documentación,
              presentación editorial, visitas filtradas y acompañamiento hasta notaría.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#e5e2da]">
            <img
              src="/src/assets/images/inversimedia_services_advisory_1798715819557.jpg"
              alt={`Asesoramiento inmobiliario personalizado en ${agency.name}`}
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 6 Services Grid */}
      <section className="px-5 pb-14 sm:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {combinedServices.map((srv, idx) => (
            <article
              key={`${srv.title}-${idx}`}
              className="rounded-xl border border-[#e5e2da] bg-white p-5"
            >
              <p
                className="text-[11px] font-bold tabular-nums"
                style={{ color: agency.colors.accent }}
              >
                0{idx + 1}
              </p>
              <h2
                className="mt-2 font-editorial-serif text-lg font-semibold"
                style={{ color: agency.colors.textDark }}
              >
                {srv.title}
              </h2>
              <p
                className="mt-2 text-xs leading-relaxed"
                style={{ color: agency.colors.textMuted }}
              >
                {srv.description}
              </p>
            </article>
          ))}
        </div>

        {/* Featured Service: Vendemos tu Casa Rápido */}
        <div className="mx-auto mt-6 max-w-6xl">
          <article
            data-testid="microsite-service-fast-sale-card"
            className="flex flex-col gap-5 rounded-2xl border p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7"
            style={{
              borderColor: 'rgba(197,160,89,0.45)',
              backgroundColor: '#ffffff',
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: agency.colors.primaryDark,
                  color: agency.colors.accent,
                }}
              >
                <Zap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: agency.colors.accent }}
                >
                  07 · Servicio destacado
                </p>
                <h2
                  className="mt-1 font-editorial-serif text-2xl font-semibold"
                  style={{ color: agency.colors.textDark }}
                >
                  Vendemos tu Casa Rápido
                </h2>
                <p
                  className="mt-1.5 max-w-2xl text-xs leading-relaxed sm:text-sm"
                  style={{ color: agency.colors.textMuted }}
                >
                  Vende tu vivienda sin pagar comisión inmobiliaria: tarifa fija de{' '}
                  <strong>1.999 € + IVA</strong> con exclusiva o{' '}
                  <strong>2.999 € + IVA</strong> sin exclusiva. Incluye comparador de ahorro,
                  planes detallados, valoración gratuita y reserva de llamada.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onOpenFastSale) {
                  onOpenFastSale();
                } else {
                  onRequestCall(
                    'Hola, me interesa el servicio Vendemos tu Casa Rápido para valorar y vender mi vivienda cuanto antes.',
                    'Solicitud Vendemos tu Casa Rápido'
                  );
                }
              }}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-xs font-extrabold uppercase tracking-wide whitespace-nowrap transition-opacity hover:opacity-90"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              <span>Ver servicio</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>
        </div>
      </section>

      {/* Dual Step-by-Step Timelines */}
      <section className="px-5 py-12 sm:px-8" style={{ backgroundColor: agency.colors.surfaceAlt }}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <h2
              className="font-editorial-serif text-2xl font-semibold sm:text-3xl"
              style={{ color: agency.colors.textDark }}
            >
              Vender tu casa, paso a paso
            </h2>
            <div className="mt-5 space-y-3">
              {SELL_STEPS.map((st) => (
                <div
                  key={st.n}
                  className="flex items-start gap-3.5 rounded-xl border border-[#e5e2da] bg-white p-4"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    {st.n}
                  </span>
                  <div>
                    <h3
                      className="text-sm font-bold"
                      style={{ color: agency.colors.textDark }}
                    >
                      {st.title}
                    </h3>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: agency.colors.textMuted }}
                    >
                      {st.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2
              className="font-editorial-serif text-2xl font-semibold sm:text-3xl"
              style={{ color: agency.colors.textDark }}
            >
              Alquilar tu piso, paso a paso
            </h2>
            <div className="mt-5 space-y-3">
              {RENT_STEPS.map((st) => (
                <div
                  key={st.n}
                  className="flex items-start gap-3.5 rounded-xl border border-[#e5e2da] bg-white p-4"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    {st.n}
                  </span>
                  <div>
                    <h3
                      className="text-sm font-bold"
                      style={{ color: agency.colors.textDark }}
                    >
                      {st.title}
                    </h3>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: agency.colors.textMuted }}
                    >
                      {st.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Dark Owner Callout */}
      <section className="px-5 py-14 sm:px-8">
        <div
          className="mx-auto flex max-w-6xl flex-col gap-6 rounded-2xl p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10"
          style={{ backgroundColor: agency.colors.primaryDark }}
        >
          <div className="max-w-2xl">
            <h2 className="font-editorial-serif text-2xl font-semibold sm:text-3xl">
              ¿Eres propietario?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75">
              Si tienes una vivienda que quieres vender o alquilar, nuestro equipo te acompaña
              desde la primera valoración hasta la entrega de llaves. Revisamos la documentación,
              preparamos la presentación, atendemos visitas y negociamos contigo con claridad en
              costes y plazos.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onRequestCall(
                'Hola, soy propietario y me gustaría que me llaméis para valorar la venta o alquiler de mi vivienda.',
                'Solicitud de llamada para propietario'
              )
            }
            className="h-11 shrink-0 rounded-full px-6 text-xs font-extrabold uppercase tracking-wide whitespace-nowrap transition-opacity hover:opacity-90"
            style={{
              backgroundColor: agency.colors.accent,
              color: agency.colors.accentText,
            }}
          >
            Quiero que me llaméis
          </button>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="px-5 pb-16 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2
            className="font-editorial-serif text-2xl font-semibold sm:text-3xl"
            style={{ color: agency.colors.textDark }}
          >
            Preguntas frecuentes
          </h2>
          <div className="mt-5 divide-y divide-[#e5e2da] rounded-xl border border-[#e5e2da] bg-white">
            {SERVICE_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold"
                    style={{ color: agency.colors.textDark }}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      className="px-5 pb-4 text-xs leading-relaxed sm:text-sm"
                      style={{ color: agency.colors.textMuted }}
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
