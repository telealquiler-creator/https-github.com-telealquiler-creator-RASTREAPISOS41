import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  Filter,
  Home,
  Laugh,
  MapPin,
  MessageCircle,
  Navigation,
  PlusCircle,
  Rocket,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { pickJokeByMood } from '../lib/queMeDiraDuel';
import type { AppView, PropertyListing } from '../types';
import {
  parseNaturalSearchQuery,
  type ParsedNaturalSearch,
} from '../lib/naturalSearch';
import {
  NEWS_ARTICLES,
  PRESS_MILESTONES,
  type NewsArticle,
} from '../data/newsArticles';
import { NaturalSearchBar } from './NaturalSearchBar';
import { SocialLinksRow } from './SocialLinksRow';

interface HomeLandingViewProps {
  totalListingsCount: number;
  privateOnlyCount: number;
  listings?: PropertyListing[];
  includeProfessionals: boolean;
  onToggleIncludeProfessionals: (include: boolean) => void;
  onNavigate: (view: AppView) => void;
  onOpenRoutePlanner: () => void;
  onSubmitNaturalSearch: (parsed: ParsedNaturalSearch) => void;
  onOpenMapWithDraw?: () => void;
  onSearchNearby?: () => void;
  onSearchByRefOrPhone?: (value: string) => void;
  showRastreaInfoLinks?: boolean;
}

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  titleAnim: string;
  subtitleAnim: string;
  exitAnim: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'curtain-rise',
    title: 'Encuentra tu inmueble ideal',
    subtitle:
      'Para compradores, inquilinos, propietarios e inmobiliarias. Busca en lenguaje natural o por voz, dibuja tu zona en el mapa y calcula hipoteca o valoración en segundos.',
    titleAnim: 'rp-hero-t-curtain',
    subtitleAnim: 'rp-hero-s-glide-right',
    exitAnim: 'rp-hero-exit-up',
  },
  {
    id: 'horizon-left',
    title: 'Encuentra tu comprador ideal',
    subtitle:
      'Publica y conecta con personas y agencias que buscan activamente en tu zona con presupuesto real. Compara ofertas y gestiona tus visitas desde un solo panel.',
    titleAnim: 'rp-hero-t-horizon',
    subtitleAnim: 'rp-hero-s-tracking',
    exitAnim: 'rp-hero-exit-left',
  },
  {
    id: 'cinema-zoom',
    title: 'Encuentra tu inquilino ideal',
    subtitle:
      'Alquila con más seguridad y menos pérdidas de tiempo: accede a demandas reales, herramientas de solvencia y comunicación directa con particulares y profesionales.',
    titleAnim: 'rp-hero-t-zoom',
    subtitleAnim: 'rp-hero-s-drop',
    exitAnim: 'rp-hero-exit-zoom',
  },
  {
    id: 'flip-3d',
    title: 'Encuentra tu agencia ideal',
    subtitle:
      'Compara agencias locales verificadas, explora su cartera en su propio microsite y decide si gestionas tu operación por tu cuenta o con equipo profesional.',
    titleAnim: 'rp-hero-t-flip',
    subtitleAnim: 'rp-hero-s-slide-left',
    exitAnim: 'rp-hero-exit-flip',
  },
  {
    id: 'iris-split',
    title: 'Encuentra tu próxima oportunidad',
    subtitle:
      'Todo el ecosistema inmobiliario reunido: anuncios actualizados, demandas activas, valoraciones con datos reales, mapas inteligentes y trámites guiados.',
    titleAnim: 'rp-hero-t-iris',
    subtitleAnim: 'rp-hero-s-spring',
    exitAnim: 'rp-hero-exit-iris',
  },
  {
    id: 'swing-tilt',
    title: 'Conecta propietarios, clientes y agencias',
    subtitle:
      'Una plataforma abierta para quien compra, alquila, vende o gestiona inmuebles. Filtra a tu medida, guarda alertas y avanza con información clara en cada paso.',
    titleAnim: 'rp-hero-t-swing',
    subtitleAnim: 'rp-hero-s-focus-rise',
    exitAnim: 'rp-hero-exit-right',
  },
];

const MARQUEE_ITEMS = [
  'Directo de particulares',
  'Mapa con dibujo libre',
  'Contratos LAU 2026/27',
  'Valoración con comparables reales',
  'Calculadora hipotecaria',
  'Alertas en tiempo real',
  'Certificado de solvencia',
  'Expedientes y archivo documental',
  'Detector de agencias encubiertas',
] as const;

interface ShowcaseSlide {
  src: string;
  alt: string;
  label: string;
}

const VALUATION_SLIDES: ShowcaseSlide[] = [
  {
    src: '/src/assets/images/news_valuation_interior_1798706920565.jpg',
    alt: 'Salón luminoso reformado con vigas de madera y parquet',
    label: 'Salón reformado',
  },
  {
    src: '/src/assets/images/inversimedia_sell_lounge_1798715722898.jpg',
    alt: 'Estancia moderna preparada para valorar y presentar en venta',
    label: 'Lista para venta',
  },
  {
    src: '/src/assets/images/inversimedia_hero_staircase_1798715722538.jpg',
    alt: 'Interior de diseño con escalera arquitectónica y luz natural',
    label: 'Valoración real',
  },
];

const NEIGHBORHOOD_SLIDES: ShowcaseSlide[] = [
  {
    src: '/src/assets/images/news_neighborhood_street_1798706921054.jpg',
    alt: 'Calle arbolada típica de un barrio céntrico de València',
    label: 'Calles con vida',
  },
  {
    src: '/src/assets/images/barrio_russafa_1798590109417.jpg',
    alt: 'Ambiente y fachadas características del barrio de Ruzafa en València',
    label: 'Ruzafa · València',
  },
  {
    src: '/src/assets/images/barrio_eixample_1798590110033.jpg',
    alt: 'Edificios señoriales del Eixample de València al atardecer',
    label: 'Eixample · València',
  },
];

