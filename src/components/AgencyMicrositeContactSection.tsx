import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  type AgencyMicrositeConfig,
  formatSpanishPhoneDisplay,
  normalizeAgencyPhoneForTel,
  normalizeAgencyWhatsappDigits,
} from '../lib/agencyMicrosite';
import { WhatsAppIcon } from './WhatsAppIcon';

interface AgencyMicrositeContactSectionProps {
  agency: AgencyMicrositeConfig;
  initialSubject?: string;
  initialMessage?: string;
  initialRef?: string;
  onSubmitInquiry: (payload: {
    name: string;
    phone: string;
    email: string;
    propertyRef: string;
    subject: string;
    message: string;
  }) => Promise<{ ok: boolean; mailtoUrl?: string; deliveryMode?: string; error?: string }>;
}

export function AgencyMicrositeContactSection({
  agency,
  initialSubject = 'Consulta desde web',
  initialMessage = '',
  initialRef = '',
  onSubmitInquiry,
}: AgencyMicrositeContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyRef, setPropertyRef] = useState(initialRef);
  const [message, setMessage] = useState(initialMessage);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    mailtoUrl?: string;
    deliveryMode?: string;
  } | null>(null);

  const mapsQuery = encodeURIComponent(agency.officeAddress || agency.city || 'Valencia');
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const cleanPhone = normalizeAgencyPhoneForTel(agency.phone);
  const cleanWhatsapp = normalizeAgencyWhatsappDigits(agency.whatsapp, agency.phone);
  const displayPhone = formatSpanishPhoneDisplay(agency.phone);
  const displayWhatsapp = formatSpanishPhoneDisplay(cleanWhatsapp);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Por favor, indica tu nombre.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setError('Indica un teléfono o un correo electrónico para poder contestarte.');
      return;
    }
    if (!privacyAccepted) {
      setError('Debes aceptar la política de privacidad y el aviso legal.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSubmitInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        propertyRef: propertyRef.trim(),
        subject: initialSubject,
        message: message.trim() || 'Solicito información comercial.',
      });
      if (!res.ok) {
        setError(res.error || 'No se pudo enviar la consulta. Inténtalo de nuevo.');
      } else {
        setResult({ mailtoUrl: res.mailtoUrl, deliveryMode: res.deliveryMode });
        setName('');
        setPhone('');
        setEmail('');
        setPropertyRef('');
        setMessage('');
        setPrivacyAccepted(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      data-testid="microsite-contact-page"
      className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left: Form */}
        <div className="lg:col-span-6">
          <h1
            className="font-editorial-serif text-4xl font-semibold tracking-tight sm:text-[46px]"
            style={{ color: agency.colors.textDark }}
          >
            Contacto
          </h1>
          <p
            className="mt-3 max-w-md text-[15px] leading-relaxed"
            style={{ color: agency.colors.textMuted }}
          >
            Cuéntanos qué necesitas: comprar, vender, alquilar o una valoración de tu casa. Te contestamos enseguida.
          </p>

          {result ? (
            <div className="mt-8 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-emerald-950">
                    Consulta registrada para {agency.contactEmail}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-900/80">
                    {result.deliveryMode === 'smtp'
                      ? `Hemos enviado tu mensaje directamente a ${agency.contactEmail}.`
                      : `Tu mensaje ha quedado guardado en el panel de ${agency.name} (destino configurado: ${agency.contactEmail}). También puedes enviarlo ahora mismo desde tu correo:`}
                  </p>
                </div>
              </div>
              {result.mailtoUrl && (
                <a
                  href={result.mailtoUrl}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-extrabold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Abrir correo hacia {agency.contactEmail}</span>
                </a>
              )}
              <div>
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="text-xs font-bold underline"
                  style={{ color: agency.colors.textMuted }}
                >
                  Enviar otra consulta
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-3.5">
              {error && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre *"
                  aria-label="Nombre"
                  className="h-11 w-full rounded-xl border border-black/15 bg-white px-4 text-sm text-[#14171D] outline-none placeholder:text-[#8A8F99] focus:border-black/45"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Teléfono"
                  aria-label="Teléfono"
                  className="h-11 w-full rounded-xl border border-black/15 bg-white px-4 text-sm text-[#14171D] outline-none placeholder:text-[#8A8F99] focus:border-black/45"
                />
              </div>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email"
                className="h-11 w-full rounded-xl border border-black/15 bg-white px-4 text-sm text-[#14171D] outline-none placeholder:text-[#8A8F99] focus:border-black/45"
              />

              <input
                type="text"
                value={propertyRef}
                onChange={(e) => setPropertyRef(e.target.value)}
                placeholder="Referencia del inmueble (si la sabes)"
                aria-label="Referencia del inmueble"
                className="h-11 w-full rounded-xl border border-black/15 bg-white px-4 text-sm text-[#14171D] outline-none placeholder:text-[#8A8F99] focus:border-black/45"
              />

              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="¿En qué te ayudamos?"
                aria-label="¿En qué te ayudamos?"
                className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm text-[#14171D] outline-none placeholder:text-[#8A8F99] focus:border-black/45"
              />

              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#4B5563]">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="h-4 w-4 rounded border-black/25 accent-[#C5A044]"
                />
                <span>
                  Acepto la <span className="underline">política de privacidad</span> y el{' '}
                  <span className="underline">aviso legal</span> *
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 h-11 w-full rounded-full text-xs font-extrabold tracking-widest uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{
                  backgroundColor: '#C5A044',
                  color: '#111317',
                }}
              >
                {submitting ? 'ENVIANDO...' : 'ENVIAR'}
              </button>
            </form>
          )}
        </div>

        {/* Right: Office details & interactive map card */}
        <div className="lg:col-span-6">
          <h2
            className="font-editorial-serif text-4xl font-semibold tracking-tight uppercase sm:text-[44px]"
            style={{ color: agency.colors.textDark }}
          >
            {agency.name}
          </h2>

          <ul className="mt-5 space-y-2.5 text-sm" style={{ color: agency.colors.textDark }}>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
              <div>
                <p className="font-bold">{agency.officeAddress}</p>
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#475569]" aria-hidden="true" />
              <a
                href={`tel:${cleanPhone}`}
                className="font-bold tabular-nums hover:underline"
                style={{ color: '#A68329' }}
              >
                {displayPhone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold tabular-nums hover:underline"
                style={{ color: '#A68329' }}
              >
                WhatsApp {displayWhatsapp}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#475569]" aria-hidden="true" />
              <a
                href={`mailto:${agency.contactEmail}`}
                className="font-bold hover:underline"
                style={{ color: '#A68329' }}
              >
                {agency.contactEmail}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#475569]" aria-hidden="true" />
              <div className="space-y-0.5 text-[#374151]">
                <p>
                  Lunes a viernes: <strong className="text-[#14171D]">9:00 h a 14:00 h y 16 h a 20 h</strong>
                </p>
                <p>
                  Sábados: <strong className="text-[#14171D]">cerrado</strong>
                </p>
              </div>
            </li>
          </ul>

          {/* Clean embedded OpenStreetMap / Google Maps link card */}
          <div className="relative mt-6 overflow-hidden rounded-2xl border border-black/10 bg-[#ECEAE3] shadow-xs">
            <iframe
              title={`Mapa oficina ${agency.name}`}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${agency.officeLng - 0.008}%2C${agency.officeLat - 0.005}%2C${agency.officeLng + 0.008}%2C${agency.officeLat + 0.005}&layer=mapnik&marker=${agency.officeLat}%2C${agency.officeLng}`}
              className="h-64 w-full border-0"
              loading="lazy"
            />
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute top-3 left-3 inline-flex h-8 items-center gap-1.5 rounded-md bg-white px-3 text-xs font-bold text-[#1D4ED8] shadow-md hover:bg-slate-50"
            >
              <span>Abrir en Maps</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
