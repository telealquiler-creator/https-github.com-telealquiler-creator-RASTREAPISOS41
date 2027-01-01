import type { PropertyListing } from '../types';

export interface MortgageInput {
  price: number;
  downPaymentPct: number; // 0..90
  years: number; // 5..40
  annualInterestRate: number; // e.g. 3.0
  isNewBuild: boolean;
  rateType?: 'fijo' | 'variable';
}

export interface MortgageResult {
  price: number;
  downPaymentAmount: number;
  financedPct: number;
  loanAmount: number;
  monthlyPayment: number;
  estimatedTaxesPct: number;
  estimatedTaxesAndFees: number;
  totalInterest: number;
  totalCost: number;
  totalWithFees: number;
  upfrontNeeded: number;
}

export interface AffordabilityInput {
  monthlyBudget: number;
  savings: number;
  years: number;
  annualInterestRate: number;
  isNewBuild: boolean;
}

export interface AffordabilityResult {
  maxPropertyPrice: number;
  maxLoanAmount: number;
  estimatedFees: number;
  estimatedTaxesPct: number;
}

export interface ListingInsightsData {
  pricePerSqm: number | null;
  zoneMedianPricePerSqm: number | null;
  zoneDiffPct: number | null;
  zoneSampleCount: number;
  zoneScopeLabel: 'Barrio' | 'Ciudad' | 'Catálogo';
  daysPublished: number | null;
  samePhoneCount: number;
  estimatedMonthlyRent: number | null;
  estimatedGrossYieldPct: number | null;
  rentSampleCount: number;
  defaultMortgageMonthly: number | null;
}

export interface ListingReviewItem {
  id: string;
  author: string;
  rating: number; // 1..5
  category: 'zona' | 'vivienda' | 'anunciante' | 'precio';
  comment: string;
  createdAt: string;
}

export interface CounterOfferItem {
  id: string;
  listingId: string;
  reference: number;
  originalPrice: number;
  offeredPrice: number;
  note: string;
  createdAt: string;
}

export function calculateMortgage(input: MortgageInput): MortgageResult {
  const price = Math.max(0, Number.isFinite(input.price) ? input.price : 0);
  const downPct = Math.min(90, Math.max(0, Number.isFinite(input.downPaymentPct) ? input.downPaymentPct : 20));
  const years = Math.min(40, Math.max(5, Math.round(Number.isFinite(input.years) ? input.years : 30)));
  const rate = Math.max(0, Number.isFinite(input.annualInterestRate) ? input.annualInterestRate : 3);

  const downPaymentAmount = Math.round(price * (downPct / 100));
  const loanAmount = Math.max(0, price - downPaymentAmount);
  const financedPct = price > 0 ? Math.round((loanAmount / price) * 1000) / 10 : 0;

  // Indicative Spanish purchase taxes & notary/registry fees (IVA+AJD for new build, ITP avg for second hand)
  const estimatedTaxesPct = input.isNewBuild ? 11.5 : 8.5;
  const estimatedTaxesAndFees = Math.round(price * (estimatedTaxesPct / 100));

  const n = years * 12;
  const monthlyRate = rate / 100 / 12;
  const monthlyPayment =
    loanAmount <= 0
      ? 0
      : monthlyRate === 0
      ? loanAmount / n
      : (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, n)) /
        (Math.pow(1 + monthlyRate, n) - 1);

  const roundedMonthly = Math.round(monthlyPayment * 100) / 100;
  const totalPaidToBank = roundedMonthly * n;
  const totalInterest = Math.max(0, Math.round((totalPaidToBank - loanAmount) * 100) / 100);
  const totalCost = Math.round((downPaymentAmount + totalPaidToBank) * 100) / 100;
  const totalWithFees = Math.round((totalCost + estimatedTaxesAndFees) * 100) / 100;

  return {
    price,
    downPaymentAmount,
    financedPct,
    loanAmount,
    monthlyPayment: roundedMonthly,
    estimatedTaxesPct,
    estimatedTaxesAndFees,
    totalInterest,
    totalCost,
    totalWithFees,
    upfrontNeeded: downPaymentAmount + estimatedTaxesAndFees,
  };
}

