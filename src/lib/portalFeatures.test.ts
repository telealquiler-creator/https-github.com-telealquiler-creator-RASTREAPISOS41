import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_BUYER_DEMANDS,
  computeZoneDemandStats,
  countMatchingListingsForDemand,
  filterBuyerDemands,
  matchDemandsForSeller,
  sortBuyerDemands,
  validateBuyerDemandInput,
} from './buyerDemands';
import { estimateAllModes, estimateRoute } from './routePlanner';
import { isPointInPolygon } from './listingMap';
import {
  buildListingDetailUrl,
  evaluateRentInsuranceViability,
} from './rentInsurance';
import type { PropertyListing } from '../types';

test('filterBuyerDemands filters by operation, budget, rooms and text', () => {
  const rentOnly = filterBuyerDemands(SEED_BUYER_DEMANDS, {
    operation: 'Alquiler',
    query: '',
    maxBudgetFilter: '',
    propertyType: 'Todos',
  });
  assert.ok(rentOnly.length >= 4);
  assert.ok(rentOnly.every((d) => d.operation === 'Alquiler'));

  const roomsOnly = filterBuyerDemands(SEED_BUYER_DEMANDS, {
    operation: 'Habitación',
    query: '',
    maxBudgetFilter: '',
    propertyType: 'Todos',
  });
  assert.ok(roomsOnly.length >= 4);
  assert.ok(roomsOnly.every((d) => d.operation === 'Habitación'));

  const byText = filterBuyerDemands(SEED_BUYER_DEMANDS, {
    operation: 'Todas',
    query: 'Patraix',
    maxBudgetFilter: '',
    propertyType: 'Todos',
  });
  assert.ok(byText.some((d) => d.authorName === 'Carlos M.'));
});

test('countMatchingListingsForDemand and matchDemandsForSeller match real profiles', () => {
  const sampleListings = [
    {
      id: 'l-1',
      title: 'Piso en Russafa',
      operation: 'Alquiler',
      type: 'Piso',
      city: 'València',
      neighborhood: 'Russafa',
      price: 1050,
      rooms: 2,
    },
    {
      id: 'l-2',
      title: 'Habitación en Benimaclet',
      operation: 'Alquiler',
      type: 'Habitación',
      city: 'València',
      neighborhood: 'Benimaclet',
      price: 420,
      rooms: 1,
    },
    {
      id: 'l-3',
      title: 'Piso venta Patraix',
      operation: 'Venta',
      type: 'Piso',
      city: 'València',
      neighborhood: 'Patraix',
      price: 225000,
      rooms: 3,
    },
  ] as unknown as PropertyListing[];

  const rentDemand = SEED_BUYER_DEMANDS.find((d) => d.operation === 'Alquiler')!;
  const roomDemand = SEED_BUYER_DEMANDS.find((d) => d.operation === 'Habitación')!;
  assert.ok(countMatchingListingsForDemand(rentDemand, sampleListings) >= 1);
  assert.ok(countMatchingListingsForDemand(roomDemand, sampleListings) >= 1);

  const matchedSellers = matchDemandsForSeller(SEED_BUYER_DEMANDS, {
    operation: 'Alquiler',
    zone: 'Russafa',
    price: 1000,
    rooms: 2,
  });
  assert.ok(matchedSellers.length >= 1);
  assert.ok(matchedSellers.every((d) => d.operation === 'Alquiler'));
});

test('computeZoneDemandStats and sortBuyerDemands rank zones and budgets accurately', () => {
  const zones = computeZoneDemandStats(SEED_BUYER_DEMANDS);
  assert.ok(zones.length >= 6);
  assert.ok(zones[0].count >= zones[1].count);

  const sorted = sortBuyerDemands(SEED_BUYER_DEMANDS, 'budget-desc');
  assert.ok(sorted[0].maxBudget >= sorted[sorted.length - 1].maxBudget);
});

test('validateBuyerDemandInput rejects missing contact or short message', () => {
  assert.ok(
    validateBuyerDemandInput({
      authorName: '',
      city: 'València',
      maxBudget: 900,
      message: 'Busco piso con terraza',
      contactPhone: '600111222',
      contactEmail: '',
    })
  );
  assert.equal(
    validateBuyerDemandInput({
      authorName: 'Ana',
      city: 'València',
      maxBudget: 900,
      message: 'Busco piso luminoso de dos habitaciones con ascensor',
      contactPhone: '600111222',
      contactEmail: '',
    }),
    null
  );
});

test('estimateRoute and estimateAllModes produce ordered realistic ETAs', () => {
  const origin = { lat: 39.4699, lng: -0.3763 };
  const dest = { lat: 39.4783, lng: -0.3249 };
  const modes = estimateAllModes(origin, dest);
  assert.equal(modes.length, 4);
  const drive = estimateRoute(origin, dest, 'driving');
  const walk = estimateRoute(origin, dest, 'walking');
  assert.ok(drive.durationMinutes < walk.durationMinutes);
  assert.ok(drive.googleMapsUrl.includes('travelmode=driving'));
});

test('isPointInPolygon accurately classifies points inside and outside a polygon', () => {
  const square = [
    { lat: 39.46, lng: -0.38 },
    { lat: 39.46, lng: -0.36 },
    { lat: 39.48, lng: -0.36 },
    { lat: 39.48, lng: -0.38 },
  ];
  assert.equal(isPointInPolygon({ lat: 39.47, lng: -0.37 }, square), true);
  assert.equal(isPointInPolygon({ lat: 39.5, lng: -0.37 }, square), false);
});

test('evaluateRentInsuranceViability classifies viable vs reinforcement profiles and builds sheet URL', () => {
  const viable = evaluateRentInsuranceViability({
    monthlyRent: 900,
    netMonthlyIncome: 3200,
    contractType: 'indefinido',
    monthsTenure: 24,
    tenantsCount: 2,
    hasGuarantor: false,
    hasNoDebtHistory: true,
  });
  assert.equal(viable.status, 'viable');
  assert.ok(viable.score >= 72);
  assert.ok(viable.effortRatioPct < 35);

  const highRisk = evaluateRentInsuranceViability({
    monthlyRent: 1100,
    netMonthlyIncome: 1500,
    contractType: 'temporal',
    monthsTenure: 2,
    tenantsCount: 1,
    hasGuarantor: false,
    hasNoDebtHistory: true,
  });
  assert.equal(highRisk.status, 'refuerzo');

  const url = buildListingDetailUrl({ id: 'csv-abc', reference: 1042 });
  assert.ok(url.includes('view=ficha-anuncio'));
  assert.ok(url.includes('ref=RP-1042'));
});
