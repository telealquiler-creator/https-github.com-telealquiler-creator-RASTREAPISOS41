import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HeartHandshake,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import {
  DEFAULT_ALQUILER_CERCA_CRITERIA,
  MUST_HAVE_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  RENTAL_PORTALS,
  SPANISH_PROVINCES,
  buildGoogleQueryForPortal,
  buildGoogleSearchUrl,
  buildIdealistaDirectUrl,
  buildInquiryMessage,
  buildMailtoShareUrl,
  buildWhatsAppShareUrl,
  calculateAffordability,
  calculateMoveInCost,
  type AlquilerCercaCriteria,
} from '../lib/alquilerCerca';
import type { AppView } from '../types';

interface AlquilerCercaViewProps {
  onNavigate: (view: AppView) => void;
}

const EXTRA_COSTS_ROWS = [
  {
    concept: 'Fianza',
    detail:
      'En vivienda habitual la ley fija una mensualidad de fianza legal. Se deposita en el organismo de tu comunidad autónoma y debe devolverse al finalizar el contrato descontando solo daños reales.',
  },
  {
    concept: 'Garantías adicionales',
    detail:
      'Aparte de la fianza legal pueden pedirse garantías extra dentro de los límites de la normativa vigente (máximo dos mensualidades en contratos estándar). Conviene dejar claro por escrito qué es fianza y qué es garantía adicional.',
  },
  {
    concept: 'Honorarios de la inmobiliaria',
    detail:
      'Desde la reforma de la Ley de Vivienda de 2023, en alquiler de vivienda habitual los gastos de gestión inmobiliaria y formalización corresponden al arrendador. Si intentan cobrártelos, pregunta con qué base legal.',
  },
  {
    concept: 'Suministros y alta',
    detail:
      'Luz, agua, gas e internet. Si hay que dar de alta algún suministro puede haber coste inicial. Pregunta siempre si los contratos están activos y a nombre de quién quedarán.',
  },
  {
    concept: 'Comunidad e IBI',
    detail:
      'En vivienda habitual suelen correr a cargo del propietario salvo pacto expreso en el contrato. Revisa esta cláusula antes de firmar.',
  },
  {
    concept: 'Seguro',
    detail:
      'El seguro del contenido es opcional para el inquilino y el del continente corresponde al propietario. Comprueba que no te carguen el seguro del inmueble.',
  },
] as const;

const FAQ_ITEMS = [
  {
    id: 'ac-faq-1',
    question: '¿Por qué no hay anuncios copiados en esta herramienta?',
    answer:
      'Los portales inmobiliarios españoles no ofrecen una API pública gratuita y copiar sus anuncios va contra sus condiciones de uso y suele mostrar pisos antiguos o ya alquilados. En su lugar preparamos enlaces de búsqueda en Google con tus criterios exactos para que consultes siempre el anuncio vivo en cada portal, además de un mensaje editable listo para enviar.',
  },
  {
    id: 'ac-faq-2',
    question: '¿Por qué RastreaPisos regala este servicio de forma gratuita?',
    answer:
      'Porque encontrar un hogar es una necesidad básica. Somos solidarios con todas las personas que llegan desde otros países o atraviesan una situación ajustada y no pueden permitirse el abono de 10 € en RastreaPisos, ya que al cambio de su moneda puede suponer una cantidad muy elevada. Esta herramienta es libre y sin costes.',
  },
  {
    id: 'ac-faq-3',
    question: '¿Qué papeles me pueden pedir para alquilar?',
    answer:
      'Habitualmente piden acreditar ingresos (contrato laboral, últimas nóminas o renta/alta de autónomo) y solvencia. Nunca envíes DNI completo sin marca de agua ni extractos bancarios completos en el primer mensaje de contacto: espera a comprobar la identidad del propietario y la existencia real de la vivienda.',
  },
  {
    id: 'ac-faq-4',
    question: '¿Cuánta fianza pueden pedirme y tengo que pagar honorarios?',
    answer:
      'En vivienda habitual la fianza legal es de 1 mensualidad (con posibles garantías adicionales hasta el límite legal). Desde 2023 los honorarios de gestión inmobiliaria en alquiler de vivienda habitual corresponden al propietario, no al inquilino.',
  },
  {
    id: 'ac-faq-5',
    question: '¿Cómo funciona el botón «Buscar con mis criterios»?',
    answer:
      'A partir de la provincia, municipio o barrio, operación, tipo de vivienda, habitaciones, metros y palabras opcionales que marcas en el formulario, generamos automáticamente una consulta avanzada de Google (site:portal.com ...) y al pulsar abres los resultados vivos en una pestaña nueva. El tope de precio y los filtros finos se ajustan después dentro de cada portal.',
  },
] as const;

