import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  ExternalLink,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  MessageCircle,
  MessageSquare,
  Phone,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import {
  type AgencyContactInquiry,
  type AgencyMicrositeConfig,
  type AgencyOperation,
  type AgencyProperty,
  type AgencyPropertyFilter,
  type AgencyPropertyStatus,
  type AgencyPropertyType,
  buildMicrositePath,
  evaluateChatAvailability,
  filterAgencyProperties,
  formatAgencyPrice,
  formatSpanishLongDate,
  formatSpanishPhoneDisplay,
  normalizeAgencyPhoneForTel,
  normalizeAgencyWhatsappDigits,
} from '../lib/agencyMicrosite';
import {
  AREA_RANGE_FILTER_OPTIONS,
  BATHROOM_FILTER_OPTIONS,
  ELEVATOR_FILTER_OPTIONS,
  FEATURE_FILTER_OPTIONS,
} from '../lib/listingFilters';
import { AgencyMicrositeBuyersSection } from './AgencyMicrositeBuyersSection';
import { AgencyMicrositeServicesSection } from './AgencyMicrositeServicesSection';
import { AgencyMicrositeContactSection } from './AgencyMicrositeContactSection';
import { AgencyMicrositeBlogSection } from './AgencyMicrositeBlogSection';
import { AgencyMicrositeValuationSection } from './AgencyMicrositeValuationSection';
import { AgencyMicrositeMortgageSection } from './AgencyMicrositeMortgageSection';
import { AgencyMicrositeReviewsSection } from './AgencyMicrositeReviewsSection';
import { AgencyMicrositeInheritanceSection } from './AgencyMicrositeInheritanceSection';
import { AgencyMicrositeFastSaleSection } from './AgencyMicrositeFastSaleSection';
import { AgencyMicrositeHelpSection } from './AgencyMicrositeHelpSection';
import { AgencyMicrositeClaimsSection } from './AgencyMicrositeClaimsSection';
import { AgencyMicrositeOpinionsSection } from './AgencyMicrositeOpinionsSection';
import { AgencyMicrositeOwnerIntakeSection } from './AgencyMicrositeOwnerIntakeSection';
import { AgencyMicrositeAgentsSection } from './AgencyMicrositeAgentsSection';
import { AgencyMicrositeAgenciesSection } from './AgencyMicrositeAgenciesSection';
import { InversimediaLogo } from './InversimediaLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { WhatsAppIcon } from './WhatsAppIcon';
import { ExtendedTourModal } from './ExtendedTourModal';
import { AgencyPropertyDetailPage } from './AgencyPropertyDetailPage';
import {
  type ExtendedTourDefinition,
  findAgencyMicrositeTourByPage,
  getVisibleAgencyMicrositeTours,
} from '../lib/extendedTours';

const ROOMS_OPTIONS = [
  '1 habitación',
  '2 habitaciones',
  '3 habitaciones',
  '4 habitaciones',
  '5 o más',
] as const;

const PROPERTY_TYPES: AgencyPropertyType[] = [
  'Piso',
  'Ático',
  'Chalet',
  'Estudio',
  'Habitación',
  'Local',
];

const STATUS_LABELS: Record<AgencyPropertyStatus, string> = {
  disponible: 'Disponible',
  reservado: 'Reservado',
  vendido: 'Vendido',
  alquilado: 'Alquilado',
};

const EMPTY_FILTER: AgencyPropertyFilter = {
  operation: 'Todos',
  propertyType: 'Todos',
  city: 'Todas',
  neighborhood: 'Todos',
  minPrice: null,
  maxPrice: null,
  minArea: null,
  maxArea: null,
  rooms: [],
  bathrooms: [],
  elevator: [],
  areaRanges: [],
  features: [],
  status: 'Todos',
  condition: 'Todos',
  energyGroup: 'Todos',
  onlyFeatured: false,
  onlyWithPhoto: false,
  onlyPriceDrop: false,
  petsAllowed: false,
  sortBy: 'recientes',
  query: '',
};

type BuiltInPageSlug =
  | 'inicio'
  | 'compradores'
  | 'servicios'
  | 'contacto'
  | 'blog'
  | 'valoracion'
  | 'alta-inmueble'
  | 'hipoteca'
  | 'resenas'
  | 'herencias'
  | 'vendemos-tu-casa-rapido'
  | 'opiniones'
  | 'canal-de-reclamaciones'
  | 'ayuda'
  | 'agentes'
  | 'agencias';

interface AgencyMicrositeViewProps {
  agency: AgencyMicrositeConfig;
  /** When true, the RastreaPisos header is rendered directly above the microsite header. */
  hasHostHeader?: boolean;
  initialPageSlug?: string | null;
  canManageMicrosite?: boolean;
  onUpdateAgency: (updated: AgencyMicrositeConfig) => void;
  onNavigatePage: (pageSlug: string | null) => void;
  onBackToRastreaPisos: () => void;
  onOpenPanel?: () => void;
}

function AgencyLeafletMap({
  properties,
  officeLat,
  officeLng,
  accentColor,
  accentText,
  onSelectProperty,
}: {
  properties: AgencyProperty[];
  officeLat: number;
  officeLng: number;
  accentColor: string;
  accentText: string;
  onSelectProperty: (prop: AgencyProperty) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [officeLat || 39.4666, officeLng || -0.3694],
      zoom: 12,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    const timer = window.setTimeout(() => map.invalidateSize(), 150);
    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, [officeLat, officeLng]);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();

    const valid = properties.filter(
      (p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && p.lat !== 0 && p.lng !== 0
    );

    const bounds: L.LatLngExpression[] = [];
    for (const prop of valid) {
      const shortPrice =
        prop.operation === 'Alquiler'
          ? `${Math.round(prop.price)}€`
          : `${Math.round(prop.price / 1000)}k€`;
      const icon = L.divIcon({
        className: 'agency-map-pin',
        html: `<div style="background:${accentColor};color:${accentText};border:2px solid #111317;padding:3px 8px;border-radius:999px;font-weight:800;font-size:11px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.3);font-variant-numeric:tabular-nums;">${shortPrice}</div>`,
        iconSize: [56, 24],
        iconAnchor: [28, 12],
      });
      const marker = L.marker([prop.lat, prop.lng], { icon });
      marker.on('click', () => onSelectProperty(prop));
      marker.bindTooltip(`${prop.title} · ${formatAgencyPrice(prop.price, prop.operation)}`, {
        direction: 'top',
        offset: [0, -10],
      });
      marker.addTo(group);
      bounds.push([prop.lat, prop.lng]);
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds as L.LatLngBoundsExpression, { padding: [36, 36], maxZoom: 14 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    } else {
      map.setView([officeLat || 39.4666, officeLng || -0.3694], 12);
    }
  }, [properties, accentColor, accentText, officeLat, officeLng, onSelectProperty]);

  return (
    <div
      ref={containerRef}
      className="h-[380px] w-full rounded-2xl border border-black/10 bg-[#ECEAE3]"
      aria-label="Mapa de inmuebles en cartera"
    />
  );
}

