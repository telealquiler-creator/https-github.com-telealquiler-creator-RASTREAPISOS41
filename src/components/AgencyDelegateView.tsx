import { useState } from 'react';
import { ArrowLeft, Briefcase, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { PropertyType } from '../types';
import { InversimediaLogo } from './InversimediaLogo';

interface AgencyDelegateViewProps {
  onBackHome: () => void;
  onOpenRecommendedAgency?: (slug: string) => void;
}

const AGENCY_REQUESTS_KEY = 'rastreapisos_agency_delegate_requests_v1';

export function AgencyDelegateView({
  onBackHome,
  onOpenRecommendedAgency,
}: AgencyDelegateViewProps) {
  const [operation, setOperation] = useState<'Venta' | 'Alquiler'>('Venta');
  const [propertyType, setPropertyType] = useState<PropertyType>('Piso');
  const [city, setCity] = useState('València');
  const [neighborhood, setNeighborhood] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [timeframe, setTimeframe] = useState('Menos de 3 meses');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerName.trim() || !phone.trim() || !city.trim()) {
      setError('Completa tu nombre, teléfono y la ciudad del inmueble.');
      return;
    }
    const ref = `AG-${String(Date.now()).slice(-5)}`;
    try {
      const prev = JSON.parse(window.localStorage.getItem(AGENCY_REQUESTS_KEY) || '[]');
      const next = [
        {
          ref,
          operation,
          propertyType,
          city: city.trim(),
          neighborhood: neighborhood.trim(),
          estimatedPrice,
          timeframe,
          ownerName: ownerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          notes: notes.trim(),
          createdAt: new Date().toISOString(),
        },
        ...(Array.isArray(prev) ? prev : []),
      ];
      window.localStorage.setItem(AGENCY_REQUESTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setError(null);
    setSubmittedRef(ref);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12" data-testid="agencia-view">
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-[#06143d] px-5 py-6 text-white sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Volver a inicio</span>
        </button>
        <div className="mt-4 flex items-center gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ff4d36] text-white">
            <Briefcase className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Vender o alquilar con una agencia
            </h1>
            <p className="mt-1 text-sm text-white/80">
              Si prefieres delegar visitas, filtrado de solvencia y firma, te conectamos con un captador o agencia verificada en tu zona.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white">
            <img
              src="/src/assets/images/agency_advisory_meeting_1798706921156.jpg"
              alt="Asesoramiento inmobiliario profesional en oficina"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="space-y-3 p-5">
              <h2 className="font-display text-lg font-extrabold text-[#06143d]">
                ¿Qué incluye delegar tu operación?
              </h2>
              <ul className="space-y-2 text-xs text-[#334155]">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" />
                  <span>Valoración presencial y reportaje fotográfico profesional.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" />
                  <span>Cribado financiero de compradores o inquilinos antes de cada visita.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" />
                  <span>Acompañamiento completo en arras, contrato, notaría o seguro de impago.</span>
                </li>
              </ul>
            </div>
          </div>

          {onOpenRecommendedAgency && (
            <div className="rounded-2xl border border-[#e5d6a7] bg-[#111317] p-4 text-white">
              <p className="text-[11px] font-bold tracking-wide text-[#D4AD51] uppercase">
                Agencia recomendada · Valencia
              </p>
              <div className="mt-2">
                <InversimediaLogo variant="badge" />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Equipo local con cartera seleccionada, valoración gratuita y atención directa en inversimedia@gmail.com.
              </p>
              <button
                type="button"
                onClick={() => onOpenRecommendedAgency('inversimedia')}
                className="mt-3 inline-flex h-9 items-center rounded-lg bg-[#D4AD51] px-4 text-xs font-extrabold text-[#111317] hover:opacity-90"
              >
                Ver microsite de INVERSIMEDIA →
              </button>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#dce3ec] bg-white p-6 lg:col-span-7">
          {submittedRef ? (
            <div className="space-y-3 py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#0b7a4b]" aria-hidden="true" />
              <h2 className="font-display text-xl font-extrabold text-[#06143d]">
                Solicitud registrada ({submittedRef})
              </h2>
              <p className="mx-auto max-w-md text-sm text-[#4f6278]">
                Un asesor de nuestra red revisará los datos de tu inmueble en {city} y te contactará en el teléfono indicado para proponerte una valoración sin compromiso.
              </p>
              <button
                type="button"
                onClick={onBackHome}
                className="mt-3 h-10 rounded-xl bg-[#0f2342] px-5 text-xs font-extrabold text-white"
              >
                Volver a inicio
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#06143d]">
                Solicitar asesoramiento sin compromiso
              </h2>
              {error && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2">
                {(['Venta', 'Alquiler'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperation(op)}
                    className={`h-10 rounded-lg border text-xs font-extrabold ${
                      operation === op
                        ? 'border-[#0f2342] bg-[#0f2342] text-white'
                        : 'border-[#cbd5e1] bg-white text-[#475569]'
                    }`}
                  >
                    Quiero {op === 'Venta' ? 'vender' : 'alquilar'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Tipo de inmueble</span>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
                  >
                    <option value="Piso">Piso</option>
                    <option value="Ático">Ático</option>
                    <option value="Estudio">Estudio</option>
                    <option value="Habitación">Habitación</option>
                  </select>
                </label>
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Plazo deseado</span>
                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
                  >
                    <option>Urgente (menos de 1 mes)</option>
                    <option>Menos de 3 meses</option>
                    <option>Sin prisa (3 a 6 meses)</option>
                    <option>Solo estoy valorando</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Ciudad</span>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Barrio</span>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ej. Benimaclet"
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Precio orient. (€)</span>
                  <input
                    type="text"
                    value={estimatedPrice}
                    onChange={(e) => setEstimatedPrice(e.target.value)}
                    placeholder="Opcional"
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm tabular-nums"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Nombre</span>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Teléfono</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="600 000 000"
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Correo (opcional)</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
                  />
                </label>
              </div>

              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Observaciones</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Estado de la vivienda, horario preferido de llamada..."
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] p-3 text-sm"
                />
              </label>

              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-[#ff4d36] text-sm font-extrabold text-white hover:bg-[#e63e28]"
              >
                Enviar solicitud a agencia verificada
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
