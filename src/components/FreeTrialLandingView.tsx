import { FormEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Filter,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { LeadRecord } from '../types';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FreeTrialLandingViewProps {
  onSubmitLead: (lead: Omit<LeadRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => void;
  onExploreListings: () => void;
  totalActiveCount: number;
  verifiedCount: number;
}

export function FreeTrialLandingView({
  onSubmitLead,
  onExploreListings,
  totalActiveCount,
  verifiedCount,
}: FreeTrialLandingViewProps) {
  const formRef = useRef<HTMLElement>(null);
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [zones, setZones] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [rooms, setRooms] = useState('1-2 habitaciones');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submittedLead, setSubmittedLead] = useState<{
    name: string;
    zones: string;
    whatsapp: string;
  } | null>(null);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const digits = whatsapp.replace(/\D/g, '');
    const trimmedZones = zones.trim();
    const trimmedBudget = maxBudget.trim();

    if (!trimmedName) {
      setError('Indica tu nombre o apodo para preparar tu acceso.');
      return;
    }
    if (digits.length < 9) {
      setError('Introduce un número de WhatsApp válido (mínimo 9 dígitos).');
      return;
    }
    if (!trimmedZones) {
      setError('Indica al menos una zona o barrio donde buscas.');
      return;
    }
    if (!accepted) {
      setError('Debes aceptar recibir el acceso por WhatsApp y las condiciones del servicio.');
      return;
    }

    setError('');
    const consentIso = new Date().toLocaleString('es-ES');
    onSubmitLead({
      name: trimmedName,
      phone: whatsapp.trim(),
      city: trimmedZones,
      budget: trimmedBudget ? `${trimmedBudget} € máx.` : undefined,
      source: 'Landing Prueba Gratis',
      notes: `Alta desde landing · Zonas: ${trimmedZones} · Presupuesto: ${
        trimmedBudget ? `${trimmedBudget} €` : 'Sin especificar'
      } · Habitaciones: ${rooms} · Consentimiento WhatsApp aceptado (${consentIso}). Baja inmediata respondiendo BAJA.`,
    });

    setSubmittedLead({
      name: trimmedName,
      zones: trimmedZones,
      whatsapp: whatsapp.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-10">
      {/* Hero / Above the fold */}
      <section className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-gradient-to-br from-[#06143d] via-[#0f2342] to-[#163461] px-5 py-8 text-white shadow-lg sm:px-10 sm:py-12">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-[#ffd6cf]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Mesa de verificación en tiempo real · Sin agencias</span>
          </p>
          <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Pisos y apartamentos de alquiler directo de particular, verificados hoy
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#dbe4f0] sm:text-base">
            Deja de perder horas llamando a anuncios caducados o rebotando entre portales.
            Accede a un listado diario de propietarios particulares activos y listos para
            visitar. Pruébalo gratis antes de pagar.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={scrollToForm}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#ff4d36] px-6 text-sm font-extrabold text-white shadow-md transition-colors hover:bg-[#e53e28]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Activar prueba gratis ahora</span>
            </button>
            <button
              type="button"
              onClick={onExploreListings}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20"
            >
              <span>Ver listado de hoy ({totalActiveCount})</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-4 text-xs font-medium text-[#cbd5e1]">
            Sin permanencia · Teléfonos directos · Actualización diaria
            {verifiedCount > 0 ? ` · ${verifiedCount} anuncios auditados por equipo` : ''}
          </p>
        </div>
      </section>

      {/* Block 1: Why it works */}
      <section aria-labelledby="why-heading">
        <h2
          id="why-heading"
          className="font-display text-xl font-extrabold text-[#06143d]"
        >
          Por qué funciona
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#dce3ec] bg-white p-5 shadow-xs">
            <ShieldCheck className="h-6 w-6 text-[#0b7a4b]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-extrabold text-[#06143d]">
              Verificación activa
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">
              Comprobación de que el inmueble sigue disponible y admite visitas hoy o esta
              semana, con señales anónimas de la comunidad.
            </p>
          </div>
          <div className="rounded-xl border border-[#dce3ec] bg-white p-5 shadow-xs">
            <UserCheck className="h-6 w-6 text-[#0073b7]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-extrabold text-[#06143d]">
              Trato directo
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">
              Contacto con particular, evitando el desgaste de rebotar entre decenas de
              anuncios clonados o comisiones de agencia.
            </p>
          </div>
          <div className="rounded-xl border border-[#dce3ec] bg-white p-5 shadow-xs">
            <Clock className="h-6 w-6 text-[#ff4d36]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-extrabold text-[#06143d]">
              Ahorro de tiempo
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">
              Menos scroll y más visitas reales: filtra por zona, precio y frescura para
              llegar antes que el resto.
            </p>
          </div>
        </div>
      </section>

      {/* Block 2: How it works */}
      <section
        aria-labelledby="how-heading"
        className="rounded-2xl border border-[#dce3ec] bg-white p-5 sm:p-7"
      >
        <h2
          id="how-heading"
          className="font-display text-xl font-extrabold text-[#06143d]"
        >
          Cómo funciona
        </h2>
        <ol className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: '1',
              title: 'Elige tu zona y presupuesto',
              desc: 'Deja tu WhatsApp y los barrios que te interesan para priorizar lo que encaja contigo.',
            },
            {
              step: '2',
              title: 'Recibe el acceso de prueba',
              desc: 'Accede a las fichas y particulares verificados activos hoy sin compromiso.',
            },
            {
              step: '3',
              title: 'Decide solo si te sirve',
              desc: 'Si te encaja, pasas al plan activo con altas diarias; si no, lo dejas sin líos ni cargos sorpresa.',
            },
          ].map((item) => (
            <li key={item.step} className="flex gap-3.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0f2342] text-sm font-extrabold text-white">
                {item.step}
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-[#06143d]">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4f6278]">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Block 3: Offer & Transparency */}
      <section aria-labelledby="plans-heading" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border-2 border-[#0b7a4b] bg-[#ecfdf5] p-6">
          <p className="text-xs font-extrabold tracking-wide text-[#065f46] uppercase">
            Prueba gratuita
          </p>
          <h2 id="plans-heading" className="mt-1 font-display text-2xl font-extrabold text-[#06143d]">
            0 € · Vista previa + muestra real
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#0f2342]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
              <span>Acceso de prueba para comprobar la frescura real del listado.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
              <span>Filtros por zona, presupuesto y habitaciones.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
              <span>Sin tarjeta obligatoria ni renovación automática sorpresa.</span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#dce3ec] bg-white p-6">
          <p className="text-xs font-extrabold tracking-wide text-[#4f6278] uppercase">
            Plan activo (pago único o pases)
          </p>
          <h3 className="mt-1 font-display text-2xl font-extrabold text-[#06143d]">
            Desde 3 € · 1 a 60 días
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-[#0f2342]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0073b7]" aria-hidden="true" />
              <span>Teléfonos directos y WhatsApp de particulares verificados.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0073b7]" aria-hidden="true" />
              <span>Alertas y nuevas altas diarias con trazabilidad de fecha y hora.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0073b7]" aria-hidden="true" />
              <span>Opt-in manual: nunca se renueva solo sin tu confirmación.</span>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-xs leading-relaxed text-[#4f6278]">
          <strong className="text-[#06143d]">Nota de transparencia:</strong> RastreaPisos es
          un servicio de información, curación y alertas de contactos verificados de alquiler;
          no somos una inmobiliaria con llaves propias ni garantizamos el cierre del contrato.
          Puedes darte de baja de las comunicaciones en cualquier momento respondiendo{' '}
          <strong className="text-[#06143d]">BAJA</strong> por WhatsApp.
        </div>
      </section>

      {/* Block 4: Short FAQ */}
      <section aria-labelledby="faq-landing-heading">
        <h2
          id="faq-landing-heading"
          className="font-display text-xl font-extrabold text-[#06143d]"
        >
          Preguntas frecuentes
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            {
              q: '¿Son pisos de agencia?',
              a: 'Nuestro foco es particular verificado sin comisión de agencia. Si detectamos algún caso dudoso o reportado, se marca o se retira.',
            },
            {
              q: '¿Por qué pagar si ya miro portales?',
              a: 'Porque en portales pierdes horas con anuncios muertos o duplicados; aquí pagas por criba, verificación y tiempo ahorrado.',
            },
            {
              q: '¿Me cobran solos tras la prueba?',
              a: 'No. El acceso funciona por opt-in manual y pases sin renovación automática. Tú decides si quieres seguir o dejarlo.',
            },
          ].map((faq) => (
            <div key={faq.q} className="rounded-xl border border-[#dce3ec] bg-white p-4">
              <h3 className="text-sm font-extrabold text-[#06143d]">{faq.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4f6278]">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Block 5: Minimal Access Form */}
      <section
        ref={formRef}
        id="formulario-prueba-gratis"
        aria-labelledby="form-heading"
        className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm sm:p-8"
      >
        {submittedLead ? (
          <div className="mx-auto max-w-xl py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ecfdf5] text-[#0b7a4b]">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#06143d]">
              ¡Listo, {submittedLead.name}!
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4f6278]">
              Hemos registrado tu solicitud de prueba gratis para{' '}
              <strong className="text-[#06143d]">{submittedLead.zones}</strong> en el
              WhatsApp <strong className="text-[#06143d]">{submittedLead.whatsapp}</strong>{' '}
              y ya aparece en el CRM para enviarte el acceso directo.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onExploreListings}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0f2342] px-5 text-sm font-bold text-white transition-colors hover:bg-[#163461]"
              >
                <Filter className="h-4 w-4" aria-hidden="true" />
                <span>Explorar listado de hoy</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedLead(null);
                  setName('');
                  setWhatsapp('');
                  setZones('');
                  setMaxBudget('');
                  setAccepted(false);
                }}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[#dce3ec] bg-white px-4 text-sm font-semibold text-[#4f6278] hover:text-[#06143d]"
              >
                Enviar otra solicitud
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mx-auto max-w-2xl" noValidate>
            <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide text-[#0b7a4b] uppercase">
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Acceso inmediato por WhatsApp</span>
            </div>
            <h2
              id="form-heading"
              className="mt-1 font-display text-xl font-extrabold text-[#06143d] sm:text-2xl"
            >
              Activar mi prueba gratis
            </h2>
            <p className="mt-1 text-sm text-[#4f6278]">
              Rellena estos datos mínimos y guardamos tu búsqueda para enviarte los
              particulares recién verificados.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="trial-name"
                  className="block text-xs font-bold text-[#0f2342]"
                >
                  Nombre o apodo *
                </label>
                <input
                  id="trial-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Marta"
                  className="mt-1 h-11 w-full rounded-xl border border-[#cbd5e1] px-3.5 text-sm text-[#06143d] focus:border-[#0f2342] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="trial-whatsapp"
                  className="block text-xs font-bold text-[#0f2342]"
                >
                  WhatsApp *
                </label>
                <input
                  id="trial-whatsapp"
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Ej. 612 345 678"
                  className="mt-1 h-11 w-full rounded-xl border border-[#cbd5e1] px-3.5 text-sm text-[#06143d] focus:border-[#0f2342] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="trial-zones"
                  className="block text-xs font-bold text-[#0f2342]"
                >
                  Zona(s) o barrio(s) *
                </label>
                <input
                  id="trial-zones"
                  type="text"
                  value={zones}
                  onChange={(e) => setZones(e.target.value)}
                  placeholder="Ej. Benimaclet, Russafa, Patraix..."
                  className="mt-1 h-11 w-full rounded-xl border border-[#cbd5e1] px-3.5 text-sm text-[#06143d] focus:border-[#0f2342] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="trial-budget"
                  className="block text-xs font-bold text-[#0f2342]"
                >
                  Presupuesto máximo (€/mes)
                </label>
                <input
                  id="trial-budget"
                  type="number"
                  min={100}
                  step={50}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  placeholder="Ej. 900"
                  className="mt-1 h-11 w-full rounded-xl border border-[#cbd5e1] px-3.5 text-sm text-[#06143d] focus:border-[#0f2342] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="trial-rooms"
                  className="block text-xs font-bold text-[#0f2342]"
                >
                  Nº de habitaciones
                </label>
                <select
                  id="trial-rooms"
                  value={rooms}
                  onChange={(e) => setRooms(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-sm text-[#06143d] focus:border-[#0f2342] focus:outline-none"
                >
                  <option value="Habitación en piso compartido">Habitación en piso compartido</option>
                  <option value="Estudio / 1 habitación">Estudio / 1 habitación</option>
                  <option value="1-2 habitaciones">1-2 habitaciones</option>
                  <option value="2-3 habitaciones">2-3 habitaciones</option>
                  <option value="4 o más habitaciones">4 o más habitaciones</option>
                </select>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#4f6278]">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#cbd5e1] accent-[#0b7a4b]"
              />
              <span>
                Acepto recibir el acceso de prueba por WhatsApp y las condiciones del
                servicio. Puedo pedir la baja inmediata en cualquier momento respondiendo{' '}
                <strong className="text-[#06143d]">BAJA</strong>.
              </span>
            </label>

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff4d36] px-6 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#e53e28]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Activar mi prueba gratis</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