export function AgencyMicrositeView({
  agency,
  hasHostHeader = false,
  initialPageSlug,
  canManageMicrosite = false,
  onUpdateAgency,
  onNavigatePage,
  onBackToRastreaPisos,
  onOpenPanel,
}: AgencyMicrositeViewProps) {
  const [activePage, setActivePage] = useState<string>(initialPageSlug || 'inicio');
  const [focusedAgentId, setFocusedAgentId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const [activeTour, setActiveTour] = useState<ExtendedTourDefinition | null>(null);
  const micrositePublicTours = useMemo(() => getVisibleAgencyMicrositeTours(), []);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreMenuOpen]);
  const microHeaderRef = useRef<HTMLElement | null>(null);
  const [hostHeaderHeight, setHostHeaderHeight] = useState(hasHostHeader ? 101 : 0);
  const [microHeaderHeight, setMicroHeaderHeight] = useState(95);

  useEffect(() => {
    if (!hasHostHeader) {
      setHostHeaderHeight(0);
      return;
    }
    const hostEl = document.querySelector<HTMLElement>('[data-host-sticky-header="true"]');
    const microEl = microHeaderRef.current;
    const measure = () => {
      if (hostEl) {
        setHostHeaderHeight(Math.round(hostEl.getBoundingClientRect().height));
      }
      if (microEl) {
        setMicroHeaderHeight(Math.round(microEl.getBoundingClientRect().height));
      }
    };
    measure();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (observer) {
      if (hostEl) observer.observe(hostEl);
      if (microEl) observer.observe(microEl);
    }
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [hasHostHeader]);

  // Filter state (mirrors RastreaPisos + extra microsite filters)
  const [filters, setFilters] = useState<AgencyPropertyFilter>(EMPTY_FILTER);
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
  const [mapOperation, setMapOperation] = useState<'Todos' | AgencyOperation>('Todos');
  const [selectedProperty, setSelectedProperty] = useState<AgencyProperty | null>(null);

  // Prefill contact state when coming from buyers/services/properties/blog/mortgage
  const [contactPrefill, setContactPrefill] = useState<{
    subject: string;
    message: string;
    propertyRef: string;
  }>({ subject: 'Consulta desde web', message: '', propertyRef: '' });

  // Home mini contact form
  const [homeName, setHomeName] = useState('');
  const [homePhone, setHomePhone] = useState('');
  const [homeEmail, setHomeEmail] = useState('');
  const [homeMsg, setHomeMsg] = useState('');
  const [homePrivacy, setHomePrivacy] = useState(false);
  const [homeSubmitting, setHomeSubmitting] = useState(false);
  const [homeError, setHomeError] = useState<string | null>(null);
  const [homeSuccess, setHomeSuccess] = useState<{ mailtoUrl?: string; deliveryMode?: string } | null>(null);

  // Live Chat widget (schedule-aware)
  const [chatOpen, setChatOpen] = useState(false);
  const [chatNow, setChatNow] = useState(() => new Date());
  const [chatVisitorName, setChatVisitorName] = useState('');
  const [chatVisitorContact, setChatVisitorContact] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [activeChatSessionId, setActiveChatSessionId] = useState<string | null>(null);
  const [offlineSent, setOfflineSent] = useState(false);

  const propertiesSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setActivePage(initialPageSlug || 'inicio');
  }, [initialPageSlug]);

  useEffect(() => {
    const id = window.setInterval(() => setChatNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const chatStatus = useMemo(
    () => evaluateChatAvailability(agency.chatSchedule, chatNow),
    [agency.chatSchedule, chatNow]
  );

  const activeChatSession = useMemo(
    () =>
      activeChatSessionId
        ? agency.chatSessions.find((s) => s.id === activeChatSessionId) || null
        : null,
    [agency.chatSessions, activeChatSessionId]
  );

  const navigateTo = (pageSlug: string) => {
    const normalized = pageSlug === 'inicio' ? 'inicio' : pageSlug;
    setActivePage(normalized);
    setMobileMenuOpen(false);
    onNavigatePage(normalized === 'inicio' ? null : normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToPropertiesWithOp = (op: 'Todos' | AgencyOperation) => {
    setFilters((prev) => ({ ...prev, operation: op }));
    if (activePage !== 'inicio') {
      setActivePage('inicio');
      onNavigatePage(null);
      window.setTimeout(() => {
        propertiesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else {
      propertiesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileMenuOpen(false);
  };

  // Only published properties are visible on the public microsite (owner intake drafts stay private until published).
  const publicProperties = useMemo(
    () => agency.properties.filter((p) => p.published !== false),
    [agency.properties]
  );

  const cityOptions = useMemo(() => {
    const set = new Set<string>();
    publicProperties.forEach((p) => {
      if (p.city) set.add(p.city);
    });
    return ['Todas', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))];
  }, [publicProperties]);

  const neighborhoodOptions = useMemo(() => {
    const set = new Set<string>();
    publicProperties.forEach((p) => {
      if (filters.city && filters.city !== 'Todas' && p.city !== filters.city) return;
      if (p.neighborhood) set.add(p.neighborhood);
    });
    return ['Todos', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))];
  }, [publicProperties, filters.city]);

  const filteredProperties = useMemo(
    () => filterAgencyProperties(publicProperties, filters),
    [publicProperties, filters]
  );

  const mapProperties = useMemo(
    () => filterAgencyProperties(publicProperties, { operation: mapOperation }),
    [publicProperties, mapOperation]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.operation && filters.operation !== 'Todos') count += 1;
    if (filters.propertyType && filters.propertyType !== 'Todos') count += 1;
    if (filters.city && filters.city !== 'Todas') count += 1;
    if (filters.neighborhood && filters.neighborhood !== 'Todos') count += 1;
    if (filters.minPrice) count += 1;
    if (filters.maxPrice) count += 1;
    if (filters.minArea) count += 1;
    if (filters.maxArea) count += 1;
    count += filters.rooms?.length || 0;
    count += filters.bathrooms?.length || 0;
    count += filters.elevator?.length || 0;
    count += filters.areaRanges?.length || 0;
    count += filters.features?.length || 0;
    if (filters.status && filters.status !== 'Todos') count += 1;
    if (filters.condition && filters.condition !== 'Todos') count += 1;
    if (filters.energyGroup && filters.energyGroup !== 'Todos') count += 1;
    if (filters.onlyFeatured) count += 1;
    if (filters.onlyWithPhoto) count += 1;
    if (filters.onlyPriceDrop) count += 1;
    if (filters.petsAllowed) count += 1;
    if (filters.query?.trim()) count += 1;
    return count;
  }, [filters]);

  const toggleMultiFilter = (
    key: 'rooms' | 'bathrooms' | 'elevator' | 'areaRanges' | 'features',
    value: string
  ) => {
    setFilters((prev) => {
      const current = prev[key] || [];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const submitAgencyInquiry = async (payload: {
    name: string;
    phone: string;
    email: string;
    propertyRef?: string;
    subject: string;
    message: string;
    source?: AgencyContactInquiry['source'];
    prependProperty?: AgencyProperty;
  }): Promise<{ ok: boolean; mailtoUrl?: string; deliveryMode?: string; error?: string }> => {
    let serverDelivered = false;
    let deliveryMode: string = 'inbox_only';
    const mailtoBody = `${payload.message}\n\nNombre: ${payload.name}\nTeléfono: ${payload.phone || '-'}\nEmail: ${payload.email || '-'}${payload.propertyRef ? `\nRef: ${payload.propertyRef}` : ''}`;
    let mailtoUrl = `mailto:${encodeURIComponent(agency.contactEmail)}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(mailtoBody)}`;

    try {
      const res = await fetch('/api/agency-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agencySlug: agency.slug,
          agencyName: agency.name,
          targetEmail: agency.contactEmail,
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          propertyRef: payload.propertyRef || '',
          subject: payload.subject,
          message: payload.message,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        serverDelivered = data.deliveryMode === 'smtp';
        deliveryMode = data.deliveryMode || 'inbox_only';
        if (typeof data.mailtoUrl === 'string' && data.mailtoUrl.startsWith('mailto:')) {
          mailtoUrl = data.mailtoUrl;
        }
      }
    } catch {
      // Keep local inbox + mailto fallback even if API call fails offline
    }

    const newInquiry: AgencyContactInquiry = {
      id: `inq-${Date.now().toString(36)}`,
      agencySlug: agency.slug,
      targetEmail: agency.contactEmail,
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      subject: payload.subject,
      message: payload.message,
      source: payload.source || 'contact_form',
      propertyRef: payload.propertyRef || undefined,
      createdAt: new Date().toISOString(),
      read: false,
      serverDelivered,
    };

    onUpdateAgency({
      ...agency,
      properties: payload.prependProperty
        ? [payload.prependProperty, ...agency.properties]
        : agency.properties,
      inquiries: [newInquiry, ...agency.inquiries],
    });

    return { ok: true, mailtoUrl, deliveryMode };
  };

  const handleHomeContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHomeError(null);
    if (!homeName.trim() || (!homePhone.trim() && !homeEmail.trim())) {
      setHomeError('Indica tu nombre y un teléfono o correo electrónico.');
      return;
    }
    if (!homePrivacy) {
      setHomeError('Debes aceptar la política de privacidad.');
      return;
    }
    setHomeSubmitting(true);
    try {
      const res = await submitAgencyInquiry({
        name: homeName.trim(),
        phone: homePhone.trim(),
        email: homeEmail.trim(),
        subject: `Consulta desde inicio · ${agency.name}`,
        message: homeMsg.trim() || 'Solicito información.',
        source: 'contact_form',
      });
      if (res.ok) {
        setHomeSuccess({ mailtoUrl: res.mailtoUrl, deliveryMode: res.deliveryMode });
        setHomeName('');
        setHomePhone('');
        setHomeEmail('');
        setHomeMsg('');
        setHomePrivacy(false);
      }
    } finally {
      setHomeSubmitting(false);
    }
  };

  const handleChatSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    if (!chatStatus.isOnline) {
      await submitAgencyInquiry({
        name: chatVisitorName.trim() || 'Visitante web (chat)',
        phone: chatVisitorContact.trim(),
        email: chatVisitorContact.includes('@') ? chatVisitorContact.trim() : '',
        subject: `Chat fuera de horario · ${agency.name}`,
        message: text,
        source: 'chat_offline',
      });
      setChatInput('');
      setOfflineSent(true);
      return;
    }

    const nowIso = new Date().toISOString();
    const msgObj = {
      id: `msg-${Date.now().toString(36)}`,
      sender: 'visitor' as const,
      text,
      createdAt: nowIso,
    };

    if (activeChatSession) {
      const updatedSessions = agency.chatSessions.map((s) =>
        s.id === activeChatSession.id
          ? { ...s, updatedAt: nowIso, messages: [...s.messages, msgObj] }
          : s
      );
      onUpdateAgency({ ...agency, chatSessions: updatedSessions });
    } else {
      const newSessionId = `chat-${Date.now().toString(36)}`;
      const newSession = {
        id: newSessionId,
        visitorName: chatVisitorName.trim() || 'Visitante web',
        visitorContact: chatVisitorContact.trim() || 'En directo',
        status: 'open' as const,
        wasOnline: true,
        createdAt: nowIso,
        updatedAt: nowIso,
        messages: [
          {
            id: `sys-${Date.now().toString(36)}`,
            sender: 'agency' as const,
            text: agency.chatSchedule.greetingMessage,
            createdAt: nowIso,
          },
          msgObj,
        ],
      };
      setActiveChatSessionId(newSessionId);
      onUpdateAgency({ ...agency, chatSessions: [newSession, ...agency.chatSessions] });
    }
    setChatInput('');
  };

  const openContactWithPrefill = (message: string, subject: string, propertyRef = '') => {
    setContactPrefill({ subject, message, propertyRef });
    navigateTo('contacto');
  };

  const customPage = agency.customPages.find(
    (p) => p.published && p.slug.toLowerCase() === activePage.toLowerCase()
  );

  const builtInPages: BuiltInPageSlug[] = [
    'inicio',
    'compradores',
    'servicios',
    'contacto',
    'blog',
    'valoracion',
    'alta-inmueble',
    'hipoteca',
    'resenas',
    'herencias',
    'vendemos-tu-casa-rapido',
    'opiniones',
    'canal-de-reclamaciones',
    'ayuda',
    'agentes',
    'agencias',
  ];
  const resolvedPage = builtInPages.includes(activePage as BuiltInPageSlug)
    ? activePage
    : customPage
    ? customPage.slug
    : 'inicio';

  const publishedBlogPreview = useMemo(
    () =>
      agency.blogPosts
        .filter((p) => p.published)
        .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
        .slice(0, 3),
    [agency.blogPosts]
  );

  const saleProps = useMemo(
    () => publicProperties.filter((p) => p.operation === 'Venta'),
    [publicProperties]
  );
  const rentProps = useMemo(
    () => publicProperties.filter((p) => p.operation === 'Alquiler'),
    [publicProperties]
  );

  const cleanPhone = normalizeAgencyPhoneForTel(agency.phone);
  const cleanWhatsapp = normalizeAgencyWhatsappDigits(agency.whatsapp, agency.phone);
  const displayPhone = formatSpanishPhoneDisplay(agency.phone);
  const displayWhatsapp = formatSpanishPhoneDisplay(cleanWhatsapp);

  const navItems: Array<{ label: string; onClick: () => void; active: boolean }> = [
    {
      label: 'Inmuebles',
      onClick: () => jumpToPropertiesWithOp('Todos'),
      active: resolvedPage === 'inicio' && filters.operation === 'Todos',
    },
    {
      label: 'Compradores e inquilinos',
      onClick: () => navigateTo('compradores'),
      active: resolvedPage === 'compradores',
    },
    {
      label: 'Venta',
      onClick: () => jumpToPropertiesWithOp('Venta'),
      active: resolvedPage === 'inicio' && filters.operation === 'Venta',
    },
    {
      label: 'Alquiler',
      onClick: () => jumpToPropertiesWithOp('Alquiler'),
      active: resolvedPage === 'inicio' && filters.operation === 'Alquiler',
    },
    {
      label: 'Servicios',
      onClick: () => navigateTo('servicios'),
      active: resolvedPage === 'servicios',
    },
    {
      label: 'Contacto',
      onClick: () => navigateTo('contacto'),
      active: resolvedPage === 'contacto',
    },
    {
      label: 'Blog',
      onClick: () => navigateTo('blog'),
      active: resolvedPage === 'blog',
    },
  ];

  const moreMenuItems: Array<{ label: string; onClick: () => void; active: boolean }> = [
    ...agency.customPages
      .filter((p) => p.published)
      .map((p) => ({
        label: p.navLabel,
        onClick: () => {
          setMoreMenuOpen(false);
          navigateTo(p.slug);
        },
        active: resolvedPage === p.slug,
      })),
    ...(agency.showAgentsSection !== false
      ? [
          {
            label: 'Agentes',
            onClick: () => {
              setMoreMenuOpen(false);
              setFocusedAgentId(null);
              navigateTo('agentes');
            },
            active: resolvedPage === 'agentes',
          },
        ]
      : []),
    ...(agency.showPartnerAgenciesSection !== false
      ? [
          {
            label: 'Agencias',
            onClick: () => {
              setMoreMenuOpen(false);
              navigateTo('agencias');
            },
            active: resolvedPage === 'agencias',
          },
        ]
      : []),
    {
      label: 'Alta de inmueble (Propietarios)',
      onClick: () => {
        setMoreMenuOpen(false);
        navigateTo('alta-inmueble');
      },
      active: resolvedPage === 'alta-inmueble',
    },
    {
      label: 'Calculadora hipoteca',
      onClick: () => {
        setMoreMenuOpen(false);
        navigateTo('hipoteca');
      },
      active: resolvedPage === 'hipoteca',
    },
    {
      label: 'Vendemos tu Casa Rápido',
      onClick: () => {
        setMoreMenuOpen(false);
        navigateTo('vendemos-tu-casa-rapido');
      },
      active: resolvedPage === 'vendemos-tu-casa-rapido',
    },
    {
      label: 'Herencias',
      onClick: () => {
        setMoreMenuOpen(false);
        navigateTo('herencias');
      },
      active: resolvedPage === 'herencias',
    },
    {
      label: 'Reseñas',
      onClick: () => {
        setMoreMenuOpen(false);
        navigateTo('resenas');
      },
      active: resolvedPage === 'resenas',
    },
    {
      label: 'Opiniones',
      onClick: () => {
        setMoreMenuOpen(false);
        navigateTo('opiniones');
      },
      active: resolvedPage === 'opiniones',
    },
    {
      label: 'Canal de reclamaciones',
      onClick: () => {
        setMoreMenuOpen(false);
        navigateTo('canal-de-reclamaciones');
      },
      active: resolvedPage === 'canal-de-reclamaciones',
    },
    {
      label: 'Ayuda (Ver Recorridos)',
      onClick: () => {
        setMoreMenuOpen(false);
        navigateTo('ayuda');
      },
      active: resolvedPage === 'ayuda',
    },
  ];
  const isMoreActive = moreMenuItems.some((item) => item.active);
  const currentSectionTour = findAgencyMicrositeTourByPage(resolvedPage);

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    agency.officeAddress || agency.city
  )}`;

  return (
    <div
      data-testid="agency-microsite-view"
      className="min-h-screen font-sans antialiased"
      style={{
        backgroundColor: agency.colors.canvas,
        color: agency.colors.textDark,
      }}
    >
      {/* Top sticky obsidian navigation bar */}
      <header
        ref={microHeaderRef}
        className={`sticky border-b border-white/10 ${
          hasHostHeader ? 'z-20' : 'top-0 z-40'
        }`}
        style={{
          backgroundColor: agency.colors.primaryDark,
          top: hasHostHeader ? hostHeaderHeight : undefined,
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-4 xl:gap-3 xl:px-6">
          {/* Brand */}
          <button
            type="button"
            data-tour="ms-logo"
            onClick={() => navigateTo('inicio')}
            className="flex shrink-0 items-center gap-2 text-left"
          >
            {agency.slug.toLowerCase() === 'inversimedia' ? (
              <InversimediaLogo variant="badge" className="px-2 py-1" />
            ) : (
              <>
                <span
                  className="flex h-8 w-8 items-center justify-center rounded font-editorial-serif text-sm font-bold"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  {agency.monogram}
                </span>
                <span className="font-editorial-serif text-base font-semibold tracking-wider text-white uppercase sm:text-lg">
                  {agency.name}
                </span>
              </>
            )}
          </button>

          {/* Desktop Nav (single-line) */}
          <nav
            aria-label="Navegación de la agencia"
            data-tour="ms-nav"
            className="hidden shrink-0 items-center gap-0.5 lg:flex xl:gap-1"
          >
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="rounded-lg px-1.5 py-1.5 whitespace-nowrap text-[10px] font-bold tracking-wide uppercase transition-all hover:!bg-[#D4AD51] hover:!text-[#111317] xl:px-2 xl:text-[10.5px]"
                style={{
                  color: item.active ? agency.colors.accent : 'rgba(255,255,255,0.82)',
                  backgroundColor: item.active ? 'rgba(212,173,81,0.14)' : 'transparent',
                }}
              >
                {item.label}
              </button>
            ))}

            {/* "Más" dropdown grouping Nosotros, Hipoteca, Herencias, Reseñas, Opiniones, Reclamaciones */}
            <div ref={moreMenuRef} className="relative">
              <button
                type="button"
                data-testid="microsite-more-toggle"
                data-tour="ms-more-btn"
                aria-expanded={moreMenuOpen}
                aria-haspopup="menu"
                onClick={() => setMoreMenuOpen((v) => !v)}
                className="inline-flex items-center gap-0.5 rounded-lg px-1.5 py-1.5 whitespace-nowrap text-[10px] font-bold tracking-wide uppercase transition-all hover:!bg-[#D4AD51] hover:!text-[#111317] xl:px-2 xl:text-[10.5px]"
                style={{
                  color:
                    isMoreActive || moreMenuOpen
                      ? agency.colors.accent
                      : 'rgba(255,255,255,0.82)',
                  backgroundColor:
                    isMoreActive || moreMenuOpen ? 'rgba(212,173,81,0.14)' : 'transparent',
                }}
              >
                <span>Más</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    moreMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {moreMenuOpen && (
                <div
                  role="menu"
                  data-testid="microsite-more-menu"
                  className="absolute right-0 top-full z-50 mt-2.5 w-60 overflow-hidden rounded-xl border border-white/15 p-1.5 shadow-2xl"
                  style={{ backgroundColor: agency.colors.primaryDark }}
                >
                  {moreMenuItems.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      onClick={item.onClick}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold tracking-wide transition-all hover:!bg-[#D4AD51] hover:!text-[#111317]"
                      style={{
                        color: item.active
                          ? agency.colors.accent
                          : 'rgba(255,255,255,0.9)',
                        backgroundColor: item.active ? 'rgba(212,173,81,0.14)' : 'transparent',
                      }}
                    >
                      <span>{item.label}</span>
                      {item.active && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: agency.colors.accent }}
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              data-testid="microsite-tour-trigger"
              data-tour="ms-tour-btn"
              onClick={() => setActiveTour(currentSectionTour)}
              title={`Ver recorrido de ${currentSectionTour.shortLabel}`}
              aria-label={`Ver recorrido de ${currentSectionTour.shortLabel}`}
              className="hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-white/20 xl:inline-flex"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline">Recorrido</span>
            </button>
            <div data-tour="ms-language" className="shrink-0">
              <LanguageSwitcher
                panelTopPx={
                  hasHostHeader
                    ? hostHeaderHeight + microHeaderHeight + 6
                    : microHeaderHeight + 6
                }
              />
            </div>
            <button
              type="button"
              data-tour="ms-valuation-cta"
              onClick={() => navigateTo('valoracion')}
              className="hidden h-9 items-center whitespace-nowrap rounded-full px-3 text-[10.5px] font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90 sm:inline-flex xl:px-3.5 xl:text-[11px]"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              Valora tu vivienda · Gratis
            </button>
            <a
              href={`https://wa.me/${cleanWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="microsite-header-whatsapp"
              data-tour="ms-whatsapp-btn"
              title={`WhatsApp ${displayWhatsapp}`}
              aria-label={`Enviar mensaje de WhatsApp a ${displayWhatsapp}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#25D366] bg-black/25 text-white transition-colors hover:bg-[#25D366] hover:text-white"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>
            <a
              href={`tel:${cleanPhone}`}
              data-testid="microsite-header-phone"
              data-tour="ms-phone-btn"
              title={`Llamar a ${displayPhone}`}
              aria-label={`Llamar al ${displayPhone}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-90"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir menú"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Management strip ONLY for authorized Inmobiliaria / Admin users (never shown to public visitors) */}
        {canManageMicrosite && onOpenPanel && (
          <div className="border-t border-white/10 bg-black/40">
            <div className="mx-auto flex max-w-7xl items-center justify-end gap-3 px-4 py-1 text-[11px] sm:px-6">
              <span className="hidden text-white/55 sm:inline">
                Modo gestión de agencia
              </span>
              <button
                type="button"
                data-testid="microsite-edit-panel-btn"
                onClick={onOpenPanel}
                className="whitespace-nowrap rounded px-2.5 py-0.5 font-bold hover:opacity-90"
                style={{
                  backgroundColor: 'rgba(212,173,81,0.2)',
                  color: agency.colors.accent,
                }}
              >
                Editar microsite
              </button>
            </div>
          </div>
        )}

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 px-4 py-4 lg:hidden" style={{ backgroundColor: agency.colors.primaryDark }}>
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="rounded-lg px-3 py-2 text-left text-xs font-bold tracking-wider uppercase text-white/85 hover:bg-white/10"
                  style={item.active ? { color: agency.colors.accent } : undefined}
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-1 border-t border-white/10 pt-2">
                <p className="px-3 pb-1 text-[10px] font-bold tracking-wider text-white/45 uppercase">
                  Más
                </p>
                {moreMenuItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-bold text-white/80 hover:bg-white/10"
                    style={item.active ? { color: agency.colors.accent } : undefined}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveTour(currentSectionTour);
                }}
                className="mt-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/10 text-xs font-bold text-white"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Ver recorrido · {currentSectionTour.shortLabel}</span>
              </button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <a
                  href={`https://wa.me/${cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border-2 border-[#25D366] bg-black/25 px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#25D366]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate">WhatsApp</span>
                </a>
                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-extrabold"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{displayPhone}</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('valoracion')}
                className="mt-2 h-10 rounded-full text-xs font-extrabold uppercase"
                style={{
                  backgroundColor: agency.colors.accent,
                  color: agency.colors.accentText,
                }}
              >
                Valora tu vivienda · Gratis
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Router */}
      <main>
        {resolvedPage === 'compradores' && (
          <AgencyMicrositeBuyersSection
            agency={agency}
            onContactWithDemand={(msg, subj) => openContactWithPrefill(msg, subj)}
            onGoToValuation={() => navigateTo('valoracion')}
          />
        )}

        {resolvedPage === 'servicios' && (
          <AgencyMicrositeServicesSection
            agency={agency}
            onRequestCall={(msg, subj) => openContactWithPrefill(msg, subj)}
            onOpenFastSale={() => navigateTo('vendemos-tu-casa-rapido')}
          />
        )}

        {resolvedPage === 'contacto' && (
          <AgencyMicrositeContactSection
            agency={agency}
            initialSubject={contactPrefill.subject}
            initialMessage={contactPrefill.message}
            initialRef={contactPrefill.propertyRef}
            onSubmitInquiry={(p) =>
              submitAgencyInquiry({ ...p, source: 'contact_form' })
            }
          />
        )}

        {resolvedPage === 'blog' && (
          <AgencyMicrositeBlogSection
            agency={agency}
            onContactAboutPost={(msg, subj) => openContactWithPrefill(msg, subj)}
          />
        )}

        {resolvedPage === 'valoracion' && (
          <AgencyMicrositeValuationSection
            agency={agency}
            onSubmitValuation={(p) =>
              submitAgencyInquiry({ ...p, source: 'valuation' })
            }
          />
        )}

        {resolvedPage === 'hipoteca' && (
          <AgencyMicrositeMortgageSection
            agency={agency}
            onContactWithMortgage={(msg, subj) => openContactWithPrefill(msg, subj)}
          />
        )}

        {resolvedPage === 'resenas' && (
          <AgencyMicrositeReviewsSection
            agency={agency}
            onSubmitFeedback={async ({ rating, authorName, comment }) => {
              const newReview = {
                id: `rev-${Date.now().toString(36)}`,
                rating,
                authorName,
                comment,
                createdAt: new Date().toISOString(),
              };
              const nextReviews = [newReview, ...(agency.reviews || [])];
              if (rating <= 3 && comment) {
                await submitAgencyInquiry({
                  name: authorName,
                  phone: '',
                  email: '',
                  subject: `Feedback reseña (${rating}/5) · ${agency.name}`,
                  message: comment,
                  source: 'review_feedback',
                });
              }
              onUpdateAgency({ ...agency, reviews: nextReviews });
            }}
          />
        )}

        {resolvedPage === 'herencias' && (
          <AgencyMicrositeInheritanceSection
            agency={agency}
            onSubmitInheritance={(p) =>
              submitAgencyInquiry({ ...p, source: 'inheritance' })
            }
          />
        )}

        {resolvedPage === 'vendemos-tu-casa-rapido' && (
          <AgencyMicrositeFastSaleSection
            agency={agency}
            onBackToServices={() => navigateTo('servicios')}
            onSubmitFastSale={(p) =>
              submitAgencyInquiry({ ...p, source: 'fast_sale' })
            }
          />
        )}

        {resolvedPage === 'opiniones' && (
          <AgencyMicrositeOpinionsSection agency={agency} />
        )}

        {resolvedPage === 'canal-de-reclamaciones' && (
          <AgencyMicrositeClaimsSection
            agency={agency}
            onNotifyAgency={async (payload) => {
              await submitAgencyInquiry({
                ...payload,
                source: 'contact_form',
              });
            }}
          />
        )}

        {resolvedPage === 'alta-inmueble' && (
          <AgencyMicrositeOwnerIntakeSection
            agency={agency}
            isAgentMode={canManageMicrosite}
            onSubmitProperty={async ({
              property,
              summaryMessage,
              ownerName,
              ownerPhone,
              ownerEmail,
            }) => {
              await submitAgencyInquiry({
                name: ownerName,
                phone: ownerPhone,
                email: ownerEmail,
                subject: `Alta de inmueble ${property.reference} · ${property.operation}`,
                message: summaryMessage,
                source: 'owner_intake',
                propertyRef: property.reference,
                prependProperty: property,
              });
            }}
          />
        )}

        {resolvedPage === 'ayuda' && (
          <AgencyMicrositeHelpSection
            agency={agency}
            tours={micrositePublicTours}
            onStartTour={(tour) => setActiveTour(tour)}
            onNavigateSection={(slug) => navigateTo(slug)}
          />
        )}

        {resolvedPage === 'agentes' && (
          <AgencyMicrositeAgentsSection
            key={focusedAgentId || 'all-agents'}
            agency={agency}
            publicProperties={publicProperties}
            initialSelectedAgentId={focusedAgentId}
            onSelectProperty={(prop) => setSelectedProperty(prop)}
            onViewAllProperties={() => {
              setFocusedAgentId(null);
              jumpToPropertiesWithOp('Todos');
            }}
            onNavigateToAgencies={() => {
              setFocusedAgentId(null);
              navigateTo('agencias');
            }}
          />
        )}

        {resolvedPage === 'agencias' && (
          <AgencyMicrositeAgenciesSection
            agency={agency}
            publicProperties={publicProperties}
            onSelectProperty={(prop) => setSelectedProperty(prop)}
            onViewAllProperties={() => jumpToPropertiesWithOp('Todos')}
            onSelectAgent={(agentId) => {
              setFocusedAgentId(agentId);
              navigateTo('agentes');
            }}
            onNavigateToAgents={() => {
              setFocusedAgentId(null);
              navigateTo('agentes');
            }}
          />
        )}

        {customPage && resolvedPage === customPage.slug && (
          <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
            <p
              className="text-[11px] font-bold tracking-[0.18em] uppercase"
              style={{ color: '#A68329' }}
            >
              {agency.name}
            </p>
            <h1 className="mt-3 font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl">
              {customPage.title}
            </h1>
            {customPage.subtitle && (
              <p className="mt-3 text-lg" style={{ color: agency.colors.textMuted }}>
                {customPage.subtitle}
              </p>
            )}
            <div className="mt-8 space-y-4 text-base leading-relaxed text-[#374151]">
              {customPage.body.split(/\n+/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateTo('contacto')}
                className="inline-flex h-11 items-center gap-2 rounded-lg px-6 text-xs font-extrabold uppercase tracking-wide"
                style={{
                  backgroundColor: agency.colors.accent,
                  color: agency.colors.accentText,
                }}
              >
                <span>Contactar con {agency.name}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('inicio')}
                className="inline-flex h-11 items-center rounded-lg border border-black/15 px-5 text-xs font-bold"
              >
                Ver inmuebles
              </button>
            </div>
          </section>
        )}

        {resolvedPage === 'inicio' && (
          <>
            {/* HERO */}
            <section className="relative flex min-h-[540px] flex-col justify-end overflow-hidden bg-[#111317] text-white sm:min-h-[600px]">
              <img
                src={agency.heroImageUrl}
                alt={`Interior seleccionado por ${agency.name}`}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(17,19,23,0.45) 0%, rgba(17,19,23,0.72) 60%, rgba(17,19,23,0.92) 100%)',
                }}
              />

              <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-24 pb-10 sm:px-8 sm:pb-12">
                <p
                  className="text-[11px] font-bold tracking-[0.22em] uppercase"
                  style={{ color: agency.colors.accent }}
                >
                  {agency.heroKicker}
                </p>
                <h1 className="mt-3 max-w-3xl font-editorial-serif text-5xl leading-[1.03] font-semibold sm:text-6xl lg:text-7xl">
                  <span style={{ color: agency.colors.accent }}>{agency.heroHeadlineLead}</span>
                  <br />
                  <span className="text-white">{agency.heroHeadlineAccent}</span>
                </h1>
                <p className="mt-4 max-w-xl text-sm text-white/85 sm:text-base">
                  {agency.heroSubtitle}
                </p>

                {/* Floating search widget */}
                <form
                  data-tour="ms-hero-search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    propertiesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="mt-7 max-w-4xl rounded-2xl bg-white p-3 text-[#14171D] shadow-2xl sm:p-4"
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {(['Todos', 'Venta', 'Alquiler'] as const).map((op) => {
                      const active = (filters.operation || 'Todos') === op;
                      return (
                        <button
                          key={op}
                          type="button"
                          onClick={() => setFilters((prev) => ({ ...prev, operation: op }))}
                          className="h-8 rounded-full px-3.5 text-xs font-bold transition-colors"
                          style={
                            active
                              ? { backgroundColor: agency.colors.primaryDark, color: '#FFFFFF' }
                              : { backgroundColor: 'transparent', color: '#5F6570' }
                          }
                        >
                          {op}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                    <input
                      type="text"
                      value={filters.query || ''}
                      onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
                      placeholder="Ubicación, zona, barrio o ref..."
                      className="h-11 rounded-lg border border-black/10 bg-[#FAF9F6] px-3.5 text-sm outline-none focus:border-black/35 sm:col-span-5"
                    />
                    <select
                      value={filters.propertyType || 'Todos'}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          propertyType: e.target.value as 'Todos' | AgencyPropertyType,
                        }))
                      }
                      aria-label="Tipo de inmueble"
                      className="h-11 rounded-lg border border-black/10 bg-[#FAF9F6] px-3 text-sm sm:col-span-3"
                    >
                      <option value="Todos">Cualquier inmueble</option>
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      value={filters.maxPrice ?? ''}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          maxPrice: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                      placeholder="Precio máx."
                      className="h-11 rounded-lg border border-black/10 bg-[#FAF9F6] px-3 text-sm tabular-nums sm:col-span-2"
                    />
                    <button
                      type="submit"
                      className="h-11 rounded-lg text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90 sm:col-span-2"
                      style={{
                        backgroundColor: agency.colors.accent,
                        color: agency.colors.accentText,
                      }}
                    >
                      Buscar
                    </button>
                  </div>
                </form>
              </div>
            </section>

            {/* MANIFESTO + KPIs */}
            <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
              <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <p
                    className="text-[11px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: '#A68329' }}
                  >
                    {agency.manifestoKicker}
                  </p>
                  <h2 className="mt-3 font-editorial-serif text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">
                    {agency.manifestoHeadlineLead}{' '}
                    <span className="italic" style={{ color: '#A68329' }}>
                      {agency.manifestoHeadlineAccent}
                    </span>
                  </h2>
                </div>
                <div className="space-y-6 lg:col-span-5">
                  <p className="text-sm leading-relaxed" style={{ color: agency.colors.textMuted }}>
                    {agency.manifestoBody}
                  </p>
                  <div data-tour="ms-kpis" className="grid grid-cols-3 gap-4 border-t border-black/10 pt-5">
                    {agency.kpis.map((kpi) => (
                      <div key={kpi.label}>
                        <p className="font-editorial-serif text-2xl font-semibold tabular-nums sm:text-3xl">
                          {kpi.value}
                        </p>
                        <p className="mt-0.5 text-[11px]" style={{ color: agency.colors.textMuted }}>
                          {kpi.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* PROPERTIES EXPLORER WITH FULL RASTREAPISOS FILTERS */}
            <section
              ref={propertiesSectionRef}
              id="agency-properties-section"
              className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p
                    className="text-[11px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: '#A68329' }}
                  >
                    Explora · Compara · Decide
                  </p>
                  <h2 className="mt-2 font-editorial-serif text-3xl font-semibold sm:text-4xl">
                    Inmuebles que merece la pena ver
                  </h2>
                  <p className="mt-1 text-sm" style={{ color: agency.colors.textMuted }}>
                    {filteredProperties.length} inmueble{filteredProperties.length === 1 ? '' : 's'} con los mismos filtros avanzados de RastreaPisos.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['Todos', 'Venta', 'Alquiler'] as const).map((op) => {
                    const active = (filters.operation || 'Todos') === op;
                    return (
                      <button
                        key={op}
                        type="button"
                        onClick={() => setFilters((prev) => ({ ...prev, operation: op }))}
                        className="h-9 rounded-full border px-4 text-xs font-extrabold uppercase transition-colors"
                        style={
                          active
                            ? {
                                backgroundColor: agency.colors.primaryDark,
                                borderColor: agency.colors.primaryDark,
                                color: '#FFFFFF',
                              }
                            : {
                                backgroundColor: '#FFFFFF',
                                borderColor: 'rgba(0,0,0,0.15)',
                                color: agency.colors.textDark,
                              }
                        }
                      >
                        {op}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    data-testid="microsite-toggle-filters"
                    data-tour="ms-filters-toggle"
                    onClick={() => setAdvancedFiltersOpen((v) => !v)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 text-xs font-extrabold text-[#14171D] hover:bg-black/[0.03]"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
                  </button>
                </div>
              </div>

              {/* Compact primary filter strip always visible */}
              <div data-tour="ms-filter-strip" className="mt-5 grid grid-cols-2 gap-2.5 rounded-2xl border border-black/10 bg-[#FAF9F6] p-3 sm:grid-cols-3 lg:grid-cols-6">
                <div className="relative col-span-2 sm:col-span-1 lg:col-span-2">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 opacity-45"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={filters.query || ''}
                    onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
                    placeholder="Buscar zona, calle o ref..."
                    className="h-9 w-full rounded-lg border border-black/10 bg-white pr-3 pl-8 text-xs outline-none focus:border-black/35"
                  />
                </div>
                <select
                  value={filters.city || 'Todas'}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, city: e.target.value, neighborhood: 'Todos' }))
                  }
                  aria-label="Ciudad"
                  className="h-9 rounded-lg border border-black/10 bg-white px-2.5 text-xs"
                >
                  {cityOptions.map((c) => (
                    <option key={c} value={c}>
                      {c === 'Todas' ? 'Todas las ciudades' : c}
                    </option>
                  ))}
                </select>
                <select
                  value={filters.neighborhood || 'Todos'}
                  onChange={(e) => setFilters((prev) => ({ ...prev, neighborhood: e.target.value }))}
                  aria-label="Barrio"
                  className="h-9 rounded-lg border border-black/10 bg-white px-2.5 text-xs"
                >
                  {neighborhoodOptions.map((n) => (
                    <option key={n} value={n}>
                      {n === 'Todos' ? 'Todos los barrios' : n}
                    </option>
                  ))}
                </select>
                <select
                  value={filters.propertyType || 'Todos'}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      propertyType: e.target.value as 'Todos' | AgencyPropertyType,
                    }))
                  }
                  aria-label="Tipo"
                  className="h-9 rounded-lg border border-black/10 bg-white px-2.5 text-xs"
                >
                  <option value="Todos">Todos los tipos</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={filters.sortBy || 'recientes'}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      sortBy: e.target.value as AgencyPropertyFilter['sortBy'],
                    }))
                  }
                  aria-label="Ordenar por"
                  className="h-9 rounded-lg border border-black/10 bg-white px-2.5 text-xs font-semibold"
                >
                  <option value="recientes">Más recientes</option>
                  <option value="precio_asc">Precio: menor a mayor</option>
                  <option value="precio_desc">Precio: mayor a menor</option>
                  <option value="metros_desc">Más superficie (m²)</option>
                  <option value="eur_m2_asc">Mejor €/m²</option>
                </select>
              </div>

              {/* Expanded full RastreaPisos + Agency microsite filters */}
              {advancedFiltersOpen && (
                <div
                  data-testid="microsite-advanced-filters"
                  className="mt-3 space-y-4 rounded-2xl border border-black/15 bg-white p-5 shadow-xs"
                >
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                    <label className="text-[11px] font-bold text-[#374151]">
                      Precio mín. (€)
                      <input
                        type="number"
                        min={0}
                        value={filters.minPrice ?? ''}
                        onChange={(e) =>
                          setFilters((p) => ({
                            ...p,
                            minPrice: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        placeholder="Sin mín."
                        className="mt-1 h-9 w-full rounded-lg border border-black/15 px-2.5 text-xs font-normal tabular-nums"
                      />
                    </label>
                    <label className="text-[11px] font-bold text-[#374151]">
                      Precio máx. (€)
                      <input
                        type="number"
                        min={0}
                        value={filters.maxPrice ?? ''}
                        onChange={(e) =>
                          setFilters((p) => ({
                            ...p,
                            maxPrice: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        placeholder="Sin máx."
                        className="mt-1 h-9 w-full rounded-lg border border-black/15 px-2.5 text-xs font-normal tabular-nums"
                      />
                    </label>
                    <label className="text-[11px] font-bold text-[#374151]">
                      M² mínimos
                      <input
                        type="number"
                        min={0}
                        value={filters.minArea ?? ''}
                        onChange={(e) =>
                          setFilters((p) => ({
                            ...p,
                            minArea: e.target.value ? Number(e.target.value) : null,
                          }))
                        }
                        placeholder="Desde m²"
                        className="mt-1 h-9 w-full rounded-lg border border-black/15 px-2.5 text-xs font-normal tabular-nums"
                      />
                    </label>
                    <label className="text-[11px] font-bold text-[#374151]">
                      Estado comercial
                      <select
                        value={filters.status || 'Todos'}
                        onChange={(e) =>
                          setFilters((p) => ({
                            ...p,
                            status: e.target.value as 'Todos' | AgencyPropertyStatus,
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-black/15 bg-white px-2 text-xs font-normal"
                      >
                        <option value="Todos">Todos</option>
                        <option value="disponible">Disponible</option>
                        <option value="reservado">Reservado</option>
                        <option value="vendido">Vendido</option>
                        <option value="alquilado">Alquilado</option>
                      </select>
                    </label>
                    <label className="text-[11px] font-bold text-[#374151]">
                      Conservación
                      <select
                        value={filters.condition || 'Todos'}
                        onChange={(e) => setFilters((p) => ({ ...p, condition: e.target.value }))}
                        className="mt-1 h-9 w-full rounded-lg border border-black/15 bg-white px-2 text-xs font-normal"
                      >
                        <option value="Todos">Cualquiera</option>
                        <option value="Obra nueva">Obra nueva</option>
                        <option value="Reformado">Reformado</option>
                        <option value="Buen estado">Buen estado</option>
                        <option value="A reformar">A reformar</option>
                      </select>
                    </label>
                    <label className="text-[11px] font-bold text-[#374151]">
                      Energía
                      <select
                        value={filters.energyGroup || 'Todos'}
                        onChange={(e) =>
                          setFilters((p) => ({
                            ...p,
                            energyGroup: e.target.value as AgencyPropertyFilter['energyGroup'],
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-black/15 bg-white px-2 text-xs font-normal"
                      >
                        <option value="Todos">Cualquiera</option>
                        <option value="A-C">Alta (A – C)</option>
                        <option value="D-E">Media (D – E)</option>
                        <option value="F-G">Baja (F – G)</option>
                      </select>
                    </label>
                  </div>

                  {/* Rooms / Bathrooms / Elevator */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <p className="text-[11px] font-bold text-[#374151]">Habitaciones</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {ROOMS_OPTIONS.map((opt) => {
                          const active = filters.rooms?.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleMultiFilter('rooms', opt)}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                active
                                  ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                                  : 'border-black/10 bg-[#FAF9F6] text-[#4B5563]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold text-[#374151]">Baños</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {BATHROOM_FILTER_OPTIONS.slice(0, 4).map((opt) => {
                          const active = filters.bathrooms?.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleMultiFilter('bathrooms', opt)}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                active
                                  ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                                  : 'border-black/10 bg-[#FAF9F6] text-[#4B5563]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold text-[#374151]">Ascensor</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {ELEVATOR_FILTER_OPTIONS.map((opt) => {
                          const active = filters.elevator?.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleMultiFilter('elevator', opt)}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                active
                                  ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                                  : 'border-black/10 bg-[#FAF9F6] text-[#4B5563]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Surface ranges */}
                  <div>
                    <p className="text-[11px] font-bold text-[#374151]">Tramos de superficie</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {AREA_RANGE_FILTER_OPTIONS.slice(0, 6).map((opt) => {
                        const active = filters.areaRanges?.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleMultiFilter('areaRanges', opt)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              active
                                ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                                : 'border-black/10 bg-[#FAF9F6] text-[#4B5563]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Features (RastreaPisos exact options) */}
                  <div>
                    <p className="text-[11px] font-bold text-[#374151]">Características y extras</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {FEATURE_FILTER_OPTIONS.map((opt) => {
                        const active = filters.features?.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleMultiFilter('features', opt)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              active
                                ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                                : 'border-black/10 bg-[#FAF9F6] text-[#4B5563]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Agency extra toggles */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-3">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#374151]">
                      <label className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(filters.onlyFeatured)}
                          onChange={(e) =>
                            setFilters((p) => ({ ...p, onlyFeatured: e.target.checked }))
                          }
                          className="accent-[#111317]"
                        />
                        Solo destacados
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(filters.onlyPriceDrop)}
                          onChange={(e) =>
                            setFilters((p) => ({ ...p, onlyPriceDrop: e.target.checked }))
                          }
                          className="accent-[#111317]"
                        />
                        Precio rebajado
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(filters.petsAllowed)}
                          onChange={(e) =>
                            setFilters((p) => ({ ...p, petsAllowed: e.target.checked }))
                          }
                          className="accent-[#111317]"
                        />
                        Admite mascotas
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(filters.onlyWithPhoto)}
                          onChange={(e) =>
                            setFilters((p) => ({ ...p, onlyWithPhoto: e.target.checked }))
                          }
                          className="accent-[#111317]"
                        />
                        Solo con foto
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFilters(EMPTY_FILTER)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#A68329] hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Limpiar filtros</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 3-Column Property Grid */}
              {filteredProperties.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-black/15 p-12 text-center">
                  <p className="font-editorial-serif text-xl font-semibold">
                    No hay inmuebles con esa combinación de filtros
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilters(EMPTY_FILTER)}
                    className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg px-5 text-xs font-extrabold uppercase"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Ver toda la cartera</span>
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProperties.map((prop) => {
                    const hasDrop =
                      typeof prop.previousPrice === 'number' && prop.previousPrice > prop.price;
                    return (
                      <article
                        key={prop.id}
                        onClick={() => setSelectedProperty(prop)}
                        className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition-shadow hover:shadow-lg"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECEAE3]">
                          <img
                            src={prop.imageUrl}
                            alt={prop.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase"
                              style={{
                                backgroundColor: agency.colors.primaryDark,
                                color: '#FFFFFF',
                              }}
                            >
                              {prop.operation}
                            </span>
                            {hasDrop && (
                              <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-extrabold text-white uppercase">
                                Rebajado
                              </span>
                            )}
                          </div>
                          {prop.status !== 'disponible' && (
                            <span className="absolute top-3 right-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold text-[#111317] uppercase">
                              {STATUS_LABELS[prop.status]}
                            </span>
                          )}
                          <span
                            className="absolute right-3 bottom-3 rounded px-2 py-0.5 text-[10px] font-bold"
                            style={{
                              backgroundColor: 'rgba(17,19,23,0.85)',
                              color: agency.colors.accent,
                            }}
                          >
                            {prop.reference}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[11px] font-bold tracking-wider uppercase text-[#8A8F99]">
                              {prop.propertyType}
                            </span>
                            <div className="text-right">
                              {hasDrop && (
                                <span className="mr-1.5 text-[11px] text-[#8A8F99] line-through tabular-nums">
                                  {formatAgencyPrice(prop.previousPrice!, prop.operation)}
                                </span>
                              )}
                              <span className="text-base font-extrabold tabular-nums">
                                {formatAgencyPrice(prop.price, prop.operation)}
                              </span>
                            </div>
                          </div>

                          <h3 className="mt-2 font-editorial-serif text-lg leading-snug font-semibold group-hover:opacity-80">
                            {prop.title}
                          </h3>
                          <p className="mt-1 flex items-center gap-1 text-xs text-[#5F6570]">
                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {prop.neighborhood}, {prop.city}
                            </span>
                          </p>

                          <div className="mt-auto flex items-center justify-between border-t border-black/10 pt-3.5 text-[11px] font-semibold text-[#5F6570]">
                            <span className="inline-flex items-center gap-3 tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Maximize2 className="h-3 w-3" /> {prop.areaSqm} m²
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <BedDouble className="h-3 w-3" /> {prop.rooms} hab.
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Bath className="h-3 w-3" /> {prop.bathrooms}
                              </span>
                            </span>
                            <span className="font-extrabold text-[#111317] uppercase">Ver →</span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Subtle strip */}
              <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-xl border border-black/10 bg-[#FAF9F6] px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[#14171D]">
                    ¿No sabes por dónde empezar?
                  </p>
                  <p className="mt-0.5 text-xs text-[#5F6570]">
                    Usa los filtros avanzados o consulta nuestra calculadora de hipotecas.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => navigateTo('hipoteca')}
                    className="h-9 rounded-full border border-black/15 bg-white px-4 text-[11px] font-extrabold uppercase hover:bg-black/[0.03]"
                  >
                    Calcular hipoteca
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdvancedFiltersOpen(true)}
                    className="h-9 rounded-full border border-black/25 bg-white px-4 text-[11px] font-extrabold uppercase hover:bg-black/[0.03]"
                  >
                    Abrir todos los filtros
                  </button>
                </div>
              </div>
            </section>

            {/* LEAFLET MAP */}
            <section data-tour="ms-map-section" className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p
                    className="text-[11px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: '#A68329' }}
                  >
                    Dónde están
                  </p>
                  <h2 className="mt-1.5 font-editorial-serif text-3xl font-semibold sm:text-4xl">
                    Nuestros inmuebles en el mapa
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  {(['Todos', 'Venta', 'Alquiler'] as const).map((op) => {
                    const active = mapOperation === op;
                    return (
                      <button
                        key={op}
                        type="button"
                        onClick={() => setMapOperation(op)}
                        className="h-8 rounded-full border px-3.5 text-[11px] font-bold uppercase"
                        style={
                          active
                            ? {
                                backgroundColor: agency.colors.accent,
                                borderColor: agency.colors.accent,
                                color: agency.colors.accentText,
                              }
                            : {
                                backgroundColor: '#FFFFFF',
                                borderColor: 'rgba(0,0,0,0.15)',
                                color: agency.colors.textDark,
                              }
                        }
                      >
                        {op}
                      </button>
                    );
                  })}
                </div>
              </div>
              <AgencyLeafletMap
                properties={mapProperties}
                officeLat={agency.officeLat}
                officeLng={agency.officeLng}
                accentColor={agency.colors.accent}
                accentText={agency.colors.accentText}
                onSelectProperty={(prop) => setSelectedProperty(prop)}
              />
            </section>

            {/* DARK 50/50 SELL BANNER */}
            <section
              data-tour="ms-sell-banner"
              className="grid grid-cols-1 lg:grid-cols-2"
              style={{ backgroundColor: agency.colors.primaryDark }}
            >
              <div className="min-h-[300px] overflow-hidden">
                <img
                  src={agency.sellImageUrl}
                  alt="Salón arquitectónico fotografiado para venta"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center px-6 py-14 text-white sm:px-12 lg:px-16">
                <p
                  className="text-[11px] font-bold tracking-[0.2em] uppercase"
                  style={{ color: agency.colors.accent }}
                >
                  {agency.sellKicker}
                </p>
                <h2 className="mt-3 max-w-md font-editorial-serif text-4xl leading-tight font-semibold sm:text-5xl">
                  {agency.sellHeadline}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
                  {agency.sellBody}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('valoracion')}
                    className="inline-flex h-11 items-center gap-2 rounded-lg px-6 text-xs font-extrabold uppercase tracking-wide transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    <span>{agency.sellCtaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </section>

            {/* SERVICES SUMMARY (4 cols) */}
            <section data-tour="ms-services-summary" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p
                    className="text-[11px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: '#A68329' }}
                  >
                    Servicios
                  </p>
                  <h2 className="mt-2 font-editorial-serif text-3xl font-semibold sm:text-4xl">
                    Todo lo que necesitas,
                    <br />
                    sin complicarlo.
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('servicios')}
                  className="inline-flex items-center gap-1 text-xs font-extrabold uppercase text-[#14171D] hover:underline"
                >
                  <span>Ver todos los servicios</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {agency.services.map((svc) => (
                  <div
                    key={svc.number}
                    className="border-t border-black/10 pt-5"
                  >
                    <p
                      className="text-xs font-extrabold tabular-nums"
                      style={{ color: '#A68329' }}
                    >
                      {svc.number}
                    </p>
                    <h3 className="mt-2.5 font-editorial-serif text-xl font-semibold">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: agency.colors.textMuted }}>
                      {svc.description}
                    </p>
                  </div>
                ))}
              </div>

              <div
                className="mt-8 flex flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  borderColor: 'rgba(197,160,89,0.4)',
                  backgroundColor: '#ffffff',
                }}
              >
                <div>
                  <p
                    className="text-[11px] font-bold tracking-[0.18em] uppercase"
                    style={{ color: '#A68329' }}
                  >
                    Nuevo servicio destacado
                  </p>
                  <h3 className="mt-1 font-editorial-serif text-2xl font-semibold text-[#14171D]">
                    Vendemos tu Casa Rápido
                  </h3>
                  <p className="mt-1 max-w-2xl text-xs leading-relaxed" style={{ color: agency.colors.textMuted }}>
                    Vende sin pagar comisión inmobiliaria: tarifa fija de{' '}
                    <strong>1.999 € + IVA</strong> con exclusiva o{' '}
                    <strong>2.999 € + IVA</strong> sin exclusiva. Con tabla comparativa, comparador
                    de ahorro, valoración gratuita y reserva de llamada.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('vendemos-tu-casa-rapido')}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-xs font-extrabold tracking-wide uppercase whitespace-nowrap transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: agency.colors.accent,
                    color: agency.colors.accentText,
                  }}
                >
                  <span>Solicitar estudio rápido</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </section>

            {/* DARK CONTACT SECTION */}
            <section
              id="agency-contact-section"
              data-tour="ms-contact-section"
              className="mx-auto max-w-6xl px-5 pb-16 sm:px-8"
            >
              <div
                className="grid grid-cols-1 gap-10 rounded-3xl p-7 text-white sm:p-10 lg:grid-cols-12"
                style={{ backgroundColor: agency.colors.primaryDark }}
              >
                <div className="lg:col-span-6">
                  <p
                    className="text-[11px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: agency.colors.accent }}
                  >
                    {agency.contactKicker}
                  </p>
                  <h2 className="mt-2.5 font-editorial-serif text-3xl leading-tight font-semibold sm:text-4xl">
                    {agency.contactHeadline}
                  </h2>
                  <p className="mt-2.5 text-sm text-white/70">{agency.contactSubtitle}</p>

                  <div className="relative mt-6 overflow-hidden rounded-2xl border border-white/10">
                    <iframe
                      title={`Mapa rápido ${agency.name}`}
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${agency.officeLng - 0.008}%2C${agency.officeLat - 0.005}%2C${agency.officeLng + 0.008}%2C${agency.officeLat + 0.005}&layer=mapnik&marker=${agency.officeLat}%2C${agency.officeLng}`}
                      className="h-44 w-full border-0"
                      loading="lazy"
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <a
                      href={`tel:${cleanPhone}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold tabular-nums"
                      style={{
                        backgroundColor: agency.colors.accent,
                        color: agency.colors.accentText,
                      }}
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {displayPhone}
                    </a>
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-xs font-extrabold text-white tabular-nums"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      WhatsApp {displayWhatsapp}
                    </a>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 px-4 text-xs font-bold text-white hover:bg-white/10"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Cómo llegar
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  {homeSuccess ? (
                    <div className="flex h-full flex-col justify-center space-y-3 rounded-2xl border border-white/15 bg-white/5 p-6">
                      <CheckCircle2 className="h-7 w-7 text-emerald-400" />
                      <p className="text-base font-bold text-white">
                        Mensaje registrado para {agency.contactEmail}
                      </p>
                      <p className="text-xs leading-relaxed text-white/75">
                        {homeSuccess.deliveryMode === 'smtp'
                          ? `Enviado directamente a ${agency.contactEmail}.`
                          : `Guardado en la bandeja de ${agency.name} (${agency.contactEmail}). Puedes abrir tu cliente de correo para enviarlo directamente:`}
                      </p>
                      {homeSuccess.mailtoUrl && (
                        <a
                          href={homeSuccess.mailtoUrl}
                          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg px-4 text-xs font-extrabold"
                          style={{
                            backgroundColor: agency.colors.accent,
                            color: agency.colors.accentText,
                          }}
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Enviar a {agency.contactEmail}</span>
                        </a>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleHomeContactSubmit} className="space-y-3">
                      {homeError && (
                        <p className="rounded-lg bg-rose-500/20 px-3 py-2 text-xs text-rose-200">
                          {homeError}
                        </p>
                      )}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          value={homeName}
                          onChange={(e) => setHomeName(e.target.value)}
                          placeholder="Nombre"
                          className="h-10 rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-white/45 outline-none focus:border-white/40"
                        />
                        <input
                          type="tel"
                          value={homePhone}
                          onChange={(e) => setHomePhone(e.target.value)}
                          placeholder="Teléfono"
                          className="h-10 rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-white/45 outline-none focus:border-white/40"
                        />
                      </div>
                      <input
                        type="email"
                        value={homeEmail}
                        onChange={(e) => setHomeEmail(e.target.value)}
                        placeholder="Email"
                        className="h-10 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-white/45 outline-none focus:border-white/40"
                      />
                      <textarea
                        rows={4}
                        value={homeMsg}
                        onChange={(e) => setHomeMsg(e.target.value)}
                        placeholder="¿Qué necesitas?"
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-white/40"
                      />
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-white/70">
                        <input
                          type="checkbox"
                          checked={homePrivacy}
                          onChange={(e) => setHomePrivacy(e.target.checked)}
                          className="accent-[#D4AD51]"
                        />
                        <span>Acepto la política de privacidad (destino: {agency.contactEmail})</span>
                      </label>
                      <button
                        type="submit"
                        disabled={homeSubmitting}
                        className="h-10 rounded-lg px-6 text-xs font-extrabold uppercase tracking-wide transition-opacity hover:opacity-90 disabled:opacity-60"
                        style={{
                          backgroundColor: agency.colors.accent,
                          color: agency.colors.accentText,
                        }}
                      >
                        {homeSubmitting ? 'Enviando...' : 'Enviar consulta'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </section>

            {/* BLOG PREVIEW */}
            <section
              data-tour="ms-blog-preview"
              className="py-16 sm:py-20"
              style={{ backgroundColor: agency.colors.surfaceAlt }}
            >
              <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <h2 className="font-editorial-serif text-3xl font-semibold sm:text-4xl">
                    Del blog de {agency.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTo('blog')}
                    className="inline-flex items-center gap-1 text-xs font-extrabold uppercase text-[#14171D] hover:underline"
                  >
                    <span>Ver todos los artículos</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                  {publishedBlogPreview.map((post) => (
                    <article
                      key={post.id}
                      onClick={() => navigateTo('blog')}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition-shadow hover:shadow-md"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECEAE3]">
                        <img
                          src={post.coverUrl}
                          alt={post.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-5">
                        <p className="text-[11px] font-bold" style={{ color: '#A68329' }}>
                          {formatSpanishLongDate(post.publishedAt)}
                        </p>
                        <h3 className="mt-1.5 font-editorial-serif text-lg font-semibold leading-snug">
                          {post.title}
                        </h3>
                        <p
                          className="mt-2 line-clamp-3 text-xs leading-relaxed"
                          style={{ color: agency.colors.textMuted }}
                        >
                          {post.excerpt}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* SEO DIRECTORY */}
            <section data-tour="ms-seo-directory" className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
              <p
                className="text-[11px] font-bold tracking-[0.2em] uppercase"
                style={{ color: '#A68329' }}
              >
                Toda la cartera
              </p>
              <h2 className="mt-2 font-editorial-serif text-3xl font-semibold">
                Pisos, casas y locales en {agency.city}
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                  <h3 className="text-sm font-bold text-[#14171D]">Inmuebles en venta</h3>
                  <ul className="mt-3 space-y-1.5 text-xs text-[#5F6570]">
                    {saleProps.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedProperty(p)}
                          className="text-left hover:text-[#111317] hover:underline"
                        >
                          {p.propertyType} en venta en {p.neighborhood}, {p.city} ·{' '}
                          <span className="font-bold tabular-nums">
                            {formatAgencyPrice(p.price, p.operation)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#14171D]">Inmuebles en alquiler</h3>
                  <ul className="mt-3 space-y-1.5 text-xs text-[#5F6570]">
                    {rentProps.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedProperty(p)}
                          className="text-left hover:text-[#111317] hover:underline"
                        >
                          {p.propertyType} en alquiler en {p.neighborhood}, {p.city} ·{' '}
                          <span className="font-bold tabular-nums">
                            {formatAgencyPrice(p.price, p.operation)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* SHARED FOOTER */}
      <footer
        data-tour="ms-footer"
        className="border-t border-white/10 px-5 pt-14 pb-10 text-white sm:px-8"
        style={{ backgroundColor: agency.colors.primaryDark }}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              {agency.slug.toLowerCase() === 'inversimedia' ? (
                <InversimediaLogo variant="badge" className="px-2.5 py-1.5" />
              ) : (
                <>
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded font-editorial-serif text-base font-bold"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    {agency.monogram}
                  </span>
                  <span className="font-editorial-serif text-lg font-semibold tracking-wider uppercase">
                    {agency.name}
                  </span>
                </>
              )}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/60">
              {agency.tagline}
            </p>
            <p className="mt-3 text-[11px] text-white/45">
              rastreapisos.com{buildMicrositePath(agency.slug)}
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-white/50 uppercase">
              Navegación
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-white/75">
              <li>
                <button type="button" onClick={() => jumpToPropertiesWithOp('Todos')} className="hover:text-white">
                  Inmuebles
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('compradores')} className="hover:text-white">
                  Compradores e inquilinos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('servicios')} className="hover:text-white">
                  Servicios
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('vendemos-tu-casa-rapido')} className="hover:text-white">
                  Vendemos tu Casa Rápido
                </button>
              </li>
              {agency.showAgentsSection !== false && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusedAgentId(null);
                      navigateTo('agentes');
                    }}
                    className="hover:text-white"
                  >
                    Nuestros agentes
                  </button>
                </li>
              )}
              {agency.showPartnerAgenciesSection !== false && (
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('agencias')}
                    className="hover:text-white"
                  >
                    Agencias inmobiliarias
                  </button>
                </li>
              )}
              <li>
                <button type="button" onClick={() => navigateTo('alta-inmueble')} className="hover:text-white">
                  Alta de inmueble (Propietarios)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('valoracion')} className="hover:text-white">
                  Valoración gratuita
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('hipoteca')} className="hover:text-white">
                  Calculador de hipotecas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('blog')} className="hover:text-white">
                  Blog / Tablón de noticias
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('resenas')} className="inline-flex items-center gap-1 hover:text-white">
                  <Star className="h-3 w-3" style={{ color: agency.colors.accent }} />
                  Reseñas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('opiniones')} className="hover:text-white">
                  Opiniones
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('ayuda')} className="hover:text-white">
                  Ayuda (Ver Recorridos)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('contacto')} className="hover:text-white">
                  Contacto
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-white/50 uppercase">
              Oficina
            </h3>
            <div className="mt-3 space-y-2 text-xs text-white/75">
              <p>{agency.officeAddress}</p>
              <p className="tabular-nums">{agency.phone}</p>
              <p>{agency.contactEmail}</p>
              <p>L–V 9:00 h a 14:00 h y 16 h a 20 h</p>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-white/50 uppercase">
              {agency.name}
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-white/60">
              {agency.legalFooter}
            </p>
            <button
              type="button"
              onClick={() => navigateTo('canal-de-reclamaciones')}
              className="mt-4 block text-left text-xs font-bold hover:underline"
              style={{ color: agency.colors.accent }}
            >
              Canal de reclamaciones
            </button>
          </div>
        </div>
      </footer>

      {/* Full-page flagship property detail sheet (Idealista / Fotocasa style) */}
      {selectedProperty && (
        <AgencyPropertyDetailPage
          agency={agency}
          property={selectedProperty}
          similarProperties={publicProperties.filter((p) => p.id !== selectedProperty.id)}
          onClose={() => setSelectedProperty(null)}
          onSelectProperty={(p) => setSelectedProperty(p)}
          onOpenMortgage={() => {
            setSelectedProperty(null);
            navigateTo('hipoteca');
          }}
          onInquirySent={(payload) => {
            const newInquiry: AgencyContactInquiry = {
              id: `inq-${Date.now().toString(36)}`,
              agencySlug: agency.slug,
              targetEmail: payload.targetEmail,
              name: payload.name,
              phone: payload.phone,
              email: payload.email,
              subject: payload.subject,
              message: payload.message,
              source: 'property_detail',
              propertyRef: payload.propertyRef,
              createdAt: new Date().toISOString(),
              read: false,
              serverDelivered: true,
            };
            onUpdateAgency({
              ...agency,
              inquiries: [newInquiry, ...agency.inquiries],
            });
          }}
        />
      )}

      {/* SCHEDULE-AWARE LIVE CHAT WIDGET */}
      {agency.chatSchedule.enabled && (
        <div className="fixed right-4 bottom-4 z-40">
          {chatOpen ? (
            <div className="flex h-[430px] w-[320px] flex-col overflow-hidden rounded-2xl border border-black/15 bg-white shadow-2xl sm:w-[350px]">
              <div
                className="flex items-center justify-between px-4 py-3 text-white"
                style={{ backgroundColor: agency.colors.primaryDark }}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{agency.name} · Chat</p>
                  <p className="flex items-center gap-1.5 text-[11px] text-white/75">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        chatStatus.isOnline ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                    <span className="truncate">{chatStatus.label}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Cerrar chat"
                  className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF9F6] p-3.5 text-xs">
                <div className="rounded-xl bg-white p-3 leading-relaxed text-[#374151] shadow-xs">
                  {chatStatus.isOnline
                    ? agency.chatSchedule.greetingMessage
                    : agency.chatSchedule.offlineMessage}
                  <p className="mt-1.5 text-[10px] font-semibold text-[#8A8F99]">
                    Horario: {chatStatus.scheduleSummary}
                  </p>
                </div>

                {chatStatus.isOnline &&
                  activeChatSession?.messages.slice(1).map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed ${
                        m.sender === 'visitor'
                          ? 'ml-auto bg-[#111317] text-white'
                          : 'bg-white text-[#14171D] shadow-xs'
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}

                {!chatStatus.isOnline && offlineSent && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
                    ¡Gracias! Tu mensaje ha quedado guardado para{' '}
                    <strong>{agency.contactEmail}</strong>.
                  </div>
                )}
              </div>

              <form onSubmit={handleChatSend} className="space-y-2 border-t border-black/10 bg-white p-3">
                {(!activeChatSession || !chatStatus.isOnline) && (
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={chatVisitorName}
                      onChange={(e) => setChatVisitorName(e.target.value)}
                      placeholder="Tu nombre"
                      className="h-8 rounded-lg border border-black/15 px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={chatVisitorContact}
                      onChange={(e) => setChatVisitorContact(e.target.value)}
                      placeholder="Tel. o email"
                      className="h-8 rounded-lg border border-black/15 px-2.5 text-xs"
                    />
                  </div>
                )}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={
                      chatStatus.isOnline
                        ? 'Escribe tu pregunta...'
                        : 'Deja tu mensaje...'
                    }
                    className="h-9 flex-1 rounded-lg border border-black/15 px-3 text-xs outline-none focus:border-black/40"
                  />
                  <button
                    type="submit"
                    aria-label="Enviar mensaje"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: agency.colors.accent,
                      color: agency.colors.accentText,
                    }}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <button
              type="button"
              data-testid="microsite-chat-launcher"
              data-tour="ms-chat-launcher"
              onClick={() => setChatOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-extrabold text-white shadow-xl transition-transform hover:scale-[1.03]"
              style={{ backgroundColor: agency.colors.primaryDark }}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  chatStatus.isOnline ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <MessageSquare className="h-3.5 w-3.5" style={{ color: agency.colors.accent }} />
              <span>¿Te ayudo?</span>
            </button>
          )}
        </div>
      )}

      {/* Always-visible section tour pill at bottom-left of every page of the agency microsite */}
      {!activeTour && (
        <button
          type="button"
          data-testid="microsite-section-tour-btn"
          data-tour="ms-floating-tour-btn"
          onClick={() => setActiveTour(currentSectionTour)}
          className="fixed bottom-4 left-4 z-30 inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-[#111111] px-4 text-xs font-extrabold text-white shadow-xl transition-transform hover:scale-[1.03]"
        >
          <Compass className="h-4 w-4 shrink-0" style={{ color: agency.colors.accent }} aria-hidden="true" />
          <span>Recorrido · {currentSectionTour.shortLabel}</span>
        </button>
      )}

      <ExtendedTourModal
        tour={activeTour}
        availableTours={micrositePublicTours}
        onSelectTour={(nextTour) => {
          setActiveTour(nextTour);
          if (nextTour.micrositePageSlug) {
            navigateTo(nextTour.micrositePageSlug);
          }
        }}
        onClose={() => setActiveTour(null)}
      />
    </div>
  );
}
