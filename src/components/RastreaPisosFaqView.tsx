import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  Send,
  ShoppingCart,
  X,
} from 'lucide-react';
import { STORE_PRODUCTS, formatEur } from '../lib/store';
import { PageMotionWrapper } from './PageMotionWrapper';
import type { AppView } from '../types';

interface RastreaPisosFaqViewProps {
  onNavigate: (view: AppView) => void;
}

type ServiceFaqCategory = 'todas' | 'servicio' | 'pagos' | 'acceso' | 'soporte';

interface ServiceFaqItem {
  number: string;
  id: string;
  category: Exclude<ServiceFaqCategory, 'todas'>;
  question: string;
  answer: string;
}

const SERVICE_FAQ_ITEMS: ServiceFaqItem[] = [
  {
    number: '01',
    id: 'rp-faq-01',
    category: 'servicio',
    question: '¿A quién va dirigido?',
    answer:
      'A cualquier persona que busque vivienda de alquiler o compra (pisos, estudios, áticos, chalets, dúplex o habitaciones), parejas, familias, estudiantes y personas desplazadas o recién llegadas a España que quieran contactar directamente con propietarios particulares. También es útil para profesionales y empresas del sector que desean detectar oportunidades verificadas sin perder horas.',
  },
  {
    number: '02',
    id: 'rp-faq-02',
    category: 'servicio',
    question: '¿Solo encontráis pisos particulares?',
    answer:
      'Nuestra prioridad son los anuncios de particulares reales porque permiten trato directo y ahorrar comisiones innecesarias. Aun así, desde los filtros del buscador puedes activar también agencias verificadas para comparar el mercado completo de tu zona y decidir con total transparencia.',
  },
  {
    number: '03',
    id: 'rp-faq-03',
    category: 'pagos',
    question: '¿Cuánto cuesta el servicio?',
    answer:
      `Explorar el buscador es gratis (cuenta Freemium) y además regalamos el servicio solidario «¡Gratuito! Alquiler cerca» en el menú Inicio para quienes no pueden permitirse un abono. Cuando quieras contactar directamente con propietarios particulares verificados, las tarifas reales de la Tienda (IVA incl., pago único y sin renovaciones) son: anuncio individual por ${formatEur(STORE_PRODUCTS.single_listing.price)}; pases de acceso total a todos los contactos de 1 día (${formatEur(STORE_PRODUCTS.access_1d.price)}), 7 días (${formatEur(STORE_PRODUCTS.access_7d.price)}), 15 días (${formatEur(STORE_PRODUCTS.access_15d.price)}), 30 días (${formatEur(STORE_PRODUCTS.access_30d.price)}) o 60 días (${formatEur(STORE_PRODUCTS.access_60d.price)}); bonos de 5 contactos (${formatEur(STORE_PRODUCTS.pack_5.price)}) y 15 contactos (${formatEur(STORE_PRODUCTS.pack_15.price)}); gestión de visitas (${formatEur(STORE_PRODUCTS.visit_per_appointment.price)} por cita concertada o servicio VIP de ${formatEur(STORE_PRODUCTS.visit_concierge.price)}); Certificado de Inquilino Solvente (${formatEur(STORE_PRODUCTS.certificado_solvente.price)}) o pack con 10 habitaciones verificadas (${formatEur(STORE_PRODUCTS.pack_certificado_10_habs.price)}); pre-estudio con aseguradora (${formatEur(STORE_PRODUCTS.preestudio_aseguradora.price)}); y plantilla WhatsApp Pro (${formatEur(STORE_PRODUCTS.whatsapp_priority.price)}).`,
  },
  {
    number: '04',
    id: 'rp-faq-04',
    category: 'pagos',
    question: '¿Emitís factura?',
    answer:
      'Sí. Todas las compras y pases contratados en la Tienda generan factura oficial con desglose de base e IVA y tus datos fiscales (particular, autónomo o empresa). Puedes consultarlas y descargarlas en cualquier momento desde Mi cuenta → Facturación.',
  },
  {
    number: '05',
    id: 'rp-faq-05',
    category: 'pagos',
    question: '¿Cómo se puede abonar el servicio elegido?',
    answer:
      'Puedes abonar cualquier desbloqueo individual, bono, pase de acceso total o servicio de gestión de visitas mediante tarjeta bancaria de forma segura directamente desde el carrito de la Tienda virtual.',
  },
  {
    number: '06',
    id: 'rp-faq-06',
    category: 'servicio',
    question: '¿Cómo conseguís los pisos particulares?',
    answer:
      'Los localizamos a mano mediante nuestro equipo humano de House Hunters (cazadores de casas), que revisan personalmente los portales inmobiliarios todos los días. NO utilizamos herramientas de inteligencia artificial ni rastreadores automáticos (bots o scrapers) que infrinjan las políticas de los portales. Cada anuncio se comprueba de forma artesanal: nuestros buscadores verifican que el teléfono sea de un particular real, descartan inmobiliarias encubiertas, eliminan anuncios repetidos y validan que la vivienda siga disponible.',
  },
  {
    number: '07',
    id: 'rp-faq-07',
    category: 'pagos',
    question: '¿Cuánto dura el servicio contratado?',
    answer:
      'Los pases de acceso total de la Tienda duran exactamente los días naturales que elijas (1, 7, 15, 30 o 60 días) con pago único y sin renovaciones automáticas. Los desbloqueos individuales de anuncios (0,99 €) y los créditos de bonos no caducan al cambiar de mes. Siempre puedes comprobar tu estado y tiempo restante en la barra superior de tu cuenta.',
  },
  {
    number: '08',
    id: 'rp-faq-08',
    category: 'acceso',
    question: 'Una vez he pagado, ¿cómo funciona?',
    answer:
      'En cuanto se confirma el pago se desbloquea tu acceso de forma automática. Podrás ver los teléfonos completos, abrir WhatsApp directo con el propietario, guardar favoritos, marcar estados (contactado, descartado, no disponible, sin respuesta), configurar alertas, usar el mapa y organizar visitas en tu agenda.',
  },
  {
    number: '09',
    id: 'rp-faq-09',
    category: 'acceso',
    question: '¿Puedo empezar gratis antes de pagar?',
    answer:
      `Sí. Con tu cuenta gratuita (Freemium) puedes explorar el buscador, probar los filtros y utilizar gratis la herramienta solidaria «¡Gratuito! Alquiler cerca» del menú Inicio (que genera búsquedas en Google en 8 portales y redacta tu mensaje de presentación). Si después deseas ver directamente los teléfonos verificados dentro de RastreaPisos, puedes pagar solo ${formatEur(STORE_PRODUCTS.single_listing.price)} por un anuncio o activar un pase desde ${formatEur(STORE_PRODUCTS.access_1d.price)}.`,
  },
  {
    number: '10',
    id: 'rp-faq-10',
    category: 'acceso',
    question: '¿Cómo veo los propietarios?',
    answer:
      'En cada ficha de inmueble indicamos claramente si el anunciante es particular o agencia profesional, cuántas propiedades publica ese mismo teléfono (detector de repeticiones) y si nuestro equipo lo ha verificado con pruebas. Además, si detectas una agencia encubierta, puedes reportarla en un clic para ayudar a toda la comunidad.',
  },
  {
    number: '11',
    id: 'rp-faq-11',
    category: 'acceso',
    question: '¿Qué veo al contratar el servicio?',
    answer:
      'Ves las fichas completas con fotos, descripción real, enlace al anuncio original cuando aplica, teléfono y WhatsApp directo del propietario, historial de cambios de precio, comparativa de precio por m² en el barrio, valoración orientativa, seguimiento de llamadas/visitas, alertas y las guías descargables Premium en HTML y PDF incluidas en los pases de acceso total.',
  },
  {
    number: '12',
    id: 'rp-faq-12',
    category: 'servicio',
    question: '¿De qué tipo de operación son los inmuebles?',
    answer:
      'Cubrimos tanto alquiler (vivienda habitual, temporada y habitaciones en piso compartido) como venta (pisos, estudios, áticos, dúplex, chalets, locales y garajes). Puedes alternar entre operaciones al instante desde el buscador.',
  },
  {
    number: '13',
    id: 'rp-faq-13',
    category: 'pagos',
    question: '¿Cómo cancelar el servicio?',
    answer:
      'No tienes permanencia ni cuotas mensuales recurrentes: todos los pases y productos de la Tienda son de pago único sin renovación automática. Cuando finalizan los días de tu pase, tu cuenta vuelve automáticamente a modo gratuito (Freemium) sin ningún cargo extra. Si necesitas ayuda con un pedido o factura, escríbenos a info@rastreapisos.com.',
  },
  {
    number: '14',
    id: 'rp-faq-14',
    category: 'soporte',
    question: '¿Cumplís la ley de protección de datos?',
    answer:
      'Sí. Tratamos todos los datos personales conforme al Reglamento General de Protección de Datos (RGPD) europeo y la ley orgánica española (LOPDGDD), aplicando cifrado, control de acceso y uso responsable de tu cuenta.',
  },
  {
    number: '15',
    id: 'rp-faq-15',
    category: 'soporte',
    question: '¿Tenéis soporte?',
    answer:
      'Sí. Puedes contactar con nuestro equipo por correo (info@rastreapisos.com), teléfono (+34 685 36 75 33), WhatsApp y mediante el sistema interno de tickets de ayuda dentro de tu panel de cuenta.',
  },
  {
    number: '16',
    id: 'rp-faq-16',
    category: 'soporte',
    question: '¿Tenéis oficina física?',
    answer:
      'Sí. Nuestra sede física está en Gran Vía Marqués del Turia, 49, 1.ª planta, Oficina 1, 46005 Valencia, donde atendemos consultas y citas presenciales con cita previa.',
  },
  {
    number: '17',
    id: 'rp-faq-17',
    category: 'soporte',
    question: '¿Dais formación o guías de uso?',
    answer:
      'Sí. Dispones de recorridos guiados interactivos paso a paso dentro de la propia aplicación, artículos prácticos de actualidad inmobiliaria y, en todos los pases de acceso total de la Tienda, nuestras guías descargables Premium en HTML y PDF con mensajes listos para copiar y listas de comprobación.',
  },
  {
    number: '18',
    id: 'rp-faq-18',
    category: 'acceso',
    question: '¿Cuántos filtros tiene RastreaPisos y cuáles son?',
    answer:
      'RastreaPisos cuenta con 28 filtros combinables (además del selector de operación Alquiler/Venta y dibujo libre o radio en el mapa): 1) Tipo de inmueble (piso, estudio, ático, chalet, habitación, local...), 2) Provincia, 3) Ciudad o localidad, 4) Barrio o distrito, 5) Precio mínimo, 6) Precio máximo, 7) Fecha de publicación desde, 8) Fecha de publicación hasta, 9) Referencia del anuncio, 10) Teléfono del anunciante, 11) Solo favoritos, 12) Ocultar contactados, 13) Ocultar descartados, 14) Ocultar no disponibles, 15) Ocultar sin respuesta, 16) Ocultar rechazados, 17) Ocultar inmobiliarias encubiertas, 18) Solo verificados, 19) Solo contactables por WhatsApp, 20) Solo con respuesta del propietario, 21) Filtro de repetición de anuncios por teléfono/propietario, 22) Filtro de fotos (todos, con fotos o sin fotos), 23) Portal de origen, 24) Número de habitaciones, 25) Número de baños, 26) Ascensor, 27) Rango de superficie (m²) y 28) Extras y características (terraza, aire acondicionado, amueblado, mascotas, garaje, exterior, etc.).',
  },
  {
    number: '19',
    id: 'rp-faq-19',
    category: 'acceso',
    question: '¿Puedo ver las valoraciones de los precios de los pisos y comparar para elegir?',
    answer:
      'Sí. Cada anuncio muestra el precio por m² y el historial de bajadas de precio. Además, puedes consultar la comparativa media por distrito y usar nuestro tasador orientativo basado en comparables reales del catálogo para saber al instante si un piso está caro, en precio o es una buena oportunidad.',
  },
  {
    number: '20',
    id: 'rp-faq-20',
    category: 'acceso',
    question: '¿Puedo ver los teléfonos de los propietarios?',
    answer:
      `Sí. Con cualquier desbloqueo individual (${formatEur(STORE_PRODUCTS.single_listing.price)}), bono de contactos o pase de acceso total de la Tienda (desde ${formatEur(STORE_PRODUCTS.access_1d.price)} hasta ${formatEur(STORE_PRODUCTS.access_60d.price)}), puedes consultar el teléfono completo del propietario y escribirle directamente por WhatsApp sin intermediarios.`,
  },
];

