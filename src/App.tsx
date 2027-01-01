import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, ChevronDown, ChevronUp, LayoutList, Link2, List, Map as MapIcon, Navigation, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import {
  APP_VERSION,
  AppView,
  AuthSessionUser,
  BillingInvoice,
  CommissionConditions,
  CrmActivityType,
  CrmNote,
  CrmPayoutRecord,
  CrmUserRecord,
  CrmVisitAppointment,
  FilterState,
  ListingVerificationRecord,
  PropertyListing,
  ScheduledVisit,
  SyncConfig,
  USER_PLAN_LABELS,
  USER_ROLE_LABELS,
  UserAccountData,
  UserListingCategory,
  UserProfile,
  VerificationProofImage,
  VerifiedPack,
  VerifierSession,
  VisitStatus,
} from './types';
import { PROPERTY_LISTINGS } from './data/listings';
import {
  buildListingFingerprint,
  isValenciaProvinceListing,
  mergeSyncedListings,
  normalizePhoneDigits,
  parseRastreaPisosCsv,
} from './lib/csvParser';
import {
  DEFAULT_SYNC_CONFIG,
  fetchSyncConfigFromFirestore,
  loadCachedSyncedListings,
  loadSyncConfig,
  saveCachedSyncedListings,
  saveSyncConfig,
  saveSyncConfigToFirestore,
  syncListingsFromUrl,
} from './lib/sync';
import {
  PaymentMethod,
  createPendingInvoice,
  getPremiumDaysRemaining,
  getPremiumRemainingMs,
  markInvoicePaid,
  normalizeInvoicesForPlan,
} from './lib/billing';
import {
  clearAccessToken,
  clearLocalSession,
  emailSignIn,
  emailSignUp,
  googleSignIn,
  initAuth,
  loadLocalSession,
  logout,
  reconnectGoogleDrive,
  refreshAuthEmailVerified,
  requestPasswordReset,
  resendVerificationEmail,
  resetGoogleSignInState,
  translateAuthError,
} from './lib/auth';
import {
  createInvoiceInFirestore,
  createSupportMessageInFirestore,
  deleteInvoiceFromFirestore,
  loadUserAccountFromFirestore,
  payInvoiceInFirestore,
  recordStorePurchaseInFirestore,
  syncListingsStateToFirestore,
  syncProfileAndFiltersToFirestore,
  syncRestoredBackupToFirestore,
} from './lib/firestore';
import {
  deleteAlertFromFirestore,
  deleteProcedureFromFirestore,
  deleteSavedFilterFromFirestore,
  deleteTicketFromFirestore,
  diffRecordsById,
  loadAlertsFromFirestore,
  loadProceduresFromFirestore,
  loadSavedFiltersFromFirestore,
  loadTicketsFromFirestore,
  loadUserPreferencesFromFirestore,
  saveAlertToFirestore,
  saveProcedureToFirestore,
  saveSavedFilterToFirestore,
  saveTicketToFirestore,
  saveUserPreferencesToFirestore,
} from './lib/userCloudSync';
import {
  ADMIN_CONTACT_EMAIL,
  ADMIN_EMAILS,
  DEFAULT_FILTERS,
  loadUserAccountData,
  saveUserAccountData,
} from './lib/storage';
import {
  getAvailablePublicationDates,
  isPublishedToday,
  matchesPublicationDateRange,
  normalizeSpanishDate,
  parseSpanishDateKey,
} from './lib/dateFilter';
import {
  canContactViaWhatsApp,
  hasOwnerReplied,
  matchesVerificationFilters,
} from './lib/verifierObservations';
import {
  AREA_RANGE_FILTER_OPTIONS,
  BATHROOM_FILTER_OPTIONS,
  FEATURE_FILTER_OPTIONS,
  ROOM_FILTER_OPTIONS,
  calculateCategoryPriceStats,
  formatRastreaReference,
  getListingAreaRangeLabel,
  getListingBathroomsLabel,
  getListingElevatorLabel,
  getListingFeatureLabels,
  getListingOperationLabel,
  getListingPortals,
  getListingRoomsLabel,
  getListingSubTypeLabel,
  isResidentialPropertySubType,
  isSaleListing,
  matchesLocationSelection,
  matchesPhoneQuery,
  matchesPropertyTypeFilter,
  matchesReferenceQuery,
  shouldShowListingByStatus,
} from './lib/listingFilters';
import { assignListingSketches } from './lib/listingSketches';
import { AuthModal, AuthModalMode } from './components/AuthModal';
import { Header } from './components/Header';
import {
  FilterFacetCounts,
  FilterSidebar,
} from './components/FilterSidebar';
import { ListingCard } from './components/ListingCard';
import { ListingMiniMapModal } from './components/ListingMiniMapModal';
import { CommunityReportsModal } from './components/CommunityReportsModal';
import { FreeTrialLandingView } from './components/FreeTrialLandingView';
import { OwnerPropertiesView } from './components/OwnerPropertiesView';
import {
  type CommunityReportEntry,
  type CommunityReportReason,
  type CommunityRewardNotice,
  getListingReportSummary,
  getOrCreateAnonVisitorKey,
  hashAnonymousUserId,
  loadCommunityReports,
  loadRewardNotices,
  resetListingReports,
  resolveReporterWeightMultiplier,
  saveCommunityReports,
  saveRewardNotices,
  submitCommunityReport,
} from './lib/communityReports';
import {
  type OwnerPropertyStatus,
  type UnifiedPropertyRecord,
  loadOwnerProperties,
  mergeUnifiedListings,
  saveOwnerProperties,
} from './lib/unifiedProperties';
import {
  loadLeads,
  saveLeadToFirestore,
  saveLeads,
} from './lib/leads';
import { ListingsMapView } from './components/ListingsMapView';
import { MapListingModal } from './components/MapListingModal';
import { ContactModal } from './components/ContactModal';
import { DescriptionModal } from './components/DescriptionModal';
import { WhatsAppModal, type ChatChannel } from './components/WhatsAppModal';
import { AccountHubView } from './components/AccountHubView';
import { ChatsHistoryView } from './components/ChatsHistoryView';
import { RealEstateProceduresView } from './components/RealEstateProceduresView';
import { ContractsView } from './components/ContractsView';
import { loadContractsWorkspace } from './lib/contractsStorage';
import { HerramientasView } from './components/HerramientasView';
import { AccountStatsView } from './components/AccountStatsView';
import { SupportTicketsView } from './components/SupportTicketsView';
import { PropertyDetailSheetView } from './components/PropertyDetailSheetView';
import { MortgageCalculatorView } from './components/MortgageCalculatorPanel';
import { HomeLandingView } from './components/HomeLandingView';
import {
  PropertyValuationView,
  type ValuationPrefillPayload,
} from './components/PropertyValuationView';
import { BuyerDemandsView } from './components/BuyerDemandsView';
import { PublishFreeFlowView } from './components/PublishFreeFlowView';
import { NeighborhoodExplorerView } from './components/NeighborhoodExplorerView';
import { AgencyDelegateView } from './components/AgencyDelegateView';
import { AgencyMicrositeView } from './components/AgencyMicrositeView';
import { ExtendedTourModal } from './components/ExtendedTourModal';
import {
  type ExtendedTourDefinition,
  MAP_DRAW_TOUR_ID,
  findExtendedTourById,
} from './lib/extendedTours';
import { AgencyMicrositePanel } from './components/AgencyMicrositePanel';
import { RecommendedAgencyBanner } from './components/RecommendedAgencyBanner';
import {
  type AgencyMicrositeConfig,
  buildMicrositePath,
  deleteAgencyMicrosite,
  dismissRecommendedBanner,
  findAgencyBySlug,
  getRecommendedAgency,
  isRecommendedBannerDismissed,
  loadAllAgencyMicrosites,
  parseMicrositeSlugFromPath,
  upsertAgencyMicrosite,
} from './lib/agencyMicrosite';
import {
  type AgencyAdsSettings,
  getAgencyAdSlotAfterListing,
  loadAgencyAdsSettingsLocal,
  resolveAgencyAdSlot,
  saveAgencyAdsSettingsLocal,
} from './lib/agencyAds';
import { PlansByProfileView } from './components/PlansByProfileView';
import { WhatIsRastreaPisosView } from './components/WhatIsRastreaPisosView';
import { HowItWorksView } from './components/HowItWorksView';
import { RastreaPisosFaqView } from './components/RastreaPisosFaqView';
import { CollaboratorsView } from './components/CollaboratorsView';
import { TeamView } from './components/TeamView';
import { ValenciaTeamView } from './components/ValenciaTeamView';
import { SatisfiedClientsView } from './components/SatisfiedClientsView';
import { RastreaPisosHistoryView } from './components/RastreaPisosHistoryView';
import { AlquilerCercaView } from './components/AlquilerCercaView';
import { SocialLinksRow } from './components/SocialLinksRow';
import {
  RoutePlannerModal,
  type RoutePlannerTarget,
} from './components/RoutePlannerModal';
import { NaturalSearchBar } from './components/NaturalSearchBar';
import { ListingList3Card } from './components/ListingList3Card';
import { MarketDistrictSummary } from './components/MarketDistrictSummary';
import {
  isAgencySuspectAdvertiser,
  parseNaturalSearchQuery,
  type ParsedNaturalSearch,
} from './lib/naturalSearch';
import { resolveListingCoords } from './lib/listingMap';
import {
  appendChatLogEntry,
  buildChatHistoryEntries,
  loadChatLog,
  normalizeChatPhoneDigits,
} from './lib/chatHistory';
import {
  loadUserProcedures,
  type UserProcedureRecord,
} from './lib/realEstateProcedures';
import {
  loadLocalTickets,
  mergeSupportTickets,
  type SupportTicketItem,
} from './lib/supportTickets';
import { PROPERTY_GUIDES_CATALOG } from './lib/propertyGuidesCatalog';
import { APP_FAQ_ITEMS } from './lib/appFaq';
import { formatPremiumDaysLabel, formatPremiumRemainingLabel } from './lib/billing';
import { AccountViews } from './components/AccountViews';
import { HiddenAgenciesView } from './components/HiddenAgenciesView';
import {
  type HiddenAgencyState,
  addPhoneToBlacklist,
  isListingHiddenAgency,
  loadHiddenAgencyState,
  removePhoneFromBlacklist,
  saveHiddenAgencyState,
  toggleListingHiddenAgency,
} from './lib/hiddenAgencyState';
import type { SavedFilterNearby, SavedFilterPreset } from './types';
import { createSavedFilterPreset } from './lib/savedFilters';
import {
  DEFAULT_NEARBY_RADIUS_KM,
  buildNearbyDistanceMap,
  isListingWithinNearby,
  resolveManualNearbyCenter,
} from './lib/nearbySearch';
import {
  type QueMeDiraGameOptions,
  type QueMeDiraPromoPrefs,
  type QueMeDiraPropertyCategory,
  type QueMeDiraQuestion,
  type QueMeDiraUserState,
  type QuestionBetSelection,
  type ResolutionOutcome,
  computeRasSummary,
  getAllMasterQuestions,
  getQuestionsForPropertyCategory,
  loadMasterCustomQuestions,
  loadQueMeDiraPromoPrefs,
  loadUserQueMeDiraState,
  placeListingBet,
  resolveListingBet,
  resolveQueMeDiraPropertyCategory,
  saveMasterCustomQuestions,
  saveQueMeDiraPromoPrefs,
  saveUserQueMeDiraState,
  shouldAutoShowQueMeDiraPromo,
  shouldPromptQueMeDiraBeforeContact,
} from './lib/queMeDira';
import { SavedFiltersView } from './components/SavedFiltersView';
import { QueMeDiraView } from './components/QueMeDiraView';
import {
  type PlaceBetPayload,
  QueMeDiraListingWidget,
  type ResolveBetExtras,
} from './components/QueMeDiraListingWidget';
import { QueMeDiraIntroModal } from './components/QueMeDiraIntroModal';
import { QueMeDiraPreContactModal } from './components/QueMeDiraPreContactModal';
import {
  type AiSettings,
  countActiveAiFeatures,
  createAllAiDisabledSettings,
  fetchAiSettingsFromServer,
  isAiFeatureActive,
  loadAiSettingsLocal,
  saveAiSettingsToServer,
} from './lib/aiSettings';
import {
  type AlertSettings,
  type PropertyAlert,
  canUserReceiveAlerts,
  countMatchingListingsForAlert,
  createPropertyAlert,
  hasSeenPremiumFiltersOnboarding,
  loadAlertSettingsLocal,
  loadUserAlerts,
  markPremiumFiltersOnboardingSeen,
  saveAlertSettingsLocal,
  saveUserAlerts,
  summarizeAlertFilters,
} from './lib/alerts';
import { AlertsView } from './components/AlertsView';
import { PremiumFiltersOnboardingModal } from './components/PremiumFiltersOnboardingModal';
import { ListingPhotosUploadModal } from './components/ListingPhotosUploadModal';
import { BillingCheckoutDetails, InvoiceModal } from './components/InvoiceModal';
import { UpgradeModal, UpgradeModalReason } from './components/UpgradeModal';
import { PremiumMotivationBanner } from './components/PremiumMotivationBanner';
import { PromoCountdownBar } from './components/PromoCountdownBar';
import { ConfirmModal } from './components/ConfirmModal';
import { GuidedTourModal } from './components/GuidedTourModal';
import { GuidedToursView } from './components/GuidedToursView';
import { RentalGuideModal } from './components/RentalGuideModal';
import { LupaAssistant } from './components/LupaAssistant';
import { SectionHelpButton } from './components/SectionHelpButton';
import type { LupaAction } from './lib/lupaAssistant';
import {
  RENTAL_GUIDES,
  type GuideListingContext,
  type RentalGuideId,
} from './lib/rentalGuides';
import {
  clearSavedTourState,
  getTourCatalogForRole,
  loadSavedTourState,
  markTourSeen,
  resolveContextualTourId,
  resolveTourRole,
  type TourFilterSignals,
  type TourId,
} from './lib/guidedTour';
import {
  getOrInitPromoStartTime,
  getPromoOfferState,
  type PromoOfferStage,
} from './lib/promoOffer';
import {
  fetchPromoPressureFromFirestore,
  loadPromoPressureLevel,
  savePromoPressureLevel,
  savePromoPressureToFirestore,
} from './lib/promoPressure';
import {
  fetchCreditsEnabledFromFirestore,
  loadCreditsEnabledLocal,
  saveCreditsEnabledLocal,
  saveCreditsEnabledToFirestore,
} from './lib/featureFlags';
import {
  loadHideNoAnswer,
  loadNoAnswerIds,
  saveHideNoAnswer,
  saveNoAnswerIds,
} from './lib/noAnswerState';
import {
  loadHideRejected,
  loadRejectedIds,
  saveHideRejected,
  saveRejectedIds,
} from './lib/rejectedState';
import {
  ACCESS_PASS_PRODUCT_IDS,
  AccessPassProductId,
  CartItem,
  STORE_PRODUCTS,
  StoreProductId,
  addItemToCart,
  buildSingleListingCartKey,
  buildVerifiedPackCartKey,
  canClaimFreeWelcomeContact,
  createListingCartItem,
  createProductCartItem,
  createVerifiedPackCartItem,
  formatEur,
  getCartCount,
  hasClaimedFreeWelcome,
  loadCart,
  loadCartFromFirestore,
  loadUnlockCredits,
  loadUnlockedListingIds,
  markFreeWelcomeClaimed,
  removeCartItem,
  resolveRoomsForSolvencyBundle,
  saveCart,
  saveCartToFirestore,
  saveUnlockCredits,
  saveUnlockedListingIds,
  summarizeCartPurchase,
  updateCartQuantity,
} from './lib/store';
import {
  canCancelDeferredInvoice,
  createDeferredRentInvoice,
  extractDeferredRentAmount,
  findDeferredInvoiceForListing,
  isDeferredRentInvoice,
  removePendingDeferredInvoice,
} from './lib/deferredPayment';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal, type CartCheckoutPayload } from './components/CheckoutModal';
import { StoreView } from './components/StoreView';
import { SolvencyCertificateView } from './components/SolvencyCertificateView';
import { GuidesLibraryView } from './components/GuidesLibraryView';
import { PlaceHistoryView } from './components/PlaceHistoryView';
import { FaqAndBlogsView } from './components/FaqAndBlogsView';
import { AppFaqView } from './components/AppFaqView';
import { LegalAiView } from './components/LegalAiView';
import { CrmPanel } from './components/CrmPanel';
import { VerifierPanel, type QuickVerifyRequest } from './components/VerifierPanel';
import {
  buildVerifierLaunchTargets,
  openVerifierTabs,
} from './lib/verifierActions';
import { VerificationProofModal } from './components/VerificationProofModal';
import { ScheduleVisitModal } from './components/ScheduleVisitModal';
import { VisitsCalendarView } from './components/VisitsCalendarView';
import {
  deleteScheduledVisitFromFirestore,
  loadScheduledVisits,
  loadScheduledVisitsFromFirestore,
  saveScheduledVisitToFirestore,
  saveScheduledVisits,
} from './lib/visits';
import {
  CloudWriteResult,
  ListingOverridePatch,
  applyListingOverrides,
  deleteProofLocally,
  deleteVerificationProofFromFirestore,
  fetchAllVerificationsFromFirestore,
  fetchListingOverridesFromFirestore,
  fetchVerifierSessionsFromFirestore,
  formatExactTimestampEs,
  getCloudSyncStatus,
  hydrateAllVerifierDataFromIdb,
  loadAdClickTimestamps,
  loadListingOverrides,
  loadListingVerifications,
  loadLocalVerificationProofs,
  loadVerifierSessions,
  persistProofsLocally,
  saveAdClickTimestamp,
  saveAllAdClickTimestamps,
  saveAllListingOverrides,
  saveListingOverrideToFirestore,
  saveListingVerificationToFirestore,
  saveListingVerifications,
  saveVerificationProofToFirestore,
  saveVerifierSessionToFirestore,
  saveVerifierSessions,
} from './lib/verifications';
import {
  deleteVerifiedPackFromFirestore,
  fetchVerifiedPacksFromFirestore,
  loadVerifiedPacks,
  saveVerifiedPackToFirestore,
  saveVerifiedPacks,
} from './lib/verifiedPacks';
import {
  appendCrmActivity,
  buildCrmUserFromAccountData,
  captureReferralFromUrl,
  clearCapturedReferralCode,
  fetchCrmActivityFromFirestore,
  fetchCrmDirectoryFromFirestore,
  fetchCrmPayoutsFromFirestore,
  fetchGlobalConditionsFromFirestore,
  getCapturedReferralCode,
  loadCrmActivity,
  loadCrmDirectory,
  loadCrmGlobalConditions,
  loadCrmPayouts,
  logCrmActivityToFirestore,
  saveCrmDirectory,
  saveCrmGlobalConditions,
  saveCrmPayoutToFirestore,
  saveCrmPayouts,
  saveGlobalConditionsToFirestore,
  upsertCrmDirectoryEntryInFirestore,
} from './lib/crm';

type SortOption = 'recent' | 'price-asc' | 'price-desc' | 'distance-asc';

interface ToastState {
  message: string;
  actionLabel?: string;
  actionView?: AppView;
  actionGuideId?: RentalGuideId;
  durationMs?: number;
}

const CATEGORY_TO_META: Record<
  UserListingCategory,
  { view: AppView; label: string; confirmTitle: string; isAlwaysHidden?: boolean }
> = {
  contacted: {
    view: 'contactados',
    label: 'Contactados',
    confirmTitle: '¿Marcar como contactado?',
  },
  discarded: {
    view: 'descartados',
    label: 'Descartados',
    confirmTitle: '¿Descartar este anuncio?',
  },
  unavailable: {
    view: 'no-disponibles',
    label: 'No disponibles',
    confirmTitle: '¿Marcar como no disponible?',
  },
  rented: {
    view: 'alquilados',
    label: 'Alquilados',
    confirmTitle: '¿Marcar como alquilado?',
    isAlwaysHidden: true,
  },
};

const EMPTY_LISTS = {
  favorites: [] as string[],
  contacted: [] as string[],
  discarded: [] as string[],
  unavailable: [] as string[],
  rented: [] as string[],
  contactedAt: {} as Record<string, string>,
  notes: {} as Record<string, string>,
  whatsappMessages: {} as Record<string, string>,
  whatsappSentAt: {} as Record<string, string>,
};

export default function App() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Auth modal matching the exact "Entra en RASTREA PISOS" & "Crea tu cuenta" screenshots
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');

  const [accountData, setAccountData] = useState<UserAccountData | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(() => {
    if (typeof window === 'undefined') return 'inicio';
    const rawView = new URLSearchParams(window.location.search).get('view');
    if (
      rawView === 'buscar' ||
      rawView === 'inicio' ||
      rawView === 'ficha-anuncio' ||
      rawView === 'valora-tu-casa' ||
      rawView === 'compradores' ||
      rawView === 'publicar-gratis' ||
      rawView === 'barrios' ||
      rawView === 'agencia' ||
      rawView === 'planes' ||
      rawView === 'que-es' ||
      rawView === 'como-funciona' ||
      rawView === 'faq-rastreapisos' ||
      rawView === 'colaboradores' ||
      rawView === 'equipo' ||
      rawView === 'equipo-valencia' ||
      rawView === 'clientes-satisfechos' ||
      rawView === 'historia-rastreapisos' ||
      rawView === 'alquiler-cerca' ||
      rawView === 'hipoteca' ||
      rawView === 'prueba-gratis' ||
      rawView === 'mis-propiedades' ||
      rawView === 'inmobiliarias-encubiertas'
    ) {
      return rawView;
    }
    return 'inicio';
  });
  const [agencyMicrosites, setAgencyMicrosites] = useState<AgencyMicrositeConfig[]>(() =>
    loadAllAgencyMicrosites()
  );
  const [activeMicrositeRoute, setActiveMicrositeRoute] = useState<{
    slug: string;
    pageSlug: string | null;
  } | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseMicrositeSlugFromPath(window.location.pathname, window.location.search);
  });
  const [recommendedBannerDismissed, setRecommendedBannerDismissed] = useState<boolean>(() =>
    isRecommendedBannerDismissed()
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setActiveMicrositeRoute(
        parseMicrositeSlugFromPath(window.location.pathname, window.location.search)
      );
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openAgencyMicrosite = useCallback((slug: string, pageSlug: string | null = null) => {
    const safeSlug = slug.toLowerCase().trim();
    const safePage = pageSlug ? pageSlug.toLowerCase().trim() : null;
    setActiveMicrositeRoute({ slug: safeSlug, pageSlug: safePage });
    if (typeof window !== 'undefined') {
      const targetPath = buildMicrositePath(safeSlug, safePage);
      window.history.pushState({ microsite: safeSlug, pageSlug: safePage }, '', targetPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const closeAgencyMicrosite = useCallback(() => {
    setActiveMicrositeRoute(null);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleUpdateAgencyMicrosite = useCallback((updated: AgencyMicrositeConfig) => {
    setAgencyMicrosites((prev) => upsertAgencyMicrosite(prev, updated));
  }, []);

  const handleCreateAgencyMicrosite = useCallback((created: AgencyMicrositeConfig) => {
    setAgencyMicrosites((prev) => upsertAgencyMicrosite(prev, created));
  }, []);

  const handleDeleteAgencyMicrosite = useCallback((id: string) => {
    setAgencyMicrosites((prev) => deleteAgencyMicrosite(prev, id));
  }, []);

  const handleDismissRecommendedBanner = useCallback(() => {
    dismissRecommendedBanner();
    setRecommendedBannerDismissed(true);
  }, []);

  const recommendedAgency = useMemo(
    () => getRecommendedAgency(agencyMicrosites),
    [agencyMicrosites]
  );

  const activeMicrosite = useMemo(
    () =>
      activeMicrositeRoute
        ? findAgencyBySlug(agencyMicrosites, activeMicrositeRoute.slug)
        : null,
    [agencyMicrosites, activeMicrositeRoute]
  );

  // Portal commercial & discovery states
  const [includeProfessionals, setIncludeProfessionals] = useState<boolean>(false);
  const [routeTarget, setRouteTarget] = useState<RoutePlannerTarget | null>(null);
  const [routeModalOpen, setRouteModalOpen] = useState<boolean>(false);
  const [valuationPrefill, setValuationPrefill] =
    useState<ValuationPrefillPayload | null>(null);
  const [openMapDrawMode, setOpenMapDrawMode] = useState<boolean>(false);
  const [activeExtendedTour, setActiveExtendedTour] =
    useState<ExtendedTourDefinition | null>(null);

  // Filter states: draft updates inside sidebar, applied updates listing on "APLICAR FILTROS"
  const [draftFilters, setDraftFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterState>(DEFAULT_FILTERS);
  const [draftOperations, setDraftOperations] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('rastreapisos_selected_ops_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === 'string')
        : [];
    } catch {
      return [];
    }
  });
  const [appliedOperations, setAppliedOperations] = useState<string[]>(
    draftOperations
  );
  const [draftPropertyTypes, setDraftPropertyTypes] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('rastreapisos_selected_types_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === 'string')
        : [];
    } catch {
      return [];
    }
  });
  const [appliedPropertyTypes, setAppliedPropertyTypes] = useState<string[]>(
    draftPropertyTypes
  );
  const noAnswerUserKey = user ? user.uid || user.email : '';
  const [noAnswerIds, setNoAnswerIds] = useState<string[]>([]);
  const [draftHideNoAnswer, setDraftHideNoAnswer] = useState(false);
  const [appliedHideNoAnswer, setAppliedHideNoAnswer] = useState(false);
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [draftHideRejected, setDraftHideRejected] = useState(false);
  const [appliedHideRejected, setAppliedHideRejected] = useState(false);
  const [hiddenAgencyState, setHiddenAgencyState] = useState<HiddenAgencyState>(
    () => loadHiddenAgencyState()
  );

  useEffect(() => {
    if (!noAnswerUserKey) {
      setNoAnswerIds([]);
      setDraftHideNoAnswer(false);
      setAppliedHideNoAnswer(false);
      setRejectedIds([]);
      setDraftHideRejected(false);
      setAppliedHideRejected(false);
      return;
    }
    setNoAnswerIds(loadNoAnswerIds(noAnswerUserKey));
    const savedHide = loadHideNoAnswer(noAnswerUserKey);
    setDraftHideNoAnswer(savedHide);
    setAppliedHideNoAnswer(savedHide);
    setRejectedIds(loadRejectedIds(noAnswerUserKey));
    const savedHideRejected = loadHideRejected(noAnswerUserKey);
    setDraftHideRejected(savedHideRejected);
    setAppliedHideRejected(savedHideRejected);
  }, [noAnswerUserKey]);

  const storeUserKey = noAnswerUserKey || 'guest';
  const [cart, setCart] = useState<CartItem[]>([]);
  const [unlockedListingIds, setUnlockedListingIds] = useState<string[]>([]);
  const [freeWelcomeClaimed, setFreeWelcomeClaimed] = useState(false);
  const [unlockCredits, setUnlockCredits] = useState(0);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [upgradeTargetListing, setUpgradeTargetListing] =
    useState<PropertyListing | null>(null);

  useEffect(() => {
    setCart(loadCart(storeUserKey));
    if (noAnswerUserKey) {
      setUnlockedListingIds(loadUnlockedListingIds(noAnswerUserKey));
      setUnlockCredits(loadUnlockCredits(noAnswerUserKey));
    } else {
      setUnlockedListingIds([]);
      setUnlockCredits(0);
    }
  }, [storeUserKey, noAnswerUserKey]);

  const cartCount = useMemo(() => getCartCount(cart), [cart]);
  const cartKeySet = useMemo(() => new Set(cart.map((item) => item.key)), [cart]);

  // Scheduled visits calendar state (persisted per user in localStorage)
  const [visits, setVisits] = useState<ScheduledVisit[]>(() =>
    loadScheduledVisits(storeUserKey)
  );
  const [visitModalState, setVisitModalState] = useState<{
    open: boolean;
    listing: PropertyListing | null;
    editingVisit: ScheduledVisit | null;
  }>({ open: false, listing: null, editingVisit: null });

  useEffect(() => {
    setVisits(loadScheduledVisits(storeUserKey));
  }, [storeUserKey]);

  const visitsByListingId = useMemo(() => {
    const map: Record<string, ScheduledVisit> = {};
    const sorted = [...visits]
      .filter((v) => v.status !== 'cancelada' && v.listingId)
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    for (const visit of sorted) {
      if (!map[visit.listingId]) {
        map[visit.listingId] = visit;
      }
    }
    return map;
  }, [visits]);

  const upcomingVisitsCount = useMemo(
    () => visits.filter((v) => v.status !== 'cancelada').length,
    [visits]
  );

  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [visibleCount, setVisibleCount] = useState(30);
  const [nearbyFilter, setNearbyFilter] = useState<SavedFilterNearby | null>(null);
  const [nearbyStatus, setNearbyStatus] = useState<'idle' | 'locating' | 'error'>('idle');
  const [nearbyError, setNearbyError] = useState<string | null>(null);
  const [qmdCustomQuestions, setQmdCustomQuestions] = useState<QueMeDiraQuestion[]>(() =>
    loadMasterCustomQuestions()
  );
  const [qmdUserState, setQmdUserState] = useState<QueMeDiraUserState>(() =>
    loadUserQueMeDiraState('guest')
  );
  const [qmdPromoPrefs, setQmdPromoPrefs] = useState<QueMeDiraPromoPrefs>(() =>
    loadQueMeDiraPromoPrefs('guest')
  );
  const [qmdIntroModal, setQmdIntroModal] = useState<{
    open: boolean;
    mode: 'rules' | 'promo';
  }>({ open: false, mode: 'rules' });
  const [qmdPreContactRequest, setQmdPreContactRequest] = useState<{
    listing: PropertyListing;
    action: 'contact' | 'whatsapp';
  } | null>(null);
  const qmdPromoShownThisSessionRef = useRef(false);
  useEffect(() => {
    const key = user?.uid || 'guest';
    setQmdUserState(loadUserQueMeDiraState(key));
    setQmdPromoPrefs(loadQueMeDiraPromoPrefs(key));
  }, [user?.uid]);
  const allQmdQuestions = useMemo(
    () => getAllMasterQuestions(qmdCustomQuestions),
    [qmdCustomQuestions]
  );
  const [catalogDisplayMode, setCatalogDisplayMode] = useState<
    'list' | 'list2' | 'list3' | 'map'
  >(() => {
    try {
      const saved = window.localStorage.getItem('rastreapisos_catalog_display_mode');
      return saved === 'list2' || saved === 'list3' ? saved : 'list';
    } catch {
      return 'list';
    }
  });
  useEffect(() => {
    if (
      catalogDisplayMode === 'list' ||
      catalogDisplayMode === 'list2' ||
      catalogDisplayMode === 'list3'
    ) {
      try {
        window.localStorage.setItem('rastreapisos_catalog_display_mode', catalogDisplayMode);
      } catch {
        // ignore storage errors
      }
    }
  }, [catalogDisplayMode]);
  const [mapModalListingId, setMapModalListingId] = useState<string | null>(null);
  const [miniMapListingId, setMiniMapListingId] = useState<string | null>(null);
  const [mapFocusListingId, setMapFocusListingId] = useState<string | null>(null);

  // Dynamic catalog listings & live CSV synchronizer state
  const [syncConfig, setSyncConfig] = useState<SyncConfig>(() =>
    loadSyncConfig()
  );
  const [listingOverrides, setListingOverrides] = useState<
    Record<string, ListingOverridePatch>
  >(() => loadListingOverrides());
  const listingOverridesRef = useRef(listingOverrides);
  listingOverridesRef.current = listingOverrides;

  const [communityReports, setCommunityReports] = useState<CommunityReportEntry[]>(
    () => loadCommunityReports()
  );
  const [rewardNotices, setRewardNotices] = useState<CommunityRewardNotice[]>(
    () => loadRewardNotices()
  );
  const [communityModalListing, setCommunityModalListing] =
    useState<PropertyListing | null>(null);
  const [ownerProperties, setOwnerProperties] = useState<UnifiedPropertyRecord[]>(
    () => loadOwnerProperties()
  );

  const [catalogListings, setCatalogListings] = useState<PropertyListing[]>(
    () => {
      const initialOverrides = loadListingOverrides();
      const cached = loadCachedSyncedListings();
      if (!cached) {
        return applyListingOverrides(
          PROPERTY_LISTINGS.filter((item) => isValenciaProvinceListing(item)),
          initialOverrides
        );
      }
      const bundledUrlById = new Map<string, string>();
      const bundledUrlByFingerprint = new Map<string, string>();
      for (const item of PROPERTY_LISTINGS) {
        if (item.listingUrl) {
          bundledUrlById.set(item.id, item.listingUrl);
          bundledUrlByFingerprint.set(
            buildListingFingerprint(item),
            item.listingUrl
          );
        }
      }
      const withUrls = cached
        .filter((item) => isValenciaProvinceListing(item))
        .map((item) => {
          if (item.listingUrl) return item;
          const matchedUrl =
            bundledUrlById.get(item.id) ||
            bundledUrlByFingerprint.get(buildListingFingerprint(item));
          return matchedUrl ? { ...item, listingUrl: matchedUrl } : item;
        });
      return applyListingOverrides(withUrls, initialOverrides);
    }
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const isSyncingRef = useRef(false);
  const hasSyncedOnMountRef = useRef(false);
  const catalogRef = useRef(catalogListings);
  catalogRef.current = catalogListings;

  // Sidebar visibility
  const [desktopFiltersVisible, setDesktopFiltersVisible] = useState(true);
  const [catalogInfoVisible, setCatalogInfoVisible] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('rastreapisos_catalog_info_visible_v1');
      if (saved === '0') return false;
      if (saved === '1') return true;
    } catch {
      // ignore storage errors
    }
    return true;
  });
  const toggleCatalogInfoVisible = () => {
    setCatalogInfoVisible((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('rastreapisos_catalog_info_visible_v1', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const mapModalListing = useMemo(
    () =>
      mapModalListingId
        ? catalogListings.find((item) => item.id === mapModalListingId) ?? null
        : null,
    [catalogListings, mapModalListingId]
  );

  const miniMapListing = useMemo(
    () =>
      miniMapListingId
        ? catalogListings.find((item) => item.id === miniMapListingId) ?? null
        : null,
    [catalogListings, miniMapListingId]
  );

  // Close map listing modal if user navigates away from buscar view
  useEffect(() => {
    if (currentView !== 'buscar' && mapModalListingId) {
      setMapModalListingId(null);
    }
  }, [currentView, mapModalListingId]);

  // Modals & toast
  const [contactListing, setContactListing] = useState<PropertyListing | null>(
    null
  );
  const [whatsappListing, setWhatsappListing] =
    useState<PropertyListing | null>(null);
  const [chatChannel, setChatChannel] = useState<ChatChannel>('whatsapp');
  const [chatLogVersion, setChatLogVersion] = useState(0);
  const [userProcedures, setUserProcedures] = useState<UserProcedureRecord[]>([]);
  const [localTickets, setLocalTickets] = useState<SupportTicketItem[]>([]);
  const [descriptionListing, setDescriptionListing] =
    useState<PropertyListing | null>(null);
  const [selectedSheetListingId, setSelectedSheetListingId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('id');
  });
  const [pendingCategoryConfirm, setPendingCategoryConfirm] = useState<{
    listing: PropertyListing;
    category: UserListingCategory;
  } | null>(null);
  const [pendingDeferredCancel, setPendingDeferredCancel] = useState<{
    invoice: BillingInvoice;
    label: string;
  } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] =
    useState<UpgradeModalReason>('contact');
  const [promoInvoiceId, setPromoInvoiceId] = useState<string | null>(null);
  const [promoInvoiceMode, setPromoInvoiceMode] = useState<'view' | 'pay'>('pay');
  const [promoAutoPrint, setPromoAutoPrint] = useState(false);
  const [activeRentalGuideId, setActiveRentalGuideId] =
    useState<RentalGuideId | null>(null);
  const [activeRentalGuideContext, setActiveRentalGuideContext] =
    useState<GuideListingContext | null>(null);
  const openRentalGuide = useCallback(
    (guideId: RentalGuideId, context?: GuideListingContext | null) => {
      setActiveRentalGuideContext(context ?? null);
      setActiveRentalGuideId(guideId);
    },
    []
  );

  // Admin preview toggle (starts in Cliente view as requested so admin can verify client UX)
  const [previewAsClient, setPreviewAsClient] = useState(true);
  // Safe downgrade-only preview toggle so Premium users can test Freemium upgrade popups
  const [previewAsFreemium, setPreviewAsFreemium] = useState(false);
  const [promoPressureLevel, setPromoPressureLevel] = useState<number>(() =>
    loadPromoPressureLevel()
  );
  const [testPromoTrigger, setTestPromoTrigger] = useState(0);

  const handleChangePromoPressureLevel = useCallback((nextLevel: number) => {
    const saved = savePromoPressureLevel(nextLevel);
    setPromoPressureLevel(saved);
    void savePromoPressureToFirestore(saved);
  }, []);

  const [creditsEnabled, setCreditsEnabled] = useState<boolean>(() =>
    loadCreditsEnabledLocal()
  );
  const [aiSettings, setAiSettings] = useState<AiSettings>(() =>
    loadAiSettingsLocal()
  );
  useEffect(() => {
    void fetchAiSettingsFromServer().then((remote) => {
      if (remote) setAiSettings(remote);
    });
  }, []);
  const handleUpdateAiSettings = useCallback(
    (next: AiSettings) => {
      setAiSettings(next);
      void saveAiSettingsToServer(next);
      showToast({
        message: next.masterEnabled
          ? 'Preferencias de IA actualizadas.'
          : 'IA desactivada: las funciones con IA están ocultas y no se extraen datos de capturas.',
      });
    },
    []
  );
  const handleToggleAllAi = useCallback(() => {
    const currentlyActive =
      aiSettings.masterEnabled && countActiveAiFeatures(aiSettings) > 0;
    if (currentlyActive) {
      const next = createAllAiDisabledSettings(user?.email || 'Admin');
      setAiSettings(next);
      void saveAiSettingsToServer(next);
      showToast({
        message:
          'Todas las funciones de IA desactivadas. Modo ahorro/mantenimiento activo (sin consumo de IA).',
      });
      return;
    }
    const next: AiSettings = {
      masterEnabled: true,
      features: {
        screenshotExtraction: false,
        lupaAssistant: true,
        legalAi: false,
      },
      updatedAt: new Date().toISOString(),
      updatedBy: user?.email || 'Admin',
    };
    setAiSettings(next);
    void saveAiSettingsToServer(next);
    showToast({
      message: 'IA reactivada en modo básico (solo Lupita).',
    });
  }, [aiSettings, user?.email]);
  const aiAnyActive =
    aiSettings.masterEnabled && countActiveAiFeatures(aiSettings) > 0;
  const lupaAiEnabled = isAiFeatureActive(aiSettings, 'lupaAssistant');
  const screenshotAiEnabled = isAiFeatureActive(aiSettings, 'screenshotExtraction');
  const legalAiEnabled = isAiFeatureActive(aiSettings, 'legalAi');

  const [alertSettings, setAlertSettings] = useState<AlertSettings>(() =>
    loadAlertSettingsLocal()
  );
  const [userAlerts, setUserAlerts] = useState<PropertyAlert[]>(() =>
    loadUserAlerts('guest')
  );
  const [premiumOnboardingOpen, setPremiumOnboardingOpen] = useState(false);
  const [onboardingPrefsCheckedUid, setOnboardingPrefsCheckedUid] = useState<string | null>(null);
  const previewOnboardingRestoreRef = useRef<{
    filters: FilterState;
    operations: string[];
    propertyTypes: string[];
    hideNoAnswer: boolean;
    hideRejected: boolean;
    nearby: SavedFilterNearby | null;
    isPreview: boolean;
  } | null>(null);

  const handleUpdateAlertSettings = useCallback((next: AlertSettings) => {
    const saved = saveAlertSettingsLocal(next);
    setAlertSettings(saved);
    showToast({
      message: saved.enabled
        ? 'Alertas por correo activadas globalmente para usuarios Premium.'
        : 'Alertas por correo desactivadas globalmente.',
    });
  }, []);

  const [agencyAdsSettings, setAgencyAdsSettings] = useState<AgencyAdsSettings>(() =>
    loadAgencyAdsSettingsLocal()
  );

  const handleUpdateAgencyAdsSettings = useCallback((next: AgencyAdsSettings) => {
    const saved = saveAgencyAdsSettingsLocal(next);
    setAgencyAdsSettings(saved);
    setRecommendedBannerDismissed(false);
    showToast({
      message: saved.enabled
        ? `Publicidad de agencias activa cada ${saved.everyNListings} anuncios${
            saved.avoidInvisibilityEffect ? ' con rotación anti-efecto invisible.' : '.'
          }`
        : 'Publicidad de agencias ocultada en los listados.',
    });
  }, []);

  // Strict admin check based on signed-in account email (cannot be spoofed from profile dropdown)
  const isAdmin = ADMIN_EMAILS.has((user?.email || '').trim().toLowerCase());
  const isClientPreview = isAdmin && previewAsClient;
  const effectiveIsAdmin = isAdmin && !isClientPreview;
  const showAdminCsvControls =
    effectiveIsAdmin && accountData?.profile.role === 'central';
  const showAddedAtInfo = effectiveIsAdmin;
  const canViewPremiumFeatures = Boolean(
    accountData &&
      (effectiveIsAdmin ||
        (accountData.profile.plan === 'premium' && !previewAsFreemium))
  );
  const canAccessCrm = Boolean(
    accountData &&
      !(isClientPreview && accountData.profile.role === 'central') &&
      (accountData.profile.role === 'central' ||
        accountData.profile.role === 'distribuidor' ||
        accountData.profile.role === 'afiliado' ||
        accountData.profile.role === 'verificador' ||
        accountData.profile.role === 'captador')
  );
  const isOwnerRole = Boolean(
    accountData && accountData.profile.role === 'propietario'
  );
  const canAccessVerifier = Boolean(
    accountData &&
      (accountData.profile.role === 'verificador' ||
        accountData.profile.role === 'captador' ||
        (!isClientPreview &&
          (isAdmin || accountData.profile.role === 'central')))
  );
  const canToggleFreemiumPreview = Boolean(
    accountData && (accountData.profile.plan === 'premium' || isAdmin)
  );
  const isFreemiumRestricted = Boolean(
    accountData &&
      (accountData.profile.plan === 'freemium' || previewAsFreemium) &&
      !effectiveIsAdmin
  );
  const canViewVerificationProof = useCallback(
    (listingId: string): boolean => {
      if (!accountData) return false;
      if (effectiveIsAdmin) return true;
      if (
        accountData.profile.role === 'verificador' ||
        accountData.profile.role === 'captador'
      ) {
        return true;
      }
      if (accountData.profile.plan === 'premium' && !previewAsFreemium) {
        return true;
      }
      return unlockedListingIds.includes(listingId);
    },
    [
      accountData,
      effectiveIsAdmin,
      isClientPreview,
      previewAsFreemium,
      unlockedListingIds,
    ]
  );

  // Verifier State (Work shifts, public badge metadata, local screenshot cache, click timestamps)
  const [verifierSessions, setVerifierSessions] = useState<VerifierSession[]>(
    () => loadVerifierSessions()
  );
  const [quickVerifyRequest, setQuickVerifyRequest] =
    useState<QuickVerifyRequest | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourInitialTourId, setTourInitialTourId] = useState<TourId>('filtros');
  const [tourFullMode, setTourFullMode] = useState(false);
  const [tourInitialStep, setTourInitialStep] = useState(0);
  const [tourStartMinimized, setTourStartMinimized] = useState(false);
  const [tourApplyCount, setTourApplyCount] = useState(0);
  const [activeTourFilterId, setActiveTourFilterId] = useState<string | null>(null);
  const tourUserId = user?.uid || 'guest';
  const currentViewRef = useRef<AppView>(currentView);
  currentViewRef.current = currentView;
  const openTourFor = useCallback(
    (tourId: TourId, fullMode = false, stepIndex = 0) => {
      clearSavedTourState(tourUserId);
      setTourInitialTourId(tourId);
      setTourFullMode(fullMode);
      setTourInitialStep(Math.max(0, stepIndex));
      setTourStartMinimized(false);
      setTourOpen(true);
    },
    [tourUserId]
  );
  const handleTourClose = useCallback(() => {
    setTourOpen(false);
    setTourFullMode(false);
    setTourStartMinimized(false);
    setActiveTourFilterId(null);
    clearSavedTourState(tourUserId);
    markTourSeen(tourUserId);
  }, [tourUserId]);
  const handleTourNavigate = useCallback((view: AppView) => {
    if (currentViewRef.current === view) return;
    currentViewRef.current = view;
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);
  const handleTourEnsureDesktopFiltersOpen = useCallback(() => {
    setDesktopFiltersVisible(true);
  }, []);
  const tourPrices = useMemo(
    () => ({
      singleListing: STORE_PRODUCTS.single_listing.price,
      access1d: STORE_PRODUCTS.access_1d.price,
      access7d: STORE_PRODUCTS.access_7d.price,
      access15d: STORE_PRODUCTS.access_15d.price,
      access30d: STORE_PRODUCTS.access_30d.price,
      access60d: STORE_PRODUCTS.access_60d.price,
      visitConcierge: STORE_PRODUCTS.visit_concierge.price,
      visitPerAppointment: STORE_PRODUCTS.visit_per_appointment.price,
    }),
    []
  );
  useEffect(() => {
    setFreeWelcomeClaimed(hasClaimedFreeWelcome(tourUserId));
    setUserProcedures(loadUserProcedures(tourUserId));
    setLocalTickets(loadLocalTickets(tourUserId));
    setChatLogVersion((v) => v + 1);
  }, [tourUserId]);
  const canClaimFreeWelcome = canClaimFreeWelcomeContact({
    isFreemiumRestricted,
    unlockedCount: unlockedListingIds.length,
    alreadyClaimed: freeWelcomeClaimed,
  });
  useEffect(() => {
    if (isCheckingAuth) return;
    const saved = loadSavedTourState(tourUserId);
    if (saved?.minimized) {
      if (saved.tourId) setTourInitialTourId(saved.tourId);
      setTourInitialStep(saved.stepIndex);
      setTourStartMinimized(true);
      setTourOpen(true);
    }
  }, [isCheckingAuth, tourUserId]);
  const [listingVerifications, setListingVerifications] = useState<
    Record<string, ListingVerificationRecord>
  >(() => loadListingVerifications());
  const [localProofsByListing, setLocalProofsByListing] = useState<
    Record<string, VerificationProofImage[]>
  >(() => loadLocalVerificationProofs());
  const [uploadPhotosListing, setUploadPhotosListing] = useState<PropertyListing | null>(null);
  const [adClickTimestamps, setAdClickTimestamps] = useState<
    Record<string, string>
  >(() => loadAdClickTimestamps());
  const [proofModalState, setProofModalState] = useState<{
    open: boolean;
    verification: ListingVerificationRecord | null;
    listingTitle?: string;
  }>({ open: false, verification: null });

  // Close map full-listing modal on Escape when no higher action modal is active
  useEffect(() => {
    if (!mapModalListingId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (
        contactListing ||
        whatsappListing ||
        descriptionListing ||
        pendingCategoryConfirm ||
        visitModalState.open ||
        upgradeModalOpen ||
        proofModalState.open ||
        activeRentalGuideId
      ) {
        return;
      }
      setMapModalListingId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    mapModalListingId,
    contactListing,
    whatsappListing,
    descriptionListing,
    pendingCategoryConfirm,
    visitModalState.open,
    upgradeModalOpen,
    proofModalState.open,
    activeRentalGuideId,
  ]);
  const [verifiedPacks, setVerifiedPacks] = useState<VerifiedPack[]>(() =>
    loadVerifiedPacks()
  );

  // CRM State (Global conditions, directory, activity log, payouts)
  const [crmGlobalConditions, setCrmGlobalConditions] =
    useState<CommissionConditions>(() => loadCrmGlobalConditions());
  const [crmDirectory, setCrmDirectory] = useState<CrmUserRecord[]>(() =>
    loadCrmDirectory()
  );
  const [crmActivity, setCrmActivity] = useState(() => loadCrmActivity());
  const [crmPayouts, setCrmPayouts] = useState<Record<string, CrmPayoutRecord>>(
    () => loadCrmPayouts()
  );
  const [isSyncingCrm, setIsSyncingCrm] = useState(false);
  const loginLoggedForUidRef = useRef<string>('');

  // Capture referral code (?ref=CODE) on landing
  useEffect(() => {
    captureReferralFromUrl();
  }, []);

  const recordActivity = useCallback(
    (
      type: CrmActivityType,
      title: string,
      opts?: {
        targetUserId?: string;
        targetUserEmail?: string;
        targetUserName?: string;
        details?: string;
        amount?: number;
      }
    ) => {
      const uid = opts?.targetUserId || user?.uid || 'guest';
      const uEmail = opts?.targetUserEmail || user?.email || '';
      const uName =
        opts?.targetUserName ||
        accountData?.profile.displayName ||
        user?.displayName ||
        uEmail ||
        'Usuario';
      const next = appendCrmActivity({
        userId: uid,
        userEmail: uEmail,
        userName: uName,
        type,
        title,
        details: opts?.details,
        amount: opts?.amount,
        actorEmail: user?.email,
      });
      setCrmActivity(next);
      if (next[0] && user && user.provider !== 'local') {
        void logCrmActivityToFirestore(next[0]);
      }
    },
    [accountData, user]
  );

  const upsertActiveUserInCrm = useCallback(
    (data: UserAccountData, isLoginEvent = false) => {
      const nowIso = new Date().toISOString();
      setCrmDirectory((prev) => {
        const emailLower = (data.ownerEmail || data.profile.email || '').toLowerCase();
        // Match by uid OR by pending email invite created earlier by Admin
        const existingIdx = prev.findIndex(
          (r) =>
            r.uid === data.ownerId ||
            (r.isPendingInvite && r.email.toLowerCase() === emailLower)
        );
        const existing = existingIdx >= 0 ? prev[existingIdx] : undefined;

        let parentId = existing?.parentId ?? data.profile.parentId ?? '';
        let distributorId =
          existing?.distributorId ?? data.profile.distributorId ?? '';
        let invitedBy = existing?.invitedBy ?? data.profile.invitedBy ?? '';

        // Auto-attach referral code on first access if user has no superior yet
        if (!parentId) {
          const capturedRef = getCapturedReferralCode();
          if (capturedRef) {
            const referrer = prev.find(
              (r) =>
                r.referralCode.toUpperCase() === capturedRef &&
                r.uid !== data.ownerId
            );
            if (referrer) {
              parentId = referrer.uid;
              distributorId =
                referrer.role === 'distribuidor'
                  ? referrer.uid
                  : referrer.distributorId || '';
              invitedBy = referrer.displayName;
              clearCapturedReferralCode();
            }
          }
        }

        const nextLoginHistory = isLoginEvent
          ? [nowIso, ...(existing?.loginHistory || [])].slice(0, 60)
          : existing?.loginHistory?.length
          ? existing.loginHistory
          : [nowIso];

        const nextRecord = buildCrmUserFromAccountData(data, {
          ...existing,
          parentId,
          distributorId,
          invitedBy,
          lastLoginAt: isLoginEvent ? nowIso : existing?.lastLoginAt || nowIso,
          loginCount: isLoginEvent
            ? (existing?.loginCount || 0) + 1
            : existing?.loginCount || 1,
          loginHistory: nextLoginHistory,
          source: user && user.provider !== 'local' ? 'cloud' : 'local',
        });

        const nextList = [...prev];
        if (existingIdx >= 0) {
          nextList[existingIdx] = nextRecord;
        } else {
          nextList.unshift(nextRecord);
        }
        saveCrmDirectory(nextList);
        if (user && user.provider !== 'local' && isLoginEvent) {
          void upsertCrmDirectoryEntryInFirestore(nextRecord);
        }
        return nextList;
      });
    },
    [user]
  );

  // Sync active account snapshot into CRM directory and log login once per session
  useEffect(() => {
    if (!user || !accountData) return;
    const isFirstSessionLogin = loginLoggedForUidRef.current !== user.uid;
    if (isFirstSessionLogin) {
      loginLoggedForUidRef.current = user.uid;
      upsertActiveUserInCrm(accountData, true);
      recordActivity('login', 'Inicio de sesión en RastreaPisos', {
        details: `Plan ${accountData.profile.plan} · Rol ${USER_ROLE_LABELS[accountData.profile.role]}`,
      });
    } else {
      upsertActiveUserInCrm(accountData, false);
    }
  }, [user, accountData, upsertActiveUserInCrm, recordActivity]);

  const refreshCrmFromCloud = useCallback(async () => {
    if (!user || !accountData) return;
    setIsSyncingCrm(true);
    try {
      const effectiveRole = isAdmin ? 'central' : accountData.profile.role;
      const [
        cloudCond,
        cloudDir,
        cloudAct,
        cloudPayouts,
        cloudVerifs,
        cloudSessions,
        cloudOverrides,
      ] = await Promise.all([
        fetchGlobalConditionsFromFirestore(),
        fetchCrmDirectoryFromFirestore(user.uid, effectiveRole),
        fetchCrmActivityFromFirestore(effectiveRole),
        fetchCrmPayoutsFromFirestore(),
        fetchAllVerificationsFromFirestore(),
        fetchVerifierSessionsFromFirestore(isAdmin, user.uid),
        fetchListingOverridesFromFirestore(),
      ]);
      if (cloudCond) {
        setCrmGlobalConditions(cloudCond);
        saveCrmGlobalConditions(cloudCond);
      }
      if (cloudDir.length > 0) {
        setCrmDirectory((prev) => {
          const map = new Map<string, CrmUserRecord>();
          for (const r of prev) map.set(r.uid, r);
          for (const c of cloudDir) {
            const loc = map.get(c.uid);
            map.set(c.uid, {
              ...loc,
              ...c,
              totalPaid: c.totalPaid > 0 ? c.totalPaid : loc?.totalPaid || 0,
              invoices:
                c.invoices.length > 0 ? c.invoices : loc?.invoices || [],
              loginHistory:
                c.loginHistory.length > 0
                  ? c.loginHistory
                  : loc?.loginHistory || [],
              loginCount: Math.max(c.loginCount, loc?.loginCount || 0),
              customConditions:
                c.customConditions ?? loc?.customConditions ?? null,
              crmNotes:
                c.crmNotes.length > 0 ? c.crmNotes : loc?.crmNotes || [],
              visitAppointments:
                (c.visitAppointments || []).length > 0
                  ? c.visitAppointments
                  : loc?.visitAppointments || [],
            });
          }
          const merged = Array.from(map.values());
          saveCrmDirectory(merged);
          return merged;
        });
      }
      if (cloudAct.length > 0) {
        setCrmActivity((prev) => {
          const map = new Map(prev.map((e) => [e.id, e]));
          for (const ev of cloudAct) map.set(ev.id, ev);
          return Array.from(map.values())
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, 500);
        });
      }
      if (Object.keys(cloudPayouts).length > 0) {
        setCrmPayouts((prev) => {
          const merged = { ...prev, ...cloudPayouts };
          saveCrmPayouts(merged);
          return merged;
        });
      }
      if (Object.keys(cloudVerifs).length > 0) {
        setListingVerifications((prev) => {
          const merged = { ...prev, ...cloudVerifs };
          saveListingVerifications(merged);
          return merged;
        });
      }
      if (cloudSessions.length > 0) {
        setVerifierSessions((prev) => {
          const map = new Map<string, VerifierSession>();
          for (const s of prev) map.set(s.id, s);
          for (const s of cloudSessions) map.set(s.id, s);
          const merged = Array.from(map.values()).sort((a, b) =>
            b.startedAt.localeCompare(a.startedAt)
          );
          saveVerifierSessions(merged);
          return merged;
        });
      }
      if (Object.keys(cloudOverrides).length > 0) {
        setListingOverrides((prev) => {
          const merged = { ...prev };
          for (const [lid, patch] of Object.entries(cloudOverrides)) {
            const existing = merged[lid];
            if (
              !existing ||
              (patch.updatedAt || '') >= (existing.updatedAt || '')
            ) {
              merged[lid] = { ...existing, ...patch };
            }
          }
          saveAllListingOverrides(merged);
          setCatalogListings((curr) => {
            const next = applyListingOverrides(curr, merged);
            saveCachedSyncedListings(next);
            return next;
          });
          return merged;
        });
      }
    } finally {
      setIsSyncingCrm(false);
    }
  }, [user, accountData, isAdmin]);

  const [cloudAuthTick, setCloudAuthTick] = useState(0);
  const cloudSyncStatus = useMemo(
    () => getCloudSyncStatus(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, cloudAuthTick]
  );

  // Hydrate ALL verifier proofs, records, sessions, ad clicks, and listing overrides from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    void hydrateAllVerifierDataFromIdb().then((idb) => {
      if (cancelled) return;
      if (Object.keys(idb.proofsByListing).length > 0) {
        setLocalProofsByListing((prev) => {
          const merged: Record<string, VerificationProofImage[]> = { ...prev };
          for (const [lid, rows] of Object.entries(idb.proofsByListing)) {
            const map = new Map<string, VerificationProofImage>();
            for (const p of merged[lid] || []) map.set(p.id, p);
            for (const p of rows) map.set(p.id, p);
            merged[lid] = Array.from(map.values()).sort((a, b) =>
              (b.uploadedAt || '').localeCompare(a.uploadedAt || '')
            );
          }
          return merged;
        });
      }
      if (idb.verifications && Object.keys(idb.verifications).length > 0) {
        setListingVerifications((prev) => {
          const merged = { ...idb.verifications, ...prev };
          for (const [lid, rec] of Object.entries(idb.verifications || {})) {
            if (
              !merged[lid] ||
              (rec.verifiedAt || '') > (merged[lid].verifiedAt || '')
            ) {
              merged[lid] = rec;
            }
          }
          saveListingVerifications(merged);
          return merged;
        });
      }
      if (idb.sessions && idb.sessions.length > 0) {
        setVerifierSessions((prev) => {
          const map = new Map<string, VerifierSession>();
          for (const s of idb.sessions || []) map.set(s.id, s);
          for (const s of prev) {
            const prevIdb = map.get(s.id);
            if (
              !prevIdb ||
              s.adsVerifiedCount >= prevIdb.adsVerifiedCount ||
              s.status === 'finalizada'
            ) {
              map.set(s.id, s);
            }
          }
          const merged = Array.from(map.values()).sort((a, b) =>
            (b.startedAt || '').localeCompare(a.startedAt || '')
          );
          saveVerifierSessions(merged);
          return merged;
        });
      }
      if (idb.adClicks && Object.keys(idb.adClicks).length > 0) {
        setAdClickTimestamps((prev) => {
          const merged = { ...idb.adClicks, ...prev };
          saveAllAdClickTimestamps(merged);
          return merged;
        });
      }
      if (idb.overrides && Object.keys(idb.overrides).length > 0) {
        setListingOverrides((prev) => {
          const merged = { ...idb.overrides, ...prev };
          saveAllListingOverrides(merged);
          setCatalogListings((curr) => applyListingOverrides(curr, merged));
          return merged;
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load public listing verification badges on mount (non-PII summary visible to all users)
  useEffect(() => {
    let cancelled = false;
    void fetchAllVerificationsFromFirestore().then((cloudVerifs) => {
      if (cancelled || Object.keys(cloudVerifs).length === 0) return;
      setListingVerifications((prev) => {
        const merged = { ...prev };
        for (const [lid, cRec] of Object.entries(cloudVerifs)) {
          const lRec = merged[lid];
          if (!lRec || (cRec.verifiedAt || '') >= (lRec.verifiedAt || '')) {
            merged[lid] = cRec;
          }
        }
        saveListingVerifications(merged);
        return merged;
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load public global settings (verified packs, sync config, promo pressure) from Firestore
  useEffect(() => {
    let cancelled = false;
    void fetchVerifiedPacksFromFirestore().then((cloudPacks) => {
      if (cancelled || cloudPacks.length === 0) return;
      setVerifiedPacks(cloudPacks);
      saveVerifiedPacks(cloudPacks);
    });
    void fetchSyncConfigFromFirestore().then((cloudSync) => {
      if (cancelled || !cloudSync) return;
      setSyncConfig((prev) => {
        const next = { ...prev, ...cloudSync, lastStatus: prev.lastStatus, lastError: prev.lastError };
        saveSyncConfig(next);
        return next;
      });
    });
    void fetchPromoPressureFromFirestore().then((cloudLevel) => {
      if (cancelled || cloudLevel === null) return;
      const saved = savePromoPressureLevel(cloudLevel);
      setPromoPressureLevel(saved);
    });
    void fetchCreditsEnabledFromFirestore().then((cloudCreditsEnabled) => {
      if (cancelled || cloudCreditsEnabled === null) return;
      const saved = saveCreditsEnabledLocal(cloudCreditsEnabled);
      setCreditsEnabled(saved);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load verifier work sessions and listing overrides for staff/CRM users
  useEffect(() => {
    if (!user || user.provider === 'local' || (!canAccessVerifier && !canAccessCrm)) {
      return;
    }
    let cancelled = false;
    void Promise.all([
      fetchVerifierSessionsFromFirestore(isAdmin, user.uid),
      fetchListingOverridesFromFirestore(),
    ]).then(([cloudSessions, cloudOverrides]) => {
      if (cancelled) return;
      if (cloudSessions.length > 0) {
        setVerifierSessions((prev) => {
          const map = new Map<string, VerifierSession>();
          for (const s of prev) map.set(s.id, s);
          for (const s of cloudSessions) map.set(s.id, s);
          const merged = Array.from(map.values()).sort((a, b) =>
            b.startedAt.localeCompare(a.startedAt)
          );
          saveVerifierSessions(merged);
          return merged;
        });
      }
      if (Object.keys(cloudOverrides).length > 0) {
        setListingOverrides((prev) => {
          const merged = { ...prev };
          for (const [lid, patch] of Object.entries(cloudOverrides)) {
            const existing = merged[lid];
            if (
              !existing ||
              (patch.updatedAt || '') >= (existing.updatedAt || '')
            ) {
              merged[lid] = { ...existing, ...patch };
            }
          }
          saveAllListingOverrides(merged);
          setCatalogListings((curr) => applyListingOverrides(curr, merged));
          return merged;
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin, canAccessVerifier, canAccessCrm, cloudAuthTick]);

  useEffect(() => {
    if (currentView === 'crm' && user && user.provider !== 'local') {
      void refreshCrmFromCloud();
    }
  }, [currentView, user, refreshCrmFromCloud]);

  const handleStartVerifierSession = useCallback((): VerifierSession => {
    const nowIso = new Date().toISOString();
    const uid = user?.uid || 'local-verifier';
    const name =
      accountData?.profile.displayName || user?.displayName || 'Verificador';
    const email = user?.email || '';
    const session: VerifierSession = {
      id: `vs-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      verifierUid: uid,
      verifierName: name,
      verifierEmail: email,
      startedAt: nowIso,
      status: 'activa',
      adsOpenedCount: 0,
      adsVerifiedCount: 0,
      openedListingIds: [],
    };
    setVerifierSessions((prev) => {
      const next = [session, ...prev].slice(0, 300);
      saveVerifierSessions(next);
      return next;
    });
    void saveVerifierSessionToFirestore(session);
    recordActivity('verification', 'Inicio de jornada de verificación', {
      details: `Jornada iniciada el ${formatExactTimestampEs(nowIso)}`,
    });
    showToast({
      message: `Jornada iniciada: ${formatExactTimestampEs(nowIso)}`,
    });
    return session;
  }, [user, accountData, recordActivity]);

  const handleEndVerifierSession = useCallback(
    (sessionId: string, notes?: string) => {
      const endedAt = new Date().toISOString();
      let updatedSession: VerifierSession | null = null;
      setVerifierSessions((prev) => {
        const next = prev.map((s) => {
          if (s.id !== sessionId) return s;
          updatedSession = {
            ...s,
            endedAt,
            status: 'finalizada',
            notes: notes?.trim() || s.notes,
          };
          return updatedSession;
        });
        saveVerifierSessions(next);
        return next;
      });
      if (updatedSession) {
        void saveVerifierSessionToFirestore(updatedSession);
        recordActivity('verification', 'Fin de jornada de verificación', {
          details: `Finalizada el ${formatExactTimestampEs(endedAt)}${notes?.trim() ? ` · ${notes.trim()}` : ''}`,
        });
        showToast({
          message: `Jornada finalizada: ${formatExactTimestampEs(endedAt)}`,
        });
      }
    },
    [recordActivity]
  );

  const handleRecordAdClick = useCallback(
    (listing: PropertyListing): string => {
      const clickedIso = new Date().toISOString();
      const nextClicks = saveAdClickTimestamp(listing.id, clickedIso);
      setAdClickTimestamps(nextClicks);

      const uid = user?.uid || 'local-verifier';
      let targetSession: VerifierSession | null = null;
      setVerifierSessions((prev) => {
        const active = prev.find(
          (s) => s.verifierUid === uid && s.status === 'activa'
        );
        if (active) {
          const openedSet = new Set(active.openedListingIds || []);
          openedSet.add(listing.id);
          const updated: VerifierSession = {
            ...active,
            adsOpenedCount: active.adsOpenedCount + 1,
            openedListingIds: Array.from(openedSet).slice(0, 500),
          };
          targetSession = updated;
          const next = prev.map((s) => (s.id === active.id ? updated : s));
          saveVerifierSessions(next);
          return next;
        }
        // Automatically start a shift session if verifier clicks an ad directly
        const autoSession: VerifierSession = {
          id: `vs-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          verifierUid: uid,
          verifierName:
            accountData?.profile.displayName ||
            user?.displayName ||
            'Verificador',
          verifierEmail: user?.email || '',
          startedAt: clickedIso,
          status: 'activa',
          adsOpenedCount: 1,
          adsVerifiedCount: 0,
          openedListingIds: [listing.id],
        };
        targetSession = autoSession;
        const next = [autoSession, ...prev].slice(0, 300);
        saveVerifierSessions(next);
        return next;
      });
      if (targetSession) {
        void saveVerifierSessionToFirestore(targetSession);
      }

      const ref = formatRastreaReference(listing);
      recordActivity('verification', `Entrada al anuncio ${ref}`, {
        details: `Clic registrado el ${formatExactTimestampEs(clickedIso)} · ${listing.neighborhood || listing.city}`,
      });
      return clickedIso;
    },
    [user, accountData, recordActivity]
  );

  const handleStartQuickVerifyFromCard = useCallback(
    (
      listing: PropertyListing,
      meta?: { waBlocked: boolean; alreadyOpenedTabs?: boolean }
    ) => {
      const startMs = Date.now();
      const startIso = new Date(startMs).toISOString();
      let waBlocked = meta?.waBlocked ?? false;
      if (!meta?.alreadyOpenedTabs) {
        const targets = buildVerifierLaunchTargets(listing);
        waBlocked = openVerifierTabs(targets).waBlocked;
      }
      handleRecordAdClick(listing);
      setQuickVerifyRequest({
        listing,
        startedAtIso: startIso,
        startedEpochMs: startMs,
        waBlocked,
        nonce: startMs,
      });
      setCurrentView('verificador');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleRecordAdClick]
  );

  const handleClearQuickVerifyRequest = useCallback(() => {
    setQuickVerifyRequest(null);
  }, []);

  const handleSaveVerification = useCallback(
    async (
      record: ListingVerificationRecord,
      newProofs: VerificationProofImage[],
      listingPatch?: ListingOverridePatch
    ) => {
      // 1) Persist screenshots durably in IndexedDB FIRST (hundreds of MB, never hits 5 MB localStorage limit)
      if (newProofs.length > 0) {
        const idbOk = await persistProofsLocally(newProofs);
        if (!idbOk) {
          throw new Error(
            'No se pudieron guardar los pantallazos en el navegador (IndexedDB). Libera espacio o desactiva el modo incógnito e inténtalo de nuevo.'
          );
        }
        setLocalProofsByListing((prev) => {
          const existing = prev[record.listingId] || [];
          const map = new Map<string, VerificationProofImage>();
          for (const p of existing) map.set(p.id, p);
          for (const p of newProofs) map.set(p.id, p);
          return {
            ...prev,
            [record.listingId]: Array.from(map.values()).sort((a, b) =>
              (b.uploadedAt || '').localeCompare(a.uploadedAt || '')
            ),
          };
        });
      }

      // 2) Persist verified listing corrections (phone, owner name, price, URL) in overrides map
      //    so CSV auto-syncs, reloads, and imports NEVER overwrite them
      const updatedLabels: string[] = [];
      let mergedOverride: ListingOverridePatch | null = null;
      if (listingPatch && Object.keys(listingPatch).length > 0) {
        if (listingPatch.phoneFull) updatedLabels.push('teléfono');
        if (listingPatch.advertiserName) updatedLabels.push('nombre');
        if (typeof listingPatch.price === 'number') updatedLabels.push('precio');
        if (listingPatch.listingUrl) updatedLabels.push('URL');
        setListingOverrides((prev) => {
          const nextPatch: ListingOverridePatch = {
            ...prev[record.listingId],
            ...listingPatch,
          };
          mergedOverride = nextPatch;
          const next = { ...prev, [record.listingId]: nextPatch };
          saveAllListingOverrides(next);
          return next;
        });
        setCatalogListings((prev) => {
          const next = prev.map((item) =>
            item.id === record.listingId ? { ...item, ...listingPatch } : item
          );
          saveCachedSyncedListings(next);
          return next;
        });
      }

      // 3) Save public badge summary record (localStorage + IndexedDB)
      setListingVerifications((prev) => {
        const next = { ...prev, [record.listingId]: record };
        saveListingVerifications(next);
        return next;
      });

      // 4) Increment active session verified counter (localStorage + IndexedDB)
      let updatedSession: VerifierSession | null = null;
      if (record.sessionId) {
        setVerifierSessions((prev) => {
          const next = prev.map((s) => {
            if (s.id !== record.sessionId) return s;
            updatedSession = {
              ...s,
              adsVerifiedCount: s.adsVerifiedCount + 1,
            };
            return updatedSession;
          });
          saveVerifierSessions(next);
          return next;
        });
      }

      // 5) Persist to Firestore cloud with REAL diagnostics (never silently swallow errors)
      const [badgeRes, sessionRes, overrideRes, ...proofResults] = await Promise.all([
        saveListingVerificationToFirestore(record),
        updatedSession
          ? saveVerifierSessionToFirestore(updatedSession)
          : Promise.resolve<CloudWriteResult>({ ok: true }),
        mergedOverride
          ? saveListingOverrideToFirestore(
              record.listingId,
              mergedOverride,
              record.verifierUid
            )
          : Promise.resolve<CloudWriteResult>({ ok: true }),
        ...newProofs.map((p) => saveVerificationProofToFirestore(p)),
      ]);
      const firstFailure = [badgeRes, sessionRes, overrideRes, ...proofResults].find(
        (r) => !r.ok
      );
      const patchNote =
        updatedLabels.length > 0
          ? ` Anuncio actualizado: ${updatedLabels.join(', ')}.`
          : '';

      recordActivity(
        'verification',
        `Anuncio ${record.rastreaReference || record.listingId} verificado (${record.status})`,
        {
          details: `Ref. portal: ${record.portalRef || '—'} · ${record.proofCount} captura(s) · Entrada: ${formatExactTimestampEs(record.clickedAdAt)}${patchNote}`,
        }
      );

      showToast({
        message: !firstFailure
          ? `Guardado en dispositivo + nube (${record.proofCount} captura/s).${patchNote}`
          : `Guardado seguro en este navegador (IndexedDB).${patchNote} ${firstFailure.message || ''}`,
      });
    },
    [recordActivity]
  );

  const handleSyncAllVerifierDataToCloud = useCallback(async () => {
    const status = getCloudSyncStatus();
    if (!status.ok) {
      showToast({ message: status.message || 'Inicia sesión verificada para subir a la nube.' });
      return;
    }
    const uid = user?.uid || 'local-verifier';
    let okCount = 0;
    let failMsg = '';
    const allProofs: VerificationProofImage[] = [];
    for (const arr of Object.values(localProofsByListing)) {
      allProofs.push(...arr);
    }
    for (const s of verifierSessions) {
      const r = await saveVerifierSessionToFirestore(s);
      if (r.ok) okCount += 1;
      else if (!failMsg) failMsg = r.message || '';
    }
    for (const v of Object.values(listingVerifications)) {
      const r = await saveListingVerificationToFirestore(v);
      if (r.ok) okCount += 1;
      else if (!failMsg) failMsg = r.message || '';
    }
    for (const p of allProofs) {
      const r = await saveVerificationProofToFirestore(p);
      if (r.ok) okCount += 1;
      else if (!failMsg) failMsg = r.message || '';
    }
    for (const [lid, patch] of Object.entries(listingOverrides)) {
      const r = await saveListingOverrideToFirestore(lid, patch, uid);
      if (r.ok) okCount += 1;
      else if (!failMsg) failMsg = r.message || '';
    }
    showToast({
      message: failMsg
        ? `Subidos ${okCount} elementos. Aviso: ${failMsg}`
        : `Todo sincronizado en la nube (${okCount} elementos).`,
    });
  }, [user, localProofsByListing, verifierSessions, listingVerifications, listingOverrides]);

  const handleDeleteVerificationProof = useCallback(
    (listingId: string, proofId: string) => {
      void deleteProofLocally(proofId);
      setLocalProofsByListing((prev) => {
        const existing = prev[listingId] || [];
        const filtered = existing.filter((p) => p.id !== proofId);
        return { ...prev, [listingId]: filtered };
      });
      void deleteVerificationProofFromFirestore(proofId);
      setListingVerifications((prev) => {
        const rec = prev[listingId];
        if (!rec) return prev;
        const nextIds = (rec.proofIds || []).filter((id) => id !== proofId);
        const updated: ListingVerificationRecord = {
          ...rec,
          proofIds: nextIds,
          proofCount: Math.max(0, nextIds.length),
        };
        const next = { ...prev, [listingId]: updated };
        saveListingVerifications(next);
        void saveListingVerificationToFirestore(updated);
        return next;
      });
      showToast({ message: 'Captura de prueba eliminada.' });
    },
    []
  );

  const handleAddUploadedListingPhotos = useCallback(
    async (listingId: string, photos: VerificationProofImage[]) => {
      if (photos.length === 0) return;
      await persistProofsLocally(photos);
      setLocalProofsByListing((prev) => ({
        ...prev,
        [listingId]: [...(prev[listingId] || []), ...photos],
      }));
      showToast({
        message: `${photos.length} foto${photos.length === 1 ? '' : 's'} guardada${photos.length === 1 ? '' : 's'} en el anuncio.`,
      });
    },
    []
  );

  const handleSaveGlobalConditions = (
    next: CommissionConditions,
    resetAllOverrides: boolean
  ) => {
    setCrmGlobalConditions(next);
    saveCrmGlobalConditions(next);
    void saveGlobalConditionsToFirestore(next);
    if (resetAllOverrides) {
      setCrmDirectory((prev) => {
        const updated = prev.map((r) => ({ ...r, customConditions: null }));
        saveCrmDirectory(updated);
        updated.forEach((r) => void upsertCrmDirectoryEntryInFirestore(r));
        return updated;
      });
    }
    recordActivity('conditions', 'Actualizó las condiciones globales', {
      details: `${next.servicePrice} € (${next.billingMode}) · Dist. ${next.distributorPct}% · Afil. ${next.affiliatePct}%${resetAllOverrides ? ' · Excepciones restablecidas' : ''}`,
    });
    showToast({
      message: resetAllOverrides
        ? 'Condiciones globales aplicadas a todos los usuarios.'
        : 'Condiciones globales actualizadas (se conservan las personalizadas).',
    });
  };

  const handleSaveUserConditions = (
    targetUserId: string,
    next: CommissionConditions | null
  ) => {
    const target = crmDirectory.find((r) => r.uid === targetUserId);
    setCrmDirectory((prev) => {
      const updated = prev.map((r) =>
        r.uid === targetUserId ? { ...r, customConditions: next } : r
      );
      saveCrmDirectory(updated);
      const changed = updated.find((r) => r.uid === targetUserId);
      if (changed) void upsertCrmDirectoryEntryInFirestore(changed);
      return updated;
    });
    recordActivity(
      'conditions',
      next
        ? `Personalizó condiciones para ${target?.displayName || 'usuario'}`
        : `Restableció condiciones globales para ${target?.displayName || 'usuario'}`,
      {
        targetUserId,
        targetUserEmail: target?.email,
        targetUserName: target?.displayName,
        details: next
          ? `${next.servicePrice} € (${next.billingMode}) · Dist. ${next.distributorPct}% · Afil. ${next.affiliatePct}%`
          : 'Vuelve al acuerdo global vigente',
      }
    );
    showToast({
      message: next
        ? `Condiciones personalizadas guardadas para ${target?.displayName || 'el usuario'}.`
        : 'El usuario vuelve a usar las condiciones globales.',
    });
  };

  const handleCreateCrmUser = (record: CrmUserRecord) => {
    setCrmDirectory((prev) => {
      const next = [record, ...prev];
      saveCrmDirectory(next);
      return next;
    });
    void upsertCrmDirectoryEntryInFirestore(record);
    recordActivity('register', `Alta en CRM: ${record.displayName}`, {
      targetUserId: record.uid,
      targetUserEmail: record.email,
      targetUserName: record.displayName,
      details: `Rol ${USER_ROLE_LABELS[record.role]} · Plan ${record.plan}`,
    });
    showToast({
      message: `${record.displayName} añadido al CRM con código de referido ${record.referralCode}.`,
    });
  };

  const handleUpdateCrmUser = (
    targetUserId: string,
    patch: Partial<
      Pick<CrmUserRecord, 'role' | 'plan' | 'status' | 'parentId' | 'distributorId' | 'alertsAllowed'>
    >
  ) => {
    const target = crmDirectory.find((r) => r.uid === targetUserId);
    setCrmDirectory((prev) => {
      const updated = prev.map((r) =>
        r.uid === targetUserId ? { ...r, ...patch } : r
      );
      saveCrmDirectory(updated);
      const changed = updated.find((r) => r.uid === targetUserId);
      if (changed) void upsertCrmDirectoryEntryInFirestore(changed);
      return updated;
    });
    if (targetUserId === user?.uid && (patch.plan || patch.role)) {
      updateAccountData((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...(patch.plan ? { plan: patch.plan } : {}),
          ...(patch.role ? { role: patch.role } : {}),
        },
      }));
    }
    recordActivity('hierarchy', `Actualizó ficha de ${target?.displayName || 'usuario'}`, {
      targetUserId,
      targetUserEmail: target?.email,
      targetUserName: target?.displayName,
      details: Object.entries(patch)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · '),
    });
    showToast({ message: 'Datos del usuario actualizados en CRM.' });
  };

  const handleDeleteCrmUser = (targetUserId: string) => {
    const target = crmDirectory.find((r) => r.uid === targetUserId);
    setCrmDirectory((prev) => {
      const next = prev.filter((r) => r.uid !== targetUserId);
      saveCrmDirectory(next);
      return next;
    });
    showToast({
      message: `Alta pendiente ${target?.displayName || ''} eliminada del CRM.`,
    });
  };

  const handleAddCrmNote = (
    targetUserId: string,
    text: string,
    followUpDate?: string
  ) => {
    const note: CrmNote = {
      id: `note-${Date.now()}`,
      authorEmail: user?.email || '',
      authorName: accountData?.profile.displayName || user?.displayName || 'Admin',
      text,
      followUpDate,
      createdAt: new Date().toISOString(),
    };
    const target = crmDirectory.find((r) => r.uid === targetUserId);
    setCrmDirectory((prev) => {
      const updated = prev.map((r) =>
        r.uid === targetUserId ? { ...r, crmNotes: [note, ...r.crmNotes] } : r
      );
      saveCrmDirectory(updated);
      const changed = updated.find((r) => r.uid === targetUserId);
      if (changed) void upsertCrmDirectoryEntryInFirestore(changed);
      return updated;
    });
    recordActivity('crm_note', 'Nota interna añadida en CRM', {
      targetUserId,
      targetUserEmail: target?.email,
      targetUserName: target?.displayName,
      details: text.slice(0, 140),
    });
    showToast({ message: 'Nota guardada en la ficha del usuario.' });
  };

  const handleSaveCrmVisitAppointments = (
    targetUserId: string,
    appointments: CrmVisitAppointment[]
  ) => {
    const target = crmDirectory.find((r) => r.uid === targetUserId);
    setCrmDirectory((prev) => {
      const updated = prev.map((r) =>
        r.uid === targetUserId ? { ...r, visitAppointments: appointments } : r
      );
      saveCrmDirectory(updated);
      const changed = updated.find((r) => r.uid === targetUserId);
      if (changed) void upsertCrmDirectoryEntryInFirestore(changed);
      return updated;
    });
    recordActivity('crm_note', 'Seguimiento de cita actualizado en CRM', {
      targetUserId,
      targetUserEmail: target?.email,
      targetUserName: target?.displayName,
      details: `${appointments.length} cita${appointments.length === 1 ? '' : 's'} registrada${appointments.length === 1 ? '' : 's'}`,
    });
    showToast({ message: 'Estado de la cita actualizado en el CRM.' });
  };

  const handleMarkPayoutSettled = (payout: CrmPayoutRecord) => {
    const settled: CrmPayoutRecord = {
      ...payout,
      status: 'liquidada',
      paidAt: new Date().toISOString(),
      paymentMethod: 'Transferencia / Manual',
    };
    setCrmPayouts((prev) => {
      const next = { ...prev, [settled.id]: settled };
      saveCrmPayouts(next);
      return next;
    });
    void saveCrmPayoutToFirestore(settled);
    const recipient = crmDirectory.find((u) => u.uid === payout.recipientId);
    recordActivity('payout', `Comisión liquidada a ${recipient?.displayName || 'socio'}`, {
      targetUserId: payout.recipientId,
      targetUserEmail: recipient?.email,
      targetUserName: recipient?.displayName,
      amount: payout.amount,
      details: `Factura ${payout.invoiceId}`,
    });
    showToast({
      message: `Comisión de ${payout.amount.toFixed(2)} € marcada como liquidada.`,
    });
  };


  const promoUserKey = user?.uid || user?.email || 'guest';
  const [promoNow, setPromoNow] = useState<number>(() => Date.now());
  const promoStartedAt = useMemo(
    () => (isFreemiumRestricted ? getOrInitPromoStartTime(promoUserKey) : promoNow),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isFreemiumRestricted, promoUserKey]
  );
  const promoOffer = useMemo(
    () => getPromoOfferState(promoNow, promoStartedAt),
    [promoNow, promoStartedAt]
  );
  const prevPromoStageRef = useRef<PromoOfferStage | null>(null);

  useEffect(() => {
    if (!isFreemiumRestricted) {
      prevPromoStageRef.current = null;
      return;
    }
    setPromoNow(Date.now());
    const timer = window.setInterval(() => {
      setPromoNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isFreemiumRestricted, promoUserKey]);

  useEffect(() => {
    if (!isFreemiumRestricted) return;
    const prev = prevPromoStageRef.current;
    if (prev && prev !== promoOffer.stage) {
      if (prev === 'flash_10' && promoOffer.stage === 'promo_25') {
        setToast({
          message:
            'La oferta de 5 min ha finalizado. Ahora tienes una oferta especial del 50 % (25 €) durante 24 horas.',
        });
      } else if (prev === 'promo_25' && promoOffer.stage === 'regular_50') {
        setToast({
          message:
            'La oferta del 50 % ha finalizado. El precio habitual del servicio es de 50 €.',
        });
      }
    }
    prevPromoStageRef.current = promoOffer.stage;
  }, [isFreemiumRestricted, promoOffer.stage]);

  const openAuthModal = (mode: AuthModalMode) => {
    setAuthError(null);
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const showToast = (next: ToastState) => {
    setToast(next);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.durationMs ?? 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    setVisibleCount(30);
  }, [appliedFilters, sortBy]);

  const performSync = useCallback(
    async (
      url: string,
      opts?: {
        silent?: boolean;
        autoSyncEnabled?: boolean;
        intervalMinutes?: number;
      }
    ) => {
      if (isSyncingRef.current) return;
      isSyncingRef.current = true;
      setIsSyncing(true);

      const nextAuto = opts?.autoSyncEnabled;
      const nextInterval = opts?.intervalMinutes;

      setSyncConfig((prev) => {
        const updated: SyncConfig = {
          ...prev,
          sourceUrl: url.trim(),
          autoSyncEnabled: nextAuto ?? prev.autoSyncEnabled,
          intervalMinutes: nextInterval ?? prev.intervalMinutes,
          lastStatus: 'syncing',
          lastError: null,
        };
        saveSyncConfig(updated);
        return updated;
      });

      try {
        const result = await syncListingsFromUrl(url, catalogRef.current);
        const protectedListings = applyListingOverrides(
          result.listings,
          listingOverridesRef.current
        );
        setCatalogListings(protectedListings);
        saveCachedSyncedListings(protectedListings);
        setSyncConfig((prev) => {
          const updated: SyncConfig = {
            ...prev,
            sourceUrl: url.trim(),
            autoSyncEnabled: nextAuto ?? prev.autoSyncEnabled,
            intervalMinutes: nextInterval ?? prev.intervalMinutes,
            lastSyncedAt: result.fetchedAt,
            lastNewItemsAt:
              result.addedCount > 0 ? result.fetchedAt : prev.lastNewItemsAt,
            lastStatus: 'ok',
            lastError: null,
            lastTotalCount: result.listings.length,
            lastAddedCount: result.addedCount,
            lastDuplicatesRemoved: result.duplicatesRemoved,
            mode: 'url',
          };
          saveSyncConfig(updated);
          return updated;
        });

        if (!opts?.silent || result.addedCount > 0 || result.removedCount > 0) {
          const dupNote =
            result.duplicatesRemoved > 0
              ? `, ${result.duplicatesRemoved} repetidos cribados`
              : '';
          const parts: string[] = [];
          if (result.addedCount > 0) parts.push(`+${result.addedCount} nuevos`);
          if (result.removedCount > 0) parts.push(`-${result.removedCount} eliminados`);
          showToast({
            message:
              parts.length > 0
                ? `Actualizado: ${parts.join(', ')} (${result.listings.length} total${dupNote}).`
                : `Sincronizado (${result.listings.length} anuncios, sin novedades${dupNote}).`,
          });
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudo sincronizar el listado CSV.';
        setSyncConfig((prev) => {
          const updated: SyncConfig = {
            ...prev,
            lastStatus: 'error',
            lastError: message,
          };
          saveSyncConfig(updated);
          return updated;
        });
        if (!opts?.silent) {
          showToast({ message });
        }
      } finally {
        isSyncingRef.current = false;
        setIsSyncing(false);
      }
    },
    []
  );

  // Auto-sync on mount, on interval, and when returning to the tab
  useEffect(() => {
    if (
      syncConfig.mode !== 'url' ||
      !syncConfig.sourceUrl ||
      !syncConfig.autoSyncEnabled
    ) {
      return;
    }

    const intervalMs = Math.max(1, syncConfig.intervalMinutes) * 60 * 1000;

    // Always perform one silent check on mount so refresh immediately reflects live Sheet additions/deletions
    const lastMs = syncConfig.lastSyncedAt
      ? new Date(syncConfig.lastSyncedAt).getTime()
      : 0;
    if (!hasSyncedOnMountRef.current || Date.now() - lastMs >= intervalMs) {
      hasSyncedOnMountRef.current = true;
      void performSync(syncConfig.sourceUrl, { silent: true });
    }

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void performSync(syncConfig.sourceUrl, { silent: true });
      }
    }, intervalMs);

    const handleVisibility = () => {
      if (document.hidden) return;
      const latest = loadSyncConfig();
      const latestMs = latest.lastSyncedAt
        ? new Date(latest.lastSyncedAt).getTime()
        : 0;
      if (
        latest.mode === 'url' &&
        latest.autoSyncEnabled &&
        latest.sourceUrl &&
        Date.now() - latestMs >= intervalMs
      ) {
        void performSync(latest.sourceUrl, { silent: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [
    syncConfig.mode,
    syncConfig.sourceUrl,
    syncConfig.autoSyncEnabled,
    syncConfig.intervalMinutes,
    syncConfig.lastSyncedAt,
    performSync,
  ]);

  const handleUpdateAutoSync = (
    autoSyncEnabled: boolean,
    intervalMinutes: number
  ) => {
    setSyncConfig((prev) => {
      const updated: SyncConfig = {
        ...prev,
        autoSyncEnabled,
        intervalMinutes,
      };
      saveSyncConfig(updated);
      void saveSyncConfigToFirestore(updated);
      return updated;
    });
  };

  const handleImportCsvFile = async (file: File) => {
    try {
      const text = await file.text();
      const importedAt = new Date().toISOString();
      const parsed = parseRastreaPisosCsv(text, catalogRef.current);
      const merged = mergeSyncedListings(
        catalogRef.current,
        parsed,
        importedAt
      );
      const protectedMerged = applyListingOverrides(
        merged.listings,
        listingOverridesRef.current
      );
      setCatalogListings(protectedMerged);
      saveCachedSyncedListings(protectedMerged);
      setSyncConfig((prev) => {
        const updated: SyncConfig = {
          ...prev,
          lastSyncedAt: importedAt,
          lastNewItemsAt:
            merged.addedCount > 0 ? importedAt : prev.lastNewItemsAt,
          lastStatus: 'ok',
          lastError: null,
          lastTotalCount: merged.listings.length,
          lastAddedCount: merged.addedCount,
          lastDuplicatesRemoved: merged.duplicatesRemoved,
          mode: 'file',
        };
        saveSyncConfig(updated);
        return updated;
      });
      const dupNote =
        merged.duplicatesRemoved > 0
          ? `, ${merged.duplicatesRemoved} repetidos cribados`
          : '';
      showToast({
        message:
          merged.addedCount > 0
            ? `CSV importado: +${merged.addedCount} nuevos (${merged.listings.length} total${dupNote}).`
            : `CSV importado (${merged.listings.length} anuncios, sin novedades${dupNote}).`,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo leer el archivo CSV.';
      setSyncConfig((prev) => {
        const updated: SyncConfig = {
          ...prev,
          lastStatus: 'error',
          lastError: message,
        };
        saveSyncConfig(updated);
        return updated;
      });
      showToast({ message });
    }
  };

  const handleResetToBundled = () => {
    setCatalogListings(
      applyListingOverrides(PROPERTY_LISTINGS, listingOverridesRef.current)
    );
    saveCachedSyncedListings(null);
    const next: SyncConfig = {
      ...DEFAULT_SYNC_CONFIG,
      sourceUrl: '',
      autoSyncEnabled: false,
      mode: 'bundled',
      lastTotalCount: PROPERTY_LISTINGS.length,
    };
    setSyncConfig(next);
    saveSyncConfig(next);
    void saveSyncConfigToFirestore(next);
    showToast({
      message: `Listado base restaurado (${PROPERTY_LISTINGS.length} anuncios).`,
    });
  };

  const profileSyncTimerRef = useRef<number | null>(null);
  const listingsSyncTimerRef = useRef<number | null>(null);
  const pendingProfileSyncRef = useRef<UserAccountData | null>(null);
  const pendingListingsSyncRef = useRef<UserAccountData | null>(null);
  const hydratingUidRef = useRef<Set<string>>(new Set());

  const flushCloudTimers = () => {
    if (profileSyncTimerRef.current !== null) {
      window.clearTimeout(profileSyncTimerRef.current);
      profileSyncTimerRef.current = null;
    }
    if (listingsSyncTimerRef.current !== null) {
      window.clearTimeout(listingsSyncTimerRef.current);
      listingsSyncTimerRef.current = null;
    }
    pendingProfileSyncRef.current = null;
    pendingListingsSyncRef.current = null;
  };

  useEffect(() => {
    return () => flushCloudTimers();
  }, []);

  const scheduleProfileSync = (next: UserAccountData) => {
    pendingProfileSyncRef.current = next;
    if (profileSyncTimerRef.current !== null) {
      window.clearTimeout(profileSyncTimerRef.current);
    }
    profileSyncTimerRef.current = window.setTimeout(() => {
      profileSyncTimerRef.current = null;
      const snapshot = pendingProfileSyncRef.current;
      pendingProfileSyncRef.current = null;
      if (snapshot) {
        void syncProfileAndFiltersToFirestore(snapshot).catch(() => {});
      }
    }, 1000);
  };

  const scheduleListingsSync = (next: UserAccountData) => {
    pendingListingsSyncRef.current = next;
    if (listingsSyncTimerRef.current !== null) {
      window.clearTimeout(listingsSyncTimerRef.current);
    }
    listingsSyncTimerRef.current = window.setTimeout(() => {
      listingsSyncTimerRef.current = null;
      const snapshot = pendingListingsSyncRef.current;
      pendingListingsSyncRef.current = null;
      if (snapshot) {
        void syncListingsStateToFirestore(snapshot).catch(() => {});
      }
    }, 1000);
  };

  const hydrateCloudAccount = async (
    signedInUser: AuthSessionUser,
    localFallback: UserAccountData
  ) => {
    if (signedInUser.provider === 'local') return;
    const userKey = signedInUser.uid || signedInUser.email;
    if (!signedInUser.uid) return;
    if (hydratingUidRef.current.has(signedInUser.uid)) return;
    hydratingUidRef.current.add(signedInUser.uid);
    const enrichedFallback: UserAccountData = {
      ...localFallback,
      noAnswer:
        localFallback.noAnswer && localFallback.noAnswer.length > 0
          ? localFallback.noAnswer
          : loadNoAnswerIds(userKey),
      rejected:
        localFallback.rejected && localFallback.rejected.length > 0
          ? localFallback.rejected
          : loadRejectedIds(userKey),
      unlockedListings:
        localFallback.unlockedListings &&
        localFallback.unlockedListings.length > 0
          ? localFallback.unlockedListings
          : loadUnlockedListingIds(userKey),
      unlockCredits:
        typeof localFallback.unlockCredits === 'number' &&
        localFallback.unlockCredits > 0
          ? localFallback.unlockCredits
          : loadUnlockCredits(userKey),
      lastFilters: {
        ...localFallback.lastFilters,
        hideNoAnswer:
          typeof localFallback.lastFilters.hideNoAnswer === 'boolean'
            ? localFallback.lastFilters.hideNoAnswer
            : loadHideNoAnswer(userKey),
        hideRejected:
          typeof localFallback.lastFilters.hideRejected === 'boolean'
            ? localFallback.lastFilters.hideRejected
            : loadHideRejected(userKey),
      },
    };
    try {
      const cloudData = await loadUserAccountFromFirestore(
        signedInUser,
        enrichedFallback
      );
      setAccountData(cloudData);
      setDraftFilters(cloudData.lastFilters);
      setAppliedFilters(cloudData.lastFilters);

      const nextNoAnswer = cloudData.noAnswer || [];
      const nextRejected = cloudData.rejected || [];
      const nextUnlocked = cloudData.unlockedListings || [];
      const nextCredits =
        typeof cloudData.unlockCredits === 'number'
          ? cloudData.unlockCredits
          : 0;
      const nextHideNoAnswer = Boolean(cloudData.lastFilters.hideNoAnswer);
      const nextHideRejected = Boolean(cloudData.lastFilters.hideRejected);

      setNoAnswerIds(nextNoAnswer);
      setRejectedIds(nextRejected);
      setUnlockedListingIds(nextUnlocked);
      setUnlockCredits(nextCredits);
      setDraftHideNoAnswer(nextHideNoAnswer);
      setAppliedHideNoAnswer(nextHideNoAnswer);
      setDraftHideRejected(nextHideRejected);
      setAppliedHideRejected(nextHideRejected);

      if (userKey) {
        saveNoAnswerIds(userKey, nextNoAnswer);
        saveRejectedIds(userKey, nextRejected);
        saveUnlockedListingIds(userKey, nextUnlocked);
        saveUnlockCredits(userKey, nextCredits);
        saveHideNoAnswer(userKey, nextHideNoAnswer);
        saveHideRejected(userKey, nextHideRejected);
      }

      const [
        visitsRes,
        cartRes,
        savedFiltersRes,
        alertsRes,
        proceduresRes,
        ticketsRes,
        preferencesRes,
      ] = await Promise.allSettled([
        loadScheduledVisitsFromFirestore(
          signedInUser.uid,
          loadScheduledVisits(signedInUser.uid)
        ),
        loadCartFromFirestore(
          signedInUser.uid,
          loadCart(signedInUser.uid)
        ),
        loadSavedFiltersFromFirestore(
          signedInUser.uid,
          cloudData.savedFilters ?? enrichedFallback.savedFilters ?? []
        ),
        loadAlertsFromFirestore(
          signedInUser.uid,
          loadUserAlerts(signedInUser.uid)
        ),
        loadProceduresFromFirestore(
          signedInUser.uid,
          loadUserProcedures(signedInUser.uid)
        ),
        loadTicketsFromFirestore(
          signedInUser.uid,
          loadLocalTickets(signedInUser.uid)
        ),
        loadUserPreferencesFromFirestore(signedInUser.uid, {
          premiumOnboardingSeen: hasSeenPremiumFiltersOnboarding(signedInUser.uid),
        }),
      ]);
      if (visitsRes.status === 'fulfilled' && visitsRes.value) {
        setVisits(visitsRes.value);
      }
      if (cartRes.status === 'fulfilled' && cartRes.value) {
        setCart(cartRes.value);
      }
      if (savedFiltersRes.status === 'fulfilled') {
        const syncedFilters = savedFiltersRes.value;
        setAccountData((prev) => {
          if (!prev) return prev;
          const updated: UserAccountData = {
            ...prev,
            savedFilters: syncedFilters,
          };
          saveUserAccountData(updated);
          return updated;
        });
      }
      if (alertsRes.status === 'fulfilled') {
        setUserAlerts(alertsRes.value);
      }
      if (proceduresRes.status === 'fulfilled') {
        setUserProcedures(proceduresRes.value);
      }
      if (ticketsRes.status === 'fulfilled') {
        setLocalTickets(ticketsRes.value);
      }
      if (
        preferencesRes.status === 'fulfilled' &&
        preferencesRes.value.premiumOnboardingSeen
      ) {
        markPremiumFiltersOnboardingSeen(signedInUser.uid);
      }
    } catch {
      // Structured error already logged inside handleFirestoreError; keep local cache visible.
    } finally {
      hydratingUidRef.current.delete(signedInUser.uid);
      setOnboardingPrefsCheckedUid(signedInUser.uid);
    }
  };

  // Listen to Firebase auth state and restore local manual account session if active
  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setDriveToken(token);
        const loaded = loadUserAccountData(signedInUser);
        setAccountData(loaded);
        setDraftFilters(loaded.lastFilters);
        setAppliedFilters(loaded.lastFilters);
        setAuthModalOpen(false);
        setIsCheckingAuth(false);
        void hydrateCloudAccount(signedInUser, loaded);
      },
      () => {
        const localUser = loadLocalSession();
        if (localUser) {
          setUser(localUser);
          setDriveToken(null);
          const loaded = loadUserAccountData(localUser);
          setAccountData(loaded);
          setDraftFilters(loaded.lastFilters);
          setAppliedFilters(loaded.lastFilters);
          setAuthModalOpen(false);
          setIsCheckingAuth(false);
          return;
        }
        flushCloudTimers();
        setUser(null);
        setDriveToken(null);
        setAccountData(null);
        const urlView =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('view')
            : null;
        const publicViews = new Set([
          null,
          '',
          'inicio',
          'buscar',
          'ficha-anuncio',
          'prueba-gratis',
          'valora-tu-casa',
          'compradores',
          'publicar-gratis',
          'barrios',
          'agencia',
          'planes',
          'hipoteca',
          'tienda',
          'faq',
          'faq-app',
          'blogs',
        ]);
        setAuthModalOpen(!publicViews.has(urlView));
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const updateAccountData = (
    updater: (prev: UserAccountData) => UserAccountData,
    options?: { skipCloudSync?: boolean }
  ) => {
    setAccountData((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      if (next === prev) return prev;
      saveUserAccountData(next);
      if (!options?.skipCloudSync && user && user.provider !== 'local') {
        const profileOrFiltersChanged =
          next.profile !== prev.profile || next.lastFilters !== prev.lastFilters;
        const listingsChanged =
          next.favorites !== prev.favorites ||
          next.contacted !== prev.contacted ||
          next.discarded !== prev.discarded ||
          next.unavailable !== prev.unavailable ||
          next.rented !== prev.rented ||
          next.noAnswer !== prev.noAnswer ||
          next.rejected !== prev.rejected ||
          next.unlockedListings !== prev.unlockedListings ||
          next.unlockCredits !== prev.unlockCredits ||
          next.contactedAt !== prev.contactedAt ||
          next.notes !== prev.notes ||
          next.whatsappMessages !== prev.whatsappMessages ||
          next.whatsappSentAt !== prev.whatsappSentAt;
        if (profileOrFiltersChanged) {
          scheduleProfileSync(next);
        }
        if (listingsChanged) {
          scheduleListingsSync(next);
        }
      }
      return next;
    });
  };

  const ensureSignedIn = (): boolean => {
    if (!user || !accountData) {
      openAuthModal('login');
      return false;
    }
    return true;
  };

  const googleAttemptRef = useRef(0);

  const handleCancelGoogleSignIn = () => {
    googleAttemptRef.current += 1;
    resetGoogleSignInState();
    setIsAuthBusy(false);
    setAuthError(
      'Se canceló la espera. Vuelve a pulsar el botón de Google y completa los pasos en la ventana emergente (o prueba con correo y contraseña).'
    );
  };

  const handleGoogleSignIn = async () => {
    const attemptId = ++googleAttemptRef.current;
    setIsAuthBusy(true);
    setAuthError(null);
    try {
      const result = await googleSignIn();
      if (attemptId !== googleAttemptRef.current) return;
      clearLocalSession();
      setUser(result.user);
      setDriveToken(result.accessToken);
      const loaded = loadUserAccountData(result.user);
      setAccountData(loaded);
      setDraftFilters(loaded.lastFilters);
      setAppliedFilters(loaded.lastFilters);
      setAuthModalOpen(false);
      void hydrateCloudAccount(result.user, loaded);
      showToast({
        message: `Bienvenido, ${result.user.displayName}.`,
      });
    } catch (err) {
      if (attemptId !== googleAttemptRef.current) return;
      setAuthError(translateAuthError(err));
    } finally {
      if (attemptId === googleAttemptRef.current) {
        setIsAuthBusy(false);
      }
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setIsAuthBusy(true);
    setAuthError(null);
    try {
      const signedInUser = await emailSignIn(email, password);
      setUser(signedInUser);
      const loaded = loadUserAccountData(signedInUser);
      setAccountData(loaded);
      setDraftFilters(loaded.lastFilters);
      setAppliedFilters(loaded.lastFilters);
      setAuthModalOpen(false);
      void hydrateCloudAccount(signedInUser, loaded);
      showToast({ message: `Has entrado como ${signedInUser.email}.` });
    } catch (err) {
      setAuthError(translateAuthError(err));
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleEmailSignUp = async (
    displayName: string,
    email: string,
    phone: string,
    password: string
  ) => {
    setIsAuthBusy(true);
    setAuthError(null);
    try {
      const createdUser = await emailSignUp(displayName, email, password);
      setUser(createdUser);
      const loaded = loadUserAccountData(createdUser);
      const withPhone: UserAccountData = {
        ...loaded,
        profile: {
          ...loaded.profile,
          displayName: displayName.trim() || loaded.profile.displayName,
          phone: phone.trim() || loaded.profile.phone,
        },
      };
      saveUserAccountData(withPhone);
      setAccountData(withPhone);
      setDraftFilters(withPhone.lastFilters);
      setAppliedFilters(withPhone.lastFilters);
      setAuthModalOpen(false);
      void hydrateCloudAccount(createdUser, withPhone);
      showToast({
        message: `Cuenta creada para ${createdUser.email}.`,
      });
    } catch (err) {
      setAuthError(translateAuthError(err));
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setDriveToken(null);
    setAccountData(null);
    setCurrentView('buscar');
    setPreviewAsFreemium(false);
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    openAuthModal('login');
  };

  const handleConnectDrive = async () => {
    const token = await reconnectGoogleDrive();
    setDriveToken(token);
    showToast({ message: 'Google Drive conectado correctamente.' });
  };

  const handleDriveAuthExpired = () => {
    clearAccessToken();
    setDriveToken(null);
  };

  // Cascading location filter options from active catalog
  const provinces = useMemo(
    () => Array.from(new Set(catalogListings.map((p) => p.province))).sort(),
    [catalogListings]
  );

  const cities = useMemo(() => {
    const source =
      draftFilters.provinces.length > 0
        ? catalogListings.filter((p) =>
            matchesLocationSelection(p.province, draftFilters.provinces)
          )
        : catalogListings;
    return Array.from(new Set(source.map((p) => p.city))).sort();
  }, [catalogListings, draftFilters.provinces]);

  const neighborhoods = useMemo(() => {
    const source = catalogListings.filter((p) => {
      if (
        draftFilters.provinces.length > 0 &&
        !matchesLocationSelection(p.province, draftFilters.provinces)
      ) {
        return false;
      }
      if (
        draftFilters.cities.length > 0 &&
        !matchesLocationSelection(p.city, draftFilters.cities)
      ) {
        return false;
      }
      return true;
    });
    return Array.from(new Set(source.map((p) => p.neighborhood))).sort();
  }, [catalogListings, draftFilters.provinces, draftFilters.cities]);

  const availableDates = useMemo(
    () => getAvailablePublicationDates(catalogListings),
    [catalogListings]
  );

  const availablePortals = useMemo(() => {
    const portalCounts = new Map<string, number>();
    for (const item of catalogListings) {
      for (const portal of getListingPortals(item)) {
        portalCounts.set(portal, (portalCounts.get(portal) ?? 0) + 1);
      }
    }
    return Array.from(portalCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
      .map(([portal]) => portal);
  }, [catalogListings]);

  const {
    availableRooms,
    availableBathrooms,
    availableAreaRanges,
    availableFeatures,
  } = useMemo(() => {
    const roomSet = new Set<string>();
    const bathroomSet = new Set<string>();
    const areaSet = new Set<string>();
    const featureCounts = new Map<string, number>();
    for (const item of catalogListings) {
      roomSet.add(getListingRoomsLabel(item.rooms));
      bathroomSet.add(getListingBathroomsLabel(item.bathrooms));
      areaSet.add(getListingAreaRangeLabel(item.areaSqm));
      for (const feat of getListingFeatureLabels(item)) {
        featureCounts.set(feat, (featureCounts.get(feat) ?? 0) + 1);
      }
    }
    return {
      availableRooms: ROOM_FILTER_OPTIONS.filter((opt) => roomSet.has(opt)),
      availableBathrooms: BATHROOM_FILTER_OPTIONS.filter((opt) =>
        bathroomSet.has(opt)
      ),
      availableAreaRanges: AREA_RANGE_FILTER_OPTIONS.filter((opt) =>
        areaSet.has(opt)
      ),
      availableFeatures: FEATURE_FILTER_OPTIONS.filter((opt) =>
        featureCounts.has(opt)
      ).sort(
        (a, b) =>
          (featureCounts.get(b) ?? 0) - (featureCounts.get(a) ?? 0) ||
          a.localeCompare(b, 'es')
      ),
    };
  }, [catalogListings]);

  const lists = accountData || EMPTY_LISTS;

  // Count how many distinct listings share each normalized 9-digit owner phone
  const { ownerAdCounts, repeatedOwnersCount } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of catalogListings) {
      const ph = normalizePhoneDigits(item.phoneFull);
      if (!ph) continue;
      counts.set(ph, (counts.get(ph) || 0) + 1);
    }
    let repeated = 0;
    for (const c of counts.values()) {
      if (c > 1) repeated += 1;
    }
    return { ownerAdCounts: counts, repeatedOwnersCount: repeated };
  }, [catalogListings]);

  // Shared helper so live facet counts and visibleListings stay strictly in sync
  const matchesFilterItem = useCallback(
    (
      item: PropertyListing,
      filters: FilterState,
      options?: {
        selectedOperations?: string[];
        selectedPropertyTypes?: string[];
        hideNoAnswer?: boolean;
        hideRejected?: boolean;
        ignoreOperations?: boolean;
        ignoreType?: boolean;
        ignoreProvinces?: boolean;
        ignoreCities?: boolean;
        ignoreNeighborhoods?: boolean;
        ignoreDates?: boolean;
        ignoreOwnerRepeat?: boolean;
        ignoreOnlyVerified?: boolean;
        ignoreOnlyWhatsApp?: boolean;
        ignoreOnlyOwnerReplies?: boolean;
        ignorePhotoFilter?: boolean;
        ignorePortals?: boolean;
        ignoreRooms?: boolean;
        ignoreBathrooms?: boolean;
        ignoreElevator?: boolean;
        ignoreAreaRanges?: boolean;
        ignoreFeatures?: boolean;
      }
    ): boolean => {
      const hasPhoneLookup = filters.phoneQuery.replace(/\D/g, '').length > 0;
      const hasRefLookup = filters.referenceQuery.trim().length > 0;
      if (hasPhoneLookup || hasRefLookup) {
        if (hasPhoneLookup && !matchesPhoneQuery(item, filters.phoneQuery)) {
          return false;
        }
        if (hasRefLookup && !matchesReferenceQuery(item, filters.referenceQuery)) {
          return false;
        }
        return true;
      }

      if (
        !shouldShowListingByStatus(
          {
            isFavorite: lists.favorites.includes(item.id),
            isContacted: lists.contacted.includes(item.id),
            hasWhatsAppMessage: Boolean(lists.whatsappMessages?.[item.id]),
            isDiscarded: lists.discarded.includes(item.id),
            isUnavailable: lists.unavailable.includes(item.id),
            isRented: lists.rented.includes(item.id),
          },
          filters
        )
      ) {
        return false;
      }

      if (options?.hideNoAnswer && noAnswerIds.includes(item.id)) {
        return false;
      }

      if (options?.hideRejected && rejectedIds.includes(item.id)) {
        return false;
      }

      if (
        filters.hideHiddenAgencies &&
        isListingHiddenAgency(item, hiddenAgencyState)
      ) {
        return false;
      }

      const activeOps = options?.selectedOperations ?? [];
      if (!options?.ignoreOperations && activeOps.length > 0) {
        if (!activeOps.includes(getListingOperationLabel(item))) {
          return false;
        }
      }

      const activeTypes = options?.selectedPropertyTypes ?? [];
      if (!options?.ignoreType) {
        if (activeTypes.length > 0) {
          const itemSubType = getListingSubTypeLabel(item);
          if (!matchesPropertyTypeFilter(itemSubType, activeTypes)) return false;
        } else if (filters.type) {
          if (item.type !== filters.type) return false;
        }
      }

      if (!options?.ignoreOwnerRepeat && filters.ownerRepeatFilter === 'repeated') {
        const ph = normalizePhoneDigits(item.phoneFull);
        if ((ownerAdCounts.get(ph) || 0) < 2) return false;
      }

      if (
        !options?.ignoreProvinces &&
        filters.provinces.length > 0 &&
        !matchesLocationSelection(item.province, filters.provinces)
      ) {
        return false;
      }
      if (
        !options?.ignoreCities &&
        filters.cities.length > 0 &&
        !matchesLocationSelection(item.city, filters.cities)
      ) {
        return false;
      }
      if (
        !options?.ignoreNeighborhoods &&
        filters.neighborhoods.length > 0 &&
        !matchesLocationSelection(item.neighborhood, filters.neighborhoods)
      ) {
        return false;
      }

      if (filters.minPrice) {
        const min = Number(filters.minPrice);
        if (!Number.isNaN(min) && item.price < min) return false;
      }
      if (filters.maxPrice) {
        const max = Number(filters.maxPrice);
        if (!Number.isNaN(max) && item.price > max) return false;
      }

      if (
        !options?.ignoreDates &&
        !matchesPublicationDateRange(
          item.publishedDate,
          filters.publicationDateFrom,
          filters.publicationDateTo
        )
      ) {
        return false;
      }

      const itemVerification = listingVerifications[item.id];
      const itemProofs = localProofsByListing[item.id];
      if (
        !matchesVerificationFilters(
          item,
          itemVerification,
          itemProofs,
          {
            onlyVerified: options?.ignoreOnlyVerified ? false : filters.onlyVerified,
            onlyWhatsAppContactable: options?.ignoreOnlyWhatsApp
              ? false
              : filters.onlyWhatsAppContactable,
            onlyOwnerReplies: options?.ignoreOnlyOwnerReplies
              ? false
              : filters.onlyOwnerReplies,
          }
        )
      ) {
        return false;
      }

      if (!options?.ignorePhotoFilter) {
        if (filters.photoFilter === 'with' && item.noPhoto) return false;
        if (filters.photoFilter === 'without' && !item.noPhoto) return false;
      }

      if (
        !options?.ignorePortals &&
        canViewPremiumFeatures &&
        filters.portals &&
        filters.portals.length > 0
      ) {
        const itemPortals = getListingPortals(item);
        if (!itemPortals.some((portal) => filters.portals!.includes(portal))) {
          return false;
        }
      }

      if (
        !options?.ignoreRooms &&
        filters.rooms &&
        filters.rooms.length > 0 &&
        !filters.rooms.includes(getListingRoomsLabel(item.rooms))
      ) {
        return false;
      }

      if (
        !options?.ignoreBathrooms &&
        filters.bathrooms &&
        filters.bathrooms.length > 0 &&
        !filters.bathrooms.includes(getListingBathroomsLabel(item.bathrooms))
      ) {
        return false;
      }

      if (
        !options?.ignoreElevator &&
        filters.elevator &&
        filters.elevator.length > 0 &&
        !filters.elevator.includes(getListingElevatorLabel(item.hasElevator))
      ) {
        return false;
      }

      if (
        !options?.ignoreAreaRanges &&
        filters.areaRanges &&
        filters.areaRanges.length > 0 &&
        !filters.areaRanges.includes(getListingAreaRangeLabel(item.areaSqm))
      ) {
        return false;
      }

      if (
        !options?.ignoreFeatures &&
        filters.features &&
        filters.features.length > 0
      ) {
        const itemFeatures = getListingFeatureLabels(item);
        if (!filters.features.every((feat) => itemFeatures.includes(feat))) {
          return false;
        }
      }

      return true;
    },
    [
      lists,
      noAnswerIds,
      rejectedIds,
      hiddenAgencyState,
      ownerAdCounts,
      listingVerifications,
      localProofsByListing,
      canViewPremiumFeatures,
    ]
  );

  const appliedHasDirectLookup =
    appliedFilters.phoneQuery.replace(/\D/g, '').length > 0 ||
    appliedFilters.referenceQuery.trim().length > 0;

  // Live faceted counts for the filter drawer/sidebar based on draftFilters
  const facetCounts = useMemo<FilterFacetCounts>(() => {
    const draftHasDirectLookup =
      draftFilters.phoneQuery.replace(/\D/g, '').length > 0 ||
      draftFilters.referenceQuery.trim().length > 0;
    const dedupeByPhone =
      !draftHasDirectLookup && draftFilters.ownerRepeatFilter === 'unique';
    const countItems = (items: PropertyListing[], forceUnique = false): number => {
      if (!forceUnique && !dedupeByPhone) return items.length;
      const seenPhones = new Set<string>();
      let count = 0;
      for (const item of items) {
        const ph = normalizePhoneDigits(item.phoneFull);
        if (!ph) {
          count += 1;
          continue;
        }
        if (!seenPhones.has(ph)) {
          seenPhones.add(ph);
          count += 1;
        }
      }
      return count;
    };

    const countByKey = (
      items: PropertyListing[],
      getKey: (item: PropertyListing) => string | null
    ): Record<string, number> => {
      const buckets = new Map<string, PropertyListing[]>();
      for (const item of items) {
        const key = getKey(item);
        if (!key) continue;
        const arr = buckets.get(key);
        if (arr) {
          arr.push(item);
        } else {
          buckets.set(key, [item]);
        }
      }
      const result: Record<string, number> = {};
      for (const [key, group] of buckets.entries()) {
        result[key] = countItems(group);
      }
      return result;
    };

    const draftSelectionOpts = {
      selectedOperations: draftOperations,
      selectedPropertyTypes: draftPropertyTypes,
      hideNoAnswer: draftHideNoAnswer,
      hideRejected: draftHideRejected,
    };

    const provinceBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreProvinces: true,
        ignoreCities: true,
        ignoreNeighborhoods: true,
      })
    );
    const cityBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreCities: true,
        ignoreNeighborhoods: true,
      })
    );
    const neighborhoodBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreNeighborhoods: true,
      })
    );
    const dateBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreDates: true,
      })
    );
    const ownerBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreOwnerRepeat: true,
      })
    );

    const exactMatches = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, draftSelectionOpts)
    );

    const contactedBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(
          item,
          { ...draftFilters, hideContacted: false },
          draftSelectionOpts
        ) &&
        lists.contacted.includes(item.id) &&
        !lists.whatsappMessages?.[item.id]
    );
    const noAnswerBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(item, draftFilters, {
          ...draftSelectionOpts,
          hideNoAnswer: false,
        }) && noAnswerIds.includes(item.id)
    );
    const discardedBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(
          item,
          { ...draftFilters, hideDiscarded: false },
          draftSelectionOpts
        ) && lists.discarded.includes(item.id)
    );
    const unavailableBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(
          item,
          { ...draftFilters, hideUnavailable: false },
          draftSelectionOpts
        ) && lists.unavailable.includes(item.id)
    );
    const rejectedBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(item, draftFilters, {
          ...draftSelectionOpts,
          hideRejected: false,
        }) && rejectedIds.includes(item.id)
    );
    const hiddenAgenciesBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(
          item,
          { ...draftFilters, hideHiddenAgencies: false },
          draftSelectionOpts
        ) && isListingHiddenAgency(item, hiddenAgencyState)
    );
    const favoritesBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(
          item,
          { ...draftFilters, onlyFavorites: false },
          draftSelectionOpts
        ) && lists.favorites.includes(item.id)
    );

    const ownerRepeatedItems = ownerBase.filter((item) => {
      const ph = normalizePhoneDigits(item.phoneFull);
      return (ownerAdCounts.get(ph) || 0) >= 2;
    });

    const operationsBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreOperations: true,
      })
    );
    const typeBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreType: true,
      })
    );
    const verifiedBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(item, draftFilters, {
          ...draftSelectionOpts,
          ignoreOnlyVerified: true,
        }) && Boolean(listingVerifications[item.id])
    );
    const whatsappContactableBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(item, draftFilters, {
          ...draftSelectionOpts,
          ignoreOnlyWhatsApp: true,
        }) &&
        canContactViaWhatsApp(
          item,
          listingVerifications[item.id],
          localProofsByListing[item.id]
        )
    );
    const ownerRepliesBase = catalogListings.filter(
      (item) =>
        matchesFilterItem(item, draftFilters, {
          ...draftSelectionOpts,
          ignoreOnlyOwnerReplies: true,
        }) &&
        hasOwnerReplied(
          listingVerifications[item.id],
          localProofsByListing[item.id]
        )
    );

    const photoBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignorePhotoFilter: true,
      })
    );
    const photoWithItems = photoBase.filter((item) => !item.noPhoto);
    const photoWithoutItems = photoBase.filter((item) => Boolean(item.noPhoto));

    const portalsBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignorePortals: true,
      })
    );
    const portalCounts: Record<string, number> = {};
    if (canViewPremiumFeatures) {
      const buckets = new Map<string, PropertyListing[]>();
      for (const item of portalsBase) {
        for (const portal of getListingPortals(item)) {
          const arr = buckets.get(portal);
          if (arr) {
            arr.push(item);
          } else {
            buckets.set(portal, [item]);
          }
        }
      }
      for (const [portal, group] of buckets.entries()) {
        portalCounts[portal] = countItems(group);
      }
    }

    const roomsBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreRooms: true,
      })
    );
    const bathroomsBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreBathrooms: true,
      })
    );
    const elevatorBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreElevator: true,
      })
    );
    const areaBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreAreaRanges: true,
      })
    );
    const featuresBase = catalogListings.filter((item) =>
      matchesFilterItem(item, draftFilters, {
        ...draftSelectionOpts,
        ignoreFeatures: true,
      })
    );
    const featureCounts: Record<string, number> = {};
    {
      const buckets = new Map<string, PropertyListing[]>();
      for (const item of featuresBase) {
        for (const feat of getListingFeatureLabels(item)) {
          const arr = buckets.get(feat);
          if (arr) {
            arr.push(item);
          } else {
            buckets.set(feat, [item]);
          }
        }
      }
      for (const [feat, group] of buckets.entries()) {
        featureCounts[feat] = countItems(group);
      }
    }

    return {
      total: countItems(exactMatches),
      operations: countByKey(operationsBase, (item) =>
        getListingOperationLabel(item)
      ),
      propertyTypes: (() => {
        const counts = countByKey(typeBase, (item) =>
          getListingSubTypeLabel(item)
        );
        const viviendasItems = typeBase.filter((item) =>
          isResidentialPropertySubType(getListingSubTypeLabel(item))
        );
        counts['Viviendas'] = countItems(viviendasItems);
        return counts;
      })(),
      provinces: countByKey(provinceBase, (item) => item.province),
      cities: countByKey(cityBase, (item) => item.city),
      neighborhoods: countByKey(neighborhoodBase, (item) => item.neighborhood),
      dates: countByKey(dateBase, (item) =>
        normalizeSpanishDate(item.publishedDate)
      ),
      contacted: countItems(contactedBase),
      noAnswer: countItems(noAnswerBase),
      discarded: countItems(discardedBase),
      unavailable: countItems(unavailableBase),
      rejected: countItems(rejectedBase),
      hiddenAgencies: countItems(hiddenAgenciesBase),
      favorites: countItems(favoritesBase),
      ownerAll: ownerBase.length,
      ownerUnique: countItems(ownerBase, true),
      ownerRepeated: ownerRepeatedItems.length,
      verified: countItems(verifiedBase),
      whatsappContactable: countItems(whatsappContactableBase),
      ownerReplies: countItems(ownerRepliesBase),
      photoAll: countItems(photoBase),
      photoWith: countItems(photoWithItems),
      photoWithout: countItems(photoWithoutItems),
      portals: portalCounts,
      rooms: countByKey(roomsBase, (item) => getListingRoomsLabel(item.rooms)),
      bathrooms: countByKey(bathroomsBase, (item) =>
        getListingBathroomsLabel(item.bathrooms)
      ),
      elevator: countByKey(elevatorBase, (item) =>
        getListingElevatorLabel(item.hasElevator)
      ),
      areaRanges: countByKey(areaBase, (item) =>
        getListingAreaRangeLabel(item.areaSqm)
      ),
      features: featureCounts,
    };
  }, [
    catalogListings,
    draftFilters,
    draftOperations,
    draftPropertyTypes,
    draftHideNoAnswer,
    draftHideRejected,
    lists,
    noAnswerIds,
    rejectedIds,
    hiddenAgencyState,
    matchesFilterItem,
    ownerAdCounts,
    listingVerifications,
    localProofsByListing,
    canViewPremiumFeatures,
  ]);

  const currentReporterHash = useMemo(() => {
    if (user?.uid) return hashAnonymousUserId(user.uid);
    return hashAnonymousUserId(getOrCreateAnonVisitorKey());
  }, [user?.uid]);

  const currentReporterWeight = useMemo(() => {
    const isPaidOrTrusted = Boolean(
      effectiveIsAdmin ||
        accountData?.profile.plan === 'premium' ||
        canAccessVerifier
    );
    return resolveReporterWeightMultiplier({
      isPaidOrTrusted,
      accountCreatedAtIso: null,
    });
  }, [effectiveIsAdmin, accountData?.profile.plan, canAccessVerifier]);

  const unifiedCatalogListings = useMemo(
    () => mergeUnifiedListings(catalogListings, ownerProperties),
    [catalogListings, ownerProperties]
  );

  const privateOnlyCount = useMemo(
    () =>
      unifiedCatalogListings.filter(
        (item) =>
          !isListingHiddenAgency(item, hiddenAgencyState) &&
          !isAgencySuspectAdvertiser(item.advertiserName)
      ).length,
    [unifiedCatalogListings, hiddenAgencyState]
  );

  const handleOpenRoutePlannerForListing = useCallback(
    (listing: PropertyListing) => {
      const coords = resolveListingCoords(listing) ?? { lat: 39.4699, lng: -0.3763 };
      setRouteTarget({
        label: listing.neighborhood
          ? `${listing.neighborhood}, ${listing.city}`
          : listing.city || 'València',
        subtitle: `${listing.type} · ${listing.price.toLocaleString('es-ES')} €`,
        coords,
      });
      setRouteModalOpen(true);
    },
    []
  );

  const handleOpenGeneralRoutePlanner = useCallback(() => {
    setRouteTarget(null);
    setRouteModalOpen(true);
  }, []);

  const handleSubmitNaturalSearch = useCallback(
    (parsed: ParsedNaturalSearch) => {
      const nextOps = parsed.operation ? [parsed.operation] : [];
      const nextTypes = parsed.propertyType ? [parsed.propertyType] : [];
      const nextAreaRanges: string[] = [];
      if (parsed.minAreaSqm) {
        if (parsed.minAreaSqm <= 40) nextAreaRanges.push('Hasta 40 m²', '41 – 60 m²', '61 – 80 m²', '81 – 100 m²', '101 – 150 m²', 'Más de 150 m²');
        else if (parsed.minAreaSqm <= 60) nextAreaRanges.push('41 – 60 m²', '61 – 80 m²', '81 – 100 m²', '101 – 150 m²', 'Más de 150 m²');
        else if (parsed.minAreaSqm <= 80) nextAreaRanges.push('61 – 80 m²', '81 – 100 m²', '101 – 150 m²', 'Más de 150 m²');
        else if (parsed.minAreaSqm <= 100) nextAreaRanges.push('81 – 100 m²', '101 – 150 m²', 'Más de 150 m²');
        else if (parsed.minAreaSqm <= 150) nextAreaRanges.push('101 – 150 m²', 'Más de 150 m²');
        else nextAreaRanges.push('Más de 150 m²');
      }
      const nextRooms: string[] = [];
      if (parsed.minRooms) {
        if (parsed.minRooms === 1) nextRooms.push('1 habitación');
        else if (parsed.minRooms === 2) nextRooms.push('2 habitaciones');
        else if (parsed.minRooms === 3) nextRooms.push('3 habitaciones');
        else if (parsed.minRooms === 4) nextRooms.push('4 habitaciones');
        else nextRooms.push('5 o más');
      }
      const nextFilters: FilterState = {
        ...DEFAULT_FILTERS,
        cities: parsed.city ? [parsed.city] : [],
        neighborhoods: parsed.neighborhood ? [parsed.neighborhood] : [],
        maxPrice: parsed.maxPrice ? String(parsed.maxPrice) : '',
        areaRanges: nextAreaRanges,
        rooms: nextRooms,
        features: parsed.features,
      };
      setDraftOperations(nextOps);
      setAppliedOperations(nextOps);
      setDraftPropertyTypes(nextTypes);
      setAppliedPropertyTypes(nextTypes);
      setDraftFilters(nextFilters);
      setAppliedFilters(nextFilters);
      setOpenMapDrawMode(false);
      setCurrentView('buscar');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleExploreNeighborhoodOnMap = useCallback(
    (city: string, neighborhood: string) => {
      const nextFilters: FilterState = {
        ...DEFAULT_FILTERS,
        cities: city ? [city] : [],
        neighborhoods: neighborhood ? [neighborhood] : [],
      };
      setDraftOperations([]);
      setAppliedOperations([]);
      setDraftPropertyTypes([]);
      setAppliedPropertyTypes([]);
      setDraftFilters(nextFilters);
      setAppliedFilters(nextFilters);
      setOpenMapDrawMode(false);
      setCatalogDisplayMode('map');
      setCurrentView('buscar');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleOpenMapWithDraw = useCallback(() => {
    setOpenMapDrawMode(true);
    setCatalogDisplayMode('map');
    setCurrentView('buscar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenListingFullSheet = useCallback((targetListing: PropertyListing) => {
    setSelectedSheetListingId(targetListing.id);
    setCurrentView('ficha-anuncio');
    if (typeof window !== 'undefined') {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('view', 'ficha-anuncio');
      nextUrl.searchParams.set('id', targetListing.id);
      nextUrl.searchParams.set('ref', `RP-${targetListing.reference}`);
      window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSearchNearbyFromHome = useCallback(() => {
    setOpenMapDrawMode(false);
    setCatalogDisplayMode('map');
    setCurrentView('buscar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSearchByRefOrPhoneFromHome = useCallback((rawValue: string) => {
    const cleaned = rawValue.trim();
    const digitsOnly = cleaned.replace(/\D/g, '');
    const isPhone = digitsOnly.length >= 6 && !/^rp[-_\s]?/i.test(cleaned);
    const nextFilters: FilterState = {
      ...DEFAULT_FILTERS,
      phoneQuery: isPhone ? digitsOnly : '',
      referenceQuery: isPhone ? '' : cleaned,
    };
    setDraftOperations([]);
    setAppliedOperations([]);
    setDraftPropertyTypes([]);
    setAppliedPropertyTypes([]);
    setDraftFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setOpenMapDrawMode(false);
    setCurrentView('buscar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const communitySummaryByListingId = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getListingReportSummary>>();
    for (const entry of communityReports) {
      if (entry.archivedAt || map.has(entry.listingId)) continue;
      map.set(
        entry.listingId,
        getListingReportSummary(
          entry.listingId,
          communityReports,
          currentReporterHash
        )
      );
    }
    return map;
  }, [communityReports, currentReporterHash]);

  const unseenRewardNotices = useMemo(
    () =>
      rewardNotices.filter(
        (n) => !n.seen && n.userHash === currentReporterHash
      ),
    [rewardNotices, currentReporterHash]
  );

  const handleSubmitCommunityReport = useCallback(
    (listing: PropertyListing, reason: CommunityReportReason) => {
      const result = submitCommunityReport({
        reports: communityReports,
        listingId: listing.id,
        userHash: currentReporterHash,
        reason,
        weightMultiplier: currentReporterWeight,
      });
      if (!result.ok) {
        showToast({ message: 'Ya reportaste este motivo hoy.' });
        return;
      }
      setCommunityReports(result.reports);
      saveCommunityReports(result.reports);
      showToast({
        message:
          'Gracias por avisar. Tu reporte ayuda a mantener RastreaPisos actualizado.',
      });
    },
    [communityReports, currentReporterHash, currentReporterWeight]
  );

  const handleReverifyListingFromAlerts = useCallback(
    (listing: PropertyListing) => {
      const nowIso = new Date().toISOString();
      const refCode = formatRastreaReference(listing);
      const reset = resetListingReports({
        reports: communityReports,
        listingId: listing.id,
        listingRef: refCode,
        nowIso,
      });
      setCommunityReports(reset.reports);
      saveCommunityReports(reset.reports);

      const existing = listingVerifications[listing.id];
      const nextRecord: ListingVerificationRecord = {
        id: listing.id,
        listingId: listing.id,
        rastreaReference: refCode,
        portal: existing?.portal || listing.portal || 'Portal',
        portalRef: existing?.portalRef || '',
        checkedUrl: existing?.checkedUrl || listing.listingUrl || '',
        status: 'publicado',
        verifierUid: user?.uid || 'local-verifier',
        verifierName:
          accountData?.profile.displayName || user?.displayName || 'Verificador',
        sessionId: existing?.sessionId || `sess-${Date.now().toString(36)}`,
        sessionStartedAt: existing?.sessionStartedAt || nowIso,
        clickedAdAt: existing?.clickedAdAt || nowIso,
        verifiedAt: nowIso,
        phoneConfirmed: true,
        seenPhoneMasked: existing?.seenPhoneMasked || listing.phoneMasked,
        advertiserNameConfirmed: true,
        seenAdvertiserName: existing?.seenAdvertiserName || listing.advertiserName,
        hasDateTimeVisible: true,
        hasUrlVisible: true,
        hasContactVisible: true,
        proofCount: existing?.proofCount || 0,
        proofIds: existing?.proofIds || [],
        notes: 'Re-verificado tras revisión de alertas comunitarias.',
      };
      void handleSaveVerification(nextRecord, []);
      showToast({
        message: `${refCode} re-verificado. Contadores de reportes reseteados a 0.`,
      });
    },
    [communityReports, listingVerifications, user, accountData, handleSaveVerification]
  );

  const handleConfirmListingDownFromAlerts = useCallback(
    (listing: PropertyListing, reason: 'already_rented' | 'unavailable') => {
      const nowIso = new Date().toISOString();
      const refCode = formatRastreaReference(listing);
      const reset = resetListingReports({
        reports: communityReports,
        listingId: listing.id,
        listingRef: refCode,
        confirmedReason: reason,
        nowIso,
      });
      setCommunityReports(reset.reports);
      saveCommunityReports(reset.reports);

      if (reset.newRewards.length > 0) {
        const nextRewards = [...reset.newRewards, ...rewardNotices];
        setRewardNotices(nextRewards);
        saveRewardNotices(nextRewards);
      }

      const existing = listingVerifications[listing.id];
      const nextRecord: ListingVerificationRecord = {
        id: listing.id,
        listingId: listing.id,
        rastreaReference: refCode,
        portal: existing?.portal || listing.portal || 'Portal',
        portalRef: existing?.portalRef || '',
        checkedUrl: existing?.checkedUrl || listing.listingUrl || '',
        status: 'no_disponible',
        verifierUid: user?.uid || 'local-verifier',
        verifierName:
          accountData?.profile.displayName || user?.displayName || 'Verificador',
        sessionId: existing?.sessionId || `sess-${Date.now().toString(36)}`,
        sessionStartedAt: existing?.sessionStartedAt || nowIso,
        clickedAdAt: existing?.clickedAdAt || nowIso,
        verifiedAt: nowIso,
        phoneConfirmed: true,
        seenPhoneMasked: existing?.seenPhoneMasked || listing.phoneMasked,
        advertiserNameConfirmed: true,
        seenAdvertiserName: existing?.seenAdvertiserName || listing.advertiserName,
        hasDateTimeVisible: true,
        hasUrlVisible: true,
        hasContactVisible: true,
        proofCount: existing?.proofCount || 0,
        proofIds: existing?.proofIds || [],
        notes:
          reason === 'already_rented'
            ? 'Confirmado por verificador como ya alquilado.'
            : 'Confirmado por verificador como no disponible.',
      };
      void handleSaveVerification(nextRecord, []);
      showToast({
        message: `${refCode} confirmado como ${
          reason === 'already_rented' ? 'ya alquilado' : 'no disponible'
        }. Gracias enviadas a los usuarios que avisaron.`,
      });
    },
    [
      communityReports,
      rewardNotices,
      listingVerifications,
      user,
      accountData,
      handleSaveVerification,
    ]
  );

  const handleSaveOwnerProperty = useCallback((record: UnifiedPropertyRecord) => {
    setOwnerProperties((prev) => {
      const idx = prev.findIndex((item) => item.id === record.id);
      const next =
        idx >= 0
          ? prev.map((item) => (item.id === record.id ? record : item))
          : [record, ...prev];
      saveOwnerProperties(next);
      return next;
    });
  }, []);

  const handleChangeOwnerPropertyStatus = useCallback(
    (id: string, status: OwnerPropertyStatus) => {
      setOwnerProperties((prev) => {
        const next = prev.map((item) =>
          item.id === id
            ? { ...item, ownerStatus: status, updatedAt: new Date().toISOString() }
            : item
        );
        saveOwnerProperties(next);
        return next;
      });
    },
    []
  );

  const handleDeleteOwnerProperty = useCallback((id: string) => {
    setOwnerProperties((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveOwnerProperties(next);
      return next;
    });
  }, []);

  const handleSubmitLandingLead = useCallback(
    (input: Omit<import('./types').LeadRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
      const nowIso = new Date().toISOString();
      const newLead: import('./types').LeadRecord = {
        ...input,
        id: `lead-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        status: 'nuevo',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      const existing = loadLeads();
      const next = [newLead, ...existing];
      saveLeads(next);
      void saveLeadToFirestore(newLead).catch(() => {});
      showToast({
        message: 'Solicitud recibida y añadida directamente al CRM de Leads.',
      });
    },
    []
  );

  const nearbyDistanceMap = useMemo(
    () => buildNearbyDistanceMap(unifiedCatalogListings, nearbyFilter),
    [unifiedCatalogListings, nearbyFilter]
  );

  // Filtered & sorted unified listings strictly isolated per signed-in user
  const visibleListings = useMemo(() => {
    const filtered = unifiedCatalogListings.filter((item) => {
      if (!effectiveIsAdmin && !canAccessVerifier) {
        const summary = communitySummaryByListingId.get(item.id);
        if (summary?.statusFlag === 'under_review') return false;
      }
      if (
        !includeProfessionals &&
        (isListingHiddenAgency(item, hiddenAgencyState) ||
          isAgencySuspectAdvertiser(item.advertiserName))
      ) {
        return false;
      }
      if (nearbyFilter && !isListingWithinNearby(item, nearbyFilter)) {
        return false;
      }
      return matchesFilterItem(item, appliedFilters, {
        selectedOperations: appliedOperations,
        selectedPropertyTypes: appliedPropertyTypes,
        hideNoAnswer: appliedHideNoAnswer,
        hideRejected: appliedHideRejected,
      });
    });

    const sorted = [...filtered];
    if (sortBy === 'distance-asc' && nearbyFilter) {
      sorted.sort(
        (a, b) =>
          (nearbyDistanceMap.get(a.id) ?? Infinity) -
          (nearbyDistanceMap.get(b.id) ?? Infinity)
      );
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => {
        const keyA = parseSpanishDateKey(a.publishedDate) ?? -1;
        const keyB = parseSpanishDateKey(b.publishedDate) ?? -1;
        if (keyB !== keyA) return keyB - keyA;
        const addA = a.addedAt ? new Date(a.addedAt).getTime() : 0;
        const addB = b.addedAt ? new Date(b.addedAt).getTime() : 0;
        if (addB !== addA) return addB - addA;
        return a.daysAgo - b.daysAgo;
      });
    }

    if (!appliedHasDirectLookup && appliedFilters.ownerRepeatFilter === 'unique') {
      const seenPhones = new Set<string>();
      return sorted.filter((item) => {
        const ph = normalizePhoneDigits(item.phoneFull);
        if (!ph) return true;
        if (seenPhones.has(ph)) return false;
        seenPhones.add(ph);
        return true;
      });
    }

    return sorted;
  }, [
    unifiedCatalogListings,
    communitySummaryByListingId,
    hiddenAgencyState,
    includeProfessionals,
    effectiveIsAdmin,
    canAccessVerifier,
    nearbyFilter,
    nearbyDistanceMap,
    appliedFilters,
    appliedOperations,
    appliedPropertyTypes,
    appliedHideNoAnswer,
    appliedHideRejected,
    appliedHasDirectLookup,
    matchesFilterItem,
    sortBy,
  ]);

  const roomListingsCount = useMemo(
    () =>
      catalogListings.filter((item) => item.type === 'Habitación').length ||
      catalogListings.length ||
      1,
    [catalogListings]
  );

  const qmdEffectivePlan: 'trial' | 'freemium' | 'premium' | 'admin' = useMemo(() => {
    if (effectiveIsAdmin) return 'admin';
    if (!accountData) return 'trial';
    if (accountData.profile.plan === 'premium' && !previewAsFreemium) return 'premium';
    if ((accountData.unlockedListings?.length ?? 0) === 0) return 'trial';
    return 'freemium';
  }, [effectiveIsAdmin, accountData, previewAsFreemium]);

  const rasSummary = useMemo(
    () =>
      computeRasSummary({
        plan: qmdEffectivePlan,
        roomListingsCount,
        questionsCount: Math.max(
          30,
          getQuestionsForPropertyCategory(allQmdQuestions, 'vivienda').length
        ),
        state: qmdUserState,
      }),
    [qmdEffectivePlan, roomListingsCount, allQmdQuestions, qmdUserState]
  );

  const priceStats = useMemo(
    () => calculateCategoryPriceStats(visibleListings),
    [visibleListings]
  );

  const sketchMap = useMemo(
    () => assignListingSketches(visibleListings),
    [visibleListings]
  );

  // Per-user list mutations (prompt login modal if signed out)
  const handleToggleFavorite = (id: string) => {
    if (!ensureSignedIn()) return;
    updateAccountData((prev) => {
      const exists = prev.favorites.includes(id);
      const favorites = exists
        ? prev.favorites.filter((x) => x !== id)
        : [id, ...prev.favorites];
      showToast({
        message: exists
          ? 'Quitado de tus favoritos.'
          : 'Guardado en tus favoritos.',
        actionLabel: exists ? undefined : 'Ver',
        actionView: exists ? undefined : 'favoritos',
      });
      return { ...prev, favorites };
    });
    recordActivity('listing', `Actualizó favorito en anuncio ${id}`);
  };

  const applyToggleCategory = (id: string, category: UserListingCategory) => {
    updateAccountData((prev) => {
      const currentList = prev[category];
      const alreadyIn = currentList.includes(id);

      const next: UserAccountData = {
        ...prev,
        [category]: alreadyIn
          ? currentList.filter((x) => x !== id)
          : [id, ...currentList],
      };

      if (category === 'contacted' && !alreadyIn) {
        next.contactedAt = {
          ...prev.contactedAt,
          [id]: new Date().toISOString(),
        };
      }

      if (
        !alreadyIn &&
        (category === 'discarded' ||
          category === 'unavailable' ||
          category === 'rented')
      ) {
        if (category !== 'discarded') {
          next.discarded = prev.discarded.filter((x) => x !== id);
        }
        if (category !== 'unavailable') {
          next.unavailable = prev.unavailable.filter((x) => x !== id);
        }
        if (category !== 'rented') {
          next.rented = prev.rented.filter((x) => x !== id);
        }
      }

      const meta = CATEGORY_TO_META[category];
      showToast({
        message: alreadyIn
          ? `Anuncio devuelto desde ${meta.label} a tu listado.`
          : category === 'contacted'
          ? 'Marcado como «Ya he contactado» (fondo negro) y añadido a Contactados.'
          : category === 'discarded'
          ? 'Marcado como «Descartado» (fondo gris muy oscuro) y añadido a Descartados.'
          : category === 'unavailable'
          ? 'Marcado como «No disponible» (fondo morado) y añadido a No disponibles.'
          : `Añadido a ${meta.label} (solo para tu cuenta).`,
        actionLabel: alreadyIn ? undefined : 'Ver lista',
        actionView: alreadyIn ? undefined : meta.view,
      });

      return next;
    });
  };

  const handleToggleCategory = (id: string, category: UserListingCategory) => {
    if (!ensureSignedIn()) return;
    applyToggleCategory(id, category);
  };

  const handleRestoreListing = (id: string, category: UserListingCategory) => {
    updateAccountData((prev) => ({
      ...prev,
      [category]: prev[category].filter((x) => x !== id),
    }));
    showToast({ message: 'Anuncio restaurado a tu listado principal.' });
  };

  const handleToggleNoAnswer = (id: string) => {
    if (!ensureSignedIn()) return;
    const alreadyIn = noAnswerIds.includes(id);
    const next = alreadyIn
      ? noAnswerIds.filter((x) => x !== id)
      : [id, ...noAnswerIds];
    setNoAnswerIds(next);
    if (noAnswerUserKey) saveNoAnswerIds(noAnswerUserKey, next);
    updateAccountData((prev) => ({
      ...prev,
      noAnswer: next,
    }));
    recordActivity(
      'listing',
      alreadyIn
        ? `Quitó anuncio ${id} de «No contesta»`
        : `Marcó anuncio ${id} como «No contesta»`
    );
    showToast({
      message: alreadyIn
        ? 'Anuncio quitado de «No contesta».'
        : appliedHideNoAnswer
        ? 'Movido a «No contesta» y oculto de tu listado (solo para tu cuenta).'
        : 'Anuncio marcado como «No contesta» y añadido a tu lista en Mi cuenta.',
      actionLabel: alreadyIn ? undefined : 'Ver lista',
      actionView: alreadyIn ? undefined : 'no-contesta',
    });
  };

  const handleRestoreNoAnswer = (id: string) => {
    const next = noAnswerIds.filter((x) => x !== id);
    setNoAnswerIds(next);
    if (noAnswerUserKey) saveNoAnswerIds(noAnswerUserKey, next);
    updateAccountData((prev) => ({
      ...prev,
      noAnswer: next,
    }));
    showToast({ message: 'Anuncio quitado de «No contesta».' });
  };

  const handleToggleRejected = (id: string) => {
    if (!ensureSignedIn()) return;
    const alreadyIn = rejectedIds.includes(id);
    const next = alreadyIn
      ? rejectedIds.filter((x) => x !== id)
      : [id, ...rejectedIds];
    setRejectedIds(next);
    if (noAnswerUserKey) saveRejectedIds(noAnswerUserKey, next);
    updateAccountData((prev) => ({
      ...prev,
      rejected: next,
    }));
    recordActivity(
      'listing',
      alreadyIn
        ? `Quitó anuncio ${id} de «Me rechaza»`
        : `Marcó anuncio ${id} como «Me rechaza»`
    );
    showToast({
      message: alreadyIn
        ? 'Anuncio quitado de «Me rechaza».'
        : appliedHideRejected
        ? 'Movido a «Me rechaza» y oculto de tu listado (solo para tu cuenta).'
        : 'Anuncio marcado como «Me rechaza» y añadido a tu lista en Mi cuenta.',
      actionLabel: alreadyIn ? undefined : 'Ver lista',
      actionView: alreadyIn ? undefined : 'me-rechaza',
    });
  };

  const handleRestoreRejected = (id: string) => {
    const next = rejectedIds.filter((x) => x !== id);
    setRejectedIds(next);
    if (noAnswerUserKey) saveRejectedIds(noAnswerUserKey, next);
    updateAccountData((prev) => ({
      ...prev,
      rejected: next,
    }));
    showToast({ message: 'Anuncio quitado de «Me rechaza».' });
  };

  const hiddenAgencyCount = useMemo(
    () =>
      unifiedCatalogListings.filter((item) =>
        isListingHiddenAgency(item, hiddenAgencyState)
      ).length,
    [unifiedCatalogListings, hiddenAgencyState]
  );

  const handleToggleHiddenAgency = (listing: PropertyListing) => {
    const result = toggleListingHiddenAgency(listing, hiddenAgencyState);
    setHiddenAgencyState(result.state);
    saveHiddenAgencyState(result.state);
    recordActivity(
      'listing',
      result.added
        ? `Marcó anuncio ${listing.id} como «Inmobiliaria encubierta» y añadió teléfono a lista negra`
        : `Restauró anuncio ${listing.id} como «Particular»`
    );
    showToast({
      message: result.added
        ? 'Marcado en marrón y añadido a «Son inmobiliaria/s encubiertas» y lista negra.'
        : 'Restaurado como «Particular» y quitado de la lista negra.',
      actionLabel: result.added ? 'Ver sección' : undefined,
      actionView: result.added ? 'inmobiliarias-encubiertas' : undefined,
    });
  };

  const handleAddHiddenAgencyPhone = (
    phone: string,
    reason: string,
    advertiserName: string
  ) => {
    const result = addPhoneToBlacklist(hiddenAgencyState, phone, {
      reason,
      advertiserName,
    });
    if (!result.added) {
      return { ok: false, error: result.error };
    }
    setHiddenAgencyState(result.state);
    saveHiddenAgencyState(result.state);
    showToast({ message: 'Teléfono añadido a la lista negra.' });
    return { ok: true };
  };

  const handleRemoveHiddenAgencyPhone = (phone: string) => {
    const next = removePhoneFromBlacklist(
      hiddenAgencyState,
      phone,
      unifiedCatalogListings
    );
    setHiddenAgencyState(next);
    saveHiddenAgencyState(next);
    showToast({
      message: 'Teléfono eliminado de la lista negra. Sus anuncios vuelven a «Particular».',
    });
  };

  const isListingLocked = (listingId: string) =>
    isFreemiumRestricted && !unlockedListingIds.includes(listingId);

  const handleOpenContact = (listing: PropertyListing) => {
    if (!ensureSignedIn()) return;
    if (isListingLocked(listing.id)) {
      setUpgradeTargetListing(listing);
      setUpgradeReason('contact');
      setUpgradeModalOpen(true);
      return;
    }
    if (
      shouldPromptQueMeDiraBeforeContact({
        enabled: qmdUserState.enabled,
        neverShowPreContact: qmdPromoPrefs.neverShowPreContact,
        hasExistingBet: Boolean(qmdUserState.betsByListingId[listing.id]),
      })
    ) {
      setQmdPreContactRequest({ listing, action: 'contact' });
      return;
    }
    setContactListing(listing);
  };

  const handleOpenWhatsApp = (listing: PropertyListing) => {
    if (!ensureSignedIn()) return;
    if (isListingLocked(listing.id)) {
      setUpgradeTargetListing(listing);
      setUpgradeReason('whatsapp');
      setUpgradeModalOpen(true);
      return;
    }
    if (
      shouldPromptQueMeDiraBeforeContact({
        enabled: qmdUserState.enabled,
        neverShowPreContact: qmdPromoPrefs.neverShowPreContact,
        hasExistingBet: Boolean(qmdUserState.betsByListingId[listing.id]),
      })
    ) {
      setQmdPreContactRequest({ listing, action: 'whatsapp' });
      return;
    }
    setChatChannel('whatsapp');
    setWhatsappListing(listing);
  };

  const handleOpenTelegram = (listing: PropertyListing) => {
    if (!ensureSignedIn()) return;
    if (isListingLocked(listing.id)) {
      setUpgradeTargetListing(listing);
      setUpgradeReason('whatsapp');
      setUpgradeModalOpen(true);
      return;
    }
    if (
      shouldPromptQueMeDiraBeforeContact({
        enabled: qmdUserState.enabled,
        neverShowPreContact: qmdPromoPrefs.neverShowPreContact,
        hasExistingBet: Boolean(qmdUserState.betsByListingId[listing.id]),
      })
    ) {
      setQmdPreContactRequest({ listing, action: 'whatsapp' });
      return;
    }
    setChatChannel('telegram');
    setWhatsappListing(listing);
  };

  const handleOpenPhotos = (listing: PropertyListing) => {
    if (!ensureSignedIn()) return;
    if (isListingLocked(listing.id)) {
      setUpgradeTargetListing(listing);
      setUpgradeReason('photos');
      setUpgradeModalOpen(true);
      return;
    }
    setContactListing(listing);
  };

  const handleOpenDescription = (listing: PropertyListing) => {
    handleOpenListingFullSheet(listing);
  };

  const handleAddListingToCart = (listing: PropertyListing) => {
    const ref = formatRastreaReference(listing);
    const key = buildSingleListingCartKey(listing.id);
    if (cartKeySet.has(key)) {
      setCartDrawerOpen(true);
      return;
    }
    const next = addItemToCart(cart, createListingCartItem(listing, ref));
    setCart(next);
    saveCart(storeUserKey, next);
    if (user && user.provider !== 'local') {
      void saveCartToFirestore(user.uid, next).catch(() => {});
    }
    setUpgradeModalOpen(false);
    showToast({
      message: `Anuncio ${ref} añadido al carrito (${formatEur(STORE_PRODUCTS.single_listing.price)}).`,
    });
  };

  const handleAddProductToCart = (
    productId: Exclude<StoreProductId, 'single_listing' | 'deferred_rent'>,
    overridePrice?: number,
    quantity = 1
  ) => {
    const safeQty = Math.min(20, Math.max(1, Math.floor(quantity || 1)));
    let cartItem = createProductCartItem(productId, overridePrice, safeQty);
    let extraNote = '';
    if (productId === 'pack_certificado_10_habs') {
      const bundle = resolveRoomsForSolvencyBundle(
        catalogListings,
        listingVerifications,
        10
      );
      cartItem = {
        ...cartItem,
        packListingIds: bundle.listingIds,
        subtitle:
          bundle.verifiedTodayCount >= 10
            ? 'Certificado A+ a G + 10 habitaciones verificadas hoy'
            : `Certificado A+ a G + ${bundle.listingIds.length} habitaciones (${bundle.verifiedTodayCount} verif. hoy)`,
      };
      extraNote = ` (${bundle.listingIds.length} habs incluidas)`;
    }
    const next = addItemToCart(cart, cartItem);
    setCart(next);
    saveCart(storeUserKey, next);
    if (user && user.provider !== 'local') {
      void saveCartToFirestore(user.uid, next).catch(() => {});
    }
    showToast({
      message:
        safeQty > 1
          ? `${STORE_PRODUCTS[productId].shortName} × ${safeQty} añadido al carrito.`
          : `${STORE_PRODUCTS[productId].shortName}${extraNote} añadido al carrito.`,
    });
  };

  const handleBuyCreditPack = (packId: 'pack_5' | 'pack_15') => {
    if (!creditsEnabled) return;
    if (!ensureSignedIn()) return;
    const next = addItemToCart(cart, createProductCartItem(packId));
    setCart(next);
    saveCart(storeUserKey, next);
    if (user && user.provider !== 'local') {
      void saveCartToFirestore(user.uid, next).catch(() => {});
    }
    setCartDrawerOpen(true);
  };

  const handleSelectAccessPass = (productId: AccessPassProductId) => {
    if (!ensureSignedIn()) return;
    // Replace any previously selected duration pass so checkout charges the chosen pass cleanly
    const withoutOtherPasses = cart.filter(
      (item) =>
        !ACCESS_PASS_PRODUCT_IDS.includes(item.productId as AccessPassProductId) &&
        item.productId !== 'premium_30d'
    );
    const next = addItemToCart(withoutOtherPasses, createProductCartItem(productId));
    setCart(next);
    saveCart(storeUserKey, next);
    if (user && user.provider !== 'local') {
      void saveCartToFirestore(user.uid, next).catch(() => {});
    }
    setUpgradeModalOpen(false);
    setUpgradeTargetListing(null);
    setCheckoutModalOpen(true);
  };

  const handleSelectVisitConcierge = () => {
    if (!ensureSignedIn()) return;
    const next = addItemToCart(cart, createProductCartItem('visit_concierge'));
    setCart(next);
    saveCart(storeUserKey, next);
    if (user && user.provider !== 'local') {
      void saveCartToFirestore(user.uid, next).catch(() => {});
    }
    setUpgradeModalOpen(false);
    setUpgradeTargetListing(null);
    setCheckoutModalOpen(true);
  };

  const handleSaveVerifiedPack = useCallback((pack: VerifiedPack) => {
    setVerifiedPacks((prev) => {
      const exists = prev.some((p) => p.id === pack.id);
      const next = exists
        ? prev.map((p) => (p.id === pack.id ? pack : p))
        : [pack, ...prev];
      saveVerifiedPacks(next);
      return next;
    });
    void saveVerifiedPackToFirestore(pack).catch(() => {});
    showToast({
      message: `Pack «${pack.name}» guardado (${formatEur(pack.price)}).`,
    });
  }, []);

  const handleDeleteVerifiedPack = useCallback((packId: string) => {
    setVerifiedPacks((prev) => {
      const next = prev.filter((p) => p.id !== packId);
      saveVerifiedPacks(next);
      return next;
    });
    void deleteVerifiedPackFromFirestore(packId).catch(() => {});
    showToast({ message: 'Pack verificado eliminado.' });
  }, []);

  const handleToggleVerifiedPackActive = useCallback((packId: string) => {
    setVerifiedPacks((prev) => {
      let toggled: VerifiedPack | null = null;
      const next = prev.map((p) => {
        if (p.id !== packId) return p;
        toggled = { ...p, active: !p.active, updatedAt: new Date().toISOString() };
        return toggled;
      });
      saveVerifiedPacks(next);
      if (toggled) {
        void saveVerifiedPackToFirestore(toggled).catch(() => {});
      }
      return next;
    });
  }, []);

  const handleSaveVisit = useCallback(
    (visit: ScheduledVisit) => {
      setVisits((prev) => {
        const exists = prev.some((v) => v.id === visit.id);
        const next = exists
          ? prev.map((v) => (v.id === visit.id ? visit : v))
          : [visit, ...prev];
        saveScheduledVisits(storeUserKey, next);
        return next;
      });
      if (user && user.provider !== 'local') {
        void saveScheduledVisitToFirestore(user.uid, visit).catch(() => {});
      }
      showToast({
        message: 'Visita guardada en tu calendario de RastreaPisos.',
        actionLabel: 'Ver calendario',
        actionView: 'visitas',
      });
    },
    [storeUserKey, user]
  );

  const handleDeleteVisit = useCallback(
    (visitId: string) => {
      setVisits((prev) => {
        const next = prev.filter((v) => v.id !== visitId);
        saveScheduledVisits(storeUserKey, next);
        return next;
      });
      if (user && user.provider !== 'local') {
        void deleteScheduledVisitFromFirestore(user.uid, visitId).catch(() => {});
      }
      showToast({ message: 'Visita eliminada del calendario.' });
    },
    [storeUserKey, user]
  );

  const handleUpdateVisitStatus = useCallback(
    (visitId: string, status: VisitStatus) => {
      setVisits((prev) => {
        let updatedVisit: ScheduledVisit | null = null;
        const next = prev.map((v) => {
          if (v.id !== visitId) return v;
          updatedVisit = { ...v, status, updatedAt: new Date().toISOString() };
          return updatedVisit;
        });
        saveScheduledVisits(storeUserKey, next);
        if (updatedVisit && user && user.provider !== 'local') {
          void saveScheduledVisitToFirestore(user.uid, updatedVisit).catch(() => {});
        }
        return next;
      });
    },
    [storeUserKey, user]
  );

  const handleOpenScheduleVisit = useCallback(
    (targetListing: PropertyListing) => {
      if (!ensureSignedIn()) return;
      if (isFreemiumRestricted && !unlockedListingIds.includes(targetListing.id)) {
        setUpgradeTargetListing(targetListing);
        setUpgradeReason('schedule_visit');
        setUpgradeModalOpen(true);
        return;
      }
      setVisitModalState({
        open: true,
        listing: targetListing,
        editingVisit: visitsByListingId[targetListing.id] || null,
      });
    },
    [ensureSignedIn, isFreemiumRestricted, unlockedListingIds, visitsByListingId]
  );

  const handleAddVerifiedPackToCart = (
    pack: VerifiedPack,
    resolvedListingIds: string[]
  ) => {
    const key = buildVerifiedPackCartKey(pack.id);
    if (cartKeySet.has(key)) {
      setCartDrawerOpen(true);
      return;
    }
    const next = addItemToCart(
      cart,
      createVerifiedPackCartItem(pack, resolvedListingIds)
    );
    setCart(next);
    saveCart(storeUserKey, next);
    if (user && user.provider !== 'local') {
      void saveCartToFirestore(user.uid, next).catch(() => {});
    }
    showToast({
      message: `${pack.name} añadido al carrito (${formatEur(pack.price)}).`,
    });
  };

  const handleUpdateCartQty = (key: string, delta: number) => {
    const next = updateCartQuantity(cart, key, delta);
    setCart(next);
    saveCart(storeUserKey, next);
    if (user && user.provider !== 'local') {
      void saveCartToFirestore(user.uid, next).catch(() => {});
    }
  };

  const handleRemoveCartItem = (key: string) => {
    const next = removeCartItem(cart, key);
    setCart(next);
    saveCart(storeUserKey, next);
    if (user && user.provider !== 'local') {
      void saveCartToFirestore(user.uid, next).catch(() => {});
    }
  };

  const handleUseUnlockCredit = (listingId: string) => {
    if (!creditsEnabled) return;
    if (!ensureSignedIn()) return;
    if (unlockedListingIds.includes(listingId)) return;
    if (unlockCredits <= 0) {
      showToast({ message: 'No te quedan créditos. Añade un bono en la Tienda.' });
      return;
    }
    const nextCredits = Math.max(0, unlockCredits - 1);
    const nextUnlocked = Array.from(new Set([...unlockedListingIds, listingId]));
    setUnlockCredits(nextCredits);
    setUnlockedListingIds(nextUnlocked);
    if (noAnswerUserKey) {
      saveUnlockCredits(noAnswerUserKey, nextCredits);
      saveUnlockedListingIds(noAnswerUserKey, nextUnlocked);
    }
    updateAccountData((prev) => ({
      ...prev,
      unlockCredits: nextCredits,
      unlockedListings: nextUnlocked,
    }));
    showToast({
      message: `Anuncio desbloqueado. Te ${nextCredits === 1 ? 'queda 1 crédito' : `quedan ${nextCredits} créditos`}.`,
    });
  };

  const handleClaimFreeWelcome = (targetListing: PropertyListing) => {
    if (!ensureSignedIn()) return;
    if (!canClaimFreeWelcome) return;
    const nextUnlocked = Array.from(new Set([...unlockedListingIds, targetListing.id]));
    setUnlockedListingIds(nextUnlocked);
    setFreeWelcomeClaimed(true);
    markFreeWelcomeClaimed(tourUserId, targetListing.id);
    if (noAnswerUserKey) {
      saveUnlockedListingIds(noAnswerUserKey, nextUnlocked);
    }
    let nextSnapshot: UserAccountData | null = null;
    updateAccountData(
      (prev) => {
        nextSnapshot = {
          ...prev,
          unlockedListings: nextUnlocked,
        };
        return nextSnapshot;
      },
      { skipCloudSync: true }
    );
    if (user && user.provider !== 'local' && accountData) {
      if (listingsSyncTimerRef.current !== null) {
        window.clearTimeout(listingsSyncTimerRef.current);
        listingsSyncTimerRef.current = null;
      }
      pendingListingsSyncRef.current = null;
      const snapshotToSave = nextSnapshot ?? {
        ...accountData,
        unlockedListings: nextUnlocked,
      };
      void syncListingsStateToFirestore(snapshotToSave).catch(() => {});
    }
    showToast({
      message:
        '¡Contacto gratis de bienvenida desbloqueado! Ya puedes ver el teléfono real y el WhatsApp de este propietario.',
    });
  };

  const processedStripeSessionsRef = useRef<Set<string>>(new Set());

  const applyStorePurchase = useCallback(
    (opts: {
      concept: string;
      amount: number;
      listingIds: string[];
      creditsToAdd: number;
      grantsPremium: boolean;
      paymentMethod: PaymentMethod;
      billingDetails?: CartCheckoutPayload['billingDetails'];
      stripeSessionId?: string;
      toastMessage: string;
    }) => {
      const nextUnlocked =
        opts.listingIds.length > 0
          ? Array.from(new Set([...unlockedListingIds, ...opts.listingIds]))
          : unlockedListingIds;
      const nextCredits =
        opts.creditsToAdd > 0
          ? unlockCredits + opts.creditsToAdd
          : unlockCredits;

      if (opts.listingIds.length > 0) {
        setUnlockedListingIds(nextUnlocked);
        if (noAnswerUserKey) saveUnlockedListingIds(noAnswerUserKey, nextUnlocked);
      }
      if (opts.creditsToAdd > 0) {
        setUnlockCredits(nextCredits);
        if (noAnswerUserKey) saveUnlockCredits(noAnswerUserKey, nextCredits);
      }
      if (accountData) {
        const pending = createPendingInvoice(
          accountData.invoices,
          opts.concept,
          opts.amount
        );
        const rawPaid = markInvoicePaid(pending, opts.paymentMethod);
        const deterministicId = opts.stripeSessionId
          ? `stripe-${opts.stripeSessionId.replace(/[^a-zA-Z0-9_-]/g, '')}`.slice(
              0,
              128
            )
          : rawPaid.id;
        const paidInvoice = {
          ...rawPaid,
          id: deterministicId,
        };
        const shouldUpgradePlan =
          opts.grantsPremium && accountData.profile.plan !== 'premium';
        const nextProfile: UserProfile = {
          ...accountData.profile,
          ...(opts.billingDetails
            ? {
                displayName:
                  opts.billingDetails.displayName || accountData.profile.displayName,
                phone: opts.billingDetails.phone || accountData.profile.phone,
                taxId: opts.billingDetails.taxId || accountData.profile.taxId,
                billingAddress:
                  opts.billingDetails.billingAddress ||
                  accountData.profile.billingAddress,
              }
            : {}),
          plan: opts.grantsPremium ? 'premium' : accountData.profile.plan,
        };
        const alreadyInInvoices = accountData.invoices.some(
          (inv) => inv.id === paidInvoice.id
        );
        const nextAccountSnapshot: UserAccountData = {
          ...accountData,
          noAnswer: noAnswerIds,
          rejected: rejectedIds,
          unlockedListings: nextUnlocked,
          unlockCredits: nextCredits,
          invoices: alreadyInInvoices
            ? accountData.invoices
            : [paidInvoice, ...accountData.invoices],
          profile: nextProfile,
        };
        updateAccountData(() => nextAccountSnapshot, { skipCloudSync: true });
        if (user && user.provider !== 'local') {
          void recordStorePurchaseInFirestore(
            user.uid,
            paidInvoice,
            nextProfile,
            nextAccountSnapshot,
            {
              upgradePlan: shouldUpgradePlan,
              idempotent: Boolean(opts.stripeSessionId),
            }
          ).catch(() => {});
        }
      }
      if (opts.grantsPremium) {
        setPreviewAsFreemium(false);
      }
      setCart([]);
      saveCart(storeUserKey, []);
      if (user && user.provider !== 'local') {
        void saveCartToFirestore(user.uid, []).catch(() => {});
      }
      setCheckoutModalOpen(false);
      setCartDrawerOpen(false);
      showToast(
        opts.grantsPremium
          ? {
              message: opts.toastMessage,
              actionLabel: `Ver las ${RENTAL_GUIDES.length} guías`,
              actionGuideId: RENTAL_GUIDES[0].id,
              durationMs: 8000,
            }
          : { message: opts.toastMessage }
      );
    },
    [
      accountData,
      noAnswerIds,
      noAnswerUserKey,
      rejectedIds,
      storeUserKey,
      unlockCredits,
      unlockedListingIds,
      updateAccountData,
      user,
    ]
  );

  const handleCompleteCartCheckout = (payload: CartCheckoutPayload) => {
    const summary = summarizeCartPurchase(cart);
    applyStorePurchase({
      concept: summary.concept,
      amount: summary.total,
      listingIds: summary.listingIds,
      creditsToAdd: summary.creditsToAdd,
      grantsPremium: summary.grantsPremium,
      paymentMethod: payload.paymentMethodLabel,
      billingDetails: payload.billingDetails,
      toastMessage: `¡Pago confirmado (${payload.methodDetail})! Factura generada y compra activada en tu cuenta.`,
    });
  };

  // Verify Stripe Checkout return session when redirected back from Stripe
  useEffect(() => {
    if (typeof window === 'undefined' || !accountData) return;
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get('checkout');
    const sessionId = params.get('session_id');
    if (checkoutStatus === 'cancel') {
      showToast({ message: 'Pago cancelado. Tus artículos siguen en el carrito.' });
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }
    if (checkoutStatus !== 'success' || !sessionId) return;
    window.history.replaceState({}, '', window.location.pathname);

    if (processedStripeSessionsRef.current.has(sessionId)) return;
    const storageKey = 'rastreapisos_processed_stripe_sessions_v1';
    try {
      const savedRaw = window.localStorage.getItem(storageKey);
      const savedList: string[] = savedRaw ? JSON.parse(savedRaw) : [];
      if (Array.isArray(savedList) && savedList.includes(sessionId)) {
        processedStripeSessionsRef.current.add(sessionId);
        return;
      }
    } catch {
      // ignore storage read errors
    }
    processedStripeSessionsRef.current.add(sessionId);

    void fetch(
      `/api/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`,
      { cache: 'no-store' }
    )
      .then((res) => res.json())
      .then(
        (data: {
          ok?: boolean;
          paid?: boolean;
          invoiceId?: string;
          concept?: string;
          listingIds?: string[];
          creditsToAdd?: number;
          grantsPremium?: boolean;
          amountTotalEur?: number;
        }) => {
          if (!data.ok || !data.paid) {
            processedStripeSessionsRef.current.delete(sessionId);
            return;
          }
          try {
            const savedRaw = window.localStorage.getItem(storageKey);
            const savedList: string[] = savedRaw ? JSON.parse(savedRaw) : [];
            const nextList = Array.from(
              new Set([sessionId, ...(Array.isArray(savedList) ? savedList : [])])
            ).slice(0, 100);
            window.localStorage.setItem(storageKey, JSON.stringify(nextList));
          } catch {
            // ignore storage write errors
          }
          if (data.invoiceId) {
            const targetInv = accountData.invoices.find(
              (inv) => inv.id === data.invoiceId
            );
            if (targetInv && targetInv.status !== 'Pagada') {
              const isDeferred = isDeferredRentInvoice(targetInv);
              const paidInvoice = markInvoicePaid(targetInv, 'Tarjeta');
              const nextProfile: UserProfile = isDeferred
                ? accountData.profile
                : {
                    ...accountData.profile,
                    plan: 'premium',
                  };
              updateAccountData(
                (prev) => ({
                  ...prev,
                  invoices: prev.invoices.map((inv) =>
                    inv.id === targetInv.id ? paidInvoice : inv
                  ),
                  profile: nextProfile,
                }),
                { skipCloudSync: true }
              );
              if (user && user.provider !== 'local') {
                void payInvoiceInFirestore(user.uid, paidInvoice, nextProfile, {
                  upgradePlan: !isDeferred && accountData.profile.plan !== 'premium',
                }).catch(() => {});
              }
              recordActivity(
                'invoice',
                `Factura ${paidInvoice.number} abonada con Stripe`,
                {
                  details: `${paidInvoice.concept} · Tarjeta (Stripe)`,
                  amount: paidInvoice.amount,
                }
              );
              if (!isDeferred) {
                setPreviewAsFreemium(false);
                setUpgradeModalOpen(false);
              }
              setPromoInvoiceId(null);
              showToast(
                isDeferred
                  ? {
                      message: `¡Pago verificado con Stripe! Mensualidad en diferido (${formatEur(paidInvoice.amount)}) abonada correctamente.`,
                    }
                  : {
                      message:
                        '¡Pago verificado con Stripe! Tu factura ha sido abonada y tu cuenta ya es Premium.',
                      actionLabel: `Ver las ${RENTAL_GUIDES.length} guías`,
                      actionGuideId: RENTAL_GUIDES[0].id,
                      durationMs: 8000,
                    }
              );
              return;
            }
          }
          applyStorePurchase({
            concept: data.concept || 'Pedido a la carta RastreaPisos (Stripe)',
            amount: data.amountTotalEur || 0,
            listingIds: data.listingIds || [],
            creditsToAdd: data.creditsToAdd || 0,
            grantsPremium: Boolean(data.grantsPremium),
            paymentMethod: 'Tarjeta',
            stripeSessionId: sessionId,
            toastMessage: creditsEnabled
              ? '¡Pago verificado con Stripe! Tus anuncios y/o créditos ya están activos.'
              : '¡Pago verificado con Stripe! Tus anuncios ya están activos.',
          });
        }
      )
      .catch(() => {
        processedStripeSessionsRef.current.delete(sessionId);
      });
  }, [accountData, applyStorePurchase, creditsEnabled, recordActivity, updateAccountData, user]);

  const handleStartPromoUpgrade = () => {
    if (!ensureSignedIn() || !accountData) return;
    setUpgradeModalOpen(false);
    const activePrice = promoOffer.price;
    const activeConcept = promoOffer.concept;
    const existingPendingPromo = accountData.invoices.find(
      (inv) => inv.status === 'Pendiente' && inv.amount === activePrice
    );
    if (existingPendingPromo) {
      setPromoInvoiceId(existingPendingPromo.id);
      setPromoInvoiceMode('pay');
      setPromoAutoPrint(false);
      return;
    }
    const promoInvoice = createPendingInvoice(
      accountData.invoices,
      activeConcept,
      activePrice
    );
    updateAccountData(
      (prev) => ({
        ...prev,
        invoices: [promoInvoice, ...prev.invoices],
      }),
      { skipCloudSync: true }
    );
    if (user && user.provider !== 'local') {
      void createInvoiceInFirestore(user.uid, promoInvoice).catch(() => {});
    }
    setPromoInvoiceId(promoInvoice.id);
    setPromoInvoiceMode('pay');
    setPromoAutoPrint(false);
  };

  const handleWhatsAppSent = (
    listingId: string,
    sentMessage: string,
    channel: ChatChannel = chatChannel
  ) => {
    const nowIso = new Date().toISOString();
    const targetListing = unifiedCatalogListings.find((item) => item.id === listingId);
    appendChatLogEntry(tourUserId, {
      listingId,
      phoneDigits: normalizeChatPhoneDigits(targetListing?.phoneFull),
      channel,
      message: sentMessage,
      sentAt: nowIso,
    });
    setChatLogVersion((prev) => prev + 1);
    updateAccountData((prev) => ({
      ...prev,
      contacted: prev.contacted.includes(listingId)
        ? prev.contacted
        : [listingId, ...prev.contacted],
      contactedAt: {
        ...prev.contactedAt,
        [listingId]: prev.contactedAt[listingId] || nowIso,
      },
      whatsappMessages: {
        ...(prev.whatsappMessages || {}),
        [listingId]: sentMessage,
      },
      whatsappSentAt: {
        ...(prev.whatsappSentAt || {}),
        [listingId]: nowIso,
      },
    }));
    const channelLabel = channel === 'telegram' ? 'Telegram' : 'WhatsApp';
    showToast({
      message: `Mensaje preparado por ${channelLabel}. Anuncio marcado como «Ya he contactado» y guardado en Mis chats.`,
    });
  };

  const handleReportRented = (listing: PropertyListing) => {
    if (!ensureSignedIn()) return;
    setPendingCategoryConfirm({ listing, category: 'rented' });
  };

  const handleSaveContact = (
    listingId: string,
    note: string,
    markContacted: boolean
  ) => {
    updateAccountData((prev) => {
      const nextNotes = { ...prev.notes };
      if (note) {
        nextNotes[listingId] = note;
      } else {
        delete nextNotes[listingId];
      }

      const nextContacted =
        markContacted && !prev.contacted.includes(listingId)
          ? [listingId, ...prev.contacted]
          : prev.contacted;

      const nextContactedAt = markContacted
        ? {
            ...prev.contactedAt,
            [listingId]: prev.contactedAt[listingId] || new Date().toISOString(),
          }
        : prev.contactedAt;

      return {
        ...prev,
        notes: nextNotes,
        contacted: nextContacted,
        contactedAt: nextContactedAt,
      };
    });

    showToast({
      message: markContacted
        ? 'Movido a tu lista de Contactados.'
        : 'Nota privada guardada.',
      actionLabel: markContacted ? 'Ver lista' : undefined,
      actionView: markContacted ? 'contactados' : undefined,
    });
  };

  const handleSaveNote = (listingId: string, note: string): boolean => {
    if (!ensureSignedIn()) return false;
    handleSaveContact(listingId, note, false);
    return true;
  };

  const handleConfirmPendingCategory = () => {
    if (!pendingCategoryConfirm) return;
    applyToggleCategory(
      pendingCategoryConfirm.listing.id,
      pendingCategoryConfirm.category
    );
    setPendingCategoryConfirm(null);
  };

  const handleApplyFilters = () => {
    const syncedType: FilterState['type'] =
      draftPropertyTypes.length === 1 &&
      (draftPropertyTypes[0] === 'Habitación' ||
        draftPropertyTypes[0] === 'Piso' ||
        draftPropertyTypes[0] === 'Estudio' ||
        draftPropertyTypes[0] === 'Ático')
        ? draftPropertyTypes[0]
        : '';
    const nextFilters: FilterState = {
      ...draftFilters,
      type: syncedType,
      hideNoAnswer: draftHideNoAnswer,
      hideRejected: draftHideRejected,
    };

    setDraftFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setAppliedOperations(draftOperations);
    setAppliedPropertyTypes(draftPropertyTypes);
    setAppliedHideNoAnswer(draftHideNoAnswer);
    setAppliedHideRejected(draftHideRejected);
    setTourApplyCount((c) => c + 1);
    if (noAnswerUserKey) {
      saveHideNoAnswer(noAnswerUserKey, draftHideNoAnswer);
      saveHideRejected(noAnswerUserKey, draftHideRejected);
    }
    try {
      localStorage.setItem(
        'rastreapisos_selected_ops_v1',
        JSON.stringify(draftOperations)
      );
      localStorage.setItem(
        'rastreapisos_selected_types_v1',
        JSON.stringify(draftPropertyTypes)
      );
    } catch {
      // ignore storage errors
    }
    if (accountData) {
      updateAccountData((prev) => ({
        ...prev,
        lastFilters: nextFilters,
      }));
      recordActivity('filter', 'Aplicó y guardó filtros de búsqueda', {
        details: [
          nextFilters.provinces.join(', '),
          nextFilters.cities.join(', '),
          nextFilters.minPrice || nextFilters.maxPrice
            ? `${nextFilters.minPrice || '0'}-${nextFilters.maxPrice || '∞'} €`
            : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'Filtros generales',
      });
    }
    setMobileFiltersOpen(false);
    showToast({ message: 'Filtros aplicados.' });
  };

  const handleResetFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setDraftOperations([]);
    setAppliedOperations([]);
    setDraftPropertyTypes([]);
    setAppliedPropertyTypes([]);
    setDraftHideNoAnswer(false);
    setAppliedHideNoAnswer(false);
    setDraftHideRejected(false);
    setAppliedHideRejected(false);
    setNearbyFilter(null);
    setNearbyError(null);
    if (sortBy === 'distance-asc') setSortBy('recent');
    if (noAnswerUserKey) {
      saveHideNoAnswer(noAnswerUserKey, false);
      saveHideRejected(noAnswerUserKey, false);
    }
    try {
      localStorage.removeItem('rastreapisos_selected_ops_v1');
      localStorage.removeItem('rastreapisos_selected_types_v1');
    } catch {
      // ignore storage errors
    }
    if (accountData) {
      updateAccountData((prev) => ({
        ...prev,
        lastFilters: DEFAULT_FILTERS,
      }));
    }
    showToast({ message: 'Filtros restablecidos.' });
  };

  const savedFilters = accountData?.savedFilters ?? [];

  const handleSaveFilterPreset = (name: string): boolean => {
    if (!ensureSignedIn()) return false;
    const preset = createSavedFilterPreset({
      name,
      filters: draftFilters,
      selectedOperations: draftOperations,
      selectedPropertyTypes: draftPropertyTypes,
      hideNoAnswer: draftHideNoAnswer,
      hideRejected: draftHideRejected,
      nearby: nearbyFilter,
    });
    updateAccountData((prev) => ({
      ...prev,
      savedFilters: [preset, ...(prev.savedFilters ?? [])],
    }));
    if (user && user.provider !== 'local') {
      void saveSavedFilterToFirestore(user.uid, preset).catch(() => {});
    }
    showToast({
      message: `Filtro «${preset.name}» guardado en Mis filtros preferidos.`,
      actionLabel: 'Ver',
      actionView: 'filtros-preferidos',
    });
    return true;
  };

  const handleApplySavedFilter = (preset: SavedFilterPreset) => {
    setDraftFilters(preset.filters);
    setAppliedFilters(preset.filters);
    setDraftOperations(preset.selectedOperations);
    setAppliedOperations(preset.selectedOperations);
    setDraftPropertyTypes(preset.selectedPropertyTypes);
    setAppliedPropertyTypes(preset.selectedPropertyTypes);
    setDraftHideNoAnswer(Boolean(preset.hideNoAnswer));
    setAppliedHideNoAnswer(Boolean(preset.hideNoAnswer));
    setDraftHideRejected(Boolean(preset.hideRejected));
    setAppliedHideRejected(Boolean(preset.hideRejected));
    setNearbyFilter(preset.nearby ?? null);
    setNearbyError(null);
    if (preset.nearby) setSortBy('distance-asc');
    if (accountData) {
      updateAccountData((prev) => ({
        ...prev,
        lastFilters: preset.filters,
      }));
    }
    setCurrentView('buscar');
    setMobileFiltersOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast({ message: `Filtro «${preset.name}» aplicado.` });
  };

  const alertsUserKey = user?.uid || 'guest';
  useEffect(() => {
    setUserAlerts(loadUserAlerts(alertsUserKey));
  }, [alertsUserKey]);

  const currentUserCrmEntry = useMemo(
    () => (user?.uid ? crmDirectory.find((r) => r.uid === user.uid) : undefined),
    [crmDirectory, user?.uid]
  );
  const isCurrentUserPremiumForAlerts = Boolean(
    accountData &&
      !isFreemiumRestricted &&
      accountData.profile.plan === 'premium'
  );
  const userAlertsAllowed = currentUserCrmEntry?.alertsAllowed !== false;
  const canUseAlerts = canUserReceiveAlerts({
    isPremium: isCurrentUserPremiumForAlerts,
    globalEnabled: alertSettings.enabled,
    userAllowed: userAlertsAllowed,
  });

  // Auto-open initial filter onboarding once for signed-in non-admin cliente users (Freemium & Premium)
  useEffect(() => {
    if (!user?.uid || !accountData) return;
    if (isAdmin && !isClientPreview) return;
    if (user.provider !== 'local' && onboardingPrefsCheckedUid !== user.uid) return;
    if (
      accountData.profile.role !== 'cliente' &&
      !(isClientPreview && accountData.profile.role === 'central')
    ) {
      return;
    }
    if ((accountData.savedFilters?.length ?? 0) > 0) return;
    if (hasSeenPremiumFiltersOnboarding(user.uid)) return;
    setPremiumOnboardingOpen(true);
  }, [user?.uid, user?.provider, accountData, isAdmin, isClientPreview, onboardingPrefsCheckedUid]);

  const handleCreateAlert = (params: {
    name?: string;
    email?: string;
    filters: FilterState;
    selectedOperations: string[];
    selectedPropertyTypes: string[];
  }) => {
    if (!canUseAlerts) {
      if (!alertSettings.enabled) {
        showToast({ message: 'Las alertas están desactivadas temporalmente por el administrador.' });
      } else if (!isCurrentUserPremiumForAlerts) {
        setUpgradeReason('contact');
        setUpgradeModalOpen(true);
      } else {
        showToast({ message: 'El envío de alertas está desactivado para tu cuenta.' });
      }
      return;
    }
    const targetEmail = (params.email || user?.email || '').trim();
    const matchCount = countMatchingListingsForAlert(catalogListings, {
      filters: params.filters,
      selectedOperations: params.selectedOperations,
      selectedPropertyTypes: params.selectedPropertyTypes,
    });
    const newAlert = createPropertyAlert({
      name: params.name,
      email: targetEmail,
      filters: params.filters,
      selectedOperations: params.selectedOperations,
      selectedPropertyTypes: params.selectedPropertyTypes,
      lastMatchCount: matchCount,
    });
    const next = saveUserAlerts(alertsUserKey, [newAlert, ...userAlerts]);
    setUserAlerts(next);
    if (user && user.provider !== 'local') {
      void saveAlertToFirestore(user.uid, newAlert).catch(() => {});
    }
    showToast({
      message: `Alerta «${newAlert.name}» guardada en Mis alertas.`,
      actionLabel: 'Ver alertas',
      actionView: 'mis-alertas',
    });
  };

  const handleToggleAlertActive = (alertId: string) => {
    let toggledAlert: PropertyAlert | null = null;
    const next = saveUserAlerts(
      alertsUserKey,
      userAlerts.map((a) => {
        if (a.id !== alertId) return a;
        toggledAlert = {
          ...a,
          active: !a.active,
          updatedAt: new Date().toISOString(),
        };
        return toggledAlert;
      })
    );
    setUserAlerts(next);
    if (toggledAlert && user && user.provider !== 'local') {
      void saveAlertToFirestore(user.uid, toggledAlert).catch(() => {});
    }
  };

  const handleDeleteAlert = (alertId: string) => {
    const next = saveUserAlerts(
      alertsUserKey,
      userAlerts.filter((a) => a.id !== alertId)
    );
    setUserAlerts(next);
    if (user && user.provider !== 'local') {
      void deleteAlertFromFirestore(user.uid, alertId).catch(() => {});
    }
    showToast({ message: 'Alerta eliminada.' });
  };

  const handleApplyAlertFilters = (alert: PropertyAlert) => {
    setDraftFilters(alert.filters);
    setAppliedFilters(alert.filters);
    setDraftOperations(alert.selectedOperations);
    setAppliedOperations(alert.selectedOperations);
    setDraftPropertyTypes(alert.selectedPropertyTypes);
    setAppliedPropertyTypes(alert.selectedPropertyTypes);
    setCurrentView('buscar');
    setMobileFiltersOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast({ message: `Filtros de la alerta «${alert.name}» aplicados.` });
  };

  const handlePremiumOnboardingSave = (payload: {
    filters: FilterState;
    selectedOperations: string[];
    selectedPropertyTypes: string[];
    filterName: string;
    createAlert: boolean;
    alertEmail: string;
  }) => {
    const wasPreview = Boolean(previewOnboardingRestoreRef.current?.isPreview);
    previewOnboardingRestoreRef.current = null;
    if (user?.uid && !wasPreview) {
      markPremiumFiltersOnboardingSeen(user.uid);
      if (user.provider !== 'local') {
        void saveUserPreferencesToFirestore(user.uid, {
          premiumOnboardingSeen: true,
        }).catch(() => {});
      }
    }
    const syncedType: FilterState['type'] =
      payload.selectedPropertyTypes.length === 1 &&
      (payload.selectedPropertyTypes[0] === 'Habitación' ||
        payload.selectedPropertyTypes[0] === 'Piso' ||
        payload.selectedPropertyTypes[0] === 'Estudio' ||
        payload.selectedPropertyTypes[0] === 'Ático')
        ? payload.selectedPropertyTypes[0]
        : '';
    const nextFilters: FilterState = {
      ...payload.filters,
      type: syncedType,
      hideNoAnswer: draftHideNoAnswer,
      hideRejected: draftHideRejected,
    };
    const presetName = payload.filterName.trim() || 'Mis filtros iniciales';
    if (accountData) {
      const savedPreset = createSavedFilterPreset({
        name: presetName,
        filters: nextFilters,
        selectedOperations: payload.selectedOperations,
        selectedPropertyTypes: payload.selectedPropertyTypes,
        hideNoAnswer: draftHideNoAnswer,
        hideRejected: draftHideRejected,
        nearby: nearbyFilter,
      });
      updateAccountData((prev) => ({
        ...prev,
        savedFilters: [savedPreset, ...(prev.savedFilters ?? [])],
        lastFilters: nextFilters,
      }));
      if (user && user.provider !== 'local') {
        void saveSavedFilterToFirestore(user.uid, savedPreset).catch(() => {});
      }
    }
    setDraftFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setDraftOperations(payload.selectedOperations);
    setAppliedOperations(payload.selectedOperations);
    setDraftPropertyTypes(payload.selectedPropertyTypes);
    setAppliedPropertyTypes(payload.selectedPropertyTypes);
    setPremiumOnboardingOpen(false);
    if (activeMicrosite) closeAgencyMicrosite();
    setCurrentView('buscar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (payload.createAlert) {
      handleCreateAlert({
        name: presetName,
        email: payload.alertEmail,
        filters: nextFilters,
        selectedOperations: payload.selectedOperations,
        selectedPropertyTypes: payload.selectedPropertyTypes,
      });
    } else {
      const count = countMatchingListingsForAlert(catalogListings, {
        filters: nextFilters,
        selectedOperations: payload.selectedOperations,
        selectedPropertyTypes: payload.selectedPropertyTypes,
      });
      showToast({
        message:
          count === 0
            ? `Filtro «${presetName}» guardado en Mis filtros preferidos. No hay resultados ahora: puedes crear una alerta.`
            : `Filtro «${presetName}» guardado en Mis filtros preferidos (${count} anuncios coinciden).`,
        actionLabel: count === 0 && canUseAlerts ? 'Crear alerta' : 'Ver filtros',
        actionView: count === 0 && canUseAlerts ? 'mis-alertas' : 'filtros-preferidos',
      });
    }
  };

  const handlePremiumOnboardingSkip = (
    snapshot: {
      filters: FilterState;
      operations: string[];
      propertyTypes: string[];
      hideNoAnswer: boolean;
      hideRejected: boolean;
    } | null
  ) => {
    const previewRestore = previewOnboardingRestoreRef.current;
    previewOnboardingRestoreRef.current = null;
    if (previewRestore) {
      setDraftFilters(previewRestore.filters);
      setDraftOperations(previewRestore.operations);
      setDraftPropertyTypes(previewRestore.propertyTypes);
      setDraftHideNoAnswer(previewRestore.hideNoAnswer);
      setDraftHideRejected(previewRestore.hideRejected);
      setNearbyFilter(previewRestore.nearby);
    } else if (snapshot) {
      setDraftFilters(snapshot.filters);
      setDraftOperations(snapshot.operations);
      setDraftPropertyTypes(snapshot.propertyTypes);
      setDraftHideNoAnswer(snapshot.hideNoAnswer);
      setDraftHideRejected(snapshot.hideRejected);
    }
    if (user?.uid && !previewRestore?.isPreview) {
      markPremiumFiltersOnboardingSeen(user.uid);
      if (user.provider !== 'local') {
        void saveUserPreferencesToFirestore(user.uid, {
          premiumOnboardingSeen: true,
        }).catch(() => {});
      }
    }
    setPremiumOnboardingOpen(false);
  };

  const handleRenameSavedFilter = (id: string, nextName: string) => {
    const existing = (accountData?.savedFilters ?? []).find((item) => item.id === id);
    const renamed = existing
      ? { ...existing, name: nextName, updatedAt: new Date().toISOString() }
      : null;
    updateAccountData((prev) => ({
      ...prev,
      savedFilters: (prev.savedFilters ?? []).map((item) =>
        item.id === id
          ? renamed ?? { ...item, name: nextName, updatedAt: new Date().toISOString() }
          : item
      ),
    }));
    if (renamed && user && user.provider !== 'local') {
      void saveSavedFilterToFirestore(user.uid, renamed).catch(() => {});
    }
    showToast({ message: 'Nombre del filtro actualizado.' });
  };

  const handleDeleteSavedFilter = (id: string) => {
    updateAccountData((prev) => ({
      ...prev,
      savedFilters: (prev.savedFilters ?? []).filter((item) => item.id !== id),
    }));
    if (user && user.provider !== 'local') {
      void deleteSavedFilterFromFirestore(user.uid, id).catch(() => {});
    }
    showToast({ message: 'Filtro eliminado de Mis filtros preferidos.' });
  };

  const handleRequestNearby = (radiusKm = DEFAULT_NEARBY_RADIUS_KM) => {
    let isEmbedded = false;
    try {
      isEmbedded = window.self !== window.top;
    } catch {
      isEmbedded = true;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setNearbyStatus('error');
      const msg =
        'Este navegador no permite GPS aquí. Elige abajo tu ciudad o barrio para buscar por radio.';
      setNearbyError(msg);
      showToast({ message: msg });
      return;
    }
    setNearbyStatus('locating');
    setNearbyError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next: SavedFilterNearby = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          radiusKm,
          label: 'tu ubicación',
        };
        setNearbyFilter(next);
        setNearbyStatus('idle');
        setNearbyError(null);
        setSortBy('distance-asc');
        setCurrentView('buscar');
        showToast({
          message: `Mostrando anuncios a menos de ${radiusKm} km de tu posición.`,
        });
      },
      (err) => {
        setNearbyStatus('error');
        const msg =
          err.code === err.PERMISSION_DENIED
            ? isEmbedded
              ? 'En esta vista integrada el navegador bloquea el aviso de permiso GPS. Escribe abajo tu ciudad o barrio para usar el radio en km al instante (o ábrelo en pestaña independiente para usar GPS).'
              : 'Permiso de ubicación denegado. Pulsa el icono junto a la dirección web para permitir Ubicación, o escribe abajo tu ciudad/barrio.'
            : err.code === err.TIMEOUT
            ? 'Se agotó el tiempo al obtener tu ubicación. Inténtalo de nuevo o elige abajo tu ciudad/barrio.'
            : 'No pudimos obtener tu ubicación ahora mismo. Elige abajo tu ciudad o barrio.';
        setNearbyError(msg);
        showToast({ message: msg });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleSelectManualNearby = (
    zoneQuery: string,
    radiusKm = DEFAULT_NEARBY_RADIUS_KM
  ): boolean => {
    const center = resolveManualNearbyCenter(zoneQuery, catalogListings);
    if (!center) return false;
    setNearbyFilter({
      lat: center.lat,
      lng: center.lng,
      radiusKm,
      label: center.label,
    });
    setNearbyStatus('idle');
    setNearbyError(null);
    setSortBy('distance-asc');
    setCurrentView('buscar');
    showToast({
      message: `Mostrando anuncios a menos de ${radiusKm} km de ${center.label}.`,
    });
    return true;
  };

  const handleChangeNearbyRadius = (radiusKm: number) => {
    setNearbyFilter((prev) => (prev ? { ...prev, radiusKm } : null));
    showToast({ message: `Radio actualizado a ${radiusKm} km.` });
  };

  const handleClearNearby = () => {
    setNearbyFilter(null);
    setNearbyStatus('idle');
    setNearbyError(null);
    if (sortBy === 'distance-asc') setSortBy('recent');
    showToast({ message: 'Filtro de cercanía desactivado.' });
  };

  const persistQmdUserState = (next: QueMeDiraUserState) => {
    setQmdUserState(next);
    saveUserQueMeDiraState(user?.uid || 'guest', next);
  };

  const persistQmdPromoPrefs = useCallback(
    (next: QueMeDiraPromoPrefs) => {
      setQmdPromoPrefs(next);
      saveQueMeDiraPromoPrefs(user?.uid || 'guest', next);
    },
    [user?.uid]
  );

  const handleConfirmQmdActivate = () => {
    setQmdIntroModal((prev) => ({ ...prev, open: false }));
    persistQmdUserState({ ...qmdUserState, enabled: true });
    if (qmdPromoPrefs.neverShowPreContact) {
      persistQmdPromoPrefs({ ...qmdPromoPrefs, neverShowPreContact: false });
    }
    showToast({
      message: 'Juego ¿QUÉ ME DIRÁ? activado en todos los anuncios.',
    });
  };

  const handleNeverShowQmdPromo = () => {
    setQmdIntroModal((prev) => ({ ...prev, open: false }));
    persistQmdPromoPrefs({
      ...qmdPromoPrefs,
      neverShowAgain: true,
      lastShownAt: Date.now(),
    });
    showToast({
      message: 'No volveremos a mostrar el aviso de ¿QUÉ ME DIRÁ?. Puedes activarlo en Mi cuenta.',
    });
  };

  const proceedAfterQmdPreContact = (req: {
    listing: PropertyListing;
    action: 'contact' | 'whatsapp';
  }) => {
    setQmdPreContactRequest(null);
    if (req.action === 'whatsapp') {
      setWhatsappListing(req.listing);
    } else {
      setContactListing(req.listing);
    }
  };

  const handleNeverShowQmdPreContact = () => {
    const req = qmdPreContactRequest;
    persistQmdPromoPrefs({
      ...qmdPromoPrefs,
      neverShowPreContact: true,
    });
    showToast({
      message:
        'No volveremos a mostrar las preguntas antes de contactar. Puedes reactivarlo en Mi cuenta → Juego ¿QUÉ ME DIRÁ?.',
    });
    if (req) {
      proceedAfterQmdPreContact(req);
    } else {
      setQmdPreContactRequest(null);
    }
  };

  const handleSetQmdEnabled = (enabled: boolean) => {
    if (enabled && qmdUserState.enabled !== true) {
      setQmdIntroModal({ open: true, mode: 'rules' });
      return;
    }
    persistQmdUserState({ ...qmdUserState, enabled });
    if (enabled && qmdPromoPrefs.neverShowPreContact) {
      persistQmdPromoPrefs({ ...qmdPromoPrefs, neverShowPreContact: false });
    }
    showToast({
      message: enabled
        ? 'Juego ¿QUÉ ME DIRÁ? activado en todos los anuncios.'
        : 'Juego ¿QUÉ ME DIRÁ? desactivado. Puedes reactivarlo cuando quieras.',
    });
  };

  const hasBlockingOverlayForQmdPromo =
    authModalOpen ||
    upgradeModalOpen ||
    cartDrawerOpen ||
    checkoutModalOpen ||
    Boolean(contactListing) ||
    Boolean(whatsappListing) ||
    Boolean(descriptionListing) ||
    Boolean(promoInvoiceId) ||
    Boolean(pendingCategoryConfirm) ||
    Boolean(pendingDeferredCancel) ||
    Boolean(mapModalListing) ||
    Boolean(miniMapListing) ||
    visitModalState.open ||
    Boolean(activeRentalGuideId) ||
    tourOpen ||
    proofModalState.open ||
    qmdIntroModal.open ||
    Boolean(qmdPreContactRequest) ||
    premiumOnboardingOpen;

  useEffect(() => {
    if (currentView !== 'buscar' || roomListingsCount <= 0 || hasBlockingOverlayForQmdPromo) {
      return;
    }
    if (
      !shouldAutoShowQueMeDiraPromo({
        enabled: qmdUserState.enabled,
        prefs: qmdPromoPrefs,
        sessionAlreadyShown: qmdPromoShownThisSessionRef.current,
      })
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      qmdPromoShownThisSessionRef.current = true;
      persistQmdPromoPrefs({
        ...qmdPromoPrefs,
        lastShownAt: Date.now(),
      });
      setQmdIntroModal({ open: true, mode: 'promo' });
    }, 25000);
    return () => window.clearTimeout(timer);
  }, [
    currentView,
    roomListingsCount,
    hasBlockingOverlayForQmdPromo,
    qmdUserState.enabled,
    qmdPromoPrefs,
    persistQmdPromoPrefs,
  ]);

  const handleSaveQmdDefaultTemplate = (
    template: Record<string, QuestionBetSelection>,
    propertyCategory: QueMeDiraPropertyCategory
  ) => {
    persistQmdUserState({
      ...qmdUserState,
      defaultTemplate: { ...qmdUserState.defaultTemplate, ...template },
      defaultTemplatesByCategory: {
        ...(qmdUserState.defaultTemplatesByCategory ?? {}),
        [propertyCategory]: template,
      },
    });
    showToast({
      message: 'Apuesta general guardada para aplicar en próximos anuncios de este tipo.',
    });
  };

  const handleSaveQmdNamedTemplate = (
    name: string,
    template: Record<string, QuestionBetSelection>,
    propertyCategory: QueMeDiraPropertyCategory
  ) => {
    const newTpl = {
      id: `tpl-${Date.now().toString(36)}`,
      name,
      propertyCategory,
      selections: JSON.parse(JSON.stringify(template)) as Record<string, QuestionBetSelection>,
      createdAt: new Date().toISOString(),
    };
    persistQmdUserState({
      ...qmdUserState,
      savedTemplates: [newTpl, ...qmdUserState.savedTemplates],
    });
    showToast({ message: `Plantilla «${name}» guardada en tus apuestas.` });
  };

  const handleDeleteQmdNamedTemplate = (id: string) => {
    persistQmdUserState({
      ...qmdUserState,
      savedTemplates: qmdUserState.savedTemplates.filter((t) => t.id !== id),
    });
    showToast({ message: 'Plantilla eliminada.' });
  };

  const handleUpdateQmdGameOptions = (gameOptions: QueMeDiraGameOptions) => {
    persistQmdUserState({
      ...qmdUserState,
      gameOptions,
    });
    showToast({ message: 'Opciones del juego ¿QUÉ ME DIRÁ? guardadas.' });
  };

  const handlePlaceQmdBet = (payload: PlaceBetPayload) => {
    const applicableQuestions = getQuestionsForPropertyCategory(
      allQmdQuestions,
      payload.propertyCategory,
      payload.propertySubType
    );
    const res = placeListingBet({
      state: qmdUserState,
      availableRas: rasSummary.availableRas,
      ...payload,
      questions: applicableQuestions,
    });
    if (!res.ok) {
      showToast({ message: res.error });
      return;
    }
    persistQmdUserState(res.nextState);
    showToast({
      message: `¡Apuesta bloqueada! Has apostado ${res.bet.totalStaked} RAS en ${res.bet.listingRef}.`,
    });
  };

  const handleResolveQmdBet = (
    listingId: string,
    actualBinaryAnswers: Record<string, ResolutionOutcome>,
    actualAgeRange?: string,
    extras?: ResolveBetExtras
  ) => {
    const res = resolveListingBet({
      state: qmdUserState,
      listingId,
      actualBinaryAnswers,
      actualAgeRange,
      actualNotariaTerm: extras?.actualNotariaTerm,
      actualObjection: extras?.actualObjection,
      actualObjectionNote: extras?.actualObjectionNote,
      commercialOutcome: extras?.commercialOutcome,
      seenNoReply: extras?.seenNoReply,
      surpriseEvents: extras?.surpriseEvents,
      duelWon: extras?.duelWon,
      postPartidaNote: extras?.postPartidaNote,
      questions: allQmdQuestions,
    });
    if (!res.ok) {
      showToast({ message: res.error });
      return;
    }
    persistQmdUserState(res.nextState);
    const net = res.bet.netDelta ?? 0;
    showToast({
      message: `Resultado: ${res.bet.hitsCount}/${res.bet.totalBetsCount} aciertos (${net >= 0 ? '+' : ''}${net} RAS).`,
    });
  };

  const handleAddQmdMasterQuestion = (q: QueMeDiraQuestion) => {
    const next = [...qmdCustomQuestions, q];
    setQmdCustomQuestions(next);
    saveMasterCustomQuestions(next);
    showToast({ message: 'Nueva predicción añadida al listado madre.' });
  };

  const handleDeleteCustomQmdMasterQuestion = (id: string) => {
    const next = qmdCustomQuestions.filter((q) => q.id !== id);
    setQmdCustomQuestions(next);
    saveMasterCustomQuestions(next);
    showToast({ message: 'Pregunta personalizada eliminada del listado madre.' });
  };

  const handleFilterByOwnerPhone = (targetListing: PropertyListing) => {
    const phoneDigits = normalizePhoneDigits(targetListing.phoneFull);
    if (!phoneDigits) return;
    const count = ownerAdCounts.get(phoneDigits) || 1;
    const nextFilters: FilterState = {
      ...appliedFilters,
      phoneQuery: phoneDigits,
      referenceQuery: '',
    };
    setDraftFilters((prev) => ({
      ...prev,
      phoneQuery: phoneDigits,
      referenceQuery: '',
    }));
    setAppliedFilters(nextFilters);
    if (accountData) {
      updateAccountData((prev) => ({
        ...prev,
        lastFilters: nextFilters,
      }));
    }
    setMapModalListingId(null);
    setMobileFiltersOpen(false);
    setCurrentView('buscar');
    showToast({
      message: `Mostrando ${count} ${count === 1 ? 'anuncio' : 'anuncios'} con este teléfono.`,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLupaExecuteAction = (action: LupaAction) => {
    switch (action.type) {
      case 'apply_filters': {
        setDraftFilters((prev) => {
          const base: FilterState = action.replaceLocations
            ? { ...prev, provinces: [], cities: [], neighborhoods: [] }
            : prev;
          return { ...base, ...action.patch };
        });
        setAppliedFilters((prev) => {
          const base: FilterState = action.replaceLocations
            ? { ...prev, provinces: [], cities: [], neighborhoods: [] }
            : prev;
          const next = { ...base, ...action.patch };
          if (accountData) {
            updateAccountData((curr) => ({ ...curr, lastFilters: next }));
          }
          return next;
        });
        if (action.operations) {
          setDraftOperations(action.operations);
          setAppliedOperations(action.operations);
          try {
            localStorage.setItem(
              'rastreapisos_selected_ops_v1',
              JSON.stringify(action.operations)
            );
          } catch {
            // ignore storage errors
          }
        }
        if (action.propertyTypes) {
          const nextTypes = action.replacePropertyTypes
            ? action.propertyTypes
            : Array.from(new Set([...appliedPropertyTypes, ...action.propertyTypes]));
          setDraftPropertyTypes(nextTypes);
          setAppliedPropertyTypes(nextTypes);
          try {
            localStorage.setItem(
              'rastreapisos_selected_types_v1',
              JSON.stringify(nextTypes)
            );
          } catch {
            // ignore storage errors
          }
        }
        setCurrentView('buscar');
        setMobileFiltersOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast({ message: `Lupita aplicó: ${action.label}` });
        break;
      }
      case 'search_nearby': {
        handleRequestNearby(action.radiusKm ?? DEFAULT_NEARBY_RADIUS_KM);
        setMobileFiltersOpen(false);
        break;
      }
      case 'reset_filters': {
        handleResetFilters();
        setCurrentView('buscar');
        setMobileFiltersOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      }
      case 'set_sort': {
        setSortBy(action.sortBy);
        setCurrentView('buscar');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast({ message: `Orden aplicado: ${action.label}` });
        break;
      }
      case 'open_guide': {
        openRentalGuide(action.guideId, null);
        break;
      }
      case 'navigate': {
        setCurrentView(action.view);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      }
      case 'open_cart': {
        setCartDrawerOpen(true);
        break;
      }
      case 'open_tour': {
        openTourFor('filtros', Boolean(action.fullMode));
        break;
      }
      case 'open_filters_drawer': {
        setCurrentView('buscar');
        setDesktopFiltersVisible(true);
        setMobileFiltersOpen(true);
        break;
      }
    }
  };

  const handleUpdateProfile = (
    profile: UserProfile,
    opts?: { previewMode?: 'admin' | 'client' }
  ) => {
    if (isAdmin) {
      if (opts?.previewMode === 'admin') {
        setPreviewAsClient(false);
        setPreviewAsFreemium(false);
      } else if (opts?.previewMode === 'client') {
        setPreviewAsClient(true);
        setPreviewAsFreemium(false);
      }
    }
    updateAccountData((prev) => ({
      ...prev,
      profile: isAdmin
        ? profile
        : {
            ...profile,
            role: prev.profile.role,
            plan: prev.profile.plan,
          },
    }));
  };

  const handleAddSupportMessage = (
    subject: string,
    message: string,
    routing?: { toEmail: string; toLabel: string; ccEmail?: string }
  ) => {
    const newMsg = {
      id: `msg-${Date.now()}`,
      subject,
      message,
      createdAt: new Date().toISOString(),
      ...(routing?.toEmail ? { toEmail: routing.toEmail } : {}),
      ...(routing?.toLabel ? { toLabel: routing.toLabel } : {}),
      ...(routing?.ccEmail ? { ccEmail: routing.ccEmail } : {}),
    };
    updateAccountData(
      (prev) => ({
        ...prev,
        supportMessages: [newMsg, ...prev.supportMessages],
      }),
      { skipCloudSync: true }
    );
    if (user && user.provider !== 'local') {
      void createSupportMessageInFirestore(user.uid, newMsg).catch(() => {});
    }
  };

  const handleRestoreBackup = (data: UserAccountData, fileName: string) => {
    if (!user) return;
    const merged: UserAccountData = {
      ...loadUserAccountData(user),
      ...data,
      ownerId: user.uid,
      ownerEmail: user.email,
      version: APP_VERSION,
      updatedAt: new Date().toISOString(),
    };
    const nextNoAnswer = Array.isArray(merged.noAnswer) ? merged.noAnswer : [];
    const nextRejected = Array.isArray(merged.rejected) ? merged.rejected : [];
    const nextUnlocked = Array.isArray(merged.unlockedListings)
      ? merged.unlockedListings
      : [];
    const nextCredits =
      typeof merged.unlockCredits === 'number' ? merged.unlockCredits : 0;
    const nextHideNoAnswer = Boolean(merged.lastFilters.hideNoAnswer);
    const nextHideRejected = Boolean(merged.lastFilters.hideRejected);

    saveUserAccountData(merged);
    setAccountData(merged);
    setDraftFilters(merged.lastFilters);
    setAppliedFilters(merged.lastFilters);
    setNoAnswerIds(nextNoAnswer);
    setRejectedIds(nextRejected);
    setUnlockedListingIds(nextUnlocked);
    setUnlockCredits(nextCredits);
    setDraftHideNoAnswer(nextHideNoAnswer);
    setAppliedHideNoAnswer(nextHideNoAnswer);
    setDraftHideRejected(nextHideRejected);
    setAppliedHideRejected(nextHideRejected);
    if (noAnswerUserKey) {
      saveNoAnswerIds(noAnswerUserKey, nextNoAnswer);
      saveRejectedIds(noAnswerUserKey, nextRejected);
      saveUnlockedListingIds(noAnswerUserKey, nextUnlocked);
      saveUnlockCredits(noAnswerUserKey, nextCredits);
      saveHideNoAnswer(noAnswerUserKey, nextHideNoAnswer);
      saveHideRejected(noAnswerUserKey, nextHideRejected);
    }
    if (user.provider !== 'local') {
      void syncRestoredBackupToFirestore(merged).catch(() => {});
    }
    showToast({
      message: `Copia "${fileName}" restaurada en tu cuenta.`,
    });
  };

  const handlePayInvoice = (
    invoiceId: string,
    method: PaymentMethod,
    billingDetails: BillingCheckoutDetails
  ) => {
    if (!accountData) return;
    const target = accountData.invoices.find((inv) => inv.id === invoiceId);
    if (!target || target.status === 'Pagada') return;
    const isDeferred = isDeferredRentInvoice(target);
    const paidInvoice = markInvoicePaid(target, method);
    const nextProfile: UserProfile = {
      ...accountData.profile,
      displayName: billingDetails.displayName || accountData.profile.displayName,
      phone: billingDetails.phone || accountData.profile.phone,
      taxId: billingDetails.taxId || accountData.profile.taxId,
      billingAddress:
        billingDetails.billingAddress || accountData.profile.billingAddress,
      plan: isDeferred ? accountData.profile.plan : 'premium',
    };
    updateAccountData(
      (prev) => ({
        ...prev,
        invoices: prev.invoices.map((inv) =>
          inv.id === invoiceId ? paidInvoice : inv
        ),
        profile: nextProfile,
      }),
      { skipCloudSync: true }
    );
    if (user && user.provider !== 'local') {
      void payInvoiceInFirestore(user.uid, paidInvoice, nextProfile, {
        upgradePlan: !isDeferred && accountData.profile.plan !== 'premium',
      }).catch(() => {});
    }
    recordActivity('invoice', `Factura ${paidInvoice.number} abonada`, {
      details: `${paidInvoice.concept} · ${paidInvoice.paymentMethod}`,
      amount: paidInvoice.amount,
    });
    if (!isDeferred) {
      setPreviewAsFreemium(false);
      setUpgradeModalOpen(false);
    }
    showToast(
      isDeferred
        ? {
            message: `Mensualidad en diferido abonada (${formatEur(paidInvoice.amount)}) y factura actualizada con tus datos fiscales.`,
          }
        : {
            message:
              'Factura abonada (simulación) y generada con tus datos fiscales. Tu cuenta ya es Premium.',
            actionLabel: `Ver las ${RENTAL_GUIDES.length} guías`,
            actionGuideId: RENTAL_GUIDES[0].id,
            durationMs: 8000,
          }
    );
  };

  const handleDeferredPayment = (listing: PropertyListing) => {
    if (!ensureSignedIn() || !accountData) return;
    const rentAmount = extractDeferredRentAmount(listing);
    if (rentAmount === null) {
      showToast({
        message: 'Este anuncio no tiene un precio mensual válido para abonar en diferido.',
      });
      return;
    }
    const rastreaRef = formatRastreaReference(listing);
    const existing = findDeferredInvoiceForListing(accountData.invoices, rastreaRef);
    if (existing) {
      if (existing.status === 'Pagada') {
        showToast({
          message: `La mensualidad en diferido de ${rastreaRef} (${formatEur(existing.amount)}) ya está abonada.`,
          actionLabel: 'Ver factura',
          actionView: 'facturas',
        });
        return;
      }
      setPromoInvoiceId(existing.id);
      setPromoInvoiceMode('pay');
      setPromoAutoPrint(false);
      return;
    }

    const newInvoice = createDeferredRentInvoice(
      accountData.invoices,
      listing,
      rastreaRef
    );
    updateAccountData(
      (prev) => ({
        ...prev,
        invoices: [newInvoice, ...prev.invoices],
      }),
      { skipCloudSync: true }
    );
    if (user && user.provider !== 'local') {
      void createInvoiceInFirestore(user.uid, newInvoice).catch(() => {});
    }
    recordActivity(
      'invoice',
      `Pago en diferido registrado (${rastreaRef})`,
      {
        details: `${newInvoice.concept} · Pendiente hasta reservar con el propietario`,
        amount: newInvoice.amount,
      }
    );
    showToast({
      message: `Pago en diferido guardado para ${rastreaRef}: ${formatEur(rentAmount)} (1 mensualidad). Solo pagarás cuando reserves con el propietario.`,
      actionLabel: 'Ver facturas',
      actionView: 'facturas',
    });
  };

  const handleRequestCancelDeferredInvoice = (invoiceId: string) => {
    if (!ensureSignedIn() || !accountData) return;
    const target = accountData.invoices.find((inv) => inv.id === invoiceId);
    if (!target || !canCancelDeferredInvoice(target)) {
      showToast({
        message: 'Solo se pueden cancelar pagos en diferido que sigan pendientes de reserva.',
      });
      return;
    }
    setPendingDeferredCancel({
      invoice: target,
      label: target.number,
    });
  };

  const handleRequestCancelDeferredForListing = (listing: PropertyListing) => {
    if (!ensureSignedIn() || !accountData) return;
    const rastreaRef = formatRastreaReference(listing);
    const existing = findDeferredInvoiceForListing(accountData.invoices, rastreaRef);
    if (!existing || !canCancelDeferredInvoice(existing)) {
      showToast({
        message: `No hay ningún pago en diferido pendiente para ${rastreaRef}.`,
      });
      return;
    }
    setPendingDeferredCancel({
      invoice: existing,
      label: rastreaRef,
    });
  };

  const handleConfirmCancelDeferred = () => {
    if (!pendingDeferredCancel || !accountData) {
      setPendingDeferredCancel(null);
      return;
    }
    const { invoice, label } = pendingDeferredCancel;
    const result = removePendingDeferredInvoice(accountData.invoices, invoice.id);
    setPendingDeferredCancel(null);
    if (!result.removed) return;

    updateAccountData(
      (prev) => ({
        ...prev,
        invoices: removePendingDeferredInvoice(prev.invoices, invoice.id).next,
      }),
      { skipCloudSync: true }
    );
    if (promoInvoiceId === invoice.id) {
      setPromoInvoiceId(null);
    }
    if (user && user.provider !== 'local') {
      void deleteInvoiceFromFirestore(user.uid, invoice.id).catch(() => {});
    }
    recordActivity(
      'invoice',
      `Pago en diferido cancelado (${label})`,
      {
        details: `${result.removed.concept} · Eliminado antes del pago`,
        amount: result.removed.amount,
      }
    );
    showToast({
      message: `Pago en diferido cancelado (${label}). No se ha realizado ningún cargo.`,
    });
  };

  const displayInvoices = useMemo(() => {
    if (!accountData) return [];
    const effectivePlanForBilling =
      previewAsFreemium ? 'freemium' : accountData.profile.plan;
    const isAdminForBilling = effectiveIsAdmin && !previewAsFreemium;
    return normalizeInvoicesForPlan(
      accountData.invoices,
      effectivePlanForBilling,
      isAdminForBilling
    );
  }, [accountData, effectiveIsAdmin, previewAsFreemium]);

  const pendingInvoicesCount = displayInvoices.filter(
    (inv) => inv.status === 'Pendiente'
  ).length;
  const totalInvoicesCount = displayInvoices.length;

  const activePromoInvoice =
    promoInvoiceId && accountData
      ? accountData.invoices.find((inv) => inv.id === promoInvoiceId) || null
      : null;

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f9]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#dce3ec] border-t-[#ff4d36]" />
          <p className="text-sm font-medium text-[#5c6f84]">
            Cargando RastreaPisos...
          </p>
        </div>
      </div>
    );
  }

  const canManageMicrosite = Boolean(
    effectiveIsAdmin || accountData?.profile.role === 'inmobiliaria'
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#eceff4] text-[#0f2342]">
      <Header
        isAuthenticated={Boolean(user && accountData)}
        isAdmin={effectiveIsAdmin}
        canAccessCrm={canAccessCrm}
        canAccessVerifier={canAccessVerifier}
        canToggleClientPreview={isAdmin}
        isClientPreview={isClientPreview}
        onToggleClientPreview={() => {
          const next = !isClientPreview;
          setPreviewAsClient(next);
          if (!next) {
            setPreviewAsFreemium(false);
            if (accountData && accountData.profile.role === 'cliente') {
              updateAccountData((curr) => ({
                ...curr,
                profile: {
                  ...curr.profile,
                  role: 'central',
                  plan: 'premium',
                },
              }));
            }
          }
        }}
        canToggleFreemiumPreview={canToggleFreemiumPreview}
        isFreemiumPreview={previewAsFreemium}
        onToggleFreemiumPreview={() => {
          setPreviewAsFreemium((prev) => {
            const next = !prev;
            if (next && isAdmin) {
              setPreviewAsClient(true);
            }
            showToast({
              message: next
                ? 'Modo prueba Freemium activado: ya puedes comprobar los mensajes de CONTACTAR, CHATEAR y VER FOTOS.'
                : 'Has vuelto a tu plan Premium.',
            });
            return next;
          });
        }}
        currentView={currentView}
        favoritesCount={lists.favorites.length}
        counts={{
          contacted: lists.contacted.length,
          noAnswer: noAnswerIds.length,
          discarded: lists.discarded.length,
          unavailable: lists.unavailable.length,
          rejected: rejectedIds.length,
          rented: lists.rented.length,
          hiddenAgencies: hiddenAgencyCount,
          pendingInvoices: pendingInvoicesCount,
          totalInvoices: totalInvoicesCount,
          savedFilters: savedFilters.length,
          alerts: userAlerts.filter((a) => a.active).length,
          chats: buildChatHistoryEntries({
            listings: unifiedCatalogListings,
            whatsappMessages: accountData?.whatsappMessages,
            whatsappSentAt: accountData?.whatsappSentAt,
            chatLog: loadChatLog(tourUserId),
          }).length + (chatLogVersion < 0 ? 0 : 0),
          tramites: userProcedures.filter((p) => p.status !== 'completado').length,
          contratos: loadContractsWorkspace(tourUserId).expedientes.length,
          tickets: mergeSupportTickets(
            localTickets,
            accountData?.supportMessages ?? []
          ).filter((t) => t.status !== 'resuelto').length,
        }}
        onNavigate={(view) => {
          if (activeMicrosite) {
            closeAgencyMicrosite();
          }
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAuth={openAuthModal}
        onLogout={() => void handleLogout()}
        cartCount={cartCount}
        visitsCount={upcomingVisitsCount}
        unlockCredits={unlockCredits}
        creditsEnabled={creditsEnabled}
        legalAiEnabled={legalAiEnabled}
        rasAvailable={rasSummary.availableRas}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenRentalGuides={() => {
          if (activeMicrosite) {
            closeAgencyMicrosite();
          }
          setCurrentView('guias');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        hasPremiumGuides={Boolean(
          accountData &&
            (effectiveIsAdmin ||
              (accountData.profile.plan === 'premium' && !previewAsFreemium))
        )}
        onOpenTour={() => {
          openTourFor(
            resolveContextualTourId(currentView, {
              cartDrawerOpen,
              checkoutModalOpen,
            }),
            false
          );
        }}
        onOpenFullTour={() => openTourFor('filtros', true)}
        userEmail={user?.email ?? null}
        lastNewItemsAt={
          effectiveIsAdmin
            ? syncConfig.lastNewItemsAt || syncConfig.lastSyncedAt
            : null
        }
        premiumDaysRemaining={
          accountData &&
          !isFreemiumRestricted &&
          accountData.profile.plan === 'premium' &&
          (accountData.profile.role === 'cliente' ||
            (isClientPreview && accountData.profile.role === 'central'))
            ? getPremiumDaysRemaining(
                accountData.profile.plan,
                accountData.invoices
              )
            : null
        }
        premiumRemainingMs={
          accountData &&
          !isFreemiumRestricted &&
          accountData.profile.plan === 'premium' &&
          (accountData.profile.role === 'cliente' ||
            (isClientPreview && accountData.profile.role === 'central'))
            ? getPremiumRemainingMs(
                accountData.profile.plan,
                accountData.invoices
              )
            : null
        }
        userInfo={
          accountData
            ? {
                displayName: accountData.profile.displayName,
                email: accountData.profile.email,
                roleLabel:
                  isClientPreview && accountData.profile.role === 'central'
                    ? USER_ROLE_LABELS.cliente
                    : USER_ROLE_LABELS[accountData.profile.role],
                planLabel:
                  accountData.profile.role === 'central' && !isClientPreview
                    ? ''
                    : accountData.profile.role === 'distribuidor' ||
                      accountData.profile.role === 'verificador' ||
                      accountData.profile.role === 'captador' ||
                      accountData.profile.role === 'afiliado' ||
                      accountData.profile.role === 'propietario' ||
                      accountData.profile.role === 'inmobiliaria'
                    ? ''
                    : isFreemiumRestricted
                    ? USER_PLAN_LABELS.freemium
                    : USER_PLAN_LABELS[accountData.profile.plan],
                badgeLabel:
                  accountData.profile.role === 'central' && !isClientPreview
                    ? 'Central (Admin)'
                    : undefined,
                isPremium: !isFreemiumRestricted && accountData.profile.plan === 'premium',
              }
            : null
        }
        adminRoleSwitch={
          isAdmin && accountData
            ? {
                value: previewAsFreemium
                  ? 'cliente:freemium'
                  : previewAsClient && accountData.profile.role === 'central'
                  ? 'cliente:premium'
                  : `${accountData.profile.role}:${accountData.profile.plan}`,
                onChange: (nextRole, nextPlan) => {
                  const isNextCentral = nextRole === 'central';
                  const isNextFreemium =
                    nextRole === 'cliente' && nextPlan === 'freemium';
                  setPreviewAsClient(!isNextCentral);
                  setPreviewAsFreemium(isNextFreemium);
                  updateAccountData((curr) => ({
                    ...curr,
                    profile: {
                      ...curr.profile,
                      role: nextRole,
                      plan: nextPlan,
                    },
                  }));
                  if (nextRole === 'verificador') {
                    setCurrentView('buscar');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else if (nextRole === 'propietario') {
                    setCurrentView('mis-propiedades');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else if (
                    currentView === 'mis-propiedades' ||
                    (currentView === 'verificador' && nextRole !== 'central') ||
                    (currentView === 'prueba-gratis' && nextRole !== 'central')
                  ) {
                    setCurrentView('buscar');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                  showToast({
                    message:
                      nextRole === 'central'
                        ? 'Vista cambiada a Central (Admin).'
                        : nextRole === 'distribuidor' ||
                          nextRole === 'verificador' ||
                          nextRole === 'captador' ||
                          nextRole === 'afiliado' ||
                          nextRole === 'propietario' ||
                          nextRole === 'inmobiliaria'
                        ? `Vista cambiada a ${USER_ROLE_LABELS[nextRole]}.`
                        : `Vista cambiada a ${USER_ROLE_LABELS[nextRole]} · ${USER_PLAN_LABELS[nextPlan]}.`,
                  });
                },
              }
            : null
        }
        onPreviewFiltersOnboarding={() => {
          previewOnboardingRestoreRef.current = {
            filters: JSON.parse(JSON.stringify(draftFilters)) as FilterState,
            operations: [...draftOperations],
            propertyTypes: [...draftPropertyTypes],
            hideNoAnswer: draftHideNoAnswer,
            hideRejected: draftHideRejected,
            nearby: nearbyFilter ? { ...nearbyFilter } : null,
            isPreview: true,
          };
          setDraftFilters(DEFAULT_FILTERS);
          setDraftOperations([]);
          setDraftPropertyTypes([]);
          setDraftHideNoAnswer(false);
          setDraftHideRejected(false);
          setNearbyFilter(null);
          setNearbyError(null);
          setPremiumOnboardingOpen(true);
        }}
      />

      {activeMicrosite ? (
        <AgencyMicrositeView
          agency={activeMicrosite}
          hasHostHeader
          initialPageSlug={activeMicrositeRoute?.pageSlug || null}
          canManageMicrosite={canManageMicrosite}
          onUpdateAgency={handleUpdateAgencyMicrosite}
          onNavigatePage={(pageSlug) => openAgencyMicrosite(activeMicrosite.slug, pageSlug)}
          onBackToRastreaPisos={closeAgencyMicrosite}
          onOpenPanel={() => {
            closeAgencyMicrosite();
            setCurrentView('microsite-panel');
          }}
        />
      ) : (
        <>
      {isFreemiumRestricted && (
        <PromoCountdownBar
          offer={promoOffer}
          onUpgradeClick={() => {
            setUpgradeReason('contact');
            setUpgradeModalOpen(true);
          }}
        />
      )}

      <main className="mx-auto w-full min-w-0 max-w-6xl px-3 py-3 sm:px-5 lg:py-4">
        {unseenRewardNotices.length > 0 && (
          <div
            role="status"
            className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900"
          >
            <span>
              <strong>¡Gracias, has ahorrado tiempo a otros usuarios!</strong>{' '}
              Confirmamos tu aviso sobre {unseenRewardNotices[0].listingRef} y sumamos{' '}
              <strong>+{unseenRewardNotices[0].bonusHours} h</strong> de prioridad en tus
              alertas.
            </span>
            <button
              type="button"
              onClick={() => {
                const next = rewardNotices.map((n) =>
                  n.userHash === currentReporterHash ? { ...n, seen: true } : n
                );
                setRewardNotices(next);
                saveRewardNotices(next);
              }}
              className="rounded-lg bg-[#0b7a4b] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#09623d]"
            >
              Entendido
            </button>
          </div>
        )}
        {currentView === 'verificador' &&
        user &&
        accountData &&
        canAccessVerifier ? (
          <VerifierPanel
            currentUserUid={user.uid}
            currentUserName={
              accountData.profile.displayName || user.displayName || 'Verificador'
            }
            currentUserEmail={user.email}
            listings={unifiedCatalogListings}
            verifications={listingVerifications}
            sessions={verifierSessions}
            communityReports={communityReports}
            onReverifyListing={handleReverifyListingFromAlerts}
            onConfirmListingDown={handleConfirmListingDownFromAlerts}
            adClickTimestamps={adClickTimestamps}
            localProofsByListing={localProofsByListing}
            isAdmin={effectiveIsAdmin}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartSession={handleStartVerifierSession}
            onEndSession={handleEndVerifierSession}
            onRecordAdClick={handleRecordAdClick}
            onSaveVerification={handleSaveVerification}
            onDeleteProof={handleDeleteVerificationProof}
            onOpenProofModal={(verification, listingTitle) =>
              setProofModalState({ open: true, verification, listingTitle })
            }
            cloudSyncStatus={cloudSyncStatus}
            onSyncAllToCloud={handleSyncAllVerifierDataToCloud}
            onSendVerificationEmail={resendVerificationEmail}
            onRefreshEmailVerified={async () => {
              const verified = await refreshAuthEmailVerified();
              setCloudAuthTick((t) => t + 1);
              if (verified) {
                showToast({
                  message: 'Correo verificado. Subiendo tus datos a la nube...',
                });
                await handleSyncAllVerifierDataToCloud();
              } else {
                showToast({
                  message:
                    'Todavía no aparece como verificado. Abre el enlace de tu correo e inténtalo de nuevo.',
                });
              }
            }}
            onConnectFirebase={handleGoogleSignIn}
            initialQuickVerifyRequest={quickVerifyRequest}
            onClearQuickVerifyRequest={handleClearQuickVerifyRequest}
            onOpenHelp={() => openTourFor('verificador', false)}
            aiScreenshotExtractionEnabled={screenshotAiEnabled}
            onSaveVerifiedPropertyToAgency={(property) => {
              const target =
                agencyMicrosites.find((a) => a.slug === 'inversimedia') || agencyMicrosites[0];
              if (!target) return;
              handleUpdateAgencyMicrosite({
                ...target,
                properties: [property, ...(target.properties || [])],
              });
              showToast({
                message: `Inmueble verificado ${property.reference} guardado en borrador dentro de ${target.name}.`,
              });
            }}
          />
        ) : currentView === 'crm' && user && accountData && canAccessCrm ? (
          <CrmPanel
            currentUserUid={user.uid}
            currentUserEmail={user.email}
            currentUserRole={accountData.profile.role}
            allUsers={crmDirectory}
            activityEvents={crmActivity}
            globalConditions={crmGlobalConditions}
            payoutRecords={crmPayouts}
            verifierSessions={verifierSessions}
            verifications={listingVerifications}
            allListings={catalogListings}
            verifiedPacks={verifiedPacks}
            adClickTimestamps={adClickTimestamps}
            onRecordAdClick={handleRecordAdClick}
            isSyncingCloud={isSyncingCrm}
            onRefreshCloud={() => void refreshCrmFromCloud()}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenVerifierPanel={
              canAccessVerifier
                ? () => {
                    setCurrentView('verificador');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                : undefined
            }
            onOpenVerificationProof={(verification) =>
              setProofModalState({
                open: true,
                verification,
                listingTitle: verification.rastreaReference || verification.listingId,
              })
            }
            onSaveVerifiedPack={handleSaveVerifiedPack}
            onDeleteVerifiedPack={handleDeleteVerifiedPack}
            onToggleVerifiedPackActive={handleToggleVerifiedPackActive}
            onSaveGlobalConditions={handleSaveGlobalConditions}
            onSaveUserConditions={handleSaveUserConditions}
            onCreateUser={handleCreateCrmUser}
            onUpdateUser={handleUpdateCrmUser}
            onDeleteUser={handleDeleteCrmUser}
            onAddNote={handleAddCrmNote}
            onSaveVisitAppointments={handleSaveCrmVisitAppointments}
            onMarkPayoutSettled={handleMarkPayoutSettled}
            creditsEnabled={creditsEnabled}
            onToggleCreditsEnabled={(enabled) => {
              const saved = saveCreditsEnabledLocal(enabled);
              setCreditsEnabled(saved);
              void saveCreditsEnabledToFirestore(saved);
              showToast({
                message: saved
                  ? 'Sistema de créditos activado y visible para todos los usuarios.'
                  : 'Sistema de créditos ocultado para todos los usuarios.',
              });
            }}
            aiSettings={aiSettings}
            onUpdateAiSettings={handleUpdateAiSettings}
            alertSettings={alertSettings}
            onUpdateAlertSettings={handleUpdateAlertSettings}
            totalAlertsCount={userAlerts.length}
            activeAlertsCount={userAlerts.filter((a) => a.active).length}
            agencyAdsSettings={agencyAdsSettings}
            onUpdateAgencyAdsSettings={handleUpdateAgencyAdsSettings}
            agencyMicrosites={agencyMicrosites}
            onOpenAgencyMicrosite={(slug) => openAgencyMicrosite(slug)}
            onOpenHelp={() => openTourFor('crm', false)}
          />
        ) : currentView === 'tienda' ? (
          <StoreView
            listings={catalogListings}
            cart={cart}
            unlockedListingIds={unlockedListingIds}
            unlockCredits={unlockCredits}
            creditsEnabled={creditsEnabled}
            isPremium={!isFreemiumRestricted && accountData?.profile.plan === 'premium'}
            promoPrice={promoOffer.price}
            onAddProduct={handleAddProductToCart}
            onAddListing={handleAddListingToCart}
            onUseCredit={handleUseUnlockCredit}
            onOpenCart={() => setCartDrawerOpen(true)}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            verifiedPacks={verifiedPacks}
            verifications={listingVerifications}
            onAddVerifiedPack={handleAddVerifiedPackToCart}
            invoices={accountData?.invoices || []}
            onDeferredPayment={handleDeferredPayment}
            onCancelDeferredPayment={handleRequestCancelDeferredForListing}
            onOpenSolvencyCertificate={() => {
              setCurrentView('certificado');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenHelp={() => openTourFor('tienda', false)}
          />
        ) : currentView === 'certificado' ? (
          <SolvencyCertificateView
            initialName={accountData?.profile.displayName || ''}
            initialEmail={accountData?.profile.email || ''}
            initialPhone={accountData?.profile.phone || ''}
            inCart={cart.some((c) => c.key === 'certificado_solvente')}
            onBackToStore={() => {
              setCurrentView('tienda');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddProductToCart={() => {
              handleAddProductToCart('certificado_solvente');
              setCartDrawerOpen(true);
            }}
          />
        ) : currentView === 'guias' ? (
          <GuidesLibraryView
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'historia' ? (
          <PlaceHistoryView
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'faq' || currentView === 'blogs' ? (
          <FaqAndBlogsView
            initialTab={currentView === 'blogs' ? 'blogs' : 'faq'}
            onTabChange={(tab) => setCurrentView(tab)}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenGuides={() => {
              setCurrentView('guias');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenLegalAi={
              legalAiEnabled
                ? () => {
                    setCurrentView('asesoria-ia');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                : undefined
            }
            onSearchFromArticle={(query, operation) => {
              handleSubmitNaturalSearch(parseNaturalSearchQuery(query, operation));
            }}
          />
        ) : currentView === 'faq-app' ? (
          <AppFaqView
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigate={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'recorridos' ? (
          <GuidedToursView
            plan={
              !user || !accountData
                ? 'guest'
                : isFreemiumRestricted
                ? 'freemium'
                : 'premium'
            }
            role={resolveTourRole({
              isAuthenticated: Boolean(user && accountData),
              isEffectiveAdmin: effectiveIsAdmin,
              role: accountData?.profile.role,
              plan: accountData?.profile.plan,
              isFreemiumRestricted,
            })}
            isAuthenticated={Boolean(user && accountData)}
            freeWelcomeAvailable={canClaimFreeWelcome}
            canAccessVerifier={canAccessVerifier}
            canAccessCrm={canAccessCrm}
            isAgency={accountData?.profile.role === 'inmobiliaria'}
            isAdmin={effectiveIsAdmin}
            unlockCredits={unlockCredits}
            creditsEnabled={creditsEnabled}
            prices={tourPrices}
            listLayout={catalogDisplayMode === 'list3' ? 'list' : catalogDisplayMode}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLaunchTour={(section, fullMode, stepIndex) =>
              openTourFor(section, Boolean(fullMode), stepIndex ?? 0)
            }
            onOpenExtendedTour={(tour) => {
              if (tour.appView) {
                setOpenMapDrawMode(Boolean(tour.openMapDraw));
                if (tour.openMapDraw) setCatalogDisplayMode('map');
                setCurrentView(tour.appView);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
              setActiveExtendedTour(tour);
            }}
            onOpenMicrositeTour={(slug, pageSlug) => {
              setActiveExtendedTour(null);
              openAgencyMicrosite(slug, pageSlug);
            }}
            onOpenAppFaq={() => {
              setCurrentView('faq-app');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'mi-cuenta' ? (
          (() => {
            const roleLabel = accountData
              ? isClientPreview && accountData.profile.role === 'central'
                ? USER_ROLE_LABELS.cliente
                : USER_ROLE_LABELS[accountData.profile.role]
              : '';
            const isCentralRole = roleLabel === 'Central';
            const isVerifierRole = roleLabel === 'Verificador';
            const isCaptadorRole = roleLabel === 'Captador';
            const isOwnerRole = roleLabel === 'Propietario';
            const isPartnerRestrictedRole =
              roleLabel === 'Distribuidor' ||
              roleLabel === 'Afiliado' ||
              roleLabel === 'Verificador' ||
              roleLabel === 'Captador';
            const crmLabel = isCentralRole
              ? 'CRM Admin'
              : roleLabel === 'Distribuidor'
              ? 'CRM Distribuidor'
              : roleLabel === 'Afiliado'
              ? 'CRM Afiliado'
              : isVerifierRole
              ? 'CRM Verificador'
              : isCaptadorRole
              ? 'CRM Captador'
              : isOwnerRole
              ? 'CRM Propietario'
              : 'CRM';
            const hubTourRole = resolveTourRole({
              isAuthenticated: Boolean(user && accountData),
              isEffectiveAdmin: effectiveIsAdmin,
              role: accountData?.profile.role,
              plan: accountData?.profile.plan,
              isFreemiumRestricted,
            });
            const hubChatsCount =
              buildChatHistoryEntries({
                listings: unifiedCatalogListings,
                whatsappMessages: accountData?.whatsappMessages,
                whatsappSentAt: accountData?.whatsappSentAt,
                chatLog: loadChatLog(tourUserId),
              }).length + (chatLogVersion < 0 ? 0 : 0);
            const hubPremiumLabel =
              accountData &&
              !isFreemiumRestricted &&
              accountData.profile.plan === 'premium' &&
              (accountData.profile.role === 'cliente' ||
                (isClientPreview && accountData.profile.role === 'central'))
                ? (() => {
                    const remMs = getPremiumRemainingMs(
                      accountData.profile.plan,
                      accountData.invoices
                    );
                    if (typeof remMs === 'number') return formatPremiumRemainingLabel(remMs);
                    const remDays = getPremiumDaysRemaining(
                      accountData.profile.plan,
                      accountData.invoices
                    );
                    return typeof remDays === 'number' ? formatPremiumDaysLabel(remDays) : null;
                  })()
                : null;
            return (
              <AccountHubView
                context={{
                  isAuthenticated: Boolean(user && accountData),
                  isAdmin: effectiveIsAdmin,
                  isCentralRole,
                  isVerifierRole,
                  isCaptadorRole,
                  isOwnerRole,
                  isRealEstateRole: accountData?.profile.role === 'inmobiliaria',
                  isPartnerRestrictedRole,
                  canAccessVerifier,
                  canAccessCrm,
                  crmLabel,
                  legalAiEnabled,
                  guidesCount: PROPERTY_GUIDES_CATALOG.length,
                  appFaqCount: APP_FAQ_ITEMS.length,
                  toursCount: getTourCatalogForRole(hubTourRole).length + 1,
                  favoritesCount: lists.favorites.length,
                  visitsCount: upcomingVisitsCount,
                  counts: {
                    contacted: lists.contacted.length,
                    noAnswer: noAnswerIds.length,
                    discarded: lists.discarded.length,
                    unavailable: lists.unavailable.length,
                    rejected: rejectedIds.length,
                    rented: lists.rented.length,
                    hiddenAgencies: hiddenAgencyCount,
                    pendingInvoices: pendingInvoicesCount,
                    totalInvoices: totalInvoicesCount,
                    savedFilters: savedFilters.length,
                    alerts: userAlerts.filter((a) => a.active).length,
                    chats: hubChatsCount,
                    tramites: userProcedures.filter((p) => p.status !== 'completado').length,
                    contratos: loadContractsWorkspace(tourUserId).expedientes.length,
                    tickets: mergeSupportTickets(
                      localTickets,
                      accountData?.supportMessages ?? []
                    ).filter((t) => t.status !== 'resuelto').length,
                  },
                }}
                userInfo={
                  accountData
                    ? {
                        displayName: accountData.profile.displayName,
                        email: accountData.profile.email,
                        roleLabel,
                        planLabel:
                          (accountData.profile.role === 'central' && !isClientPreview) ||
                          isPartnerRestrictedRole ||
                          isOwnerRole
                            ? ''
                            : isFreemiumRestricted
                            ? USER_PLAN_LABELS.freemium
                            : USER_PLAN_LABELS[accountData.profile.plan],
                        badgeLabel:
                          accountData.profile.role === 'central' && !isClientPreview
                            ? 'Central (Admin)'
                            : undefined,
                        isPremium: !isFreemiumRestricted && accountData.profile.plan === 'premium',
                      }
                    : null
                }
                livePremiumLabel={hubPremiumLabel}
                unlockCredits={unlockCredits}
                creditsEnabled={creditsEnabled}
                rasAvailable={rasSummary.availableRas}
                canToggleAi={Boolean(
                  user &&
                    accountData &&
                    !isFreemiumRestricted &&
                    accountData.profile.plan === 'premium'
                )}
                aiActive={aiAnyActive}
                onToggleAllAi={handleToggleAllAi}
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenAuth={openAuthModal}
                onOpenAccountTour={() => openTourFor('mi-cuenta', false)}
                onOpenAllTours={() => {
                  setCurrentView('recorridos');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onBackToSearch={() => {
                  setCurrentView('buscar');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onLogout={() => void handleLogout()}
              />
            );
          })()
        ) : currentView === 'chats' && user && accountData ? (
          <ChatsHistoryView
            key={chatLogVersion}
            listings={unifiedCatalogListings}
            userDisplayName={accountData.profile.displayName || user.displayName || ''}
            userRole={accountData.profile.role}
            whatsappMessages={accountData.whatsappMessages}
            whatsappSentAt={accountData.whatsappSentAt}
            chatLog={loadChatLog(tourUserId)}
            onViewListing={(target) => {
              setSelectedSheetListingId(target.id);
              setCurrentView('ficha-anuncio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenWhatsApp={handleOpenWhatsApp}
            onOpenTelegram={handleOpenTelegram}
            onSendMessage={handleWhatsAppSent}
            onBackToAccount={() => {
              setCurrentView('mi-cuenta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenHelp={() => openTourFor('chats', false)}
          />
        ) : currentView === 'tramites' ? (
          <RealEstateProceduresView
            userId={tourUserId}
            records={userProcedures}
            onChangeRecords={(next) => {
              const prev = userProcedures;
              setUserProcedures(next);
              if (user && user.provider !== 'local') {
                const { upserted, deletedIds } = diffRecordsById(prev, next);
                for (const rec of upserted) {
                  void saveProcedureToFirestore(user.uid, rec).catch(() => {});
                }
                for (const id of deletedIds) {
                  void deleteProcedureFromFirestore(user.uid, id).catch(() => {});
                }
              }
            }}
            legalAiEnabled={legalAiEnabled}
            onNavigate={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToAccount={() => {
              setCurrentView('mi-cuenta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenHelp={() => openTourFor('tramites', false)}
          />
        ) : currentView === 'contratos' ? (
          <ContractsView
            userId={tourUserId}
            isCloudUser={Boolean(user && user.provider !== 'local')}
            listings={unifiedCatalogListings}
            onBackToAccount={() => {
              setCurrentView('mi-cuenta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'herramientas' ? (
          <HerramientasView
            userId={tourUserId}
            onBackToAccount={() => {
              setCurrentView('mi-cuenta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'estadisticas' && user && accountData ? (
          <AccountStatsView
            listings={unifiedCatalogListings}
            accountData={accountData}
            userRole={accountData.profile.role}
            isAdmin={effectiveIsAdmin}
            noAnswerIds={noAnswerIds}
            rejectedIds={rejectedIds}
            hiddenAgenciesCount={hiddenAgencyCount}
            visitsCount={upcomingVisitsCount}
            visits={visits}
            ownerProperties={ownerProperties}
            draftsCount={(() => {
              try {
                const key = `rastreapisos_ad_drafts_v1:${(
                  user?.email ||
                  user?.uid ||
                  'guest'
                ).toLowerCase()}`;
                const raw = window.localStorage.getItem(key);
                const parsed = raw ? JSON.parse(raw) : [];
                return Array.isArray(parsed) ? parsed.length : 0;
              } catch {
                return 0;
              }
            })()}
            verifiedListingsCount={Object.keys(listingVerifications).length}
            pendingInvoicesCount={pendingInvoicesCount}
            totalInvoicesCount={totalInvoicesCount}
            activeProceduresCount={userProcedures.filter((p) => p.status !== 'completado').length}
            completedProceduresCount={userProcedures.filter((p) => p.status === 'completado').length}
            openTicketsCount={mergeSupportTickets(
              localTickets,
              accountData?.supportMessages ?? []
            ).filter((t) => t.status !== 'resuelto').length}
            savedFiltersCount={savedFilters.length}
            alertsCount={userAlerts.filter((a) => a.active).length}
            chatLog={loadChatLog(tourUserId)}
            onNavigate={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToAccount={() => {
              setCurrentView('mi-cuenta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenHelp={() => openTourFor('estadisticas', false)}
          />
        ) : currentView === 'tickets' ? (
          <SupportTicketsView
            userId={tourUserId}
            userEmail={user?.email ?? accountData?.profile.email ?? null}
            localTickets={localTickets}
            onChangeLocalTickets={(next) => {
              const prev = localTickets;
              setLocalTickets(next);
              if (user && user.provider !== 'local') {
                const { upserted, deletedIds } = diffRecordsById(prev, next);
                for (const tkt of upserted) {
                  void saveTicketToFirestore(user.uid, tkt).catch(() => {});
                }
                for (const id of deletedIds) {
                  void deleteTicketFromFirestore(user.uid, id).catch(() => {});
                }
              }
            }}
            supportMessages={accountData?.supportMessages ?? []}
            onNavigate={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToAccount={() => {
              setCurrentView('mi-cuenta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenHelp={() => openTourFor('tickets', false)}
          />
        ) : currentView === 'inicio' ? (
          <HomeLandingView
            totalListingsCount={unifiedCatalogListings.length}
            privateOnlyCount={privateOnlyCount}
            listings={unifiedCatalogListings}
            includeProfessionals={includeProfessionals}
            onToggleIncludeProfessionals={setIncludeProfessionals}
            onNavigate={(view) => {
              setOpenMapDrawMode(false);
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenRoutePlanner={handleOpenGeneralRoutePlanner}
            onSubmitNaturalSearch={handleSubmitNaturalSearch}
            onOpenMapWithDraw={handleOpenMapWithDraw}
            onSearchNearby={() => {
              handleSearchNearbyFromHome();
              handleRequestNearby(DEFAULT_NEARBY_RADIUS_KM);
            }}
            onSearchByRefOrPhone={handleSearchByRefOrPhoneFromHome}
            showRastreaInfoLinks={
              Boolean(user) &&
              (effectiveIsAdmin ||
                accountData?.profile.role === 'central' ||
                accountData?.profile.role === 'cliente')
            }
          />
        ) : currentView === 'valora-tu-casa' ? (
          <PropertyValuationView
            listings={unifiedCatalogListings}
            onBackHome={() => {
              setCurrentView('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPublishFromValuation={(prefill) => {
              setValuationPrefill(prefill);
              setCurrentView('publicar-gratis');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenProcedures={() => {
              setCurrentView('tramites');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenMortgage={() => {
              setCurrentView('hipoteca');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPlans={() => {
              setCurrentView('planes');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'compradores' ? (
          <BuyerDemandsView
            listings={unifiedCatalogListings}
            onBackHome={() => {
              setCurrentView('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenValuation={() => {
              setCurrentView('valora-tu-casa');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPublishFree={() => {
              setCurrentView('publicar-gratis');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'publicar-gratis' ? (
          <PublishFreeFlowView
            prefill={valuationPrefill}
            onBackHome={() => {
              setCurrentView('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCompletePublish={(record) => {
              handleSaveOwnerProperty(record);
              setValuationPrefill(null);
            }}
            onOpenMyAds={() => {
              setCurrentView('mis-propiedades');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'barrios' ? (
          <NeighborhoodExplorerView
            listings={unifiedCatalogListings}
            onBackHome={() => {
              setCurrentView('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onExploreOnMap={handleExploreNeighborhoodOnMap}
          />
        ) : currentView === 'agencia' ? (
          <AgencyDelegateView
            onBackHome={() => {
              setCurrentView('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenRecommendedAgency={(slug) => openAgencyMicrosite(slug)}
          />
        ) : currentView === 'microsite-panel' ? (
          canManageMicrosite ? (
            <AgencyMicrositePanel
              agencies={agencyMicrosites}
              isAdmin={effectiveIsAdmin}
              onUpdateAgency={handleUpdateAgencyMicrosite}
              onCreateAgency={handleCreateAgencyMicrosite}
              onDeleteAgency={handleDeleteAgencyMicrosite}
              onOpenMicrosite={(slug, pageSlug) => openAgencyMicrosite(slug, pageSlug)}
              onBack={() => {
                setCurrentView('mi-cuenta');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : (
            <div className="mx-auto max-w-xl rounded-2xl border border-[#dce3ec] bg-white p-8 text-center">
              <h2 className="font-display text-xl font-extrabold text-[#0f2342]">
                Acceso restringido
              </h2>
              <p className="mt-2 text-sm text-[#4f6278]">
                El panel de configuración del microsite solo está disponible para usuarios con rol Inmobiliaria o Admin.
              </p>
              <button
                type="button"
                onClick={() => setCurrentView('inicio')}
                className="mt-4 h-10 rounded-xl bg-[#0f2342] px-5 text-xs font-extrabold text-white"
              >
                Volver a inicio
              </button>
            </div>
          )
        ) : currentView === 'planes' ? (
          <PlansByProfileView
            onBackHome={() => {
              setCurrentView('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigate={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'que-es' ||
          currentView === 'como-funciona' ||
          currentView === 'faq-rastreapisos' ||
          currentView === 'colaboradores' ||
          currentView === 'equipo' ||
          currentView === 'equipo-valencia' ||
          currentView === 'clientes-satisfechos' ||
          currentView === 'historia-rastreapisos' ||
          currentView === 'alquiler-cerca' ? (
          Boolean(user) &&
          (effectiveIsAdmin ||
            accountData?.profile.role === 'central' ||
            accountData?.profile.role === 'cliente') ? (
            currentView === 'que-es' ? (
              <WhatIsRastreaPisosView
                totalListingsCount={unifiedCatalogListings.length}
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : currentView === 'como-funciona' ? (
              <HowItWorksView
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : currentView === 'faq-rastreapisos' ? (
              <RastreaPisosFaqView
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : currentView === 'colaboradores' ? (
              <CollaboratorsView
                isAdmin={effectiveIsAdmin}
                adminUid={user?.uid}
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : currentView === 'equipo' ? (
              <TeamView
                isAdmin={effectiveIsAdmin}
                adminUid={user?.uid}
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : currentView === 'equipo-valencia' ? (
              <ValenciaTeamView
                isAdmin={effectiveIsAdmin}
                adminUid={user?.uid}
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : currentView === 'clientes-satisfechos' ? (
              <SatisfiedClientsView
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : currentView === 'historia-rastreapisos' ? (
              <RastreaPisosHistoryView
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : (
              <AlquilerCercaView
                onNavigate={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )
          ) : (
            <div className="mx-auto my-12 max-w-xl rounded-2xl border border-[#dce3ec] bg-white p-8 text-center">
              <h2 className="font-display text-xl font-extrabold text-[#0f2342]">
                Sección reservada para clientes y administración
              </h2>
              <p className="mt-2 text-sm text-[#4f6278]">
                Este apartado del menú Inicio solo está disponible para usuarios Cliente (Freemium y Premium) y administradores.
              </p>
              <button
                type="button"
                onClick={() => setCurrentView('inicio')}
                className="mt-5 h-10 rounded-xl bg-[#0f2342] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#ff4d36]"
              >
                Volver a inicio
              </button>
            </div>
          )
        ) : currentView === 'hipoteca' ? (
          <MortgageCalculatorView
            onBackToAccount={() => {
              setCurrentView('mi-cuenta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenProcedures={() => {
              setCurrentView('tramites');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenHelp={() => openTourFor('hipoteca', false)}
          />
        ) : currentView === 'ficha-anuncio' ? (
          (() => {
            const urlRef =
              typeof window !== 'undefined'
                ? new URLSearchParams(window.location.search).get('ref')
                : null;
            const normalizedUrlRef = urlRef
              ? urlRef.toUpperCase().replace(/^RP-/, '').trim()
              : '';
            const activeSheetListing =
              unifiedCatalogListings.find((item) => item.id === selectedSheetListingId) ||
              (normalizedUrlRef
                ? unifiedCatalogListings.find(
                    (item) => String(item.reference) === normalizedUrlRef
                  )
                : null) ||
              unifiedCatalogListings[0] ||
              null;
            if (!activeSheetListing) {
              return (
                <div className="mx-auto max-w-xl rounded-2xl border border-[#dce3ec] bg-white p-8 text-center">
                  <h1 className="font-display text-xl font-extrabold text-[#06143d]">
                    Sin anuncio seleccionado
                  </h1>
                  <button
                    type="button"
                    onClick={() => setCurrentView('buscar')}
                    className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#06143d] px-4 text-xs font-bold text-white"
                  >
                    Ir al buscador
                  </button>
                </div>
              );
            }
            return (
              <PropertyDetailSheetView
                listing={activeSheetListing}
                allListings={unifiedCatalogListings}
                isFavorite={Boolean(accountData?.favorites.includes(activeSheetListing.id))}
                isContactUnlocked={!isListingLocked(activeSheetListing.id)}
                canOpenOriginalAd={
                  canViewPremiumFeatures ||
                  unlockedListingIds.includes(activeSheetListing.id)
                }
                userDisplayName={accountData?.profile.displayName || user?.displayName || ''}
                userEmail={user?.email || accountData?.profile.email || ''}
                userKey={tourUserId}
                existingNoteText={null}
                onBackToList={() => {
                  setCurrentView('buscar');
                  if (typeof window !== 'undefined') {
                    window.history.replaceState({}, '', `${window.location.pathname}?view=buscar`);
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSelectListing={(next) => {
                  handleOpenListingFullSheet(next);
                }}
                onToggleFavorite={(id) => handleToggleFavorite(id)}
                onOpenMap={(target) => setMapModalListingId(target.id)}
                onScheduleVisit={(target) => {
                  if (!ensureSignedIn()) return;
                  setVisitModalState({ open: true, listing: target, editingVisit: null });
                }}
                onSaveNote={(id, text) => handleSaveNote(id, text)}
                onOpenUnlockOrStore={(target) => {
                  if (!ensureSignedIn()) return;
                  setUpgradeTargetListing(target);
                  setUpgradeReason('photos');
                  setUpgradeModalOpen(true);
                }}
                onRecordChat={(target, message, channel) =>
                  handleWhatsAppSent(target.id, message, channel)
                }
                onReportError={(target) => {
                  setSelectedSheetListingId(target.id);
                  setCurrentView('tickets');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateView={(view) => {
                  setCurrentView(view);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenHelp={() => openTourFor('ficha-anuncio', false)}
              />
            );
          })()
        ) : currentView === 'asesoria-ia' && legalAiEnabled ? (
          <LegalAiView
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'asesoria-ia' ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-[#dce3ec] bg-white p-8 text-center">
            <h1 className="font-display text-xl font-extrabold text-[#06143d]">
              Sección desactivada
            </h1>
            <p className="mt-2 text-sm text-[#5c6f84]">
              La sección de Asesoría jurídica con IA está desactivada por el administrador.
            </p>
            <button
              type="button"
              onClick={() => setCurrentView('buscar')}
              className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#06143d] px-4 text-xs font-bold text-white hover:bg-[#102766]"
            >
              Volver al buscador
            </button>
          </div>
        ) : currentView === 'visitas' ? (
          <VisitsCalendarView
            visits={visits}
            currentUserEmail={user?.email ?? accountData?.profile.email ?? null}
            isAgendaMode={
              accountData?.profile.role === 'central' ||
              accountData?.profile.role === 'distribuidor' ||
              accountData?.profile.role === 'afiliado' ||
              accountData?.profile.role === 'verificador' ||
              accountData?.profile.role === 'captador'
            }
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNewManualVisit={() => {
              if (!ensureSignedIn()) return;
              setVisitModalState({ open: true, listing: null, editingVisit: null });
            }}
            onEditVisit={(visit) => {
              if (!ensureSignedIn()) return;
              const matchedListing =
                catalogListings.find((l) => l.id === visit.listingId) || null;
              setVisitModalState({
                open: true,
                listing: matchedListing,
                editingVisit: visit,
              });
            }}
            onDeleteVisit={handleDeleteVisit}
            onUpdateVisitStatus={handleUpdateVisitStatus}
            onOpenHelp={() => openTourFor('agenda', false)}
          />
        ) : currentView === 'prueba-gratis' ? (
          <FreeTrialLandingView
            onSubmitLead={handleSubmitLandingLead}
            onExploreListings={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            totalActiveCount={unifiedCatalogListings.length}
            verifiedCount={Object.keys(listingVerifications).length}
          />
        ) : currentView === 'mis-propiedades' ? (
          isOwnerRole ||
          accountData?.profile.role === 'inmobiliaria' ||
          accountData?.profile.role === 'captador' ||
          (isAdmin && accountData?.profile.role === 'central') ? (
            <OwnerPropertiesView
              currentUserUid={user?.uid || 'guest-owner'}
              currentUserName={
                accountData?.profile.displayName || user?.displayName || ''
              }
              currentUserEmail={user?.email || ''}
              isAdmin={effectiveIsAdmin}
              isAdminUploadMode={Boolean(isAdmin && accountData?.profile.role === 'central')}
              ownerProperties={ownerProperties}
              catalogCount={catalogListings.length}
              unifiedActiveCount={unifiedCatalogListings.length}
              onSaveOwnerProperty={handleSaveOwnerProperty}
              onSavePropertyPhotos={handleAddUploadedListingPhotos}
              onChangeOwnerPropertyStatus={handleChangeOwnerPropertyStatus}
              onDeleteOwnerProperty={handleDeleteOwnerProperty}
              onNavigateView={(target) => {
                setCurrentView(target);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onBackToSearch={() => {
                setCurrentView('buscar');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenHelp={() => openTourFor('mis-anuncios', false)}
            />
          ) : (
            <div className="mx-auto max-w-xl rounded-2xl border border-[#dce3ec] bg-white p-6 text-center shadow-xs">
              <h2 className="font-display text-lg font-extrabold text-[#06143d]">
                Mis anuncios reservado para Propietario, Inmobiliaria y Captador
              </h2>
              <p className="mt-2 text-sm text-[#4f6278]">
                La sección para publicar y gestionar anuncios está disponible para usuarios con rol{' '}
                <strong>Propietario</strong>, <strong>Inmobiliaria</strong>, <strong>Captador</strong> o <strong>Admin</strong>.
              </p>
              {isAdmin && (
                <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                  Como administrador, selecciona <strong>Propietario</strong> o <strong>Inmobiliaria</strong> en el desplegable{' '}
                  <strong>Ver como:</strong> para probar este panel.
                </p>
              )}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {!user && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="h-10 rounded-xl bg-[#ff4d36] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#e53e28]"
                  >
                    Entrar con mi cuenta
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('buscar');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="h-10 rounded-xl border border-[#d6dee8] bg-white px-4 text-xs font-bold text-[#0f2342] transition-colors hover:bg-[#f4f6f9]"
                >
                  Volver a Buscar
                </button>
              </div>
            </div>
          )
        ) : currentView === 'inmobiliarias-encubiertas' ? (
          <HiddenAgenciesView
            allListings={unifiedCatalogListings}
            blacklistState={hiddenAgencyState}
            favorites={lists.favorites}
            contacted={lists.contacted}
            noAnswerIds={noAnswerIds}
            discarded={lists.discarded}
            unavailable={lists.unavailable}
            rejectedIds={rejectedIds}
            rented={lists.rented}
            notes={lists.notes}
            sentWhatsAppMessages={lists.whatsappMessages}
            sentWhatsAppAt={lists.whatsappSentAt}
            currentUserName={accountData?.profile.displayName || user?.displayName || ''}
            requiresUpgrade={isFreemiumRestricted}
            showBuyButton={!accountData || isAdmin || isFreemiumRestricted}
            showAddedAtInfo={showAddedAtInfo}
            verifications={listingVerifications}
            visitsByListingId={visitsByListingId}
            communitySummaryByListingId={communitySummaryByListingId}
            onToggleHiddenAgency={handleToggleHiddenAgency}
            onAddBlacklistPhone={handleAddHiddenAgencyPhone}
            onRemoveBlacklistPhone={handleRemoveHiddenAgencyPhone}
            onToggleFavorite={handleToggleFavorite}
            onToggleCategory={handleToggleCategory}
            onToggleNoAnswer={handleToggleNoAnswer}
            onToggleRejected={handleToggleRejected}
            onOpenContact={handleOpenContact}
            onOpenWhatsApp={handleOpenWhatsApp}
            onOpenTelegram={handleOpenTelegram}
            onOpenPhotos={handleOpenPhotos}
            onOpenDescription={handleOpenDescription}
            onReportRented={handleReportRented}
            onOpenCommunityReports={(target) => setCommunityModalListing(target)}
            onOpenHelp={() => openTourFor('cuenta', false)}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'filtros-preferidos' ? (
          <div className="mx-auto max-w-4xl">
            <SavedFiltersView
              savedFilters={savedFilters}
              onApplyPreset={handleApplySavedFilter}
              onRenamePreset={handleRenameSavedFilter}
              onDeletePreset={handleDeleteSavedFilter}
              onBackToSearch={() => {
                setCurrentView('buscar');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenHelp={() => openTourFor('filtros-preferidos', false)}
            />
          </div>
        ) : currentView === 'mis-alertas' ? (
          <AlertsView
            alerts={userAlerts}
            listings={catalogListings}
            userEmail={user?.email || accountData?.profile.email || ''}
            isPremium={isCurrentUserPremiumForAlerts}
            globalAlertsEnabled={alertSettings.enabled}
            userAlertsAllowed={userAlertsAllowed}
            currentFilterSummary={summarizeAlertFilters({
              filters: appliedFilters,
              selectedOperations: appliedOperations,
              selectedPropertyTypes: appliedPropertyTypes,
            })}
            currentMatchCount={visibleListings.length}
            onCreateAlertFromCurrentFilters={(customName, emailOverride) =>
              handleCreateAlert({
                name: customName,
                email: emailOverride,
                filters: appliedFilters,
                selectedOperations: appliedOperations,
                selectedPropertyTypes: appliedPropertyTypes,
              })
            }
            onToggleAlertActive={handleToggleAlertActive}
            onApplyAlertFilters={handleApplyAlertFilters}
            onDeleteAlert={handleDeleteAlert}
            onOpenOnboarding={() => setPremiumOnboardingOpen(true)}
            onOpenUpgrade={() => {
              setUpgradeReason('contact');
              setUpgradeModalOpen(true);
            }}
            onBackToSearch={() => {
              setCurrentView('buscar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'que-me-dira' ? (
          <div className="mx-auto max-w-5xl">
            <QueMeDiraView
              questions={allQmdQuestions}
              userState={qmdUserState}
              rasSummary={rasSummary}
              isAdmin={effectiveIsAdmin}
              adminEmail={user?.email || 'Admin'}
              userDisplayName={accountData?.profile.displayName || user?.displayName || ''}
              defaultCategory={accountData?.profile.role === 'captador' ? 'captador' : undefined}
              onSetEnabled={handleSetQmdEnabled}
              onSaveDefaultTemplate={handleSaveQmdDefaultTemplate}
              onSaveNamedTemplate={handleSaveQmdNamedTemplate}
              onDeleteNamedTemplate={handleDeleteQmdNamedTemplate}
              onResolveBet={handleResolveQmdBet}
              onUpdateGameOptions={handleUpdateQmdGameOptions}
              onAddMasterQuestion={handleAddQmdMasterQuestion}
              onDeleteCustomMasterQuestion={handleDeleteCustomQmdMasterQuestion}
              onBackToSearch={() => {
                setCurrentView('buscar');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenHelp={() => openTourFor('que-me-dira', false)}
            />
          </div>
        ) : currentView === 'buscar' || !accountData ? (
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            {/* Desktop filter sidebar */}
            {desktopFiltersVisible && (
              <div className="hidden lg:block">
                <FilterSidebar
                  draftFilters={draftFilters}
                  onChange={setDraftFilters}
                  selectedOperations={draftOperations}
                  onChangeOperations={setDraftOperations}
                  selectedPropertyTypes={draftPropertyTypes}
                  onChangePropertyTypes={setDraftPropertyTypes}
                  onApply={handleApplyFilters}
                  onHide={() => setDesktopFiltersVisible(false)}
                  onReset={handleResetFilters}
                  provinces={provinces}
                  cities={cities}
                  neighborhoods={neighborhoods}
                  portals={availablePortals}
                  showPortalFilter={canViewPremiumFeatures}
                  roomOptions={availableRooms}
                  bathroomOptions={availableBathrooms}
                  areaRangeOptions={availableAreaRanges}
                  featureOptions={availableFeatures}
                  availableDates={availableDates}
                  favoritesCount={lists.favorites.length}
                  repeatedOwnersCount={repeatedOwnersCount}
                  facetCounts={facetCounts}
                  draftHideNoAnswer={draftHideNoAnswer}
                  onDraftHideNoAnswerChange={setDraftHideNoAnswer}
                  draftHideRejected={draftHideRejected}
                  onDraftHideRejectedChange={setDraftHideRejected}
                  activeTourFilterId={activeTourFilterId}
                  onOpenHelp={() => openTourFor('filtros', false)}
                  onSaveFilterPreset={handleSaveFilterPreset}
                  savedFiltersCount={savedFilters.length}
                  onOpenSavedFilters={() => {
                    if (!ensureSignedIn()) return;
                    setCurrentView('filtros-preferidos');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  nearbyFilter={nearbyFilter}
                  nearbyStatus={nearbyStatus}
                  nearbyError={nearbyError}
                  onRequestNearby={handleRequestNearby}
                  onSelectManualNearby={handleSelectManualNearby}
                  onChangeNearbyRadius={handleChangeNearbyRadius}
                  onClearNearby={handleClearNearby}
                />
              </div>
            )}

            {/* Mobile filter slide-over drawer */}
            {mobileFiltersOpen && (
              <div
                className="fixed inset-0 z-40 flex bg-[#06143d]/45 lg:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Filtros"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <div
                  className="h-full w-full max-w-[340px] overflow-y-auto bg-[#f4f6f9] p-3.5 shadow-xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative mb-3 flex items-center justify-center">
                    <span className="font-display text-base font-extrabold text-[#0f2342]">
                      Filtros
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      aria-label="Cerrar filtros"
                      className="absolute right-0 rounded-lg p-1.5 text-[#5c6f84] hover:bg-white"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <FilterSidebar
                    draftFilters={draftFilters}
                    onChange={setDraftFilters}
                    selectedOperations={draftOperations}
                    onChangeOperations={setDraftOperations}
                    selectedPropertyTypes={draftPropertyTypes}
                    onChangePropertyTypes={setDraftPropertyTypes}
                    onApply={handleApplyFilters}
                    onHide={() => setMobileFiltersOpen(false)}
                    onReset={handleResetFilters}
                    provinces={provinces}
                    cities={cities}
                    neighborhoods={neighborhoods}
                    portals={availablePortals}
                    showPortalFilter={canViewPremiumFeatures}
                    roomOptions={availableRooms}
                    bathroomOptions={availableBathrooms}
                    areaRangeOptions={availableAreaRanges}
                    featureOptions={availableFeatures}
                    availableDates={availableDates}
                    favoritesCount={lists.favorites.length}
                    repeatedOwnersCount={repeatedOwnersCount}
                    facetCounts={facetCounts}
                    draftHideNoAnswer={draftHideNoAnswer}
                    onDraftHideNoAnswerChange={setDraftHideNoAnswer}
                    draftHideRejected={draftHideRejected}
                    onDraftHideRejectedChange={setDraftHideRejected}
                    isMobileDrawer
                    activeTourFilterId={activeTourFilterId}
                    onOpenHelp={() => openTourFor('filtros', false)}
                    onSaveFilterPreset={handleSaveFilterPreset}
                    savedFiltersCount={savedFilters.length}
                    onOpenSavedFilters={() => {
                      if (!ensureSignedIn()) return;
                      setMobileFiltersOpen(false);
                      setCurrentView('filtros-preferidos');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    nearbyFilter={nearbyFilter}
                    nearbyStatus={nearbyStatus}
                    nearbyError={nearbyError}
                    onRequestNearby={handleRequestNearby}
                    onSelectManualNearby={handleSelectManualNearby}
                    onChangeNearbyRadius={handleChangeNearbyRadius}
                    onClearNearby={handleClearNearby}
                  />
                </div>
              </div>
            )}

            {/* Listings column */}
            <section className="min-w-0 flex-1 space-y-3">
              {/* Compact natural + voice search bar and private/pro toggle */}
              {catalogInfoVisible && (
              <div className="space-y-2 rounded-xl border border-[#dce3ec] bg-white p-3">
                <NaturalSearchBar
                  variant="compact"
                  onSubmitSearch={handleSubmitNaturalSearch}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2f6] pt-2">
                  <div
                    role="group"
                    aria-label="Filtrar anunciantes particulares o profesionales"
                    data-testid="search-advertiser-toggle"
                    className="inline-flex rounded-lg border border-[#d6dee8] bg-[#f4f6f9] p-0.5 text-[11px] font-bold"
                  >
                    <button
                      type="button"
                      data-testid="toggle-only-private"
                      aria-pressed={!includeProfessionals}
                      onClick={() => setIncludeProfessionals(false)}
                      className={`rounded-md px-2.5 py-1 transition-colors ${
                        !includeProfessionals
                          ? 'bg-[#0b7a4b] text-white'
                          : 'text-[#4f6278] hover:text-[#0f2342]'
                      }`}
                    >
                      Solo particulares ({privateOnlyCount})
                    </button>
                    <button
                      type="button"
                      data-testid="toggle-include-pros"
                      aria-pressed={includeProfessionals}
                      onClick={() => setIncludeProfessionals(true)}
                      className={`rounded-md px-2.5 py-1 transition-colors ${
                        includeProfessionals
                          ? 'bg-[#0f2342] text-white'
                          : 'text-[#4f6278] hover:text-[#0f2342]'
                      }`}
                    >
                      Ver también profesionales ({unifiedCatalogListings.length})
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="search-route-planner-btn"
                      onClick={handleOpenGeneralRoutePlanner}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-2.5 text-[11px] font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36]"
                    >
                      <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>¿Cómo llegar?</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenMapWithDraw}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-2.5 text-[11px] font-bold text-[#0b7a4b] transition-colors hover:border-[#0b7a4b] hover:bg-[#ecfdf5]"
                    >
                      <span>Dibujar zona</span>
                    </button>
                  </div>
                </div>
              </div>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Left: Filters toggle */}
                  <div className="shrink-0">
                    <button
                      type="button"
                      data-tour="filters-trigger"
                      onClick={() => setMobileFiltersOpen((prev) => !prev)}
                      aria-expanded={mobileFiltersOpen}
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-2 py-1 text-[#0f2342] transition-colors hover:bg-slate-50 sm:gap-2 sm:px-2.5 lg:hidden"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#ff4d36]" />
                      <span className="flex flex-col items-center text-center text-[10.5px] font-bold leading-tight whitespace-nowrap sm:text-[11px]">
                        <span>Ver/ocultar</span>
                        <span>Filtros</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      data-tour="filters-trigger"
                      onClick={() => setDesktopFiltersVisible((prev) => !prev)}
                      aria-expanded={desktopFiltersVisible}
                      className="hidden h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#cfd6df] bg-white px-3 py-1 text-[#0f2342] transition-colors hover:bg-slate-50 lg:inline-flex"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#ff4d36]" />
                      <span className="flex flex-col items-center text-center text-[11px] font-bold leading-tight whitespace-nowrap">
                        <span>Ver/ocultar</span>
                        <span>Filtros</span>
                      </span>
                    </button>
                  </div>

                  {/* Total listings count */}
                  <div className="flex shrink-0 items-center justify-center gap-1 px-2 text-center text-[12px] font-bold leading-tight text-[#0f2342] tabular-nums whitespace-nowrap sm:text-[13px] md:text-[14px]">
                    <span>
                      {visibleListings.length}{' '}
                      {visibleListings.length === 1 ? 'anuncio' : 'anuncios'} visibles
                    </span>
                  </div>

                  {/* Sort select */}
                  <div
                    data-tour="catalog-sort"
                    className="flex shrink-0 items-center justify-end gap-1.5 md:gap-2"
                  >
                    <label
                      htmlFor="sort-select"
                      className="hidden text-xs font-semibold text-[#5c6f84] md:inline"
                    >
                      Ordenar:
                    </label>
                    <select
                      id="sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      aria-label="Ordenar anuncios"
                      className="h-10 w-[118px] shrink-0 rounded-lg border border-[#cfd6df] bg-white px-2 text-[11px] font-medium text-[#0f2342] focus:border-[#0f2342] focus:outline-none sm:w-[136px] sm:text-[11.5px] md:h-9 md:w-auto md:px-2.5 md:text-[13px]"
                    >
                      <option value="recent">Más recientes</option>
                      <option value="price-asc">Precio: menor a mayor</option>
                      <option value="price-desc">Precio: mayor a menor</option>
                      {nearbyFilter && (
                        <option value="distance-asc">Más cercanos a mí</option>
                      )}
                    </select>
                  </div>
                </div>

                {/* View mode toggle (Lista 1 / Lista 2 / Lista 3 / Mapa) + collapse top info toggle */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <div
                    role="group"
                    data-tour="view-mode-toggle"
                    aria-label="Cambiar entre vista de lista 1, lista 2, lista 3 y mapa"
                    className="flex h-10 shrink-0 items-center rounded-lg border border-[#cfd6df] bg-white p-0.5 md:h-9"
                  >
                    <button
                      type="button"
                      data-testid="view-mode-list"
                      aria-pressed={catalogDisplayMode === 'list'}
                      onClick={() => setCatalogDisplayMode('list')}
                      className={`inline-flex h-full items-center gap-1 rounded-md px-2.5 text-[11px] font-bold whitespace-nowrap transition-colors sm:px-3 ${
                        catalogDisplayMode === 'list'
                          ? 'bg-[#0f2342] text-white'
                          : 'text-[#4f6278] hover:text-[#0f2342]'
                      }`}
                    >
                      <List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Lista 1</span>
                    </button>
                    <button
                      type="button"
                      data-testid="view-mode-list2"
                      aria-pressed={catalogDisplayMode === 'list2'}
                      onClick={() => setCatalogDisplayMode('list2')}
                      className={`inline-flex h-full items-center gap-1 rounded-md px-2.5 text-[11px] font-bold whitespace-nowrap transition-colors sm:px-3 ${
                        catalogDisplayMode === 'list2'
                          ? 'bg-[#0f2342] text-white'
                          : 'text-[#4f6278] hover:text-[#0f2342]'
                      }`}
                    >
                      <LayoutList className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Lista 2</span>
                    </button>
                    <button
                      type="button"
                      data-testid="view-mode-list3"
                      aria-pressed={catalogDisplayMode === 'list3'}
                      onClick={() => setCatalogDisplayMode('list3')}
                      className={`inline-flex h-full items-center gap-1 rounded-md px-2.5 text-[11px] font-bold whitespace-nowrap transition-colors sm:px-3 ${
                        catalogDisplayMode === 'list3'
                          ? 'bg-[#0f2342] text-white'
                          : 'text-[#4f6278] hover:text-[#0f2342]'
                      }`}
                    >
                      <List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Lista 3</span>
                    </button>
                    <button
                      type="button"
                      data-testid="view-mode-map"
                      aria-pressed={catalogDisplayMode === 'map'}
                      onClick={() => setCatalogDisplayMode('map')}
                      className={`inline-flex h-full items-center gap-1 rounded-md px-2.5 text-[11px] font-bold whitespace-nowrap transition-colors sm:px-3 ${
                        catalogDisplayMode === 'map'
                          ? 'bg-[#0f2342] text-white'
                          : 'text-[#4f6278] hover:text-[#0f2342]'
                      }`}
                    >
                      <MapIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Mapa</span>
                      <span
                        className={`hidden tabular-nums sm:inline ${
                          catalogDisplayMode === 'map'
                            ? 'text-[#ffd2cc]'
                            : 'text-[#ff4d36]'
                        }`}
                      >
                        {visibleListings.length}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    data-testid="toggle-catalog-info-btn"
                    aria-expanded={catalogInfoVisible}
                    onClick={toggleCatalogInfoVisible}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3 text-[11px] font-bold whitespace-nowrap text-[#0f2342] transition-colors hover:border-[#0f2342] hover:bg-slate-50 md:h-9"
                  >
                    {catalogInfoVisible ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[#ff4d36]" aria-hidden="true" />
                        <span>Ocultar buscador e info</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
                        <span>Ver buscador e info</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Price color legend: dedicated single horizontal line directly below toolbar */}
              {catalogInfoVisible && (
              <div
                data-tour="catalog-price-legend"
                className="flex w-full flex-col items-center justify-center gap-0.5 text-center leading-tight"
              >
                <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[10.5px] leading-snug sm:text-[11.5px] md:flex-nowrap md:whitespace-nowrap">
                  <span className="font-bold text-[#0f2342]">
                    Los precios están coloreados para ayudarte a elegir mejor
                  </span>
                  <span className="font-semibold text-[#16a34a]">
                    Verde: Baratos
                  </span>
                  <span className="font-semibold text-[#1d4ed8]">
                    Azul: En la media
                  </span>
                  <span className="font-semibold text-[#ea580c]">
                    Naranja: Por encima de la media
                  </span>
                </p>
                {(effectiveIsAdmin && (syncConfig.lastNewItemsAt || syncConfig.lastSyncedAt)) && (
                  <p
                    data-testid="admin-last-updated-legend"
                    className="text-[10.5px] font-bold text-[#0b7a4b] tabular-nums md:hidden"
                  >
                    Última actualización:{' '}
                    {new Date(
                      syncConfig.lastNewItemsAt || syncConfig.lastSyncedAt || ''
                    ).toLocaleString('es-ES', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                )}
              </div>
              )}

              {/* Admin controls on their own clean centered row so the main 4-item toolbar never wraps */}
              {showAdminCsvControls && (
                <div className="flex w-full shrink-0 flex-wrap items-center justify-center gap-2">
                  {syncConfig.mode === 'url' && syncConfig.sourceUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        void performSync(syncConfig.sourceUrl, {
                          silent: false,
                        })
                      }
                      disabled={isSyncing}
                      title="Actualizar anuncios desde la URL de origen"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3 text-xs font-bold text-[#0f2342] transition-colors hover:bg-slate-50 disabled:opacity-60 md:h-10"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 text-[#ff4d36] ${
                          isSyncing ? 'animate-spin' : ''
                        }`}
                      />
                      <span>
                        {isSyncing ? 'Actualizando...' : 'Actualizar'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (!ensureSignedIn()) return;
                      setCurrentView('perfil');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36] md:h-10"
                  >
                    <Link2 className="h-3.5 w-3.5 text-[#ff4d36]" />
                    <span>Origen CSV</span>
                  </button>

                  {(syncConfig.lastNewItemsAt || syncConfig.lastSyncedAt) && (
                    <span
                      data-testid="admin-last-updated-badge"
                      className="inline-flex h-9 items-center rounded-lg border border-[#bbf7d0] bg-[#ecfdf5] px-3 text-xs font-bold text-[#0b7a4b] tabular-nums md:h-10"
                    >
                      Última actualización:{' '}
                      {new Date(
                        syncConfig.lastNewItemsAt || syncConfig.lastSyncedAt || ''
                      ).toLocaleString('es-ES', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
              )}

              {(catalogInfoVisible || appliedHasDirectLookup) && (
              <div className="pt-2 text-center leading-snug md:pt-0.5">
                {catalogInfoVisible && (() => {
                  const activeGroups =
                    (priceStats.roomsCount > 0 ? 1 : 0) +
                    (priceStats.rentalsCount > 0 ? 1 : 0) +
                    (priceStats.salesCount > 0 ? 1 : 0);
                  if (activeGroups === 1) {
                    if (priceStats.roomsCount > 0 && priceStats.roomAveragePrice !== null) {
                      return (
                        <p className="text-[12px] font-semibold text-[#5c6f84] tabular-nums">
                          Precio medio de habitaciones:{' '}
                          <strong className="font-bold text-[#0f2342]">
                            {Math.round(priceStats.roomAveragePrice).toLocaleString('es-ES')} €
                          </strong>
                        </p>
                      );
                    }
                    if (priceStats.rentalsCount > 0 && priceStats.rentalAveragePrice !== null) {
                      return (
                        <p className="text-[12px] font-semibold text-[#5c6f84] tabular-nums">
                          Precio medio:{' '}
                          <strong className="font-bold text-[#0f2342]">
                            {Math.round(priceStats.rentalAveragePrice).toLocaleString('es-ES')} €
                          </strong>
                        </p>
                      );
                    }
                    if (priceStats.salesCount > 0 && priceStats.saleAveragePrice !== null) {
                      return (
                        <p className="text-[12px] font-semibold text-[#5c6f84] tabular-nums">
                          Precio medio de venta:{' '}
                          <strong className="font-bold text-[#0f2342]">
                            {Math.round(priceStats.saleAveragePrice).toLocaleString('es-ES')} €
                          </strong>
                        </p>
                      );
                    }
                  }
                  if (activeGroups > 1) {
                    return (
                      <div className="mt-0.5 space-y-0.5 text-[12px] text-[#5c6f84] tabular-nums">
                        {priceStats.roomsCount > 0 && (
                          <p>
                            <strong className="font-bold text-[#0f2342]">
                              {priceStats.roomsCount}
                            </strong>{' '}
                            {priceStats.roomsCount === 1
                              ? 'anuncio de habitación'
                              : 'anuncios de habitaciones'}
                            {priceStats.roomAveragePrice !== null && (
                              <>
                                {' '}
                                · Precio medio de habitaciones:{' '}
                                <strong className="font-bold text-[#0f2342]">
                                  {Math.round(priceStats.roomAveragePrice).toLocaleString('es-ES')} €
                                </strong>
                              </>
                            )}
                          </p>
                        )}
                        {priceStats.rentalsCount > 0 && (
                          <p>
                            <strong className="font-bold text-[#0f2342]">
                              {priceStats.rentalsCount}
                            </strong>{' '}
                            {priceStats.rentalsCount === 1
                              ? 'anuncio de inmueble en alquiler'
                              : 'anuncios de inmuebles en alquiler'}{' '}
                            (pisos, áticos, dúplex, etc.)
                            {priceStats.rentalAveragePrice !== null && (
                              <>
                                {' '}
                                · Precio medio:{' '}
                                <strong className="font-bold text-[#0f2342]">
                                  {Math.round(priceStats.rentalAveragePrice).toLocaleString('es-ES')} €
                                </strong>
                              </>
                            )}
                          </p>
                        )}
                        {priceStats.salesCount > 0 && (
                          <p>
                            <strong className="font-bold text-[#0f2342]">
                              {priceStats.salesCount}
                            </strong>{' '}
                            {priceStats.salesCount === 1
                              ? 'anuncio de inmueble en venta'
                              : 'anuncios de inmuebles en venta'}
                            {priceStats.saleAveragePrice !== null && (
                              <>
                                {' '}
                                · Precio medio de venta:{' '}
                                <strong className="font-bold text-[#0f2342]">
                                  {Math.round(priceStats.saleAveragePrice).toLocaleString('es-ES')} €
                                </strong>
                              </>
                            )}
                          </p>
                        )}
                      </div>
                    );
                  }
                  return null;
                })()}
                {appliedHasDirectLookup ? (
                  <p className="text-[12px] font-semibold text-[#0073b7]">
                    (Se omitieron los filtros para encontrar directamente el anuncio)
                    {' · '}
                    <button
                      type="button"
                      onClick={() => {
                        const cleared: FilterState = {
                          ...appliedFilters,
                          phoneQuery: '',
                          referenceQuery: '',
                        };
                        setDraftFilters((prev) => ({
                          ...prev,
                          phoneQuery: '',
                          referenceQuery: '',
                        }));
                        setAppliedFilters(cleared);
                        if (accountData) {
                          updateAccountData((prev) => ({
                            ...prev,
                            lastFilters: cleared,
                          }));
                        }
                      }}
                      className="font-bold text-[#ff4d36] underline-offset-2 hover:underline"
                    >
                      Quitar búsqueda
                    </button>
                  </p>
                ) : catalogInfoVisible ? (
                  <p className="text-[12px] font-semibold text-[#64748b]">
                    (Tras aplicar tus filtros preferidos)
                  </p>
                ) : null}
              </div>
              )}

              {catalogDisplayMode === 'map' ? (
                <ListingsMapView
                  listings={visibleListings}
                  priceStats={priceStats}
                  favoriteIds={lists.favorites}
                  initialFocusListingId={mapFocusListingId}
                  initialDrawMode={openMapDrawMode}
                  onClearInitialFocus={() => setMapFocusListingId(null)}
                  onToggleFavorite={handleToggleFavorite}
                  onOpenFullListing={(listing) => setMapModalListingId(listing.id)}
                  onSwitchToList={() => {
                    setOpenMapDrawMode(false);
                    setCatalogDisplayMode('list');
                  }}
                  onOpenDrawTour={() => {
                    const tour = findExtendedTourById(MAP_DRAW_TOUR_ID);
                    if (tour) setActiveExtendedTour(tour);
                  }}
                />
              ) : visibleListings.length === 0 ? (
                <div className="rounded-xl border border-[#dce3ec] bg-white p-10 text-center">
                  <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
                    {isPublishedToday(appliedFilters.publicationDateFrom) &&
                    isPublishedToday(appliedFilters.publicationDateTo)
                      ? 'Todavía no hay anuncios nuevos de hoy'
                      : 'No hay anuncios con estos filtros'}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#5c6f84]">
                    {isPublishedToday(appliedFilters.publicationDateFrom) &&
                    isPublishedToday(appliedFilters.publicationDateTo)
                      ? 'Cuando entren anuncios con la fecha de hoy aparecerán aquí marcados como NUEVO. Puedes ampliar el rango de fechas o limpiar filtros.'
                      : 'Prueba a ampliar el rango de fechas, el precio o cambiar de zona. Recuerda que los anuncios descartados, no disponibles, alquilados o contactados se guardan en Mi cuenta.'}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {alertSettings.enabled && (
                      <button
                        type="button"
                        data-testid="empty-results-create-alert-btn"
                        onClick={() =>
                          handleCreateAlert({
                            filters: appliedFilters,
                            selectedOperations: appliedOperations,
                            selectedPropertyTypes: appliedPropertyTypes,
                          })
                        }
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0f2342] px-5 text-sm font-extrabold text-white hover:bg-[#1a345d]"
                      >
                        <Bell className="h-4 w-4" aria-hidden="true" />
                        <span>Crear alerta por correo con estos filtros</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="h-10 rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white hover:bg-[#e63e28]"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                </div>
              ) : catalogDisplayMode === 'list3' ? (
                <div className="space-y-3" data-testid="catalog-list3-container">
                  {visibleListings.slice(0, visibleCount).map((listing, idx) => (
                    <Fragment key={listing.id}>
                      <ListingList3Card
                        listing={listing}
                        isFavorite={lists.favorites.includes(listing.id)}
                        canViewContact={canViewPremiumFeatures}
                        isPortalHidden={
                          !canViewPremiumFeatures &&
                          !unlockedListingIds.includes(listing.id)
                        }
                        onToggleFavorite={handleToggleFavorite}
                        onOpenListingMap={(targetListing) => setMiniMapListingId(targetListing.id)}
                        onOpenRoutePlanner={handleOpenRoutePlannerForListing}
                        onOpenPhotos={handleOpenPhotos}
                        onOpenContact={handleOpenContact}
                        onOpenWhatsApp={handleOpenWhatsApp}
                        onOpenFullSheet={(targetListing) => {
                          handleOpenListingFullSheet(targetListing);
                        }}
                        onOpenMortgage={() => {
                          setCurrentView('hipoteca');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        nearbyDistanceKm={nearbyDistanceMap.get(listing.id) ?? null}
                      />
                      {!recommendedBannerDismissed &&
                        (() => {
                          const renderedLen = Math.min(visibleListings.length, visibleCount);
                          const slotNumber = getAgencyAdSlotAfterListing(
                            idx,
                            renderedLen,
                            agencyAdsSettings
                          );
                          if (slotNumber === null) return null;
                          const adSlot = resolveAgencyAdSlot(
                            slotNumber,
                            agencyMicrosites,
                            agencyAdsSettings
                          );
                          if (!adSlot) return null;
                          return (
                            <RecommendedAgencyBanner
                              agency={adSlot.agency}
                              variant={adSlot.variant}
                              onOpenMicrosite={(slug) => openAgencyMicrosite(slug)}
                              onDismiss={handleDismissRecommendedBanner}
                            />
                          );
                        })()}
                    </Fragment>
                  ))}
                  <MarketDistrictSummary
                    listings={visibleListings}
                    onSelectDistrict={(district) => {
                      const nextFilters: FilterState = {
                        ...appliedFilters,
                        neighborhoods: [district],
                      };
                      setDraftFilters(nextFilters);
                      setAppliedFilters(nextFilters);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenMortgage={() => {
                      setCurrentView('hipoteca');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenValuation={() => {
                      setCurrentView('valora-tu-casa');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              ) : (
                <div className={catalogDisplayMode === 'list2' ? 'space-y-2' : 'space-y-3'}>
                  {catalogDisplayMode === 'list2' && (
                    <div
                      data-tour="catalog-list2-header"
                      aria-hidden="true"
                      className="hidden rounded-lg border border-[#d8e0ea] bg-[#0f2342] px-3.5 py-2 text-[10px] font-extrabold tracking-wide text-white uppercase lg:grid lg:grid-cols-[118px_138px_minmax(0,1fr)_126px_152px] lg:gap-2.5"
                    >
                      <span>Fecha / Foto</span>
                      <span>Contacto</span>
                      <span>Inmueble y zona</span>
                      <span>Precio / Msjs</span>
                      <span>Estado</span>
                    </div>
                  )}
                  {visibleListings.slice(0, visibleCount).map((listing, index) => (
                    <Fragment key={listing.id}>
                    <ListingCard
                      listing={listing}
                      layoutVariant={catalogDisplayMode === 'list2' ? 'compact-row' : 'default'}
                      isFavorite={lists.favorites.includes(listing.id)}
                      isContacted={lists.contacted.includes(listing.id)}
                      isNoAnswer={noAnswerIds.includes(listing.id)}
                      isDiscarded={lists.discarded.includes(listing.id)}
                      isUnavailable={lists.unavailable.includes(listing.id)}
                      isRejected={rejectedIds.includes(listing.id)}
                      isRented={lists.rented.includes(listing.id)}
                      note={lists.notes[listing.id]}
                      onSaveNote={handleSaveNote}
                      onToggleFavorite={handleToggleFavorite}
                      onToggleCategory={handleToggleCategory}
                      onToggleNoAnswer={handleToggleNoAnswer}
                      onToggleRejected={handleToggleRejected}
                      onOpenContact={handleOpenContact}
                      onOpenWhatsApp={handleOpenWhatsApp}
                      onOpenTelegram={handleOpenTelegram}
                      onOpenPhotos={handleOpenPhotos}
                      onOpenDescription={handleOpenDescription}
                      onReportRented={handleReportRented}
                      ownerAdsCount={
                        ownerAdCounts.get(normalizePhoneDigits(listing.phoneFull)) || 1
                      }
                      onFilterByPhone={handleFilterByOwnerPhone}
                      averagePrice={
                        isSaleListing(listing)
                          ? priceStats.saleAveragePrice
                          : listing.type === 'Habitación'
                          ? priceStats.roomAveragePrice
                          : priceStats.rentalAveragePrice
                      }
                      sketchImageUrl={sketchMap.get(listing.id)?.src}
                      sketchFlipped={sketchMap.get(listing.id)?.flipped}
                      photoButtonVariant={index % 2 === 1 ? 'orange' : 'navy'}
                      sentWhatsAppMessage={lists.whatsappMessages?.[listing.id]}
                      sentWhatsAppAt={lists.whatsappSentAt?.[listing.id]}
                      currentUserName={accountData?.profile.displayName || user?.displayName || ''}
                      isCaptadorMode={accountData?.profile.role === 'captador'}
                      requiresUpgrade={
                        isFreemiumRestricted &&
                        !unlockedListingIds.includes(listing.id)
                      }
                      hidePortalInfo={
                        !canViewPremiumFeatures &&
                        !unlockedListingIds.includes(listing.id)
                      }
                      showRentalGuides={Boolean(
                        accountData &&
                          (effectiveIsAdmin ||
                            (accountData.profile.plan === 'premium' &&
                              !previewAsFreemium))
                      )}
                      onOpenRentalGuide={(id, ctx) => openRentalGuide(id, ctx)}
                      onLockedGuideClick={(id, ctx) => openRentalGuide(id, ctx)}
                      showBuyButton={
                        !accountData || isAdmin || isFreemiumRestricted
                      }
                      isUnlockedIndividually={unlockedListingIds.includes(listing.id)}
                      isInCart={cartKeySet.has(buildSingleListingCartKey(listing.id))}
                      unlockCredits={unlockCredits}
                      creditsEnabled={creditsEnabled}
                      singleListingPrice={formatEur(
                        STORE_PRODUCTS.single_listing.price
                      )}
                      onAddListingToCart={handleAddListingToCart}
                      canClaimFreeWelcome={
                        canClaimFreeWelcome &&
                        !unlockedListingIds.includes(listing.id)
                      }
                      onClaimFreeWelcome={handleClaimFreeWelcome}
                      onUseUnlockCredit={
                        creditsEnabled ? handleUseUnlockCredit : undefined
                      }
                      onSelectAccessPass={handleSelectAccessPass}
                      onBuyCreditPack={
                        creditsEnabled ? handleBuyCreditPack : undefined
                      }
                      showAddedAt={showAddedAtInfo}
                      verification={listingVerifications[listing.id] || null}
                      canViewVerificationProof={canViewVerificationProof(listing.id)}
                      onOpenVerificationProof={(targetListing, verif) => {
                        if (!ensureSignedIn()) return;
                        setProofModalState({
                          open: true,
                          verification: verif,
                          listingTitle: `${formatRastreaReference(targetListing)} · ${targetListing.neighborhood || targetListing.city}`,
                        });
                      }}
                      onLockedVerificationClick={(targetListing) => {
                        if (!ensureSignedIn()) return;
                        setUpgradeTargetListing(targetListing);
                        setUpgradeReason('verification_proof');
                        setUpgradeModalOpen(true);
                      }}
                      scheduledVisit={visitsByListingId[listing.id] || null}
                      onScheduleVisit={handleOpenScheduleVisit}
                      onVerifyListing={
                        canAccessVerifier ? handleStartQuickVerifyFromCard : undefined
                      }
                      showStreetNumber={canViewPremiumFeatures}
                      onOpenListingMap={(targetListing) => setMiniMapListingId(targetListing.id)}
                      onOpenRoutePlanner={handleOpenRoutePlannerForListing}
                      onLockedStreetNumberClick={(targetListing) => {
                        if (!ensureSignedIn()) return;
                        setUpgradeTargetListing(targetListing);
                        setUpgradeReason('contact');
                        setUpgradeModalOpen(true);
                      }}
                      onOpenHelp={() => openTourFor('anuncio', false)}
                      communitySummary={
                        communitySummaryByListingId.get(listing.id) ||
                        getListingReportSummary(
                          listing.id,
                          communityReports,
                          currentReporterHash
                        )
                      }
                      onOpenCommunityReports={(target) => setCommunityModalListing(target)}
                      nearbyDistanceKm={nearbyFilter ? nearbyDistanceMap.get(listing.id) ?? null : null}
                      queMeDiraWidget={(() => {
                        const isCaptadorUser = accountData?.profile.role === 'captador';
                        const rawSubType = getListingSubTypeLabel(listing);
                        const op = getListingOperationLabel(listing);
                        const subType = isCaptadorUser ? 'Captación' : rawSubType;
                        const propCategory = isCaptadorUser
                          ? 'captador'
                          : resolveQueMeDiraPropertyCategory(rawSubType, op);
                        const listingQuestions = getQuestionsForPropertyCategory(
                          allQmdQuestions,
                          propCategory,
                          subType
                        );
                        return (
                          <QueMeDiraListingWidget
                            listingId={listing.id}
                            listingRef={formatRastreaReference(listing)}
                            listingTitle={`${listing.neighborhood || listing.city} · ${listing.price} €`}
                            listingCity={listing.city || listing.province || ''}
                            listingNeighborhood={listing.neighborhood || ''}
                            listingDaysAgo={listing.daysAgo}
                            listingPrice={listing.price}
                            listingPreviousPrice={listing.previousPrice}
                            propertyCategory={propCategory}
                            propertySubType={subType}
                            operation={op}
                            questions={listingQuestions}
                            userState={qmdUserState}
                            availableRas={rasSummary.availableRas}
                            existingBet={qmdUserState.betsByListingId[listing.id] || null}
                            onSetEnabled={handleSetQmdEnabled}
                            onPlaceBet={handlePlaceQmdBet}
                            onResolveBet={handleResolveQmdBet}
                            onOpenFullGame={() => {
                              setCurrentView('que-me-dira');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          />
                        );
                      })()}
                      isHiddenAgency={isListingHiddenAgency(listing, hiddenAgencyState)}
                      onToggleHiddenAgency={handleToggleHiddenAgency}
                      canUploadListingPhotos={canAccessVerifier}
                      uploadedPhotosCount={
                        (localProofsByListing[listing.id] || []).filter(
                          (p) => p.kind === 'foto_inmueble'
                        ).length
                      }
                      onOpenUploadListingPhotos={(target) => setUploadPhotosListing(target)}
                    />
                    {!recommendedBannerDismissed &&
                      (() => {
                        const renderedLen = Math.min(visibleListings.length, visibleCount);
                        const slotNumber = getAgencyAdSlotAfterListing(
                          index,
                          renderedLen,
                          agencyAdsSettings
                        );
                        if (slotNumber === null) return null;
                        const adSlot = resolveAgencyAdSlot(
                          slotNumber,
                          agencyMicrosites,
                          agencyAdsSettings
                        );
                        if (!adSlot) return null;
                        return (
                          <RecommendedAgencyBanner
                            agency={adSlot.agency}
                            variant={adSlot.variant}
                            onOpenMicrosite={(slug) => openAgencyMicrosite(slug)}
                            onDismiss={handleDismissRecommendedBanner}
                          />
                        );
                      })()}
                    </Fragment>
                  ))}
                  {visibleListings.length > visibleCount && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + 30)}
                        className="h-11 rounded-lg border border-[#cfd6df] bg-white px-6 text-sm font-bold text-[#0f2342] transition-colors hover:bg-slate-50"
                      >
                        Cargar más anuncios (quedan{' '}
                        {visibleListings.length - visibleCount})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className={currentView === 'facturas' ? 'mx-auto max-w-5xl' : 'mx-auto max-w-4xl'}>
            <AccountViews
              view={currentView}
              allListings={catalogListings}
              accountData={
                currentView === 'facturas'
                  ? { ...accountData, invoices: displayInvoices }
                  : accountData
              }
              driveToken={driveToken}
              onConnectDrive={handleConnectDrive}
              onDriveAuthExpired={handleDriveAuthExpired}
              onRestoreBackup={handleRestoreBackup}
              onUpdateProfile={handleUpdateProfile}
              onAddSupportMessage={handleAddSupportMessage}
              onToggleFavorite={handleToggleFavorite}
              onToggleCategory={handleToggleCategory}
              onRestoreListing={handleRestoreListing}
              noAnswerIds={noAnswerIds}
              onToggleNoAnswer={handleToggleNoAnswer}
              onRestoreNoAnswer={handleRestoreNoAnswer}
              rejectedIds={rejectedIds}
              onToggleRejected={handleToggleRejected}
              onRestoreRejected={handleRestoreRejected}
              onOpenContact={handleOpenContact}
              onOpenWhatsApp={handleOpenWhatsApp}
              onOpenTelegram={handleOpenTelegram}
              onOpenPhotos={handleOpenPhotos}
              onOpenDescription={handleOpenDescription}
              onReportRented={handleReportRented}
              onBackToSearch={() => setCurrentView('buscar')}
              onNotify={(msg) => showToast({ message: msg })}
              syncConfig={syncConfig}
              bundledCount={PROPERTY_LISTINGS.length}
              isSyncing={isSyncing}
              onSyncFromUrl={(url, autoSyncEnabled, intervalMinutes) =>
                performSync(url, {
                  silent: false,
                  autoSyncEnabled,
                  intervalMinutes,
                })
              }
              onUpdateAutoSync={handleUpdateAutoSync}
              onImportCsvFile={handleImportCsvFile}
              onResetToBundled={handleResetToBundled}
              onPayInvoice={handlePayInvoice}
              onOpenFacturas={() => {
                setCurrentView('facturas');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              queMeDiraGameOptions={qmdUserState.gameOptions}
              queMeDiraEnabled={qmdUserState.enabled}
              onUpdateQueMeDiraGameOptions={handleUpdateQmdGameOptions}
              onToggleQueMeDiraEnabled={handleSetQmdEnabled}
              onOpenQueMeDiraView={() => {
                setCurrentView('que-me-dira');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              isAdmin={effectiveIsAdmin}
              canEditRoleAndPlan={isAdmin}
              requiresUpgrade={isFreemiumRestricted}
              showAddedAtInfo={showAddedAtInfo}
              promoPressureLevel={promoPressureLevel}
              onChangePromoPressureLevel={handleChangePromoPressureLevel}
              onSendTestPromoMessage={() => setTestPromoTrigger((n) => n + 1)}
              onPreviewFreemium={() => {
                setPreviewAsClient(true);
                setPreviewAsFreemium(true);
                setCurrentView('buscar');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                showToast({
                  message:
                    'Modo prueba Freemium activado: ya puedes comprobar la frecuencia de los mensajes.',
                });
              }}
              verifications={listingVerifications}
              canViewVerificationProof={canViewVerificationProof}
              onOpenVerificationProof={(targetListing, verif) => {
                if (!ensureSignedIn()) return;
                setProofModalState({
                  open: true,
                  verification: verif,
                  listingTitle: `${formatRastreaReference(targetListing)} · ${targetListing.neighborhood || targetListing.city}`,
                });
              }}
              onLockedVerificationClick={(targetListing) => {
                if (!ensureSignedIn()) return;
                setUpgradeTargetListing(targetListing);
                setUpgradeReason('verification_proof');
                setUpgradeModalOpen(true);
              }}
              visitsByListingId={visitsByListingId}
              onScheduleVisit={handleOpenScheduleVisit}
              onOpenRentalGuide={(id, ctx) => openRentalGuide(id, ctx)}
              onLockedGuideClick={(id, ctx) => openRentalGuide(id, ctx)}
              onAddListingToCart={handleAddListingToCart}
              onSelectAccessPass={handleSelectAccessPass}
              onCancelDeferredInvoice={handleRequestCancelDeferredInvoice}
              onOpenHelp={() => openTourFor('cuenta', false)}
              onOpenListingHelp={() => openTourFor('anuncio', false)}
              onOpenSolvencyCertificate={() => {
                setCurrentView('certificado');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateView={(target) => {
                setCurrentView(target);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              privacyCounts={{
                chats: Object.keys(accountData.whatsappMessages || {}).length,
                favorites: accountData.favorites.length,
                savedFilters: savedFilters.length,
                activeAlerts: userAlerts.filter((a) => a.active).length,
                visits: Object.keys(visitsByListingId || {}).length,
                activeProcedures: userProcedures.filter(
                  (p) => p.status !== 'completado'
                ).length,
                tickets:
                  localTickets.length +
                  (accountData.supportMessages?.length ?? 0),
              }}
              showBuyButton={
                !accountData || isAdmin || isFreemiumRestricted
              }
              contactRouting={(() => {
                const role = accountData.profile.role;
                const selfEmail = (accountData.profile.email || '').trim().toLowerCase();
                const findSuperior = () => {
                  const candidateIds = [
                    accountData.profile.parentId,
                    accountData.profile.distributorId,
                  ].filter(Boolean) as string[];
                  for (const cid of candidateIds) {
                    const match = crmDirectory.find(
                      (u) =>
                        u.uid === cid &&
                        u.email &&
                        u.email.trim().toLowerCase() !== selfEmail
                    );
                    if (match) return match;
                  }
                  if (role === 'verificador' || role === 'captador') {
                    return (
                      crmDirectory.find(
                        (u) =>
                          u.role === 'distribuidor' &&
                          u.email &&
                          u.email.trim().toLowerCase() !== selfEmail
                      ) || null
                    );
                  }
                  return null;
                };

                if (role === 'distribuidor') {
                  return {
                    toEmail: ADMIN_CONTACT_EMAIL,
                    toLabel: 'Admin (Central)',
                    note: 'Como Distribuidor, solo puedes contactar con el correo del Administrador.',
                  };
                }
                if (role === 'afiliado') {
                  const superior = findSuperior();
                  if (
                    superior &&
                    superior.email.trim().toLowerCase() !==
                      ADMIN_CONTACT_EMAIL.toLowerCase()
                  ) {
                    return {
                      toEmail: superior.email,
                      toLabel: `${superior.displayName} (${USER_ROLE_LABELS[superior.role]})`,
                      ccEmail: ADMIN_CONTACT_EMAIL,
                      note: 'Como Afiliado, tu mensaje se dirige a tu superior con copia automática al Administrador.',
                    };
                  }
                  return {
                    toEmail: ADMIN_CONTACT_EMAIL,
                    toLabel: 'Admin (Central)',
                    note: 'Como Afiliado, aún no tienes superior distinto asignado: el mensaje se envía al Administrador.',
                  };
                }
                if (role === 'verificador' || role === 'captador') {
                  const superior = findSuperior();
                  const roleLabel =
                    role === 'captador' ? 'Captador' : 'Verificador';
                  if (
                    superior &&
                    superior.email.trim().toLowerCase() !==
                      ADMIN_CONTACT_EMAIL.toLowerCase()
                  ) {
                    return {
                      toEmail: superior.email,
                      toLabel: `${superior.displayName} (${USER_ROLE_LABELS[superior.role]})`,
                      ccEmail: ADMIN_CONTACT_EMAIL,
                      note: `Como ${roleLabel}, solo puedes contactar con tu superior (Distribuidor), con copia al Administrador.`,
                    };
                  }
                  return {
                    toEmail: ADMIN_CONTACT_EMAIL,
                    toLabel: 'Admin (Central)',
                    note: `Como ${roleLabel} sin distribuidor asignado, el mensaje se dirige al Administrador.`,
                  };
                }
                if (role === 'central') {
                  return {
                    toEmail: ADMIN_CONTACT_EMAIL,
                    toLabel: 'Admin (Central)',
                    note: 'Como Administrador puedes dar de alta a cualquier usuario con la categoría que elijas desde el CRM.',
                  };
                }
                return {
                  toEmail: ADMIN_CONTACT_EMAIL,
                  toLabel: 'Admin (Central)',
                  note: 'Como Cliente (Freemium o Premium), solo puedes contactar con el Administrador.',
                };
              })()}
            />
          </div>
        )}
      </main>
        </>
      )}

      {/* Entra en RASTREA PISOS / Crea tu cuenta Modal matching both screenshots */}
      <AuthModal
        open={authModalOpen}
        mode={authModalMode}
        onModeChange={setAuthModalMode}
        onClose={() => {
          setAuthError(null);
          setAuthModalOpen(false);
        }}
        onGoogleSignIn={handleGoogleSignIn}
        onCancelGoogleSignIn={handleCancelGoogleSignIn}
        onEmailSignIn={handleEmailSignIn}
        onEmailSignUp={handleEmailSignUp}
        onResetPassword={async (resetEmail) => {
          try {
            await requestPasswordReset(resetEmail);
          } catch (err) {
            throw new Error(translateAuthError(err));
          }
        }}
        isBusy={isAuthBusy}
        errorMessage={authError}
        onClearError={() => setAuthError(null)}
      />

      {/* Full Listing Modal opened from the Map preview card (z-[45] so action modals z-50 stack above it) */}
      {mapModalListing && (
        <MapListingModal
          listing={mapModalListing}
          averagePrice={
            isSaleListing(mapModalListing)
              ? priceStats.saleAveragePrice
              : mapModalListing.type === 'Habitación'
              ? priceStats.roomAveragePrice
              : priceStats.rentalAveragePrice
          }
          sketchImageUrl={sketchMap.get(mapModalListing.id)?.src}
          sketchFlipped={sketchMap.get(mapModalListing.id)?.flipped}
          isFavorite={lists.favorites.includes(mapModalListing.id)}
          isContacted={lists.contacted.includes(mapModalListing.id)}
          isNoAnswer={noAnswerIds.includes(mapModalListing.id)}
          isDiscarded={lists.discarded.includes(mapModalListing.id)}
          isUnavailable={lists.unavailable.includes(mapModalListing.id)}
          isRejected={rejectedIds.includes(mapModalListing.id)}
          isRented={lists.rented.includes(mapModalListing.id)}
          ownerAdsCount={
            ownerAdCounts.get(normalizePhoneDigits(mapModalListing.phoneFull)) || 1
          }
          requiresUpgrade={
            isFreemiumRestricted &&
            !unlockedListingIds.includes(mapModalListing.id)
          }
          hidePortalInfo={
            !canViewPremiumFeatures &&
            !unlockedListingIds.includes(mapModalListing.id)
          }
          showBuyButton={!accountData || isAdmin || isFreemiumRestricted}
          isUnlockedIndividually={unlockedListingIds.includes(mapModalListing.id)}
          isInCart={cartKeySet.has(buildSingleListingCartKey(mapModalListing.id))}
          singleListingPrice={formatEur(STORE_PRODUCTS.single_listing.price)}
          canClaimFreeWelcome={
            canClaimFreeWelcome &&
            !unlockedListingIds.includes(mapModalListing.id)
          }
          showStreetNumber={canViewPremiumFeatures}
          showAddedAt={showAddedAtInfo}
          onClose={() => setMapModalListingId(null)}
          onToggleFavorite={handleToggleFavorite}
          onToggleCategory={handleToggleCategory}
          onToggleNoAnswer={handleToggleNoAnswer}
          onToggleRejected={handleToggleRejected}
          onReportRented={handleReportRented}
          onOpenContact={handleOpenContact}
          onOpenWhatsApp={handleOpenWhatsApp}
          onOpenTelegram={handleOpenTelegram}
          onOpenPhotos={handleOpenPhotos}
          onOpenDescription={handleOpenDescription}
          onScheduleVisit={handleOpenScheduleVisit}
          onOpenListingMap={(targetListing) => setMiniMapListingId(targetListing.id)}
          onLockedStreetNumberClick={(targetListing) => {
            if (!ensureSignedIn()) return;
            setUpgradeTargetListing(targetListing);
            setUpgradeReason('contact');
            setUpgradeModalOpen(true);
          }}
          onAddListingToCart={handleAddListingToCart}
          onClaimFreeWelcome={handleClaimFreeWelcome}
          onOpenOffers={() => {
            setUpgradeTargetListing(mapModalListing);
            setUpgradeReason('contact');
            setUpgradeModalOpen(true);
          }}
          onOpenHelp={() => openTourFor('anuncio', false)}
          renderFullCard={() => (
            <ListingCard
              listing={mapModalListing}
              isFavorite={lists.favorites.includes(mapModalListing.id)}
              isContacted={lists.contacted.includes(mapModalListing.id)}
              isNoAnswer={noAnswerIds.includes(mapModalListing.id)}
              isDiscarded={lists.discarded.includes(mapModalListing.id)}
              isUnavailable={lists.unavailable.includes(mapModalListing.id)}
              isRejected={rejectedIds.includes(mapModalListing.id)}
              isRented={lists.rented.includes(mapModalListing.id)}
              note={lists.notes[mapModalListing.id]}
              onToggleFavorite={handleToggleFavorite}
              onToggleCategory={handleToggleCategory}
              onToggleNoAnswer={handleToggleNoAnswer}
              onToggleRejected={handleToggleRejected}
              onOpenContact={handleOpenContact}
              onOpenWhatsApp={handleOpenWhatsApp}
              onOpenTelegram={handleOpenTelegram}
              onOpenPhotos={handleOpenPhotos}
              onOpenDescription={handleOpenDescription}
              onReportRented={handleReportRented}
              ownerAdsCount={
                ownerAdCounts.get(normalizePhoneDigits(mapModalListing.phoneFull)) || 1
              }
              onFilterByPhone={handleFilterByOwnerPhone}
              averagePrice={
                isSaleListing(mapModalListing)
                  ? priceStats.saleAveragePrice
                  : mapModalListing.type === 'Habitación'
                  ? priceStats.roomAveragePrice
                  : priceStats.rentalAveragePrice
              }
              sketchImageUrl={sketchMap.get(mapModalListing.id)?.src}
              sketchFlipped={sketchMap.get(mapModalListing.id)?.flipped}
              photoButtonVariant="navy"
              sentWhatsAppMessage={lists.whatsappMessages?.[mapModalListing.id]}
              sentWhatsAppAt={lists.whatsappSentAt?.[mapModalListing.id]}
              currentUserName={accountData?.profile.displayName || user?.displayName || ''}
              requiresUpgrade={
                isFreemiumRestricted &&
                !unlockedListingIds.includes(mapModalListing.id)
              }
              hidePortalInfo={
                !canViewPremiumFeatures &&
                !unlockedListingIds.includes(mapModalListing.id)
              }
              showRentalGuides={Boolean(
                accountData &&
                  (effectiveIsAdmin ||
                    (accountData.profile.plan === 'premium' &&
                      !previewAsFreemium))
              )}
              onOpenRentalGuide={(id, ctx) => openRentalGuide(id, ctx)}
              onLockedGuideClick={(id, ctx) => openRentalGuide(id, ctx)}
              showBuyButton={
                !accountData || isAdmin || isFreemiumRestricted
              }
              isUnlockedIndividually={unlockedListingIds.includes(mapModalListing.id)}
              isInCart={cartKeySet.has(buildSingleListingCartKey(mapModalListing.id))}
              unlockCredits={unlockCredits}
              creditsEnabled={creditsEnabled}
              singleListingPrice={formatEur(STORE_PRODUCTS.single_listing.price)}
              onAddListingToCart={handleAddListingToCart}
              canClaimFreeWelcome={
                canClaimFreeWelcome &&
                !unlockedListingIds.includes(mapModalListing.id)
              }
              onClaimFreeWelcome={handleClaimFreeWelcome}
              onUseUnlockCredit={
                creditsEnabled ? handleUseUnlockCredit : undefined
              }
              onSelectAccessPass={handleSelectAccessPass}
              onBuyCreditPack={
                creditsEnabled ? handleBuyCreditPack : undefined
              }
              showAddedAt={showAddedAtInfo}
              verification={listingVerifications[mapModalListing.id] || null}
              canViewVerificationProof={canViewVerificationProof(mapModalListing.id)}
              onOpenVerificationProof={(targetListing, verif) => {
                if (!ensureSignedIn()) return;
                setProofModalState({
                  open: true,
                  verification: verif,
                  listingTitle: `${formatRastreaReference(targetListing)} · ${targetListing.neighborhood || targetListing.city}`,
                });
              }}
              onLockedVerificationClick={(targetListing) => {
                if (!ensureSignedIn()) return;
                setUpgradeTargetListing(targetListing);
                setUpgradeReason('verification_proof');
                setUpgradeModalOpen(true);
              }}
              scheduledVisit={visitsByListingId[mapModalListing.id] || null}
              onScheduleVisit={handleOpenScheduleVisit}
              onVerifyListing={
                canAccessVerifier ? handleStartQuickVerifyFromCard : undefined
              }
              showStreetNumber={canViewPremiumFeatures}
              onOpenListingMap={(targetListing) => setMiniMapListingId(targetListing.id)}
              onOpenRoutePlanner={handleOpenRoutePlannerForListing}
              onLockedStreetNumberClick={(targetListing) => {
                if (!ensureSignedIn()) return;
                setUpgradeTargetListing(targetListing);
                setUpgradeReason('contact');
                setUpgradeModalOpen(true);
              }}
              onOpenHelp={() => openTourFor('anuncio', false)}
              communitySummary={
                communitySummaryByListingId.get(mapModalListing.id) ||
                getListingReportSummary(
                  mapModalListing.id,
                  communityReports,
                  currentReporterHash
                )
              }
              onOpenCommunityReports={(target) => setCommunityModalListing(target)}
              isHiddenAgency={isListingHiddenAgency(mapModalListing, hiddenAgencyState)}
              onToggleHiddenAgency={handleToggleHiddenAgency}
            />
          )}
        />
      )}

      {/* Listing Mini-Map Modal ("cajita" opened from Ver mapa next to address) */}
      <ListingMiniMapModal
        listing={miniMapListing}
        showStreetNumber={canViewPremiumFeatures}
        onClose={() => setMiniMapListingId(null)}
        onOpenFullMap={(targetListing) => {
          setMapModalListingId(null);
          setMapFocusListingId(targetListing.id);
          setCatalogDisplayMode('map');
          setCurrentView('buscar');
        }}
        onUpgradeClick={() => {
          if (!ensureSignedIn()) return;
          if (miniMapListing) setUpgradeTargetListing(miniMapListing);
          setUpgradeReason('contact');
          setUpgradeModalOpen(true);
        }}
      />

      {/* Contact Modal */}
      <ContactModal
        listing={contactListing}
        initialNote={
          contactListing ? lists.notes[contactListing.id] || '' : ''
        }
        isAlreadyContacted={
          contactListing ? lists.contacted.includes(contactListing.id) : false
        }
        canOpenOriginalAd={
          contactListing
            ? canViewPremiumFeatures || unlockedListingIds.includes(contactListing.id)
            : false
        }
        onLockedOriginalAdClick={(target) => {
          setContactListing(null);
          handleOpenPhotos(target);
        }}
        onClose={() => setContactListing(null)}
        onSaveContact={handleSaveContact}
      />

      {/* WhatsApp Chat Modal */}
      <WhatsAppModal
        listing={whatsappListing}
        userDisplayName={
          accountData?.profile.displayName || user?.displayName || ''
        }
        userRole={accountData?.profile.role}
        initialChannel={chatChannel}
        onClose={() => setWhatsappListing(null)}
        onMarkContacted={handleWhatsAppSent}
      />

      {/* Description Modal */}
      <DescriptionModal
        listing={descriptionListing}
        verification={
          descriptionListing
            ? listingVerifications[descriptionListing.id] || null
            : null
        }
        onClose={() => setDescriptionListing(null)}
        canOpenOriginalAd={
          descriptionListing
            ? canViewPremiumFeatures || unlockedListingIds.includes(descriptionListing.id)
            : false
        }
        onLockedOriginalAdClick={(target) => {
          setDescriptionListing(null);
          handleOpenPhotos(target);
        }}
        onOpenWhatsApp={handleOpenWhatsApp}
        onOpenTelegram={handleOpenTelegram}
      />

      {/* Interactive Contextual Help & Full Walkthrough */}
      <GuidedTourModal
        open={tourOpen}
        tourUserId={tourUserId}
        initialTourId={tourInitialTourId}
        initialFullMode={tourFullMode}
        initialStepIndex={tourInitialStep}
        startMinimized={tourStartMinimized}
        plan={
          !user || !accountData
            ? 'guest'
            : isFreemiumRestricted
            ? 'freemium'
            : 'premium'
        }
        role={resolveTourRole({
          isAuthenticated: Boolean(user && accountData),
          isEffectiveAdmin: effectiveIsAdmin,
          role: accountData?.profile.role,
          plan: accountData?.profile.plan,
          isFreemiumRestricted,
        })}
        isAuthenticated={Boolean(user && accountData)}
        freeWelcomeAvailable={canClaimFreeWelcome}
        canAccessVerifier={canAccessVerifier}
        canAccessCrm={canAccessCrm}
        unlockCredits={unlockCredits}
        creditsEnabled={creditsEnabled}
        prices={tourPrices}
        listLayout={catalogDisplayMode === 'list3' ? 'list' : catalogDisplayMode}
        filterSignals={
          {
            operation: draftOperations.join('|'),
            propertyType: draftPropertyTypes.join('|'),
            province: draftFilters.provinces.join('|'),
            city: draftFilters.cities.join('|'),
            neighborhood: draftFilters.neighborhoods.join('|'),
            price: `${draftFilters.minPrice}|${draftFilters.maxPrice}`,
            date: `${draftFilters.publicationDateFrom}|${draftFilters.publicationDateTo}`,
            hideStatus: `${draftFilters.hideContacted}|${draftHideNoAnswer}|${draftFilters.hideDiscarded}|${draftFilters.hideUnavailable}|${draftHideRejected}|${Boolean(draftFilters.hideHiddenAgencies)}|${draftFilters.onlyFavorites}`,
            verification: `${Boolean(draftFilters.onlyVerified)}|${Boolean(draftFilters.onlyWhatsAppContactable)}|${Boolean(draftFilters.onlyOwnerReplies)}`,
            directSearch: `${draftFilters.phoneQuery}|${draftFilters.referenceQuery}|${draftFilters.ownerRepeatFilter}`,
            apply: String(tourApplyCount),
            counts: {
              operation: draftOperations.length,
              propertyType: draftPropertyTypes.length,
              province: draftFilters.provinces.length,
              city: draftFilters.cities.length,
              neighborhood: draftFilters.neighborhoods.length,
            },
          } satisfies TourFilterSignals
        }
        onClose={handleTourClose}
        onNavigate={handleTourNavigate}
        onSetCatalogDisplayMode={setCatalogDisplayMode}
        onSetMobileFiltersOpen={setMobileFiltersOpen}
        onEnsureDesktopFiltersOpen={handleTourEnsureDesktopFiltersOpen}
        onSetCartOpen={setCartDrawerOpen}
        onActiveTourFilterChange={setActiveTourFilterId}
      />

      {/* Protected Verification Proof Modal (paying users + staff only) */}
      <VerificationProofModal
        open={proofModalState.open}
        verification={proofModalState.verification}
        localProofs={
          proofModalState.verification
            ? localProofsByListing[proofModalState.verification.listingId] || []
            : []
        }
        listingTitle={proofModalState.listingTitle}
        onClose={() =>
          setProofModalState({ open: false, verification: null })
        }
      />

      {/* Freemium Upgrade Modal */}
      <UpgradeModal
        open={upgradeModalOpen}
        reason={upgradeReason}
        promoOffer={promoOffer}
        onClose={() => {
          setUpgradeModalOpen(false);
          setUpgradeTargetListing(null);
        }}
        onUpgrade={handleStartPromoUpgrade}
        onAddListingToCart={
          upgradeTargetListing
            ? () => handleAddListingToCart(upgradeTargetListing)
            : undefined
        }
        onSelectSingleListingFallback={() => {
          setUpgradeModalOpen(false);
          setUpgradeTargetListing(null);
          showToast({
            message:
              'Pulsa en el contacto del anuncio que quieras desbloquear por 0,99 €.',
          });
        }}
        onSelectAccessPass={handleSelectAccessPass}
        onSelectVisitConcierge={handleSelectVisitConcierge}
        listingPriceLabel={formatEur(STORE_PRODUCTS.single_listing.price)}
        isListingInCart={
          upgradeTargetListing
            ? cartKeySet.has(buildSingleListingCartKey(upgradeTargetListing.id))
            : false
        }
      />

      {/* Shopping Cart Drawer */}
      <CartDrawer
        open={cartDrawerOpen}
        items={cart}
        creditsEnabled={creditsEnabled}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          if (!ensureSignedIn()) return;
          setCartDrawerOpen(false);
          setCheckoutModalOpen(true);
        }}
        onGoToStore={() => {
          setCurrentView('tienda');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenHelp={() => openTourFor('carrito', false)}
      />

      {/* Checkout / Card Payment Gateway Modal */}
      <CheckoutModal
        open={checkoutModalOpen}
        items={cart}
        profile={accountData?.profile ?? null}
        creditsEnabled={creditsEnabled}
        onClose={() => setCheckoutModalOpen(false)}
        onCompleteSimulatedCheckout={handleCompleteCartCheckout}
        onOpenHelp={() => openTourFor('pago', false)}
      />

      {/* Promotional 10€ Checkout Invoice Modal */}
      {accountData && (
        <InvoiceModal
          invoice={activePromoInvoice}
          mode={promoInvoiceMode}
          profile={accountData.profile}
          autoPrint={promoAutoPrint}
          onAutoPrintHandled={() => setPromoAutoPrint(false)}
          onClose={() => {
            setPromoInvoiceId(null);
            setPromoAutoPrint(false);
          }}
          onSwitchToPay={() => {
            setPromoAutoPrint(false);
            setPromoInvoiceMode('pay');
          }}
          onConfirmPay={(invoiceId, method, billingDetails) => {
            handlePayInvoice(invoiceId, method, billingDetails);
            setPromoAutoPrint(false);
            setPromoInvoiceMode('view');
          }}
        />
      )}

      {/* Confirmation dialog for Ya he contactado / Descartar / No disponible / Alquilado */}
      <ConfirmModal
        open={Boolean(pendingCategoryConfirm)}
        title={
          pendingCategoryConfirm
            ? `${CATEGORY_TO_META[pendingCategoryConfirm.category].confirmTitle} (${formatRastreaReference(pendingCategoryConfirm.listing)})`
            : ''
        }
        description={
          pendingCategoryConfirm?.category === 'contacted' &&
          !appliedFilters.hideContacted
            ? 'Al aceptar se marcará como contactado y se mostrará con fondo gris oscuro para distinguirlo de los anuncios sin gestionar.'
            : 'Al aceptar confirmas que se ocultará de tu listado personalizado y no se mostrará por defecto.'
        }
        helperText={
          pendingCategoryConfirm &&
          CATEGORY_TO_META[pendingCategoryConfirm.category].isAlwaysHidden
            ? '(Los anuncios alquilados siempre se ocultan del listado. Puedes revisarlos o restaurarlos en Mi cuenta → Alquilados.)'
            : pendingCategoryConfirm?.category === 'contacted' &&
              !appliedFilters.hideContacted
            ? '(Si quieres ocultarlo más adelante, abre filtros y marca «OCULTAR CONTACTADOS».)'
            : '(Si quieres volverlo a ver abre filtros y pulsa los checks correspondientes a tu elección: Mostrar o NO mostrar.)'
        }
        confirmLabel="SÍ"
        cancelLabel="NO"
        onConfirm={handleConfirmPendingCategory}
        onCancel={() => setPendingCategoryConfirm(null)}
      />

      {/* Confirmation dialog for canceling a pending deferred rent invoice */}
      <ConfirmModal
        open={Boolean(pendingDeferredCancel)}
        title={
          pendingDeferredCancel
            ? `Cancelar pago en diferido (${pendingDeferredCancel.label})`
            : ''
        }
        description={
          pendingDeferredCancel
            ? `Se quitará la factura pendiente de ${formatEur(pendingDeferredCancel.invoice.amount)} correspondiente a este inmueble. No se realizará ningún cargo.`
            : ''
        }
        helperText="Si más adelante reservas este piso con el propietario, podrás volver a activarlo en un clic desde su anuncio."
        confirmLabel="Sí, cancelar diferido"
        cancelLabel="Mantener pendiente"
        tone="danger"
        onConfirm={handleConfirmCancelDeferred}
        onCancel={() => setPendingDeferredCancel(null)}
      />

      {/* Schedule Visit Modal (built-in calendar + 1-click Google Calendar / .ics) */}
      <ScheduleVisitModal
        open={visitModalState.open}
        listing={visitModalState.listing}
        editingVisit={visitModalState.editingVisit}
        existingVisits={visits}
        onClose={() =>
          setVisitModalState({ open: false, listing: null, editingVisit: null })
        }
        onSave={handleSaveVisit}
        onOpenCalendarView={() => {
          setVisitModalState({ open: false, listing: null, editingVisit: null });
          setCurrentView('visitas');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <RentalGuideModal
        guideId={activeRentalGuideId}
        locked={
          !Boolean(
            accountData &&
              (effectiveIsAdmin ||
                (accountData.profile.plan === 'premium' && !previewAsFreemium))
          )
        }
        listingContext={activeRentalGuideContext}
        onChangeGuide={setActiveRentalGuideId}
        onClose={() => {
          setActiveRentalGuideId(null);
          setActiveRentalGuideContext(null);
        }}
        onUpgradeClick={() => {
          setActiveRentalGuideId(null);
          setActiveRentalGuideContext(null);
          setCurrentView('tienda');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Honest motivational conversion banner for Freemium users */}
      <PremiumMotivationBanner
        visible={
          Boolean(isFreemiumRestricted) &&
          currentView === 'buscar' &&
          !upgradeModalOpen &&
          !authModalOpen &&
          !contactListing &&
          !whatsappListing &&
          !promoInvoiceId &&
          !pendingCategoryConfirm &&
          !pendingDeferredCancel &&
          !visitModalState.open &&
          !activeRentalGuideId &&
          !mapModalListing &&
          !qmdIntroModal.open &&
          !qmdPreContactRequest &&
          !premiumOnboardingOpen
        }
        hasToast={Boolean(toast)}
        pressureLevel={promoPressureLevel}
        resetKey={`${previewAsFreemium ? 'preview' : 'real'}:${promoUserKey}`}
        testTrigger={testPromoTrigger}
        listings={catalogListings}
        promoOffer={promoOffer}
        onUpgradeClick={() => {
          setUpgradeReason('contact');
          setUpgradeModalOpen(true);
        }}
      />

      <ExtendedTourModal
        tour={activeExtendedTour}
        onClose={() => setActiveExtendedTour(null)}
        actionLabel={
          activeExtendedTour?.category === 'agency_microsite'
            ? 'Abrir sección en INVERSIMEDIA'
            : undefined
        }
        onAction={(tour) => {
          if (tour.category === 'agency_microsite') {
            setActiveExtendedTour(null);
            openAgencyMicrosite('inversimedia', tour.micrositePageSlug);
          }
        }}
      />

      {/* Floating comic magnifying glass assistant (Lupita) — visible by default, toggleable by Admin */}
      {lupaAiEnabled && (
        <LupaAssistant
          context={{
            provinces,
            cities,
            neighborhoods,
            totalListings: catalogListings.length,
            filteredCount: visibleListings.length,
          }}
          hidden={
            Boolean(activeMicrosite) ||
            cartDrawerOpen ||
            checkoutModalOpen ||
            authModalOpen ||
            upgradeModalOpen ||
            Boolean(activeRentalGuideId) ||
            Boolean(contactListing) ||
            Boolean(whatsappListing) ||
            Boolean(descriptionListing) ||
            Boolean(promoInvoiceId) ||
            Boolean(pendingCategoryConfirm) ||
            Boolean(pendingDeferredCancel) ||
            Boolean(mapModalListing) ||
            Boolean(miniMapListing) ||
            visitModalState.open ||
            tourOpen ||
            proofModalState.open ||
            qmdIntroModal.open ||
            Boolean(qmdPreContactRequest) ||
            premiumOnboardingOpen
          }
          onExecuteAction={handleLupaExecuteAction}
        />
      )}

      <QueMeDiraIntroModal
        open={qmdIntroModal.open}
        mode={qmdIntroModal.mode}
        availableRas={rasSummary.availableRas}
        planLabel={rasSummary.planLabel}
        userDisplayName={accountData?.profile.displayName || user?.displayName || ''}
        onConfirmActivate={handleConfirmQmdActivate}
        onClose={() => setQmdIntroModal((prev) => ({ ...prev, open: false }))}
        onNeverShowAgain={handleNeverShowQmdPromo}
        onOpenFullGame={() => {
          setQmdIntroModal((prev) => ({ ...prev, open: false }));
          setCurrentView('que-me-dira');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {qmdPreContactRequest && (() => {
        const targetListing = qmdPreContactRequest.listing;
        const isCaptadorUser = accountData?.profile.role === 'captador';
        const rawSubType = getListingSubTypeLabel(targetListing);
        const op = getListingOperationLabel(targetListing);
        const subType = isCaptadorUser ? 'Captación' : rawSubType;
        const propCategory = isCaptadorUser
          ? 'captador'
          : resolveQueMeDiraPropertyCategory(rawSubType, op);
        const listingQuestions = getQuestionsForPropertyCategory(
          allQmdQuestions,
          propCategory,
          subType
        );
        return (
          <QueMeDiraPreContactModal
            open
            action={qmdPreContactRequest.action}
            listingId={targetListing.id}
            listingRef={formatRastreaReference(targetListing)}
            listingTitle={`${targetListing.neighborhood || targetListing.city} · ${targetListing.price.toLocaleString('es-ES')} €`}
            listingCity={targetListing.city || targetListing.province || ''}
            listingNeighborhood={targetListing.neighborhood || ''}
            listingDaysAgo={targetListing.daysAgo}
            listingPrice={targetListing.price}
            listingPreviousPrice={targetListing.previousPrice}
            propertyCategory={propCategory}
            propertySubType={subType}
            operation={op}
            questions={listingQuestions}
            userState={qmdUserState}
            availableRas={rasSummary.availableRas}
            existingBet={qmdUserState.betsByListingId[targetListing.id] || null}
            onSetEnabled={handleSetQmdEnabled}
            onPlaceBet={handlePlaceQmdBet}
            onResolveBet={handleResolveQmdBet}
            onOpenFullGame={() => {
              setQmdPreContactRequest(null);
              setCurrentView('que-me-dira');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onProceed={() => proceedAfterQmdPreContact(qmdPreContactRequest)}
            onNeverShowAgain={handleNeverShowQmdPreContact}
            onClose={() => setQmdPreContactRequest(null)}
          />
        );
      })()}

      <ListingPhotosUploadModal
        open={Boolean(uploadPhotosListing)}
        listing={uploadPhotosListing}
        verifierUid={user?.uid || 'verificador'}
        existingPhotos={
          uploadPhotosListing
            ? (localProofsByListing[uploadPhotosListing.id] || []).filter(
                (p) => p.kind === 'foto_inmueble'
              )
            : []
        }
        onClose={() => setUploadPhotosListing(null)}
        onAddPhotos={handleAddUploadedListingPhotos}
        onDeletePhoto={handleDeleteVerificationProof}
      />

      {/* Non-blocking Toast (moves away when the cart drawer is open) */}
      {toast && (
        <div
          role="status"
          className={`fixed z-[80] mx-auto flex max-w-md items-center justify-between gap-4 rounded-xl bg-[#06143d] px-4 py-3 text-sm text-white shadow-xl sm:mx-0 ${
            cartDrawerOpen
              ? 'right-4 bottom-[220px] left-4 sm:right-auto sm:bottom-6 sm:left-4'
              : 'right-4 bottom-4 left-4 sm:right-auto sm:bottom-6 sm:left-4'
          }`}
        >
          <span>{toast.message}</span>
          {toast.actionLabel && (toast.actionView || toast.actionGuideId) && (
            <button
              type="button"
              data-testid="toast-action-btn"
              onClick={() => {
                if (toast.actionGuideId) {
                  openRentalGuide(toast.actionGuideId, null);
                } else if (toast.actionView) {
                  setCurrentView(toast.actionView);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
                setToast(null);
              }}
              className="shrink-0 whitespace-nowrap rounded-lg bg-[#ff4d36] px-2.5 py-1 text-xs font-extrabold text-white transition-colors hover:bg-[#e63e28]"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
      <CommunityReportsModal
        open={Boolean(communityModalListing)}
        listing={communityModalListing}
        summary={
          communityModalListing
            ? getListingReportSummary(
                communityModalListing.id,
                communityReports,
                currentReporterHash
              )
            : null
        }
        onClose={() => setCommunityModalListing(null)}
        onSubmitReport={handleSubmitCommunityReport}
      />

      <PremiumFiltersOnboardingModal
        open={premiumOnboardingOpen}
        draftFilters={draftFilters}
        onChangeFilters={setDraftFilters}
        selectedOperations={draftOperations}
        onChangeOperations={setDraftOperations}
        selectedPropertyTypes={draftPropertyTypes}
        onChangePropertyTypes={setDraftPropertyTypes}
        onResetFilters={handleResetFilters}
        provinces={provinces}
        cities={cities}
        neighborhoods={neighborhoods}
        portals={availablePortals}
        showPortalFilter={canViewPremiumFeatures}
        roomOptions={availableRooms}
        bathroomOptions={availableBathrooms}
        areaRangeOptions={availableAreaRanges}
        featureOptions={availableFeatures}
        availableDates={availableDates}
        favoritesCount={lists.favorites.length}
        repeatedOwnersCount={repeatedOwnersCount}
        facetCounts={facetCounts}
        draftHideNoAnswer={draftHideNoAnswer}
        onDraftHideNoAnswerChange={setDraftHideNoAnswer}
        draftHideRejected={draftHideRejected}
        onDraftHideRejectedChange={setDraftHideRejected}
        nearbyFilter={nearbyFilter}
        nearbyStatus={nearbyStatus}
        nearbyError={nearbyError}
        onRequestNearby={handleRequestNearby}
        onSelectManualNearby={handleSelectManualNearby}
        onChangeNearbyRadius={handleChangeNearbyRadius}
        onClearNearby={handleClearNearby}
        userEmail={user?.email || accountData?.profile.email || ''}
        userDisplayName={accountData?.profile.displayName || user?.displayName || ''}
        alertsAvailable={canUseAlerts}
        onSaveAndApply={handlePremiumOnboardingSave}
        onSkip={handlePremiumOnboardingSkip}
      />

      <RoutePlannerModal
        open={routeModalOpen}
        onClose={() => setRouteModalOpen(false)}
        target={routeTarget}
        listings={unifiedCatalogListings}
      />

      {currentView !== 'inicio' && (
        <footer className="mx-auto mt-8 max-w-6xl border-t border-[#dce3ec] px-4 py-5 text-center text-[11px] leading-relaxed text-[#64748b]">
          <p>
            RastreaPisos es un servicio de información y curación de contactos verificados de
            alquiler; no somos una inmobiliaria con llaves propias ni garantizamos el cierre
            del contrato. Sin renovaciones automáticas: baja inmediata de comunicaciones
            respondiendo <strong className="text-[#0f2342]">BAJA</strong> por WhatsApp.
          </p>
          <div className="mt-4">
            <SocialLinksRow compact align="center" />
          </div>
        </footer>
      )}
    </div>
  );
}
