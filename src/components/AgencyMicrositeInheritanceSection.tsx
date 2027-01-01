import { useMemo, useState } from 'react';
import { Check, CheckCircle2, ChevronRight, KeyRound, Mail, MessageCircle, Tag } from 'lucide-react';
import {
  type AgencyMicrositeConfig,
  type AgencyOperation,
  type AgencyPropertyType,
  estimateAgencyValuation,
} from '../lib/agencyMicrosite';

interface AgencyMicrositeInheritanceSectionProps {
  agency: AgencyMicrositeConfig;
  onSubmitInheritance: (payload: {
    name: string;
    phone: string;
    email: string;
    propertyRef: string;
    subject: string;
    message: string;
  }) => Promise<{ ok: boolean; mailtoUrl?: string; deliveryMode?: string; error?: string }>;
}

const ZONES = [
  'Sant Francesc',
  'Gran Vía',
  'Ruzafa',
  'Eixample',
  'El Botanic',
  'Arrancapins',
  'Trinitat',
  'Benimaclet',
  'Aiora',
  'Camí Fondo',
  'La Petxina',
  'Jesús',
  'Torrent',
  'Paiporta',
  'Villamarchante',
  'Godelleta',
];

export function AgencyMicrositeInheritanceSection({
  agency,
  onSubmitInheritance,
}: AgencyMicrositeInheritanceSectionProps) {
  const [step, setStep] = useState(1);
  const [operation, setOperation] = useState<AgencyOperation>('Venta');
  const [zone, setZone] = useState('');
  const [street, setStreet] = useState('');
  const [propertyType, setPropertyType] = useState<AgencyPropertyType>('Piso');
  const [areaSqm, setAreaSqm] = useState('90');
  const [condition, setCondition] = useState<'Obra nueva' | 'Reformado' | 'Buen estado' | 'A reformar'>('Buen estado');
  const [heirsCount, setHeirsCount] = useState('2');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ mailtoUrl?: string } | null>(null);

  const cleanWhatsapp = agency.whatsapp.replace(/\D+/g, '');

  const estimate = useMemo(
    () =>
      estimateAgencyValuation({
        operation,
        propertyType,
        zone: zone || agency.city,
        areaSqm: Number(areaSqm) || 90,
        rooms: 3,
        bathrooms: 1,
        condition,
        hasElevator: true,
        hasTerrace: false,
        hasGarage: false,
      }),
    [operation, propertyType, zone, agency.city, areaSqm, condition]
  );

  const fmtMoney = (v: number) =>
    operation === 'Alquiler'
      ? `${v.toLocaleString('es-ES')} €/mes`
      : `${v.toLocaleString('es-ES')} €`;

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || (!phone.trim() && !email.trim())) {
      setError('Indica tu nombre y un teléfono o email para enviarte el informe.');
      return;
    }
    setSubmitting(true);
    try {
      const msg = [
        `Consulta de vivienda heredada (${operation})`,
        `Zona: ${zone || agency.city}${street ? ` · ${street}` : ''}`,
        `Tipo: ${propertyType} · ${areaSqm} m² · Estado: ${condition}`,
        `Herederos aprox.: ${heirsCount}`,
        `Estimación orientativa web: ${fmtMoney(estimate.low)} – ${fmtMoney(estimate.high)}`,
      ].join('\n');
      const res = await onSubmitInheritance({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        propertyRef: '',
        subject: `Herencia · ${propertyType} en ${zone || agency.city} (${operation})`,
        message: msg,
      });
      if (res.ok) {
        setResult({ mailtoUrl: res.mailtoUrl });
        setStep(4);
      } else {
        setError(res.error || 'No se pudo enviar la solicitud.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      data-testid="microsite-inheritance-page"
      className="min-h-[82vh] px-5 py-12 text-white sm:px-8 sm:py-14"
      style={{ backgroundColor: '#07090C' }}
    >
      <div className="mx-auto max-w-lg">
        <h1 className="font-editorial-serif text-3xl leading-tight font-bold sm:text-[40px]">
          ¿Has <span style={{ color: agency.colors.accent }}>heredado</span> una vivienda en{' '}
          {agency.city}?
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-white/75">
          Te decimos gratis cuánto vale y te ayudamos a venderla o alquilarla, sin líos y sin prisas.
        </p>

        {/* Benefits card */}
        <div
          className="mt-6 rounded-2xl border p-5"
          style={{
            borderColor: 'rgba(212,173,81,0.35)',
            backgroundColor: 'rgba(212,173,81,0.04)',
          }}
        >
          <p className="text-sm font-bold leading-snug">
            Una herencia ya trae bastante.{' '}
            <span style={{ color: agency.colors.accent }}>Nosotros nos ocupamos de la casa.</span>
          </p>
          <ul className="mt-4 divide-y divide-white/10 text-xs leading-relaxed text-white/85">
            <li className="flex items-start gap-2.5 py-2.5">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: agency.colors.accent }} />
              <span>
                <strong className="text-white">Valoración real y gratis:</strong> un precio claro para que todos los herederos partáis del mismo número.
              </span>
            </li>
            <li className="flex items-start gap-2.5 py-2.5">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: agency.colors.accent }} />
              <span>
                <strong className="text-white">Te explicamos los pasos:</strong> aceptación de la herencia, plusvalía e impuesto de sucesiones, sin tecnicismos.
              </span>
            </li>
            <li className="flex items-start gap-2.5 py-2.5">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: agency.colors.accent }} />
              <span>
                <strong className="text-white">Venderla o alquilarla</strong> aunque vivas fuera de {agency.city}: visitas, compradores y notaría corren de nuestra cuenta.
              </span>
            </li>
            <li className="flex items-start gap-2.5 py-2.5">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: agency.colors.accent }} />
              <span>
                <strong className="text-white">Sin compromiso:</strong> primero hablamos y luego decides.
              </span>
            </li>
          </ul>

          <a
            href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
              `Hola ${agency.name}, he heredado una vivienda en ${agency.city} y me gustaría informarme sin compromiso.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#22A94F] text-xs font-extrabold tracking-wide uppercase text-white hover:bg-[#1b9243]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Pregúntanos por WhatsApp</span>
          </a>
          <p className="mt-2.5 text-center text-[11px] text-white/55">
            o calcula aquí abajo cuánto vale, en 1 minuto
          </p>
        </div>

        {/* 4-step progress bar */}
        <div className="mt-6 grid grid-cols-4 gap-2" aria-label={`Paso ${step} de 4`}>
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-1 rounded-full transition-colors"
              style={{
                backgroundColor: idx <= step ? agency.colors.accent : 'rgba(255,255,255,0.16)',
              }}
            />
          ))}
        </div>

        {/* Trust KPIs */}
        <div
          className="mt-5 rounded-2xl border p-4"
          style={{
            borderColor: 'rgba(212,173,81,0.28)',
            backgroundColor: 'rgba(255,255,255,0.03)',
          }}
        >
          <p className="text-xs font-bold">
            Una valoración <span style={{ color: agency.colors.accent }}>fiable</span> pidiéndote solo lo{' '}
            <span style={{ color: agency.colors.accent }}>mínimo</span>
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-white/5 px-2 py-2.5">
              <p className="text-base font-extrabold tabular-nums" style={{ color: agency.colors.accent }}>
                +15
              </p>
              <p className="mt-0.5 text-[10px] leading-tight text-white/65">
                viviendas de {agency.city} comparadas
              </p>
            </div>
            <div className="rounded-xl bg-white/5 px-2 py-2.5">
              <p className="text-base font-extrabold tabular-nums" style={{ color: agency.colors.accent }}>
                +3.100
              </p>
              <p className="mt-0.5 text-[10px] leading-tight text-white/65">
                compraventas reales ante notario
              </p>
            </div>
            <div className="rounded-xl bg-white/5 px-2 py-2.5">
              <p className="text-base font-extrabold tabular-nums" style={{ color: agency.colors.accent }}>
                1 min
              </p>
              <p className="mt-0.5 text-[10px] leading-tight text-white/65">
                4 pasos, gratis y sin compromiso
              </p>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-white/55">
            Contrastamos con <strong className="text-white/85">lo que de verdad se ha pagado en escritura</strong> en tu zona.
          </p>
        </div>

        {/* Wizard body */}
        <div className="mt-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-bold">¿Qué quieres hacer?</p>
                <div className="mt-2.5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOperation('Venta')}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border py-4 text-xs font-extrabold tracking-wide uppercase transition-colors"
                    style={{
                      borderColor: operation === 'Venta' ? agency.colors.accent : 'rgba(255,255,255,0.16)',
                      backgroundColor: operation === 'Venta' ? 'rgba(212,173,81,0.12)' : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <Tag className="h-4 w-4" style={{ color: agency.colors.accent }} />
                    Vender
                  </button>
                  <button
                    type="button"
                    onClick={() => setOperation('Alquiler')}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border py-4 text-xs font-extrabold tracking-wide uppercase transition-colors"
                    style={{
                      borderColor: operation === 'Alquiler' ? agency.colors.accent : 'rgba(255,255,255,0.16)',
                      backgroundColor: operation === 'Alquiler' ? 'rgba(212,173,81,0.12)' : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <KeyRound className="h-4 w-4" style={{ color: agency.colors.accent }} />
                    Alquilar
                  </button>
                </div>
              </div>

              <label className="block text-xs font-bold">
                ¿Dónde está?
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl bg-white px-3.5 text-sm font-normal text-[#111317] outline-none"
                >
                  <option value="">Elige tu barrio o pueblo...</option>
                  {ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                  <option value={agency.city}>Otra zona ({agency.city})</option>
                </select>
              </label>

              <label className="block text-xs font-bold">
                Calle (opcional)
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Ej.: Calle Colón"
                  className="mt-1.5 h-11 w-full rounded-xl bg-white px-3.5 text-sm font-normal text-[#111317] outline-none"
                />
              </label>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold tracking-wider uppercase"
                style={{
                  backgroundColor: agency.colors.accent,
                  color: agency.colors.accentText,
                }}
              >
                <span>Siguiente</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-bold">
                  Tipo de vivienda
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value as AgencyPropertyType)}
                    className="mt-1.5 h-11 w-full rounded-xl bg-white px-3 text-sm font-normal text-[#111317]"
                  >
                    <option value="Piso">Piso</option>
                    <option value="Ático">Ático</option>
                    <option value="Chalet">Chalet</option>
                    <option value="Estudio">Estudio</option>
                    <option value="Local">Local</option>
                  </select>
                </label>
                <label className="block text-xs font-bold">
                  Superficie (m²)
                  <input
                    type="number"
                    min={20}
                    max={800}
                    value={areaSqm}
                    onChange={(e) => setAreaSqm(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl bg-white px-3 text-sm font-normal text-[#111317] tabular-nums"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-bold">
                  Estado actual
                  <select
                    value={condition}
                    onChange={(e) =>
                      setCondition(
                        e.target.value as 'Obra nueva' | 'Reformado' | 'Buen estado' | 'A reformar'
                      )
                    }
                    className="mt-1.5 h-11 w-full rounded-xl bg-white px-3 text-sm font-normal text-[#111317]"
                  >
                    <option value="A reformar">A reformar</option>
                    <option value="Buen estado">Buen estado</option>
                    <option value="Reformado">Reformado</option>
                    <option value="Obra nueva">Obra nueva</option>
                  </select>
                </label>
                <label className="block text-xs font-bold">
                  N.º de herederos
                  <select
                    value={heirsCount}
                    onChange={(e) => setHeirsCount(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl bg-white px-3 text-sm font-normal text-[#111317]"
                  >
                    <option value="1">1 heredero</option>
                    <option value="2">2 herederos</option>
                    <option value="3">3 herederos</option>
                    <option value="4+">4 o más</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="h-12 rounded-xl border border-white/20 text-xs font-bold text-white/80"
                >
                  Atrás
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="col-span-2 inline-flex h-12 items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold tracking-wider uppercase"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  <span>Ver estimación</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleFinish} className="space-y-4">
              <div
                className="rounded-2xl border p-4 text-center"
                style={{
                  borderColor: agency.colors.accent,
                  backgroundColor: 'rgba(212,173,81,0.08)',
                }}
              >
                <p className="text-[11px] font-bold tracking-widest text-white/65 uppercase">
                  Horquilla orientativa ({operation})
                </p>
                <p
                  className="mt-1 font-editorial-serif text-3xl font-bold tabular-nums"
                  style={{ color: agency.colors.accent }}
                >
                  {fmtMoney(estimate.low)} – {fmtMoney(estimate.high)}
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  Media estimada: {fmtMoney(estimate.mid)} ({estimate.zoneLabel})
                </p>
              </div>

              {error && (
                <p className="rounded-lg bg-rose-500/20 px-3 py-2 text-xs text-rose-200">
                  {error}
                </p>
              )}

              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre *"
                className="h-11 w-full rounded-xl bg-white px-3.5 text-sm text-[#111317]"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Teléfono *"
                  className="h-11 w-full rounded-xl bg-white px-3.5 text-sm text-[#111317]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email (opcional)"
                  className="h-11 w-full rounded-xl bg-white px-3.5 text-sm text-[#111317]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="h-12 rounded-xl border border-white/20 text-xs font-bold text-white/80"
                >
                  Atrás
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="col-span-2 h-12 rounded-xl text-xs font-extrabold tracking-wider uppercase disabled:opacity-60"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  {submitting ? 'Enviando...' : 'Recibir informe completo'}
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="space-y-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
              <h2 className="font-editorial-serif text-2xl font-bold">
                Hemos recibido tu solicitud
              </h2>
              <p className="text-xs leading-relaxed text-white/80">
                Tu valoración de herencia se ha registrado para <strong>{agency.contactEmail}</strong>. Te contactaremos sin compromiso con los pasos y el precio de mercado.
              </p>
              {result?.mailtoUrl && (
                <a
                  href={result.mailtoUrl}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-extrabold"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Abrir correo</span>
                </a>
              )}
              <div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold underline text-white/60 hover:text-white"
                >
                  Valorar otra vivienda
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[11px] text-white/55">
            <span>✓ Gratis</span>
            <span>✓ Sin compromiso</span>
            <span>✓ Datos reales de tu barrio</span>
          </div>
        </div>
      </div>
    </section>
  );
}
