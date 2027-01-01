import { useEffect, useRef, useState } from 'react';
import { Coins, LayoutGrid, LogOut, Play, Search, ShoppingCart, UserCircle, X } from 'lucide-react';
import { AppView, UserPlan, UserRole } from '../types';
import { formatPremiumDaysLabel, formatPremiumRemainingLabel } from '../lib/billing';
import { PROPERTY_GUIDES_CATALOG } from '../lib/propertyGuidesCatalog';
import { APP_FAQ_ITEMS } from '../lib/appFaq';
import { getTourCatalogForRole, resolveTourRole } from '../lib/guidedTour';
import type { AccountIconKey } from '../lib/accountSections';
import {
  getRoleBadgeClasses,
  getRoleDotClass,
  getRoleTextClass,
} from '../lib/roleStyles';
import { AccountHubIcon } from './AccountHubIcon';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  canAccessCrm?: boolean;
  canAccessVerifier?: boolean;
  currentView: AppView;
  favoritesCount: number;
  counts: {
    contacted: number;
    noAnswer?: number;
    discarded: number;
    unavailable: number;
    rejected?: number;
    rented: number;
    hiddenAgencies?: number;
    pendingInvoices?: number;
    totalInvoices?: number;
    savedFilters?: number;
    alerts?: number;
    chats?: number;
    tramites?: number;
    contratos?: number;
    tickets?: number;
  };
  onNavigate: (view: AppView) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  cartCount?: number;
  visitsCount?: number;
  unlockCredits?: number;
  creditsEnabled?: boolean;
  legalAiEnabled?: boolean;
  rasAvailable?: number;
  onOpenCart?: () => void;
  onOpenRentalGuides?: () => void;
  hasPremiumGuides?: boolean;
  onOpenTour?: () => void;
  onOpenFullTour?: () => void;
  userEmail: string | null;
  lastNewItemsAt?: string | null;
  premiumDaysRemaining?: number | null;
  premiumRemainingMs?: number | null;
  canToggleClientPreview?: boolean;
  isClientPreview?: boolean;
  onToggleClientPreview?: () => void;
  canToggleFreemiumPreview?: boolean;
  isFreemiumPreview?: boolean;
  onToggleFreemiumPreview?: () => void;
  userInfo?: {
    displayName: string;
    email: string;
    roleLabel: string;
    planLabel: string;
    badgeLabel?: string;
    isPremium: boolean;
  } | null;
  adminRoleSwitch?: {
    value: string;
    onChange: (role: UserRole, plan: UserPlan) => void;
  } | null;
  onPreviewFiltersOnboarding?: () => void;
}

const BUSCAR_BANNER_PHRASES = [
  '¡Aquí solo verás particulares!',
  '¡Deja de perder el tiempo y llega antes que el resto!',
  '¡Sin comisiones de agencia ni intermediarios!',
  '¡Directo con el propietario, actualizado cada día!',
  '¡Filtra rápido, contacta por WhatsApp y agenda visitas!',
] as const;

const VIEW_TITLES: Record<AppView, string> = {
  buscar: BUSCAR_BANNER_PHRASES[0],
  perfil: 'Perfil y copias de seguridad en Google Drive',
  facturas: 'Facturación',
  favoritos: 'Mis favoritos',
  contactados: 'Anuncios contactados',
  'no-contesta': 'Anuncios sin respuesta (No contesta)',
  descartados: 'Anuncios descartados',
  'no-disponibles': 'Anuncios no disponibles',
  'me-rechaza': 'Anuncios donde me rechazan',
  alquilados: 'Anuncios alquilados',
  tienda: 'Tienda virtual · Compra a la carta',
  certificado: 'Certificado de Inquilino Solvente · Declaración jurada (A+ a G)',
  guias: `Guías Premium · ${PROPERTY_GUIDES_CATALOG.length} guías por tipo de inmueble y operación`,
  historia: 'Historia de… · Provincia, localidad, distrito y barrio',
  faq: 'FAQ´S inmobiliarias · 44 dudas legales de alquiler y compra en España',
  'faq-app': 'FAQS de aplicacion · Guía completa de la plataforma',
  recorridos: 'Recorridos y guías de ayuda en la interfaz',
  blogs: 'Blogs inmobiliarios · 17 referencias, portales y bloques por comprador',
  'asesoria-ia': 'Asesoría jurídica (IA) · Recursos externos independientes',
  crm: 'CRM y Red Comercial · Jerarquía, actividad y comisiones',
  verificador: 'Panel de Verificador · Jornada, acceso y capturas de prueba',
  visitas: 'Calendario de citas · Gestión de Citas y Visitas',
  contactar: 'Contactar con RastreaPisos',
  'prueba-gratis': 'Prueba gratis · Alquiler directo de particular verificado',
  'mis-propiedades': 'Mis anuncios',
  'inmobiliarias-encubiertas': 'Son inmobiliaria/s encubiertas · Lista negra',
  'filtros-preferidos': 'Mis filtros preferidos · Búsquedas guardadas',
  'mis-alertas': 'Mis alertas · Avisos de nuevos anuncios',
  'que-me-dira': 'Juego ¿QUÉ ME DIRÁ? · Apuesta con RAS',
  'mi-cuenta': 'Mi cuenta · Todas las secciones',
  chats: 'Mis chats · Historial y envío de mensajes',
  tramites: 'Mis trámites inmobiliarios · Checklists y calculadora',
  contratos: 'Contratos · Generador, expedientes, checklists y glosario',
  herramientas: 'Herramientas · Tu chuleta de atajos y enlaces rápidos',
  estadisticas: 'Mis estadísticas · Actividad y seguimiento',
  tickets: 'Soporte · Mis tickets de ayuda (info@rastreapisos.com)',
  'ficha-anuncio': 'Ficha completa de anuncio',
  hipoteca: 'Calculadora hipotecaria · Simulador de cuotas y capacidad',
  inicio: BUSCAR_BANNER_PHRASES[0],
  'valora-tu-casa': 'Valora tu casa · Tasación orientativa con datos reales del catálogo',
  compradores: 'Compradores e inquilinos que buscan · Vivienda y habitación',
  'publicar-gratis': 'Publica tu anuncio gratis en 3 pasos',
  barrios: 'Encuentra el mejor barrio · Comparativa de zonas y precios',
  agencia: 'Vender o alquilar con una agencia verificada',
  planes: 'Planes por perfil · Comprador, vendedor y profesional',
  'que-es': '¿Qué es RastreaPisos? · House Finders, equipo, historias y planes',
  'como-funciona': 'Cómo funciona · Nuestro método en 4 pasos',
  'faq-rastreapisos': 'Preguntas frecuentes de RastreaPisos · 20 dudas resueltas',
  colaboradores: 'Colaboradores · Empresas asociadas (gestión admin)',
  equipo: 'Equipo España · Dirección y profesionales de RastreaPisos',
  'equipo-valencia': 'Equipo Internacional · Puestos House Finder',
  'clientes-satisfechos': 'Clientes satisfechos · 4,5 estrellas en Google Reseñas',
  'historia-rastreapisos': 'Historia de RastreaPisos · Primer icono y evolución',
  'alquiler-cerca': '¡Gratuito! Alquiler cerca · Búsqueda solidaria en Google por portal',
  'microsite-panel': 'Panel y plantilla de microsite de agencia',
};

const ROLE_SWITCH_OPTIONS: {
  value: string;
  role: UserRole;
  plan: UserPlan;
  label: string;
  roleLabel: string;
  isPremium: boolean;
}[] = [
  {
    value: 'central:premium',
    role: 'central',
    plan: 'premium',
    label: 'Central (Admin)',
    roleLabel: 'Central',
    isPremium: true,
  },
  {
    value: 'distribuidor:premium',
    role: 'distribuidor',
    plan: 'premium',
    label: 'Distribuidor',
    roleLabel: 'Distribuidor',
    isPremium: true,
  },
  {
    value: 'afiliado:premium',
    role: 'afiliado',
    plan: 'premium',
    label: 'Afiliado',
    roleLabel: 'Afiliado',
    isPremium: true,
  },
  {
    value: 'verificador:premium',
    role: 'verificador',
    plan: 'premium',
    label: 'Verificador',
    roleLabel: 'Verificador',
    isPremium: true,
  },
  {
    value: 'captador:premium',
    role: 'captador',
    plan: 'premium',
    label: 'Captador',
    roleLabel: 'Captador',
    isPremium: true,
  },
  {
    value: 'propietario:premium',
    role: 'propietario',
    plan: 'premium',
    label: 'Propietario',
    roleLabel: 'Propietario',
    isPremium: true,
  },
  {
    value: 'inmobiliaria:premium',
    role: 'inmobiliaria',
    plan: 'premium',
    label: 'Inmobiliaria',
    roleLabel: 'Inmobiliaria',
    isPremium: true,
  },
  {
    value: 'cliente:premium',
    role: 'cliente',
    plan: 'premium',
    label: 'Cliente · Premium',
    roleLabel: 'Cliente',
    isPremium: true,
  },
  {
    value: 'cliente:freemium',
    role: 'cliente',
    plan: 'freemium',
    label: 'Cliente · Freemium',
    roleLabel: 'Cliente',
    isPremium: false,
  },
];