const AGENCY_SLIDES: ShowcaseSlide[] = [
  {
    src: '/src/assets/images/agency_advisory_meeting_1798706921156.jpg',
    alt: 'Despacho moderno de asesoría inmobiliaria con planos de vivienda',
    label: 'Planos y estrategia',
  },
  {
    src: '/src/assets/images/inversimedia_services_advisory_1798715819557.jpg',
    alt: 'Asesoramiento inmobiliario personalizado para propietarios',
    label: 'Gestión integral',
  },
  {
    src: '/src/assets/images/news_mortgage_keys_1798706920563.jpg',
    alt: 'Entrega de llaves al cierre de una operación inmobiliaria',
    label: 'Cierre y llaves',
  },
];

function CrossfadePhotoShowcase({
  slides,
  initialDelayMs = 0,
  testId,
}: {
  slides: ShowcaseSlide[];
  initialDelayMs?: number;
  testId: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    let intervalId: number | undefined;
    const startTimer = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setIndex((prev) => (prev + 1) % slides.length);
      }, 4200);
    }, initialDelayMs);
    return () => {
      window.clearTimeout(startTimer);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [paused, slides.length, initialDelayMs]);

  const go = (dir: -1 | 1) => {
    setIndex((prev) => (prev + dir + slides.length) % slides.length);
  };

  return (
    <div
      data-testid={testId}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group/showcase relative h-64 w-full overflow-hidden bg-[#06143d] lg:h-full lg:min-h-[300px]"
    >
      {slides.map((slide, idx) => {
        const active = idx === index;
        return (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            referrerPolicy="no-referrer"
            aria-hidden={!active}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
              active ? 'rp-showcase-kb opacity-100 z-[1]' : 'opacity-0 z-0'
            }`}
          />
        );
      })}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-[#06143d]/75 via-[#06143d]/25 to-transparent"
      />

      {/* Manual arrow buttons on hover */}
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Foto anterior"
        className="absolute top-1/2 left-2.5 z-[3] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#06143d]/65 text-white opacity-0 backdrop-blur-xs transition-all duration-200 hover:bg-[#ff4d36] group-hover/showcase:opacity-100 focus-visible:opacity-100"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Siguiente foto"
        className="absolute top-1/2 right-2.5 z-[3] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#06143d]/65 text-white opacity-0 backdrop-blur-xs transition-all duration-200 hover:bg-[#ff4d36] group-hover/showcase:opacity-100 focus-visible:opacity-100"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Bottom caption + progress indicators */}
      <div className="absolute inset-x-3.5 bottom-3 z-[3] flex items-center justify-between gap-2">
        <span
          key={slides[index].label}
          className="rp-bubble-swap rounded-md bg-[#06143d]/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs"
        >
          {slides[index].label}
        </span>
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Fotos de la sección">
          {slides.map((slide, idx) => {
            const active = idx === index;
            return (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={slide.label}
                onClick={() => setIndex(idx)}
                className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                  active ? 'w-8 bg-white/35' : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              >
                {active && (
                  <span
                    key={`${slide.src}-${index}`}
                    aria-hidden="true"
                    className="rp-showcase-progress block h-full w-full rounded-full bg-[#ff4d36]"
                    style={{ animationPlayState: paused ? 'paused' : 'running' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const ROTATING_TAGLINE_WORDS = [
  { word: 'en equipo', color: 'text-[#ff4d36]', bar: 'bg-[#ff4d36]' },
  { word: 'sin comisiones', color: 'text-[#0b7a4b]', bar: 'bg-[#0b7a4b]' },
  { word: 'en tiempo real', color: 'text-[#0073b7]', bar: 'bg-[#0073b7]' },
  { word: 'directo al dueño', color: 'text-[#d97706]', bar: 'bg-[#d97706]' },
  { word: 'con datos reales', color: 'text-[#7c3aed]', bar: 'bg-[#7c3aed]' },
] as const;

function AnimatedRingStat({
  percent,
  label,
  sublabel,
  strokeColor,
  visible,
}: {
  percent: number;
  label: string;
  sublabel: string;
  strokeColor: string;
  visible: boolean;
}) {
  const safePct = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = visible ? circumference * (1 - safePct / 100) : circumference;
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCount(safePct);
      return;
    }
    const start = performance.now();
    const duration = 1200;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(safePct * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, safePct]);

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#dce3ec] bg-white p-6 text-center shadow-xs">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="8"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="rp-ring-arc"
          />
        </svg>
        <span className="font-display text-3xl font-extrabold text-[#06143d] tabular-nums">
          {count}%
        </span>
      </div>
      <h3 className="mt-3 font-display text-sm font-extrabold text-[#06143d]">{label}</h3>
      <p className="mt-1 text-xs leading-relaxed text-[#5c6f84]">{sublabel}</p>
    </div>
  );
}

export function HomeLandingView({
  totalListingsCount,
  privateOnlyCount,
  listings = [],
  includeProfessionals,
  onToggleIncludeProfessionals,
  onNavigate,
  onOpenRoutePlanner,
  onSubmitNaturalSearch,
  onOpenMapWithDraw,
  onSearchNearby,
  onSearchByRefOrPhone,
  showRastreaInfoLinks = false,
}: HomeLandingViewProps) {
  const [showAllNews, setShowAllNews] = useState(false);
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterTopic, setNewsletterTopic] = useState('Piso de particular');
  const [newsletterSaved, setNewsletterSaved] = useState(false);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroHovered, setHeroHovered] = useState(false);
  const [heroFading, setHeroFading] = useState(false);

  useEffect(() => {
    if (heroHovered) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    let swapTimer: number | undefined;
    const interval = window.setInterval(() => {
      setHeroFading(true);
      swapTimer = window.setTimeout(() => {
        setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
        setHeroFading(false);
      }, 260);
    }, 4600);
    return () => {
      window.clearInterval(interval);
      if (swapTimer) window.clearTimeout(swapTimer);
    };
  }, [heroHovered]);

  const activeHeroSlide = HERO_SLIDES[heroSlideIdx];

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) return;
    try {
      const key = 'rastreapisos_newsletter_subs_v1';
      const prev = JSON.parse(window.localStorage.getItem(key) || '[]');
      const next = [
        { email: newsletterEmail.trim(), topic: newsletterTopic, createdAt: new Date().toISOString() },
        ...(Array.isArray(prev) ? prev : []),
      ];
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setNewsletterSaved(true);
    setNewsletterEmail('');
  };

  const visibleArticles = showAllNews ? NEWS_ARTICLES : NEWS_ARTICLES.slice(0, 3);
  const activeCount = includeProfessionals ? totalListingsCount : privateOnlyCount;
  const [displayCount, setDisplayCount] = useState(activeCount);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [taglineWordIdx, setTaglineWordIdx] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const [homeJokeIdx, setHomeJokeIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLElement>(null);

  const liveStats = useMemo(() => {
    const total = Math.max(listings.length, totalListingsCount, 1);
    const privPct = totalListingsCount > 0 ? Math.round((privateOnlyCount / totalListingsCount) * 100) : 0;
    let rentCount = 0;
    const typeCounts: Record<string, number> = {
      Piso: 0,
      'Habitación': 0,
      Estudio: 0,
      'Ático': 0,
    };
    const cityCounts = new Map<string, number>();

    for (const item of listings) {
      if ((item.operation ?? 'Alquiler') === 'Alquiler') rentCount += 1;
      const t = item.type || 'Piso';
      typeCounts[t] = (typeCounts[t] ?? 0) + 1;
      const city = (item.neighborhood || item.city || '').trim();
      if (city) cityCounts.set(city, (cityCounts.get(city) ?? 0) + 1);
    }

    const base = Math.max(listings.length, 1);
    const rentPct = listings.length > 0 ? Math.round((rentCount / base) * 100) : 0;
    const roomsAndFlatsPct =
      listings.length > 0
        ? Math.round((((typeCounts.Piso ?? 0) + (typeCounts['Habitación'] ?? 0)) / base) * 100)
        : 0;

    const types = [
      { label: 'Pisos', count: typeCounts.Piso ?? 0, pct: Math.round(((typeCounts.Piso ?? 0) / base) * 100), color: '#1c7ed6' },
      { label: 'Habitaciones', count: typeCounts['Habitación'] ?? 0, pct: Math.round(((typeCounts['Habitación'] ?? 0) / base) * 100), color: '#0b7a4b' },
      { label: 'Estudios', count: typeCounts.Estudio ?? 0, pct: Math.round(((typeCounts.Estudio ?? 0) / base) * 100), color: '#ff4d36' },
      { label: 'Áticos', count: typeCounts['Ático'] ?? 0, pct: Math.round(((typeCounts['Ático'] ?? 0) / base) * 100), color: '#d97706' },
    ];
    const maxTypePct = Math.max(10, ...types.map((t) => t.pct));

    const topZones = Array.from(cityCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count], idx) => ({
        name,
        count,
        pct: Math.round((count / Math.max(1, total)) * 100),
        color: ['#1c7ed6', '#0b7a4b', '#ff4d36', '#0f2342'][idx] ?? '#0f2342',
      }));
    const maxZoneCount = Math.max(1, ...topZones.map((z) => z.count));

    return {
      total: totalListingsCount,
      privPct,
      rentPct,
      roomsAndFlatsPct,
      types,
      maxTypePct,
      topZones,
      maxZoneCount,
      hasDetail: listings.length > 0,
    };
  }, [listings, totalListingsCount, privateOnlyCount]);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const t = window.setInterval(() => {
      setTaglineWordIdx((prev) => (prev + 1) % ROTATING_TAGLINE_WORDS.length);
    }, 2800);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setStatsVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStatsVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const updateScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', updateScroll);
    };
  }, []);

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 100;
    const my = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--rp-mx', `${mx.toFixed(2)}%`);
    el.style.setProperty('--rp-my', `${my.toFixed(2)}%`);
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || activeCount <= 0) {
      setDisplayCount(activeCount);
      return;
    }
    const startVal = Math.max(0, Math.round(activeCount * 0.65));
    const durationMs = 950;
    const startTime = performance.now();
    let rafId = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayCount(Math.round(startVal + (activeCount - startVal) * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeCount]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (nodes.length === 0) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('rp-reveal-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('rp-reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [showAllNews]);

  return (
    <div ref={rootRef} className="w-full min-w-0 space-y-12 overflow-x-clip pb-12" data-testid="home-landing-view">
      {/* Subtle fixed top reading progress hairline */}
      <div
        aria-hidden="true"
        data-testid="home-scroll-progress"
        className="rp-scroll-progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
      {/* 1. Hero with Mediterranean photography, natural + voice search, and 4 quick tools */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroPointerMove}
        className="group/hero relative z-20 rounded-3xl border border-[#0f2342]/10 bg-[#06143d] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
        >
          <img
            src="/src/assets/images/hero_mediterranean_home_1798706920403.jpg"
            alt="Terraza luminosa con vistas a los tejados de València al atardecer"
            referrerPolicy="no-referrer"
            className="rp-ken-burns h-full w-full object-cover opacity-58"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06143d]/72 via-[#06143d]/58 to-[#06143d]/88" />
          <div className="rp-spotlight-layer pointer-events-none absolute inset-0 opacity-0 group-hover/hero:opacity-100" />
          <div
            className="rp-hero-ambient pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(255,77,54,0.38) 0%, transparent 70%)' }}
          />
          <div
            className="rp-hero-ambient pointer-events-none absolute -right-10 -bottom-20 h-80 w-80 rounded-full blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(28,126,214,0.42) 0%, transparent 70%)',
              animationDelay: '-7s',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-5 py-12 text-center sm:px-8 sm:py-16">
          <div
            onMouseEnter={() => setHeroHovered(true)}
            onMouseLeave={() => setHeroHovered(false)}
            className="mx-auto max-w-3xl overflow-x-clip py-1"
          >
            <div
              key={activeHeroSlide.id}
              data-testid="home-hero-slide-stage"
              data-transition={activeHeroSlide.id}
              className={heroFading ? `rp-hero-anim ${activeHeroSlide.exitAnim}` : ''}
            >
              <h1
                data-testid="home-hero-title"
                className={`rp-hero-anim mx-auto flex min-h-[2.3em] max-w-3xl items-center justify-center font-display font-extrabold tracking-tight text-white ${
                  heroFading ? '' : activeHeroSlide.titleAnim
                }`}
                style={{
                  fontSize: 'clamp(1.95rem, 3.8vw, 3.2rem)',
                  lineHeight: 1.12,
                  textWrap: 'balance',
                }}
              >
                {activeHeroSlide.title}
              </h1>
              <p
                data-testid="home-hero-subtitle"
                className={`rp-hero-anim mx-auto mt-3 min-h-[3.2rem] max-w-2xl text-sm text-white/85 sm:text-base ${
                  heroFading ? '' : activeHeroSlide.subtitleAnim
                }`}
              >
                {activeHeroSlide.subtitle}
              </p>
            </div>
            <div
              className="mt-4 flex items-center justify-center gap-1.5"
              role="tablist"
              aria-label="Titulares destacados"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === heroSlideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={slide.title}
                    onClick={() => {
                      setHeroFading(false);
                      setHeroSlideIdx(idx);
                    }}
                    className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                      active
                        ? 'w-9 bg-white/30'
                        : 'w-2 bg-white/35 hover:bg-white/65'
                    }`}
                  >
                    {active && (
                      <span
                        key={slide.id}
                        aria-hidden="true"
                        className="rp-hero-progress block h-full w-full rounded-full bg-[#ff4d36]"
                        style={{ animationPlayState: heroHovered ? 'paused' : 'running' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7">
            <NaturalSearchBar
              variant="hero"
              initialOperation="Alquiler"
              showSearchModesMenu
              onSubmitSearch={onSubmitNaturalSearch}
              onSearchNearby={onSearchNearby}
              onSearchByRefOrPhone={onSearchByRefOrPhone}
              onOpenMapDraw={onOpenMapWithDraw}
            />
          </div>

          {/* 4 quick-access action tools */}
          <div className="mx-auto mt-6 grid max-w-5xl grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={onOpenRoutePlanner}
              className="rp-quick-card flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-[#0f2342]/85 px-3 py-2.5 text-center text-xs leading-tight font-extrabold text-white backdrop-blur-xs hover:border-[#ff4d36] hover:bg-[#ff4d36]"
            >
              <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>¿Cómo llegar a tu inmueble ideal?</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('valora-tu-casa')}
              className="rp-quick-card flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-[#0f2342]/85 px-3 py-2.5 text-center text-xs leading-tight font-extrabold text-white backdrop-blur-xs hover:border-[#ff4d36] hover:bg-[#ff4d36]"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Valora tu inmueble</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hipoteca')}
              className="rp-quick-card flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-[#0f2342]/85 px-3 py-2.5 text-center text-xs leading-tight font-extrabold text-white backdrop-blur-xs hover:border-[#ff4d36] hover:bg-[#ff4d36]"
            >
              <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Calcula hipoteca rápido</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('compradores')}
              className="rp-quick-card flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-[#0f2342]/85 px-3 py-2.5 text-center text-xs leading-tight font-extrabold text-white backdrop-blur-xs hover:border-[#ff4d36] hover:bg-[#ff4d36]"
            >
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Compradores e Inquilinos que buscan</span>
            </button>
          </div>
        </div>
      </section>

      {/* Architectural smooth marquee highlight strip */}
      <div
        data-testid="home-marquee-strip"
        className="rp-marquee-wrap relative mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#0f2342]/10 bg-[#06143d] py-3 text-white"
        aria-label="Funcionalidades destacadas de RastreaPisos"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#06143d] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#06143d] to-transparent"
        />
        <div className="rp-marquee-track items-center gap-8 text-xs font-extrabold tracking-wide uppercase">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex shrink-0 items-center gap-8 whitespace-nowrap text-white/90">
              <span>{item}</span>
              <span aria-hidden="true" className="text-[#ff4d36]">
                /
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. Solo particulares / Ver también profesionales toggle bar */}
      <section data-reveal className="rp-reveal mx-auto max-w-6xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dce3ec] bg-white px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={!includeProfessionals}
              onClick={() => onToggleIncludeProfessionals(!includeProfessionals)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                !includeProfessionals ? 'bg-[#0b7a4b]' : 'bg-[#94a3b8]'
              }`}
              aria-label="Alternar entre solo particulares y ver también profesionales"
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  !includeProfessionals ? 'translate-x-1' : 'translate-x-6'
                }`}
              />
            </button>
            <div className="text-sm">
              <strong className="font-extrabold text-[#06143d]">
                {includeProfessionals
                  ? 'Mostrando particulares y profesionales'
                  : 'Solo particulares'}
              </strong>
              <span className="ml-2 font-mono text-xs font-bold text-[#0b7a4b] tabular-nums">
                {displayCount.toLocaleString('es-ES')} inmuebles
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('buscar')}
              className="rp-cta-shine inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f2342] px-4 text-xs font-extrabold text-white hover:bg-[#ff4d36]"
            >
              <span>Abrir buscador completo</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {onOpenMapWithDraw && (
              <button
                type="button"
                onClick={onOpenMapWithDraw}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0f2342] bg-white px-4 text-xs font-extrabold text-[#0f2342] hover:bg-[#f4f6f9]"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dibujar zona en el mapa</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-2xl bg-[#06143d] px-6 py-6 text-white md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <p className="text-xs font-semibold text-[#ff7866]">Portal de particulares</p>
            <h2 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">
              Compra y alquila directamente al dueño
            </h2>
            <p className="mt-1 text-xs text-white/80">
              RastreaPisos prioriza anuncios de particulares y te avisa cuando un teléfono repite demasiadas propiedades o aparece en la lista negra de agencias encubiertas.
            </p>
          </div>
          <ul className="space-y-1.5 text-xs font-semibold text-white/95 md:col-span-5 md:pl-6">
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#4ade80]" />
              <span>Trato directo con el propietario</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#4ade80]" />
              <span>Espacio para particulares y agencias</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#4ade80]" />
              <span>Verificación y reportes de la comunidad</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 3. Ecosystem overview with rotating colored keyword */}
      <section data-reveal className="rp-reveal mx-auto max-w-6xl space-y-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#06143d] sm:text-3xl">
            Un ecosistema que trabaja{' '}
            <span className="relative inline-block">
              <span
                key={ROTATING_TAGLINE_WORDS[taglineWordIdx].word}
                className={`rp-word-flip ${ROTATING_TAGLINE_WORDS[taglineWordIdx].color}`}
              >
                {ROTATING_TAGLINE_WORDS[taglineWordIdx].word}
              </span>
              <span
                key={`bar-${taglineWordIdx}`}
                aria-hidden="true"
                className={`rp-underline-draw absolute right-0 -bottom-1 left-0 h-1 rounded-full ${ROTATING_TAGLINE_WORDS[taglineWordIdx].bar}`}
              />
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#4f6278]">
            Desde encontrar el anuncio antes que nadie hasta valorar tu casa, comparar barrios y calcular la hipoteca exacta.
          </p>
        </div>

        {/* 4-step animated process strip inspired by RastreaPisos classic */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Captamos tu búsqueda',
              desc: 'Filtros inteligentes y alertas en tiempo real.',
              icon: Search,
              bg: 'bg-[#e0f2fe] text-[#0073b7]',
            },
            {
              title: 'Filtramos particulares',
              desc: 'Cribado automático de agencias encubiertas.',
              icon: Filter,
              bg: 'bg-[#fee2e2] text-[#dc2626]',
            },
            {
              title: 'Verificamos datos',
              desc: 'Precios por zona, valoración y checklists.',
              icon: ShieldCheck,
              bg: 'bg-[#dcfce7] text-[#0b7a4b]',
            },
            {
              title: '¡Directo al propietario!',
              desc: 'WhatsApp, agenda de citas y contratos 2026/27.',
              icon: Rocket,
              bg: 'bg-[#fef3c7] text-[#d97706]',
            },
          ].map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                data-stagger
                style={{ '--rp-i': idx } as React.CSSProperties}
                className="rp-hover-lift group flex flex-col items-center rounded-2xl border border-[#dce3ec] bg-white px-4 py-5 text-center"
              >
                <span
                  className={`rp-hub-icon-pill flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${step.bg}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="mt-3 font-display text-sm font-extrabold text-[#06143d]">
                  {step.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5c6f84]">{step.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: '01. Buscador directo',
              desc: 'Filtros precisos, mapa con dibujo libre de zona y contacto directo por WhatsApp.',
              cta: 'Ir al buscador',
              action: () => onNavigate('buscar'),
            },
            {
              title: '02. Valora tu casa',
              desc: 'Estimación mínima, media y máxima en venta y alquiler según comparables reales.',
              cta: 'Valorar vivienda',
              action: () => onNavigate('valora-tu-casa'),
            },
            {
              title: '03. Hipotecas y trámites',
              desc: 'Simulador, comparativa fija/variable/mixta y solicitud de estudio financiero.',
              cta: 'Abrir comparador',
              action: () => onNavigate('hipoteca'),
            },
            {
              title: '04. Oferta y demanda',
              desc: 'Tablón de compradores e inquilinos que buscan piso con presupuesto definido.',
              cta: 'Ver demandas',
              action: () => onNavigate('compradores'),
            },
          ].map((item, idx) => (
            <div
              key={item.title}
              data-stagger
              style={{ '--rp-i': idx } as React.CSSProperties}
              className="rp-hover-lift flex flex-col justify-between rounded-2xl border border-[#dce3ec] bg-white p-5"
            >
              <div>
                <h3 className="font-display text-base font-extrabold text-[#06143d]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4f6278]">{item.desc}</p>
              </div>
              <button
                type="button"
                onClick={item.action}
                className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#ff4d36] hover:underline"
              >
                <span>{item.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Free 3-step publish block */}
      <section data-reveal className="rp-reveal mx-auto max-w-6xl rounded-3xl border border-[#dce3ec] bg-[#eef2f6] p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-bold text-[#0b7a4b]">100% gratuito para particulares</p>
            <h2 className="font-display text-2xl font-extrabold text-[#06143d] sm:text-3xl">
              Publica tu anuncio gratis en RastreaPisos
            </h2>
            <p className="text-sm text-[#4f6278]">
              Llega directamente a compradores e inquilinos interesados sin pagar exclusividad ni comisiones. Puedes empezar sin crear cuenta.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('publicar-gratis')}
              className="rp-cta-shine inline-flex h-11 items-center gap-2 rounded-xl bg-[#ff4d36] px-6 text-sm font-extrabold text-white hover:bg-[#e63e28]"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Publicar ahora gratis</span>
            </button>
          </div>
          <div className="space-y-3 lg:col-span-6">
            {[
              {
                step: 'Paso 1 · Sube fotos',
                desc: 'Añade hasta 10 fotografías claras desde tu móvil u ordenador.',
              },
              {
                step: 'Paso 2 · Completa detalles',
                desc: 'Indica operación, precio, metros, habitaciones y extras.',
              },
              {
                step: 'Paso 3 · Publica al instante',
                desc: 'Revisa el resumen y guarda tu propiedad en tu panel de anuncios.',
              },
            ].map((s, idx) => (
              <div
                key={s.step}
                data-stagger
                style={{ '--rp-i': idx } as React.CSSProperties}
                className="rp-hover-lift rounded-xl border border-[#dce3ec] bg-white px-4 py-3.5"
              >
                <p className="text-sm font-extrabold text-[#06143d]">{s.step}</p>
                <p className="mt-0.5 text-xs text-[#4f6278]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4b. Live animated statistics (rings + vertical & horizontal bars from real catalog) */}
      {liveStats.hasDetail && (
        <section
          ref={statsRef}
          data-testid="home-live-stats"
          className="mx-auto max-w-6xl space-y-6"
        >
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#06143d] sm:text-3xl">
              Datos{' '}
              <span className="text-[#ff4d36]">en vivo</span> del catálogo
            </h2>
            <p className="mt-1 text-sm text-[#4f6278]">
              Estadísticas calculadas al instante sobre los {liveStats.total.toLocaleString('es-ES')} anuncios activos.
            </p>
            <div className="mx-auto mt-3 flex max-w-3xl flex-col items-center gap-2 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-2.5 text-xs text-[#78350f] sm:flex-row sm:justify-between sm:gap-3 sm:text-left">
              <div className="flex items-center gap-2.5">
                <Laugh className="h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
                <span
                  key={`home-joke-${homeJokeIdx}`}
                  className="rp-word-flip font-semibold leading-snug"
                >
                  {pickJokeByMood('stats', homeJokeIdx).text}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHomeJokeIdx((prev) => prev + 1)}
                className="rp-tactile-btn shrink-0 whitespace-nowrap rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#92400e] hover:border-[#ff5a1f] hover:text-[#ff5a1f]"
              >
                Otro chiste
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <AnimatedRingStat
              percent={liveStats.privPct}
              label="Anuncios de particulares"
              sublabel={`${privateOnlyCount.toLocaleString('es-ES')} directos sin intermediario sobre el catálogo actual.`}
              strokeColor="#ff4d36"
              visible={statsVisible}
            />
            <AnimatedRingStat
              percent={liveStats.rentPct}
              label="En régimen de alquiler"
              sublabel="Porcentaje de vivienda y habitaciones disponibles para alquiler."
              strokeColor="#1c7ed6"
              visible={statsVisible}
            />
            <AnimatedRingStat
              percent={liveStats.roomsAndFlatsPct}
              label="Pisos y habitaciones"
              sublabel="La base principal de la oferta activa lista para filtrar y visitar."
              strokeColor="#0b7a4b"
              visible={statsVisible}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Vertical bar chart: ¿Para quién? / Tipos de inmueble */}
            <div className="rounded-2xl border border-[#dce3ec] bg-white p-6 shadow-xs">
              <h3 className="font-display text-lg font-extrabold text-[#06143d]">
                Distribución por tipo de inmueble
              </h3>
              <p className="mt-0.5 text-xs text-[#5c6f84]">
                Comparativa real dentro de la base activa ahora mismo.
              </p>
              <div className="mt-6 grid grid-cols-4 items-end gap-3 sm:gap-5" style={{ height: '190px' }}>
                {liveStats.types.map((t, idx) => {
                  const barHeightPct = Math.max(8, Math.round((t.pct / liveStats.maxTypePct) * 100));
                  return (
                    <div key={t.label} className="flex h-full flex-col items-center justify-end gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#06143d] tabular-nums">
                        {t.pct}%
                      </span>
                      <div className="flex h-full w-full items-end overflow-hidden rounded-t-xl bg-[#f1f5f9]">
                        <div
                          className="rp-bar-grow-y w-full rounded-t-xl"
                          style={{
                            height: `${barHeightPct}%`,
                            backgroundColor: t.color,
                            transform: statsVisible ? 'scaleY(1)' : 'scaleY(0)',
                            transitionDelay: `${idx * 110}ms`,
                          }}
                        />
                      </div>
                      <span className="text-center text-[11px] font-bold leading-tight text-[#475569]">
                        {t.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Horizontal bar chart: Zonas con más oferta */}
            <div className="rounded-2xl border border-[#dce3ec] bg-white p-6 shadow-xs">
              <h3 className="font-display text-lg font-extrabold text-[#06143d]">
                Zonas con más oferta activa
              </h3>
              <p className="mt-0.5 text-xs text-[#5c6f84]">
                Las 4 ubicaciones con mayor número de anuncios disponibles.
              </p>
              <div className="mt-6 space-y-4">
                {liveStats.topZones.map((zone, idx) => {
                  const widthPct = Math.max(10, Math.round((zone.count / liveStats.maxZoneCount) * 100));
                  return (
                    <div key={zone.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-extrabold text-[#06143d]">{zone.name}</span>
                        <span className="shrink-0 font-mono font-bold text-[#475569] tabular-nums">
                          {zone.count.toLocaleString('es-ES')} ({zone.pct}%)
                        </span>
                      </div>
                      <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#f1f5f9]">
                        <div
                          className="rp-bar-grow-x h-full rounded-full"
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: zone.color,
                            transform: statsVisible ? 'scaleX(1)' : 'scaleX(0)',
                            transitionDelay: `${idx * 120}ms`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Three alternating solution blocks: Valuation, Neighborhoods, Agency */}
      <section className="mx-auto max-w-6xl space-y-8 overflow-x-clip">
        <div
          data-reveal
          className="rp-reveal-left rp-hover-lift grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#dce3ec] bg-white lg:grid-cols-12"
        >
          <div className="flex flex-col justify-center space-y-3 p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-display text-2xl font-extrabold text-[#06143d]">
              ¿Quieres conocer el valor de tu casa actualmente?
            </h2>
            <p className="text-sm text-[#4f6278]">
              Obtén una horquilla mínima, estimada y máxima tanto en venta como en alquiler usando los datos reales de nuestro catálogo.
            </p>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('valora-tu-casa')}
                className="rp-cta-shine inline-flex h-10 items-center gap-2 rounded-lg border border-[#0f2342] bg-white px-5 text-xs font-extrabold text-[#0f2342] hover:bg-[#0f2342] hover:text-white"
              >
                <span>Valora tu inmueble</span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <CrossfadePhotoShowcase
              slides={VALUATION_SLIDES}
              initialDelayMs={0}
              testId="showcase-valuation"
            />
          </div>
        </div>

        <div
          data-reveal
          className="rp-reveal-right rp-hover-lift grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#dce3ec] bg-white lg:grid-cols-12"
        >
          <div className="order-2 lg:order-1 lg:col-span-6">
            <CrossfadePhotoShowcase
              slides={NEIGHBORHOOD_SLIDES}
              initialDelayMs={1400}
              testId="showcase-neighborhoods"
            />
          </div>
          <div className="order-1 flex flex-col justify-center space-y-3 p-6 sm:p-8 lg:order-2 lg:col-span-6">
            <h2 className="font-display text-2xl font-extrabold text-[#06143d]">
              Te ayudamos a encontrar el mejor barrio
            </h2>
            <p className="text-sm text-[#4f6278]">
              Compara precio medio por metro cuadrado, servicios, transporte y salta directamente al mapa de cada zona.
            </p>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('barrios')}
                className="rp-cta-shine inline-flex h-10 items-center gap-2 rounded-lg border border-[#0f2342] bg-white px-5 text-xs font-extrabold text-[#0f2342] hover:bg-[#0f2342] hover:text-white"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Explorar barrios</span>
              </button>
            </div>
          </div>
        </div>

        <div
          data-reveal
          className="rp-reveal-left rp-hover-lift grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#dce3ec] bg-white lg:grid-cols-12"
        >
          <div className="flex flex-col justify-center space-y-3 p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-display text-2xl font-extrabold text-[#06143d]">
              ¿Prefieres vender o alquilar con una agencia?
            </h2>
            <p className="text-sm text-[#4f6278]">
              Si no dispones de tiempo para gestionar visitas y contratos, te conectamos con un captador o agencia verificada de tu zona.
            </p>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('agencia')}
                className="rp-cta-shine inline-flex h-10 items-center gap-2 rounded-lg border border-[#0f2342] bg-white px-5 text-xs font-extrabold text-[#0f2342] hover:bg-[#0f2342] hover:text-white"
              >
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                <span>Delegar en agencia</span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <CrossfadePhotoShowcase
              slides={AGENCY_SLIDES}
              initialDelayMs={2800}
              testId="showcase-agency"
            />
          </div>
        </div>
      </section>

      {/* 6. Plans teaser */}
      <section data-reveal className="rp-reveal mx-auto max-w-6xl space-y-5 text-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#06143d] sm:text-3xl">
            Todo lo que necesitas según tu perfil
          </h2>
          <p className="mt-1 text-sm text-[#4f6278]">
            Planes claros y sin renovaciones automáticas para comprador, vendedor y profesional.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#dce3ec] bg-white p-6 text-left">
            <h3 className="font-display text-xl font-extrabold text-[#06143d]">
              ¿Eres un particular?
            </h3>
            <p className="mt-2 text-sm text-[#4f6278]">
              Accede a teléfonos directos de propietarios o publica tu vivienda gratis con valoración orientativa incluida.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('planes')}
                className="h-9 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09623d]"
              >
                Plan comprador
              </button>
              <button
                type="button"
                onClick={() => onNavigate('publicar-gratis')}
                className="h-9 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28]"
              >
                Plan vendedor
              </button>
            </div>
          </div>
          <div className="rounded-2xl border border-[#dce3ec] bg-[#06143d] p-6 text-left text-white">
            <h3 className="font-display text-xl font-extrabold">
              ¿Eres un profesional?
            </h3>
            <p className="mt-2 text-sm text-white/80">
              Centraliza captación de particulares, demandas activas, verificaciones y seguimiento de citas en un mismo entorno.
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => onNavigate('planes')}
                className="h-9 rounded-lg bg-white px-4 text-xs font-extrabold text-[#06143d] hover:bg-[#eef2f6]"
              >
                Ver plan profesional
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Press / Milestones about RastreaPisos */}
      <section data-reveal className="rp-reveal mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#06143d]">
              Noticias y novedades de RastreaPisos
            </h2>
            <p className="mt-1 text-sm text-[#4f6278]">
              Espacio reservado para hitos de producto, comunicados y apariciones en medios.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contactar')}
            className="text-xs font-extrabold text-[#0073b7] hover:underline"
          >
            Contacto para prensa
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PRESS_MILESTONES.map((item, idx) => (
            <article
              key={item.id}
              data-stagger
              style={{ '--rp-i': idx } as React.CSSProperties}
              className="rp-hover-lift rounded-2xl border border-[#dce3ec] bg-white p-5"
            >
              <p className="text-xs font-medium text-[#5c6f84]">
                {item.tag} · {item.dateLabel}
              </p>
              <h3 className="mt-2 font-display text-base font-extrabold text-[#06143d]">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4f6278]">{item.summary}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 8. Real Estate News Articles with "Mostrar más" */}
      <section data-reveal className="rp-reveal mx-auto max-w-6xl space-y-5">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold text-[#06143d] sm:text-3xl">
            Actualidad inmobiliaria
          </h2>
          <p className="mt-1 text-sm text-[#4f6278]">
            Guías prácticas sobre alquiler directo, financiación y valoración de vivienda.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {visibleArticles.map((art, idx) => (
            <article
              key={art.id}
              data-stagger
              style={{ '--rp-i': idx % 6 } as React.CSSProperties}
              className="rp-hover-lift group flex flex-col overflow-hidden rounded-2xl border border-[#dce3ec] bg-white"
            >
              <div className="overflow-hidden">
                <img
                  src={art.imageUrl}
                  alt={art.title}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs text-[#5c6f84]">
                    {art.category} · {art.date} · {art.readMinutes} min lectura
                  </p>
                  <h3 className="mt-2 font-display text-base font-extrabold leading-snug text-[#06143d]">
                    {art.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4f6278]">
                    {art.excerpt}
                  </p>
                  <p className="mt-2 text-[10.5px] font-semibold text-[#0073b7]/80">
                    {art.keywords.slice(0, 3).join(' · ')}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveArticle(art)}
                    className="text-xs font-extrabold text-[#0073b7] hover:underline"
                  >
                    Leer artículo completo
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSubmitNaturalSearch(
                        parseNaturalSearchQuery(art.targetSearchQuery, art.targetOperation)
                      )
                    }
                    className="text-[11px] font-bold text-[#0b7a4b] hover:underline"
                  >
                    Ver anuncios →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="text-center">
          <button
            type="button"
            data-testid="toggle-more-news-btn"
            onClick={() => setShowAllNews((prev) => !prev)}
            className="h-10 rounded-xl border border-[#0f2342] bg-white px-6 text-xs font-extrabold text-[#0f2342] hover:bg-[#0f2342] hover:text-white"
          >
            {showAllNews
              ? 'Mostrar menos artículos'
              : `Mostrar más artículos (${NEWS_ARTICLES.length} guías)`}
          </button>
        </div>

        {/* Newsletter & Alerts Registration Block */}
        <div
          data-testid="newsletter-signup-box"
          className="rounded-2xl border border-[#dce3ec] bg-white p-6 sm:p-8"
        >
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
            <div>
              <p className="text-[11px] font-extrabold tracking-wider text-[#ff4d36] uppercase">
                Boletín de particulares y guías prácticas
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold text-[#06143d]">
                Recibe nuevas guías y avisos de piso, habitación o chalet de particular
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4f6278]">
                Te avisamos cuando publiquemos nuevos artículos sobre alquiler sin comisiones,
                venta directa, seguro de impagos y precios por barrio.
              </p>
            </div>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2.5">
              <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_190px]">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  aria-label="Correo electrónico para el boletín"
                  className="h-10 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-medium text-[#06143d] outline-none focus:border-[#0f2342] focus:bg-white"
                />
                <select
                  value={newsletterTopic}
                  onChange={(e) => setNewsletterTopic(e.target.value)}
                  aria-label="Tema de interés"
                  className="h-10 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-xs font-bold text-[#06143d]"
                >
                  <option>Piso de particular</option>
                  <option>Habitación de particular</option>
                  <option>Chalet de particular</option>
                  <option>Comprar piso directo</option>
                  <option>Seguro de impagos</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#06143d] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#ff4d36]"
                >
                  Suscribirme al boletín
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('mis-alertas')}
                  className="text-xs font-bold text-[#0073b7] hover:underline"
                >
                  Crear alertas de búsqueda →
                </button>
                {newsletterSaved && (
                  <span className="text-xs font-extrabold text-[#0b7a4b]">
                    ¡Suscripción guardada!
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 9. 24/7 WhatsApp Contact Block */}
      <section data-reveal className="rp-reveal mx-auto max-w-6xl overflow-hidden rounded-2xl bg-[#0f2342] px-6 py-10 text-center text-white sm:px-10">
        <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
          ¿Todavía tienes dudas?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-white/80">
          Estamos disponibles por WhatsApp y correo de soporte para ayudarte a buscar piso, valorar tu casa o publicar tu anuncio.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href="https://wa.me/34600000000?text=Hola%2C%20tengo%20una%20duda%20sobre%20RastreaPisos"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0b7a4b] px-6 text-xs font-extrabold text-white hover:bg-[#09623d]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Escríbenos por WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => onNavigate('contactar')}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-xs font-extrabold text-white hover:bg-white/20"
          >
            <span>Abrir formulario de contacto</span>
          </button>
        </div>
      </section>

      {/* 10. Multi-column commercial footer */}
      <footer className="mx-auto max-w-6xl border-t border-[#dce3ec] pt-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <img
              src="/assets/aistudio/image_99db041c.png"
              alt="RastreaPisos"
              className="h-8 w-auto object-contain"
            />
            <p className="mt-3 text-xs leading-relaxed text-[#5c6f84]">
              Buscador, tasador orientativo y herramientas para alquiler y venta directa entre particulares en España.
            </p>
            <div className="mt-4">
              <SocialLinksRow compact align="start" />
            </div>
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-[#06143d]">Sobre nosotros</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#4f6278]">
              {showRastreaInfoLinks && (
                <>
                  <li>
                    <button type="button" onClick={() => onNavigate('que-es')} className="hover:text-[#ff4d36]">
                      ¿Qué es RastreaPisos?
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('como-funciona')} className="hover:text-[#ff4d36]">
                      Cómo funciona
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('faq-rastreapisos')} className="hover:text-[#ff4d36]">
                      Preguntas frecuentes
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('colaboradores')} className="hover:text-[#ff4d36]">
                      Colaboradores
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('equipo')} className="hover:text-[#ff4d36]">
                      Equipo España
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('equipo-valencia')} className="hover:text-[#ff4d36]">
                      Equipo Internacional
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('clientes-satisfechos')} className="hover:text-[#ff4d36]">
                      Clientes satisfechos
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('historia-rastreapisos')} className="hover:text-[#ff4d36]">
                      Historia de RastreaPisos
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => onNavigate('alquiler-cerca')} className="font-semibold text-[#0b7a4b] hover:text-[#ff4d36]">
                      ¡Gratuito! Alquiler cerca
                    </button>
                  </li>
                </>
              )}
              <li>
                <button type="button" onClick={() => onNavigate('barrios')} className="hover:text-[#ff4d36]">
                  Explorador de barrios
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contactar')} className="hover:text-[#ff4d36]">
                  Contacto y soporte
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('blogs')} className="hover:text-[#ff4d36]">
                  Blogs y recursos
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-[#06143d]">Área particulares</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#4f6278]">
              <li>
                <button type="button" onClick={() => onNavigate('publicar-gratis')} className="hover:text-[#ff4d36]">
                  Publicar anuncio gratis
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('valora-tu-casa')} className="hover:text-[#ff4d36]">
                  Tasador Valora tu casa
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('hipoteca')} className="hover:text-[#ff4d36]">
                  Comparador hipotecario
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('compradores')} className="hover:text-[#ff4d36]">
                  Compradores que buscan
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-[#06143d]">Profesionales y políticas</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#4f6278]">
              <li>
                <button type="button" onClick={() => onNavigate('agencia')} className="hover:text-[#ff4d36]">
                  Vender con agencia
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('planes')} className="hover:text-[#ff4d36]">
                  Planes por perfil
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('faq')} className="hover:text-[#ff4d36]">
                  Preguntas legales
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('tienda')} className="hover:text-[#ff4d36]">
                  Tienda virtual
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-[#e2e8f0] pt-5 text-center sm:text-left">
          <p className="text-[11px] text-[#64748b]">
            © {new Date().getFullYear()} RastreaPisos · Gran Vía Marqués del Turia, 49, 46005 Valencia
          </p>
        </div>
      </footer>

      {/* Article reader modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/60 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveArticle(null);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="relative">
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                referrerPolicy="no-referrer"
                className="h-56 w-full object-cover"
              />
              <button
                type="button"
                aria-label="Cerrar artículo"
                onClick={() => setActiveArticle(null)}
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#06143d]/80 text-white hover:bg-[#ff4d36]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6">
              <p className="text-xs text-[#5c6f84]">
                {activeArticle.category} · {activeArticle.date} · {activeArticle.readMinutes} min lectura
              </p>
              <h2 className="font-display text-xl font-extrabold text-[#06143d]">
                {activeArticle.title}
              </h2>
              {activeArticle.paragraphs.map((para, i) => (
                <p key={i} className="text-sm leading-relaxed text-[#334155]">
                  {para}
                </p>
              ))}
              <div className="border-t border-[#e2e8f0] pt-4">
                <p className="text-[11px] font-bold text-[#5c6f84]">
                  Temas clave: {activeArticle.keywords.join(' · ')}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeArticle;
                      setActiveArticle(null);
                      onSubmitNaturalSearch(
                        parseNaturalSearchQuery(target.targetSearchQuery, target.targetOperation)
                      );
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28]"
                  >
                    <span>Buscar {activeArticle.category.toLowerCase()}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveArticle(null);
                      onNavigate('mis-alertas');
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#cbd5e1] bg-white px-4 text-xs font-bold text-[#06143d] hover:border-[#06143d]"
                  >
                    <span>Recibir alertas gratis</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
