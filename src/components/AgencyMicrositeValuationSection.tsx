import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  LineChart,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import {
  type AgencyMicrositeConfig,
  type AgencyOperation,
  type AgencyPropertyType,
  estimateAgencyValuation,
} from '../lib/agencyMicrosite';

interface AgencyMicrositeValuationSectionProps {
  agency: AgencyMicrositeConfig;
  onSubmitValuation: (payload: {
    name: string;
    phone: string;
    email: string;
    propertyRef: string;
    subject: string;
    message: string;
  }) => Promise<{ ok: boolean; mailtoUrl?: string; deliveryMode?: string; error?: string }>;
}

const SUGGESTED_ZONES = [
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

export function AgencyMicrositeValuationSection({
  agency,
  onSubmitValuation,
}: AgencyMicrositeValuationSectionProps) {
  const [operation, setOperation] = useState<AgencyOperation>('Venta');
  const [propertyType, setPropertyType] = useState<AgencyPropertyType>('Piso');
  const [zone, setZone] = useState('Ruzafa');
  const [address, setAddress] = useState('');
  const [areaSqm, setAreaSqm] = useState('90');
  const [rooms, setRooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('2');
  const [condition, setCondition] = useState<'Obra nueva' | 'Reformado' | 'Buen estado' | 'A reformar'>('Buen estado');
  const [hasElevator, setHasElevator] = useState(true);
  const [hasTerrace, setHasTerrace] = useState(false);
  const [hasGarage, setHasGarage] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ mailtoUrl?: string; deliveryMode?: string } | null>(null);

  const estimate = useMemo(
    () =>
      estimateAgencyValuation({
        operation,
        propertyType,
        zone,
        areaSqm: Number(areaSqm) || 85,
        rooms: Number(rooms) || 2,
        bathrooms: Number(bathrooms) || 1,
        condition,
        hasElevator,
        hasTerrace,
        hasGarage,
      }),
    [operation, propertyType, zone, areaSqm, rooms, bathrooms, condition, hasElevator, hasTerrace, hasGarage]
  );

  const formatMoney = (v: number) =>
    operation === 'Alquiler'
      ? `${v.toLocaleString('es-ES')} €/mes`
      : `${v.toLocaleString('es-ES')} €`;

  const handleRequestOfficial = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || (!phone.trim() && !email.trim())) {
      setError('Indica tu nombre y un teléfono o correo para enviarte el informe completo.');
      return;
    }
    if (!privacyAccepted) {
      setError('Acepta la política de privacidad para enviar la solicitud.');
      return;
    }
    setSubmitting(true);
    try {
      const details = [
        `Solicitud de valoración gratuita (${operation})`,
        `Tipo: ${propertyType}`,
        `Zona: ${zone}${address ? ` · ${address}` : ''}`,
        `Superficie: ${areaSqm} m² · ${rooms} hab · ${bathrooms} baños`,
        `Estado: ${condition}`,
        `Extras: ${[
          hasElevator ? 'Ascensor' : null,
          hasTerrace ? 'Terraza' : null,
          hasGarage ? 'Garaje' : null,
        ]
          .filter(Boolean)
          .join(', ') || 'Estándar'}`,
        `Estimación orientativa web: ${formatMoney(estimate.low)} – ${formatMoney(estimate.high)} (media ${formatMoney(estimate.mid)})`,
      ].join('\n');

      const res = await onSubmitValuation({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        propertyRef: '',
        subject: `Valoración gratuita · ${propertyType} en ${zone} (${operation})`,
        message: details,
      });
      if (!res.ok) {
        setError(res.error || 'No se pudo enviar la solicitud.');
      } else {
        setResult({ mailtoUrl: res.mailtoUrl, deliveryMode: res.deliveryMode });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="microsite-valuation-page">
      {/* Dark editorial hero */}
      <section
        className="px-5 py-14 text-white sm:px-8 sm:py-16"
        style={{ backgroundColor: agency.colors.primaryDark }}
      >
        <div className="mx-auto max-w-6xl">
          <p
            className="text-[11px] font-bold tracking-[0.2em] uppercase"
            style={{ color: agency.colors.accent }}
          >
            {agency.name} · Valoración gratuita
          </p>
          <h1 className="mt-3 max-w-3xl font-editorial-serif text-4xl leading-tight font-semibold sm:text-5xl">
            Descubre cuánto vale tu vivienda{' '}
            <span className="italic" style={{ color: agency.colors.accent }}>
              con datos reales.
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Obtén una horquilla orientativa al instante y, si lo deseas, solicita una valoración presencial sin compromiso con comparables recientes de tu barrio en {agency.city}.
          </p>
        </div>
      </section>

      {/* Calculator + live result + request form */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Inputs */}
          <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs lg:col-span-7 sm:p-7">
            <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4">
              <div className="flex items-center gap-2.5">
                <Calculator className="h-5 w-5" style={{ color: '#A68329' }} aria-hidden="true" />
                <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
                  Datos de la vivienda
                </h2>
              </div>
              <div className="inline-flex rounded-lg border border-black/10 bg-[#F6F5F1] p-1">
                {(['Venta', 'Alquiler'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperation(op)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      operation === op ? 'text-[#111317] shadow-xs' : 'text-[#5F6570]'
                    }`}
                    style={
                      operation === op ? { backgroundColor: agency.colors.accent } : undefined
                    }
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#14171D]">
                Tipo de inmueble
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as AgencyPropertyType)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm"
                >
                  <option value="Piso">Piso</option>
                  <option value="Ático">Ático</option>
                  <option value="Chalet">Chalet</option>
                  <option value="Estudio">Estudio</option>
                  <option value="Local">Local</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#14171D]">
                Zona o barrio
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm"
                >
                  {SUGGESTED_ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                  <option value={agency.city}>Otra zona ({agency.city})</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#14171D] sm:col-span-2">
                Dirección aproximada (opcional)
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej. Calle de Sueca, altura 30"
                  className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm"
                />
              </label>

              <label className="block text-xs font-semibold text-[#14171D]">
                Superficie útil / construida (m²)
                <input
                  type="number"
                  min={15}
                  max={800}
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm tabular-nums"
                />
              </label>

              <label className="block text-xs font-semibold text-[#14171D]">
                Estado de la vivienda
                <select
                  value={condition}
                  onChange={(e) =>
                    setCondition(
                      e.target.value as 'Obra nueva' | 'Reformado' | 'Buen estado' | 'A reformar'
                    )
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm"
                >
                  <option value="Obra nueva">Obra nueva</option>
                  <option value="Reformado">Reformado</option>
                  <option value="Buen estado">Buen estado</option>
                  <option value="A reformar">A reformar</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#14171D]">
                Habitaciones
                <select
                  value={rooms}
                  onChange={(e) => setRooms(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm tabular-nums"
                >
                  {['1', '2', '3', '4', '5'].map((n) => (
                    <option key={n} value={n}>
                      {n === '5' ? '5 o más' : `${n} hab.`}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#14171D]">
                Baños
                <select
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm tabular-nums"
                >
                  {['1', '2', '3', '4'].map((n) => (
                    <option key={n} value={n}>
                      {n === '4' ? '4 o más' : `${n} baño${n === '1' ? '' : 's'}`}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {[
                { label: 'Ascensor', checked: hasElevator, set: setHasElevator },
                { label: 'Terraza o balcón', checked: hasTerrace, set: setHasTerrace },
                { label: 'Garaje incluido', checked: hasGarage, set: setHasGarage },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => opt.set(!opt.checked)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-bold transition-colors ${
                    opt.checked
                      ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                      : 'border-black/15 bg-white text-[#4B5563] hover:bg-black/[0.03]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Live Result + Request official report */}
          <div className="space-y-5 lg:col-span-5">
            <div
              className="rounded-2xl p-6 text-white shadow-lg"
              style={{ backgroundColor: agency.colors.primaryDark }}
            >
              <p
                className="text-[11px] font-bold tracking-[0.16em] uppercase"
                style={{ color: agency.colors.accent }}
              >
                Estimación orientativa · {operation}
              </p>
              <p
                data-testid="valuation-mid-value"
                className="mt-2 font-editorial-serif text-4xl font-semibold tabular-nums"
              >
                {formatMoney(estimate.mid)}
              </p>
              <p className="mt-1 text-xs text-white/75 tabular-nums">
                Horquilla estimada: {formatMoney(estimate.low)} – {formatMoney(estimate.high)}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <span className="block text-white/55">Media estimada</span>
                  <span className="mt-0.5 block font-bold text-white tabular-nums">
                    {estimate.eurPerSqm.toLocaleString('es-ES')} €/m²{operation === 'Alquiler' ? '/mes' : ''}
                  </span>
                </div>
                <div>
                  <span className="block text-white/55">Fiabilidad de zona</span>
                  <span className="mt-0.5 block font-bold" style={{ color: agency.colors.accent }}>
                    {estimate.confidence} ({estimate.zoneLabel})
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
              <h3 className="font-editorial-serif text-xl font-semibold text-[#14171D]">
                Recibe el informe exacto
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#5F6570]">
                Enviamos tus datos directamente a <strong>{agency.contactEmail}</strong> para contrastar con operaciones cerradas en tu calle.
              </p>

              {result ? (
                <div className="mt-4 space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                    <p className="text-xs font-semibold text-emerald-950">
                      Solicitud de valoración guardada para {agency.contactEmail}.
                    </p>
                  </div>
                  {result.mailtoUrl && (
                    <a
                      href={result.mailtoUrl}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-extrabold"
                      style={{
                        backgroundColor: agency.colors.accent,
                        color: agency.colors.accentText,
                      }}
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Enviar por correo</span>
                    </a>
                  )}
                </div>
              ) : (
                <form onSubmit={handleRequestOfficial} className="mt-4 space-y-3">
                  {error && (
                    <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                      {error}
                    </p>
                  )}
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre *"
                    className="h-10 w-full rounded-lg border border-black/15 px-3 text-sm"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Teléfono *"
                    className="h-10 w-full rounded-lg border border-black/15 px-3 text-sm"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email (opcional)"
                    className="h-10 w-full rounded-lg border border-black/15 px-3 text-sm"
                  />
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4B5563]">
                    <input
                      type="checkbox"
                      checked={privacyAccepted}
                      onChange={(e) => setPrivacyAccepted(e.target.checked)}
                      className="h-4 w-4 rounded border-black/25 accent-[#C5A044]"
                    />
                    <span>Acepto que {agency.name} me contacte para esta valoración.</span>
                  </label>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    <span>{submitting ? 'Enviando...' : 'Solicitar valoración gratuita'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* 3-step explanation */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: LineChart,
              title: '1. Comparables reales',
              desc: 'Contrastamos precio por m², altura, terraza y estado con operaciones similares recientes de la zona.',
            },
            {
              icon: ClipboardCheck,
              title: '2. Visita sin compromiso',
              desc: 'Si quieres afinar la cifra al detalle, valoramos tu vivienda presencialmente y resolvemos tus dudas.',
            },
            {
              icon: ShieldCheck,
              title: '3. Plan claro de salida',
              desc: 'Te entregamos una horquilla realista, tiempos medios de cierre y la previsión de gastos e impuestos.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-black/10 bg-[#F6F5F1] p-5"
            >
              <item.icon className="h-5 w-5" style={{ color: '#A68329' }} aria-hidden="true" />
              <h3 className="mt-3 font-editorial-serif text-lg font-semibold text-[#14171D]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5F6570]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
