import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FAST_SALE_CONCRETE_EXAMPLES,
  buildFastSaleComparisonTable,
  calculateFastSaleSavings,
  formatEur,
} from './fastSaleCalculator';

test('comparison table matches reference prices and savings without VAT', () => {
  const rows = buildFastSaleComparisonTable();
  assert.equal(rows.length, 4);

  assert.deepEqual(rows[0], {
    salePrice: 180000,
    agency3Pct: 5400,
    agency5Pct: 9000,
    exclusiveFee: 1999,
    nonExclusiveFee: 2999,
    savingsVs5Exclusive: 7001,
    savingsVs5NonExclusive: 6001,
  });

  assert.equal(rows[1].salePrice, 250000);
  assert.equal(rows[1].agency3Pct, 7500);
  assert.equal(rows[1].agency5Pct, 12500);
  assert.equal(rows[1].savingsVs5Exclusive, 10501);
  assert.equal(rows[1].savingsVs5NonExclusive, 9501);

  assert.equal(rows[2].salePrice, 350000);
  assert.equal(rows[2].savingsVs5Exclusive, 15501);
  assert.equal(rows[2].savingsVs5NonExclusive, 14501);

  assert.equal(rows[3].salePrice, 500000);
  assert.equal(rows[3].savingsVs5Exclusive, 23001);
  assert.equal(rows[3].savingsVs5NonExclusive, 22001);
});

test('concrete examples calculate exact savings for each plan', () => {
  const chalet = FAST_SALE_CONCRETE_EXAMPLES[2];
  const res = calculateFastSaleSavings({
    salePrice: chalet.price,
    commissionRatePct: chalet.commissionRatePct,
    planId: chalet.planId,
    includeVat: false,
  });
  assert.equal(res.agencyFee, 21000);
  assert.equal(res.fixedFee, 2999);
  assert.equal(res.savings, 18001);
});

test('calculateFastSaleSavings applies 21% VAT when enabled and clamps negative savings', () => {
  const withVat = calculateFastSaleSavings({
    salePrice: 250000,
    commissionRatePct: 5,
    planId: 'exclusiva',
    includeVat: true,
  });
  assert.equal(withVat.agencyFee, Math.round(12500 * 1.21));
  assert.equal(withVat.fixedFee, Math.round(1999 * 1.21));
  assert.equal(withVat.savings, withVat.agencyFee - withVat.fixedFee);

  const tinyHome = calculateFastSaleSavings({
    salePrice: 20000,
    commissionRatePct: 3,
    planId: 'sin-exclusiva',
    includeVat: false,
  });
  assert.equal(tinyHome.savings, 0);
});

test('formatEur always uses Spanish thousands dot including 4-digit amounts', () => {
  assert.equal(formatEur(0), '0 €');
  assert.equal(formatEur(950), '950 €');
  assert.equal(formatEur(1999), '1.999 €');
  assert.equal(formatEur(2999), '2.999 €');
  assert.equal(formatEur(5400), '5.400 €');
  assert.equal(formatEur(7001), '7.001 €');
  assert.equal(formatEur(10501), '10.501 €');
  assert.equal(formatEur(180000), '180.000 €');
  assert.equal(formatEur(-1250), '-1.250 €');
});
