import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Cookie,
  ExternalLink,
  Flame,
  Heart,
  Layers,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Printer,
  Share2,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import {
  type AgencyMicrositeConfig,
  type AgencyProperty,
  formatAgencyPrice,
  normalizeAgencyPhoneForTel,
  normalizeAgencyWhatsappDigits,
  formatScheduleSummary,
} from '../lib/agencyMicrosite';
import { InversimediaLogo } from './InversimediaLogo';

interface AgencyPropertyDetailPageProps {
  agency: AgencyMicrositeConfig;
  property: AgencyProperty;
  similarProperties: AgencyProperty[];
  onClose: () => void;
  onSelectProperty: (property: AgencyProperty) => void;
  onOpenMortgage: () => void;
  onOpenLegalPage?: () => void;
  onInquirySent?: (payload: {
    name: string;
    phone: string;
    email: string;
    subject: string;
    message: string;
    propertyRef: string;
    targetEmail: string;
    mailtoUrl: string;
  }) => void;
}

const ENERGY_SCALE: Array<{ letter: string; color: string; width: string }> = [
  { letter: 'A', color: '#0b7a4b', width: '40%' },
  { letter: 'B', color: '#2ea043', width: '48%' },
  { letter: 'C', color: '#8ac926', width: '56%' },
  { letter: 'D', color: '#facc15', width: '64%' },
  { letter: 'E', color: '#fb923c', width: '74%' },
  { letter: 'F', color: '#f97316', width: '84%' },
  { letter: 'G', color: '#dc2626', width: '94%' },
];

const FAVORITES_STORAGE_KEY = 'rastreapisos_microsite_favorites_v1';

function readSavedFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function PropertyLocationMap({
  lat,
  lng,
  title,
  accentColor,
}: {
  lat: number;
  lng: number;
  title: string;
  accentColor: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }
    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 16,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);
    L.circle([lat, lng], {
      radius: 90,
      color: accentColor,
      fillColor: accentColor,
      fillOpacity: 0.16,
      weight: 2,
    }).addTo(map);
    L.circleMarker([lat, lng], {
      radius: 8,
      color: '#111111',
      fillColor: accentColor,
      fillOpacity: 1,
      weight: 2.5,
    })
      .bindPopup(title)
      .addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, title, accentColor]);

  return (
    <div
      ref={containerRef}
      className="relative z-0 h-72 w-full overflow-hidden rounded-2xl border border-black/10"
    />
  );
}

