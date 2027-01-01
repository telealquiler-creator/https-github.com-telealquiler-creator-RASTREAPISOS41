import { AppView } from '../types';

export type AccountSectionGroupId = 'gestion' | 'cuenta' | 'listas' | 'guias' | 'rol';

export type AccountIconKey =
  | 'layout-grid'
  | 'search'
  | 'user'
  | 'bookmark'
  | 'bell'
  | 'trophy'
  | 'receipt'
  | 'calendar'
  | 'store'
  | 'shield-check'
  | 'users'
  | 'building'
  | 'sparkles'
  | 'mail'
  | 'help-circle'
  | 'compass'
  | 'award'
  | 'landmark'
  | 'file-question'
  | 'newspaper'
  | 'scale'
  | 'book-open'
  | 'heart'
  | 'phone-call'
  | 'phone-missed'
  | 'trash'
  | 'ban'
  | 'user-x'
  | 'home'
  | 'shield-alert'
  | 'message-square'
  | 'briefcase'
  | 'bar-chart'
  | 'ticket'
  | 'wrench'
  | 'file-signature';

export interface AccountSectionItem {
  view: AppView;
  label: string;
  shortLabel?: string;
  description: string;
  group: AccountSectionGroupId;
  icon: AccountIconKey;
  /** Tailwind classes for the colored icon pill inside the hub and menu. */
  iconClass: string;
  badgeCount?: number;
  showZeroCount?: boolean;
  requiresAuth?: boolean;
  accent?: 'emerald' | 'blue' | 'rose';
}

export interface AccountSectionContext {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCentralRole: boolean;
  isVerifierRole: boolean;
  isCaptadorRole: boolean;
  isOwnerRole: boolean;
  isRealEstateRole?: boolean;
  isPartnerRestrictedRole: boolean;
  canAccessVerifier: boolean;
  canAccessCrm: boolean;
  crmLabel: string;
  legalAiEnabled: boolean;
  guidesCount: number;
  appFaqCount: number;
  toursCount: number;
  favoritesCount: number;
  visitsCount: number;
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
}

export interface AccountSectionGroup {
  id: AccountSectionGroupId;
  title: string;
  subtitle: string;
  items: AccountSectionItem[];
}

