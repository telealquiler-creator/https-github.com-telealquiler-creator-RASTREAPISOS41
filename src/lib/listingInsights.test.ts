import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMaxAffordablePrice,
  calculateMortgage,
  computeListingInsights,
  findSimilarListings,
} from './listingInsights';
import type { PropertyListing } from '../types';

function makeListing(partial: Partial<PropertyListing> & { id: string }): PropertyListing {
  return {
    reference: 1000,
    type: 'Piso',
    operation: 'Venta',
    availabilityLabel: 'Hoy',
    neighborhood: 'Ruzafa',
    price: 300000,
    city: 'Valencia',
    province: 'Valencia',
    areaSqm: 80,
    rooms: 2,
    bathrooms: 1,
    hasElevator: true,
    isFurnished: false,
    street: 'Calle Mayor',
    advertiserName: 'Ana',
    phoneFull: '600111222',
    phoneMasked: '600***222',
    description: 'Piso luminoso',
    ...partial,
  } as PropertyListing;
}

test('calculateMortgage computes accurate French amortization and fees', () => {
  const res = calculateMortgage({
    price: 300000,
    downPaymentPct: 20,
    years: 30,
    annualInterestRate: 3,
    isNewBuild: false,
  });
  assert.equal(res.downPaymentAmount, 60000);
  assert.equal(res.loanAmount, 240000);
  assert.equal(res.financedPct, 80);
  assert.equal(res.estimatedTaxesPct, 8.5);
  assert.equal(res.estimatedTaxesAndFees, 25500);
  assert.ok(res.monthlyPayment > 1000 && res.monthlyPayment < 1020);
  assert.ok(res.totalInterest > 120000);

  const newBuild = calculateMortgage({
    price: 200000,
    downPaymentPct: 20,
    years: 25,
    annualInterestRate: 0,
    isNewBuild: true,
  });
  assert.equal(newBuild.estimatedTaxesPct, 11.5);
  assert.equal(newBuild.totalInterest, 0);
  assert.equal(Math.round(newBuild.monthlyPayment), Math.round(160000 / 300));
});

test('calculateMaxAffordablePrice computes realistic budget bounds', () => {
  const res = calculateMaxAffordablePrice({
    monthlyBudget: 1000,
    savings: 60000,
    years: 30,
    annualInterestRate: 3,
    isNewBuild: false,
  });
  assert.ok(res.maxLoanAmount > 230000 && res.maxLoanAmount < 245000);
  assert.ok(res.maxPropertyPrice > 200000);
});

test('computeListingInsights and findSimilarListings derive real catalog metrics', () => {
  const target = makeListing({ id: 'a', price: 240000, areaSqm: 80, phoneFull: '600111222' });
  const peer1 = makeListing({ id: 'b', price: 320000, areaSqm: 80, phoneFull: '600111222' });
  const peer2 = makeListing({ id: 'c', price: 320000, areaSqm: 80, phoneFull: '600999888' });
  const rental1 = makeListing({ id: 'r1', operation: 'Alquiler', price: 1200, areaSqm: 80, phoneFull: '600222333' });
  const rental2 = makeListing({ id: 'r2', operation: 'Alquiler', price: 1200, areaSqm: 80, phoneFull: '600333444' });
  const farCity = makeListing({ id: 'z', city: 'Bilbao', neighborhood: 'Abando', price: 500000, phoneFull: '600444555' });

  const all = [target, peer1, peer2, rental1, rental2, farCity];
  const insights = computeListingInsights(target, all);

  assert.equal(insights.pricePerSqm, 3000);
  assert.equal(insights.zoneMedianPricePerSqm, 4000);
  assert.equal(insights.zoneDiffPct, -25);
  assert.equal(insights.zoneScopeLabel, 'Barrio');
  assert.equal(insights.samePhoneCount, 2);
  assert.equal(insights.estimatedMonthlyRent, 1200);
  assert.equal(insights.estimatedGrossYieldPct, 6);
  assert.ok((insights.defaultMortgageMonthly ?? 0) > 800);

  const similar = findSimilarListings(target, all, 3);
  assert.equal(similar[0].city, 'Valencia');
  assert.ok(!similar.some((s) => s.id === target.id));
});