export function AgencyPropertyDetailPage({
  agency,
  property,
  similarProperties,
  onClose,
  onSelectProperty,
  onOpenMortgage,
  onOpenLegalPage,
  onInquirySent,
}: AgencyPropertyDetailPageProps) {
  const photos = useMemo(() => {
    const raw =
      property.gallery && property.gallery.length > 0
        ? property.gallery
        : [property.imageUrl];
    return Array.from(new Set(raw.filter(Boolean)));
  }, [property]);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readSavedFavorites());
  const [shareCopied, setShareCopied] = useState(false);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<'privacidad' | 'cookies' | 'aviso' | null>(null);

  // Contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState(
    `Hola, estoy interesado en el inmueble ${property.reference} (${property.title}, ${formatAgencyPrice(
      property.price,
      property.operation
    )}). ¿Podemos concertar una visita o recibir más información?`
  );
  const [acceptPrivacyLegal, setAcceptPrivacyLegal] = useState(false);
  const [acceptCookies, setAcceptCookies] = useState(false);
  const [acceptAlerts, setAcceptAlerts] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentInfo, setSentInfo] = useState<{
    targetEmail: string;
    mailtoUrl: string;
    receivedAt: string;
  } | null>(null);

  // Reset form message & lightbox when switching between similar listings
  useEffect(() => {
    setLightboxIdx(null);
    setSentInfo(null);
    setFormError(null);
    setExpandedDesc(false);
    setMessage(
      `Hola, estoy interesado en el inmueble ${property.reference} (${property.title}, ${formatAgencyPrice(
        property.price,
        property.operation
      )}). ¿Podemos concertar una visita o recibir más información?`
    );
  }, [property]);

  // Keyboard navigation for lightbox & Escape close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx !== null) {
        if (e.key === 'Escape') {
          setLightboxIdx(null);
        } else if (e.key === 'ArrowRight') {
          setLightboxIdx((i) => (i === null ? 0 : (i + 1) % photos.length));
        } else if (e.key === 'ArrowLeft') {
          setLightboxIdx((i) =>
            i === null ? 0 : (i - 1 + photos.length) % photos.length
          );
        }
      } else if (legalModalTab) {
        if (e.key === 'Escape') setLegalModalTab(null);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxIdx, legalModalTab, photos.length, onClose]);

  const isFavorite = favoriteIds.includes(property.id);
  const toggleFavorite = () => {
    const next = isFavorite
      ? favoriteIds.filter((id) => id !== property.id)
      : [...favoriteIds, property.id];
    setFavoriteIds(next);
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    }
  };

  const pricePerSqm =
    property.areaSqm > 0 ? Math.round(property.price / property.areaSqm) : null;
  const hasDiscount =
    Boolean(property.previousPrice) &&
    (property.previousPrice as number) > property.price;
  const discountPct = hasDiscount
    ? Math.round(
        (((property.previousPrice as number) - property.price) /
          (property.previousPrice as number)) *
          100
      )
    : 0;

  const estimatedMortgageMonthly = useMemo(() => {
    if (property.operation !== 'Venta') return null;
    const principal = property.price * 0.8;
    const monthlyRate = 0.032 / 12;
    const n = 30 * 12;
    return Math.round(
      (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n))
    );
  }, [property.price, property.operation]);

  const cleanPhone = normalizeAgencyPhoneForTel(agency.phone);
  const cleanWhatsapp = normalizeAgencyWhatsappDigits(agency.whatsapp, agency.phone);
  const targetEmail = agency.contactEmail || 'inversimedia@gmail.com';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${property.address}, ${property.city}`
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim()) {
      setFormError('Indica tu nombre para que el asesor sepa cómo dirigirse a ti.');
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setFormError('Indica un correo electrónico o un teléfono de contacto.');
      return;
    }
    if (!message.trim()) {
      setFormError('Escribe tu consulta o solicitud de visita.');
      return;
    }
    if (!acceptPrivacyLegal) {
      setFormError(
        'Debes aceptar la Política de Privacidad y el Aviso Legal para enviar tu solicitud.'
      );
      return;
    }
    if (!acceptCookies) {
      setFormError(
        'Debes aceptar la Política de Cookies para poder tramitar tu consulta.'
      );
      return;
    }

    const subject = `Solicitud sobre ${property.reference} · ${property.title}`;
    setSending(true);
    try {
      const res = await fetch('/api/agency-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agencySlug: agency.slug,
          agencyName: agency.name,
          targetEmail,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          propertyRef: property.reference,
          subject,
          message: message.trim(),
          legalAccepted: true,
          cookiesAccepted: true,
          alertsOptIn: acceptAlerts,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setFormError(data?.error || 'No pudimos enviar la consulta. Inténtalo de nuevo.');
        return;
      }
      const mailtoUrl =
        data.mailtoUrl ||
        `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(subject)}`;
      setSentInfo({
        targetEmail: data.targetEmail || targetEmail,
        mailtoUrl,
        receivedAt: data.receivedAt || new Date().toISOString(),
      });
      onInquirySent?.({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
        propertyRef: property.reference,
        targetEmail: data.targetEmail || targetEmail,
        mailtoUrl,
      });
    } catch {
      setFormError('Error de conexión al enviar tu solicitud. Prueba de nuevo.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      data-testid="agency-property-detail-page"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#F6F5F1] text-[#171717]"
      role="dialog"
      aria-modal="true"
      aria-label={`Ficha completa: ${property.title}`}
    >
      {/* Top sticky action bar */}
      <div className="sticky top-0 z-30 border-b border-black/10 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              data-testid="property-detail-back-btn"
              onClick={onClose}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-black/15 bg-white px-3.5 text-xs font-extrabold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver</span>
            </button>
            <nav
              aria-label="Ruta del inmueble"
              className="hidden min-w-0 items-center gap-1.5 truncate text-xs text-[#64748b] md:flex"
            >
              <span>{agency.name}</span>
              <span>/</span>
              <span>{property.operation}</span>
              <span>/</span>
              <span>{property.city}</span>
              <span>/</span>
              <span className="font-semibold text-[#111111]">{property.neighborhood}</span>
              <span>/</span>
              <span className="font-mono font-bold text-[#111111]">
                Ref. {property.reference}
              </span>
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleFavorite}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors ${
                isFavorite
                  ? 'border-[#ff4d36] bg-[#fff1f0] text-[#d62f1a]'
                  : 'border-black/15 bg-white text-[#111111] hover:bg-black/5'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {isFavorite ? 'Guardado' : 'Guardar'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/15 bg-white px-3 text-xs font-bold text-[#111111] hover:bg-black/5"
            >
              {shareCopied ? (
                <Check className="h-3.5 w-3.5 text-[#0b7a4b]" aria-hidden="true" />
              ) : (
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {shareCopied ? 'Enlace copiado' : 'Compartir'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden h-9 items-center gap-1.5 rounded-full border border-black/15 bg-white px-3 text-xs font-bold text-[#111111] hover:bg-black/5 sm:inline-flex"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Imprimir</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha completa"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-white hover:opacity-85"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7">
        {/* Idealista / Fotocasa Bento Photo Mosaic */}
        <section aria-label="Galería fotográfica del inmueble" className="relative">
          <div className="grid grid-cols-1 gap-2 overflow-hidden rounded-2xl md:grid-cols-4 md:grid-rows-2 md:h-[440px]">
            {/* Hero large photo */}
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className={`group relative overflow-hidden bg-[#ECEAE3] text-left ${
                photos.length >= 2 ? 'md:col-span-2 md:row-span-2' : 'md:col-span-4 md:row-span-2'
              } aspect-[16/10] md:aspect-auto`}
            >
              <img
                src={photos[0]}
                alt={`${property.title} - foto principal`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="rounded-md bg-[#111111]/85 px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
                  {property.operation}
                </span>
                {property.featured && (
                  <span
                    className="rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-wider uppercase"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    Destacado
                  </span>
                )}
                {hasDiscount && (
                  <span className="rounded-md bg-[#0b7a4b] px-2.5 py-1 text-[11px] font-extrabold text-white">
                    -{discountPct}% Rebajado
                  </span>
                )}
              </div>
            </button>

            {/* Right mosaic thumbnails */}
            {photos.slice(1, 5).map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setLightboxIdx(idx + 1)}
                className="group relative hidden overflow-hidden bg-[#ECEAE3] md:block"
              >
                <img
                  src={src}
                  alt={`${property.title} - foto ${idx + 2}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {idx === 3 && photos.length > 5 && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-extrabold text-white">
                    +{photos.length - 5} fotos
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="property-detail-open-gallery"
            onClick={() => setLightboxIdx(0)}
            className="absolute right-3 bottom-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-xs font-extrabold text-[#111111] shadow-lg transition-transform hover:scale-[1.03]"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Ver {photos.length} {photos.length === 1 ? 'foto' : 'fotos'}
            </span>
          </button>
        </section>

        {/* 2-Column Portal Layout: Specs Left + Sticky Contact Right */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT: Full Idealista / Fotocasa Listing Content */}
          <div className="space-y-6 lg:col-span-8">
            {/* Title & Price Header Card */}
            <section className="rounded-2xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold tracking-wider text-[#8A8F99] uppercase">
                    {property.propertyType} · {property.operation} · Ref.{' '}
                    <span className="text-[#111111]">{property.reference}</span>
                  </p>
                  <h1 className="mt-1.5 font-editorial-serif text-2xl font-bold leading-tight text-[#111111] sm:text-3xl">
                    {property.title}
                  </h1>
                  <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-[#4B5563]">
                    <MapPin
                      className="h-4 w-4 shrink-0"
                      style={{ color: agency.colors.accent }}
                      aria-hidden="true"
                    />
                    <span>
                      {property.address
                        .toLowerCase()
                        .includes(property.neighborhood.toLowerCase())
                        ? property.address
                        : `${property.address}, ${property.neighborhood}`}{' '}
                      · {property.city}
                    </span>
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  {hasDiscount && (
                    <p className="text-sm font-semibold text-[#94a3b8] line-through tabular-nums">
                      {formatAgencyPrice(
                        property.previousPrice as number,
                        property.operation
                      )}
                    </p>
                  )}
                  <p className="font-editorial-serif text-3xl font-extrabold text-[#111111] tabular-nums sm:text-4xl">
                    {formatAgencyPrice(property.price, property.operation)}
                  </p>
                  {pricePerSqm !== null && (
                    <p className="mt-0.5 text-xs font-semibold text-[#64748b] tabular-nums">
                      {pricePerSqm.toLocaleString('es-ES')} €/{property.operation === 'Alquiler' ? 'm² mes' : 'm²'}
                    </p>
                  )}
                </div>
              </div>

              {/* 4 Big Highlight Stat Tiles */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-black/8 pt-5 sm:grid-cols-4">
                <div className="rounded-xl bg-[#F6F5F1] px-3.5 py-3">
                  <Maximize2 className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
                  <p className="mt-1.5 text-lg font-extrabold text-[#111111] tabular-nums">
                    {property.areaSqm} m²
                  </p>
                  <p className="text-[11px] font-medium text-[#64748b]">Construidos</p>
                </div>
                <div className="rounded-xl bg-[#F6F5F1] px-3.5 py-3">
                  <BedDouble className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
                  <p className="mt-1.5 text-lg font-extrabold text-[#111111] tabular-nums">
                    {property.rooms}
                  </p>
                  <p className="text-[11px] font-medium text-[#64748b]">
                    {property.rooms === 1 ? 'Habitación' : 'Habitaciones'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F6F5F1] px-3.5 py-3">
                  <Bath className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
                  <p className="mt-1.5 text-lg font-extrabold text-[#111111] tabular-nums">
                    {property.bathrooms}
                  </p>
                  <p className="text-[11px] font-medium text-[#64748b]">
                    {property.bathrooms === 1 ? 'Baño' : 'Baños'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F6F5F1] px-3.5 py-3">
                  <Building2 className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
                  <p className="mt-1.5 truncate text-base font-extrabold text-[#111111]">
                    {property.floor}
                  </p>
                  <p className="text-[11px] font-medium text-[#64748b]">Planta y finca</p>
                </div>
              </div>
            </section>

            {/* Comentario del anunciante */}
            <section className="rounded-2xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
              <h2 className="font-editorial-serif text-xl font-bold text-[#111111]">
                Comentario del anunciante
              </h2>
              <p
                className={`mt-3 text-sm leading-7 text-[#374151] sm:text-[15px] ${
                  !expandedDesc && property.description.length > 360
                    ? 'line-clamp-5'
                    : ''
                }`}
              >
                {property.description}
              </p>
              {property.description.length > 360 && (
                <button
                  type="button"
                  onClick={() => setExpandedDesc((v) => !v)}
                  className="mt-2 block text-xs font-extrabold underline underline-offset-4"
                  style={{ color: agency.colors.primaryDark }}
                >
                  {expandedDesc ? 'Leer menos' : 'Leer comentario completo'}
                </button>
              )}
              {property.availableFrom && (
                <div className="mt-3">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-[#ecfdf5] px-3 py-1.5 text-xs font-bold text-[#065f46]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{property.availableFrom}</span>
                  </div>
                </div>
              )}
            </section>

            {/* Características básicas & Equipamiento */}
            <section className="rounded-2xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
              <h2 className="font-editorial-serif text-xl font-bold text-[#111111]">
                Características básicas y equipamiento
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 border-b border-black/8 pb-5 text-sm sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                  <span className="text-[#64748b]">Tipo de inmueble</span>
                  <span className="font-bold text-[#111111]">{property.propertyType}</span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                  <span className="text-[#64748b]">Estado</span>
                  <span className="font-bold text-[#111111]">
                    {property.condition || 'Buen estado'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                  <span className="text-[#64748b]">Orientación</span>
                  <span className="font-bold text-[#111111]">
                    {property.orientation || 'Exterior'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                  <span className="text-[#64748b]">Amueblado</span>
                  <span className="font-bold text-[#111111]">
                    {property.isFurnished === undefined
                      ? 'Consultar'
                      : property.isFurnished
                      ? 'Sí, amueblado'
                      : 'Sin amueblar'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                  <span className="text-[#64748b]">Ascensor</span>
                  <span className="font-bold text-[#111111]">
                    {property.hasElevator ? 'Sí' : 'Consultar'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                  <span className="text-[#64748b]">Calefacción / Clima</span>
                  <span className="font-bold text-[#111111] flex items-center gap-1">
                    <Flame className="h-3.5 w-3.5 text-[#f97316]" aria-hidden="true" />
                    {property.heating || 'Bomba de calor'}
                  </span>
                </div>
                {property.yearBuilt && (
                  <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                    <span className="text-[#64748b]">Año de construcción</span>
                    <span className="font-bold text-[#111111] tabular-nums">
                      {property.yearBuilt}
                    </span>
                  </div>
                )}
                {property.deposit && (
                  <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                    <span className="text-[#64748b]">Fianza</span>
                    <span className="font-bold text-[#111111]">{property.deposit}</span>
                  </div>
                )}
                {property.petsAllowed !== undefined && (
                  <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/10 pb-2">
                    <span className="text-[#64748b]">Mascotas</span>
                    <span className="font-bold text-[#111111]">
                      {property.petsAllowed ? 'Admiten' : 'No se admiten'}
                    </span>
                  </div>
                )}
              </div>

              {property.features.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-extrabold tracking-wider text-[#64748b] uppercase">
                    Extras destacados
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {property.features.map((feat) => (
                      <div
                        key={feat}
                        className="flex items-center gap-2 rounded-xl bg-[#F6F5F1] px-3 py-2 text-xs font-semibold text-[#111111]"
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[#0b7a4b]"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Certificado Energético A-G */}
            <section className="rounded-2xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-editorial-serif text-xl font-bold text-[#111111]">
                  <Zap className="h-5 w-5 text-[#f59e0b]" aria-hidden="true" />
                  <span>Certificado energético</span>
                </h2>
                <span className="text-xs font-semibold text-[#64748b]">
                  Calificación: <strong className="text-[#111111]">{property.energyRating || 'En trámite'}</strong>
                  {property.energyConsumption ? ` · ${property.energyConsumption}` : ''}
                </span>
              </div>
              <div className="mt-4 space-y-1.5">
                {ENERGY_SCALE.map((row) => {
                  const isActive = (property.energyRating || '').toUpperCase() === row.letter;
                  return (
                    <div key={row.letter} className="flex items-center gap-3">
                      <div
                        className={`flex h-7 items-center rounded-r-full px-3 text-xs font-extrabold text-white transition-transform ${
                          isActive ? 'ring-2 ring-[#111111] ring-offset-2' : 'opacity-50'
                        }`}
                        style={{ backgroundColor: row.color, width: row.width }}
                      >
                        {row.letter}
                      </div>
                      {isActive && (
                        <span className="text-xs font-extrabold text-[#111111]">
                          ← Este inmueble
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Interactive Map Location */}
            <section className="rounded-2xl border border-black/8 bg-white p-5 shadow-xs sm:p-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-editorial-serif text-xl font-bold text-[#111111]">
                    Ubicación en el mapa
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748b]">
                    {property.address
                      .toLowerCase()
                      .includes(property.neighborhood.toLowerCase())
                      ? property.address
                      : `${property.address}, ${property.neighborhood}`}
                    , {property.city}
                  </p>
                </div>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/15 px-3.5 text-xs font-bold text-[#111111] hover:bg-black/5"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Abrir en Google Maps</span>
                </a>
              </div>
              <PropertyLocationMap
                lat={property.lat}
                lng={property.lng}
                title={property.title}
                accentColor={agency.colors.accent}
              />
            </section>

            {/* Mortgage preview card for Sale listings */}
            {estimatedMortgageMonthly !== null && (
              <section className="rounded-2xl border border-black/8 bg-[#111111] p-5 text-white sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p
                      className="text-xs font-extrabold tracking-wider uppercase"
                      style={{ color: agency.colors.accent }}
                    >
                      Simulación orientativa de hipoteca
                    </p>
                    <p className="mt-1 font-editorial-serif text-2xl font-bold tabular-nums">
                      Desde {estimatedMortgageMonthly.toLocaleString('es-ES')} €/mes
                    </p>
                    <p className="mt-1 text-xs text-white/70">
                      Cálculo orientativo al 80% de financiación, 30 años y 3,2% TIN.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenMortgage();
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-extrabold uppercase"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    <span>Abrir calculadora</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </section>
            )}

            {/* Similar properties */}
            {similarProperties.length > 0 && (
              <section className="space-y-4 pt-2">
                <h2 className="font-editorial-serif text-xl font-bold text-[#111111]">
                  Otros inmuebles que te pueden interesar
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {similarProperties.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProperty(item)}
                      className="group overflow-hidden rounded-2xl border border-black/8 bg-white text-left shadow-xs transition-shadow hover:shadow-md"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECEAE3]">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3.5">
                        <p className="text-[11px] font-bold tracking-wider text-[#8A8F99] uppercase">
                          {item.operation} · {item.neighborhood}
                        </p>
                        <p className="mt-1 line-clamp-1 text-sm font-bold text-[#111111]">
                          {item.title}
                        </p>
                        <p className="mt-1 font-editorial-serif text-lg font-extrabold text-[#111111] tabular-nums">
                          {formatAgencyPrice(item.price, item.operation)}
                        </p>
                        <p className="mt-1 text-[11px] text-[#64748b] tabular-nums">
                          {item.areaSqm} m² · {item.rooms} hab. · {item.bathrooms} baño
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT: Sticky Idealista / Fotocasa Contact Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-[76px]">
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-md sm:p-6">
              {/* Agency branding */}
              <div className="flex items-center justify-between gap-3 border-b border-black/8 pb-4">
                {agency.slug.toLowerCase() === 'inversimedia' ? (
                  <InversimediaLogo variant="badge" className="px-2 py-1 ring-1 ring-black/10" />
                ) : (
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-lg font-editorial-serif text-sm font-bold"
                      style={{
                        backgroundColor: agency.colors.accent,
                        color: agency.colors.accentText,
                      }}
                    >
                      {agency.monogram}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#111111]">{agency.name}</p>
                      <p className="text-[11px] text-[#64748b]">Agencia verificada</p>
                    </div>
                  </div>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ecfdf5] px-2.5 py-1 text-[10px] font-extrabold text-[#065f46]">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>Verificada</span>
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#64748b]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formatScheduleSummary(agency.chatSchedule)}</span>
              </div>

              {/* Contact form */}
              {sentInfo ? (
                <div
                  data-testid="property-contact-success"
                  className="mt-5 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#0b7a4b]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-extrabold text-[#065f46]">
                        ¡Solicitud enviada a {agency.name}!
                      </p>
                      <p className="mt-1 leading-relaxed">
                        Tu mensaje sobre la referencia <strong>{property.reference}</strong> ha
                        quedado registrado para <strong>{sentInfo.targetEmail}</strong> con
                        aceptación de Política de Privacidad, Aviso Legal y Cookies.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 pt-1">
                    <a
                      href={sentInfo.mailtoUrl}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white hover:bg-[#09623d]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Abrir también en mi correo</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSentInfo(null);
                        setAcceptPrivacyLegal(false);
                        setAcceptCookies(false);
                      }}
                      className="h-8 rounded-lg border border-emerald-300 bg-white text-xs font-bold text-[#065f46]"
                    >
                      Enviar otra consulta
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => void handleSubmit(e)}
                  className="mt-4 space-y-3"
                  data-testid="property-detail-contact-form"
                  noValidate
                >
                  <h2 className="font-editorial-serif text-lg font-bold text-[#111111]">
                    Contactar con la agencia
                  </h2>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#475569]">
                      Tu mensaje *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-xl border border-black/15 bg-[#F8FAFC] px-3 py-2 text-xs leading-relaxed text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#475569]">
                      Tu nombre *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nombre y apellidos"
                      className="h-10 w-full rounded-xl border border-black/15 bg-[#F8FAFC] px-3 text-xs text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-[#475569]">
                        Tu correo electrónico *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu@correo.com"
                        className="h-10 w-full rounded-xl border border-black/15 bg-[#F8FAFC] px-3 text-xs text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-[#475569]">
                        Tu teléfono
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="600 000 000"
                        className="h-10 w-full rounded-xl border border-black/15 bg-[#F8FAFC] px-3 text-xs text-[#111111] outline-none focus:border-[#111111] focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Mandatory RGPD / Legal / Cookies checkboxes */}
                  <div className="space-y-2 rounded-xl border border-black/10 bg-[#F8F7F3] p-3 text-[11px] leading-snug text-[#374151]">
                    <label className="flex cursor-pointer items-start gap-2">
                      <input
                        type="checkbox"
                        data-testid="property-check-privacy-legal"
                        checked={acceptPrivacyLegal}
                        onChange={(e) => setAcceptPrivacyLegal(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-black/25 accent-[#111111]"
                      />
                      <span>
                        He leído y acepto la{' '}
                        <button
                          type="button"
                          onClick={() => setLegalModalTab('privacidad')}
                          className="font-bold underline underline-offset-2 hover:text-[#111111]"
                        >
                          Política de Privacidad
                        </button>{' '}
                        y el{' '}
                        <button
                          type="button"
                          onClick={() => setLegalModalTab('aviso')}
                          className="font-bold underline underline-offset-2 hover:text-[#111111]"
                        >
                          Aviso Legal
                        </button>{' '}
                        (obligatorio).
                      </span>
                    </label>

                    <label className="flex cursor-pointer items-start gap-2">
                      <input
                        type="checkbox"
                        data-testid="property-check-cookies"
                        checked={acceptCookies}
                        onChange={(e) => setAcceptCookies(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-black/25 accent-[#111111]"
                      />
                      <span>
                        Acepto la{' '}
                        <button
                          type="button"
                          onClick={() => setLegalModalTab('cookies')}
                          className="inline-flex items-center gap-0.5 font-bold underline underline-offset-2 hover:text-[#111111]"
                        >
                          <Cookie className="h-3 w-3" aria-hidden="true" />
                          <span>Política de Cookies</span>
                        </button>{' '}
                        para la gestión de mi solicitud (obligatorio).
                      </span>
                    </label>

                    <label className="flex cursor-pointer items-start gap-2">
                      <input
                        type="checkbox"
                        checked={acceptAlerts}
                        onChange={(e) => setAcceptAlerts(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-black/25 accent-[#111111]"
                      />
                      <span className="text-[#64748b]">
                        Deseo recibir avisos de inmuebles similares de {agency.name} (opcional).
                      </span>
                    </label>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      data-testid="property-contact-error"
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    data-testid="property-contact-submit"
                    disabled={sending}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>{sending ? 'Enviando...' : 'Contactar / Pedir visita'}</span>
                  </button>

                  <p className="text-center text-[10px] text-[#64748b]">
                    Destino directo: <strong>{targetEmail}</strong> · Ref. {property.reference}
                  </p>
                </form>
              )}

              {/* Direct Call & WhatsApp buttons */}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-black/8 pt-4">
                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white text-xs font-extrabold text-[#111111] hover:bg-black/5"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Llamar</span>
                </a>
                <a
                  href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                    `Hola ${agency.name}, me interesa la referencia ${property.reference} (${property.title}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-xs font-extrabold text-white hover:opacity-90"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
              {onOpenLegalPage && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLegalPage();
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-1 text-[11px] font-semibold text-[#64748b] hover:text-[#111111]"
                >
                  <Compass className="h-3 w-3" aria-hidden="true" />
                  <span>Canal de denuncias y cumplimiento legal</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Fullscreen Photo Lightbox */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/95 p-4 text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Galería ampliada"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="mb-3 flex w-full max-w-5xl items-center justify-between text-xs font-bold">
            <span>
              {property.reference} · Foto {lightboxIdx + 1} de {photos.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Cerrar galería"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div
            className="relative flex max-h-[78vh] w-full max-w-5xl items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={photos[lightboxIdx]}
              alt={`${property.title} - ampliada ${lightboxIdx + 1}`}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] max-w-full rounded-xl object-contain"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Foto anterior"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
                  }
                  className="absolute left-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Siguiente foto"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                  className="absolute right-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Inline Legal / Privacy / Cookies info modal */}
      {legalModalTab && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLegalModalTab(null)}
        >
          <div
            className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 text-[#171717] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-editorial-serif text-xl font-bold">
                Información legal · {agency.name}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModalTab(null)}
                aria-label="Cerrar aviso legal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 flex gap-2 border-b border-black/10 pb-2 text-xs font-bold">
              {(
                [
                  ['privacidad', 'Privacidad'],
                  ['aviso', 'Aviso Legal'],
                  ['cookies', 'Cookies'],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setLegalModalTab(tab)}
                  className={`rounded-lg px-3 py-1.5 ${
                    legalModalTab === tab
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F6F5F1] text-[#374151]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#374151]">
              {legalModalTab === 'privacidad' && (
                <>
                  <p>
                    <strong>Responsable:</strong> {agency.name} ({agency.officeAddress},{' '}
                    {agency.city}). Correo de contacto: {targetEmail}.
                  </p>
                  <p>
                    <strong>Finalidad:</strong> Atender tu solicitud de información o visita
                    sobre el inmueble {property.reference} y gestionar la respuesta comercial.
                  </p>
                  <p>
                    <strong>Legitimación y derechos:</strong> Consentimiento expreso (art. 6.1.a
                    RGPD). Puedes solicitar acceso, rectificación o supresión escribiendo a{' '}
                    {targetEmail}.
                  </p>
                </>
              )}
              {legalModalTab === 'aviso' && (
                <>
                  <p>
                    La información, superficies, precios y disponibilidad mostrados en la ficha
                    tienen carácter meramente informativo y pueden estar sujetos a cambios sin
                    previo aviso.
                  </p>
                  <p>
                    Los gastos de compraventa, impuestos (ITP/IVA), notaría, registro o condiciones
                    de arrendamiento no están incluidos salvo indicación expresa.
                  </p>
                </>
              )}
              {legalModalTab === 'cookies' && (
                <>
                  <p>
                    Este microsite utiliza cookies técnicas necesarias para recordar tus inmuebles
                    guardados, idioma seleccionado y el correcto envío de formularios.
                  </p>
                  <p>
                    No compartimos datos con terceros publicitarios sin tu consentimiento expreso.
                    Puedes configurar o retirar tu consentimiento en cualquier momento desde tu
                    navegador.
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setLegalModalTab(null)}
              className="mt-5 h-10 w-full rounded-xl bg-[#111111] text-xs font-extrabold text-white"
            >
              Entendido y cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