export function buildAccountHubGroups(ctx: AccountSectionContext): AccountSectionGroup[] {
  const gestionItems: AccountSectionItem[] = [
    {
      view: 'buscar',
      label: 'Buscar anuncios',
      description: 'Explora el catálogo completo en Lista 1, Lista 2 o Mapa con filtros avanzados.',
      group: 'gestion',
      icon: 'search',
      iconClass: 'bg-[#0f2342] text-white',
    },
    {
      view: 'filtros-preferidos',
      label: 'Mis filtros preferidos',
      description: 'Recupera, renombra o aplica en 1 clic tus combinaciones de búsqueda guardadas.',
      group: 'gestion',
      icon: 'bookmark',
      iconClass: 'bg-[#2563eb] text-white',
      badgeCount: ctx.counts.savedFilters ?? 0,
      showZeroCount: true,
      requiresAuth: true,
    },
    ...(!ctx.isPartnerRestrictedRole
      ? [
          {
            view: 'mis-alertas' as AppView,
            label: 'Mis alertas',
            description: 'Configura avisos automáticos para enterarte antes de nuevos anuncios.',
            group: 'gestion' as AccountSectionGroupId,
            icon: 'bell' as AccountIconKey,
            iconClass: 'bg-[#f59e0b] text-white',
            badgeCount: ctx.counts.alerts ?? 0,
            showZeroCount: true,
            requiresAuth: true,
          },
        ]
      : []),
    {
      view: 'visitas',
      label: 'Calendario de citas',
      description: 'Autoagenda, disponibilidad horaria, citas confirmadas, recordatorios y reportes.',
      group: 'gestion',
      icon: 'calendar',
      iconClass: 'bg-[#0f766e] text-white',
      badgeCount: ctx.visitsCount,
      showZeroCount: false,
      requiresAuth: true,
    },
    ...(!ctx.isPartnerRestrictedRole || ctx.isCaptadorRole
      ? [
          {
            view: 'que-me-dira' as AppView,
            label: 'Juego ¿QUÉ ME DIRÁ?',
            description: 'Predice respuestas con RAS, consulta tu histórico y exporta resultados.',
            group: 'gestion' as AccountSectionGroupId,
            icon: 'trophy' as AccountIconKey,
            iconClass: 'bg-[#d97706] text-white',
            requiresAuth: true,
          },
        ]
      : []),
    {
      view: 'chats',
      label: 'Chats',
      description: 'Historial de anuncios, teléfonos y mensajes preparados para enviar por WhatsApp o Telegram.',
      group: 'gestion',
      icon: 'message-square',
      iconClass: 'bg-[#25D366] text-white',
      badgeCount: ctx.counts.chats ?? 0,
      showZeroCount: true,
      requiresAuth: true,
    },
    {
      view: 'tramites',
      label: 'Mis trámites inmobiliarios',
      description: 'Checklists de alquiler, compraventa, hipoteca, suministros y calculadora de gastos.',
      group: 'gestion',
      icon: 'briefcase',
      iconClass: 'bg-[#0b7a4b] text-white',
      badgeCount: ctx.counts.tramites ?? 0,
      showZeroCount: false,
    },
    {
      view: 'contratos',
      label: 'Contratos',
      description:
        'Generador de contratos 2026/27 (alquiler LAU/IRAV, encargos, visitas, honorarios, llaves), expedientes con visor, checklists y glosario.',
      group: 'gestion',
      icon: 'file-signature',
      iconClass: 'bg-[#0f2342] text-white',
      badgeCount: ctx.counts.contratos ?? 0,
      showZeroCount: false,
      requiresAuth: true,
    },
    {
      view: 'herramientas',
      label: 'Herramientas',
      description: 'Tu chuleta de webs y atajos rápidos: redes, Hacienda, Catastro, bancos, APIs y portales.',
      group: 'gestion',
      icon: 'wrench',
      iconClass: 'bg-[#d4ad51] text-[#111827]',
    },
    {
      view: 'estadisticas',
      label: 'Mis estadísticas',
      description: 'Resumen real de tus favoritos, contactados, chats, visitas y promedios.',
      group: 'gestion',
      icon: 'bar-chart',
      iconClass: 'bg-[#0073b7] text-white',
      requiresAuth: true,
    },
    {
      view: 'hipoteca',
      label: 'Calculadora hipotecaria',
      description: 'Simula tu cuota mensual, gastos de compra estimados y qué precio puedes pagar.',
      group: 'gestion',
      icon: 'landmark',
      iconClass: 'bg-[#0b7a4b] text-white',
    },
    {
      view: 'ficha-anuncio',
      label: 'Ficha completa de anuncio',
      description: 'Vista detallada con galería, Insights reales, hipoteca, reseñas y propiedades similares.',
      group: 'gestion',
      icon: 'home',
      iconClass: 'bg-[#0e7490] text-white',
    },
  ];

  const cuentaItems: AccountSectionItem[] = [
    {
      view: 'perfil',
      label: 'Perfil y copias Drive',
      shortLabel: 'Perfil',
      description: 'Tus datos personales, facturación y copias de seguridad en Google Drive.',
      group: 'cuenta',
      icon: 'user',
      iconClass: 'bg-[#0073b7] text-white',
      requiresAuth: true,
    },
    {
      view: 'facturas',
      label: ctx.isPartnerRestrictedRole ? 'Cobros' : 'Facturación',
      description: ctx.isPartnerRestrictedRole
        ? 'Consulta tus liquidaciones, comisiones y pagos generados.'
        : 'Resumen, monedero, métodos de pago e historial completo de facturas.',
      group: 'cuenta',
      icon: 'receipt',
      iconClass: 'bg-[#334155] text-white',
      badgeCount: ctx.counts.totalInvoices ?? ctx.counts.pendingInvoices ?? 0,
      showZeroCount: true,
      requiresAuth: true,
    },
    ...(!ctx.isPartnerRestrictedRole
      ? [
          {
            view: 'tienda' as AppView,
            label: 'Tienda a la carta',
            description: 'Desbloqueos puntuales, pases de pago único y servicios de acompañamiento.',
            group: 'cuenta' as AccountSectionGroupId,
            icon: 'store' as AccountIconKey,
            iconClass: 'bg-[#ff4d36] text-white',
          },
        ]
      : []),
    {
      view: 'tickets',
      label: 'Soporte · Mis tickets de ayuda',
      description: 'Crea y gestiona tickets o contacta directo con soporte en info@rastreapisos.com.',
      group: 'cuenta',
      icon: 'ticket',
      iconClass: 'bg-[#0284c7] text-white',
      badgeCount: ctx.counts.tickets ?? 0,
      showZeroCount: true,
    },
    {
      view: 'contactar',
      label: 'Contactar',
      description: 'Escribe directamente al equipo de RastreaPisos para dudas o soporte.',
      group: 'cuenta',
      icon: 'mail',
      iconClass: 'bg-[#0284c7] text-white',
      requiresAuth: true,
    },
    {
      view: 'faq-app',
      label: 'FAQS de aplicacion',
      description: 'Respuestas claras sobre cómo funciona cada función de la plataforma.',
      group: 'cuenta',
      icon: 'help-circle',
      iconClass: 'bg-[#4f46e5] text-white',
      badgeCount: ctx.appFaqCount,
      showZeroCount: true,
    },
    {
      view: 'recorridos',
      label: 'Recorridos y guías de ayuda',
      description: 'Catálogo interactivo con buscador, locución por voz y salto en pantalla real.',
      group: 'cuenta',
      icon: 'compass',
      iconClass: 'bg-[#0b7a4b] text-white',
      badgeCount: ctx.toursCount,
      showZeroCount: true,
    },
  ];

  const listItems: AccountSectionItem[] = ctx.isPartnerRestrictedRole
    ? []
    : [
        {
          view: 'favoritos',
          label: 'Favoritos',
          description: 'Anuncios guardados con corazón para comparar antes de contactar.',
          group: 'listas',
          icon: 'heart',
          iconClass: 'bg-rose-500 text-white',
          badgeCount: ctx.favoritesCount,
          showZeroCount: true,
          requiresAuth: true,
        },
        {
          view: 'contactados',
          label: 'Contactados',
          description: 'Pisos y habitaciones con los que ya has hablado o enviado mensaje.',
          group: 'listas',
          icon: 'phone-call',
          iconClass: 'bg-[#0f172a] text-white',
          badgeCount: ctx.counts.contacted,
          showZeroCount: true,
          requiresAuth: true,
        },
        {
          view: 'no-contesta',
          label: 'No contesta',
          description: 'Contactos sin respuesta para volver a intentar más tarde.',
          group: 'listas',
          icon: 'phone-missed',
          iconClass: 'bg-amber-500 text-white',
          badgeCount: ctx.counts.noAnswer ?? 0,
          showZeroCount: true,
          requiresAuth: true,
        },
        {
          view: 'descartados',
          label: 'Descartados',
          description: 'Anuncios apartados de tu búsqueda que puedes recuperar si cambias de idea.',
          group: 'listas',
          icon: 'trash',
          iconClass: 'bg-slate-600 text-white',
          badgeCount: ctx.counts.discarded,
          showZeroCount: true,
          requiresAuth: true,
        },
        {
          view: 'no-disponibles',
          label: 'No disponibles',
          description: 'Anuncios marcados como ocupados o retirados temporalmente.',
          group: 'listas',
          icon: 'ban',
          iconClass: 'bg-purple-600 text-white',
          badgeCount: ctx.counts.unavailable,
          showZeroCount: true,
          requiresAuth: true,
        },
        {
          view: 'me-rechaza',
          label: 'Me rechaza',
          description: 'Contactos que rechazaron tu perfil para no volver a escribirles.',
          group: 'listas',
          icon: 'user-x',
          iconClass: 'bg-red-600 text-white',
          badgeCount: ctx.counts.rejected ?? 0,
          showZeroCount: true,
          requiresAuth: true,
        },
        {
          view: 'alquilados',
          label: 'Alquilados',
          description: 'Inmuebles ya alquilados ocultos automáticamente del listado principal.',
          group: 'listas',
          icon: 'home',
          iconClass: 'bg-emerald-700 text-white',
          badgeCount: ctx.counts.rented,
          showZeroCount: true,
          requiresAuth: true,
        },
        {
          view: 'inmobiliarias-encubiertas',
          label: 'Son inmobiliaria/s encubiertas',
          description: 'Tu lista negra de teléfonos y fichas detectadas como agencia encubierta.',
          group: 'listas',
          icon: 'shield-alert',
          iconClass: 'bg-[#7c2d12] text-white',
          badgeCount: ctx.counts.hiddenAgencies ?? 0,
          showZeroCount: true,
          accent: 'rose',
        },
      ];

  const guiasItems: AccountSectionItem[] = [
    {
      view: 'certificado',
      label: 'Certificado de Solvencia',
      description: 'Genera tu declaración jurada de inquilino solvente (nota A+ a G).',
      group: 'guias',
      icon: 'award',
      iconClass: 'bg-[#059669] text-white',
      accent: 'emerald',
    },
    {
      view: 'historia',
      label: 'Historia de…',
      description: 'Contexto e historia de la provincia, localidad, distrito y barrio.',
      group: 'guias',
      icon: 'landmark',
      iconClass: 'bg-[#0073b7] text-white',
      accent: 'blue',
    },
    {
      view: 'faq',
      label: 'FAQ´S inmobiliarias',
      description: '44 dudas legales frecuentes sobre alquiler y compra en España.',
      group: 'guias',
      icon: 'file-question',
      iconClass: 'bg-[#2563eb] text-white',
      badgeCount: 44,
      showZeroCount: true,
      accent: 'blue',
    },
    {
      view: 'blogs',
      label: 'Blogs inmobiliarios',
      description: '17 referencias seleccionadas, portales y artículos para acertar.',
      group: 'guias',
      icon: 'newspaper',
      iconClass: 'bg-[#0f766e] text-white',
      badgeCount: 17,
      showZeroCount: true,
      accent: 'emerald',
    },
    ...(ctx.legalAiEnabled
      ? [
          {
            view: 'asesoria-ia' as AppView,
            label: 'Asesoría jurídica (IA)',
            description: 'Acceso a recursos externos independientes para dudas legales.',
            group: 'guias' as AccountSectionGroupId,
            icon: 'scale' as AccountIconKey,
            iconClass: 'bg-[#4338ca] text-white',
            badgeCount: 2,
            showZeroCount: true,
          },
        ]
      : []),
    {
      view: 'guias',
      label: 'Guías Premium',
      description: `${ctx.guidesCount} guías prácticas organizadas por tipo de inmueble y operación.`,
      group: 'guias',
      icon: 'book-open',
      iconClass: 'bg-[#ff4d36] text-white',
      badgeCount: ctx.guidesCount,
      showZeroCount: true,
    },
  ];

  const roleItems: AccountSectionItem[] = [
    ...(!ctx.isPartnerRestrictedRole && ctx.canAccessVerifier
      ? [
          {
            view: 'verificador' as AppView,
            label: 'Verificador',
            description: 'Auditoría de anuncios, jornada de verificación y capturas de prueba.',
            group: 'rol' as AccountSectionGroupId,
            icon: 'shield-check' as AccountIconKey,
            iconClass: 'bg-[#0b7a4b] text-white',
            requiresAuth: true,
          },
        ]
      : []),
    ...(ctx.canAccessCrm
      ? [
          {
            view: (ctx.isVerifierRole ? 'verificador' : 'crm') as AppView,
            label: ctx.crmLabel,
            description: 'Gestión de red comercial, usuarios, actividad y comisiones.',
            group: 'rol' as AccountSectionGroupId,
            icon: 'users' as AccountIconKey,
            iconClass: 'bg-[#7c3aed] text-white',
            requiresAuth: true,
          },
        ]
      : []),
    ...(ctx.isRealEstateRole || ctx.isAdmin
      ? [
          {
            view: 'microsite-panel' as AppView,
            label: 'Microsite y plantilla de agencia',
            description:
              'Configura INVERSIMEDIA o clona la plantilla para otras agencias: pisos, clientes, compradores, blog, páginas, colores y chat con horario.',
            group: 'rol' as AccountSectionGroupId,
            icon: 'store' as AccountIconKey,
            iconClass: 'bg-[#111317] text-[#D4AD51]',
            requiresAuth: true,
          },
        ]
      : []),
    ...(ctx.isOwnerRole ||
    ctx.isRealEstateRole ||
    ctx.isCaptadorRole
      ? [
          {
            view: 'mis-propiedades' as AppView,
            label: 'Mis anuncios',
            description: 'Publica, pausa, edita y gestiona tus anuncios publicados y borradores.',
            group: 'rol' as AccountSectionGroupId,
            icon: 'building' as AccountIconKey,
            iconClass: 'bg-[#0e7490] text-white',
            requiresAuth: true,
          },
        ]
      : []),
    ...(ctx.isAdmin && ctx.isCentralRole
      ? [
          {
            view: 'mis-propiedades' as AppView,
            label: 'Mis anuncios (Admin)',
            description: 'Publica y administra anuncios publicados y borradores como administrador.',
            group: 'rol' as AccountSectionGroupId,
            icon: 'building' as AccountIconKey,
            iconClass: 'bg-[#0e7490] text-white',
            requiresAuth: true,
          },
          {
            view: 'prueba-gratis' as AppView,
            label: 'Prueba gratis (Admin)',
            description: 'Vista previa de la landing de prueba gratis para captación.',
            group: 'rol' as AccountSectionGroupId,
            icon: 'sparkles' as AccountIconKey,
            iconClass: 'bg-[#b45309] text-white',
          },
        ]
      : []),
  ];

  const groups: AccountSectionGroup[] = [
    {
      id: 'gestion',
      title: 'Buscar y herramientas',
      subtitle: 'Accede a tu buscador, búsquedas guardadas, alertas, visitas y juego.',
      items: gestionItems,
    },
    {
      id: 'cuenta',
      title: 'Mi cuenta, facturación y ayuda',
      subtitle: 'Gestiona tu perfil, copias, facturas, tienda, soporte y recorridos guiados.',
      items: cuentaItems,
    },
  ];

  if (listItems.length > 0) {
    groups.push({
      id: 'listas',
      title: 'Mis listas privadas',
      subtitle: 'Seguimiento personal de todos los pisos y habitaciones que has marcado.',
      items: listItems,
    });
  }

  groups.push({
    id: 'guias',
    title: 'Guías y recursos',
    subtitle: 'Documentación, certificado de solvencia, preguntas frecuentes y blogs.',
    items: guiasItems,
  });

  if (roleItems.length > 0) {
    groups.push({
      id: 'rol',
      title: 'Herramientas de tu rol',
      subtitle: 'Accesos adicionales habilitados para tu perfil en RastreaPisos.',
      items: roleItems,
    });
  }

  return groups;
}