const CATEGORY_TABS: { id: ServiceFaqCategory; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'servicio', label: 'Servicio' },
  { id: 'pagos', label: 'Precios y pagos' },
  { id: 'acceso', label: 'Cuenta y anuncios' },
  { id: 'soporte', label: 'Soporte y legal' },
];

export function RastreaPisosFaqView({ onNavigate }: RastreaPisosFaqViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ServiceFaqCategory>('todas');
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set(['rp-faq-01', 'rp-faq-03']));

  // Contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICE_FAQ_ITEMS.filter((item) => {
      if (category !== 'todas' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.number.includes(q)
      );
    });
  }, [query, category]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExpandAll = () => {
    setOpenIds(new Set(filteredItems.map((i) => i.id)));
  };

  const handleCollapseAll = () => {
    setOpenIds(new Set());
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();
    if (!trimmedName) {
      setFormError('Indica tu nombre para poder responderte.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Introduce un correo electrónico válido.');
      return;
    }
    if (trimmedMsg.length < 10) {
      setFormError('Cuéntanos tu consulta con al menos 10 caracteres.');
      return;
    }
    if (!acceptedPrivacy) {
      setFormError('Debes aceptar la política de privacidad antes de enviar.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
  };

  const mailtoHref = `mailto:info@rastreapisos.com?subject=${encodeURIComponent(
    subject.trim() || 'Consulta desde Preguntas frecuentes'
  )}&body=${encodeURIComponent(`Nombre: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`)}`;

  return (
    <PageMotionWrapper testId="rastreapisos-faq-view" className="bg-white text-[#06143d]">
      {/* Header band */}
      <section className="border-b border-[#e2e8f0] bg-[#f4f7fc] py-14 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold text-[#ff4d36]">
            Preguntas frecuentes de RastreaPisos
          </p>
          <h1 className="mt-3 text-[clamp(2.2rem,4vw,3.4rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
            Preguntas frecuentes.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#4f6278]">
            Resolvemos las dudas más habituales sobre el servicio, planes, acceso,
            soporte y protección de datos.
          </p>
        </div>
      </section>

      {/* Main 2-column content + sidebar */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Left: Accordion list + Form */}
          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#f1f5f9] p-1">
                {CATEGORY_TABS.map((tab) => {
                  const active = category === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategory(tab.id)}
                      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? 'bg-white text-[#06143d] shadow-xs'
                          : 'text-[#4f6278] hover:text-[#06143d]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold text-[#4f6278]">
                <span className="tabular-nums">{filteredItems.length} preguntas</span>
                <button
                  type="button"
                  onClick={handleExpandAll}
                  className="hover:text-[#06143d]"
                >
                  Abrir todas
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleCollapseAll}
                  className="hover:text-[#06143d]"
                >
                  Cerrar todas
                </button>
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-8 text-center">
                <p className="text-sm font-semibold text-[#06143d]">
                  No encontramos preguntas que coincidan con “{query}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('todas');
                  }}
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#06143d] px-4 text-xs font-bold text-white"
                >
                  Limpiar búsqueda
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#e2e8f0] border-y border-[#e2e8f0]">
                {filteredItems.map((item) => {
                  const isOpen = openIds.has(item.id);
                  return (
                    <div key={item.id} className="bg-white">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`${item.id}-panel`}
                        onClick={() => toggleItem(item.id)}
                        className="group flex w-full items-center gap-4 py-5 text-left transition-colors hover:bg-[#f8fafc] sm:gap-6 sm:px-2"
                      >
                        <div className="w-12 shrink-0 border-t-2 border-[#2541ff] pt-1.5 text-center">
                          <span className="block font-mono text-lg leading-none font-extrabold text-[#06143d] tabular-nums">
                            {item.number}
                          </span>
                          <span className="mt-0.5 block text-[10px] font-bold tracking-wide text-[#64748b] uppercase">
                            FAQ
                          </span>
                        </div>
                        <span className="min-w-0 flex-1 text-base font-bold leading-snug text-[#06143d] sm:text-lg">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isOpen
                              ? 'border-[#2541ff] bg-[#2541ff] text-white'
                              : 'border-[#bfdbfe] bg-white text-[#2541ff] group-hover:border-[#2541ff]'
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </span>
                      </button>
                      {isOpen && (
                        <div
                          id={`${item.id}-panel`}
                          className="pb-6 pl-16 pr-2 text-sm leading-relaxed text-[#4f6278] sm:pl-[4.75rem] sm:pr-12 sm:text-[15px]"
                        >
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Contact / Send a question form */}
            <div className="mt-14 pt-4">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#06143d]">
                ¿Te queda alguna duda? Escríbenos
              </h2>
              <p className="mt-1.5 text-sm text-[#4f6278]">
                Envíanos tu consulta y nuestro equipo te responderá en el menor tiempo posible.
              </p>

              {submitted ? (
                <div
                  data-testid="rp-faq-form-success"
                  className="mt-6 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-6"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#0b7a4b]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-base font-extrabold text-[#06143d]">
                        Consulta preparada para enviar
                      </h3>
                      <p className="mt-1 text-sm text-[#334155]">
                        Gracias, {name.trim()}. Puedes abrir tu correo con el mensaje ya
                        rellenado o crear un ticket de seguimiento desde tu cuenta.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <a
                          href={mailtoHref}
                          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0b7a4b] px-4 text-xs font-bold text-white hover:bg-[#09643d]"
                        >
                          <Mail className="h-4 w-4" aria-hidden="true" />
                          <span>Enviar a info@rastreapisos.com</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onNavigate('tickets')}
                          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#06143d] hover:border-[#06143d]"
                        >
                          <span>Abrir ticket de soporte</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitted(false);
                            setName('');
                            setEmail('');
                            setSubject('');
                            setMessage('');
                            setAcceptedPrivacy(false);
                          }}
                          className="inline-flex h-10 items-center px-3 text-xs font-semibold text-[#4f6278] hover:text-[#06143d]"
                        >
                          Nueva consulta
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="rp-faq-name" className="sr-only">
                      Nombre
                    </label>
                    <input
                      id="rp-faq-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nombre"
                      className="w-full border-b border-[#cbd5e1] bg-transparent py-2.5 text-sm text-[#06143d] placeholder:text-[#94a3b8] focus:border-[#2541ff] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="rp-faq-email" className="sr-only">
                      Email
                    </label>
                    <input
                      id="rp-faq-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email"
                      className="w-full border-b border-[#cbd5e1] bg-transparent py-2.5 text-sm text-[#06143d] placeholder:text-[#94a3b8] focus:border-[#2541ff] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="rp-faq-subject" className="sr-only">
                      Asunto
                    </label>
                    <input
                      id="rp-faq-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Asunto"
                      className="w-full border-b border-[#cbd5e1] bg-transparent py-2.5 text-sm text-[#06143d] placeholder:text-[#94a3b8] focus:border-[#2541ff] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="rp-faq-message" className="sr-only">
                      Escribe tu mensaje
                    </label>
                    <textarea
                      id="rp-faq-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Escribe tu mensaje..."
                      className="w-full border-b border-[#cbd5e1] bg-transparent py-2.5 text-sm text-[#06143d] placeholder:text-[#94a3b8] focus:border-[#2541ff] focus:outline-none"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#4f6278]">
                    <input
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                      className="h-4 w-4 rounded border-[#cbd5e1] accent-[#2541ff]"
                    />
                    <span>Acepto la política de privacidad</span>
                  </label>

                  {formError && (
                    <p
                      role="alert"
                      className="text-xs font-semibold text-[#dc2626]"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#ff4d36] px-6 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
                  >
                    <span>Enviar mensaje</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <aside className="space-y-8 lg:col-span-4 lg:sticky lg:top-24">
            <div className="relative">
              <label htmlFor="rp-faq-search" className="sr-only">
                Buscar en preguntas frecuentes
              </label>
              <input
                id="rp-faq-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar una duda..."
                className="h-11 w-full rounded-lg border border-[#cbd5e1] bg-white pl-4 pr-10 text-sm text-[#06143d] placeholder:text-[#94a3b8] focus:border-[#2541ff] focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Limpiar búsqueda"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748b] hover:text-[#06143d]"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <Search
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 h-4 w-4 text-[#64748b]"
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <h3 className="text-base font-extrabold text-[#06143d]">
                ¿Cómo podemos ayudarte?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4f6278]">
                Explora también nuestras secciones explicativas antes de contratar tu plan
                o iniciar tu búsqueda.
              </p>
              <div className="mt-4 space-y-2 border-t border-[#e2e8f0] pt-4 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => onNavigate('que-es')}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[#06143d] transition-colors hover:bg-white hover:text-[#ff4d36]"
                >
                  <span>¿Qué es RastreaPisos?</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('como-funciona')}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[#06143d] transition-colors hover:bg-white hover:text-[#ff4d36]"
                >
                  <span>Cómo funciona</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tienda')}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[#ff4d36] transition-colors hover:bg-white hover:text-[#e13c26]"
                >
                  <span>Ver tarifas reales en la Tienda</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('faq')}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[#06143d] transition-colors hover:bg-white hover:text-[#ff4d36]"
                >
                  <span>FAQ legales inmobiliarias (44)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('faq-app')}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[#06143d] transition-colors hover:bg-white hover:text-[#ff4d36]"
                >
                  <span>FAQ de uso de la aplicación</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#dce3ec] bg-white p-6">
              <p className="text-xs font-extrabold tracking-wide text-[#ff4d36] uppercase">
                Tarifas reales · Pago único
              </p>
              <h3 className="mt-1 text-base font-extrabold text-[#06143d]">
                Resumen de la Tienda
              </h3>
              <dl className="mt-3 space-y-2 border-t border-[#eef2f6] pt-3 text-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">1 anuncio a la carta</dt>
                  <dd className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {formatEur(STORE_PRODUCTS.single_listing.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">Acceso total 1 / 7 días</dt>
                  <dd className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {formatEur(STORE_PRODUCTS.access_1d.price)} / {formatEur(STORE_PRODUCTS.access_7d.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">Acceso total 15 / 30 / 60 d</dt>
                  <dd className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {formatEur(STORE_PRODUCTS.access_15d.price)} / {formatEur(STORE_PRODUCTS.access_30d.price)} / {formatEur(STORE_PRODUCTS.access_60d.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">Cita concertada / VIP</dt>
                  <dd className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {formatEur(STORE_PRODUCTS.visit_per_appointment.price)} / {formatEur(STORE_PRODUCTS.visit_concierge.price)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[#4f6278]">Certificado Solvente</dt>
                  <dd className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {formatEur(STORE_PRODUCTS.certificado_solvente.price)}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => onNavigate('tienda')}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#ff4d36] text-xs font-bold text-white transition-colors hover:bg-[#e13c26]"
              >
                <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ir a la Tienda</span>
              </button>
            </div>

            <div className="rounded-2xl bg-[#06143d] p-6 text-white">
              <h3 className="text-base font-extrabold">¿Por qué estamos aquí?</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Nacimos en Valencia para eliminar horas perdidas entre anuncios
                repetidos y conectar directamente a personas reales con viviendas
                verificadas.
              </p>
              <div className="mt-5 space-y-2 text-xs text-slate-200">
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
                  Gran Vía Marqués del Turia, 49, Of. 1 · Valencia
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
                  info@rastreapisos.com
                </p>
                <p className="flex items-center gap-2 tabular-nums">
                  <Phone className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
                  +34 685 36 75 33
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('buscar')}
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#ff4d36] text-xs font-bold text-white transition-colors hover:bg-[#e13c26]"
              >
                <span>Explorar anuncios ahora</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      </section>
    </PageMotionWrapper>
  );
}
