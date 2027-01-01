import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePropertyValuation,
  computeExtrasBonusPct,
  computeNeighborhoodProfiles,
} from './valuation';
import type { PropertyListing } from '../types';

const sampleListings: PropertyListing[] = [
  {
    id: 'v1',
    reference: 1,
    type: 'Piso',
    operation: 'Venta',
    availabilityLabel: 'Disponible',
    neighborhood: 'Russafa',
    price: 280000,
    city: 'València',
    province: 'Valencia',
    areaSqm: 80,
    rooms: 2,
    bathrooms: 1,
    hasElevator: true,
    isFurnished: false,
    publishedDate: '30/12/2026',
    daysAgo: 1,
    phoneMasked: '600 *** ***',
    phoneFull: '600111222',
    street: 'Calle Cádiz',
    advertiserName: 'Juan',
    description: 'Piso luminoso',
  },
  {
    id: 'v2',
    reference: 2,
    type: 'Piso',
    operation: 'Venta',
    availabilityLabel: 'Disponible',
    neighborhood: 'Russafa',
    price: 315000,
    city: 'València',
    province: 'Valencia',
    areaSqm: 90,
    rooms: 3,
    bathrooms: 2,
    hasElevator: true,
    isFurnished: false,
    publishedDate: '30/12/2026',
    daysAgo: 1,
    phoneMasked: '600 *** ***',
    phoneFull: '600111223',
    street: 'Calle Sueca',
    advertiserName: 'Ana',
    description: 'Piso reformado',
  },
  {
    id: 'v3',
    reference: 3,
    type: 'Piso',
    operation: 'Venta',
    availabilityLabel: 'Disponible',
    neighborhood: 'Russafa',
    price: 245000,
    city: 'València',
    province: 'Valencia',
    areaSqm: 70,
    rooms: 2,
    bathrooms: 1,
    hasElevator: false,
    isFurnished: false,
    publishedDate: '30/12/2026',
    daysAgo: 1,
    phoneMasked: '600 *** ***',
    phoneFull: '600111224',
    street: 'Calle Cuba',
    advertiserName: 'Pedro',
    description: 'Buen estado',
  },
  {
    id: 'r1',
    reference: 4,
    type: 'Piso',
    operation: 'Alquiler',
    availabilityLabel: 'Disponible',
    neighborhood: 'Russafa',
    price: 1100,
    city: 'València',
    province: 'Valencia',
    areaSqm: 80,
    rooms: 2,
    bathrooms: 1,
    hasElevator: true,
    isFurnished: true,
    publishedDate: '30/12/2026',
    daysAgo: 1,
    phoneMasked: '600 *** ***',
    phoneFull: '600111225',
    street: 'Calle Literato Azorín',
    advertiserName: 'Marta',
    description: 'Alquiler directo',
  },
  {
    id: 'r2',
    reference: 5,
    type: 'Piso',
    operation: 'Alquiler',
    availabilityLabel: 'Disponible',
    neighborhood: 'Russafa',
    price: 1200,
    city: 'València',
    province: 'Valencia',
    areaSqm: 85,
    rooms: 3,
    bathrooms: 2,
    hasElevator: true,
    isFurnished: true,
    publishedDate: '30/12/2026',
    daysAgo: 1,
    phoneMasked: '600 *** ***',
    phoneFull: '600111226',
    street: 'Calle Ruzafa',
    advertiserName: 'Luis',
    description: 'Alquiler luminoso',
  },
  {
    id: 'r3',
    reference: 6,
    type: 'Piso',
    operation: 'Alquiler',
    availabilityLabel: 'Disponible',
    neighborhood: 'Russafa',
    price: 990,
    city: 'València',
    province: 'Valencia',
    areaSqm: 72,
    rooms: 2,
    bathrooms: 1,
    hasElevator: false,
    isFurnished: false,
    publishedDate: '30/12/2026',
    daysAgo: 1,
    phoneMasked: '600 *** ***',
    phoneFull: '600111227',
    street: 'Calle Puerto Rico',
    advertiserName: 'Laura',
    description: 'Muy bien ubicado',
  },
];

test('computeExtrasBonusPct sums extras and caps at 20%', () => {
  assert.equal(
    computeExtrasBonusPct({
      hasElevator: true,
      hasTerrace: true,
      hasBalcony: true,
      hasParking: true,
      hasAirConditioning: true,
      hasPool: true,
      isFurnished: true,
    }),
    20
  );
  assert.equal(
    computeExtrasBonusPct({
      hasElevator: true,
      hasTerrace: false,
      hasBalcony: false,
      hasParking: false,
      hasAirConditioning: false,
      hasPool: false,
      isFurnished: false,
    }),
    5
  );
});

test('calculatePropertyValuation returns ordered min/estimated/max ranges from comparables', () => {
  const result = calculatePropertyValuation(sampleListings, {
    city: 'València',
    neighborhood: 'Russafa',
    propertyType: 'Piso',
    areaSqm: 80,
    rooms: 2,
    bathrooms: 1,
    condition: 'buen_estado',
    extras: {
      hasElevator: true,
      hasTerrace: false,
      hasBalcony: false,
      hasParking: false,
      hasAirConditioning: false,
      hasPool: false,
      isFurnished: false,
    },
  });

  assert.equal(result.sale.scopeLabel, 'Russafa');
  assert.equal(result.sale.sampleCount, 3);
  assert.ok(result.sale.min < result.sale.estimated);
  assert.ok(result.sale.estimated < result.sale.max);
  assert.ok(result.rent.min < result.rent.estimated);
  assert.ok(result.rent.estimated < result.rent.max);
  assert.ok(result.grossYieldPct > 2 && result.grossYieldPct < 10);
});

test('computeNeighborhoodProfiles aggregates sale and rent stats', () => {
  const profiles = computeNeighborhoodProfiles(sampleListings, 3);
  assert.equal(profiles.length, 1);
  assert.equal(profiles[0].neighborhood, 'Russafa');
  assert.equal(profiles[0].saleCount, 3);
  assert.equal(profiles[0].rentCount, 3);
  assert.ok(profiles[0].avgSalePerSqm && profiles[0].avgSalePerSqm > 3000);
});
