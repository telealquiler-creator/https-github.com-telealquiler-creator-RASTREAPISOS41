import { useEffect, useRef, useState } from 'react';
import {
  ArrowBigDown,
  ArrowBigUp,
  ArrowUpDown,
  Bath,
  BedDouble,
  Building2,
  Calculator,
  CalendarPlus,
  Check,
  ChevronDown,
  Clock,
  Coins,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  FolderCheck,
  Gift,
  Heart,
  ImageOff,
  ImagePlus,
  Images,
  Info,
  Landmark,
  Lightbulb,
  Lock,
  MapPin,
  Maximize2,
  Navigation,
  Phone,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Sofa,
  Unlock,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  ListingVerificationRecord,
  PropertyListing,
  ScheduledVisit,
  UserListingCategory,
  VERIFICATION_STATUS_LABELS,
} from '../types';
import { formatMaskedPhone } from '../data/listings';
import { getDaysAgoFromDate, getEstimatedAvailabilityPercent, isPublishedToday } from '../lib/dateFilter';
import { formatVisitShortDateEs } from '../lib/visits';
import { formatStopwatchMs } from '../lib/verifications';
import { splitObservationLines } from '../lib/verifierObservations';
import { AccessPassProductId } from '../lib/store';
import {
  PriceTone,
  formatRastreaReference,
  formatStreetAddress,
  getListingPortalDisplayLabel,
  getOwnerDisplayName,
  getPriceComparisonInfo,
  getPriceTone,
  isSaleListing,
  getListingPhotoCount,
  getOriginalAdPhotoLabel,
  normalizeSafeListingUrl,
} from '../lib/listingFilters';
import { generateListingTitle } from '../lib/listingTitles';
import { OwnerGender, getOwnerGender } from '../lib/ownerGender';
import { getFallbackSketch } from '../lib/listingSketches';
import {
  buildVerifierLaunchTargets,
  openVerifierWhatsAppTab,
} from '../lib/verifierActions';
import {
  buildTopRankedCaptacionPreviews,
  buildTopRankedIcebreakerPreviews,
} from '../lib/whatsappTemplates';
import {
  type GuideListingContext,
  type RentalGuide,
  type RentalGuideId,
  getTailoredRentalGuides,
} from '../lib/rentalGuides';
import { RentalGuideModal } from './RentalGuideModal';
import { resolveListingPlaceHistory } from '../lib/placeHistory';
import { resolveListingCoords } from '../lib/listingMap';
import { PlaceHistoryModal } from './PlaceHistoryView';
import { WhatsAppIcon } from './WhatsAppIcon';
import { TelegramIcon } from './TelegramIcon';
import { type CommunityReportSummary } from '../lib/communityReports';
import { isOwnerDirectListing } from '../lib/unifiedProperties';

interface ListingCardProps {
  listing: PropertyListing;
  isFavorite: boolean;
  isContacted: boolean;
  isNoAnswer?: boolean;
  isDiscarded: boolean;
  isUnavailable: boolean;
  isRejected?: boolean;
  isRented: boolean;
  isHiddenAgency?: boolean;
  contactedAt?: string;
  note?: string;
  onSaveNote?: (listingId: string, note: string) => boolean | void;
  onToggleFavorite: (id: string) => void;
  onToggleCategory: (id: string, category: UserListingCategory) => void;
  onToggleNoAnswer?: (id: string) => void;
  onToggleRejected?: (id: string) => void;
  onToggleHiddenAgency?: (listing: PropertyListing) => void;
  onOpenContact: (listing: PropertyListing) => void;
  onOpenWhatsApp?: (listing: PropertyListing) => void;
  onOpenTelegram?: (listing: PropertyListing) => void;
  onOpenPhotos?: (listing: PropertyListing) => void;
  onOpenDescription?: (listing: PropertyListing) => void;
  onReportRented?: (listing: PropertyListing) => void;
  mode?: 'catalog' | 'account';
  accountCategoryLabel?: string;
  onRestore?: (id: string) => void;
  ownerAdsCount?: number;
  onFilterByPhone?: (listing: PropertyListing) => void;
  averagePrice?: number | null;
  sketchImageUrl?: string;
  sketchFlipped?: boolean;
  photoButtonVariant?: 'navy' | 'orange';
  sentWhatsAppMessage?: string;
  sentWhatsAppAt?: string;
  currentUserName?: string;
  isCaptadorMode?: boolean;
  requiresUpgrade?: boolean;
  hidePortalInfo?: boolean;
  showBuyButton?: boolean;
  isUnlockedIndividually?: boolean;
  isInCart?: boolean;
  unlockCredits?: number;
  creditsEnabled?: boolean;
  singleListingPrice?: string;
  onAddListingToCart?: (listing: PropertyListing) => void;
  canClaimFreeWelcome?: boolean;
  onClaimFreeWelcome?: (listing: PropertyListing) => void;
  onUseUnlockCredit?: (listingId: string) => void;
  onSelectAccessPass?: (productId: AccessPassProductId) => void;
  onBuyCreditPack?: (packId: 'pack_5' | 'pack_15') => void;
  showAddedAt?: boolean;
  verification?: ListingVerificationRecord | null;
  canViewVerificationProof?: boolean;
  onOpenVerificationProof?: (
    listing: PropertyListing,
    verification: ListingVerificationRecord
  ) => void;
  onLockedVerificationClick?: (listing: PropertyListing) => void;
  scheduledVisit?: ScheduledVisit | null;
  onScheduleVisit?: (listing: PropertyListing) => void;
  showRentalGuides?: boolean;
  onOpenRentalGuide?: (guideId: RentalGuideId, context?: GuideListingContext) => void;
  onLockedGuideClick?: (guideId: RentalGuideId, context?: GuideListingContext) => void;
  onVerifyListing?: (
    listing: PropertyListing,
    meta?: { waBlocked: boolean; alreadyOpenedTabs?: boolean }
  ) => void;
  showStreetNumber?: boolean;
  onOpenListingMap?: (listing: PropertyListing) => void;
  onOpenRoutePlanner?: (listing: PropertyListing) => void;
  onLockedStreetNumberClick?: (listing: PropertyListing) => void;
  onOpenHelp?: () => void;
  communitySummary?: CommunityReportSummary | null;
  onOpenCommunityReports?: (listing: PropertyListing) => void;
  layoutVariant?: 'default' | 'compact-row';
  nearbyDistanceKm?: number | null;
  queMeDiraWidget?: React.ReactNode;
  canUploadListingPhotos?: boolean;
  uploadedPhotosCount?: number;
  onOpenUploadListingPhotos?: (listing: PropertyListing) => void;
}

const PRICE_TONE_CLASSES: Record<PriceTone, string> = {
  green: 'text-[#0b7a4b]',
  blue: 'text-[#0073b7]',
  orange: 'text-[#ea580c]',
};

const PRICE_TONE_DARK_CLASSES: Record<PriceTone, string> = {
  green: 'text-[#6ee7b7]',
  blue: 'text-[#7dd3fc]',
  orange: 'text-[#fdba74]',
};