export function calculateMaxAffordablePrice(input: AffordabilityInput): AffordabilityResult {
  const budget = Math.max(0, Number.isFinite(input.monthlyBudget) ? input.monthlyBudget : 0);
  const savings = Math.max(0, Number.isFinite(input.savings) ? input.savings : 0);
  const years = Math.min(40, Math.max(5, Math.round(Number.isFinite(input.years) ? input.years : 30)));
  const rate = Math.max(0, Number.isFinite(input.annualInterestRate) ? input.annualInterestRate : 3);
  const estimatedTaxesPct = input.isNewBuild ? 11.5 : 8.5;

  const n = years * 12;
  const monthlyRate = rate / 100 / 12;
  const maxLoanAmount =
    budget <= 0
      ? 0
      : monthlyRate === 0
      ? budget * n
      : (budget * (Math.pow(1 + monthlyRate, n) - 1)) /
        (monthlyRate * Math.pow(1 + monthlyRate, n));

  const maxFromSavings = savings / (0.2 + estimatedTaxesPct / 100);
  const maxFromBudget = maxLoanAmount + savings / (1 + estimatedTaxesPct / 100);
  const rawMaxPrice = Math.min(
    maxFromBudget,
    savings > 0 ? Math.max(maxFromSavings, maxLoanAmount + savings * 0.65) : maxLoanAmount
  );
  const maxPropertyPrice = Math.max(0, Math.round(rawMaxPrice / 100) * 100);
  const estimatedFees = Math.round(maxPropertyPrice * (estimatedTaxesPct / 100));

  return {
    maxPropertyPrice,
    maxLoanAmount: Math.max(0, Math.round(maxLoanAmount)),
    estimatedFees,
    estimatedTaxesPct,
  };
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function normalizePhoneDigits(phone?: string): string {
  return (phone || '').replace(/\D/g, '').slice(-9);
}

export function getDaysSincePublished(publishedAt?: string): number | null {
  if (!publishedAt) return null;
  const parsed = new Date(publishedAt);
  if (Number.isNaN(parsed.getTime())) return null;
  const diffMs = Date.now() - parsed.getTime();
  return Math.max(0, Math.floor(diffMs / 86_400_000));
}

export function computeListingInsights(
  listing: PropertyListing,
  allListings: readonly PropertyListing[]
): ListingInsightsData {
  const op = listing.operation || 'Alquiler';
  const pricePerSqm =
    listing.price > 0 && listing.areaSqm > 0
      ? Math.round(listing.price / listing.areaSqm)
      : null;

  const sameOpAndType = allListings.filter(
    (l) =>
      (l.operation || 'Alquiler') === op &&
      l.type === listing.type &&
      l.price > 0 &&
      l.areaSqm > 0
  );

  const hoodPool = sameOpAndType.filter(
    (l) =>
      listing.neighborhood &&
      l.neighborhood.toLowerCase() === listing.neighborhood.toLowerCase() &&
      l.city.toLowerCase() === listing.city.toLowerCase()
  );
  const cityPool = sameOpAndType.filter(
    (l) => l.city.toLowerCase() === listing.city.toLowerCase()
  );

  const chosenPool =
    hoodPool.length >= 2
      ? hoodPool
      : cityPool.length >= 2
      ? cityPool
      : sameOpAndType;
  const zoneScopeLabel: ListingInsightsData['zoneScopeLabel'] =
    hoodPool.length >= 2
      ? 'Barrio'
      : cityPool.length >= 2
      ? 'Ciudad'
      : 'Catálogo';

  const zoneMedianRaw = median(chosenPool.map((l) => l.price / l.areaSqm));
  const zoneMedianPricePerSqm = zoneMedianRaw !== null ? Math.round(zoneMedianRaw) : null;
  const zoneDiffPct =
    pricePerSqm !== null && zoneMedianPricePerSqm && zoneMedianPricePerSqm > 0
      ? Math.round(((pricePerSqm - zoneMedianPricePerSqm) / zoneMedianPricePerSqm) * 1000) / 10
      : null;

  const targetDigits = normalizePhoneDigits(listing.phoneFull);
  const samePhoneCount = targetDigits
    ? allListings.filter((l) => normalizePhoneDigits(l.phoneFull) === targetDigits).length
    : 1;

  // Real rent estimate strictly from loaded rental listings in the same zone when viewing a Venta
  let estimatedMonthlyRent: number | null = null;
  let estimatedGrossYieldPct: number | null = null;
  let rentSampleCount = 0;
  if (op === 'Venta' && listing.price > 0 && listing.areaSqm > 0) {
    const rentalHood = allListings.filter(
      (l) =>
        (l.operation || 'Alquiler') === 'Alquiler' &&
        l.type === listing.type &&
        l.price > 0 &&
        l.areaSqm > 0 &&
        listing.neighborhood &&
        l.neighborhood.toLowerCase() === listing.neighborhood.toLowerCase() &&
        l.city.toLowerCase() === listing.city.toLowerCase()
    );
    const rentalCity = allListings.filter(
      (l) =>
        (l.operation || 'Alquiler') === 'Alquiler' &&
        l.type === listing.type &&
        l.price > 0 &&
        l.areaSqm > 0 &&
        l.city.toLowerCase() === listing.city.toLowerCase()
    );
    const rentPool = rentalHood.length >= 2 ? rentalHood : rentalCity;
    rentSampleCount = rentPool.length;
    if (rentPool.length > 0) {
      const medPerSqm = median(rentPool.map((l) => l.price / l.areaSqm));
      if (medPerSqm && medPerSqm > 0) {
        estimatedMonthlyRent = Math.round(medPerSqm * listing.areaSqm);
        estimatedGrossYieldPct =
          Math.round(((estimatedMonthlyRent * 12) / listing.price) * 10000) / 100;
      }
    }
  }

  const defaultMortgageMonthly =
    op === 'Venta' && listing.price > 0
      ? Math.round(
          calculateMortgage({
            price: listing.price,
            downPaymentPct: 20,
            years: 30,
            annualInterestRate: 3,
            isNewBuild: false,
          }).monthlyPayment
        )
      : null;

  return {
    pricePerSqm,
    zoneMedianPricePerSqm,
    zoneDiffPct,
    zoneSampleCount: chosenPool.length,
    zoneScopeLabel,
    daysPublished:
      typeof listing.daysAgo === 'number' && Number.isFinite(listing.daysAgo)
        ? listing.daysAgo
        : getDaysSincePublished(listing.addedAt),
    samePhoneCount,
    estimatedMonthlyRent,
    estimatedGrossYieldPct,
    rentSampleCount,
    defaultMortgageMonthly,
  };
}

export function findSimilarListings(
  listing: PropertyListing,
  allListings: readonly PropertyListing[],
  limit = 8
): PropertyListing[] {
  const op = listing.operation || 'Alquiler';
  const cityLower = listing.city.toLowerCase();
  const hoodLower = (listing.neighborhood || '').toLowerCase();

  return allListings
    .filter((candidate) => candidate.id !== listing.id)
    .map((candidate) => {
      let score = 0;
      if ((candidate.operation || 'Alquiler') === op) score += 50;
      if (candidate.city.toLowerCase() === cityLower) score += 30;
      if (hoodLower && (candidate.neighborhood || '').toLowerCase() === hoodLower) score += 20;
      if (candidate.type === listing.type) score += 18;
      if (candidate.rooms === listing.rooms) score += 8;
      if (listing.price > 0 && candidate.price > 0) {
        const ratio = Math.abs(candidate.price - listing.price) / listing.price;
        if (ratio <= 0.15) score += 14;
        else if (ratio <= 0.35) score += 7;
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export function findOtherCityListings(
  listing: PropertyListing,
  allListings: readonly PropertyListing[],
  limit = 6
): PropertyListing[] {
  const op = listing.operation || 'Alquiler';
  const cityLower = listing.city.toLowerCase();
  return allListings
    .filter(
      (c) =>
        c.id !== listing.id &&
        (c.operation || 'Alquiler') === op &&
        c.city.toLowerCase() === cityLower
    )
    .slice(0, limit);
}

export function getReviewsStorageKey(listingId: string): string {
  return `rastreapisos_listing_reviews_v1:${listingId}`;
}

export function loadListingReviews(listingId: string): ListingReviewItem[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(getReviewsStorageKey(listingId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveListingReviews(listingId: string, items: ListingReviewItem[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(getReviewsStorageKey(listingId), JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function getCounterOffersStorageKey(userKey?: string | null): string {
  return `rastreapisos_counteroffers_v1:${(userKey || 'guest').trim().toLowerCase() || 'guest'}`;
}

export function loadCounterOffers(userKey?: string | null): CounterOfferItem[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(getCounterOffersStorageKey(userKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCounterOffer(userKey: string | null | undefined, item: CounterOfferItem): CounterOfferItem[] {
  const next = [item, ...loadCounterOffers(userKey)].slice(0, 100);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getCounterOffersStorageKey(userKey), JSON.stringify(next));
    }
  } catch {
    // ignore storage errors
  }
  return next;
}
