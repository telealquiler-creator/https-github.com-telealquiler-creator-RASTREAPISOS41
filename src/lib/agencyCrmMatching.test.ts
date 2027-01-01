import test from 'node:test';
import assert from 'node:assert/strict';
import type { AgencyBuyerDemand, AgencyProperty } from './agencyMicrosite';
import {
  buildDefaultDossierChecklist,
  computePropertyBuyerMatch,
  findMatchesForBuyer,
  findMatchesForProperty,
  generateDossierCode,
} from './agencyCrmMatching';

const sampleSaleProperty: AgencyProperty = {
  id: 'p-1',
  reference: 'INV-101',
  title: 'Piso luminoso en Ruzafa',
  operation: 'Venta',
  propertyType: 'Piso',
  price: 245000,
  city: 'València',
  neighborhood: 'Ruzafa',
  address: 'Calle Cádiz, 12',
  areaSqm: 92,
  rooms: 3,
  bathrooms: 2,
  floor: '3.ª',
  description: 'Reformado y exterior.',
  imageUrl: '',
  features: ['Ascensor'],
  lat: 39.462,
  lng: -0.373,
  status: 'disponible',
  featured: true,
  createdAt: '2026-12-01T00:00:00.000Z',
};

const sampleRentProperty: AgencyProperty = {
  ...sampleSaleProperty,
  id: 'p-2',
  reference: 'INV-102',
  operation: 'Alquiler',
  price: 1100,
  neighborhood: 'Benicalap',
  city: 'València',
  rooms: 2,
};

const matchingBuyer: AgencyBuyerDemand = {
  id: 'b-1',
  name: 'Laura Pérez',
  phone: '600111222',
  email: 'laura@ejemplo.es',
  operation: 'Venta',
  propertyType: 'Piso',
  zones: 'Ruzafa, Eixample',
  minBudget: 180000,
  maxBudget: 260000,
  minRooms: 3,
  urgency: 'Alta',
  notes: 'Financiación preaprobada',
  createdAt: '2026-12-10T00:00:00.000Z',
};

const rentalTenant: AgencyBuyerDemand = {
  id: 'b-2',
  name: 'David Ruiz',
  phone: '600333444',
  email: 'david@ejemplo.es',
  operation: 'Alquiler',
  propertyType: 'Piso',
  zones: 'Benicalap, Campanar',
  minBudget: 800,
  maxBudget: 1150,
  minRooms: 2,
  urgency: 'Media',
  notes: 'Entrada inmediata',
  createdAt: '2026-12-12T00:00:00.000Z',
};

test('computePropertyBuyerMatch returns 100 for exact match and null for different operation', () => {
  const match = computePropertyBuyerMatch(sampleSaleProperty, matchingBuyer);
  assert.ok(match);
  assert.equal(match.score, 100);
  assert.ok(match.reasons.some((r) => /presupuesto/i.test(r.label) && r.tone === 'ok'));
  assert.ok(match.reasons.some((r) => /Zona coincide/i.test(r.label) && r.tone === 'ok'));

  assert.equal(computePropertyBuyerMatch(sampleRentProperty, matchingBuyer), null);
});

test('findMatchesForBuyer and findMatchesForProperty work bidirectionally', () => {
  const buyerMatches = findMatchesForBuyer(matchingBuyer, [
    sampleSaleProperty,
    sampleRentProperty,
  ]);
  assert.equal(buyerMatches.length, 1);
  assert.equal(buyerMatches[0].property.id, 'p-1');

  const propMatches = findMatchesForProperty(sampleRentProperty, [
    matchingBuyer,
    rentalTenant,
  ]);
  assert.equal(propMatches.length, 1);
  assert.equal(propMatches[0].buyer.id, 'b-2');
  assert.equal(propMatches[0].score, 100);
});

test('buildDefaultDossierChecklist and generateDossierCode return structured Spanish records', () => {
  const saleChecklist = buildDefaultDossierChecklist('Venta');
  const rentChecklist = buildDefaultDossierChecklist('Alquiler');
  assert.ok(saleChecklist.some((i) => /Nota simple/i.test(i.label)));
  assert.ok(rentChecklist.some((i) => /solvencia/i.test(i.label)));
  assert.match(generateDossierCode(4), /^EXP-\d{4}-005$/);
});
