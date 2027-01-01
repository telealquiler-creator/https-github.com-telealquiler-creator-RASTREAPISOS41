import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTaxBreakdown,
  createPendingInvoice,
  createSingleSamplePaidInvoice,
  getNextInvoiceNumber,
  markInvoicePaid,
  normalizeInvoicesForPlan,
  shouldSeedPendingInvoice,
} from './billing';

test('computeTaxBreakdown splits 21% VAT accurately for 29 EUR', () => {
  const breakdown = computeTaxBreakdown(29, 21);
  assert.equal(breakdown.baseAmount, 23.97);
  assert.equal(breakdown.taxAmount, 5.03);
  assert.equal(breakdown.taxRate, 21);
  assert.equal(
    Number((breakdown.baseAmount + breakdown.taxAmount).toFixed(2)),
    29
  );
});

test('getNextInvoiceNumber increments sequentially per year', () => {
  assert.equal(getNextInvoiceNumber([], 2026), 'RP-2026-0001');
  const first = createPendingInvoice([], 'Test', 29, new Date(2026, 11, 27));
  assert.equal(first.number, 'RP-2026-0001');
  assert.equal(first.status, 'Pendiente');
  assert.equal(getNextInvoiceNumber([first], 2026), 'RP-2026-0002');
});

test('markInvoicePaid transitions pending invoice to Pagada without mutating already paid invoice', () => {
  const pending = createPendingInvoice([], 'Plan Premium', 29, new Date(2026, 11, 27));
  const paid = markInvoicePaid(pending, 'Bizum', '2026-12-27T12:00:00.000Z');
  assert.equal(paid.status, 'Pagada');
  assert.equal(paid.paymentMethod, 'Bizum');
  assert.equal(paid.paidAt, '2026-12-27T12:00:00.000Z');

  const secondPay = markInvoicePaid(paid, 'Tarjeta', '2026-12-28T12:00:00.000Z');
  assert.equal(secondPay.paymentMethod, 'Bizum');
  assert.equal(secondPay.paidAt, '2026-12-27T12:00:00.000Z');
});

test('shouldSeedPendingInvoice seeds only for non-admin freemium accounts with no invoices', () => {
  assert.equal(shouldSeedPendingInvoice(false, 'freemium', []), true);
  assert.equal(shouldSeedPendingInvoice(true, 'freemium', []), false);
  assert.equal(shouldSeedPendingInvoice(false, 'premium', []), false);
  const existing = createPendingInvoice([], 'Test', 29, new Date(2026, 11, 27));
  assert.equal(shouldSeedPendingInvoice(false, 'freemium', [existing]), false);
});

test('normalizeInvoicesForPlan returns 0 for freemium with only simulated invoices and preserves real invoices', () => {
  const simOld = createSingleSamplePaidInvoice(new Date(2026, 9, 1));
  const simNew = createSingleSamplePaidInvoice(new Date(2026, 11, 1));
  assert.deepEqual(normalizeInvoicesForPlan([simOld, simNew], 'freemium', false), []);

  const realInv = createPendingInvoice([], 'Desbloqueo contacto', 0.99, new Date(2026, 11, 28));
  assert.deepEqual(
    normalizeInvoicesForPlan([simOld, simNew, realInv], 'freemium', false),
    [realInv]
  );
});

test('normalizeInvoicesForPlan returns 1 paid invoice for premium with simulated or empty invoices', () => {
  const simOld = createSingleSamplePaidInvoice(new Date(2026, 9, 1));
  const simNew = createSingleSamplePaidInvoice(new Date(2026, 11, 1));
  const normalized = normalizeInvoicesForPlan([simOld, simNew], 'premium', false);
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].id, simNew.id);
  assert.equal(normalized[0].status, 'Pagada');

  const fromEmpty = normalizeInvoicesForPlan([], 'premium', false, new Date(2026, 11, 30));
  assert.equal(fromEmpty.length, 1);
  assert.equal(fromEmpty[0].status, 'Pagada');

  const realInv = markInvoicePaid(
    createPendingInvoice([], 'Plan Premium', 29, new Date(2026, 11, 10)),
    'Tarjeta'
  );
  assert.deepEqual(
    normalizeInvoicesForPlan([simOld, realInv], 'premium', false),
    [realInv]
  );
});
