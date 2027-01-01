import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Euro,
  FileText,
  Filter,
  Handshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  TrendingUp,
} from 'lucide-react';
import {
  type AgencyMicrositeConfig,
  type AgencyPropertyType,
  estimateAgencyValuation,
  formatSpanishPhoneDisplay,
  normalizeAgencyPhoneForTel,
  normalizeAgencyWhatsappDigits,
} from '../lib/agencyMicrosite';
import {
  FAST_SALE_CONCRETE_EXAMPLES,
  FAST_SALE_PLANS,
  type FastSalePlanId,
  buildFastSaleComparisonTable,
  calculateFastSaleSavings,
  formatEur,
} from '../lib/fastSaleCalculator';

interface AgencyMicrositeFastSaleSectionProps {
  agency: AgencyMicrositeConfig;
  onBackToServices?: () => void;
  onSubmitFastSale: (payload: {
    name: string;
    phone: string;
    email: string;
    propertyRef: string;
    subject: string;
    message: string;
  }) => Promise<{ ok: boolean; mailtoUrl?: string; deliveryMode?: string; error?: string }>;
}

const PROPERTY_TYPES: AgencyPropertyType[] = [
  'Piso',
  'Ático',
  'Chalet',
  'Estudio',
  'Local',
];

const ZONES = [
  'Sant Francesc',
  'Gran Vía',
  'Ruzafa',
  'Eixample',
  'El Botanic',
  'Arrancapins',
  'Benimaclet',
  'Aiora',
  'Camí Fondo',
  'Jesús',
  'Patraix',
  'Torrent',
  'Paiporta',
  'Villamarchante',
  'Godelleta',
  'Otra localidad (Cobertura Nacional)',
];

const CALL_SLOTS = [
  'Mañana (09:00 – 13:30)',
  'Tarde (16:00 – 20:00)',
  'Lo antes posible',
];

const WHY_CARDS = [
  {
    title: 'Kit de Lanzamiento',
    description:
      'Empiezas con todo listo: textos persuasivos profesionales, valoración IA de 10 páginas y guía completa para maximizar la visibilidad de tu inmueble.',
    icon: FileText,
    bullets: ['Textos profesionales', 'Valoración de mercado', 'Guía de promoción'],
  },
  {
    title: 'Dos Planes • 0% Comisión',
    description:
      'Tarifa plana sin sorpresas. No pagas comisión sobre la venta. Elige entre Plan Virtual Exclusiva (1.999€ + IVA) o Plan Virtual Sin Exclusiva (2.999€ + IVA).',
    icon: Euro,
    bullets: ['Sin costes ocultos', '0% sobre la venta', 'Sin permanencia'],
  },
  {
    title: 'Filtro Inteligente',
    description:
      'Tecnología anti-inmobiliarias que bloquea llamadas comerciales. Solo recibes contactos de compradores reales verificados con solvencia.',
    icon: Filter,
    bullets: ['Bloqueo de inmobiliarias', 'Compradores verificados', 'Validación de solvencia'],
  },
];

const PROCESS_STEPS = [
  {
    number: 1,
    title: 'Valoramos tu vivienda',
    description:
      'Analizamos el mercado de tu zona y te damos un precio realista basado en lo que se vende de verdad, no en lo que se publica.',
    icon: FileText,
  },
  {
    number: 2,
    title: 'Preparamos y publicamos',
    description:
      'Kit de lanzamiento, landing exclusiva para tu inmueble y publicación con la ficha completa y el precio visible.',
    icon: MapPin,
  },
  {
    number: 3,
    title: 'Filtramos compradores',
    description:
      'Cruzamos tu vivienda con nuestra cartera de inversores y red de agentes, y bloqueamos llamadas de inmobiliarias.',
    icon: Filter,
  },
  {
    number: 4,
    title: 'Coordinamos las visitas',
    description:
      'Los compradores solicitan visita online, validamos su solvencia con iProteca y tú solo tienes que abrir la puerta.',
    icon: Calendar,
  },
  {
    number: 5,
    title: 'Te acompañamos hasta la firma',
    description:
      'Negociación, contratos listos, firma electrónica y asesoría legal hasta la escritura ante notario.',
    icon: Handshake,
  },
];

