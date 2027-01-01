import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_ALQUILER_CERCA_CRITERIA,
  RENTAL_PORTALS,
  buildGoogleQueryForPortal,
  buildGoogleSearchUrl,
  buildIdealistaDirectUrl,
  buildInquiryMessage,
  calculateAffordability,
  calculateMoveInCost,
} from './alquilerCerca.ts';

test('buildGoogleQueryForPortal builds clean Google site search keywords with optional particular filter', () => {
  const query = buildGoogleQueryForPortal(DEFAULT_ALQUILER_CERCA_CRITERIA, 'idealista.com');
  assert.equal(
    query,
    'site:idealista.com alquiler piso 3 habitaciones 70 m2 Valencia'
  );

  const withPrivateAndExtras = buildGoogleQueryForPortal(
    {
      ...DEFAULT_ALQUILER_CERCA_CRITERIA,
      municipalityOrDistrict: 'Ruzafa',
      onlyPrivateOwners: true,
      includeMustHavesInGoogle: true,
    },
    'milanuncios.com'
  );
  assert.equal(
    withPrivateAndExtras,
    'site:milanuncios.com alquiler piso 3 habitaciones 70 m2 ascensor particular Ruzafa Valencia'
  );

  const url = buildGoogleSearchUrl(query);
  assert.ok(url.startsWith('https://www.google.com/search?q='));
  assert.ok(url.includes(encodeURIComponent('site:idealista.com')));
});

test('buildIdealistaDirectUrl slugs accented provinces and supports alquiler and venta', () => {
  assert.equal(
    buildIdealistaDirectUrl({
      ...DEFAULT_ALQUILER_CERCA_CRITERIA,
      operation: 'alquiler',
      province: 'Valencia',
    }),
    'https://www.idealista.com/alquiler-viviendas/valencia-provincia/'
  );
  assert.equal(
    buildIdealistaDirectUrl({
      ...DEFAULT_ALQUILER_CERCA_CRITERIA,
      operation: 'venta',
      province: 'Málaga',
    }),
    'https://www.idealista.com/venta-viviendas/malaga-provincia/'
  );
  assert.equal(RENTAL_PORTALS.length, 8);
});

test('buildInquiryMessage includes location, budget, rooms, must-haves, and optional signature', () => {
  const msg = buildInquiryMessage({
    ...DEFAULT_ALQUILER_CERCA_CRITERIA,
    municipalityOrDistrict: 'Benimaclet',
    name: 'Sofía',
    contact: '600 123 456',
    timeline: 'Necesito entrar en octubre',
    notes: 'Pareja trabajadora, sin mascotas',
  });
  assert.ok(msg.includes('Benimaclet (Valencia)'));
  assert.ok(msg.includes('1700 € al mes') || msg.includes('1.700 € al mes'));
  assert.ok(msg.includes('3 habitaciones'));
  assert.ok(msg.includes('ascensor'));
  assert.ok(msg.includes('Sofía · 600 123 456'));
  assert.ok(msg.includes('Necesito entrar en octubre'));
});

test('calculateAffordability and calculateMoveInCost return accurate integer estimates', () => {
  const aff = calculateAffordability({
    netIncome: 2200,
    otherMonthlyDebts: 0,
    maxEffortPct: 35,
  });
  assert.equal(aff.disposableBase, 2200);
  assert.equal(aff.recommendedMaxRent, 770);
  assert.equal(aff.leftoverAfterRent, 1430);

  const moveIn = calculateMoveInCost({
    monthlyRent: 900,
    depositMonths: 1,
    extraGuaranteeMonths: 1,
    setupCosts: 250,
  });
  assert.equal(moveIn.firstMonth, 900);
  assert.equal(moveIn.legalDeposit, 900);
  assert.equal(moveIn.extraGuarantee, 900);
  assert.equal(moveIn.totalInitial, 2950);
});
