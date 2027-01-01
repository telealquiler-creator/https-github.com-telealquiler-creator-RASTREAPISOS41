import test from 'node:test';
import assert from 'node:assert/strict';
import type { FilterState, PropertyListing } from '../types';
import {
  buildDefaultAlertName,
  canUserReceiveAlerts,
  countMatchingListingsForAlert,
  createPropertyAlert,
  estimateMonthlyAlertEmailCost,
  sanitizeAlertSettings,
  sanitizePropertyAlerts,
  summarizeAlertFilters,
} from './alerts';

const EMPTY_FILTERS: FilterState = {
  type: '',
  provinces: [],
  cities: [],
  neighborhoods: [],
  minPrice: '',
  maxPrice: '',
  publicationDateFrom: '',
  publicationDateTo: '',
  referenceQuery: '',
  phoneQuery: '',
  onlyFavorites: false,
  hideContacted: false,
  hideDiscarded: false,
  hideUnavailable: false,
  ownerRepeatFilter: 'all',
};

const SAMPLE_LISTINGS: PropertyListing[] = [
  {
    id: 'l-1',
    reference: 1001,
    type: 'Piso',
    operation: 'Alquiler',
    availabilityLabel: 'Disponible',
    neighborhood: 'Ruzafa',
    price: 900,
    city: 'Valencia',
    province: 'Valencia',
    areaSqm: 75,
    rooms: 2,
    bathrooms: 1,
    hasElevator: true,
    isFurnished: true,
    phoneFull: '600111222',
    phoneMasked: '600***222',
    publishedDate: '12/12/2026',
    daysAgo: 1,
    street: 'Calle Ruzafa',
    advertiserName: 'Ana',
    description: 'Piso luminoso en Ruzafa',
  },
  {
    id: 'l-2',
    reference: 1002,
    type: 'Habitación',
    operation: 'Alquiler',
    availabilityLabel: 'Disponible',
    neighborhood: 'Benimaclet',
    price: 420,
    city: 'Valencia',
    province: 'Valencia',
    areaSqm: 18,
    rooms: 1,
    bathrooms: 1,
    hasElevator: false,
    isFurnished: true,
    phoneFull: '600333444',
    phoneMasked: '600***444',
    publishedDate: '13/12/2026',
    daysAgo: 2,
    street: 'Calle Benimaclet',
    advertiserName: 'Luis',
    description: 'Habitación céntrica',
    noPhoto: true,
  },
  {
    id: 'l-3',
    reference: 1003,
    type: 'Piso',
    operation: 'Venta',
    availabilityLabel: 'Disponible',
    neighborhood: 'Chamberí',
    price: 350000,
    city: 'Madrid',
    province: 'Madrid',
    areaSqm: 90,
    rooms: 3,
    bathrooms: 2,
    hasElevator: true,
    isFurnished: false,
    phoneFull: '600555666',
    phoneMasked: '600***666',
    publishedDate: '14/12/2026',
    daysAgo: 3,
    street: 'Calle Chamberí',
    advertiserName: 'María',
    description: 'Piso en venta en Chamberí',
  },
];

test('sanitizeAlertSettings defaults enabled to true and respects explicit false', () => {
  assert.equal(sanitizeAlertSettings(null).enabled, true);
  assert.equal(sanitizeAlertSettings({}).enabled, true);
  assert.equal(sanitizeAlertSettings({ enabled: false }).enabled, false);
  assert.equal(sanitizeAlertSettings({ enabled: true, updatedBy: 'admin' }).updatedBy, 'admin');
});

test('canUserReceiveAlerts requires premium, global toggle, and user permission', () => {
  assert.equal(
    canUserReceiveAlerts({ isPremium: true, globalEnabled: true }),
    true
  );
  assert.equal(
    canUserReceiveAlerts({ isPremium: true, globalEnabled: true, userAllowed: true }),
    true
  );
  assert.equal(
    canUserReceiveAlerts({ isPremium: true, globalEnabled: true, userAllowed: false }),
    false
  );
  assert.equal(
    canUserReceiveAlerts({ isPremium: true, globalEnabled: false, userAllowed: true }),
    false
  );
  assert.equal(
    canUserReceiveAlerts({ isPremium: false, globalEnabled: true, userAllowed: true }),
    false
  );
});

test('createPropertyAlert generates default name, summary, and persists safely', () => {
  const filters: FilterState = {
    ...EMPTY_FILTERS,
    cities: ['Valencia'],
    maxPrice: '1000',
    elevator: ['Con ascensor'],
  };
  const alert = createPropertyAlert({
    email: 'cliente@ejemplo.com',
    filters,
    selectedOperations: ['Alquiler'],
    selectedPropertyTypes: ['Piso'],
    lastMatchCount: 1,
    now: new Date('2026-12-30T10:00:00.000Z'),
  });

  assert.equal(alert.active, true);
  assert.equal(alert.email, 'cliente@ejemplo.com');
  assert.equal(alert.name, 'Piso · Alquiler · Valencia · ≤ 1000 €');
  assert.equal(
    buildDefaultAlertName({ filters, selectedOperations: ['Alquiler'], selectedPropertyTypes: ['Piso'] }),
    'Piso · Alquiler · Valencia · ≤ 1000 €'
  );
  const summary = summarizeAlertFilters(alert);
  assert.ok(summary.some((s) => s.includes('Valencia')));
  assert.ok(summary.some((s) => s.includes('1000')));
  assert.equal(sanitizePropertyAlerts([alert, { broken: true }]).length, 1);
});

test('countMatchingListingsForAlert filters by operation, type, city, price, elevator, and photos', () => {
  assert.equal(
    countMatchingListingsForAlert(SAMPLE_LISTINGS, {
      filters: EMPTY_FILTERS,
      selectedOperations: [],
      selectedPropertyTypes: [],
    }),
    3
  );

  assert.equal(
    countMatchingListingsForAlert(SAMPLE_LISTINGS, {
      filters: { ...EMPTY_FILTERS, cities: ['Valencia'], maxPrice: '1000', elevator: ['Con ascensor'] },
      selectedOperations: ['Alquiler'],
      selectedPropertyTypes: ['Piso'],
    }),
    1
  );

  assert.equal(
    countMatchingListingsForAlert(SAMPLE_LISTINGS, {
      filters: { ...EMPTY_FILTERS, cities: ['Sevilla'] },
      selectedOperations: ['Alquiler'],
      selectedPropertyTypes: ['Piso'],
    }),
    0
  );

  assert.equal(
    countMatchingListingsForAlert(SAMPLE_LISTINGS, {
      filters: { ...EMPTY_FILTERS, photoFilter: 'with' },
      selectedOperations: [],
      selectedPropertyTypes: [],
    }),
    2
  );
});

test('estimateMonthlyAlertEmailCost stays 0 EUR within free tier and scales above 3000/month', () => {
  const free = estimateMonthlyAlertEmailCost(2500);
  assert.equal(free.matchingCostEur, 0);
  assert.equal(free.fitsInFreeTier, true);
  assert.equal(free.extraEmails, 0);
  assert.equal(free.estimatedLowEur, 0);
  assert.equal(free.estimatedHighEur, 0);

  const paid = estimateMonthlyAlertEmailCost(13000);
  assert.equal(paid.fitsInFreeTier, false);
  assert.equal(paid.extraEmails, 10000);
  assert.equal(paid.estimatedLowEur, 1);
  assert.equal(paid.estimatedHighEur, 10);
});