function StairsIcon({ isDark = false }: { isDark?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={`h-3.5 w-3.5 ${isDark ? 'text-gray-300' : 'text-[#7d8da0]'}`}
      aria-hidden="true"
    >
      <path
        d="M2.5 13h3V9.75h3.25V6.5H12V3.25h1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TerraceIcon({ isDark = false }: { isDark?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={`h-3.5 w-3.5 ${isDark ? 'text-gray-300' : 'text-[#7d8da0]'}`}
      aria-hidden="true"
    >
      <path
        d="M2.5 6.5h11M2.5 12h11M4.5 6.5V12M8 6.5V12M11.5 6.5V12"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OwnerGenderIcon({
  gender,
  isDark = false,
}: {
  gender: OwnerGender;
  isDark?: boolean;
}) {
  if (gender === 'female') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={`h-4 w-4 shrink-0 sm:h-7 sm:w-7 ${isDark ? 'text-[#f9a8d4]' : 'text-[#be185d]'}`}
        aria-label="Mujer"
      >
        <circle cx="8" cy="3.6" r="2.1" fill="currentColor" />
        <path
          d="M5.2 6.8c.6-.7 1.6-1 2.8-1s2.2.3 2.8 1l1.4 4.9c.1.4-.2.8-.6.8H9.8V14.5a.8.8 0 0 1-1.6 0v-2h-.4v2a.8.8 0 0 1-1.6 0v-2H4.4c-.4 0-.7-.4-.6-.8l1.4-4.9Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (gender === 'male') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={`h-4 w-4 shrink-0 sm:h-7 sm:w-7 ${isDark ? 'text-[#7dd3fc]' : 'text-[#0073b7]'}`}
        aria-label="Hombre"
      >
        <circle cx="8" cy="3.6" r="2.1" fill="currentColor" />
        <path
          d="M5.4 6.1h5.2c.9 0 1.6.7 1.6 1.6v3.1a.7.7 0 0 1-1.4 0V8.4h-.4v6.1a.8.8 0 0 1-1.6 0v-3.2h-.6v3.2a.8.8 0 0 1-1.6 0V8.4h-.4v2.4a.7.7 0 0 1-1.4 0V7.7c0-.9.7-1.6 1.6-1.6Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <User
      className={`h-4 w-4 shrink-0 sm:h-7 sm:w-7 ${isDark ? 'text-gray-200' : 'text-[#64748b]'}`}
      aria-label="Propietario"
    />
  );
}

function formatDaysAgo(days: number): string {
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Hace 1 día';
  return `Hace ${days} días`;
}

export function ListingCard({
  listing,
  isFavorite,
  isContacted,
  isNoAnswer = false,
  isDiscarded,
  isUnavailable,
  isRejected = false,
  isRented,
  isHiddenAgency = false,
  contactedAt,
  note,
  onSaveNote,
  onToggleFavorite,
  onToggleCategory,
  onToggleNoAnswer,
  onToggleRejected,
  onToggleHiddenAgency,
  onOpenContact,
  onOpenWhatsApp,
  onOpenTelegram,
  onOpenPhotos,
  onOpenDescription,
  mode = 'catalog',
  accountCategoryLabel,
  onRestore,
  ownerAdsCount = 1,
  onFilterByPhone,
  averagePrice = null,
  sketchImageUrl,
  sketchFlipped = false,
  photoButtonVariant = 'navy',
  sentWhatsAppMessage,
  sentWhatsAppAt,
  currentUserName,
  isCaptadorMode = false,
  requiresUpgrade = false,
  hidePortalInfo = false,
  showBuyButton = false,
  isUnlockedIndividually = false,
  isInCart = false,
  unlockCredits = 0,
  creditsEnabled = false,
  singleListingPrice = '0,99 €',
  onAddListingToCart,
  canClaimFreeWelcome = false,
  onClaimFreeWelcome,
  onUseUnlockCredit,
  onSelectAccessPass,
  onBuyCreditPack,
  showAddedAt = false,
  verification = null,
  canViewVerificationProof = false,
  onOpenVerificationProof,
  onLockedVerificationClick,
  scheduledVisit = null,
  onScheduleVisit,
  showRentalGuides = false,
  onOpenRentalGuide,
  onLockedGuideClick,
  onVerifyListing,
  showStreetNumber = false,
  onOpenListingMap,
  onOpenRoutePlanner,
  onLockedStreetNumberClick,
  onOpenHelp,
  communitySummary = null,
  onOpenCommunityReports,
  layoutVariant = 'default',
  nearbyDistanceKm = null,
  queMeDiraWidget = null,
  canUploadListingPhotos = false,
  uploadedPhotosCount = 0,
  onOpenUploadListingPhotos,
}: ListingCardProps) {
  const [showSentMessageModal, setShowSentMessageModal] = useState(false);
  const [copiedSentMessage, setCopiedSentMessage] = useState(false);
  const [showAllPlans, setShowAllPlans] = useState(false);
  const [activeGuideId, setActiveGuideId] = useState<RentalGuideId | null>(null);
  const [showPlaceHistoryModal, setShowPlaceHistoryModal] = useState(false);
  const [placeHistoryInitialTab, setPlaceHistoryInitialTab] = useState<'history' | 'map'>('history');
  const openPlaceHistory = (tab: 'history' | 'map') => {
    setPlaceHistoryInitialTab(tab);
    setShowPlaceHistoryModal(true);
  };
  const [showPhotoDisclaimer, setShowPhotoDisclaimer] = useState(false);
  const [rowGuidesOpen, setRowGuidesOpen] = useState(false);
  const [rowMessagesOpen, setRowMessagesOpen] = useState(false);
  const [verifiedPreviewOpen, setVerifiedPreviewOpen] = useState(false);
  const [rowNoteDraft, setRowNoteDraft] = useState(note || '');
  const cardRef = useRef<HTMLElement | null>(null);
  const offersPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRowNoteDraft(note || '');
  }, [note]);

  useEffect(() => {
    const handleTourOffers = (event: Event) => {
      const custom = event as CustomEvent<{ open?: boolean }>;
      const firstCard = document.querySelector('[data-tour="listing-card"]');
      if (cardRef.current && firstCard === cardRef.current) {
        setShowAllPlans(Boolean(custom.detail?.open));
      } else if (!custom.detail?.open) {
        setShowAllPlans(false);
      }
    };
    const handleTourGuides = (event: Event) => {
      const custom = event as CustomEvent<{ open?: boolean }>;
      const firstCard = document.querySelector('[data-tour="listing-card"]');
      if (cardRef.current && firstCard === cardRef.current) {
        setRowGuidesOpen(Boolean(custom.detail?.open));
      } else if (!custom.detail?.open) {
        setRowGuidesOpen(false);
      }
    };
    window.addEventListener('rp-tour-offers', handleTourOffers);
    window.addEventListener('rp-tour-guides', handleTourGuides);
    return () => {
      window.removeEventListener('rp-tour-offers', handleTourOffers);
      window.removeEventListener('rp-tour-guides', handleTourGuides);
    };
  }, []);

  useEffect(() => {
    if (!showAllPlans) return;
    const timer = window.setTimeout(() => {
      const panel = offersPanelRef.current;
      if (!panel) return;
      const header = document.querySelector('header');
      const stickyWrap = header?.closest('.sticky') as HTMLElement | null;
      const headerBottom = (stickyWrap || header)?.getBoundingClientRect().bottom || 96;
      const r = panel.getBoundingClientRect();
      const availableH = Math.max(180, window.innerHeight - headerBottom - 16);
      const desiredTop =
        r.height < availableH
          ? headerBottom + Math.max(10, (availableH - r.height) / 2)
          : headerBottom + 10;
      const targetScrollY = Math.max(0, window.scrollY + r.top - desiredTop);
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [showAllPlans]);
  const rawPhone = requiresUpgrade
    ? listing.phoneMasked || formatMaskedPhone(listing.phoneFull)
    : listing.phoneFull || listing.phoneMasked || '';
  const displayPhone = rawPhone
    .replace(/^(?:\+34|0034)\s*/, '')
    .trim();
  const isPhoneMasked = displayPhone.toLowerCase().includes('x');
  const isNewToday = isPublishedToday(listing.publishedDate);
  const effectiveDaysAgo =
    getDaysAgoFromDate(listing.publishedDate) ?? listing.daysAgo;
  const availabilityEstimate = getEstimatedAvailabilityPercent(effectiveDaysAgo);
  const ownerName = getOwnerDisplayName(listing.advertiserName);
  const ownerGender = getOwnerGender(ownerName);
  const rastreaRef = formatRastreaReference(listing);
  const isVerifiedBadgePreview = rastreaRef.trim().toUpperCase() === 'RP-3268';
  const showVerifiedHeaderButton = Boolean(verification) || isVerifiedBadgePreview;
  const safeListingUrl = normalizeSafeListingUrl(listing.listingUrl);
  const isPortalHidden = Boolean(requiresUpgrade || hidePortalInfo);
  const resolvedSketchUrl = sketchImageUrl || getFallbackSketch(listing.id);
  const cardTheme:
    | 'hiddenAgency'
    | 'rejected'
    | 'unavailable'
    | 'discarded'
    | 'noAnswer'
    | 'contacted'
    | 'favorite'
    | 'default' = isHiddenAgency
    ? 'hiddenAgency'
    : isRejected
    ? 'rejected'
    : isUnavailable
    ? 'unavailable'
    : isDiscarded
    ? 'discarded'
    : isNoAnswer
    ? 'noAnswer'
    : isContacted
    ? 'contacted'
    : isFavorite
    ? 'favorite'
    : 'default';

  const isManagedDark =
    cardTheme === 'hiddenAgency' ||
    cardTheme === 'rejected' ||
    cardTheme === 'unavailable' ||
    cardTheme === 'discarded' ||
    cardTheme === 'contacted' ||
    cardTheme === 'favorite';
  const isYellowCard = cardTheme === 'noAnswer';

  const cardSurfaceClass =
    cardTheme === 'hiddenAgency'
      ? 'border-[#b08968] bg-[#6b3e26] text-white shadow-[0_2px_8px_rgba(107,62,38,0.34)]'
      : cardTheme === 'rejected'
      ? 'border-red-300 bg-[#dc2626] text-white shadow-[0_2px_8px_rgba(220,38,38,0.28)]'
      : cardTheme === 'unavailable'
      ? 'border-purple-300 bg-[#7c3aed] text-white shadow-[0_2px_8px_rgba(124,58,237,0.28)]'
      : cardTheme === 'discarded'
      ? 'border-zinc-500 bg-[#1f2937] text-white shadow-[0_2px_6px_rgba(15,23,42,0.24)]'
      : cardTheme === 'noAnswer'
      ? 'border-amber-600 bg-[#facc15] text-[#0f2342] shadow-[0_2px_6px_rgba(202,138,4,0.22)]'
      : cardTheme === 'contacted'
      ? 'border-neutral-600 bg-[#0a0a0a] text-white shadow-[0_2px_6px_rgba(0,0,0,0.32)]'
      : cardTheme === 'favorite'
      ? 'border-white/60 rp-rainbow-card text-white shadow-[0_3px_10px_rgba(15,23,42,0.22)]'
      : 'border-[#d8e0ea] bg-white shadow-[0_1px_2px_rgba(15,35,66,0.04)]';

  const isSale = isSaleListing(listing);
  const priceTone = getPriceTone(listing.price, averagePrice, isSale);
  const priceComparison = getPriceComparisonInfo(listing.price, averagePrice);
  const priceColorClass = isYellowCard
    ? 'text-[#0f2342]'
    : cardTheme === 'hiddenAgency' ||
      cardTheme === 'rejected' ||
      cardTheme === 'unavailable' ||
      cardTheme === 'favorite'
    ? 'text-white'
    : isManagedDark
    ? PRICE_TONE_DARK_CLASSES[priceTone]
    : PRICE_TONE_CLASSES[priceTone];
  const priceBadgeClass = isManagedDark
    ? 'border-white/30 bg-white/15 text-white'
    : isYellowCard
    ? 'border-[#0f2342]/25 bg-white/60 text-[#0f2342]'
    : priceComparison?.direction === 'cheaper'
    ? 'border-[#86efac] bg-[#ecfdf5] text-[#065f46]'
    : priceComparison?.direction === 'expensive'
    ? 'border-[#fdba74] bg-[#fff7ed] text-[#9a3412]'
    : 'border-[#93c5fd] bg-[#eff6ff] text-[#1e40af]';
  const priceTooltip =
    averagePrice !== null && Number.isFinite(averagePrice)
      ? `${
          isSale
            ? 'Precio medio de inmuebles en venta'
            : listing.type === 'Habitación'
            ? 'Precio medio de habitaciones'
            : 'Precio medio de inmuebles en alquiler'
        }: ${Math.round(averagePrice).toLocaleString('es-ES')} €`
      : undefined;
  const cardTitle = generateListingTitle(listing);
  const locationLabel =
    listing.neighborhood &&
    listing.neighborhood.trim().toLowerCase() !==
      listing.city.trim().toLowerCase()
      ? `${listing.neighborhood} · ${listing.city}, ${listing.province}`
      : `${listing.city}, ${listing.province}`;

  const mutedTextClass = isManagedDark
    ? 'text-white/90'
    : isYellowCard
    ? 'text-[#1e293b]'
    : 'text-[#5c6f84]';
  const subtleTextClass = isManagedDark
    ? 'text-white/85'
    : isYellowCard
    ? 'text-[#1e293b]'
    : 'text-[#64748b]';
  const iconClass = isManagedDark
    ? 'text-white/80'
    : isYellowCard
    ? 'text-[#0f2342]/80'
    : 'text-[#7d8da0]';
  const strongTextClass = isManagedDark ? 'text-white' : 'text-[#0f2342]';
  const photoButtonColorClass =
    photoButtonVariant === 'orange'
      ? 'bg-[#ff4d36] hover:bg-[#e63e28]'
      : 'bg-[#06143d] hover:bg-[#102766]';
  const listingPhotoCount = getListingPhotoCount(listing);
  const photoCountNumberClass =
    photoButtonVariant === 'orange'
      ? 'inline-block rounded-[4px] bg-white px-1 py-[1px] font-black leading-none text-[#d9480f] tabular-nums'
      : 'font-black text-[#ff922b] tabular-nums';
  const renderOverlayPhotoLabel = (compact = false) => {
    if (typeof listingPhotoCount !== 'number' || listingPhotoCount <= 0) {
      return compact
        ? 'VER FOTOS'
        : 'VER FOTOS REALES DEL ANUNCIO ORIGINAL';
    }
    const numberNode = (
      <span
        data-testid="listing-photo-count-number"
        className={photoCountNumberClass}
      >
        {listingPhotoCount}
      </span>
    );
    if (compact) {
      return (
        <>
          VER {numberNode} {listingPhotoCount === 1 ? 'FOTO' : 'FOTOS'}
        </>
      );
    }
    return (
      <>
        VER {numberNode}{' '}
        {listingPhotoCount === 1
          ? 'FOTO REAL DEL ANUNCIO ORIGINAL'
          : 'FOTOS REALES DEL ANUNCIO ORIGINAL'}
      </>
    );
  };

  const guideContext: GuideListingContext = {
    propertyType: listing.type,
    price: listing.price,
    reference: rastreaRef,
    location: listing.neighborhood || listing.city,
  };
  const tailoredGuides = getTailoredRentalGuides(listing.type);

  const handleOpenGuideButton = (guideId: RentalGuideId) => {
    if (!showRentalGuides) {
      if (onLockedGuideClick) {
        onLockedGuideClick(guideId, guideContext);
      } else {
        setActiveGuideId(guideId);
      }
      return;
    }
    if (onOpenRentalGuide) {
      onOpenRentalGuide(guideId, guideContext);
    } else {
      setActiveGuideId(guideId);
    }
  };

  const portalLabel = getListingPortalDisplayLabel(listing);

  const rankedPreviews =
    layoutVariant === 'compact-row'
      ? isCaptadorMode
        ? buildTopRankedCaptacionPreviews({
            userDisplayName: currentUserName,
            ownerRawName: listing.advertiserName,
            neighborhood: listing.neighborhood,
            street: listing.street,
            city: listing.city,
            price: listing.price,
            operation: listing.operation,
            limit: 5,
          })
        : buildTopRankedIcebreakerPreviews({
            userDisplayName: currentUserName,
            ownerRawName: listing.advertiserName,
            neighborhood: listing.neighborhood,
            street: listing.street,
            city: listing.city,
            price: listing.price,
            noPhoto: listing.noPhoto,
            limit: 3,
          })
      : [];

  return (
    <article
      ref={cardRef}
      data-tour="listing-card"
      data-card-theme={cardTheme}
      data-layout-variant={layoutVariant}
      className={`@container rounded-xl border transition-colors duration-150 hover:shadow-sm ${
        layoutVariant === 'compact-row' ? 'p-3 sm:p-3.5' : 'p-4 sm:p-5'
      } ${cardSurfaceClass}`}
    >
      {layoutVariant === 'compact-row' ? (
        <div className="space-y-2.5">
          {/* Horizontal Desktop Row (stacks cleanly below container 700px) */}
          <div className="grid grid-cols-1 gap-3 @[700px]:grid-cols-[118px_138px_minmax(0,1fr)_126px_152px] @[700px]:items-start @[700px]:gap-2.5">
            {/* COL 1: Date + Photo thumbnail */}
            <div className="flex flex-row gap-2.5 @[700px]:flex-col @[700px]:gap-1.5">
              <div className="min-w-0 flex-1 @[700px]:flex-none">
                <p
                  data-tour="listing-published-date"
                  className={`text-[10px] font-bold uppercase tracking-wide tabular-nums ${subtleTextClass}`}
                >
                  Publicado
                </p>
                <p className={`text-[12px] font-extrabold leading-tight tabular-nums ${strongTextClass}`}>
                  {listing.publishedDate}
                </p>
                <p className={`text-[10.5px] leading-tight ${subtleTextClass}`}>
                  {formatDaysAgo(effectiveDaysAgo)}
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {isNewToday && (
                    <span
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[9.5px] font-extrabold tracking-wide ${
                        isManagedDark
                          ? 'bg-emerald-500/30 text-emerald-100'
                          : 'bg-[#0b7a4b] text-white'
                      }`}
                    >
                      NUEVO
                    </span>
                  )}
                  {isUnlockedIndividually && (
                    <span
                      className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-extrabold ${
                        isManagedDark
                          ? 'bg-emerald-500/30 text-emerald-100'
                          : 'bg-[#e6f7ef] text-[#0b7a4b]'
                      }`}
                    >
                      <Unlock className="h-2.5 w-2.5" aria-hidden="true" />
                      OK
                    </span>
                  )}
                  {accountCategoryLabel && (
                    <span
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[9.5px] font-semibold ${
                        isManagedDark
                          ? 'bg-white/15 text-gray-100'
                          : 'bg-[#eceff4] text-[#556478]'
                      }`}
                    >
                      {accountCategoryLabel}
                    </span>
                  )}
                </div>
              </div>

              <div data-tour="listing-photo-btn" className="w-[126px] shrink-0 @[700px]:w-full">
                {(() => {
                  const photoDisclaimerText = `Esta imagen es solo una ilustración orientativa creada automáticamente y no corresponde al inmueble real. RastreaPisos no verifica ni se responsabiliza de la existencia, exactitud ni del contenido de las fotografías publicadas por terceros. Para ver las fotografías reales (si existen), pulsa el botón para acceder al anuncio original publicado por el propietario. ¡Gracias y ánimo, que en breve conseguirás tu ${listing.type.toLowerCase()} ideal!`;
                  return (
                    <div
                      title={photoDisclaimerText}
                      className={`group relative aspect-[4/3] w-full overflow-hidden rounded-lg border bg-white ${
                        isManagedDark ? 'border-white/30' : 'border-[#dce3ec]'
                      }`}
                    >
                      <div className={`h-full w-full ${sketchFlipped ? '-scale-x-100' : ''}`}>
                        <img
                          src={resolvedSketchUrl}
                          alt={`Ilustración orientativa de ${listing.type.toLowerCase()} en ${listing.neighborhood}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        data-testid="listing-photo-info-btn"
                        aria-label={
                          showPhotoDisclaimer
                            ? 'Cerrar aviso sobre la ilustración'
                            : 'Ver aviso sobre la ilustración'
                        }
                        aria-expanded={showPhotoDisclaimer}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowPhotoDisclaimer((prev) => !prev);
                        }}
                        className="absolute top-1 right-1 z-20 inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/60 bg-[#06143d]/80 text-white"
                      >
                        {showPhotoDisclaimer ? (
                          <X className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Info className="h-3 w-3" aria-hidden="true" />
                        )}
                      </button>
                      {showPhotoDisclaimer && (
                        <div
                          data-testid="listing-photo-disclaimer"
                          onClick={() => setShowPhotoDisclaimer(false)}
                          className="absolute inset-0 z-10 overflow-y-auto bg-[#06143d]/95 p-1.5 text-[8.5px] leading-tight text-white"
                        >
                          <p className="pr-4">{photoDisclaimerText}</p>
                        </div>
                      )}
                    </div>
                  );
                })()}
                {safeListingUrl && !isPortalHidden ? (
                  <a
                    href={safeListingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-1 inline-flex h-6 w-full items-center justify-center gap-1 rounded px-1.5 text-[9.5px] font-extrabold tracking-tight text-white transition-colors ${photoButtonColorClass}`}
                  >
                    <Images className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{renderOverlayPhotoLabel(true)}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => (onOpenPhotos || onOpenContact)(listing)}
                    className={`mt-1 inline-flex h-6 w-full items-center justify-center gap-1 rounded px-1.5 text-[9.5px] font-extrabold tracking-tight text-white transition-colors ${photoButtonColorClass}`}
                  >
                    <Images className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{renderOverlayPhotoLabel(true)}</span>
                  </button>
                )}
                {listing.noPhoto && (
                  <p
                    data-testid="listing-no-photo-notice"
                    className={`mt-1 inline-flex w-full items-center justify-center gap-1 rounded border px-1 py-0.5 text-[9px] font-bold ${
                      isManagedDark
                        ? 'border-amber-300/40 bg-amber-500/20 text-amber-100'
                        : 'border-amber-300 bg-amber-50 text-amber-950'
                    }`}
                  >
                    <ImageOff className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>Sin fotos</span>
                  </p>
                )}
              </div>
            </div>

            {/* COL 2: Owner, Phone, CHATEAR, CONTACTAR */}
            <div data-tour="listing-owner" className="min-w-0 space-y-1.5">
              <div data-tour="listing-owner-name" className="min-w-0">
                <div className={`inline-flex max-w-full items-center gap-1 text-[12px] font-extrabold ${strongTextClass}`}>
                  <OwnerGenderIcon gender={ownerGender} isDark={isManagedDark} />
                  <span className="truncate">{ownerName}</span>
                </div>
                {ownerAdsCount > 1 && (
                  onFilterByPhone ? (
                    <button
                      type="button"
                      data-testid="listing-owner-ads-count-btn"
                      title={
                        isPhoneMasked
                          ? 'Desbloquea el contacto para ver todos los anuncios de este teléfono'
                          : `Ver los ${ownerAdsCount} anuncios con este teléfono`
                      }
                      onClick={() =>
                        isPhoneMasked
                          ? onOpenContact(listing)
                          : onFilterByPhone(listing)
                      }
                      className={`text-left text-[10px] font-semibold underline decoration-dotted underline-offset-2 transition-colors hover:decoration-solid focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        isManagedDark
                          ? 'text-[#fcd34d] hover:text-white focus-visible:outline-white'
                          : 'text-[#b45309] hover:text-[#92400e] focus-visible:outline-[#b45309]'
                      }`}
                    >
                      {ownerAdsCount} anuncios con este tel.
                    </button>
                  ) : (
                    <p className={`text-[10px] font-semibold ${isManagedDark ? 'text-[#fcd34d]' : 'text-[#b45309]'}`}>
                      {ownerAdsCount} anuncios con este tel.
                    </p>
                  )
                )}
              </div>

              <button
                type="button"
                data-tour="listing-owner-phone"
                onClick={() => onOpenContact(listing)}
                className="flex w-full min-w-0 items-center gap-1.5 text-left transition-opacity hover:opacity-85"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0073b7] text-white">
                  <Phone className="h-2.5 w-2.5 stroke-[2.4]" aria-hidden="true" />
                </span>
                <strong
                  className={`truncate font-mono text-[13.5px] font-extrabold tabular-nums ${
                    isManagedDark ? 'text-white' : 'text-[#06143d]'
                  }`}
                >
                  {displayPhone}
                </strong>
              </button>
              {isPhoneMasked && (
                <p className={`text-[9.5px] ${mutedTextClass}`}>contacto protegido</p>
              )}

              <div data-tour="listing-actions" className="flex flex-col gap-1 pt-0.5">
                {onOpenWhatsApp && (
                  <button
                    type="button"
                    data-tour="listing-chat-btn"
                    onClick={() => onOpenWhatsApp(listing)}
                    className="inline-flex h-7 w-full items-center justify-center gap-1 rounded-md bg-[#25D366] px-2 text-[10.5px] font-extrabold tracking-wide text-white transition-colors hover:bg-[#1fb858]"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>CHATEAR</span>
                  </button>
                )}
                {onOpenTelegram && (
                  <button
                    type="button"
                    data-testid="listing-telegram-btn"
                    onClick={() => onOpenTelegram(listing)}
                    className="inline-flex h-7 w-full items-center justify-center gap-1 rounded-md bg-[#229ED9] px-2 text-[10.5px] font-extrabold tracking-wide text-white transition-colors hover:bg-[#1b8cc2]"
                  >
                    <TelegramIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>TELEGRAM</span>
                  </button>
                )}
                {safeListingUrl && !isPortalHidden ? (
                  <a
                    href={safeListingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-tour="listing-contact-btn"
                    className={`inline-flex h-7 w-full items-center justify-center gap-1 rounded-md bg-[#ff4d36] px-2 text-[10.5px] font-extrabold tracking-wide text-white transition-colors hover:bg-[#e63e28] ${
                      cardTheme === 'rejected' ? 'ring-2 ring-white/80' : ''
                    }`}
                  >
                    <span>CONTACTAR</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    data-tour="listing-contact-btn"
                    onClick={() => onOpenContact(listing)}
                    className={`inline-flex h-7 w-full items-center justify-center gap-1 rounded-md bg-[#ff4d36] px-2 text-[10.5px] font-extrabold tracking-wide text-white transition-colors hover:bg-[#e63e28] ${
                      cardTheme === 'rejected' ? 'ring-2 ring-white/80' : ''
                    }`}
                  >
                    <span>CONTACTAR</span>
                    {safeListingUrl && !isPortalHidden && (
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                )}

                {creditsEnabled &&
                  unlockCredits > 0 &&
                  onUseUnlockCredit &&
                  (requiresUpgrade || showBuyButton) &&
                  !isUnlockedIndividually && (
                    <button
                      type="button"
                      onClick={() => onUseUnlockCredit(listing.id)}
                      className={`inline-flex h-6 w-full items-center justify-center gap-1 rounded-md border px-1.5 text-[10px] font-bold transition-colors ${
                        isManagedDark
                          ? 'border-amber-300/60 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                          : 'border-[#d97706]/50 bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                      }`}
                    >
                      <Coins className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span>Usar 1 crédito</span>
                    </button>
                  )}
              </div>

              <p data-tour="listing-reference" className={`font-mono text-[10px] font-bold tabular-nums ${subtleTextClass}`}>
                Ref: {rastreaRef}
              </p>
              {portalLabel && !isPortalHidden && safeListingUrl ? (
                <a
                  href={safeListingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="listing-portal-link"
                  className={`inline-flex max-w-full items-center gap-1 truncate text-[10px] font-extrabold underline decoration-dotted underline-offset-2 ${
                    isManagedDark ? 'text-white/90 hover:text-white' : 'text-[#0073b7] hover:text-[#06143d]'
                  }`}
                >
                  <span className="truncate">{portalLabel}</span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                </a>
              ) : portalLabel && !isPortalHidden ? (
                <p
                  data-testid="listing-portal-label"
                  className={`truncate text-[10px] font-bold ${subtleTextClass}`}
                >
                  {portalLabel}
                </p>
              ) : null}
            </div>

            {/* COL 3: Badges, Title, Location, Specs, Street+Map, Secondary Actions */}
            <div className="min-w-0 space-y-1.5">
              {/* Ordered badges */}
              <div className="flex flex-wrap items-center gap-1">
                <span
                  data-tour="listing-type-badge"
                  className={`inline-flex h-5 shrink-0 items-center rounded border px-1.5 text-[10px] font-extrabold ${
                    isManagedDark
                      ? 'border-white/30 bg-white/15 text-[#ffd2cc]'
                      : 'border-[#ffcdc6] bg-[#fff0ee] text-[#ff4d36]'
                  }`}
                >
                  {listing.type}
                </span>
                {isHiddenAgency ? (
                  <span
                    data-testid="listing-hidden-agency-badge"
                    className={`inline-flex h-5 shrink-0 items-center gap-0.5 rounded border px-1.5 text-[10px] font-extrabold ${
                      isManagedDark
                        ? 'border-amber-200/70 bg-black/25 text-amber-100'
                        : 'border-rose-300 bg-rose-50 text-rose-800'
                    }`}
                  >
                    <Building2 className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>Inmob. encubierta</span>
                  </span>
                ) : (
                  <span
                    data-testid="listing-particular-badge"
                    className={`inline-flex h-5 shrink-0 items-center gap-0.5 rounded border px-1.5 text-[10px] font-extrabold ${
                      isManagedDark
                        ? 'border-emerald-300/40 bg-emerald-500/25 text-emerald-100'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    <UserCheck className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>Particular</span>
                  </span>
                )}
                <span
                  data-tour="listing-operation-badge"
                  className={`inline-flex h-5 shrink-0 items-center rounded border px-1.5 text-[10px] font-extrabold uppercase ${
                    isManagedDark
                      ? 'border-white/30 bg-white/20 text-white'
                      : isYellowCard
                      ? 'border-[#0f2342]/30 bg-white/75 text-[#0f2342]'
                      : isSale
                      ? 'border-[#c7d2fe] bg-[#eef2ff] text-[#3040cc]'
                      : 'border-[#bae6fd] bg-[#f0f9ff] text-[#0073b7]'
                  }`}
                >
                  {isSale ? 'Venta' : 'Alquiler'}
                </span>
                {isOwnerDirectListing(listing) && (
                  <span
                    className={`inline-flex h-5 items-center gap-0.5 rounded border px-1.5 text-[9.5px] font-extrabold ${
                      isManagedDark
                        ? 'border-emerald-300/40 bg-emerald-500/20 text-emerald-100'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    <ShieldCheck className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>Alta directa</span>
                  </span>
                )}
              </div>

              {/* Title + Location */}
              <h2
                data-tour="listing-title"
                className={`line-clamp-2 text-[13.5px] font-extrabold leading-snug ${strongTextClass}`}
              >
                {cardTitle}
              </h2>
              <p className={`text-[11.5px] font-semibold ${mutedTextClass}`}>{locationLabel}</p>

              {/* Street + Portal + Map */}
              {(listing.street || onOpenListingMap) && (
                <div data-tour="listing-address" className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  {listing.street && (
                    <button
                      type="button"
                      onClick={() => onOpenContact(listing)}
                      className={`inline-flex max-w-full items-center gap-1 font-bold transition-colors ${
                        isManagedDark ? 'text-white/95 hover:text-white' : 'text-[#475569] hover:text-[#06143d]'
                      }`}
                    >
                      <MapPin className={`h-3 w-3 shrink-0 ${isManagedDark ? 'text-[#ffd2cc]' : 'text-[#ff4d36]'}`} aria-hidden="true" />
                      <span className="truncate">{formatStreetAddress(listing.street)}</span>
                    </button>
                  )}
                  {showStreetNumber && listing.streetNumber && (
                    <span
                      className={`inline-flex h-4.5 items-center rounded border px-1 text-[9.5px] font-extrabold tabular-nums ${
                        isManagedDark
                          ? 'border-[#34d399]/50 bg-[#0b7a4b]/35 text-[#a7f3d0]'
                          : 'border-[#86efac] bg-[#ecfdf5] text-[#065f46]'
                      }`}
                    >
                      Portal {listing.streetNumber}
                    </span>
                  )}
                  {!showStreetNumber && listing.streetNumber && (
                    <button
                      type="button"
                      onClick={() => onLockedStreetNumberClick?.(listing)}
                      className={`inline-flex h-4.5 items-center gap-0.5 rounded border px-1 text-[9.5px] font-bold ${
                        isManagedDark
                          ? 'border-[#fcd34d]/40 bg-[#92400e]/30 text-[#fde68a]'
                          : 'border-[#fde68a] bg-[#fffbeb] text-[#92400e]'
                      }`}
                    >
                      <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span>Portal</span>
                    </button>
                  )}
                  {onOpenListingMap && (
                    <button
                      type="button"
                      data-tour="listing-map-btn"
                      onClick={() => onOpenListingMap(listing)}
                      className={`inline-flex h-5 items-center gap-0.5 rounded border px-1.5 text-[10px] font-extrabold whitespace-nowrap transition-colors ${
                        isManagedDark
                          ? 'border-white/35 bg-white/15 text-white hover:bg-white/25'
                          : 'border-[#ffcdc6] bg-[#fff5f3] text-[#c8321e] hover:bg-[#ffe8e4]'
                      }`}
                    >
                      <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span>Ver inmueble en Mapa</span>
                    </button>
                  )}
                  {onOpenRoutePlanner && (
                    <button
                      type="button"
                      data-testid="listing-route-btn"
                      onClick={() => onOpenRoutePlanner(listing)}
                      className={`inline-flex h-5 items-center gap-0.5 rounded border px-1.5 text-[10px] font-extrabold whitespace-nowrap transition-colors ${
                        isManagedDark
                          ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                          : 'border-[#cbd5e1] bg-white text-[#0f2342] hover:border-[#0f2342]'
                      }`}
                    >
                      <Navigation className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span>¿Cómo llegar?</span>
                    </button>
                  )}
                  {typeof nearbyDistanceKm === 'number' && Number.isFinite(nearbyDistanceKm) && (
                    <span className="inline-flex h-5 items-center gap-0.5 rounded border border-[#bbf7d0] bg-[#ecfdf5] px-1.5 text-[10px] font-extrabold text-[#0b7a4b] tabular-nums whitespace-nowrap">
                      <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span>
                        a{' '}
                        {nearbyDistanceKm < 1
                          ? `${Math.round(nearbyDistanceKm * 1000)} m`
                          : `${nearbyDistanceKm.toFixed(nearbyDistanceKm >= 10 ? 0 : 1).replace('.', ',')} km`}
                      </span>
                    </span>
                  )}
                </div>
              )}

              {/* Compact Specs */}
              <div
                data-tour="listing-qualities"
                className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold ${mutedTextClass}`}
              >
                {listing.areaSqm > 0 && (
                  <span data-tour="listing-area" className="inline-flex items-center gap-0.5 tabular-nums">
                    <Maximize2 className={`h-3 w-3 ${iconClass}`} aria-hidden="true" />
                    {listing.areaSqm} m²
                  </span>
                )}
                <span data-tour="listing-rooms" className="inline-flex items-center gap-0.5 tabular-nums">
                  <BedDouble className={`h-3 w-3 ${iconClass}`} aria-hidden="true" />
                  {listing.rooms} {listing.rooms === 1 ? 'hab.' : 'habs.'}
                </span>
                <span data-tour="listing-bathrooms" className="inline-flex items-center gap-0.5 tabular-nums">
                  <Bath className={`h-3 w-3 ${iconClass}`} aria-hidden="true" />
                  {listing.bathrooms} {listing.bathrooms === 1 ? 'baño' : 'baños'}
                </span>
                {listing.isFurnished && (
                  <span className="inline-flex items-center gap-0.5">
                    <Sofa className={`h-3 w-3 ${iconClass}`} aria-hidden="true" />
                    Amueblado
                  </span>
                )}
                {listing.hasElevator ? (
                  <span data-tour="listing-elevator" className="inline-flex items-center gap-0.5">
                    <ArrowUpDown className={`h-3 w-3 ${iconClass}`} aria-hidden="true" />
                    Ascensor
                  </span>
                ) : (
                  <span data-tour="listing-elevator" className="inline-flex items-center gap-0.5">
                    <StairsIcon isDark={isManagedDark} />
                    Sin ascensor
                  </span>
                )}
                {listing.hasTerrace && (
                  <span className="inline-flex items-center gap-0.5">
                    <TerraceIcon isDark={isManagedDark} />
                    Terraza
                  </span>
                )}
              </div>

            </div>

            {/* COL 4: Price, Availability, Messages toggle, Fav/Help */}
            <div className="flex flex-row items-center justify-between gap-2 @[700px]:flex-col @[700px]:items-stretch @[700px]:justify-start @[700px]:gap-1.5">
              <div className="min-w-0">
                <div
                  data-tour="listing-price-row"
                  className="flex flex-wrap items-baseline gap-1"
                  title={priceTooltip}
                >
                  <span className={`text-[18px] font-extrabold leading-none tracking-tight tabular-nums ${priceColorClass}`}>
                    {listing.price.toLocaleString('es-ES')} €
                  </span>
                  {!isSale && (
                    <span className={`text-[10px] font-semibold ${mutedTextClass}`}>/ mes</span>
                  )}
                </div>
                {priceComparison && (
                  <span
                    data-tour="listing-price-percent"
                    className={`mt-1 inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${priceBadgeClass}`}
                  >
                    {priceComparison.direction === 'expensive' && (
                      <ArrowBigUp className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                    )}
                    {priceComparison.direction === 'cheaper' && (
                      <ArrowBigDown className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                    )}
                    <span>{Math.abs(priceComparison.percentDiff)} %</span>
                  </span>
                )}
                {listing.previousPrice && listing.previousPrice !== listing.price && (
                  <p className={`text-[10px] line-through tabular-nums ${isManagedDark ? 'text-white/70' : 'text-[#7d8da0]'}`}>
                    antes {listing.previousPrice.toLocaleString('es-ES')} €
                  </p>
                )}
                {!isRented && !isUnavailable && (
                  <p data-tour="listing-availability" className={`mt-0.5 text-[10px] tabular-nums ${subtleTextClass}`}>
                    Disp: <strong>{availabilityEstimate} %</strong>
                  </p>
                )}
              </div>

              <div className="flex shrink-0 flex-col gap-1 @[700px]:w-full">
                <button
                  type="button"
                  data-tour="listing-messages-box"
                  onClick={() => setRowMessagesOpen((prev) => !prev)}
                  className={`inline-flex h-6.5 w-full items-center justify-center gap-1 rounded-md border px-2 text-[10px] font-extrabold tabular-nums transition-colors ${
                    sentWhatsAppMessage
                      ? isManagedDark
                        ? 'border-[#4ade80]/60 bg-[#1f4d3a] text-[#86efac]'
                        : 'border-[#86efac] bg-[#ecfdf5] text-[#065f46]'
                      : isManagedDark
                      ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                      : 'border-[#cbd5e1] bg-[#f8fafc] text-[#334155] hover:bg-[#f1f5f9]'
                  }`}
                >
                  <WhatsAppIcon className="h-3 w-3 shrink-0" />
                  <span>Mensajes ({sentWhatsAppMessage ? 1 : 0})</span>
                  <ChevronDown className={`h-2.5 w-2.5 transition-transform ${rowMessagesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <div className="flex items-center justify-end gap-1 @[700px]:justify-between">
                  {onOpenHelp && (
                    <button
                      type="button"
                      data-testid="listing-help-btn"
                      onClick={onOpenHelp}
                      aria-label="Ver recorrido de ayuda para anuncio"
                      title="Ver recorrido de ayuda para anuncio"
                      className={`inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md border px-1.5 text-[10px] font-bold transition-colors ${
                        isManagedDark
                          ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                          : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af] hover:bg-[#dbeafe]'
                      }`}
                    >
                      <Compass className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Ayuda</span>
                    </button>
                  )}
                  <button
                    type="button"
                    data-tour="listing-favorite-btn"
                    onClick={() => onToggleFavorite(listing.id)}
                    aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      isFavorite
                        ? 'border-white/60 bg-white/20 text-white'
                        : isManagedDark
                        ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                        : 'border-[#cfd6df] bg-white text-[#64748b] hover:border-[#ff4d36] hover:text-[#ff4d36]'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* COL 5: All 7 Status Checkboxes */}
            <div
              data-tour="listing-status-checks"
              className={`grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px] font-medium @[700px]:grid-cols-1 ${strongTextClass}`}
            >
              <label
                data-tour="listing-check-contacted"
                className="inline-flex min-h-[22px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none"
              >
                <input
                  type="checkbox"
                  checked={isContacted}
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleCategory(listing.id, 'contacted');
                  }}
                  onChange={() => {}}
                  className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] ${isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'}`}
                />
                <span>Ya he contactado</span>
              </label>
              {onToggleNoAnswer && (
                <label
                  data-tour="listing-check-no-answer"
                  className="inline-flex min-h-[22px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none"
                >
                  <input
                    type="checkbox"
                    checked={isNoAnswer}
                    onChange={() => onToggleNoAnswer(listing.id)}
                    className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] ${isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'}`}
                  />
                  <span>No contesta</span>
                </label>
              )}
              <label
                data-tour="listing-check-discarded"
                className="inline-flex min-h-[22px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none"
              >
                <input
                  type="checkbox"
                  checked={isDiscarded}
                  onChange={() => onToggleCategory(listing.id, 'discarded')}
                  className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] ${isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'}`}
                />
                <span>Descartar</span>
              </label>
              <label
                data-tour="listing-check-unavailable"
                className="inline-flex min-h-[22px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none"
              >
                <input
                  type="checkbox"
                  checked={isUnavailable}
                  onChange={() => onToggleCategory(listing.id, 'unavailable')}
                  className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] ${isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'}`}
                />
                <span>No disponible</span>
              </label>
              {onToggleRejected && (
                <label
                  data-tour="listing-check-rejected"
                  className="inline-flex min-h-[22px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none"
                >
                  <input
                    type="checkbox"
                    checked={isRejected}
                    onChange={() => onToggleRejected(listing.id)}
                    className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] ${isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'}`}
                  />
                  <span>Me rechaza</span>
                </label>
              )}
              <label
                data-tour="listing-check-rented"
                className="inline-flex min-h-[22px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none"
              >
                <input
                  type="checkbox"
                  checked={isRented}
                  onChange={() => onToggleCategory(listing.id, 'rented')}
                  className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] ${isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'}`}
                />
                <span>Alquilado</span>
              </label>
              {onToggleHiddenAgency && (
                <label
                  data-tour="listing-check-hidden-agency"
                  className="col-span-2 inline-flex min-h-[22px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none @[700px]:col-span-1"
                >
                  <input
                    type="checkbox"
                    data-testid="listing-hidden-agency-checkbox"
                    checked={isHiddenAgency}
                    onChange={() => onToggleHiddenAgency(listing)}
                    className={`h-3.5 w-3.5 shrink-0 rounded accent-[#8b5a2b] ${isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'}`}
                  />
                  <span>Inmobiliaria encubierta</span>
                </label>
              )}
            </div>
          </div>

          {/* Full-width action bar + NOTAS box */}
          <div
            data-testid="listing-row-actions-bar"
            data-tour="listing-row-actions-bar"
            className={`grid grid-cols-1 gap-2 border-t pt-2 @[700px]:grid-cols-[minmax(0,1fr)_152px] @[700px]:items-end @[700px]:gap-2 ${
              isManagedDark ? 'border-white/20' : 'border-[#e2e8f0]'
            }`}
          >
            <div
              data-tour="listing-secondary-actions"
              className="flex flex-wrap items-center gap-1"
            >
              <button
                type="button"
                data-tour="listing-zone-btn"
                data-testid="listing-history-btn"
                onClick={() => openPlaceHistory('history')}
                className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                  isManagedDark
                    ? 'border-[#93c5fd]/45 bg-[#1e3a8a]/35 text-[#dbeafe] hover:bg-[#1e3a8a]/55'
                    : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af] hover:bg-[#dbeafe]'
                }`}
              >
                <Landmark className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                <span>¿Cómo es la zona?</span>
              </button>
              <button
                type="button"
                data-testid="listing-nearby-btn"
                onClick={() => openPlaceHistory('map')}
                className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                  isManagedDark
                    ? 'border-[#93c5fd]/45 bg-[#1e3a8a]/35 text-[#dbeafe] hover:bg-[#1e3a8a]/55'
                    : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af] hover:bg-[#dbeafe]'
                }`}
              >
                <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                <span>Ver qué hay cerca</span>
              </button>
              {onOpenDescription && (
                <button
                  type="button"
                  data-tour="listing-description-btn"
                  data-testid="open-our-sheet-btn"
                  onClick={() => onOpenDescription(listing)}
                  className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                    isManagedDark
                      ? 'border-white/25 bg-white/10 text-white/90 hover:bg-white/20'
                      : 'border-[#cbd5e1] bg-[#f8fafc] text-[#334155] hover:border-[#94a3b8] hover:bg-[#eef2f6] hover:text-[#0f2342]'
                  }`}
                >
                  <FileText className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  <span>Ver nuestra ficha</span>
                </button>
              )}
              {safeListingUrl &&
                (!isPortalHidden ? (
                  <a
                    href={safeListingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="open-original-ad-btn"
                    className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                      isManagedDark
                        ? 'border-sky-300/40 bg-sky-500/20 text-sky-100 hover:bg-sky-500/30'
                        : 'border-[#0073b7]/35 bg-[#eff6ff] text-[#0073b7] hover:bg-[#dbeafe]'
                    }`}
                  >
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>{getOriginalAdPhotoLabel(listing, 'compact')}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    data-testid="open-original-ad-btn"
                    title="Disponible en Premium o desbloqueando este anuncio"
                    onClick={() => (onOpenPhotos || onOpenContact)(listing)}
                    className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                      isManagedDark
                        ? 'border-amber-300/40 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                        : 'border-[#fde68a] bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                    }`}
                  >
                    <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>{getOriginalAdPhotoLabel(listing, 'compact')}</span>
                  </button>
                ))}
              {onScheduleVisit && (
                <button
                  type="button"
                  data-tour="listing-schedule-btn"
                  onClick={() => onScheduleVisit(listing)}
                  className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                    scheduledVisit && scheduledVisit.status !== 'cancelada'
                      ? isManagedDark
                        ? 'border-[#34d399]/60 bg-[#0b7a4b]/35 text-[#a7f3d0]'
                        : 'border-[#0b7a4b]/40 bg-[#ecfdf5] text-[#065f46]'
                      : isManagedDark
                      ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                      : 'border-[#cfd6df] bg-white text-[#0f2342] hover:border-[#0b7a4b] hover:text-[#0b7a4b]'
                  }`}
                >
                  <CalendarPlus className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  <span>
                    {scheduledVisit && scheduledVisit.status !== 'cancelada'
                      ? `${formatVisitShortDateEs(scheduledVisit.date)} ${scheduledVisit.time}`
                      : 'Agendar visita'}
                  </span>
                </button>
              )}
              {onVerifyListing && (
                <button
                  type="button"
                  onClick={() => {
                    const targets = buildVerifierLaunchTargets(listing);
                    const waBlocked = openVerifierWhatsAppTab(targets.waUrl);
                    onVerifyListing(listing, { waBlocked, alreadyOpenedTabs: true });
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded bg-[#0b7a4b] px-2 text-[9.5px] font-extrabold tracking-tight whitespace-nowrap text-white hover:bg-[#09623d]"
                >
                  <ShieldCheck className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  <span>Verificar</span>
                </button>
              )}
              <button
                type="button"
                data-tour="listing-guides-toggle"
                onClick={() => setRowGuidesOpen((prev) => !prev)}
                className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                  isManagedDark
                    ? 'border-amber-300/45 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                    : 'border-[#fcd34d] bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                }`}
              >
                <Compass className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                <span>Guías ({tailoredGuides.length})</span>
                <ChevronDown className={`h-2.5 w-2.5 transition-transform ${rowGuidesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {verification ? (
                canViewVerificationProof ? (
                  <button
                    type="button"
                    data-tour="listing-report-btn"
                    data-testid="listing-verifier-report-btn"
                    onClick={() => onOpenVerificationProof?.(listing, verification)}
                    className={`inline-flex h-7 items-center gap-1 rounded px-1.5 text-[9.5px] font-extrabold tracking-tight whitespace-nowrap transition-colors ${
                      isManagedDark
                        ? 'bg-white text-[#06143d] hover:bg-slate-100'
                        : 'bg-[#0b7a4b] text-white hover:bg-[#09623d]'
                    }`}
                  >
                    <FileText className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>Informe del Verificador</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-tour="listing-report-btn"
                    data-testid="listing-verifier-report-btn"
                    onClick={() => (onLockedVerificationClick || onOpenContact)(listing)}
                    className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                      isManagedDark
                        ? 'border-white/40 bg-white/15 text-white hover:bg-white/25'
                        : 'border-[#0b7a4b]/40 bg-[#ecfdf5] text-[#065f46] hover:bg-[#d1fae5]'
                    }`}
                  >
                    <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>Informe del Verificador</span>
                  </button>
                )
              ) : (
                <button
                  type="button"
                  data-tour="listing-report-btn"
                  data-testid="listing-verifier-report-btn"
                  disabled
                  title="Todavía no hay informe del verificador para este anuncio"
                  className={`inline-flex h-7 cursor-not-allowed items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap opacity-70 ${
                    isManagedDark
                      ? 'border-white/20 bg-white/5 text-white/70'
                      : 'border-[#dce3ec] bg-[#f8fafc] text-[#64748b]'
                  }`}
                >
                  <FileText className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  <span>Informe del Verificador</span>
                </button>
              )}
              {onOpenCommunityReports && (
                <button
                  type="button"
                  data-tour="listing-community-reports-btn"
                  data-testid="listing-community-reports-btn"
                  onClick={() => onOpenCommunityReports(listing)}
                  className={`inline-flex h-7 items-center gap-1 rounded border px-1.5 text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-colors ${
                    communitySummary?.statusFlag === 'under_review'
                      ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                      : communitySummary?.statusFlag === 'warning'
                      ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                      : isManagedDark
                      ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                      : 'border-[#dce3ec] bg-[#f8fafc] text-[#475569] hover:border-[#0f2342] hover:text-[#06143d]'
                  }`}
                >
                  <Users className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    {communitySummary && communitySummary.totalActive48h > 0
                      ? `Reportes (${communitySummary.totalActive48h})`
                      : 'Sin reportes'}
                  </span>
                </button>
              )}
            </div>

            <div data-tour="listing-row-notes" className="min-w-0">
              <label
                htmlFor={`listing-note-${listing.id}`}
                className={`mb-1 block text-[10px] font-extrabold tracking-wide uppercase ${
                  isManagedDark ? 'text-white/90' : 'text-[#0f2342]'
                }`}
              >
                Notas
              </label>
              <textarea
                id={`listing-note-${listing.id}`}
                data-testid="listing-row-notes"
                rows={1}
                value={rowNoteDraft}
                maxLength={500}
                placeholder="Añade una nota..."
                onChange={(e) => setRowNoteDraft(e.target.value)}
                onBlur={() => {
                  if (!onSaveNote) return;
                  const trimmed = rowNoteDraft.trim();
                  if (trimmed === (note || '').trim()) return;
                  const saved = onSaveNote(listing.id, trimmed);
                  if (saved === false) {
                    setRowNoteDraft(note || '');
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.currentTarget.blur();
                  }
                }}
                className={`block h-[38px] w-full resize-none rounded-md border px-2 py-1 text-[11px] leading-snug transition-colors outline-none ${
                  isManagedDark
                    ? 'border-white/35 bg-white/10 text-white placeholder:text-white/55 focus:border-white/70'
                    : 'border-[#cbd5e1] bg-white text-[#0f2342] placeholder:text-[#94a3b8] focus:border-[#0073b7]'
                }`}
              />
            </div>
          </div>

          {/* Alerts / Verification summary strip */}
          {(verification || communitySummary?.statusFlag === 'warning' || communitySummary?.statusFlag === 'under_review' || contactedAt || (!onSaveNote && note)) && (
            <div className="flex flex-wrap items-center gap-2 border-t border-current/15 pt-2 text-[11px]">
              {verification && (
                <span className="inline-flex items-center gap-1 font-extrabold">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Verificado · {VERIFICATION_STATUS_LABELS[verification.status]}</span>
                </span>
              )}
              {communitySummary?.statusFlag === 'under_review' && (
                <span className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-800">
                  En revisión por RastreaPisos
                </span>
              )}
              {communitySummary?.statusFlag === 'warning' && (
                <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                  Posible incidencia
                </span>
              )}
              {contactedAt && (
                <span className={mutedTextClass}>
                  Contactado el {new Date(contactedAt).toLocaleDateString('es-ES')}
                </span>
              )}
              {!onSaveNote && note && <span className={mutedTextClass}>Nota: {note}</span>}
            </div>
          )}

          {/* Expandable Premium Guides strip */}
          {rowGuidesOpen && (
            <div
              data-tour="listing-rental-guides"
              className={`grid grid-cols-1 gap-1.5 border-t pt-2.5 sm:grid-cols-2 @[700px]:grid-cols-5 ${
                isManagedDark ? 'border-white/20' : 'border-[#e2e8f0]'
              }`}
            >
              {tailoredGuides.map((guide: RentalGuide) => {
                const isUnlocked = showRentalGuides;
                const toneClass = isManagedDark
                  ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                  : guide.accent === 'amber'
                  ? 'border-[#fcd34d] bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                  : guide.accent === 'blue'
                  ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#0c4a6e] hover:bg-[#dbeafe]'
                  : guide.accent === 'emerald'
                  ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46] hover:bg-[#d1fae5]'
                  : guide.accent === 'violet'
                  ? 'border-[#c4b5fd] bg-[#f5f3ff] text-[#5b21b6] hover:bg-[#ede9fe]'
                  : 'border-[#fecaca] bg-[#fff4f2] text-[#991b1b] hover:bg-[#fee2e2]';
                return (
                  <button
                    key={guide.id}
                    type="button"
                    data-tour={`listing-guide-${guide.id}`}
                    data-guide-locked={isUnlocked ? 'false' : 'true'}
                    onClick={() => handleOpenGuideButton(guide.id)}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-lg border px-2 py-2 text-center transition-colors ${toneClass}`}
                  >
                    <span className="inline-flex items-center gap-1 text-[8.5px] font-extrabold uppercase">
                      {!isUnlocked && <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />}
                      <span>{isUnlocked ? `Premium · ${guide.readingTime}` : 'Solo Premium'}</span>
                    </span>
                    <span className="text-[9.5px] font-extrabold leading-tight uppercase">
                      {guide.buttonLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Expandable WhatsApp Messages / TOP 1-3 panel */}
          {rowMessagesOpen && (
            <div
              className={`border-t pt-2.5 ${
                isManagedDark ? 'border-white/20' : 'border-[#e2e8f0]'
              }`}
            >
              {sentWhatsAppMessage ? (
                <div className="rounded-lg border border-[#4ade80]/45 bg-[#1f4d3a] px-3 py-2 text-xs text-white">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-extrabold text-[#86efac]">
                      <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>Mensaje enviado por WhatsApp</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedSentMessage(false);
                        setShowSentMessageModal(true);
                      }}
                      className="text-[11px] font-semibold text-[#86efac] underline"
                    >
                      Ver en grande / copiar
                    </button>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-[11px] leading-relaxed">{sentWhatsAppMessage}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 @[700px]:grid-cols-3">
                  {rankedPreviews.map((item) => (
                    <div
                      key={item.id}
                      data-testid={`ranked-msg-preview-${item.id}`}
                      className={`rounded-lg border p-2 text-left ${
                        isManagedDark
                          ? 'border-white/25 bg-black/15 text-white'
                          : isYellowCard
                          ? 'border-[#0f2342]/20 bg-white/75 text-[#0f2342]'
                          : 'border-[#dbe3ed] bg-[#f8fafc] text-[#1e293b]'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-extrabold ${
                            isManagedDark ? 'bg-[#16a34a]/30 text-[#bbf7d0]' : 'bg-[#ecfdf5] text-[#065f46]'
                          }`}
                        >
                          {item.rankLabel} · {item.scoreLabel}
                        </span>
                        {onOpenWhatsApp && (
                          <button
                            type="button"
                            onClick={() => onOpenWhatsApp(listing)}
                            className="inline-flex h-5 items-center gap-1 rounded bg-[#16a34a] px-1.5 text-[10px] font-extrabold text-white hover:bg-[#15803d]"
                          >
                            <WhatsAppIcon className="h-2.5 w-2.5 shrink-0" />
                            <span>Enviar</span>
                          </button>
                        )}
                      </div>
                      <p className="line-clamp-3 text-[10px] leading-snug">{item.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
      <>
      {/* Top row: Type + availability + favorite heart button */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            data-tour="listing-type-badge"
            className={`inline-flex h-10 shrink-0 items-center justify-center rounded-lg border px-4 text-xs font-extrabold tracking-wide sm:text-[13px] ${
              isManagedDark
                ? 'border-white/30 bg-white/15 text-[#ffd2cc]'
                : 'border-[#ffcdc6] bg-[#fff0ee] text-[#ff4d36]'
            }`}
          >
            {listing.type}
          </span>
          {isHiddenAgency ? (
            <span
              data-testid="listing-hidden-agency-badge"
              title="Anuncio o teléfono en lista negra de inmobiliarias encubiertas"
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-extrabold tracking-wide ${
                isManagedDark
                  ? 'border-rose-300/60 bg-rose-600/85 text-white'
                  : 'border-rose-300 bg-rose-50 text-rose-800'
              }`}
            >
              <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Inmobiliaria encubierta</span>
            </span>
          ) : (
            <span
              data-testid="listing-particular-badge"
              title="Etiquetado como propietario particular (no figura en lista negra)"
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-extrabold tracking-wide ${
                isManagedDark
                  ? 'border-emerald-300/40 bg-emerald-500/25 text-emerald-100'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Particular</span>
            </span>
          )}
          <span
            data-tour="listing-operation-badge"
            className={`inline-flex h-10 shrink-0 items-center justify-center rounded-lg border px-3 text-xs font-extrabold tracking-wide uppercase sm:text-[13px] ${
              isManagedDark
                ? 'border-white/30 bg-white/20 text-white'
                : isYellowCard
                ? 'border-[#0f2342]/30 bg-white/75 text-[#0f2342]'
                : isSale
                ? 'border-[#c7d2fe] bg-[#eef2ff] text-[#3040cc]'
                : 'border-[#bae6fd] bg-[#f0f9ff] text-[#0073b7]'
            }`}
          >
            {isSale ? 'Venta' : 'Alquiler'}
          </span>
          {isNewToday && (
            <span
              className={`inline-flex h-10 shrink-0 items-center justify-center rounded-lg px-3 text-xs font-bold tracking-wide ${
                isManagedDark
                  ? 'bg-emerald-500/25 text-emerald-200'
                  : 'bg-[#e6f7ef] text-[#0b7a4b]'
              }`}
            >
              NUEVO
            </span>
          )}
          {showVerifiedHeaderButton && (
            <button
              type="button"
              data-testid="listing-verified-header-btn"
              title={
                verification
                  ? canViewVerificationProof
                    ? 'Abrir informe de verificación'
                    : 'Anuncio verificado (requiere acceso para ver el informe)'
                  : 'Vista previa del botón Verificado en RP-3268'
              }
              onClick={() => {
                if (verification) {
                  if (canViewVerificationProof) {
                    onOpenVerificationProof?.(listing, verification);
                  } else {
                    (onLockedVerificationClick || onOpenContact)(listing);
                  }
                } else {
                  setVerifiedPreviewOpen((prev) => !prev);
                }
              }}
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-4 text-sm font-extrabold tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3555a3] ${
                isManagedDark
                  ? 'border-indigo-300/60 bg-indigo-400/25 text-indigo-100 hover:bg-indigo-400/35'
                  : 'border-[#a9bce2] bg-[#d6e0f5] text-[#3555a3] hover:bg-[#c5d4f2]'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Verificado</span>
            </button>
          )}
          {isUnlockedIndividually && (
            <span
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-lg px-3 text-xs font-bold tracking-wide ${
                isManagedDark
                  ? 'bg-emerald-500/30 text-emerald-100'
                  : 'bg-[#e6f7ef] text-[#0b7a4b]'
              }`}
            >
              <Unlock className="h-3 w-3" aria-hidden="true" />
              DESBLOQUEADO
            </span>
          )}
          {accountCategoryLabel && (
            <span
              className={`inline-flex h-10 shrink-0 items-center justify-center rounded-lg px-3 text-xs font-semibold ${
                isManagedDark
                  ? 'bg-white/15 text-gray-100'
                  : 'bg-[#eceff4] text-[#556478]'
              }`}
            >
              {accountCategoryLabel}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 sm:w-[240px] md:w-[270px]">
          {onOpenHelp && (
            <button
              type="button"
              data-testid="listing-help-btn"
              onClick={onOpenHelp}
              aria-label="Ver recorrido de ayuda para anuncio"
              title="Ver recorrido de ayuda para anuncio"
              className={`inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-bold transition-colors sm:px-2 sm:text-[10.5px] md:gap-1 md:px-2 md:text-[10.5px] ${
                isManagedDark
                  ? 'border-white/30 bg-white/10 text-white hover:border-white/60 hover:bg-white/20'
                  : isYellowCard
                  ? 'border-[#0f2342]/30 bg-white/55 text-[#0f2342] hover:bg-white/85'
                  : 'border-[#bfdbfe] bg-[#eff6ff] text-[#005a91] hover:border-[#0073b7] hover:bg-[#dbeafe] hover:text-[#06143d]'
              }`}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Ver recorrido de ayuda para anuncio</span>
              <span className="hidden sm:inline md:hidden">Ver recorrido de ayuda</span>
              <span className="sm:hidden">Recorrido</span>
            </button>
          )}
          <button
            type="button"
            data-tour="listing-favorite-btn"
            onClick={() => onToggleFavorite(listing.id)}
            aria-label={
              isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'
            }
            aria-pressed={isFavorite}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isFavorite
                ? isManagedDark
                  ? 'border-white/90 bg-white/90 text-[#ff4d36]'
                  : isYellowCard
                  ? 'border-[#0f2342]/30 bg-white/90 text-[#ff4d36]'
                  : 'border-[#ffbdb5] bg-[#fff3f1] text-[#ff4d36]'
                : isManagedDark
                ? 'border-white/30 bg-white/10 text-white hover:border-white/60 hover:text-[#ff9b8d]'
                : isYellowCard
                ? 'border-[#0f2342]/30 bg-white/40 text-[#0f2342] hover:bg-white/70 hover:text-[#ff4d36]'
                : 'border-[#dce3ec] bg-white text-[#5c6f84] hover:border-[#b5c2d1] hover:text-[#ff4d36]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
            />
          </button>
        </div>
      </div>

      {verifiedPreviewOpen && !verification && isVerifiedBadgePreview && (
        <div
          role="status"
          data-testid="listing-verified-preview-note"
          className={`mt-2 flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs font-semibold ${
            isManagedDark
              ? 'border-indigo-300/50 bg-indigo-500/20 text-indigo-100'
              : 'border-[#b8c8ea] bg-[#eef3fc] text-[#28448a]'
          }`}
        >
          <span>
            Vista previa del botón <strong>Verificado</strong> en {rastreaRef}. Al pulsar en un anuncio verificado se abrirá el informe del verificador.
          </span>
          <button
            type="button"
            onClick={() => setVerifiedPreviewOpen(false)}
            aria-label="Cerrar aviso de vista previa"
            className="shrink-0 rounded p-0.5 hover:bg-black/10"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main card body: info on the left + dedicated VER FOTOS slot on the right */}
      <div className="mt-2 flex flex-col gap-3.5 sm:flex-row sm:items-stretch sm:justify-between sm:gap-5">
        <div className="@container min-w-0 flex-1">
          {/* Attractive unique listing title */}
          <h2
            data-tour="listing-title"
            className={`text-center font-display text-lg font-extrabold leading-snug tracking-tight sm:text-left sm:text-xl ${
              isManagedDark ? 'text-white' : 'text-[#06143d]'
            }`}
          >
            {cardTitle}
          </h2>

          {/* Price */}
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
            <div data-tour="listing-price-row" className="flex items-baseline gap-1.5" title={priceTooltip}>
              <span
                className={`font-display text-2xl font-extrabold tabular-nums sm:text-[26px] ${priceColorClass}`}
              >
                {listing.price.toLocaleString('es-ES')} €
              </span>
              {!isSale && (
                <span className={`text-sm ${mutedTextClass}`}>/ mes</span>
              )}
            </div>
            {priceComparison && (
              <span
                data-tour="listing-price-percent"
                data-testid="price-comparison-badge"
                aria-label={priceComparison.label}
                title={
                  priceTooltip
                    ? `${priceComparison.label} · ${priceTooltip}`
                    : priceComparison.label
                }
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-0.5 text-[13px] font-extrabold leading-tight tabular-nums ${priceBadgeClass}`}
              >
                {priceComparison.direction === 'expensive' && (
                  <ArrowBigUp
                    className={`h-4 w-4 shrink-0 fill-current ${
                      isManagedDark
                        ? 'text-white'
                        : isYellowCard
                        ? 'text-[#0f2342]'
                        : 'text-[#ea580c]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                {priceComparison.direction === 'cheaper' && (
                  <ArrowBigDown
                    className={`h-4 w-4 shrink-0 fill-current ${
                      isManagedDark
                        ? 'text-white'
                        : isYellowCard
                        ? 'text-[#0f2342]'
                        : 'text-[#059669]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span>{Math.abs(priceComparison.percentDiff)} %</span>
              </span>
            )}
            {listing.previousPrice && listing.previousPrice !== listing.price && (
              <span
                className={`text-xs font-medium line-through tabular-nums ${
                  isManagedDark ? 'text-gray-300' : 'text-[#7d8da0]'
                }`}
              >
                antes {listing.previousPrice.toLocaleString('es-ES')} €
              </span>
            )}
          </div>

          {/* Location */}
          <p className={`mt-1 text-center text-sm sm:text-left ${strongTextClass}`}>
            {locationLabel}
          </p>

          {/* Feature icon rows matching 2-row compact layout */}
          <div className={`mt-3 space-y-1.5 text-[13px] font-medium ${mutedTextClass}`}>
            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 sm:justify-start">
              {listing.areaSqm > 0 && (
                <span data-tour="listing-area" className="inline-flex items-center gap-1.5 tabular-nums">
                  <Maximize2 className={`h-3.5 w-3.5 ${iconClass}`} />
                  {listing.areaSqm} m²
                </span>
              )}
              <span data-tour="listing-rooms" className="inline-flex items-center gap-1.5 tabular-nums">
                <BedDouble className={`h-3.5 w-3.5 ${iconClass}`} />
                {listing.rooms} {listing.rooms === 1 ? 'habitación' : 'habitaciones'}
              </span>
              <span data-tour="listing-bathrooms" className="inline-flex items-center gap-1.5 tabular-nums">
                <Bath className={`h-3.5 w-3.5 ${iconClass}`} />
                {listing.bathrooms} {listing.bathrooms === 1 ? 'baño' : 'baños'}
              </span>
            </div>

            <div
              data-tour="listing-qualities"
              className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 sm:justify-start"
            >
              {listing.isFurnished && (
                <span className="inline-flex items-center gap-1.5">
                  <Sofa className={`h-3.5 w-3.5 ${iconClass}`} />
                  Amueblado
                </span>
              )}
              {listing.hasElevator ? (
                <span data-tour="listing-elevator" className="inline-flex items-center gap-1.5">
                  <ArrowUpDown className={`h-3.5 w-3.5 ${iconClass}`} />
                  Ascensor
                </span>
              ) : (
                <span data-tour="listing-elevator" className="inline-flex items-center gap-1.5">
                  <StairsIcon isDark={isManagedDark} />
                  Sin ascensor
                </span>
              )}
              {listing.hasTerrace && (
                <span className="inline-flex items-center gap-1.5">
                  <TerraceIcon isDark={isManagedDark} />
                  Terraza
                </span>
              )}
            </div>
          </div>

          {/* Street address, publication date & RastreaPisos Reference */}
          <div className={`mt-3 space-y-1 text-center text-[13px] sm:text-left ${subtleTextClass}`}>
            {(listing.street || onOpenListingMap || onOpenRoutePlanner) && (
              <div
                data-tour="listing-address"
                className="flex w-full flex-col gap-2"
              >
                {listing.street && (
                  <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
                    <button
                      type="button"
                      onClick={() => onOpenContact(listing)}
                      className={`inline-flex max-w-full items-center justify-center gap-1.5 text-center font-bold transition-colors sm:justify-start sm:text-left ${
                        isManagedDark
                          ? 'text-gray-100 hover:text-white'
                          : 'text-[#5c6f84] hover:text-[#06143d]'
                      }`}
                    >
                      <MapPin
                        className={`h-4 w-4 shrink-0 ${
                          isManagedDark ? 'text-[#ff8f80]' : 'text-[#ff4d36]'
                        }`}
                      />
                      <span className="truncate">{formatStreetAddress(listing.street)}</span>
                    </button>
                    {showStreetNumber && listing.streetNumber && (
                      <span
                        className={`inline-flex h-5 shrink-0 items-center rounded-md border px-1.5 text-[10px] font-extrabold tabular-nums ${
                          isManagedDark
                            ? 'border-[#34d399]/50 bg-[#0b7a4b]/35 text-[#a7f3d0]'
                            : 'border-[#86efac] bg-[#ecfdf5] text-[#065f46]'
                        }`}
                      >
                        Portal {listing.streetNumber}
                      </span>
                    )}
                    {!showStreetNumber && listing.streetNumber && (
                      <button
                        type="button"
                        onClick={() => onLockedStreetNumberClick?.(listing)}
                        title="Número de portal disponible para usuarios Premium"
                        className={`inline-flex h-5 shrink-0 items-center gap-1 rounded-md border px-1.5 text-[10px] font-bold transition-colors ${
                          isManagedDark
                            ? 'border-[#fcd34d]/40 bg-[#92400e]/30 text-[#fde68a] hover:bg-[#92400e]/50'
                            : 'border-[#fde68a] bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                        }`}
                      >
                        <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                        <span>Ver portal · Premium</span>
                      </button>
                    )}
                  </div>
                )}
                {(onOpenListingMap || onOpenRoutePlanner) && (
                  <div
                    className={`grid w-full gap-2 ${
                      onOpenListingMap && onOpenRoutePlanner ? 'grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {onOpenListingMap && (
                      <button
                        type="button"
                        data-tour="listing-map-btn"
                        onClick={() => onOpenListingMap(listing)}
                        className={`inline-flex h-8 w-full min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-extrabold whitespace-nowrap transition-colors @[460px]:text-xs ${
                          isManagedDark
                            ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                            : 'border-[#ffcdc6] bg-[#fff5f3] text-[#c8321e] hover:bg-[#ffe8e4]'
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Ver inmueble en Mapa</span>
                      </button>
                    )}
                    {onOpenRoutePlanner && (
                      <button
                        type="button"
                        data-testid="listing-route-btn"
                        onClick={() => onOpenRoutePlanner(listing)}
                        className={`inline-flex h-8 w-full min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-extrabold whitespace-nowrap transition-colors @[460px]:text-xs ${
                          isManagedDark
                            ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                            : 'border-[#cbd5e1] bg-white text-[#0f2342] hover:border-[#0f2342]'
                        }`}
                      >
                        <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>¿Cómo llegar?</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            <p data-tour="listing-published-date" className="tabular-nums">
              Publicado: {listing.publishedDate} · {formatDaysAgo(effectiveDaysAgo)}
            </p>
            {!isRented && !isUnavailable && (
              <p
                data-tour="listing-availability"
                title="Estimación orientativa según antigüedad: 98 % hoy, −1,5 %/día los primeros 20 días y −0,5 %/día después (mínimo 20 %)."
                className={`text-[11px] leading-snug tabular-nums ${
                  isManagedDark
                    ? 'text-white/55'
                    : availabilityEstimate >= 80
                    ? 'text-[#0b7a4b]/85'
                    : availabilityEstimate >= 55
                    ? 'text-[#92400e]/85'
                    : 'text-[#8c9aad]'
                }`}
              >
                Disponibilidad estimada:{' '}
                <strong className="font-bold">{availabilityEstimate} %</strong>{' '}
                <span className="opacity-75">(según antigüedad)</span>
              </p>
            )}
            {showAddedAt && listing.addedAt && (
              <p
                className={`text-xs font-semibold tabular-nums ${
                  isManagedDark ? 'text-[#6ee7b7]' : 'text-[#0b7a4b]'
                }`}
              >
                Añadido en actualización:{' '}
                {new Date(listing.addedAt).toLocaleString('es-ES')}
              </p>
            )}
            <p data-tour="listing-reference" className="tabular-nums">
              Referencia RastreaPisos:{' '}
              <strong className={`font-mono font-bold ${strongTextClass}`}>
                {rastreaRef}
              </strong>
            </p>
            {(() => {
              const sharedBtnBase =
                'inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border px-3 text-[11.5px] font-bold whitespace-nowrap transition-colors @[460px]:text-xs';

              return (
                <div
                  data-tour="listing-secondary-actions"
                  className="flex w-full flex-col gap-2 pt-2"
                >
                  <div className="grid w-full grid-cols-1 gap-2 @[420px]:grid-cols-2">
                    <button
                      type="button"
                      data-tour="listing-zone-btn"
                      data-testid="listing-history-btn"
                      onClick={() => openPlaceHistory('history')}
                      className={`${sharedBtnBase} ${
                        isManagedDark
                          ? 'border-[#93c5fd]/45 bg-[#1e3a8a]/35 text-[#dbeafe] hover:bg-[#1e3a8a]/55'
                          : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af] hover:border-[#60a5fa] hover:bg-[#dbeafe]'
                      }`}
                    >
                      <Landmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>¿Cómo es la zona?</span>
                    </button>
                    <button
                      type="button"
                      data-testid="listing-nearby-btn"
                      onClick={() => openPlaceHistory('map')}
                      className={`${sharedBtnBase} ${
                        isManagedDark
                          ? 'border-[#93c5fd]/45 bg-[#1e3a8a]/35 text-[#dbeafe] hover:bg-[#1e3a8a]/55'
                          : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af] hover:border-[#60a5fa] hover:bg-[#dbeafe]'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Ver qué hay cerca</span>
                    </button>
                  </div>

                  <div className="flex w-full flex-wrap gap-2">
                    {onOpenDescription && (
                      <button
                        type="button"
                        data-tour="listing-description-btn"
                        data-testid="open-our-sheet-btn"
                        title="Ver nuestra ficha del anuncio"
                        aria-label="Ver nuestra ficha del anuncio"
                        onClick={() => onOpenDescription(listing)}
                        className={`${sharedBtnBase} @[420px]:flex-1 ${
                          isManagedDark
                            ? 'border-white/25 bg-white/10 text-white/90 hover:bg-white/20'
                            : 'border-[#cbd5e1] bg-[#f8fafc] text-[#334155] hover:border-[#94a3b8] hover:bg-[#eef2f6] hover:text-[#0f2342]'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Ver nuestra ficha</span>
                      </button>
                    )}
                    {safeListingUrl &&
                      (!isPortalHidden ? (
                        <a
                          href={safeListingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="open-original-ad-btn"
                          className={`${sharedBtnBase} @[420px]:flex-1 ${
                            isManagedDark
                              ? 'border-sky-300/40 bg-sky-500/20 text-sky-100 hover:bg-sky-500/30'
                              : 'border-[#0073b7]/35 bg-[#eff6ff] text-[#0073b7] hover:bg-[#dbeafe]'
                          }`}
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{getOriginalAdPhotoLabel(listing, 'standard')}</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          data-testid="open-original-ad-btn"
                          title="Disponible en Premium o desbloqueando este anuncio"
                          onClick={() => (onOpenPhotos || onOpenContact)(listing)}
                          className={`${sharedBtnBase} @[420px]:flex-1 ${
                            isManagedDark
                              ? 'border-amber-300/40 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                              : 'border-[#fde68a] bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                          }`}
                        >
                          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{getOriginalAdPhotoLabel(listing, 'standard')}</span>
                        </button>
                      ))}
                    {onScheduleVisit && (
                      <button
                        type="button"
                        data-tour="listing-schedule-btn"
                        onClick={() => onScheduleVisit(listing)}
                        className={`${sharedBtnBase} @[420px]:flex-1 ${
                          scheduledVisit && scheduledVisit.status !== 'cancelada'
                            ? isManagedDark
                              ? 'border-[#34d399]/60 bg-[#0b7a4b]/35 text-[#a7f3d0] hover:bg-[#0b7a4b]/50'
                              : 'border-[#0b7a4b]/40 bg-[#ecfdf5] text-[#065f46] hover:bg-[#d1fae5]'
                            : isManagedDark
                            ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                            : 'border-[#cfd6df] bg-white text-[#0f2342] hover:border-[#0b7a4b] hover:text-[#0b7a4b]'
                        }`}
                      >
                        <CalendarPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {scheduledVisit && scheduledVisit.status !== 'cancelada'
                            ? `Visita: ${formatVisitShortDateEs(scheduledVisit.date)} ${scheduledVisit.time}`
                            : 'Agendar visita'}
                        </span>
                      </button>
                    )}
                  </div>
                  {onVerifyListing &&
                    (safeListingUrl && !isPortalHidden ? (
                      <a
                        href={safeListingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          const targets = buildVerifierLaunchTargets(listing);
                          const waBlocked = openVerifierWhatsAppTab(targets.waUrl);
                          // Defer view switch so the browser completes the native target="_blank" link before unmounting
                          window.setTimeout(() => {
                            onVerifyListing(listing, {
                              waBlocked,
                              alreadyOpenedTabs: true,
                            });
                          }, 60);
                        }}
                        aria-label={`Verificar anuncio ${rastreaRef}`}
                        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-[#09623d]"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Verificar</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const targets = buildVerifierLaunchTargets(listing);
                          const waBlocked = openVerifierWhatsAppTab(targets.waUrl);
                          onVerifyListing(listing, {
                            waBlocked,
                            alreadyOpenedTabs: true,
                          });
                        }}
                        aria-label={`Verificar anuncio ${rastreaRef}`}
                        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-[#09623d]"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Verificar</span>
                      </button>
                    ))}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Dedicated right-side VER FOTOS illustration / button box */}
        <div
          data-tour="listing-photo-btn"
          className="flex shrink-0 flex-col gap-1.5 sm:w-[240px] md:w-[270px]"
        >
          {(() => {
            const photoDisclaimerText = `Esta imagen es solo una ilustración orientativa creada automáticamente y no corresponde al inmueble real. RastreaPisos no verifica ni se responsabiliza de la existencia, exactitud ni del contenido de las fotografías publicadas por terceros. Para ver las fotografías reales (si existen), pulsa el botón para acceder al anuncio original publicado por el propietario. ¡Gracias y ánimo, que en breve conseguirás tu ${listing.type.toLowerCase()} ideal!`;
            return (
              <div
                title={photoDisclaimerText}
                className={`group relative flex aspect-[4/3] w-full overflow-hidden rounded-xl border bg-white sm:min-h-[178px] ${
                  isManagedDark ? 'border-white/25' : 'border-[#dce3ec]'
                }`}
              >
                <div
                  className={`h-full w-full ${sketchFlipped ? '-scale-x-100' : ''}`}
                >
                  <img
                    src={resolvedSketchUrl}
                    alt={`Ilustración orientativa de ${listing.type.toLowerCase()} en ${listing.neighborhood}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <button
                  type="button"
                  data-testid="listing-photo-info-btn"
                  aria-label={
                    showPhotoDisclaimer
                      ? 'Cerrar aviso sobre la ilustración'
                      : 'Ver aviso sobre la ilustración'
                  }
                  aria-expanded={showPhotoDisclaimer}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPhotoDisclaimer((prev) => !prev);
                  }}
                  className="absolute top-2 right-2 z-20 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/60 bg-[#06143d]/75 text-white shadow-sm backdrop-blur-[2px] transition-colors hover:bg-[#06143d] sm:h-6 sm:w-6"
                >
                  {showPhotoDisclaimer ? (
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <div
                  data-testid="listing-photo-disclaimer"
                  onClick={() => {
                    if (showPhotoDisclaimer) setShowPhotoDisclaimer(false);
                  }}
                  className={`absolute inset-x-0 top-0 bottom-[56px] z-10 flex items-center justify-center overflow-y-auto bg-[#06143d]/92 px-2.5 py-1.5 text-center text-[9px] leading-[1.28] text-white transition-opacity duration-150 sm:text-[9.5px] sm:leading-[1.3] ${
                    showPhotoDisclaimer
                      ? 'pointer-events-auto opacity-100'
                      : 'pointer-events-none opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <p className="w-full pr-6 sm:pr-5">{photoDisclaimerText}</p>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/95 via-white/75 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center p-2.5">
                  {safeListingUrl && !isPortalHidden ? (
                    <a
                      href={safeListingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-center text-[11px] font-bold tracking-wide text-white shadow-sm transition-colors ${photoButtonColorClass}`}
                    >
                      <Images className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{renderOverlayPhotoLabel(false)}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => (onOpenPhotos || onOpenContact)(listing)}
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-center text-[11px] font-bold tracking-wide text-white shadow-sm transition-colors ${photoButtonColorClass}`}
                    >
                      <Images className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{renderOverlayPhotoLabel(false)}</span>
                      {safeListingUrl && !isPortalHidden && (
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
          {listing.noPhoto && (
            <div
              data-testid="listing-no-photo-notice"
              className={`flex items-start gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] leading-snug ${
                isManagedDark
                  ? 'border-amber-300/40 bg-amber-500/20 text-amber-100'
                  : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
            >
              <ImageOff
                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                  isManagedDark ? 'text-amber-200' : 'text-amber-700'
                }`}
                aria-hidden="true"
              />
              <span>
                <strong className="font-extrabold">AVISO:</strong> Parece que el propietario NO subió fotos a su anuncio.
              </span>
            </div>
          )}
          {canUploadListingPhotos && onOpenUploadListingPhotos && (
            <button
              type="button"
              data-testid="upload-listing-photos-btn"
              onClick={() => onOpenUploadListingPhotos(listing)}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[11.5px] font-extrabold transition-colors ${
                isManagedDark
                  ? 'border-sky-300/50 bg-sky-500/25 text-sky-50 hover:bg-sky-500/35'
                  : 'border-[#0073b7]/40 bg-[#f0f9ff] text-[#005a8f] hover:bg-[#e0f2fe]'
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Cargar fotos del anuncio
                {uploadedPhotosCount > 0 ? ` (${uploadedPhotosCount})` : ''}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Verification report summary badge (visible to all users; full report gated to paying users & staff) */}
      {verification && (() => {
        const computedDurationMs =
          typeof verification.verificationDurationMs === 'number' &&
          verification.verificationDurationMs >= 0
            ? verification.verificationDurationMs
            : (() => {
                const startIso = verification.verificationStartedAt || verification.clickedAdAt;
                const s = startIso ? new Date(startIso).getTime() : NaN;
                const e = verification.verifiedAt ? new Date(verification.verifiedAt).getTime() : NaN;
                return Number.isFinite(s) && Number.isFinite(e) && e >= s ? e - s : null;
              })();

        return (
          <div
            data-tour="listing-verified-badge"
            className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
              isManagedDark
                ? 'border-white/25 bg-white/10 text-white'
                : verification.status === 'publicado'
                ? 'border-[#9ae0be] bg-[#ecfdf5] text-[#065f46]'
                : verification.status === 'no_disponible'
                ? 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]'
                : 'border-[#fde68a] bg-[#fffbeb] text-[#92400e]'
            }`}
          >
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-extrabold">
                Verificado · {VERIFICATION_STATUS_LABELS[verification.status]}
              </span>
              <span className="tabular-nums opacity-90">
                · {new Date(verification.verifiedAt).toLocaleString('es-ES', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              {computedDurationMs !== null && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums opacity-95">
                  · <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {formatStopwatchMs(computedDurationMs)}
                </span>
              )}
              {verification.verifierName && (
                <span className="text-[11px] opacity-90">
                  · por <strong>{verification.verifierName}</strong>
                </span>
              )}
              {verification.portalRef && !isPortalHidden && (
                <span className="font-mono text-[11px] opacity-85">
                  · Ref. portal: {verification.portalRef}
                </span>
              )}
              {verification.proofCount > 0 && (
                <span className="text-[11px] font-semibold opacity-90">
                  · {verification.proofCount} prueba
                  {verification.proofCount === 1 ? '' : 's'}
                </span>
              )}
              {verification.whatsappChecked && (
                <span className="text-[11px] font-extrabold">
                  · WhatsApp verificado
                </span>
              )}
              {verification.confirmedParticular && (
                <span className="text-[11px] font-extrabold">
                  · Particular confirmado
                </span>
              )}
              {verification.visitsAllowed && (
                <span className="text-[11px] font-extrabold">
                  · Admite visitas
                </span>
              )}
            </div>

          </div>
        );
      })()}

      {/* Direct owner badge + automatic community alert flags */}
      {(() => {
        const isDirect = isOwnerDirectListing(listing);
        const hasAlert =
          communitySummary?.statusFlag === 'warning' ||
          communitySummary?.statusFlag === 'under_review';
        if (!isDirect && !hasAlert) return null;

        return (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {isDirect && (
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${
                  isManagedDark
                    ? 'border-emerald-300/40 bg-emerald-500/20 text-emerald-100'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Alta directa propietario</span>
              </span>
            )}

            {communitySummary?.statusFlag === 'under_review' && (
              <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-800">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
                <span>En revisión por RastreaPisos</span>
              </span>
            )}

            {communitySummary?.statusFlag === 'warning' && (
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                <span>Posible incidencia: revisar antes de llamar</span>
              </span>
            )}
          </div>
        );
      })()}

      {/* Public verifier observations section */}
      {(() => {
        const obsLines = splitObservationLines(verification?.verifierObservations);
        if (obsLines.length === 0) return null;
        return (
          <section
            aria-label="Observaciones del verificador"
            className={`mt-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
              isManagedDark
                ? 'border-white/25 bg-white/10 text-white'
                : 'border-[#bae6fd] bg-[#f0f9ff] text-[#0c4a6e]'
            }`}
          >
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide uppercase">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Observaciones del verificador</span>
            </p>
            <ul className="mt-1.5 space-y-1">
              {obsLines.map((line, idx) => (
                <li key={`${idx}-${line}`} className="flex items-start gap-1.5 leading-snug font-semibold">
                  <span aria-hidden="true" className="mt-0.5 shrink-0">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })()}

      {/* Personal note / contacted timestamp shown inside account lists */}
      {(contactedAt || note) && (
        <div
          className={`mt-3 rounded-lg px-3.5 py-2.5 text-xs ${
            isManagedDark
              ? 'border border-white/15 bg-white/10 text-gray-100'
              : 'bg-[#f8fafc] text-[#4f6278]'
          }`}
        >
          {contactedAt && (
            <p className={`font-semibold ${strongTextClass}`}>
              Contactado el {new Date(contactedAt).toLocaleDateString('es-ES')}
            </p>
          )}
          {note && <p className="mt-0.5 leading-relaxed">Nota: {note}</p>}
        </div>
      )}

      {/* Divider */}
      <div
        className={`my-3 border-t ${
          isManagedDark ? 'border-white/20' : 'border-[#e6ecf2]'
        }`}
      />

      {/* Bottom contact area: left controls + right centered sent WhatsApp message column */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:justify-between sm:gap-5">
        <div className="@container flex min-w-0 flex-1 flex-col">
          {/* Owner name above phone row — aligned symmetrically with the left column width */}
          <div
            data-tour="listing-owner"
            className="flex flex-col items-center space-y-2 text-[13px] sm:items-stretch sm:space-y-2"
          >
            <div
              data-tour="listing-owner-name"
              className={`flex flex-wrap items-center justify-center gap-1.5 sm:flex-nowrap sm:justify-start sm:gap-2.5 ${subtleTextClass}`}
            >
              <span
                className={`font-bold sm:inline-flex sm:w-[132px] sm:shrink-0 sm:items-center sm:text-[15px] sm:leading-none sm:font-normal sm:tracking-tight sm:uppercase @[440px]:w-[146px] @[440px]:text-[17px] ${subtleTextClass}`}
              >
                <span className="sm:hidden">Propietario/a</span>
                <span className="hidden sm:inline">PROPIETARIO/A:</span>
              </span>
              <span className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:justify-start sm:gap-2">
                <span
                  className={`inline-flex items-center gap-1 font-bold sm:gap-2 sm:text-[22px] sm:leading-none sm:font-extrabold @[440px]:text-[26px] ${strongTextClass}`}
                >
                  <OwnerGenderIcon gender={ownerGender} isDark={isManagedDark} />
                  <span>{ownerName}</span>
                </span>
                {ownerAdsCount > 1 && (
                  onFilterByPhone ? (
                    <button
                      type="button"
                      data-testid="listing-owner-ads-count-btn"
                      title={
                        isPhoneMasked
                          ? 'Desbloquea el contacto para ver todos los anuncios de este teléfono'
                          : `Ver los ${ownerAdsCount} anuncios con este teléfono`
                      }
                      onClick={() =>
                        isPhoneMasked
                          ? onOpenContact(listing)
                          : onFilterByPhone(listing)
                      }
                      className={`text-xs font-semibold underline decoration-dotted underline-offset-2 transition-colors hover:decoration-solid focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        isManagedDark
                          ? 'text-[#fcd34d] hover:text-white focus-visible:outline-white'
                          : 'text-[#b45309] hover:text-[#92400e] focus-visible:outline-[#b45309]'
                      }`}
                    >
                      ({ownerAdsCount} anuncios con este teléfono)
                    </button>
                  ) : (
                    <span
                      className={`text-xs font-semibold ${
                        isManagedDark ? 'text-[#fcd34d]' : 'text-[#b45309]'
                      }`}
                    >
                      ({ownerAdsCount} anuncios con este teléfono)
                    </span>
                  )
                )}
              </span>
            </div>

            <button
              type="button"
              data-tour="listing-owner-phone"
              onClick={() => onOpenContact(listing)}
              className="flex w-full flex-col items-center gap-1 text-center transition-opacity hover:opacity-85 sm:flex-row sm:flex-wrap sm:items-center sm:justify-start sm:gap-x-2.5 sm:gap-y-1 sm:text-left"
            >
              <span className="inline-flex items-center justify-center gap-2 sm:w-[132px] sm:shrink-0 sm:justify-start sm:gap-2 @[440px]:w-[146px]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0073b7] text-white sm:h-8 sm:w-8">
                  <Phone className="h-4 w-4 stroke-[2.2]" />
                </span>
                <span
                  className={`${mutedTextClass} shrink-0 sm:text-[13px] sm:leading-none sm:font-bold sm:tracking-tight sm:uppercase`}
                >
                  <span className="sm:hidden">Teléfono</span>
                  <span className="hidden sm:inline">TELEFONO:</span>
                </span>
              </span>
              <span className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 sm:justify-start">
                <strong
                  className={`whitespace-nowrap text-[24px] font-extrabold tracking-tight tabular-nums sm:text-[28px] sm:leading-none @[440px]:text-[36px] @[440px]:tracking-[0.03em] ${
                    isManagedDark ? 'text-white' : 'text-[#06143d]'
                  }`}
                >
                  {displayPhone}
                </strong>
                {isPhoneMasked && (
                  <span className={`text-xs ${mutedTextClass}`}>
                    contacto protegido
                  </span>
                )}
              </span>
            </button>
          </div>

          {/* Action row: CONTACTAR + CHATEAR equal-width symmetric grid, then aligned checkboxes and 5 guides */}
          <div
            data-tour="listing-actions"
            className="mt-3.5 flex w-full flex-col gap-2.5 sm:mt-3 sm:flex-1 sm:items-stretch"
          >
            <div
              className={`grid w-full gap-2.5 sm:gap-3 ${
                onOpenWhatsApp ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {safeListingUrl && !isPortalHidden ? (
                <a
                  href={safeListingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-tour="listing-contact-btn"
                  className={`inline-flex h-11 w-full min-w-0 items-center justify-center gap-1.5 rounded-lg bg-[#ff4d36] px-3 text-[13px] font-bold tracking-wide text-white transition-colors hover:bg-[#e63e28] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm ${
                    cardTheme === 'rejected' ? 'ring-2 ring-white/80' : ''
                  }`}
                >
                  <span className="truncate">CONTACTAR</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  data-tour="listing-contact-btn"
                  onClick={() => onOpenContact(listing)}
                  className={`inline-flex h-11 w-full min-w-0 items-center justify-center gap-1.5 rounded-lg bg-[#ff4d36] px-3 text-[13px] font-bold tracking-wide text-white transition-colors hover:bg-[#e63e28] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm ${
                    cardTheme === 'rejected' ? 'ring-2 ring-white/80' : ''
                  }`}
                >
                  <span className="truncate">CONTACTAR</span>
                  {safeListingUrl && !isPortalHidden && (
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              )}

              {onOpenWhatsApp && (
                <button
                  type="button"
                  data-tour="listing-chat-btn"
                  onClick={() => onOpenWhatsApp(listing)}
                  className="inline-flex h-11 w-full min-w-0 items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-[13px] font-bold tracking-wide text-white transition-colors hover:bg-[#1fb858] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate">CHATEAR</span>
                </button>
              )}
            </div>

            {onOpenTelegram && (
              <button
                type="button"
                data-testid="listing-telegram-btn"
                onClick={() => onOpenTelegram(listing)}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#7dd3fc] bg-[#229ED9] px-3 text-xs font-extrabold tracking-wide text-white transition-colors hover:bg-[#1b8cc2]"
              >
                <TelegramIcon className="h-4 w-4 shrink-0" />
                <span>TELEGRAM</span>
                <span className="hidden text-[10.5px] font-semibold text-white/90 sm:inline">
                  · ¿Sin WhatsApp?
                </span>
              </button>
            )}

            {creditsEnabled &&
              unlockCredits > 0 &&
              onUseUnlockCredit &&
              (requiresUpgrade || showBuyButton) &&
              !isUnlockedIndividually && (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <button
                  type="button"
                  onClick={() => onUseUnlockCredit(listing.id)}
                  className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                    isManagedDark
                      ? 'border-amber-300/60 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                      : 'border-[#d97706]/50 bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                  }`}
                >
                  <Coins className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Usar 1 crédito</span>
                </button>
              </div>
            )}

            <div
              data-tour="listing-status-checks"
              className={`flex w-full flex-col gap-1.5 text-[11.5px] font-medium @[420px]:text-[13px] ${strongTextClass}`}
            >
              <div className="grid w-full grid-cols-2 items-center gap-x-2 gap-y-1.5 @[310px]:grid-cols-[max-content_max-content_max-content] @[310px]:justify-between">
                <label
                  data-tour="listing-check-contacted"
                  className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none @[420px]:gap-2"
                >
                  <input
                    type="checkbox"
                    checked={isContacted}
                    onClick={(e) => {
                      e.preventDefault();
                      onToggleCategory(listing.id, 'contacted');
                    }}
                    onChange={() => {}}
                    className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] @[420px]:h-4 @[420px]:w-4 ${
                      isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                    }`}
                  />
                  <span>Ya he contactado</span>
                </label>

                {onToggleNoAnswer && (
                  <label
                    data-tour="listing-check-no-answer"
                    className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none @[420px]:gap-2"
                  >
                    <input
                      type="checkbox"
                      checked={isNoAnswer}
                      onChange={() => onToggleNoAnswer(listing.id)}
                      className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] @[420px]:h-4 @[420px]:w-4 ${
                        isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                      }`}
                    />
                    <span>No contesta</span>
                  </label>
                )}

                <label
                  data-tour="listing-check-discarded"
                  className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none @[420px]:gap-2"
                >
                  <input
                    type="checkbox"
                    checked={isDiscarded}
                    onChange={() => onToggleCategory(listing.id, 'discarded')}
                    className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] @[420px]:h-4 @[420px]:w-4 ${
                      isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                    }`}
                  />
                  <span>Descartar</span>
                </label>

                <label
                  data-tour="listing-check-unavailable"
                  className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none @[420px]:gap-2"
                >
                  <input
                    type="checkbox"
                    checked={isUnavailable}
                    onChange={() => onToggleCategory(listing.id, 'unavailable')}
                    className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] @[420px]:h-4 @[420px]:w-4 ${
                      isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                    }`}
                  />
                  <span>No disponible</span>
                </label>

                {onToggleRejected && (
                  <label
                    data-tour="listing-check-rejected"
                    className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none @[420px]:gap-2"
                  >
                    <input
                      type="checkbox"
                      checked={isRejected}
                      onChange={() => onToggleRejected(listing.id)}
                      className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] @[420px]:h-4 @[420px]:w-4 ${
                        isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                      }`}
                    />
                    <span>Me rechaza</span>
                  </label>
                )}

                <label
                  data-tour="listing-check-rented"
                  className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none @[420px]:gap-2"
                >
                  <input
                    type="checkbox"
                    checked={isRented}
                    onChange={() => onToggleCategory(listing.id, 'rented')}
                    className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] @[420px]:h-4 @[420px]:w-4 ${
                      isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                    }`}
                  />
                  <span>Alquilado</span>
                </label>
              </div>

              <div className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                {onToggleHiddenAgency && (
                  <label
                    data-tour="listing-check-hidden-agency"
                    className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap select-none @[420px]:gap-2"
                  >
                    <input
                      type="checkbox"
                      data-testid="listing-hidden-agency-checkbox"
                      checked={isHiddenAgency}
                      onChange={() => onToggleHiddenAgency(listing)}
                      className={`h-3.5 w-3.5 shrink-0 rounded accent-[#ff4d36] @[420px]:h-4 @[420px]:w-4 ${
                        isManagedDark ? 'border-white/50' : 'border-[#b8c4d4]'
                      }`}
                    />
                    <span>Es inmobiliaria encubierta</span>
                  </label>
                )}

                <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
                  {verification ? (
                    canViewVerificationProof ? (
                      <button
                        type="button"
                        data-tour="listing-report-btn"
                        data-testid="listing-verifier-report-btn"
                        onClick={() =>
                          onOpenVerificationProof?.(listing, verification)
                        }
                        className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-[10.5px] font-extrabold whitespace-nowrap transition-colors @[420px]:px-2.5 @[420px]:text-[11px] ${
                          isManagedDark
                            ? 'bg-white text-[#06143d] hover:bg-slate-100'
                            : 'bg-[#0b7a4b] text-white hover:bg-[#09623d]'
                        }`}
                      >
                        <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>Informe del Verificador</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-tour="listing-report-btn"
                        data-testid="listing-verifier-report-btn"
                        onClick={() =>
                          (onLockedVerificationClick || onOpenContact)(listing)
                        }
                        className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border px-2 text-[10.5px] font-bold whitespace-nowrap transition-colors @[420px]:px-2.5 @[420px]:text-[11px] ${
                          isManagedDark
                            ? 'border-white/40 bg-white/15 text-white hover:bg-white/25'
                            : 'border-[#0b7a4b]/40 bg-[#ecfdf5] text-[#065f46] hover:bg-[#d1fae5]'
                        }`}
                      >
                        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>Informe del Verificador</span>
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      data-tour="listing-report-btn"
                      data-testid="listing-verifier-report-btn"
                      disabled
                      title="Todavía no hay informe del verificador para este anuncio"
                      className={`inline-flex h-7 shrink-0 cursor-not-allowed items-center gap-1 rounded-md border px-2 text-[10.5px] font-bold whitespace-nowrap opacity-70 @[420px]:px-2.5 @[420px]:text-[11px] ${
                        isManagedDark
                          ? 'border-white/20 bg-white/5 text-white/70'
                          : 'border-[#dce3ec] bg-[#f8fafc] text-[#64748b]'
                      }`}
                    >
                      <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Informe del Verificador</span>
                    </button>
                  )}

                  {onOpenCommunityReports && (
                    <button
                      type="button"
                      data-tour="listing-community-reports-btn"
                      data-testid="listing-community-reports-btn"
                      onClick={() => onOpenCommunityReports(listing)}
                      className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border px-2 text-[10.5px] font-bold whitespace-nowrap transition-colors @[420px]:px-2.5 @[420px]:text-[11px] ${
                        communitySummary?.statusFlag === 'under_review'
                          ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                          : communitySummary?.statusFlag === 'warning'
                          ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                          : isManagedDark
                          ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                          : 'border-[#dce3ec] bg-[#f8fafc] text-[#475569] hover:border-[#0f2342] hover:text-[#06143d]'
                      }`}
                    >
                      <Users className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">
                        {communitySummary && communitySummary.totalActive48h > 0
                          ? `Reportes de usuarios (${communitySummary.totalActive48h})`
                          : 'Sin reportes'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div
              data-tour="listing-rental-guides"
              className="mt-1 grid w-full grid-cols-2 gap-2 sm:flex-1 sm:auto-rows-fr sm:gap-2.5"
            >
              {tailoredGuides.map((guide: RentalGuide, index: number) => {
                const Icon =
                  guide.id === 'anti-estafa'
                    ? ShieldAlert
                    : guide.id === 'documentos'
                    ? FolderCheck
                    : guide.id === 'encontrar-habitacion'
                    ? Compass
                    : guide.id === 'cuanto-ganar'
                    ? Calculator
                    : Lightbulb;
                const isUnlocked = showRentalGuides;
                const isLastOdd =
                  tailoredGuides.length % 2 === 1 &&
                  index === tailoredGuides.length - 1;
                const toneClass = isManagedDark
                  ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                  : guide.accent === 'amber'
                  ? 'border-[#fcd34d] bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                  : guide.accent === 'blue'
                  ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#0c4a6e] hover:bg-[#dbeafe]'
                  : guide.accent === 'emerald'
                  ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46] hover:bg-[#d1fae5]'
                  : guide.accent === 'violet'
                  ? 'border-[#c4b5fd] bg-[#f5f3ff] text-[#5b21b6] hover:bg-[#ede9fe]'
                  : 'border-[#fecaca] bg-[#fff4f2] text-[#991b1b] hover:bg-[#fee2e2]';
                return (
                  <button
                    key={guide.id}
                    type="button"
                    data-tour={`listing-guide-${guide.id}`}
                    data-guide-locked={isUnlocked ? 'false' : 'true'}
                    onClick={() => handleOpenGuideButton(guide.id)}
                    className={`group flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center shadow-xs transition-colors sm:px-2.5 ${
                      isLastOdd ? 'col-span-2' : ''
                    } ${toneClass}`}
                  >
                    <span className="inline-flex flex-wrap items-center justify-center gap-1.5 text-[9.5px] font-extrabold tracking-wide opacity-95">
                      <img
                        src="/assets/aistudio/image_99db041c.png"
                        alt="RastreaPisos"
                        className={`h-3.5 w-auto shrink-0 object-contain ${
                          isManagedDark
                            ? 'rounded-sm bg-white/95 px-1 py-px'
                            : !isUnlocked
                            ? 'opacity-80'
                            : ''
                        }`}
                      />
                      {isUnlocked ? (
                        <>
                          <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="uppercase">Premium · {guide.readingTime}</span>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-[#fef3c7] px-1.5 py-px text-[9px] font-extrabold text-[#92400e] uppercase">
                          <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                          <span>Solo Premium</span>
                        </span>
                      )}
                    </span>
                    <span className="text-[9.5px] font-extrabold leading-tight uppercase sm:text-[10.5px]">
                      {guide.buttonLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: sent WhatsApp message or empty-state notice matching card symmetry */}
        <div
          data-tour="listing-messages-box"
          className="flex shrink-0 flex-col gap-1 sm:w-[240px] md:w-[270px]"
        >
          {sentWhatsAppMessage ? (
            <>
              <p
                className={`text-center text-xs font-extrabold tabular-nums ${
                  isManagedDark ? 'text-[#86efac]' : 'text-[#15803d]'
                }`}
              >
                Mensajes enviados 1
              </p>
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-[#4ade80]/45 bg-[#1f4d3a] px-4 py-3 text-center">
                <p className="inline-flex flex-wrap items-center justify-center gap-1.5 text-center text-sm font-extrabold leading-snug text-[#86efac]">
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>¡Le has enviado este mensaje al propietario/a!</span>
                </p>
                {sentWhatsAppAt && (
                  <p className="mt-0.5 text-[10px] font-medium text-[#bbf7d0] tabular-nums">
                    {new Date(sentWhatsAppAt).toLocaleString('es-ES')}
                  </p>
                )}
                <p className="mt-2 whitespace-pre-wrap text-center text-xs leading-relaxed text-white">
                  {sentWhatsAppMessage}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCopiedSentMessage(false);
                    setShowSentMessageModal(true);
                  }}
                  className="mt-2 text-[11px] font-semibold text-[#86efac] underline decoration-[#86efac]/60 underline-offset-2 hover:text-white"
                >
                  Ver en grande / copiar
                </button>
              </div>
            </>
          ) : (
            <>
              <p
                className={`text-center text-xs font-extrabold tabular-nums ${
                  isManagedDark
                    ? 'text-white/90'
                    : isYellowCard
                    ? 'text-[#0f2342]'
                    : 'text-[#64748b]'
                }`}
              >
                Mensajes enviados 0
              </p>
              <div
                onClick={() => onOpenWhatsApp?.(listing)}
                role={onOpenWhatsApp ? 'button' : undefined}
                tabIndex={onOpenWhatsApp ? 0 : undefined}
                onKeyDown={(e) => {
                  if (onOpenWhatsApp && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onOpenWhatsApp(listing);
                  }
                }}
                data-testid="empty-messages-box"
                className={`flex min-h-[124px] flex-1 flex-col rounded-2xl border-2 px-3.5 py-3 text-left transition-colors ${
                  isManagedDark
                    ? 'border-white/40 bg-black/15 text-white hover:border-white/60 hover:bg-black/25'
                    : isYellowCard
                    ? 'border-[#0f2342]/30 bg-white/35 text-[#0f2342] hover:border-[#0f2342]/50 hover:bg-white/50'
                    : 'border-[#94a3b8] bg-[#f8fafc] text-[#475569] hover:border-[#64748b] hover:bg-[#f1f5f9]'
                } ${onOpenWhatsApp ? 'cursor-pointer' : ''}`}
              >
                <div className="text-center">
                  <p
                    className={`mb-1 text-xs leading-snug font-extrabold uppercase tracking-tight ${
                      isManagedDark ? 'text-white' : 'text-[#0f2342]'
                    }`}
                  >
                    ¡TODAVÍA NO HAS CONTACTADO!
                  </p>
                  <p className="mx-auto max-w-[240px] text-[11px] leading-snug font-semibold">
                    ¡Aquí aparecerán los mensajes que has enviado por WhatsApp a
                    través del chat de RastreaPisos!
                  </p>
                </div>

                <div
                  className={`mt-2.5 border-t pt-2.5 ${
                    isManagedDark
                      ? 'border-white/25'
                      : isYellowCard
                      ? 'border-[#0f2342]/20'
                      : 'border-[#cbd5e1]'
                  }`}
                >
                  <p
                    className={`mb-2 text-center text-[11px] leading-snug font-extrabold ${
                      isManagedDark
                        ? 'text-[#86efac]'
                        : isCaptadorMode
                        ? 'text-[#0f766e]'
                        : 'text-[#0b7a4b]'
                    }`}
                  >
                    {isCaptadorMode
                      ? 'Mensajes de captación inmobiliaria listos para enviar'
                      : '¡Estos son algunos de los mensajes que podrías enviar a este contacto!'}
                  </p>

                  <div
                    data-testid="ranked-msgs-scroll"
                    className="max-h-[290px] space-y-1.5 overflow-y-auto pr-0.5 sm:max-h-[310px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {(isCaptadorMode
                      ? buildTopRankedCaptacionPreviews({
                          userDisplayName: currentUserName,
                          ownerRawName: listing.advertiserName,
                          neighborhood: listing.neighborhood,
                          street: listing.street,
                          city: listing.city,
                          price: listing.price,
                          operation: listing.operation,
                          limit: 5,
                        })
                      : buildTopRankedIcebreakerPreviews({
                          userDisplayName: currentUserName,
                          ownerRawName: listing.advertiserName,
                          neighborhood: listing.neighborhood,
                          street: listing.street,
                          city: listing.city,
                          price: listing.price,
                          noPhoto: listing.noPhoto,
                          limit: 3,
                        })
                    ).map((item) => (
                      <div
                        key={item.id}
                        data-testid={`ranked-msg-preview-${item.id}`}
                        className={`rounded-xl border p-2 text-left ${
                          isManagedDark
                            ? 'border-white/20 bg-white/10 text-white'
                            : isYellowCard
                            ? 'border-[#0f2342]/20 bg-white/75 text-[#0f2342]'
                            : 'border-[#dbe3ed] bg-white text-[#1e293b]'
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide ${
                              isManagedDark
                                ? 'bg-[#16a34a]/30 text-[#bbf7d0]'
                                : 'bg-[#ecfdf5] text-[#065f46]'
                            }`}
                          >
                            {item.rankLabel} · {item.scoreLabel}
                          </span>
                          {onOpenWhatsApp && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenWhatsApp(listing);
                              }}
                              className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md bg-[#16a34a] px-2 text-[10.5px] font-extrabold text-white transition-colors hover:bg-[#15803d]"
                            >
                              <WhatsAppIcon className="h-3 w-3 shrink-0" />
                              <span>Enviar</span>
                            </button>
                          )}
                        </div>
                        <p className="line-clamp-3 whitespace-pre-line text-[10.5px] leading-snug">
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      </>
      )}

      {/* Clean 2-button one-time access bar below the listing */}
      {(requiresUpgrade || showBuyButton) &&
        !isUnlockedIndividually &&
        (onAddListingToCart || onSelectAccessPass) && (
          <div
            data-tour="listing-buy-bar"
            className={`mt-3 border-t pt-3 ${
              isManagedDark
                ? 'border-white/20'
                : isYellowCard
                ? 'border-[#0f2342]/20'
                : 'border-[#e2e8f0]'
            }`}
          >
            {canClaimFreeWelcome && onClaimFreeWelcome && (
              <button
                type="button"
                data-tour="listing-free-welcome-btn"
                onClick={() => onClaimFreeWelcome(listing)}
                className="mb-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#09623d] sm:text-[13px]"
              >
                <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Desbloquear mi 1er contacto GRATIS</span>
              </button>
            )}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {onAddListingToCart && (
                <button
                  type="button"
                  data-tour="listing-buy-single-btn"
                  onClick={() => onAddListingToCart(listing)}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#f97316] px-3 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#ea580c] sm:flex-1 sm:text-[13px]"
                >
                  <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {isInCart
                      ? `En carrito · ${singleListingPrice}`
                      : `Este contacto · ${singleListingPrice}`}
                  </span>
                </button>
              )}
              {creditsEnabled && onBuyCreditPack && (
                <button
                  type="button"
                  onClick={() => setShowAllPlans(true)}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border-2 border-[#d97706] bg-[#fffbeb] px-3 text-xs font-extrabold text-[#92400e] shadow-sm transition-colors hover:bg-[#fef3c7] sm:flex-1 sm:text-[13px]"
                >
                  <Coins className="h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
                  <span className="truncate">Comprar créditos · desde 4 €</span>
                </button>
              )}
              {onSelectAccessPass && (
                <button
                  type="button"
                  data-tour="listing-buy-offers-btn"
                  onClick={() => setShowAllPlans((prev) => !prev)}
                  aria-expanded={showAllPlans}
                  className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0f2342] px-3 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#1e3a5f] sm:flex-1 sm:text-[13px] ${
                    isManagedDark ? 'border border-white/30' : ''
                  }`}
                >
                  <span className="truncate">Desde 3 € · Ver ofertas</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                      showAllPlans ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>

            <p
              className={`mt-1.5 text-center text-[11px] font-medium ${
                isManagedDark ? 'text-white/75' : 'text-[#64748b]'
              }`}
            >
              Pago único · Acceso inmediato · Sin renovaciones automáticas
            </p>

            {showAllPlans && (onSelectAccessPass || (creditsEnabled && onBuyCreditPack)) && (
              <div
                ref={offersPanelRef}
                data-tour="listing-offers-panel"
                data-offers-panel="true"
                className="mt-2.5 scroll-mt-28 space-y-2 rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-2.5 text-[#0f2342] shadow-sm sm:p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10.5px] font-extrabold tracking-wide text-[#0f2342] uppercase sm:text-[11px]">
                    Todas las ofertas · Pago único sin renovaciones
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAllPlans(false)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#d6dee8] bg-white px-2 py-0.5 text-[10.5px] font-bold text-[#475569] hover:bg-slate-50 hover:text-[#0f2342]"
                    aria-label="Cerrar ofertas"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                    <span>Cerrar</span>
                  </button>
                </div>

                {creditsEnabled && onBuyCreditPack && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-extrabold tracking-wide text-[#92400e] uppercase">
                      Bonos de créditos (no caducan al mes)
                    </p>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => onBuyCreditPack('pack_5')}
                        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border-2 border-[#f59e0b] bg-[#fffbeb] px-2.5 py-1.5 text-left text-[11.5px] font-bold text-[#78350f] transition-colors hover:bg-[#fef3c7] sm:text-xs"
                      >
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Coins className="h-3.5 w-3.5 shrink-0 text-[#d97706]" aria-hidden="true" />
                          <span className="leading-tight">Bono 5 · 0,80 €/ud. (-19 %)</span>
                        </span>
                        <span className="shrink-0 font-extrabold text-[#92400e] tabular-nums">4 €</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onBuyCreditPack('pack_15')}
                        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border-2 border-[#d97706] bg-[#fef3c7] px-2.5 py-1.5 text-left text-[11.5px] font-extrabold text-[#78350f] transition-colors hover:bg-[#fde68a] sm:text-xs"
                      >
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Coins className="h-3.5 w-3.5 shrink-0 text-[#b45309]" aria-hidden="true" />
                          <span className="leading-tight">Bono 15 · 0,65 €/ud. (-34 %)</span>
                        </span>
                        <span className="shrink-0 font-extrabold text-[#78350f] tabular-nums">9,75 €</span>
                      </button>
                    </div>
                  </div>
                )}

                {onSelectAccessPass && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold tracking-wide text-[#4f6278] uppercase">
                      Pases de acceso ilimitado
                    </p>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => onSelectAccessPass('access_1d')}
                        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border border-[#cfd6df] bg-white px-2.5 py-1.5 text-left text-[11.5px] font-bold text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 sm:text-xs"
                      >
                        <span className="leading-tight">Todos los contactos · 1 día</span>
                        <span className="shrink-0 font-extrabold text-[#0f2342] tabular-nums">3 €</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAccessPass('access_7d')}
                        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border border-[#cfd6df] bg-white px-2.5 py-1.5 text-left text-[11.5px] font-bold text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 sm:text-xs"
                      >
                        <span className="leading-tight">Todos los contactos · 7 días</span>
                        <span className="shrink-0 font-extrabold text-[#0f2342] tabular-nums">5 €</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAccessPass('access_15d')}
                        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border border-[#cfd6df] bg-white px-2.5 py-1.5 text-left text-[11.5px] font-bold text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 sm:text-xs"
                      >
                        <span className="leading-tight">Todos los contactos · 15 días</span>
                        <span className="shrink-0 font-extrabold text-[#0f2342] tabular-nums">7 €</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAccessPass('access_30d')}
                        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border border-[#cfd6df] bg-white px-2.5 py-1.5 text-left text-[11.5px] font-bold text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 sm:text-xs"
                      >
                        <span className="leading-tight">Todos los contactos · 30 días</span>
                        <span className="shrink-0 font-extrabold text-[#0f2342] tabular-nums">9 €</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAccessPass('access_60d')}
                        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border-2 border-[#0b7a4b] bg-[#ecfdf5] px-2.5 py-1.5 text-left text-[11.5px] font-extrabold text-[#064e3b] transition-colors hover:bg-[#d1fae5] sm:col-span-2 sm:text-xs"
                      >
                        <span className="leading-tight">Todos los contactos · 60 días</span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 tabular-nums">
                          <span className="rounded bg-[#0b7a4b] px-1.5 py-0.5 text-[9.5px] font-extrabold tracking-wide text-white uppercase">
                            Mejor valor
                          </span>
                          <span className="font-extrabold text-[#064e3b]">10 €</span>
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      {/* Optional Restore button inside Mi cuenta */}
      {mode === 'account' && onRestore && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => onRestore(listing.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              isManagedDark
                ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                : 'border-[#cfd6df] bg-white text-[#0f2342] hover:bg-[#f4f6f9]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Volver al listado principal</span>
          </button>
        </div>
      )}

      {/* Embedded ¿QUÉ ME DIRÁ? room betting widget */}
      {queMeDiraWidget}

      {/* Sent WhatsApp message preview modal */}
      {showSentMessageModal && sentWhatsAppMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06143d]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Mensaje enviado por WhatsApp"
          onClick={() => setShowSentMessageModal(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#dce3ec] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <WhatsAppIcon className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#0f2342]">
                    Mensaje enviado por WhatsApp
                  </h3>
                  <p className="text-xs text-[#5c6f84]">
                    Para {ownerName}
                    {sentWhatsAppAt
                      ? ` · ${new Date(sentWhatsAppAt).toLocaleString('es-ES')}`
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSentMessageModal(false)}
                aria-label="Cerrar"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0f2342]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 whitespace-pre-wrap rounded-lg border border-[#d4e8dc] bg-[#f2fbf6] p-3.5 text-sm leading-relaxed text-[#0f2342]">
              {sentWhatsAppMessage}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(sentWhatsAppMessage);
                    setCopiedSentMessage(true);
                    setTimeout(() => setCopiedSentMessage(false), 1800);
                  } catch {
                    // ignore clipboard errors
                  }
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3.5 text-xs font-semibold text-[#0f2342] hover:bg-slate-50"
              >
                {copiedSentMessage ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowSentMessageModal(false)}
                className="h-9 rounded-lg bg-[#0f2342] px-4 text-xs font-bold text-white hover:bg-[#193561]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <RentalGuideModal
        guideId={activeGuideId}
        locked={!showRentalGuides}
        listingContext={guideContext}
        onChangeGuide={setActiveGuideId}
        onClose={() => setActiveGuideId(null)}
      />

      <PlaceHistoryModal
        history={
          showPlaceHistoryModal
            ? resolveListingPlaceHistory({
                province: listing.province,
                city: listing.city,
                neighborhood: listing.neighborhood,
              })
            : null
        }
        zoneContext={
          showPlaceHistoryModal
            ? (() => {
                const coords = resolveListingCoords(listing);
                return {
                  street: listing.street,
                  streetNumber: showStreetNumber ? listing.streetNumber : undefined,
                  neighborhood: listing.neighborhood,
                  city: listing.city,
                  province: listing.province,
                  lat: coords.lat,
                  lng: coords.lng,
                  isSale: isSaleListing(listing),
                };
              })()
            : undefined
        }
        initialTab={placeHistoryInitialTab}
        onClose={() => setShowPlaceHistoryModal(false)}
      />
    </article>
  );
}