export function AgencyMicrositeFastSaleSection({
  agency,
  onBackToServices,
  onSubmitFastSale,
}: AgencyMicrositeFastSaleSectionProps) {
  // Interactive savings comparator state
  const [salePrice, setSalePrice] = useState(250000);
  const [selectedPlan, setSelectedPlan] = useState<FastSalePlanId>('exclusiva');
  const [commissionRatePct, setCommissionRatePct] = useState(5);
  const [includeVat, setIncludeVat] = useState(false);

  // Free valuation estimator state
  const [valZone, setValZone] = useState('');
  const [valType, setValType] = useState<AgencyPropertyType>('Piso');
  const [valArea, setValArea] = useState('90');
  const [valRooms, setValRooms] = useState('3');
  const [valCondition, setValCondition] = useState<
    'Obra nueva' | 'Reformado' | 'Buen estado' | 'A reformar'
  >('Buen estado');

  // Call booking / plan request form state
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [callSlot, setCallSlot] = useState(CALL_SLOTS[0]);
  const [leadNotes, setLeadNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{ mailtoUrl?: string } | null>(null);

  const primaryDark = agency.colors.primaryDark;
  const accent = agency.colors.accent;
  const accentText = agency.colors.accentText;
  const textDark = agency.colors.textDark;
  const textMuted = agency.colors.textMuted;
  const surfaceAlt = agency.colors.surfaceAlt;
  const accentDeep = '#A68329';
  const accentSoftBg = 'rgba(212,173,81,0.12)';
  const accentBorder = 'rgba(212,173,81,0.38)';

  const cleanWhatsapp = normalizeAgencyWhatsappDigits(agency.whatsapp, agency.phone);
  const cleanPhone = normalizeAgencyPhoneForTel(agency.phone);
  const displayPhone = formatSpanishPhoneDisplay(agency.phone);

  const comparisonRows = useMemo(() => buildFastSaleComparisonTable(), []);

  const savings = useMemo(
    () =>
      calculateFastSaleSavings({
        salePrice,
        commissionRatePct,
        planId: selectedPlan,
        includeVat,
      }),
    [salePrice, commissionRatePct, selectedPlan, includeVat]
  );

  const valuation = useMemo(
    () =>
      estimateAgencyValuation({
        operation: 'Venta',
        propertyType: valType,
        zone: valZone || agency.city,
        areaSqm: Number(valArea) || 90,
        rooms: Number(valRooms) || 3,
        bathrooms: Number(valRooms) >= 3 ? 2 : 1,
        condition: valCondition,
        hasElevator: true,
        hasTerrace: false,
        hasGarage: false,
      }),
    [valType, valZone, agency.city, valArea, valRooms, valCondition]
  );

  const valuationSavings = useMemo(
    () =>
      calculateFastSaleSavings({
        salePrice: valuation.mid,
        commissionRatePct: 5,
        planId: selectedPlan,
        includeVat: false,
      }),
    [valuation.mid, selectedPlan]
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const choosePlanAndScroll = (planId: FastSalePlanId) => {
    setSelectedPlan(planId);
    scrollToSection('contacto-rapido');
  };

  const handleApplyValuationToComparator = () => {
    setSalePrice(Math.min(1500000, Math.max(50000, Math.round(valuation.mid / 1000) * 1000)));
    scrollToSection('comparador-ahorro');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!leadName.trim()) {
      setError('Indica tu nombre para reservar la llamada.');
      return;
    }
    if (!leadPhone.trim() && !leadEmail.trim()) {
      setError('Indica un teléfono o email para poder contactarte.');
      return;
    }
    setSubmitting(true);
    try {
      const plan = FAST_SALE_PLANS[selectedPlan];
      const msgLines = [
        `Servicio: Vendemos tu Casa Rápido`,
        `Plan seleccionado: ${plan.name} (${formatEur(plan.feeExVat)} + IVA)`,
        `Precio estimado en comparador: ${formatEur(salePrice)}`,
        `Ahorro estimado frente a ${commissionRatePct}%: ${formatEur(savings.savings)}${includeVat ? ' (con IVA)' : ' (sin IVA)'}`,
        `Horario preferido de llamada: ${callSlot}`,
        `Vivienda (si aplica): ${valType} en ${valZone || agency.city} · ${valArea || '—'} m² · ${valRooms || '—'} hab. · ${valCondition}`,
        leadNotes.trim() ? `Comentarios: ${leadNotes.trim()}` : null,
      ].filter(Boolean);

      const res = await onSubmitFastSale({
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim(),
        propertyRef: '',
        subject: `Vendemos tu Casa Rápido · ${plan.name} (${formatEur(salePrice)})`,
        message: msgLines.join('\n'),
      });
      if (res.ok) {
        setSubmittedResult({ mailtoUrl: res.mailtoUrl });
      } else {
        setError(res.error || 'No se pudo enviar la solicitud. Inténtalo de nuevo.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const maxBar = Math.max(savings.agencyFee, savings.fixedFee, 1);
  const agencyBarPct = Math.round((savings.agencyFee / maxBar) * 100);
  const fixedBarPct = Math.max(6, Math.round((savings.fixedFee / maxBar) * 100));

  return (
    <div
      data-testid="microsite-fast-sale-page"
      style={{ backgroundColor: agency.colors.canvas, color: textDark }}
    >
      {/* Internal anchor sub-nav mirroring the landing page sections */}
      <nav
        aria-label="Secciones de Vendemos tu Casa Rápido"
        className="border-b border-[#e5e2da] bg-white/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 overflow-x-auto px-5 py-3 sm:px-8">
          <div className="flex shrink-0 items-center gap-3">
            {onBackToServices && (
              <button
                type="button"
                onClick={onBackToServices}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#5F6570] hover:text-[#14171D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Servicios</span>
              </button>
            )}
            <span className="h-3.5 w-px bg-[#e5e2da]" aria-hidden="true" />
            <span
              className="text-xs font-extrabold tracking-wide uppercase whitespace-nowrap"
              style={{ color: accentDeep }}
            >
              Vendemos tu Casa Rápido
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#5F6570]">
            {[
              { label: 'Inicio', id: 'inicio-rapido' },
              { label: 'Cómo funciona', id: 'como-funciona-rapido' },
              { label: 'Tarifa fija', id: 'tarifa-fija-rapido' },
              { label: 'Comparador', id: 'comparador-ahorro' },
              { label: 'Planes', id: 'planes-rapido' },
              { label: 'Valoración gratis', id: 'valoracion-rapida' },
              { label: 'Contacto', id: 'contacto-rapido' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="rounded-lg px-2.5 py-1.5 whitespace-nowrap transition-all hover:bg-[#D4AD51] hover:text-[#111317]"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section
        id="inicio-rapido"
        className="scroll-mt-44 px-5 pt-12 pb-14 sm:px-8 sm:pt-16 sm:pb-18"
        style={{
          background:
            'radial-gradient(ellipse at top, rgba(212,173,81,0.12) 0%, #FFFFFF 60%)',
        }}
      >
        <div className="mx-auto max-w-4xl text-center">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold"
            style={{
              backgroundColor: accentSoftBg,
              borderColor: accentBorder,
              color: accentDeep,
            }}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cobertura Nacional</span>
          </span>

          <h1
            className="mt-5 font-editorial-serif text-4xl leading-tight font-semibold tracking-tight sm:text-6xl"
            style={{ color: textDark }}
          >
            Vende tu vivienda sin pagar
            <span className="block" style={{ color: accentDeep }}>
              comisión inmobiliaria
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#45413b] sm:text-lg">
            <strong>1.999 € + IVA</strong> con exclusiva o{' '}
            <span className="line-through opacity-55">3.999 €</span>{' '}
            <strong>2.999 € + IVA</strong> sin exclusiva. El importe del plan no depende del precio
            de venta de tu vivienda.
          </p>

          <p
            className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed sm:text-sm"
            style={{ color: textMuted }}
          >
            Gestionamos la venta de principio a fin: valoración, publicación, compradores filtrados,
            visitas coordinadas y acompañamiento legal hasta la firma. 0% de comisión sobre tu
            precio.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('contacto-rapido')}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90"
              style={{ backgroundColor: accent, color: accentText }}
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Reservar Llamada</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('planes-rapido')}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-[#d6d2c8] bg-white px-6 text-xs font-bold text-[#14171D] transition-colors hover:bg-[#F6F5F1]"
            >
              Ver Planes
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('valoracion-rapida')}
              className="inline-flex h-12 items-center justify-center rounded-xl px-6 text-xs font-extrabold tracking-wide uppercase text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: primaryDark }}
            >
              Valoración Gratuita
            </button>
          </div>

          {/* 3 KPI Cards */}
          <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
            <article className="rounded-2xl border border-[#e5e2da] bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: textMuted }}>
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{ backgroundColor: accentSoftBg, color: accentDeep }}
                >
                  <Euro className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>Tarifa fija</span>
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums" style={{ color: textDark }}>
                1.999€ <span className="text-sm font-bold text-[#5F6570]">+IVA</span>
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: textMuted }}>
                Con exclusiva • <span className="line-through">3.999€</span> 2.999€ + IVA sin
                exclusiva • 0% comisión sobre la venta
              </p>
            </article>

            <article className="rounded-2xl border border-[#e5e2da] bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: textMuted }}>
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{ backgroundColor: accentSoftBg, color: accentDeep }}
                >
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>Ahorro Medio</span>
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums" style={{ color: textDark }}>
                10.000€+
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: textMuted }}>
                vs. agencia tradicional (3–5%)
              </p>
            </article>

            <article className="rounded-2xl border border-[#e5e2da] bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: textMuted }}>
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{ backgroundColor: accentSoftBg, color: accentDeep }}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>Objetivo comercial</span>
              </div>
              <p className="mt-3 text-3xl font-extrabold tabular-nums" style={{ color: textDark }}>
                30 días
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: textMuted }}>
                No es un plazo garantizado; depende de cada vivienda
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section id="servicios-rapido" className="scroll-mt-44 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <h2
              className="font-editorial-serif text-3xl font-semibold tracking-tight sm:text-4xl"
              style={{ color: textDark }}
            >
              ¿Por qué elegir{' '}
              <span style={{ color: accentDeep }}>Vendemos tu Casa Rápido?</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: textMuted }}>
              Vendemos tu inmueble en 30 días con nuestra red de inversores y agentes:{' '}
              <strong style={{ color: textDark }}>
                Cartera de inversores + Red de 500+ agentes + Tecnología + Asesoría legal.
              </strong>
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {WHY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.title}
                  className="flex flex-col rounded-2xl border border-[#e5e2da] bg-white p-6 shadow-xs"
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: primaryDark, color: accent }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3
                    className="mt-5 font-editorial-serif text-2xl font-semibold"
                    style={{ color: textDark }}
                  >
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed sm:text-sm" style={{ color: textMuted }}>
                    {card.description}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-[#efece4] pt-4 text-xs font-medium text-[#3f3c37]">
                    {card.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0" style={{ color: accentDeep }} aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5-STEP PROCESS */}
      <section
        id="como-funciona-rapido"
        className="scroll-mt-44 px-5 py-16 sm:px-8"
        style={{ backgroundColor: surfaceAlt }}
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <h2
              className="font-editorial-serif text-3xl font-semibold tracking-tight sm:text-4xl"
              style={{ color: textDark }}
            >
              Cómo vendemos tu vivienda
            </h2>
            <p className="mt-2.5 text-sm sm:text-base" style={{ color: textMuted }}>
              Cinco pasos, sin comisión sobre tu precio y sin sorpresas en la letra pequeña.
            </p>
          </div>

          <div className="mt-10 space-y-3.5">
            {PROCESS_STEPS.map((st) => {
              const Icon = st.icon;
              return (
                <article
                  key={st.number}
                  className="flex items-start gap-4 rounded-2xl border border-[#e5e2da] bg-white p-5 sm:items-center sm:gap-5 sm:p-6"
                >
                  <div className="flex shrink-0 flex-col items-center gap-1.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold tabular-nums"
                      style={{ backgroundColor: accentSoftBg, color: accentDeep }}
                    >
                      {st.number}
                    </span>
                    <Icon className="h-4 w-4" style={{ color: accentDeep }} aria-hidden="true" />
                  </div>
                  <div>
                    <h3
                      className="font-editorial-serif text-xl font-semibold"
                      style={{ color: textDark }}
                    >
                      {st.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed sm:text-sm" style={{ color: textMuted }}>
                      {st.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* FIXED FEE TABLE & 3 CONCRETE EXAMPLES */}
      <section id="tarifa-fija-rapido" className="scroll-mt-44 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold"
              style={{
                backgroundColor: accentSoftBg,
                borderColor: accentBorder,
                color: accentDeep,
              }}
            >
              <Euro className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Precio, sin rodeos</span>
            </span>

            <h2
              className="mt-4 font-editorial-serif text-3xl font-semibold tracking-tight sm:text-5xl"
              style={{ color: textDark }}
            >
              Tarifa fija. Ese es el precio.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed sm:text-base" style={{ color: textMuted }}>
              No te cobramos un 3% ni un 5% de tu venta, como hace el resto del sector. Pagas{' '}
              <strong style={{ color: textDark }}>1.999 € + IVA</strong> con exclusiva o{' '}
              <strong style={{ color: textDark }}>2.999 € + IVA</strong> sin exclusiva, y solo en
              notaría si tu vivienda se vende.
            </p>
          </div>

          {/* Comparison Table */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-[#e5e2da] bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr
                    className="border-b border-[#e5e2da] text-xs font-bold uppercase tracking-wide"
                    style={{ backgroundColor: surfaceAlt, color: textDark }}
                  >
                    <th className="px-5 py-4">Precio de venta</th>
                    <th className="px-5 py-4">Agencia al 3%</th>
                    <th className="px-5 py-4">Agencia al 5%</th>
                    <th className="px-5 py-4" style={{ color: accentDeep }}>
                      Tarifa que pagas
                    </th>
                    <th className="px-5 py-4">Te ahorras (vs 5%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efece4] tabular-nums">
                  {comparisonRows.map((row) => (
                    <tr key={row.salePrice} className="hover:bg-[#faf9f6]">
                      <td className="px-5 py-4 font-extrabold" style={{ color: textDark }}>
                        {formatEur(row.salePrice)}
                      </td>
                      <td className="px-5 py-4 text-[#5F6570]">{formatEur(row.agency3Pct)}</td>
                      <td className="px-5 py-4 text-[#5F6570]">{formatEur(row.agency5Pct)}</td>
                      <td className="px-5 py-4">
                        <span className="font-extrabold" style={{ color: accentDeep }}>
                          {formatEur(row.exclusiveFee)} / {formatEur(row.nonExclusiveFee)}
                        </span>{' '}
                        <span className="text-[11px] font-semibold text-[#5F6570]">+ IVA</span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-extrabold text-[#111317]">
                          {formatEur(row.savingsVs5Exclusive)}
                        </p>
                        <p className="text-[11px] text-[#5F6570]">
                          {formatEur(row.savingsVs5NonExclusive)} sin exclusiva
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p
              className="border-t border-[#efece4] px-5 py-3 text-[11px] leading-relaxed"
              style={{ backgroundColor: '#faf9f6', color: textMuted }}
            >
              Los porcentajes del 3% y del 5% son referencias habituales del sector en España, no la
              tarifa concreta de ninguna agencia en particular. Nuestra tarifa es fija: se paga en
              notaría y solo si la vivienda se vende.
            </p>
          </div>

          {/* 3 Concrete Examples */}
          <div className="mt-14 text-center">
            <h3
              className="font-editorial-serif text-2xl font-semibold sm:text-3xl"
              style={{ color: textDark }}
            >
              Tres ventas, tres ahorros concretos
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm" style={{ color: textMuted }}>
              Mismo trabajo profesional, misma tarifa. Cambia solo el dinero que te queda a ti.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {FAST_SALE_CONCRETE_EXAMPLES.map((ex) => {
              const calc = calculateFastSaleSavings({
                salePrice: ex.price,
                commissionRatePct: ex.commissionRatePct,
                planId: ex.planId,
                includeVat: false,
              });
              return (
                <article
                  key={ex.label}
                  className="rounded-2xl border border-[#e5e2da] bg-white p-6 shadow-xs"
                >
                  <p className="text-xs font-medium" style={{ color: textMuted }}>
                    {ex.label}
                  </p>
                  <p
                    className="mt-1 text-3xl font-extrabold tabular-nums"
                    style={{ color: textDark }}
                  >
                    {formatEur(ex.price)}
                  </p>
                  <div className="mt-4 space-y-2 border-t border-[#efece4] pt-4 text-xs tabular-nums">
                    <div className="flex items-center justify-between">
                      <span style={{ color: textMuted }}>
                        Comisión de agencia ({ex.commissionRatePct}%)
                      </span>
                      <span className="font-bold text-red-600">{formatEur(calc.agencyFee)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span style={{ color: textMuted }}>Tarifa que pagó</span>
                      <span className="font-bold" style={{ color: textDark }}>
                        {formatEur(calc.fixedFee)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#efece4] pt-2 text-sm">
                      <span className="font-bold" style={{ color: textDark }}>
                        Ahorro
                      </span>
                      <span className="font-extrabold" style={{ color: accentDeep }}>
                        {formatEur(calc.savings)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] leading-relaxed" style={{ color: textMuted }}>
                    {ex.note}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="mt-5 text-center text-[11px]" style={{ color: textMuted }}>
            Ejemplos de cálculo sobre precios de venta habituales, comparando una comisión del 5%
            con nuestra tarifa fija. Importes sin IVA.
          </p>

          <div className="mt-7 text-center">
            <button
              type="button"
              onClick={() => scrollToSection('planes-rapido')}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-7 text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90"
              style={{ backgroundColor: primaryDark, color: accent }}
            >
              <span>Ver qué incluye cada plan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* INTERACTIVE SAVINGS COMPARATOR */}
      <section
        id="comparador-ahorro"
        className="scroll-mt-44 px-5 py-16 sm:px-8"
        style={{ backgroundColor: surfaceAlt }}
      >
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold"
              style={{
                backgroundColor: accentSoftBg,
                borderColor: accentBorder,
                color: accentDeep,
              }}
            >
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Comparador de Ahorro</span>
            </span>
            <h2
              className="mt-4 font-editorial-serif text-3xl font-semibold tracking-tight sm:text-5xl"
              style={{ color: textDark }}
            >
              ¿Cuánto te ahorras con{' '}
              <span style={{ color: accentDeep }}>Vendemos tu Casa Rápido?</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base" style={{ color: textMuted }}>
              Introduce el precio de tu propiedad y descubre cuánto dinero pierdes con una agencia
              tradicional
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 rounded-3xl border border-[#e5e2da] bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8">
            {/* Controls */}
            <div className="space-y-6 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="fast-sale-price-input"
                    className="text-xs font-bold uppercase tracking-wide"
                    style={{ color: textDark }}
                  >
                    Precio de venta de tu vivienda
                  </label>
                  <span
                    className="text-2xl font-extrabold tabular-nums"
                    style={{ color: accentDeep }}
                  >
                    {formatEur(salePrice)}
                  </span>
                </div>
                <input
                  id="fast-sale-price-slider"
                  type="range"
                  min={50000}
                  max={1500000}
                  step={5000}
                  value={salePrice}
                  onChange={(e) => setSalePrice(Number(e.target.value))}
                  aria-label="Deslizador de precio de venta"
                  className="mt-3 w-full cursor-pointer accent-[#D4AD51]"
                />
                <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[#5F6570]">
                  <span>50.000 €</span>
                  <span>500.000 €</span>
                  <span>1.500.000 €</span>
                </div>
                <input
                  id="fast-sale-price-input"
                  type="number"
                  min={10000}
                  max={10000000}
                  step={1000}
                  value={salePrice}
                  onChange={(e) => setSalePrice(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-3 h-11 w-full rounded-xl border border-[#d6d2c8] px-3.5 text-sm font-bold tabular-nums outline-none focus:border-[#111317]"
                />
              </div>

              <div>
                <span className="block text-xs font-bold uppercase tracking-wide" style={{ color: textDark }}>
                  Elige tu plan
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {(['exclusiva', 'sin-exclusiva'] as FastSalePlanId[]).map((pid) => {
                    const p = FAST_SALE_PLANS[pid];
                    const active = selectedPlan === pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setSelectedPlan(pid)}
                        className="rounded-xl border p-3 text-left transition-colors"
                        style={{
                          borderColor: active ? accent : '#e5e2da',
                          backgroundColor: active ? primaryDark : '#FFFFFF',
                          color: active ? '#FFFFFF' : textDark,
                        }}
                      >
                        <p className="text-xs font-bold">{p.shortName}</p>
                        <p
                          className="mt-0.5 text-sm font-extrabold tabular-nums"
                          style={{ color: active ? accent : textDark }}
                        >
                          {formatEur(p.feeExVat)} + IVA
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wide" style={{ color: textDark }}>
                    Comisión agencia tradicional
                  </span>
                  <div className="mt-2 flex gap-2">
                    {[3, 4, 5].map((pct) => {
                      const active = commissionRatePct === pct;
                      return (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setCommissionRatePct(pct)}
                          className="h-9 rounded-lg border px-3.5 text-xs font-extrabold tabular-nums transition-colors"
                          style={{
                            borderColor: active ? accent : '#d6d2c8',
                            backgroundColor: active ? accentSoftBg : '#FFFFFF',
                            color: active ? accentDeep : textDark,
                          }}
                        >
                          {pct}%
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="mt-5 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#45413b]">
                  <input
                    type="checkbox"
                    checked={includeVat}
                    onChange={(e) => setIncludeVat(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#D4AD51]"
                  />
                  <span>Incluir IVA (21%)</span>
                </label>
              </div>
            </div>

            {/* Live Results & Visual Bars */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-6">
              <div className="space-y-4 rounded-2xl border border-[#e5e2da] bg-[#faf9f6] p-5">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#5F6570]">
                      Agencia tradicional ({commissionRatePct}%)
                      {includeVat ? ' · con IVA' : ' · sin IVA'}
                    </span>
                    <span className="text-base font-extrabold tabular-nums text-red-600">
                      {formatEur(savings.agencyFee)}
                    </span>
                  </div>
                  <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-[#e5e2da]">
                    <div
                      className="h-full rounded-full bg-red-500 transition-all duration-300"
                      style={{ width: `${agencyBarPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span style={{ color: textDark }}>
                      {FAST_SALE_PLANS[selectedPlan].name}
                      {includeVat ? ' · con IVA' : ' · sin IVA'}
                    </span>
                    <span
                      className="text-base font-extrabold tabular-nums"
                      style={{ color: accentDeep }}
                    >
                      {formatEur(savings.fixedFee)}
                    </span>
                  </div>
                  <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-[#e5e2da]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${fixedBarPct}%`, backgroundColor: accent }}
                    />
                  </div>
                </div>
              </div>

              <div
                data-testid="fast-sale-savings-result"
                className="rounded-2xl p-6 text-white"
                style={{ backgroundColor: primaryDark }}
              >
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: accent }}
                >
                  Tu ahorro estimado
                </p>
                <div className="mt-2 flex flex-wrap items-baseline gap-3">
                  <p
                    className="text-4xl font-extrabold tabular-nums sm:text-5xl"
                    style={{ color: accent }}
                  >
                    {formatEur(savings.savings)}
                  </p>
                  {savings.savingsPctOfAgencyFee > 0 && (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white tabular-nums">
                      -{savings.savingsPctOfAgencyFee}% menos en comisiones
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-white/70">
                  Misma gestión integral hasta notaría, 0% comisión sobre el precio de venta.
                </p>
                <button
                  type="button"
                  onClick={() => scrollToSection('contacto-rapido')}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent, color: accentText }}
                >
                  <span>Quiero ahorrar {formatEur(savings.savings)} al vender</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DOS PLANES */}
      <section id="planes-rapido" className="scroll-mt-44 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold"
              style={{
                backgroundColor: accentSoftBg,
                borderColor: accentBorder,
                color: accentDeep,
              }}
            >
              <Euro className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dos Planes • 0% Comisión</span>
            </span>
            <h2
              className="mt-4 font-editorial-serif text-3xl font-semibold tracking-tight sm:text-4xl"
              style={{ color: textDark }}
            >
              Elige cómo quieres vender tu vivienda
            </h2>
            <p className="mt-2.5 text-sm sm:text-base" style={{ color: textMuted }}>
              Tarifa fija sin costes ocultos, sin permanencia y pago solo en notaría si vendes.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {(['exclusiva', 'sin-exclusiva'] as FastSalePlanId[]).map((pid) => {
              const plan = FAST_SALE_PLANS[pid];
              const isPrimary = pid === 'exclusiva';
              return (
                <article
                  key={pid}
                  className="flex flex-col rounded-3xl border p-7 shadow-sm"
                  style={{
                    backgroundColor: isPrimary ? primaryDark : '#FFFFFF',
                    borderColor: isPrimary ? accent : '#e5e2da',
                    color: isPrimary ? '#FFFFFF' : textDark,
                  }}
                >
                  <span
                    className="inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide"
                    style={{
                      backgroundColor: isPrimary ? 'rgba(212,173,81,0.18)' : accentSoftBg,
                      color: isPrimary ? accent : accentDeep,
                    }}
                  >
                    {plan.badge}
                  </span>

                  <h3 className="mt-4 font-editorial-serif text-2xl font-semibold sm:text-3xl">
                    {plan.name}
                  </h3>
                  <p
                    className="mt-2 text-xs leading-relaxed sm:text-sm"
                    style={{ color: isPrimary ? 'rgba(255,255,255,0.72)' : textMuted }}
                  >
                    {plan.subtitle}
                  </p>

                  <div className="mt-5 flex items-baseline gap-2.5 tabular-nums">
                    {plan.originalFeeExVat && (
                      <span
                        className="text-lg font-bold line-through opacity-50"
                        style={{ color: isPrimary ? '#FFFFFF' : textMuted }}
                      >
                        {formatEur(plan.originalFeeExVat)}
                      </span>
                    )}
                    <span
                      className="text-4xl font-extrabold"
                      style={{ color: isPrimary ? accent : textDark }}
                    >
                      {formatEur(plan.feeExVat)}
                    </span>
                    <span
                      className="text-xs font-bold"
                      style={{ color: isPrimary ? 'rgba(255,255,255,0.7)' : textMuted }}
                    >
                      + IVA
                    </span>
                  </div>
                  <p
                    className="mt-1 text-[11px]"
                    style={{ color: isPrimary ? 'rgba(255,255,255,0.65)' : textMuted }}
                  >
                    {plan.note}
                  </p>

                  <ul
                    className="mt-6 flex-1 space-y-2.5 border-t pt-5 text-xs leading-relaxed sm:text-sm"
                    style={{ borderColor: isPrimary ? 'rgba(255,255,255,0.12)' : '#efece4' }}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: isPrimary ? accent : accentDeep }}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => choosePlanAndScroll(pid)}
                    className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: isPrimary ? accent : primaryDark,
                      color: isPrimary ? accentText : accent,
                    }}
                  >
                    <span>Elegir {plan.name}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* FREE VALUATION + RESERVE CALL */}
      <section
        id="valoracion-rapida"
        className="scroll-mt-44 px-5 py-16 sm:px-8"
        style={{ backgroundColor: surfaceAlt }}
      >
        <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-2">
          {/* Free Valuation Tool */}
          <div className="rounded-3xl border border-[#e5e2da] bg-white p-6 shadow-sm sm:p-8">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.16em]"
              style={{ color: accentDeep }}
            >
              Herramienta gratuita
            </p>
            <h2
              className="mt-1.5 font-editorial-serif text-3xl font-semibold"
              style={{ color: textDark }}
            >
              Valoración Gratuita
            </h2>
            <p className="mt-2 text-xs leading-relaxed sm:text-sm" style={{ color: textMuted }}>
              Obtén una estimación orientativa basada en comparables y calcula automáticamente tu
              ahorro con tarifa fija.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="fast-sale-val-zone"
                  className="block text-xs font-bold"
                  style={{ color: textDark }}
                >
                  Zona o localidad
                </label>
                <select
                  id="fast-sale-val-zone"
                  value={valZone}
                  onChange={(e) => setValZone(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#d6d2c8] bg-white px-3.5 text-sm outline-none focus:border-[#111317]"
                >
                  <option value="">Selecciona zona ({agency.city})</option>
                  {ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fast-sale-val-type"
                    className="block text-xs font-bold"
                    style={{ color: textDark }}
                  >
                    Tipo de inmueble
                  </label>
                  <select
                    id="fast-sale-val-type"
                    value={valType}
                    onChange={(e) => setValType(e.target.value as AgencyPropertyType)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#d6d2c8] bg-white px-3.5 text-sm outline-none focus:border-[#111317]"
                  >
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="fast-sale-val-condition"
                    className="block text-xs font-bold"
                    style={{ color: textDark }}
                  >
                    Estado
                  </label>
                  <select
                    id="fast-sale-val-condition"
                    value={valCondition}
                    onChange={(e) =>
                      setValCondition(
                        e.target.value as
                          | 'Obra nueva'
                          | 'Reformado'
                          | 'Buen estado'
                          | 'A reformar'
                      )
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#d6d2c8] bg-white px-3.5 text-sm outline-none focus:border-[#111317]"
                  >
                    <option value="Obra nueva">Obra nueva</option>
                    <option value="Reformado">Reformado</option>
                    <option value="Buen estado">Buen estado</option>
                    <option value="A reformar">A reformar</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="fast-sale-val-area"
                    className="block text-xs font-bold"
                    style={{ color: textDark }}
                  >
                    Superficie (m²)
                  </label>
                  <input
                    id="fast-sale-val-area"
                    type="number"
                    min={15}
                    max={2000}
                    value={valArea}
                    onChange={(e) => setValArea(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#d6d2c8] px-3.5 text-sm tabular-nums outline-none focus:border-[#111317]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fast-sale-val-rooms"
                    className="block text-xs font-bold"
                    style={{ color: textDark }}
                  >
                    Habitaciones
                  </label>
                  <input
                    id="fast-sale-val-rooms"
                    type="number"
                    min={0}
                    max={15}
                    value={valRooms}
                    onChange={(e) => setValRooms(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#d6d2c8] px-3.5 text-sm tabular-nums outline-none focus:border-[#111317]"
                  />
                </div>
              </div>

              <div
                className="rounded-2xl border p-5"
                style={{ backgroundColor: surfaceAlt, borderColor: accentBorder }}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: accentDeep }}>
                  Estimación orientativa
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: textDark }}>
                  {formatEur(valuation.low)} – {formatEur(valuation.high)}
                </p>
                <p className="mt-1 text-xs" style={{ color: textMuted }}>
                  Valor medio estimado: <strong>{formatEur(valuation.mid)}</strong> · Ahorro aprox.
                  vs 5%:{' '}
                  <strong style={{ color: accentDeep }}>
                    {formatEur(valuationSavings.savings)}
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={handleApplyValuationToComparator}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-[#d6d2c8] bg-white px-4 text-xs font-bold text-[#14171D] hover:bg-black/5"
                >
                  <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pasar al comparador de ahorro</span>
                </button>
              </div>
            </div>
          </div>

          {/* Reserve Call / Contact Form */}
          <div
            id="contacto-rapido"
            className="scroll-mt-44 rounded-3xl p-6 text-white shadow-sm sm:p-8"
            style={{ backgroundColor: primaryDark }}
          >
            <p
              className="text-[11px] font-bold uppercase tracking-[0.16em]"
              style={{ color: accent }}
            >
              Contacto directo · {agency.name}
            </p>
            <h2 className="mt-1.5 font-editorial-serif text-3xl font-semibold">
              Reservar Llamada
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/70 sm:text-sm">
              Te llamamos sin compromiso para revisar tu caso, confirmar el plan ideal y resolver
              todas tus dudas sobre la venta.
            </p>

            {submittedResult ? (
              <div
                data-testid="microsite-fast-sale-confirmation"
                className="mt-6 space-y-4 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 text-center"
              >
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" aria-hidden="true" />
                <h3 className="font-editorial-serif text-2xl font-semibold text-white">
                  Llamada reservada
                </h3>
                <p className="text-sm text-white/80">
                  Hemos recibido tu solicitud para el{' '}
                  <strong>{FAST_SALE_PLANS[selectedPlan].name}</strong> ({formatEur(salePrice)}).
                  El equipo de {agency.name} te contactará en la franja seleccionada.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  {submittedResult.mailtoUrl && (
                    <a
                      href={submittedResult.mailtoUrl}
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 px-4 text-xs font-bold text-white hover:bg-white/10"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Abrir correo</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubmittedResult(null)}
                    className="h-10 rounded-xl px-5 text-xs font-extrabold uppercase tracking-wide"
                    style={{ backgroundColor: accent, color: accentText }}
                  >
                    Enviar otra consulta
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="fast-sale-lead-plan"
                    className="block text-xs font-bold text-white/90"
                  >
                    Plan de interés
                  </label>
                  <select
                    id="fast-sale-lead-plan"
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value as FastSalePlanId)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white outline-none focus:border-[#D4AD51]"
                  >
                    <option value="exclusiva" className="text-[#14171D]">
                      Plan Virtual Exclusiva — 1.999 € + IVA
                    </option>
                    <option value="sin-exclusiva" className="text-[#14171D]">
                      Plan Virtual Sin Exclusiva — 2.999 € + IVA
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fast-sale-lead-name"
                      className="block text-xs font-bold text-white/90"
                    >
                      Nombre *
                    </label>
                    <input
                      id="fast-sale-lead-name"
                      type="text"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Tu nombre"
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#D4AD51]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fast-sale-lead-phone"
                      className="block text-xs font-bold text-white/90"
                    >
                      Teléfono
                    </label>
                    <input
                      id="fast-sale-lead-phone"
                      type="tel"
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      placeholder="600 000 000"
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#D4AD51]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fast-sale-lead-email"
                      className="block text-xs font-bold text-white/90"
                    >
                      Email
                    </label>
                    <input
                      id="fast-sale-lead-email"
                      type="email"
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      placeholder="tu@email.com"
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#D4AD51]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fast-sale-lead-slot"
                      className="block text-xs font-bold text-white/90"
                    >
                      ¿Cuándo te llamamos?
                    </label>
                    <select
                      id="fast-sale-lead-slot"
                      value={callSlot}
                      onChange={(e) => setCallSlot(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white outline-none focus:border-[#D4AD51]"
                    >
                      {CALL_SLOTS.map((s) => (
                        <option key={s} value={s} className="text-[#14171D]">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="fast-sale-lead-notes"
                    className="block text-xs font-bold text-white/90"
                  >
                    Comentarios (opcional)
                  </label>
                  <textarea
                    id="fast-sale-lead-notes"
                    rows={3}
                    value={leadNotes}
                    onChange={(e) => setLeadNotes(e.target.value)}
                    placeholder="Cuéntanos plazo, situación de la vivienda o cualquier duda."
                    className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#D4AD51]"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2.5 text-xs font-semibold text-red-200"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-opacity hover:opacity-90 disabled:opacity-60"
                  style={{ backgroundColor: accent, color: accentText }}
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? 'Enviando...' : 'Confirmar reserva de llamada'}</span>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs">
                  <a
                    href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                      `Hola ${agency.name}, me interesa Vendemos tu Casa Rápido (${FAST_SALE_PLANS[selectedPlan].name} · ${formatEur(salePrice)}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold text-emerald-400 hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>O escríbenos por WhatsApp</span>
                  </a>
                  {cleanPhone && (
                    <>
                      <span className="text-white/25">·</span>
                      <a
                        href={`tel:${cleanPhone}`}
                        className="inline-flex items-center gap-1.5 font-bold text-white/80 hover:text-white"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{displayPhone}</span>
                      </a>
                    </>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