export function Header({
  isAuthenticated,
  isAdmin,
  canAccessCrm = false,
  canAccessVerifier = false,
  currentView,
  favoritesCount,
  counts,
  onNavigate,
  onOpenAuth,
  onLogout,
  cartCount = 0,
  visitsCount = 0,
  unlockCredits = 0,
  creditsEnabled = false,
  legalAiEnabled = false,
  rasAvailable,
  onOpenCart,
  onOpenRentalGuides,
  hasPremiumGuides = false,
  onOpenFullTour,
  lastNewItemsAt,
  premiumDaysRemaining = null,
  premiumRemainingMs = null,
  canToggleClientPreview = false,
  isClientPreview = false,
  onToggleClientPreview,
  canToggleFreemiumPreview = false,
  isFreemiumPreview = false,
  onToggleFreemiumPreview,
  userInfo,
  adminRoleSwitch = null,
  onPreviewFiltersOnboarding,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [inicioMenuOpen, setInicioMenuOpen] = useState(false);
  const [roleSwitchOpen, setRoleSwitchOpen] = useState(false);
  const [accountMenuQuery, setAccountMenuQuery] = useState('');
  const [dropdownTop, setDropdownTop] = useState(64);
  const [tickNow, setTickNow] = useState(() => Date.now());
  const headerBarRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inicioDropdownRef = useRef<HTMLDivElement>(null);
  const roleSwitchRef = useRef<HTMLDivElement>(null);
  const baseMountRef = useRef<{ ms: number | null; at: number }>({
    ms: premiumRemainingMs,
    at: Date.now(),
  });

  useEffect(() => {
    baseMountRef.current = { ms: premiumRemainingMs, at: Date.now() };
    setTickNow(Date.now());
  }, [premiumRemainingMs]);

  useEffect(() => {
    if (typeof premiumRemainingMs !== 'number' || premiumRemainingMs > 24 * 60 * 60 * 1000) {
      return;
    }
    const timer = window.setInterval(() => setTickNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [premiumRemainingMs]);

  const usesRotatingBanner = currentView === 'buscar' || currentView === 'inicio';
  const [bannerPhraseIdx, setBannerPhraseIdx] = useState(0);
  useEffect(() => {
    if (!usesRotatingBanner) return;
    const timer = window.setInterval(() => {
      setBannerPhraseIdx((prev) => (prev + 1) % BUSCAR_BANNER_PHRASES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [usesRotatingBanner]);

  const livePremiumLabel =
    typeof premiumRemainingMs === 'number'
      ? formatPremiumRemainingLabel(
          Math.max(0, (baseMountRef.current.ms ?? premiumRemainingMs) - (tickNow - baseMountRef.current.at))
        )
      : typeof premiumDaysRemaining === 'number'
      ? formatPremiumDaysLabel(premiumDaysRemaining)
      : null;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
      if (
        inicioDropdownRef.current &&
        !inicioDropdownRef.current.contains(event.target as Node)
      ) {
        setInicioMenuOpen(false);
      }
      if (
        roleSwitchRef.current &&
        !roleSwitchRef.current.contains(event.target as Node)
      ) {
        setRoleSwitchOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setInicioMenuOpen(false);
        setRoleSwitchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen && accountMenuQuery) {
      setAccountMenuQuery('');
    }
  }, [menuOpen, accountMenuQuery]);

  useEffect(() => {
    if (!menuOpen) return;
    const updateTop = () => {
      const rect = headerBarRef.current?.getBoundingClientRect();
      if (rect) {
        setDropdownTop(Math.max(48, Math.round(rect.bottom + 6)));
      }
    };
    updateTop();
    window.addEventListener('resize', updateTop);
    window.addEventListener('scroll', updateTop, { passive: true });
    return () => {
      window.removeEventListener('resize', updateTop);
      window.removeEventListener('scroll', updateTop);
    };
  }, [menuOpen]);

  const handleSelect = (view: AppView) => {
    if (
      !isAuthenticated &&
      view !== 'buscar' &&
      view !== 'tienda' &&
      view !== 'certificado' &&
      view !== 'guias' &&
      view !== 'historia' &&
      view !== 'faq' &&
      view !== 'faq-app' &&
      view !== 'recorridos' &&
      view !== 'blogs' &&
      view !== 'asesoria-ia' &&
      view !== 'prueba-gratis' &&
      view !== 'inmobiliarias-encubiertas' &&
      view !== 'mi-cuenta' &&
      view !== 'tramites' &&
      view !== 'herramientas' &&
      view !== 'hipoteca' &&
      view !== 'tickets' &&
      view !== 'inicio' &&
      view !== 'valora-tu-casa' &&
      view !== 'compradores' &&
      view !== 'publicar-gratis' &&
      view !== 'barrios' &&
      view !== 'agencia' &&
      view !== 'planes'
    ) {
      setMenuOpen(false);
      onOpenAuth('login');
      return;
    }
    onNavigate(view);
    setMenuOpen(false);
    setInicioMenuOpen(false);
  };

  const activeSwitchOptForInicio = adminRoleSwitch
    ? ROLE_SWITCH_OPTIONS.find((opt) => opt.value === adminRoleSwitch.value) ?? null
    : null;
  const isPremiumOrAdmin = Boolean(
    activeSwitchOptForInicio
      ? activeSwitchOptForInicio.isPremium ||
          activeSwitchOptForInicio.roleLabel === 'Central'
      : isAdmin || userInfo?.isPremium
  );
  const normalizedMenuQuery = accountMenuQuery.trim().toLowerCase();
  const matchesMenuQuery = (label: string) =>
    !normalizedMenuQuery || label.toLowerCase().includes(normalizedMenuQuery);
  const canSeeInicioInfoMenu =
    isAuthenticated &&
    (activeSwitchOptForInicio
      ? activeSwitchOptForInicio.roleLabel === 'Central' ||
        activeSwitchOptForInicio.roleLabel === 'Cliente'
      : isAdmin ||
        userInfo?.roleLabel === 'Central' ||
        userInfo?.roleLabel === 'Cliente');

  const inicioInfoItems: {
    label: string;
    description: string;
    view: AppView;
    icon: AccountIconKey;
    iconClass: string;
    badgeBg: string;
    count?: number;
  }[] = [
    {
      label: '¿Qué es RastreaPisos?',
      description: 'House Finders, historias y planes',
      view: 'que-es',
      icon: 'home',
      iconClass: 'text-[#ff4d36]',
      badgeBg: 'bg-[#fff1ee]',
    },
    {
      label: 'Cómo funciona',
      description: 'Nuestro método paso a paso',
      view: 'como-funciona',
      icon: 'compass',
      iconClass: 'text-[#2541ff]',
      badgeBg: 'bg-[#eef2ff]',
    },
    {
      label: 'Preguntas frecuentes',
      description: '20 dudas sobre RastreaPisos',
      view: 'faq-rastreapisos',
      icon: 'file-question',
      iconClass: 'text-[#06143d]',
      badgeBg: 'bg-[#f1f5f9]',
      count: 20,
    },
    {
      label: 'Colaboradores',
      description: 'Empresas y servicios asociados',
      view: 'colaboradores',
      icon: 'heart',
      iconClass: 'text-[#e11d48]',
      badgeBg: 'bg-[#fff1f2]',
    },
    {
      label: 'Equipo España',
      description: 'Dirección y responsables en España',
      view: 'equipo',
      icon: 'users',
      iconClass: 'text-[#0284c7]',
      badgeBg: 'bg-[#e0f2fe]',
    },
    {
      label: 'Equipo Internacional',
      description: 'Puestos House Finder internacionales',
      view: 'equipo-valencia',
      icon: 'building',
      iconClass: 'text-[#7c3aed]',
      badgeBg: 'bg-[#f5f3ff]',
    },
    {
      label: 'Clientes satisfechos',
      description: '4,5 estrellas en Google Reseñas',
      view: 'clientes-satisfechos',
      icon: 'award',
      iconClass: 'text-[#d97706]',
      badgeBg: 'bg-[#fef3c7]',
    },
    {
      label: 'Historia de RastreaPisos',
      description: 'Nuestro primer icono y origen',
      view: 'historia-rastreapisos',
      icon: 'landmark',
      iconClass: 'text-[#059669]',
      badgeBg: 'bg-[#ecfdf5]',
    },
    {
      label: '¡Gratuito! Alquiler cerca',
      description: 'Solidario · Búsqueda en Google en 8 portales',
      view: 'alquiler-cerca',
      icon: 'search',
      iconClass: 'text-[#0b7a4b]',
      badgeBg: 'bg-[#dcfce7]',
    },
  ];

  const isCentralRole = userInfo?.roleLabel === 'Central';
  const isVerifierRole = userInfo?.roleLabel === 'Verificador';
  const isCaptadorRole = userInfo?.roleLabel === 'Captador';
  const isOwnerRole = userInfo?.roleLabel === 'Propietario';
  const isPartnerRestrictedRole =
    userInfo?.roleLabel === 'Distribuidor' ||
    userInfo?.roleLabel === 'Afiliado' ||
    userInfo?.roleLabel === 'Verificador' ||
    userInfo?.roleLabel === 'Captador';
  const isAgendaRole = isCentralRole || isPartnerRestrictedRole;
  const crmLabel = isCentralRole
    ? 'CRM Admin'
    : userInfo?.roleLabel === 'Distribuidor'
    ? 'CRM Distribuidor'
    : userInfo?.roleLabel === 'Afiliado'
    ? 'CRM Afiliado'
    : isVerifierRole
    ? 'CRM Verificador'
    : isCaptadorRole
    ? 'CRM Captador'
    : isOwnerRole
    ? 'CRM Propietario'
    : 'CRM';

  const effectiveHeaderTourRole = resolveTourRole({
    isAuthenticated,
    isEffectiveAdmin: isAdmin,
    role: isCentralRole
      ? 'central'
      : userInfo?.roleLabel === 'Distribuidor'
      ? 'distribuidor'
      : userInfo?.roleLabel === 'Afiliado'
      ? 'afiliado'
      : isVerifierRole
      ? 'verificador'
      : isCaptadorRole
      ? 'captador'
      : isOwnerRole
      ? 'propietario'
      : 'cliente',
    plan:
      isAuthenticated &&
      !hasPremiumGuides &&
      !isAdmin &&
      !isPartnerRestrictedRole
        ? 'freemium'
        : 'premium',
  });
  const toursCount = getTourCatalogForRole(effectiveHeaderTourRole).length + 1;

  type AccountMenuItem = {
    label: string;
    view: AppView;
    icon: AccountIconKey;
    iconClass: string;
    count?: number;
    showZeroCount?: boolean;
  };

  // Columna 1: Mi cuenta (perfil y actividad diaria)
  const accountProfileItems: AccountMenuItem[] = [
    { label: 'Perfil', view: 'perfil', icon: 'user', iconClass: 'text-[#0073b7]' },
    {
      label: 'Chats',
      view: 'chats',
      icon: 'message-square',
      iconClass: 'text-[#25D366]',
      count: counts.chats ?? 0,
      showZeroCount: true,
    },
    {
      label: 'Calendario de citas',
      view: 'visitas',
      icon: 'calendar',
      iconClass: 'text-[#0f766e]',
      count: visitsCount,
    },
    {
      label: 'Mis filtros preferidos',
      view: 'filtros-preferidos',
      icon: 'bookmark',
      iconClass: 'text-[#2563eb]',
      count: counts.savedFilters ?? 0,
      showZeroCount: true,
    },
    ...(!isPartnerRestrictedRole
      ? [
          {
            label: 'Mis alertas',
            view: 'mis-alertas' as AppView,
            icon: 'bell' as AccountIconKey,
            iconClass: 'text-[#d97706]',
            count: counts.alerts ?? 0,
            showZeroCount: true,
          },
        ]
      : []),
    {
      label: 'Mis estadísticas',
      view: 'estadisticas',
      icon: 'bar-chart',
      iconClass: 'text-[#0073b7]',
    },
    {
      label: isPartnerRestrictedRole ? 'Cobros' : 'Facturación',
      view: 'facturas',
      icon: 'receipt',
      iconClass: 'text-[#334155]',
      count: counts.totalInvoices ?? counts.pendingInvoices ?? 0,
      showZeroCount: true,
    },
    ...(!isPartnerRestrictedRole
      ? [
          {
            label: 'Tienda a la carta',
            view: 'tienda' as AppView,
            icon: 'store' as AccountIconKey,
            iconClass: 'text-[#ff4d36]',
          },
        ]
      : []),
  ];

  // Columna 2: Gestión y herramientas (operativa, CRM, admin)
  const accountToolsItems: AccountMenuItem[] = [
    {
      label: 'Mis trámites inmobiliarios',
      view: 'tramites',
      icon: 'briefcase',
      iconClass: 'text-[#0b7a4b]',
      count: counts.tramites ?? 0,
    },
    {
      label: 'Contratos',
      view: 'contratos',
      icon: 'file-signature',
      iconClass: 'text-[#0f2342]',
      count: counts.contratos ?? 0,
    },
    {
      label: 'Herramientas',
      view: 'herramientas',
      icon: 'wrench',
      iconClass: 'text-[#b8860b]',
    },
    {
      label: 'Calculadora hipotecaria',
      view: 'hipoteca',
      icon: 'landmark',
      iconClass: 'text-[#0b7a4b]',
    },
    ...(!isPartnerRestrictedRole || isCaptadorRole
      ? [
          {
            label: 'Juego ¿QUÉ ME DIRÁ?',
            view: 'que-me-dira' as AppView,
            icon: 'trophy' as AccountIconKey,
            iconClass: 'text-[#ea580c]',
          },
        ]
      : []),
    ...(!isPartnerRestrictedRole && canAccessVerifier
      ? [
          {
            label: 'Verificador',
            view: 'verificador' as AppView,
            icon: 'shield-check' as AccountIconKey,
            iconClass: 'text-[#0b7a4b]',
          },
        ]
      : []),
    ...(canAccessCrm
      ? [
          {
            label: crmLabel,
            view: (isVerifierRole ? 'verificador' : 'crm') as AppView,
            icon: 'users' as AccountIconKey,
            iconClass: 'text-[#7c3aed]',
          },
        ]
      : []),
    ...(userInfo?.roleLabel === 'Inmobiliaria' || isAdmin
      ? [
          {
            label: 'Microsite y plantilla de agencia',
            view: 'microsite-panel' as AppView,
            icon: 'store' as AccountIconKey,
            iconClass: 'text-[#b45309]',
          },
        ]
      : []),
    ...(isOwnerRole ||
    userInfo?.roleLabel === 'Inmobiliaria' ||
    isCaptadorRole
      ? [
          {
            label: 'Mis anuncios',
            view: 'mis-propiedades' as AppView,
            icon: 'building' as AccountIconKey,
            iconClass: 'text-[#0e7490]',
          },
        ]
      : []),
    ...(isAdmin && isCentralRole
      ? [
          {
            label: 'Mis anuncios (Admin)',
            view: 'mis-propiedades' as AppView,
            icon: 'building' as AccountIconKey,
            iconClass: 'text-[#0e7490]',
          },
          {
            label: 'Prueba gratis (Admin)',
            view: 'prueba-gratis' as AppView,
            icon: 'sparkles' as AccountIconKey,
            iconClass: 'text-[#b45309]',
          },
        ]
      : []),
  ];

  // Soporte y ayuda (en Columna 3 junto a Guías y recursos)
  const accountSupportItems: AccountMenuItem[] = [
    {
      label: 'Soporte · Mis tickets',
      view: 'tickets',
      icon: 'ticket',
      iconClass: 'text-[#0284c7]',
      count: counts.tickets ?? 0,
      showZeroCount: true,
    },
    { label: 'Contactar', view: 'contactar', icon: 'mail', iconClass: 'text-[#0284c7]' },
    {
      label: 'FAQS de aplicacion',
      view: 'faq-app',
      icon: 'help-circle',
      iconClass: 'text-[#4f46e5]',
      count: APP_FAQ_ITEMS.length,
    },
    {
      label: 'Recorridos y guías de ayuda',
      view: 'recorridos',
      icon: 'compass',
      iconClass: 'text-[#0b7a4b]',
      count: toursCount,
    },
  ];

  const utilityMenuItems: {
    label: string;
    view: AppView;
    icon: AccountIconKey;
    iconClass: string;
    count?: number;
    accent?: 'emerald' | 'blue';
  }[] = [
    {
      label: 'Certificado de Solvencia',
      view: 'certificado',
      icon: 'award',
      iconClass: 'text-[#059669]',
      accent: 'emerald',
    },
    {
      label: 'Historia de…',
      view: 'historia',
      icon: 'landmark',
      iconClass: 'text-[#0073b7]',
      accent: 'blue',
    },
    {
      label: 'FAQ´S inmobiliarias',
      view: 'faq',
      icon: 'file-question',
      iconClass: 'text-[#2563eb]',
      count: 44,
      accent: 'blue',
    },
    {
      label: 'Blogs inmobiliarios',
      view: 'blogs',
      icon: 'newspaper',
      iconClass: 'text-[#0f766e]',
      count: 17,
      accent: 'emerald',
    },
    ...(legalAiEnabled
      ? [
          {
            label: 'Asesoría jurídica (IA)',
            view: 'asesoria-ia' as AppView,
            icon: 'scale' as AccountIconKey,
            iconClass: 'text-[#4338ca]',
            count: 2,
          },
        ]
      : []),
  ];

  const listMenuItems: {
    label: string;
    view: AppView;
    icon: AccountIconKey;
    iconClass: string;
    count?: number;
  }[] = [
    { label: 'Favoritos', view: 'favoritos', icon: 'heart', iconClass: 'text-rose-500', count: favoritesCount },
    { label: 'Contactados', view: 'contactados', icon: 'phone-call', iconClass: 'text-[#0f172a]', count: counts.contacted },
    { label: 'No contesta', view: 'no-contesta', icon: 'phone-missed', iconClass: 'text-amber-500', count: counts.noAnswer ?? 0 },
    { label: 'Descartados', view: 'descartados', icon: 'trash', iconClass: 'text-slate-600', count: counts.discarded },
    {
      label: 'No disponibles',
      view: 'no-disponibles',
      icon: 'ban',
      iconClass: 'text-purple-600',
      count: counts.unavailable,
    },
    { label: 'Me rechaza', view: 'me-rechaza', icon: 'user-x', iconClass: 'text-red-600', count: counts.rejected ?? 0 },
    { label: 'Alquilados', view: 'alquilados', icon: 'home', iconClass: 'text-emerald-700', count: counts.rented },
    {
      label: 'Son inmobiliaria/s encubiertas',
      view: 'inmobiliarias-encubiertas',
      icon: 'shield-alert',
      iconClass: 'text-[#7c2d12]',
      count: counts.hiddenAgencies ?? 0,
    },
  ];

  return (
    <div data-host-sticky-header="true" className="sticky top-0 z-30 print:hidden">
      <header ref={headerBarRef} className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex min-h-14 w-full max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-2.5 py-1.5 sm:flex-nowrap sm:gap-x-2 sm:px-3.5 lg:gap-x-3 lg:px-5 xl:gap-x-4">
          {/* Left group: Brand logo + Buscar */}
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5 lg:gap-4">
            <button
              type="button"
              onClick={() => handleSelect('inicio')}
              aria-label="Ir al inicio de RastreaPisos"
              className="flex shrink-0 items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2342]"
            >
              <img
                src="/assets/aistudio/image_99db041c.png"
                alt="RastreaPisos"
                className="h-7 w-auto object-contain lg:h-8 xl:h-9"
              />
            </button>

            <nav
              aria-label="Navegación principal"
              className="hidden shrink-0 items-center gap-0.5 md:flex lg:gap-1.5"
            >
              {canSeeInicioInfoMenu ? (
                <div className="relative" ref={inicioDropdownRef}>
                  <button
                    type="button"
                    data-testid="nav-inicio-btn"
                    aria-expanded={inicioMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      setInicioMenuOpen((prev) => !prev);
                      setMenuOpen(false);
                    }}
                    className={`group rp-tactile-btn inline-flex items-center gap-1 rounded-lg px-2 py-1.5 whitespace-nowrap text-[13px] font-semibold lg:px-2.5 lg:text-sm ${
                      isPremiumOrAdmin ? 'ring-1 ring-amber-400/50' : ''
                    } ${
                      currentView === 'inicio' ||
                      currentView === 'que-es' ||
                      currentView === 'como-funciona' ||
                      currentView === 'faq-rastreapisos' ||
                      currentView === 'colaboradores' ||
                      currentView === 'equipo' ||
                      currentView === 'equipo-valencia' ||
                      currentView === 'clientes-satisfechos' ||
                      currentView === 'historia-rastreapisos' ||
                      currentView === 'alquiler-cerca'
                        ? 'bg-[#fff1ee] text-[#ff4d36] hover:bg-[#ff4d36] hover:text-white'
                        : 'text-[#4f6278] hover:bg-[#ff4d36] hover:text-white'
                    }`}
                  >
                    <span>Inicio</span>
                    <span
                      aria-hidden="true"
                      className={`inline-block text-[10px] text-[#ff4d36] transition-all duration-150 group-hover:text-white ${
                        inicioMenuOpen ? 'rotate-180' : ''
                      }`}
                    >
                      ▼
                    </span>
                  </button>

                  {inicioMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Secciones de Inicio y RastreaPisos"
                      data-testid="inicio-dropdown-menu"
                      className={`rp-menu-spring-left absolute left-0 z-50 mt-2.5 max-h-[calc(100dvh-88px)] w-[min(calc(100dvw-2rem),348px)] overflow-y-auto rounded-2xl border bg-white shadow-2xl ${
                        isPremiumOrAdmin ? 'border-amber-300/70' : 'border-[#e2e8f0]'
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className={
                          isPremiumOrAdmin
                            ? 'rp-gold-bar h-1 w-full'
                            : 'rp-shimmer-bar h-1 w-full'
                        }
                      />
                      <div className="flex items-center justify-between gap-2 border-b border-[#eef2f6] bg-[#f8fafc] px-3.5 py-2">
                        <p className="text-[10.5px] font-extrabold tracking-wide text-[#06143d] uppercase">
                          Inicio · RastreaPisos
                        </p>
                        {isPremiumOrAdmin && (
                          <span className="rp-premium-badge inline-flex items-center rounded bg-gradient-to-r from-amber-500 to-orange-500 px-1.5 py-0.5 text-[9.5px] font-extrabold tracking-wide text-white">
                            {isAdmin && !activeSwitchOptForInicio ? 'ADMIN' : 'PREMIUM'}
                          </span>
                        )}
                      </div>

                      <div className="border-b border-[#eef2f6] bg-white px-2.5 pt-2.5 pb-2">
                        <button
                          role="menuitem"
                          type="button"
                          data-testid="inicio-menu-inicio"
                          onClick={() => handleSelect('inicio')}
                          className={`rp-menu-item flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-extrabold ${
                            currentView === 'inicio'
                              ? 'border-[#06143d] bg-[#06143d] text-white'
                              : 'border-[#ffd8d1] bg-[#fff5f3] text-[#06143d] hover:border-[#ff4d36] hover:bg-[#ff4d36] hover:text-white'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <AccountHubIcon name="home" className="h-4 w-4 shrink-0" />
                            <span className="truncate">Ir a Inicio · Portada</span>
                          </span>
                          <span className="shrink-0 text-xs font-black">→</span>
                        </button>
                      </div>

                      <div className="space-y-0.5 p-2.5">
                        {inicioInfoItems.map((item, idx) => {
                          const isActive = currentView === item.view;
                          return (
                            <button
                              key={item.view}
                              role="menuitem"
                              type="button"
                              data-testid={`inicio-menu-${item.view}`}
                              onClick={() => handleSelect(item.view)}
                              style={{ ['--rp-i' as string]: idx }}
                              className={`rp-row-stagger rp-menu-item group flex w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left ${
                                isActive
                                  ? 'bg-[#06143d] text-white'
                                  : 'text-[#06143d] hover:bg-[#f4f7fc]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                    isActive ? 'bg-white/15 text-white' : `${item.badgeBg} ${item.iconClass}`
                                  }`}
                                >
                                  <AccountHubIcon name={item.icon} className="h-4 w-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-[12.5px] font-bold leading-tight">
                                    {item.label}
                                  </span>
                                  <span
                                    className={`block truncate text-[10.5px] leading-tight ${
                                      isActive ? 'text-white/75' : 'text-[#64748b]'
                                    }`}
                                  >
                                    {item.description}
                                  </span>
                                </span>
                              </span>
                              {typeof item.count === 'number' && (
                                <span
                                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                                    isActive
                                      ? 'bg-white/20 text-white'
                                      : 'bg-[#eef2f6] text-[#475569]'
                                  }`}
                                >
                                  {item.count}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  data-testid="nav-inicio-btn"
                  onClick={() => handleSelect('inicio')}
                  className={`rounded-lg px-2 py-1.5 whitespace-nowrap text-[13px] font-semibold transition-all lg:px-2.5 lg:text-sm ${
                    currentView === 'inicio'
                      ? 'bg-[#fff1ee] text-[#ff4d36] hover:bg-[#ff4d36] hover:text-white'
                      : 'text-[#4f6278] hover:bg-[#ff4d36] hover:text-white'
                  }`}
                >
                  Inicio
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSelect('buscar')}
                className={`rounded-lg px-2 py-1.5 whitespace-nowrap text-[13px] font-semibold transition-all lg:px-2.5 lg:text-sm ${
                  currentView === 'buscar'
                    ? 'bg-[#fff1ee] text-[#ff4d36] hover:bg-[#ff4d36] hover:text-white'
                    : 'text-[#4f6278] hover:bg-[#ff4d36] hover:text-white'
                }`}
              >
                Buscar
              </button>
              <button
                type="button"
                data-tour="store-nav"
                onClick={() => handleSelect('tienda')}
                className={`rounded-lg px-2 py-1.5 whitespace-nowrap text-[13px] font-semibold transition-all lg:px-2.5 lg:text-sm ${
                  currentView === 'tienda'
                    ? 'bg-[#fff1ee] text-[#ff4d36] hover:bg-[#ff4d36] hover:text-white'
                    : 'text-[#4f6278] hover:bg-[#ff4d36] hover:text-white'
                }`}
              >
                Tienda
              </button>
              {isAuthenticated && onOpenCart && (
                <button
                  type="button"
                  data-tour="cart-btn"
                  data-testid="header-cart-desktop-btn"
                  onClick={onOpenCart}
                  aria-label={`Abrir carrito (${cartCount} artículos)`}
                  className="relative inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6dee8] bg-white px-2 text-xs font-bold text-[#0f2342] transition-all hover:border-[#ff4d36] hover:bg-[#ff4d36] hover:text-white lg:px-2.5"
                >
                  <ShoppingCart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline">Carrito</span>
                  {cartCount > 0 && (
                    <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ff4d36] px-1 text-[10px] font-extrabold text-white tabular-nums">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}
            </nav>
          </div>

          {/* Center: Last update timestamp (admin) + Premium days countdown */}
          <div className="hidden min-w-0 flex-1 items-center justify-center gap-3 overflow-hidden px-2 xl:flex">
            {lastNewItemsAt && (
              <p
                data-testid="header-last-updated"
                className="truncate whitespace-nowrap rounded-md border border-[#bbf7d0] bg-[#ecfdf5] px-2.5 py-1 text-center text-[11px] font-bold text-[#0b7a4b] tabular-nums"
              >
                ÚLTIMA ACTUALIZACIÓN:{' '}
                {new Date(lastNewItemsAt).toLocaleString('es-ES', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            )}
            {livePremiumLabel && (
              <p className="truncate whitespace-nowrap text-xs font-extrabold tracking-tight text-[#e87a1a] tabular-nums">
                {livePremiumLabel}
              </p>
            )}
          </div>

          {/* Right zone */}
          <div className="flex min-w-0 max-w-full shrink-0 flex-wrap items-center justify-end gap-1.5 sm:flex-nowrap sm:gap-2 lg:gap-2.5">
            {creditsEnabled && isAuthenticated && !isPartnerRestrictedRole && (
              <button
                type="button"
                data-tour="credits-badge"
                onClick={() => handleSelect('tienda')}
                title="Ver saldo de créditos y comprar bonos en la Tienda"
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2 text-xs font-extrabold text-[#92400e] tabular-nums transition-colors hover:bg-[#fef3c7] lg:gap-1.5 lg:px-2.5"
              >
                <Coins className="h-4 w-4 text-[#d97706]" aria-hidden="true" />
                <span>{unlockCredits}</span>
                <span className="hidden 2xl:inline">
                  {unlockCredits === 1 ? 'crédito' : 'créditos'}
                </span>
              </button>
            )}
            {isAuthenticated && onOpenCart && (
              <button
                type="button"
                data-tour="cart-btn-mobile"
                onClick={onOpenCart}
                aria-label={`Abrir carrito (${cartCount} artículos)`}
                className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-2 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36] md:hidden"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Carrito</span>
                {cartCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ff4d36] px-1 text-[11px] font-extrabold text-white tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {isAuthenticated ? (
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 lg:gap-2.5">
                <div className="relative min-w-0" ref={dropdownRef}>
                  <button
                    type="button"
                    data-tour="header-account-menu"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className={`group rp-tactile-btn flex min-w-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[13px] font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2342] lg:gap-1.5 lg:text-sm ${
                      isPremiumOrAdmin ? 'ring-1 ring-amber-400/50' : ''
                    } ${
                      menuOpen
                        ? 'bg-[#ff4d36] text-white'
                        : 'text-[#06143d] hover:bg-[#ff4d36] hover:text-white'
                    }`}
                  >
                    <UserCircle
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        menuOpen
                          ? 'text-white'
                          : 'text-[#0073b7] group-hover:text-white'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="lg:hidden">Cuenta</span>
                    <span className="hidden lg:inline">Mi cuenta</span>
                    {userInfo && (() => {
                      const activeSwitchOption = adminRoleSwitch
                        ? ROLE_SWITCH_OPTIONS.find(
                            (opt) => opt.value === adminRoleSwitch.value
                          ) ?? null
                        : null;
                      const badgeRoleKey =
                        activeSwitchOption?.roleLabel ?? userInfo.roleLabel;
                      const badgeIsPremium =
                        activeSwitchOption?.isPremium ?? userInfo.isPremium;
                      const badgeText =
                        activeSwitchOption?.label ??
                        userInfo.badgeLabel ??
                        (userInfo.planLabel
                          ? `${userInfo.roleLabel} · ${
                              userInfo.isPremium ? 'Premium' : 'Freemium'
                            }`
                          : userInfo.roleLabel);
                      return (
                        <span
                          data-testid="header-account-role-badge"
                          className={`inline-flex max-w-[100px] items-center gap-1 truncate whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold leading-none sm:max-w-[116px] lg:max-w-none lg:text-[11px] ${getRoleBadgeClasses(
                            badgeRoleKey,
                            badgeIsPremium
                          )}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2 ${getRoleDotClass(
                              badgeRoleKey,
                              badgeIsPremium
                            )}`}
                          />
                          <span className="truncate">{badgeText}</span>
                        </span>
                      );
                    })()}
                    <span
                      aria-hidden="true"
                      className={`inline-block text-[10px] transition-all duration-150 ${
                        menuOpen
                          ? 'rotate-180 text-white'
                          : 'text-[#ff4d36] group-hover:text-white'
                      }`}
                    >
                      ▼
                    </span>
                  </button>

                  {menuOpen && (() => {
                    const filteredProfile = accountProfileItems.filter((item) =>
                      matchesMenuQuery(item.label)
                    );
                    const filteredTools = accountToolsItems.filter((item) =>
                      matchesMenuQuery(item.label)
                    );
                    const filteredUtility = utilityMenuItems.filter((item) =>
                      matchesMenuQuery(item.label)
                    );
                    const showGuidesItem =
                      Boolean(onOpenRentalGuides) && matchesMenuQuery('Guías Premium');
                    const filteredSupport = accountSupportItems.filter((item) =>
                      matchesMenuQuery(item.label)
                    );
                    const filteredLists = isPartnerRestrictedRole
                      ? []
                      : listMenuItems.filter((item) => matchesMenuQuery(item.label));
                    const totalMatched =
                      filteredProfile.length +
                      filteredTools.length +
                      filteredUtility.length +
                      (showGuidesItem ? 1 : 0) +
                      filteredSupport.length +
                      filteredLists.length;

                    return (
                    <div
                      role="menu"
                      aria-label="Opciones de Mi cuenta"
                      style={{
                        top: `${dropdownTop}px`,
                        maxHeight: `calc(100dvh - ${dropdownTop + 12}px)`,
                      }}
                      className={`rp-menu-spring-in fixed right-2 left-2 z-50 overflow-hidden overflow-y-auto rounded-2xl border bg-white shadow-2xl sm:right-4 sm:left-4 lg:right-[clamp(1rem,2vw,2rem)] lg:left-[clamp(1rem,2vw,2rem)] ${
                        isPremiumOrAdmin ? 'border-amber-300/70' : 'border-[#e2e8f0]'
                      } ${
                        isPartnerRestrictedRole
                          ? 'lg:ml-auto lg:w-[min(calc(100%-2rem),900px)] lg:left-auto'
                          : 'w-auto'
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className={`sticky top-0 z-10 h-1 w-full ${
                          isPremiumOrAdmin ? 'rp-gold-bar' : 'rp-shimmer-bar'
                        }`}
                      />
                      {userInfo && (() => {
                        const activeSwitchOption = adminRoleSwitch
                          ? ROLE_SWITCH_OPTIONS.find(
                              (opt) => opt.value === adminRoleSwitch.value
                            ) ?? null
                          : null;
                        const headerRoleKey =
                          activeSwitchOption?.roleLabel ?? userInfo.roleLabel;
                        const headerIsPremium =
                          activeSwitchOption?.isPremium ?? userInfo.isPremium;
                        const headerRoleText =
                          activeSwitchOption?.label ??
                          userInfo.badgeLabel ??
                          (userInfo.planLabel
                            ? `${userInfo.roleLabel} · ${userInfo.planLabel}`
                            : userInfo.roleLabel);
                        return (
                          <div className="border-b border-[#eef2f6] bg-[#f8fafc] px-3 py-1.5 text-[10.5px] text-[#4f6278] sm:px-4 sm:py-2 sm:text-[11px]">
                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                              <p className="min-w-0 truncate text-[#06143d]">
                                {(() => {
                                  const first = (userInfo.displayName || '').trim().split(/\s+/)[0] || '';
                                  const cleanFirst =
                                    first && !first.includes('@')
                                      ? first.charAt(0).toUpperCase() + first.slice(1)
                                      : '';
                                  return cleanFirst ? (
                                    <>
                                      <span className="font-extrabold text-[#ff5a1f]">
                                        ¡Bienvenid@ {cleanFirst}!
                                      </span>{' '}
                                      <span className="text-[#64748b]">· {userInfo.displayName}</span>
                                    </>
                                  ) : (
                                    <>
                                      <span className="font-bold">USUARIO:</span>{' '}
                                      {userInfo.displayName}
                                    </>
                                  );
                                })()}
                              </p>
                              <span
                                className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 font-extrabold ${
                                  headerIsPremium || headerRoleKey === 'Central'
                                    ? 'rp-premium-badge bg-amber-50/90'
                                    : ''
                                } ${getRoleTextClass(
                                  headerRoleKey,
                                  headerIsPremium
                                )}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${getRoleDotClass(
                                    headerRoleKey,
                                    headerIsPremium
                                  )}`}
                                />
                                <span>{headerRoleText}</span>
                              </span>
                            </div>
                            <p className="truncate">{userInfo.email}</p>
                          </div>
                        );
                      })()}

                      <div className="flex flex-wrap items-center gap-2 border-b border-[#eef2f6] bg-white px-2.5 pt-2 pb-2 sm:px-3">
                        <button
                          role="menuitem"
                          type="button"
                          data-testid="account-menu-mi-cuenta"
                          onClick={() => handleSelect('mi-cuenta')}
                          className={`rp-menu-item flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-extrabold sm:text-[13px] ${
                            currentView === 'mi-cuenta'
                              ? 'border-[#06143d] bg-[#06143d] text-white'
                              : 'border-[#bfdbfe] bg-[#eff6ff] text-[#06143d] hover:border-[#06143d] hover:bg-[#06143d] hover:text-white'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">Abrir Mi cuenta · Todas las secciones</span>
                          </span>
                          <span className="shrink-0 text-xs font-black">→</span>
                        </button>

                        <div className="relative w-full sm:w-[260px]">
                          <Search
                            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]"
                            aria-hidden="true"
                          />
                          <input
                            type="text"
                            value={accountMenuQuery}
                            onChange={(e) => setAccountMenuQuery(e.target.value)}
                            data-testid="account-menu-search"
                            aria-label="Buscar sección en Mi cuenta"
                            placeholder="Buscar sección… (contratos, facturas)"
                            className="rp-auth-input h-9 w-full rounded-xl border border-[#d6dee8] bg-[#f8fafc] pl-8 pr-7 text-xs font-medium text-[#06143d] placeholder:text-[#94a3b8] focus:bg-white focus:outline-none"
                          />
                          {accountMenuQuery && (
                            <button
                              type="button"
                              onClick={() => setAccountMenuQuery('')}
                              aria-label="Limpiar búsqueda de menú"
                              className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#64748b] hover:bg-[#e2e8f0] hover:text-[#06143d]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {totalMatched === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <p className="text-sm font-bold text-[#06143d]">
                            Sin secciones que coincidan con «{accountMenuQuery}»
                          </p>
                          <button
                            type="button"
                            onClick={() => setAccountMenuQuery('')}
                            className="mt-2 rounded-lg border border-[#d6dee8] bg-white px-3 py-1.5 text-xs font-bold text-[#ff4d36] hover:border-[#ff4d36] hover:bg-[#fff5f3]"
                          >
                            Ver todas las secciones
                          </button>
                        </div>
                      ) : (
                      <div
                        className={`p-2.5 sm:p-3.5 ${
                          isPartnerRestrictedRole
                            ? 'grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-3'
                            : 'grid grid-cols-1 gap-y-3 sm:grid-cols-2 sm:gap-x-3 lg:grid-cols-4 lg:gap-3'
                        }`}
                      >
                        {/* Columna 1: Mi cuenta */}
                        <div
                          style={{ ['--rp-col' as string]: 0 }}
                          className="rp-col-stagger min-w-0 sm:border-r sm:border-[#eef2f6] sm:pr-2.5"
                        >
                          <p className="flex items-center gap-1.5 px-1.5 pb-1.5 text-[9.5px] font-extrabold tracking-wide text-[#64748b] uppercase sm:px-2 sm:text-[10px]">
                            <UserCircle className="h-3 w-3 text-[#0073b7]" aria-hidden="true" />
                            <span>Mi cuenta</span>
                          </p>
                          <div className="space-y-0.5">
                            {filteredProfile.map((item) => (
                              <button
                                key={item.view}
                                role="menuitem"
                                type="button"
                                data-testid={`account-menu-${item.view}`}
                                onClick={() => handleSelect(item.view)}
                                className={`rp-menu-item group flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1.5 text-left text-[11px] leading-tight font-bold sm:px-2 sm:text-[12px] ${
                                  currentView === item.view
                                    ? 'bg-[#ff4d36] text-white'
                                    : 'text-[#06143d] hover:bg-[#06143d] hover:text-white'
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-1.5 leading-tight">
                                  <AccountHubIcon
                                    name={item.icon}
                                    className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                                      currentView === item.view
                                        ? 'text-white'
                                        : `${item.iconClass} group-hover:text-white`
                                    }`}
                                  />
                                  <span className="min-w-0 break-words leading-tight">
                                    {item.label}
                                  </span>
                                </span>
                                {typeof item.count === 'number' &&
                                  (item.showZeroCount || item.count > 0) && (
                                    <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums group-hover:bg-white/20 group-hover:text-white sm:px-1.5 sm:text-[10px]">
                                      {item.count}
                                    </span>
                                  )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Columna 2: Gestión y herramientas */}
                        <div
                          style={{ ['--rp-col' as string]: 1 }}
                          className="rp-col-stagger min-w-0 border-t border-[#eef2f6] pt-2 sm:border-t-0 sm:pt-0 lg:border-r lg:border-[#eef2f6] lg:pr-2.5"
                        >
                          <p className="flex items-center gap-1.5 px-1.5 pb-1.5 text-[9.5px] font-extrabold tracking-wide text-[#64748b] uppercase sm:px-2 sm:text-[10px]">
                            <AccountHubIcon name="wrench" className="h-3 w-3 text-[#b8860b]" />
                            <span>Gestión y herramientas</span>
                          </p>
                          <div className="space-y-0.5">
                            {filteredTools.map((item) => (
                              <button
                                key={`${item.view}-${item.label}`}
                                role="menuitem"
                                type="button"
                                data-testid={`account-menu-${item.view}`}
                                onClick={() => handleSelect(item.view)}
                                className={`rp-menu-item group flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1.5 text-left text-[11px] leading-tight font-bold sm:px-2 sm:text-[12px] ${
                                  currentView === item.view
                                    ? 'bg-[#b45309] text-white'
                                    : 'text-[#06143d] hover:bg-[#b45309] hover:text-white'
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-1.5 leading-tight">
                                  <AccountHubIcon
                                    name={item.icon}
                                    className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                                      currentView === item.view
                                        ? 'text-white'
                                        : `${item.iconClass} group-hover:text-white`
                                    }`}
                                  />
                                  <span className="min-w-0 break-words leading-tight">
                                    {item.label}
                                  </span>
                                </span>
                                {typeof item.count === 'number' &&
                                  (item.showZeroCount || item.count > 0) && (
                                    <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums group-hover:bg-white/20 group-hover:text-white sm:px-1.5 sm:text-[10px]">
                                      {item.count}
                                    </span>
                                  )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Columna 3: Guías y ayuda */}
                        <div
                          style={{ ['--rp-col' as string]: 2 }}
                          className={`rp-col-stagger min-w-0 ${
                            isPartnerRestrictedRole
                              ? 'sm:border-l sm:border-[#eef2f6] sm:pl-2.5'
                              : 'border-t border-[#eef2f6] pt-2 sm:border-r sm:pr-2.5 lg:border-t-0 lg:pt-0'
                          }`}
                        >
                          <p className="flex items-center gap-1.5 px-1.5 pb-1.5 text-[9.5px] font-extrabold tracking-wide text-[#64748b] uppercase sm:px-2 sm:text-[10px]">
                            <AccountHubIcon name="book-open" className="h-3 w-3 text-[#059669]" />
                            <span>Guías y ayuda</span>
                          </p>
                          <div className="space-y-0.5">
                            {filteredUtility.map((item) => (
                              <button
                                key={item.view}
                                role="menuitem"
                                type="button"
                                data-testid={`account-menu-${item.view}`}
                                onClick={() => handleSelect(item.view)}
                                className={`rp-menu-item group flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1.5 text-left text-[11px] leading-tight font-bold sm:px-2 sm:text-[12px] ${
                                  currentView === item.view
                                    ? item.accent === 'emerald'
                                      ? 'bg-[#0b7a4b] text-white'
                                      : 'bg-[#0073b7] text-white'
                                    : 'text-[#06143d] hover:bg-[#0073b7] hover:text-white'
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-1.5 leading-tight">
                                  <AccountHubIcon
                                    name={item.icon}
                                    className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                                      currentView === item.view
                                        ? 'text-white'
                                        : `${item.iconClass} group-hover:text-white`
                                    }`}
                                  />
                                  <span className="min-w-0 break-words leading-tight">
                                    {item.label}
                                  </span>
                                </span>
                                {typeof item.count === 'number' && (
                                  <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums group-hover:bg-white/20 group-hover:text-white sm:px-1.5 sm:text-[10px]">
                                    {item.count}
                                  </span>
                                )}
                              </button>
                            ))}
                            {showGuidesItem && onOpenRentalGuides && (
                              <button
                                role="menuitem"
                                type="button"
                                data-testid="account-menu-guides-btn"
                                onClick={() => {
                                  setMenuOpen(false);
                                  onOpenRentalGuides();
                                }}
                                className={`rp-menu-item group flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1.5 text-left text-[11px] leading-tight font-bold sm:px-2 sm:text-[12px] ${
                                  currentView === 'guias'
                                    ? 'bg-[#ff4d36] text-white'
                                    : 'text-[#06143d] hover:bg-[#ff4d36] hover:text-white'
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-1.5 leading-tight">
                                  <AccountHubIcon
                                    name="book-open"
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      currentView === 'guias'
                                        ? 'text-white'
                                        : 'text-[#ff4d36] group-hover:text-white'
                                    }`}
                                  />
                                  <span className="min-w-0 break-words leading-tight">
                                    Guías Premium
                                  </span>
                                </span>
                                <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums group-hover:bg-white/20 group-hover:text-white sm:px-1.5 sm:text-[10px]">
                                  {PROPERTY_GUIDES_CATALOG.length}
                                </span>
                              </button>
                            )}
                            {filteredSupport.map((item) => (
                              <button
                                key={item.view}
                                role="menuitem"
                                type="button"
                                data-testid={`account-menu-${item.view}`}
                                onClick={() => handleSelect(item.view)}
                                className={`rp-menu-item group flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1.5 text-left text-[11px] leading-tight font-bold sm:px-2 sm:text-[12px] ${
                                  currentView === item.view
                                    ? 'bg-[#0284c7] text-white'
                                    : 'text-[#06143d] hover:bg-[#0284c7] hover:text-white'
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-1.5 leading-tight">
                                  <AccountHubIcon
                                    name={item.icon}
                                    className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                                      currentView === item.view
                                        ? 'text-white'
                                        : `${item.iconClass} group-hover:text-white`
                                    }`}
                                  />
                                  <span className="min-w-0 break-words leading-tight">
                                    {item.label}
                                  </span>
                                </span>
                                {typeof item.count === 'number' &&
                                  (item.showZeroCount || item.count > 0) && (
                                    <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums group-hover:bg-white/20 group-hover:text-white sm:px-1.5 sm:text-[10px]">
                                      {item.count}
                                    </span>
                                  )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Columna 4: Mis listas */}
                        {!isPartnerRestrictedRole && (
                          <div
                            style={{ ['--rp-col' as string]: 3 }}
                            className="rp-col-stagger min-w-0 border-t border-[#eef2f6] pt-2 lg:border-t-0 lg:pt-0"
                          >
                            <p className="flex items-center gap-1.5 px-1.5 pb-1.5 text-[9.5px] font-extrabold tracking-wide text-[#64748b] uppercase sm:px-2 sm:text-[10px]">
                              <AccountHubIcon name="heart" className="h-3 w-3 text-rose-500" />
                              <span>Mis listas</span>
                            </p>
                            <div className="space-y-0.5">
                              {filteredLists.map((item) => (
                                <button
                                  key={item.view}
                                  role="menuitem"
                                  type="button"
                                  onClick={() => handleSelect(item.view)}
                                  className={`rp-menu-item group flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1.5 text-left text-[11px] leading-tight font-bold sm:px-2 sm:text-[12px] ${
                                    currentView === item.view
                                      ? 'bg-[#ff4d36] text-white'
                                      : 'text-[#06143d] hover:bg-[#ff4d36] hover:text-white'
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-1.5 leading-tight">
                                    <AccountHubIcon
                                      name={item.icon}
                                      className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                                        currentView === item.view
                                          ? 'text-white'
                                          : `${item.iconClass} group-hover:text-white`
                                      }`}
                                    />
                                    <span className="min-w-0 break-words leading-tight">
                                      {item.label}
                                    </span>
                                  </span>
                                  {typeof item.count === 'number' &&
                                    item.count > 0 && (
                                      <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums group-hover:bg-white/20 group-hover:text-white sm:px-1.5 sm:text-[10px]">
                                        {item.count}
                                      </span>
                                    )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      )}

                      {!isPartnerRestrictedRole && (
                        <div className="flex items-center justify-end border-t border-[#eef2f6] bg-[#f8fafc] px-3 py-1.5 sm:py-2">
                          <button
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              onLogout();
                            }}
                            className="rp-tactile-btn rounded-lg px-2.5 py-1 text-[11.5px] font-bold text-[#64748b] hover:bg-[#06143d] hover:text-white sm:text-xs"
                          >
                            Cerrar sesión
                          </button>
                        </div>
                      )}
                    </div>
                    );
                  })()}
                </div>

                <LanguageSwitcher />

                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Cerrar sesión y salir"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6dee8] bg-white px-2 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36] xl:px-3"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">Salir</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-3">
                <LanguageSwitcher />
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="rp-tactile-btn whitespace-nowrap rounded-lg px-2 py-1 text-sm font-bold text-[#06143d] hover:bg-[#fff4ee] hover:text-[#ff5a1f]"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="rp-cta-shine rp-tactile-btn hidden h-9 items-center rounded-lg bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] px-4 text-xs font-extrabold text-white shadow-[0_6px_16px_-6px_rgba(255,90,31,0.65)] whitespace-nowrap sm:inline-flex"
                >
                  Crear cuenta
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Clean navy title band — rotating headline on Inicio & Buscar + full tour button */}
      <div className="bg-[#06143d] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-1.5 px-3 py-2 text-center sm:px-5">
          {(() => {
            const bannerTitle = usesRotatingBanner
              ? BUSCAR_BANNER_PHRASES[bannerPhraseIdx]
              : currentView === 'perfil' && !isAdmin
              ? 'Perfil de usuario'
              : currentView === 'facturas' && isPartnerRestrictedRole
              ? 'Cobros'
              : currentView === 'visitas'
              ? 'Calendario de citas'
              : currentView === 'crm'
              ? crmLabel
              : VIEW_TITLES[currentView];
            if (!bannerTitle) return null;
            return (
              <p
                key={usesRotatingBanner ? `rotating-${bannerPhraseIdx}` : currentView}
                data-testid="header-banner-title"
                className={
                  usesRotatingBanner
                    ? 'text-center font-display text-[15px] leading-tight font-extrabold tracking-tight text-white transition-opacity duration-300 sm:text-[18px] md:text-[20px] lg:text-[22px]'
                    : 'text-center text-xs font-semibold sm:text-[13px]'
                }
              >
                {bannerTitle}
              </p>
            );
          })()}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                data-testid="mobile-faq-btn"
                onClick={() => handleSelect('faq')}
                className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-md border border-white/25 bg-white/10 px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-white/20 md:hidden"
              >
                <span>FAQ / Blogs</span>
              </button>
            )}
            {onOpenFullTour && (
              <button
                type="button"
                data-testid="header-full-tour-btn"
                onClick={onOpenFullTour}
                title="Abrir el recorrido completo paso a paso de toda la app"
                className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0b7a4b] px-2.5 text-[11px] font-extrabold text-white shadow-sm transition-colors hover:bg-[#0e935b]"
              >
                <Play className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                <span>Ver recorrido completo</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Admin-only preview strip — never rendered for visitors or regular registered users */}
      {adminRoleSwitch && (() => {
        const activeOption =
          ROLE_SWITCH_OPTIONS.find((opt) => opt.value === adminRoleSwitch.value) ??
          ROLE_SWITCH_OPTIONS[0];
        return (
          <div
            data-testid="admin-preview-bar"
            className="border-t border-white/10 bg-[#0b1f4d] text-white"
          >
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 px-3 py-1.5 sm:px-5">
              <div className="relative flex flex-wrap items-center justify-center gap-2" ref={roleSwitchRef}>
                <span
                  id="admin-view-as-label"
                  title="Solo visible para cuentas de administrador. Los usuarios registrados nunca ven esta barra."
                  className="whitespace-nowrap text-[11px] font-bold tracking-wide text-[#fde68a] uppercase"
                >
                  Solo admin · Ver como:
                </span>
                <button
                  id="admin-view-as-select"
                  type="button"
                  data-testid="admin-view-as-trigger"
                  aria-labelledby="admin-view-as-label admin-view-as-select"
                  aria-haspopup="listbox"
                  aria-expanded={roleSwitchOpen}
                  onClick={() => setRoleSwitchOpen((prev) => !prev)}
                  className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md border px-2 text-xs font-extrabold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${getRoleBadgeClasses(
                    activeOption.roleLabel,
                    activeOption.isPremium
                  )}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${getRoleDotClass(
                      activeOption.roleLabel,
                      activeOption.isPremium
                    )}`}
                  />
                  <span>{activeOption.label}</span>
                  <span
                    aria-hidden="true"
                    className={`ml-0.5 inline-block text-[9px] leading-none transition-transform duration-150 ${
                      roleSwitchOpen ? 'rotate-180' : ''
                    }`}
                  >
                    ▼
                  </span>
                </button>
                {activeOption.role !== 'central' && (
                  <button
                    type="button"
                    data-testid="admin-return-to-central-btn"
                    onClick={() => {
                      setRoleSwitchOpen(false);
                      adminRoleSwitch.onChange('central', 'premium');
                    }}
                    className="inline-flex h-7 items-center whitespace-nowrap rounded-md border border-white/25 bg-white/10 px-2.5 text-[11px] font-extrabold text-white transition-colors hover:bg-white/20"
                  >
                    Volver a Admin
                  </button>
                )}
                {onPreviewFiltersOnboarding && (
                  <button
                    type="button"
                    data-testid="header-preview-filters-onboarding-btn"
                    onClick={() => {
                      setRoleSwitchOpen(false);
                      setMenuOpen(false);
                      onPreviewFiltersOnboarding();
                    }}
                    title="Abrir vista previa de la pantalla inicial de guardar filtros"
                    className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-md border border-[#fde68a]/60 bg-[#f59e0b]/20 px-2.5 text-[11px] font-extrabold text-[#fef3c7] transition-all hover:border-[#f59e0b] hover:bg-[#f59e0b] hover:text-[#06143d]"
                  >
                    <span>Ver filtros iniciales</span>
                  </button>
                )}
                {roleSwitchOpen && (
                  <div
                    role="listbox"
                    aria-labelledby="admin-view-as-label"
                    data-testid="admin-view-as-listbox"
                    className="absolute top-full left-1/2 z-50 mt-1.5 max-h-[65dvh] w-52 max-w-[calc(100dvw-1.5rem)] -translate-x-1/2 overflow-y-auto rounded-xl border border-[#e2e8f0] bg-white p-1.5 text-left shadow-xl sm:left-0 sm:translate-x-0"
                  >
                    {ROLE_SWITCH_OPTIONS.map((opt) => {
                      const isSelected = opt.value === activeOption.value;
                      return (
                        <button
                          key={opt.value}
                          role="option"
                          aria-selected={isSelected}
                          type="button"
                          data-value={opt.value}
                          data-testid={`admin-view-as-option-${opt.value}`}
                          onClick={() => {
                            setRoleSwitchOpen(false);
                            adminRoleSwitch.onChange(opt.role, opt.plan);
                          }}
                          className={`mb-1 flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition-all last:mb-0 ${getRoleBadgeClasses(
                            opt.roleLabel,
                            opt.isPremium
                          )} ${
                            isSelected
                              ? 'ring-2 ring-[#0f2342]/35 shadow-sm'
                              : 'hover:scale-[1.01] hover:ring-2 hover:ring-[#0f2342]/20 hover:brightness-90'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 shrink-0 rounded-full ${getRoleDotClass(
                                opt.roleLabel,
                                opt.isPremium
                              )}`}
                            />
                            <span>{opt.label}</span>
                          </span>
                          {isSelected && (
                            <span aria-hidden="true" className="text-[11px] font-black">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Show admin last update date or orange enjoyment countdown on narrow/laptop widths */}
      {lastNewItemsAt && (
        <div className="border-b border-[#bbf7d0] bg-[#ecfdf5] px-3 py-1 text-center xl:hidden">
          <p
            data-testid="header-last-updated-compact"
            className="text-[11px] font-bold tracking-tight text-[#0b7a4b] tabular-nums"
          >
            ÚLTIMA ACTUALIZACIÓN:{' '}
            {new Date(lastNewItemsAt).toLocaleString('es-ES', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      )}
      {livePremiumLabel && (
        <div className="border-b border-[#fed7aa] bg-[#fff7ed] px-3 py-1 text-center xl:hidden">
          <p className="text-xs font-extrabold tracking-tight text-[#e87a1a] tabular-nums">
            {livePremiumLabel}
          </p>
        </div>
      )}
    </div>
  );
}
