import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileWarning,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { AgencyMicrositeConfig } from '../lib/agencyMicrosite';

export interface AgencyClaimRecord {
  id: string;
  code: string;
  category: string;
  fullName: string;
  email: string;
  phone: string;
  propertyRef?: string;
  description: string;
  requestedSolution: string;
  status: 'Recibida' | 'En revisión' | 'Respondida';
  createdAt: string;
}

interface AgencyMicrositeClaimsSectionProps {
  agency: AgencyMicrositeConfig;
  onNotifyAgency?: (payload: {
    name: string;
    phone: string;
    email: string;
    subject: string;
    message: string;
    propertyRef?: string;
  }) => Promise<void>;
}

const CLAIM_CATEGORIES = [
  'Atención comercial',
  'Operación de compraventa',
  'Operación de alquiler',
  'Documentación o contrato',
  'Fianza, reservas o pagos',
  'Información de anuncio',
  'Otra reclamación',
];

function getStorageKey(slug: string): string {
  return `rastreapisos_agency_claims_${slug.toLowerCase()}`;
}

function loadClaims(slug: string): AgencyClaimRecord[] {
  try {
    const raw = window.localStorage.getItem(getStorageKey(slug));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveClaims(slug: string, claims: AgencyClaimRecord[]): void {
  try {
    window.localStorage.setItem(getStorageKey(slug), JSON.stringify(claims));
  } catch {
    // Ignore storage quota errors
  }
}

function generateClaimCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `REC-${block()}-${block()}`;
}

export function AgencyMicrositeClaimsSection({
  agency,
  onNotifyAgency,
}: AgencyMicrositeClaimsSectionProps) {
  const [mode, setMode] = useState<'new' | 'lookup'>('new');
  const [claims, setClaims] = useState<AgencyClaimRecord[]>(() => loadClaims(agency.slug));
  const [category, setCategory] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [propertyRef, setPropertyRef] = useState('');
  const [description, setDescription] = useState('');
  const [requestedSolution, setRequestedSolution] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdClaim, setCreatedClaim] = useState<AgencyClaimRecord | null>(null);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupDone, setLookupDone] = useState(false);

  const foundClaim = useMemo(() => {
    const target = lookupCode.trim().toUpperCase();
    if (!target) return null;
    return claims.find((c) => c.code.toUpperCase() === target) || null;
  }, [claims, lookupCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!category) {
      setError('Selecciona el motivo de la reclamación.');
      return;
    }
    if (fullName.trim().length < 2) {
      setError('Indica tu nombre completo para poder responderte.');
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setError('Añade un correo electrónico o teléfono de contacto.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Describe brevemente qué ha ocurrido (mínimo 15 caracteres).');
      return;
    }
    if (!acceptedPrivacy) {
      setError('Debes aceptar el tratamiento de datos para registrar tu reclamación.');
      return;
    }

    setSubmitting(true);
    try {
      const record: AgencyClaimRecord = {
        id: `claim-${Date.now().toString(36)}`,
        code: generateClaimCode(),
        category,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        propertyRef: propertyRef.trim() || undefined,
        description: description.trim(),
        requestedSolution: requestedSolution.trim(),
        status: 'Recibida',
        createdAt: new Date().toISOString(),
      };
      const next = [record, ...claims];
      setClaims(next);
      saveClaims(agency.slug, next);
      if (onNotifyAgency) {
        await onNotifyAgency({
          name: record.fullName,
          phone: record.phone,
          email: record.email,
          subject: `Reclamación ${record.code} · ${record.category}`,
          message: `${record.description}${
            record.requestedSolution ? `\n\nSolución solicitada: ${record.requestedSolution}` : ''
          }`,
          propertyRef: record.propertyRef,
        });
      }
      setCreatedClaim(record);
      setCategory('');
      setFullName('');
      setEmail('');
      setPhone('');
      setPropertyRef('');
      setDescription('');
      setRequestedSolution('');
      setAcceptedPrivacy(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      data-testid="microsite-claims-page"
      className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-16"
    >
      <p
        className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] uppercase"
        style={{ color: '#A68329' }}
      >
        <FileWarning className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Atención al cliente</span>
      </p>
      <h1
        className="mt-2 font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl"
        style={{ color: agency.colors.textDark }}
      >
        Canal de reclamaciones
      </h1>
      <p
        className="mt-2.5 max-w-2xl text-sm leading-relaxed sm:text-base"
        style={{ color: agency.colors.textMuted }}
      >
        Si has tenido alguna incidencia con un servicio, visita, contrato o anuncio gestionado por {agency.name}, regístrala aquí. Te entregaremos un número de seguimiento para consultar el estado en todo momento.
      </p>

      {/* Tabs */}
      <div className="mt-7 inline-flex rounded-xl border border-black/10 bg-[#F4F1EA] p-1">
        <button
          type="button"
          onClick={() => setMode('new')}
          className={`rounded-lg px-4 py-2 text-xs font-extrabold transition-colors ${
            mode === 'new' ? 'bg-white text-[#14171D] shadow-sm' : 'text-[#5F6570] hover:text-[#14171D]'
          }`}
        >
          Presentar reclamación
        </button>
        <button
          type="button"
          onClick={() => setMode('lookup')}
          className={`rounded-lg px-4 py-2 text-xs font-extrabold transition-colors ${
            mode === 'lookup' ? 'bg-white text-[#14171D] shadow-sm' : 'text-[#5F6570] hover:text-[#14171D]'
          }`}
        >
          Consultar mi código
        </button>
      </div>

      {mode === 'new' ? (
        <div className="mt-6">
          {createdClaim && (
            <div
              data-testid="microsite-claim-confirmation"
              className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-emerald-950">
                    Reclamación registrada correctamente
                  </p>
                  <p className="mt-1 text-xs text-emerald-900/85">
                    Guarda tu código de seguimiento para consultar la respuesta de {agency.name}:
                  </p>
                  <p className="mt-2 inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 font-mono text-sm font-extrabold text-emerald-900">
                    <ClipboardCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>{createdClaim.code}</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-black/10 bg-white p-6 shadow-xs sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold text-[#14171D]">
                <span>Motivo de la reclamación *</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                >
                  <option value="">Selecciona un motivo…</option>
                  {CLAIM_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-bold text-[#14171D]">
                <span>Referencia del inmueble (opcional)</span>
                <input
                  type="text"
                  value={propertyRef}
                  onChange={(e) => setPropertyRef(e.target.value)}
                  placeholder="Ej.: INV-104"
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-xs font-bold text-[#14171D]">
                <span>Nombre completo *</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tu nombre y apellidos"
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                />
              </label>
              <label className="block text-xs font-bold text-[#14171D]">
                <span>Correo electrónico</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                />
              </label>
              <label className="block text-xs font-bold text-[#14171D]">
                <span>Teléfono</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+34 600 000 000"
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                />
              </label>
            </div>

            <label className="block text-xs font-bold text-[#14171D]">
              <span>Descripción detallada de los hechos *</span>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explica qué ocurrió, fechas aproximadas y personas implicadas…"
                className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>

            <label className="block text-xs font-bold text-[#14171D]">
              <span>Solución o respuesta esperada (opcional)</span>
              <textarea
                rows={2}
                value={requestedSolution}
                onChange={(e) => setRequestedSolution(e.target.value)}
                placeholder="Indica cómo te gustaría que resolviéramos esta incidencia…"
                className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[#4B5563]">
              <input
                type="checkbox"
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-black/20 accent-[#14171D]"
              />
              <span>
                Confirmo que los datos facilitados son veraces y acepto que {agency.name} los utilice únicamente para tramitar y responder esta reclamación.
              </span>
            </label>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center rounded-xl px-6 text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              {submitting ? 'Registrando…' : 'Registrar reclamación'}
            </button>
          </form>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-black/10 bg-white p-6 shadow-xs sm:p-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setLookupDone(true);
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => {
                  setLookupCode(e.target.value);
                  setLookupDone(false);
                }}
                placeholder="Ej.: REC-AB12-CD34"
                aria-label="Código de seguimiento de reclamación"
                className="h-11 w-full rounded-xl border border-black/15 bg-white pr-4 pl-10 font-mono text-sm uppercase outline-none focus:border-[#A68329]"
              />
            </div>
            <button
              type="submit"
              className="h-11 rounded-xl bg-[#14171D] px-5 text-xs font-extrabold tracking-wide text-white uppercase hover:bg-black"
            >
              Consultar estado
            </button>
          </form>

          {lookupDone && (
            <div className="mt-5">
              {foundClaim ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-[#14171D]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-extrabold">{foundClaim.code}</span>
                    <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white">
                      {foundClaim.status}
                    </span>
                  </div>
                  <p className="mt-2 font-bold">{foundClaim.category}</p>
                  <p className="mt-1 leading-relaxed text-[#374151]">{foundClaim.description}</p>
                  <p className="mt-2 text-[11px] text-[#6B7280]">
                    Registrada el {new Date(foundClaim.createdAt).toLocaleDateString('es-ES')}
                  </p>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-black/15 bg-[#FAF9F6] px-4 py-3 text-xs text-[#5F6570]">
                  No encontramos ninguna reclamación con el código «{lookupCode}» en este dispositivo. Revisa los caracteres o contacta con {agency.contactEmail}.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Commitment note */}
      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-black/10 bg-[#FAF9F6] p-5 text-xs leading-relaxed text-[#4B5563]">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#A68329]" aria-hidden="true" />
        <p>
          <strong>Compromiso de respuesta:</strong> {agency.name} acusa recibo de cada reclamación y prioriza una contestación clara en el menor plazo posible.
        </p>
      </div>
    </section>
  );
}