export function AlquilerCercaView({ onNavigate }: AlquilerCercaViewProps) {
  const [criteria, setCriteria] = useState<AlquilerCercaCriteria>(
    DEFAULT_ALQUILER_CERCA_CRITERIA
  );
  const [messageDraft, setMessageDraft] = useState<string>(() =>
    buildInquiryMessage(DEFAULT_ALQUILER_CERCA_CRITERIA)
  );
  const [messageEditedManually, setMessageEditedManually] = useState(false);
  const [copiedQuery, setCopiedQuery] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [calcTab, setCalcTab] = useState<'affordability' | 'movein'>('affordability');
  const [openFaqId, setOpenFaqId] = useState<string>('ac-faq-1');
  const [builtHighlight, setBuiltHighlight] = useState(false);

  // Calculator 1: Affordability
  const [netIncome, setNetIncome] = useState('2200');
  const [otherDebts, setOtherDebts] = useState('0');
  const [maxEffortPct, setMaxEffortPct] = useState('35');

  // Calculator 2: Move-in cost
  const [calcRent, setCalcRent] = useState('900');
  const [depositMonths, setDepositMonths] = useState('1');
  const [extraMonths, setExtraMonths] = useState('1');
  const [setupCosts, setSetupCosts] = useState('250');

  const formRef = useRef<HTMLElement | null>(null);
  const resultsRef = useRef<HTMLElement | null>(null);
  const messageRef = useRef<HTMLElement | null>(null);
  const calcRef = useRef<HTMLElement | null>(null);

  // Keep message synchronized automatically unless the user edited it manually
  useEffect(() => {
    if (!messageEditedManually) {
      setMessageDraft(buildInquiryMessage(criteria));
    }
  }, [criteria, messageEditedManually]);

  const sampleGoogleQuery = useMemo(
    () => buildGoogleQueryForPortal(criteria, 'idealista.com'),
    [criteria]
  );

  const idealistaDirectUrl = useMemo(
    () => buildIdealistaDirectUrl(criteria),
    [criteria]
  );

  const affordability = useMemo(
    () =>
      calculateAffordability({
        netIncome: Number(netIncome) || 0,
        otherMonthlyDebts: Number(otherDebts) || 0,
        maxEffortPct: Number(maxEffortPct) || 35,
      }),
    [netIncome, otherDebts, maxEffortPct]
  );

  const moveIn = useMemo(
    () =>
      calculateMoveInCost({
        monthlyRent: Number(calcRent) || 0,
        depositMonths: Number(depositMonths) || 1,
        extraGuaranteeMonths: Number(extraMonths) || 0,
        setupCosts: Number(setupCosts) || 0,
      }),
    [calcRent, depositMonths, extraMonths, setupCosts]
  );

  const toggleArrayItem = (
    field: 'propertyTypes' | 'mustHaves',
    value: string
  ) => {
    setCriteria((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((item) => item !== value)
          : [...prev[field], value],
      };
    });
  };

  const handleBuildSearch = () => {
    if (!messageEditedManually) {
      setMessageDraft(buildInquiryMessage(criteria));
    }
    setBuiltHighlight(true);
    window.setTimeout(() => setBuiltHighlight(false), 1800);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyText = async (text: string, type: 'query' | 'message') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback via temporary textarea
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    if (type === 'query') {
      setCopiedQuery(true);
      window.setTimeout(() => setCopiedQuery(false), 1800);
    } else {
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 1800);
    }
  };

  const locationSummary = useMemo(() => {
    const m = criteria.municipalityOrDistrict.trim();
    const p = criteria.province.trim();
    if (m && p && m.toLowerCase() !== p.toLowerCase()) return `${m} (${p})`;
    return m || p || 'España';
  }, [criteria.municipalityOrDistrict, criteria.province]);

  return (
    <div className="bg-white text-[#06143d]" data-testid="alquiler-cerca-view">
      {/* Solidarity free-service announcement strip */}
      <div className="border-b border-[#bbf7d0] bg-[#ecfdf5]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-3 text-xs sm:flex-row sm:items-center sm:px-6">
          <p className="flex items-center gap-2 font-semibold text-[#065f46]">
            <HeartHandshake className="h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
            <span>
              <strong>¡Servicio 100 % gratuito y solidario!</strong> Lo regalamos porque todo el
              mundo merece un hogar y apoyamos a quienes vienen de otros países para los que un
              abono de 10 € supone un gran esfuerzo al cambio de su moneda.
            </span>
          </p>
          <button
            type="button"
            onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="shrink-0 font-extrabold text-[#0b7a4b] underline hover:text-[#06143d]"
          >
            Empezar gratis
          </button>
        </div>
      </div>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 lg:pt-14">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold text-[#0b7a4b]">
            ¡Gratuito! Alquiler cerca · Herramienta solidaria de RastreaPisos
          </p>
          <h1 className="mt-3 text-[clamp(2.1rem,4.4vw,3.5rem)] leading-[1.08] font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
            Busca{' '}
            <span className="rounded-lg bg-[#fef08a] px-2.5 py-0.5 text-[#06143d]">
              {criteria.operation === 'venta'
                ? 'vivienda en varios portales'
                : 'alquiler en varios portales'}
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#4f6278]">
            Rellena tus filtros una sola vez: generamos las palabras clave exactas para Google en
            ocho portales españoles y te redactamos el mensaje listo para enviar al propietario o
            anunciante.
          </p>
        </div>

        {/* 3 quick cards */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="group flex flex-col items-start rounded-2xl border border-[#dce3ec] bg-white p-6 text-left transition-colors hover:border-[#0b7a4b]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0b7a4b] font-mono text-sm font-extrabold text-white">
              1
            </span>
            <h2 className="mt-4 text-base font-extrabold text-[#06143d]">
              Busca en ocho portales
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">
              Abre búsquedas en Google con tus criterios en Idealista, Fotocasa, pisos.com,
              Habitaclia, yaencontre, Milanuncios, Badi y Spotahome.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#0b7a4b] group-hover:underline">
              <span>Empezar la búsqueda</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => messageRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="group flex flex-col items-start rounded-2xl border border-[#dce3ec] bg-white p-6 text-left transition-colors hover:border-[#0b7a4b]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0b7a4b] font-mono text-sm font-extrabold text-white">
              2
            </span>
            <h2 className="mt-4 text-base font-extrabold text-[#06143d]">
              Te escribimos la petición
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">
              Prepara un mensaje claro y respetuoso con lo que buscas. Revísalo, edítalo y
              envíalo por WhatsApp o correo con un clic.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#0b7a4b] group-hover:underline">
              <span>Ver el mensaje</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => calcRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="group flex flex-col items-start rounded-2xl border border-[#dce3ec] bg-white p-6 text-left transition-colors hover:border-[#0b7a4b]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0b7a4b] font-mono text-sm font-extrabold text-white">
              3
            </span>
            <h2 className="mt-4 text-base font-extrabold text-[#06143d]">
              Calcula tu techo y tu entrada
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">
              Comprueba cuánto alquiler puedes pagar según tus ingresos y el desembolso inicial
              entre fianza, garantías y altas.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#0b7a4b] group-hover:underline">
              <span>Abrir las calculadoras</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Main Search Form + Google Keyword Builder */}
      <section ref={formRef} className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="rounded-3xl border border-[#dce3ec] bg-[#f8fafc] p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] pb-5">
            <div>
              <h2 className="text-lg font-extrabold text-[#06143d]">
                Define tus criterios una sola vez
              </h2>
              <p className="mt-0.5 text-xs text-[#4f6278]">
                Todo se calcula directamente en tu navegador. No guardamos ni compartimos tus datos personales.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#cbd5e1] bg-white p-1">
              <button
                type="button"
                onClick={() => setCriteria((prev) => ({ ...prev, operation: 'alquiler' }))}
                className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  criteria.operation === 'alquiler'
                    ? 'bg-[#0b7a4b] text-white'
                    : 'text-[#4f6278] hover:text-[#06143d]'
                }`}
              >
                Alquiler
              </button>
              <button
                type="button"
                onClick={() => setCriteria((prev) => ({ ...prev, operation: 'venta' }))}
                className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  criteria.operation === 'venta'
                    ? 'bg-[#06143d] text-white'
                    : 'text-[#4f6278] hover:text-[#06143d]'
                }`}
              >
                Compra
              </button>
            </div>
          </div>

          {/* Row 1 */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="ac-province"
                className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
              >
                Provincia
              </label>
              <select
                id="ac-province"
                data-testid="ac-province-select"
                value={criteria.province}
                onChange={(e) =>
                  setCriteria((prev) => ({ ...prev, province: e.target.value }))
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] focus:border-[#0b7a4b] focus:outline-none"
              >
                {SPANISH_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ac-muni"
                className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
              >
                Municipio o barrio
              </label>
              <input
                id="ac-muni"
                data-testid="ac-municipality-input"
                type="text"
                value={criteria.municipalityOrDistrict}
                onChange={(e) =>
                  setCriteria((prev) => ({
                    ...prev,
                    municipalityOrDistrict: e.target.value,
                  }))
                }
                placeholder="Ej: Ruzafa, Benimaclet..."
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] focus:border-[#0b7a4b] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ac-rooms"
                className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
              >
                Habitaciones
              </label>
              <input
                id="ac-rooms"
                data-testid="ac-rooms-input"
                type="number"
                min={0}
                max={10}
                value={criteria.rooms}
                onChange={(e) =>
                  setCriteria((prev) => ({ ...prev, rooms: e.target.value }))
                }
                placeholder="3"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ac-sqm"
                className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
              >
                Metros mínimos
              </label>
              <input
                id="ac-sqm"
                data-testid="ac-sqm-input"
                type="number"
                min={0}
                max={1000}
                value={criteria.minSqm}
                onChange={(e) =>
                  setCriteria((prev) => ({ ...prev, minSqm: e.target.value }))
                }
                placeholder="70"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
              />
            </div>
          </div>

          {/* Property types */}
          <div className="mt-5">
            <p className="text-[11px] font-extrabold tracking-wide text-[#475569] uppercase">
              Tipo de vivienda
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PROPERTY_TYPE_OPTIONS.map((opt) => {
                const active = criteria.propertyTypes.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleArrayItem('propertyTypes', opt)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#0b7a4b] bg-[#0b7a4b] text-white'
                        : 'border-[#cbd5e1] bg-white text-[#334155] hover:border-[#0b7a4b]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Must haves */}
          <div className="mt-5">
            <p className="text-[11px] font-extrabold tracking-wide text-[#475569] uppercase">
              Imprescindibles
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MUST_HAVE_OPTIONS.map((opt) => {
                const active = criteria.mustHaves.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleArrayItem('mustHaves', opt)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#0b7a4b] bg-[#0b7a4b] text-white'
                        : 'border-[#cbd5e1] bg-white text-[#334155] hover:border-[#0b7a4b]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Budget, timeline, name, contact */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ac-price"
                className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
              >
                {criteria.operation === 'venta'
                  ? 'Presupuesto máximo (€)'
                  : 'Renta máxima al mes (€)'}
              </label>
              <input
                id="ac-price"
                type="number"
                min={0}
                value={criteria.maxPrice}
                onChange={(e) =>
                  setCriteria((prev) => ({ ...prev, maxPrice: e.target.value }))
                }
                placeholder="1700"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ac-timeline"
                className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
              >
                Plazos
              </label>
              <input
                id="ac-timeline"
                type="text"
                value={criteria.timeline}
                onChange={(e) =>
                  setCriteria((prev) => ({ ...prev, timeline: e.target.value }))
                }
                placeholder="Necesito entrar en octubre"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] focus:border-[#0b7a4b] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ac-name"
                className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
              >
                Tu nombre
              </label>
              <input
                id="ac-name"
                type="text"
                value={criteria.name}
                onChange={(e) =>
                  setCriteria((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Para firmar el mensaje"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] focus:border-[#0b7a4b] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ac-contact"
                className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
              >
                Tu contacto
              </label>
              <input
                id="ac-contact"
                type="text"
                value={criteria.contact}
                onChange={(e) =>
                  setCriteria((prev) => ({ ...prev, contact: e.target.value }))
                }
                placeholder="Teléfono o correo"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] focus:border-[#0b7a4b] focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="mt-5">
            <label
              htmlFor="ac-notes"
              className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
            >
              Algo más que quieras contar
            </label>
            <input
              id="ac-notes"
              type="text"
              value={criteria.notes}
              onChange={(e) =>
                setCriteria((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Somos dos y trabajamos los dos, sin mascotas..."
              className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d] focus:border-[#0b7a4b] focus:outline-none"
            />
          </div>

          {/* Google keyword enhancements */}
          <div className="mt-5 flex flex-wrap items-center gap-5 rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-xs">
            <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#06143d]">
              <input
                type="checkbox"
                data-testid="ac-only-private-checkbox"
                checked={criteria.onlyPrivateOwners}
                onChange={(e) =>
                  setCriteria((prev) => ({
                    ...prev,
                    onlyPrivateOwners: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-[#cbd5e1] accent-[#0b7a4b]"
              />
              <span>Añadir palabra clave «particular» en Google</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#06143d]">
              <input
                type="checkbox"
                checked={criteria.includeMustHavesInGoogle}
                onChange={(e) =>
                  setCriteria((prev) => ({
                    ...prev,
                    includeMustHavesInGoogle: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-[#cbd5e1] accent-[#0b7a4b]"
              />
              <span>Incluir imprescindibles en Google (hasta 3)</span>
            </label>
          </div>

          {/* Build CTA */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-testid="ac-build-search-btn"
              onClick={handleBuildSearch}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0b7a4b] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#09623d]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Armar mi búsqueda</span>
            </button>
            <p className="text-xs text-[#64748b]">
              La búsqueda y el borrador se preparan en tu navegador. Solo abres o compartes lo que elijas.
            </p>
          </div>
        </div>
      </section>

      {/* Generated Portals & Google Keywords Section */}
      <section ref={resultsRef} className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div
          className={`rounded-3xl border p-5 transition-colors sm:p-8 ${
            builtHighlight
              ? 'border-[#0b7a4b] bg-[#f0fdf4]'
              : 'border-[#dce3ec] bg-white'
          }`}
        >
          <p className="text-[11px] font-extrabold tracking-widest text-[#0b7a4b] uppercase">
            Tu búsqueda en {locationSummary}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#06143d] sm:text-3xl">
            Ábrelos en pestañas y compara
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#4f6278]">
            «Buscar con mis criterios» abre en Google la operación, la zona y, si los indicas, el
            tipo, las habitaciones y los metros como términos de búsqueda. Google no filtra el
            precio exacto: revísalo junto con los extras dentro de cada portal. «Búsqueda directa»
            abre Idealista directamente en tu provincia.
          </p>

          {/* Live Google Keyword preview */}
          <div className="mt-5 flex flex-col gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold tracking-wide text-[#64748b] uppercase">
                Ejemplo de palabras clave generadas en Google
              </p>
              <p
                data-testid="ac-google-query-preview"
                className="mt-0.5 truncate font-mono text-xs font-bold text-[#06143d]"
              >
                {sampleGoogleQuery}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyText(sampleGoogleQuery, 'query')}
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#06143d] hover:border-[#0b7a4b] hover:text-[#0b7a4b]"
            >
              {copiedQuery ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0b7a4b]" aria-hidden="true" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copiar palabras clave</span>
                </>
              )}
            </button>
          </div>

          {/* 8 Portal cards */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RENTAL_PORTALS.map((portal) => {
              const query = buildGoogleQueryForPortal(criteria, portal.domain);
              const googleUrl = buildGoogleSearchUrl(query);

              return (
                <article
                  key={portal.id}
                  data-testid={`ac-portal-card-${portal.id}`}
                  className="flex flex-col justify-between rounded-2xl border border-[#dce3ec] bg-white p-5 transition-colors hover:border-[#0b7a4b]"
                >
                  <div>
                    <h3 className="text-base font-extrabold text-[#06143d]">
                      {portal.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4f6278]">
                      {portal.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {portal.supportsDirectSearch && (
                      <a
                        href={idealistaDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="ac-idealista-direct-link"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-bold text-white transition-colors hover:bg-[#09623d]"
                      >
                        <span>Búsqueda directa</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                    <a
                      href={googleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`ac-portal-google-${portal.id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#06143d] transition-colors hover:border-[#0b7a4b] hover:bg-[#ecfdf5] hover:text-[#0b7a4b]"
                    >
                      <span>Buscar con mis criterios</span>
                    </a>
                    <a
                      href={portal.homeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-2.5 text-xs font-semibold text-[#475569] hover:border-[#06143d] hover:text-[#06143d]"
                    >
                      <span>Portal</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Auto-generated editable inquiry message */}
      <section ref={messageRef} className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div className="rounded-3xl border border-[#dce3ec] bg-white p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#06143d]">
                La petición, ya escrita
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4f6278]">
                Puedes editarla y copiar el texto. Al abrir WhatsApp o Correo se prepara el
                borrador original (incluidos tu nombre, contacto y notas si los has escrito).
                Revisa antes de enviar.
              </p>
            </div>
            {messageEditedManually && (
              <button
                type="button"
                onClick={() => {
                  setMessageEditedManually(false);
                  setMessageDraft(buildInquiryMessage(criteria));
                }}
                className="text-xs font-bold text-[#2541ff] hover:underline"
              >
                Regenerar con mis filtros
              </button>
            )}
          </div>

          <textarea
            aria-label="Mensaje de petición de vivienda"
            data-testid="ac-message-textarea"
            rows={9}
            value={messageDraft}
            onChange={(e) => {
              setMessageEditedManually(true);
              setMessageDraft(e.target.value);
            }}
            className="mt-4 w-full rounded-2xl border border-[#cbd5e1] bg-[#f8fafc] p-4 text-sm leading-relaxed text-[#06143d] focus:border-[#0b7a4b] focus:bg-white focus:outline-none"
          />

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="ac-copy-message-btn"
              onClick={() => void handleCopyText(messageDraft, 'message')}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#09623d]"
            >
              {copiedMessage ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Mensaje copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copiar mensaje</span>
                </>
              )}
            </button>
            <a
              href={buildWhatsAppShareUrl(messageDraft)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#06143d] transition-colors hover:border-[#0b7a4b] hover:text-[#0b7a4b]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a
              href={buildMailtoShareUrl(criteria, messageDraft)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Correo</span>
            </a>
          </div>
        </div>
      </section>

      {/* How it works 3 steps */}
      <section className="border-y border-[#e2e8f0] bg-[#f8fafc] py-14 lg:py-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-[11px] font-extrabold tracking-widest text-[#64748b] uppercase">
              Cómo funciona
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#06143d]">
              Tres pasos y sin complicarte
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                num: '1',
                title: 'Define los criterios una vez',
                desc: 'Zona, tipo, habitaciones, metros y tope de precio. Evitas repetir los mismos filtros ocho veces en cada portal.',
              },
              {
                num: '2',
                title: 'Abre la búsqueda en cada portal',
                desc: 'Usa los enlaces de Google con tus palabras clave para encontrar anuncios vivos y remata precio o extras en cada web.',
              },
              {
                num: '3',
                title: 'Envía la misma petición a todos',
                desc: 'Revisa el borrador y comparte solo los datos que tú decidas enviar, sin adjuntar documentos privados al principio.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-[#e2e8f0] bg-white p-6"
              >
                <span className="font-mono text-base font-extrabold text-[#0b7a4b]">
                  {step.num}
                </span>
                <h3 className="mt-2 text-base font-extrabold text-[#06143d]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4f6278]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calculators */}
      <section ref={calcRef} className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-[#0b7a4b] uppercase">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Calcula antes de visitar</span>
          </p>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#06143d]">
            Dos calculadoras
          </h2>
          <p className="mt-2 text-sm text-[#4f6278]">
            Saber tu techo antes de empezar evita visitas inútiles y sorpresas el día de la firma.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-[#dce3ec] bg-white p-6 sm:p-8">
          <div className="inline-flex rounded-xl border border-[#cbd5e1] bg-[#f8fafc] p-1">
            <button
              type="button"
              data-testid="ac-calc-tab-affordability"
              onClick={() => setCalcTab('affordability')}
              className={`rounded-lg px-4 py-2 text-xs font-extrabold transition-colors ${
                calcTab === 'affordability'
                  ? 'bg-[#06143d] text-white'
                  : 'text-[#4f6278] hover:text-[#06143d]'
              }`}
            >
              Cuánto alquiler puedo pagar
            </button>
            <button
              type="button"
              data-testid="ac-calc-tab-movein"
              onClick={() => setCalcTab('movein')}
              className={`rounded-lg px-4 py-2 text-xs font-extrabold transition-colors ${
                calcTab === 'movein'
                  ? 'bg-[#06143d] text-white'
                  : 'text-[#4f6278] hover:text-[#06143d]'
              }`}
            >
              Desembolso inicial
            </button>
          </div>

          {calcTab === 'affordability' ? (
            <div className="mt-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ac-calc-income"
                    className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
                  >
                    Ingresos netos del hogar (€)
                  </label>
                  <input
                    id="ac-calc-income"
                    type="number"
                    min={0}
                    value={netIncome}
                    onChange={(e) => setNetIncome(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] px-3 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#64748b]">
                    Al mes, entre quienes firman
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="ac-calc-debts"
                    className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
                  >
                    Otras cuotas mensuales (€)
                  </label>
                  <input
                    id="ac-calc-debts"
                    type="number"
                    min={0}
                    value={otherDebts}
                    onChange={(e) => setOtherDebts(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] px-3 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ac-calc-effort"
                    className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
                  >
                    Esfuerzo máximo (%)
                  </label>
                  <input
                    id="ac-calc-effort"
                    type="number"
                    min={10}
                    max={60}
                    value={maxEffortPct}
                    onChange={(e) => setMaxEffortPct(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] px-3 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#64748b]">
                    Lo habitual es no pasar de un tercio (30 %–35 %)
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 rounded-2xl border border-[#bbf7d0] bg-[#ecfdf5] p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold text-[#065f46]">
                    Renta máxima orientativa ({affordability.clampedEffortPct} %)
                  </p>
                  <p
                    data-testid="ac-calc-max-rent"
                    className="mt-1 text-3xl font-extrabold text-[#06143d] tabular-nums"
                  >
                    {affordability.recommendedMaxRent.toLocaleString('es-ES')} € / mes
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#065f46]">
                    Te quedaría disponible tras pagar el alquiler
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0b7a4b] tabular-nums">
                    {affordability.leftoverAfterRent.toLocaleString('es-ES')} € / mes
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="ac-movein-rent"
                    className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
                  >
                    Renta mensual (€)
                  </label>
                  <input
                    id="ac-movein-rent"
                    type="number"
                    min={0}
                    value={calcRent}
                    onChange={(e) => setCalcRent(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] px-3 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ac-movein-deposit"
                    className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
                  >
                    Fianza legal (meses)
                  </label>
                  <input
                    id="ac-movein-deposit"
                    type="number"
                    min={0}
                    max={2}
                    value={depositMonths}
                    onChange={(e) => setDepositMonths(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] px-3 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ac-movein-extra"
                    className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
                  >
                    Garantía extra (meses)
                  </label>
                  <input
                    id="ac-movein-extra"
                    type="number"
                    min={0}
                    max={4}
                    value={extraMonths}
                    onChange={(e) => setExtraMonths(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] px-3 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ac-movein-setup"
                    className="block text-[11px] font-extrabold tracking-wide text-[#475569] uppercase"
                  >
                    Altas / mudanza (€)
                  </label>
                  <input
                    id="ac-movein-setup"
                    type="number"
                    min={0}
                    value={setupCosts}
                    onChange={(e) => setSetupCosts(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cbd5e1] px-3 text-sm font-bold text-[#06143d] tabular-nums focus:border-[#0b7a4b] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] p-5">
                <p className="text-xs font-bold text-[#1d4ed8]">
                  Total estimado para entrar a vivir
                </p>
                <p
                  data-testid="ac-calc-movein-total"
                  className="mt-1 text-3xl font-extrabold text-[#06143d] tabular-nums"
                >
                  {moveIn.totalInitial.toLocaleString('es-ES')} €
                </p>
                <p className="mt-2 text-xs text-[#334155] tabular-nums">
                  1.º mes: {moveIn.firstMonth.toLocaleString('es-ES')} € · Fianza:{' '}
                  {moveIn.legalDeposit.toLocaleString('es-ES')} € · Garantía extra:{' '}
                  {moveIn.extraGuarantee.toLocaleString('es-ES')} € · Altas/mudanza:{' '}
                  {moveIn.setupCosts.toLocaleString('es-ES')} €
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Extra costs guide */}
      <section className="border-t border-[#e2e8f0] bg-[#f8fafc] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-[11px] font-extrabold tracking-widest text-[#64748b] uppercase">
              Dinero
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#06143d]">
              Lo que cuesta alquilar además de la renta
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[#e2e8f0] rounded-2xl border border-[#e2e8f0] bg-white">
            {EXTRA_COSTS_ROWS.map((row) => (
              <div
                key={row.concept}
                className="grid gap-2 px-6 py-4 sm:grid-cols-12 sm:gap-6"
              >
                <h3 className="text-sm font-extrabold text-[#06143d] sm:col-span-4">
                  {row.concept}
                </h3>
                <p className="text-sm leading-relaxed text-[#4f6278] sm:col-span-8">
                  {row.detail}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-[#64748b]">
            Aviso orientativo: la normativa de vivienda puede variar por comunidad autónoma. Comprueba siempre las cifras y condiciones vigentes antes de firmar.
          </p>
        </div>
      </section>

      {/* Two-column paperwork & visit guide */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="text-[11px] font-extrabold tracking-widest text-[#64748b] uppercase">
            Sobre el terreno
          </p>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#06143d]">
            Los papeles y la visita
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-[#dce3ec] border-l-4 border-l-[#0b7a4b] bg-white p-6">
            <h3 className="text-lg font-extrabold text-[#06143d]">
              Documentación: prepara, pero no envíes de más
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#4f6278]">
              {[
                'Pueden pedirte acreditar identidad, ingresos o solvencia. Pregunta qué documentación es necesaria y para qué finalidad.',
                'No adjuntes copias del DNI completo, nóminas sin censurar ni extractos bancarios en el primer mensaje.',
                'Cuando no sea imprescindible una copia íntegra del DNI, oculta los datos que no hagan falta o añade marca de agua.',
                'Desconfía de ofertas que exigen pagos o fianzas por adelantado antes de visitar el piso y verificar al propietario.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-[#dce3ec] border-l-4 border-l-[#2541ff] bg-white p-6">
            <h3 className="text-lg font-extrabold text-[#06143d]">
              Qué mirar en la visita
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#4f6278]">
              {[
                'Haz fotos de todo, incluidos pequeños desperfectos, para evitar discusiones al finalizar el contrato.',
                'Abre grifos y comprueba presión y temperatura del agua; enciende calefacción o aire acondicionado.',
                'Busca humedades en techos, bajo ventanas y esquinas, y revisa el cuadro eléctrico y la potencia contratada.',
                'Asómate por la ventana en silencio para valorar el ruido, comprueba cobertura móvil y pide el certificado energético.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2541ff]" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Transparency & Solidarity dark band */}
      <section className="bg-[#06143d] py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-[11px] font-extrabold tracking-widest text-[#86efac] uppercase">
            Transparencia y solidaridad
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
            Un servicio que regalamos porque un hogar es lo primero
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#cbd5e1] sm:text-base">
            En RastreaPisos mantenemos esta herramienta de búsqueda por palabras clave en Google
            de forma totalmente gratuita. Sabemos que muchas personas llegan desde otros países y
            pagar 10 € puede representar un esfuerzo enorme al cambio de su moneda. Por eso no
            cobramos nada por usarla, no añadimos enlaces de afiliado y no copiamos anuncios
            ajenos: te enviamos siempre al anuncio vivo en cada portal.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('buscar')}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0b7a4b] px-5 text-sm font-bold text-white transition-colors hover:bg-[#09623d]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Ir al buscador de RastreaPisos</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tienda')}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Ver Tienda (opcional)</span>
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="text-[11px] font-extrabold tracking-widest text-[#64748b] uppercase">
            Preguntas
          </p>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#06143d]">
            Lo que más se pregunta
          </h2>
        </div>

        <div className="mt-8 divide-y divide-[#e2e8f0] border-y border-[#e2e8f0]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-extrabold text-[#06143d] hover:text-[#0b7a4b] sm:text-base"
                >
                  <span>{item.question}</span>
                  {isOpen ? (
                    <Minus className="h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4 shrink-0 text-[#64748b]" aria-hidden="true" />
                  )}
                </button>
                {isOpen && (
                  <p className="pb-4 text-sm leading-relaxed text-[#4f6278]">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
