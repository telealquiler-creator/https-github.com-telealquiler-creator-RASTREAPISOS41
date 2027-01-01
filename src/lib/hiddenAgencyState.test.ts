import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addPhoneToBlacklist,
  createEmptyHiddenAgencyState,
  formatBlacklistPhone,
  isListingHiddenAgency,
  normalizeBlacklistPhone,
  removePhoneFromBlacklist,
  toggleListingHiddenAgency,
} from './hiddenAgencyState.ts';

test('normalizeBlacklistPhone and formatBlacklistPhone normalize Spanish phone strings', () => {
  assert.equal(normalizeBlacklistPhone('+34 612 345 678'), '612345678');
  assert.equal(normalizeBlacklistPhone('612-345-678'), '612345678');
  assert.equal(formatBlacklistPhone('612345678'), '612 345 678');
  assert.equal(normalizeBlacklistPhone(''), '');
});

test('toggleListingHiddenAgency blacklists both listing ID and phone across sibling ads', () => {
  const listingA = {
    id: 'rp-100',
    phoneFull: '699 111 222',
    advertiserName: 'Carlos P.',
  };
  const listingB = {
    id: 'rp-101',
    phoneFull: '+34699111222',
    advertiserName: 'Carlos',
  };
  const listingC = {
    id: 'rp-102',
    phoneFull: '688 999 000',
    advertiserName: 'Lucía',
  };

  let state = createEmptyHiddenAgencyState();
  assert.equal(isListingHiddenAgency(listingA, state), false);

  const flagged = toggleListingHiddenAgency(listingA, state, {
    reason: 'Pide comisión de agencia por WhatsApp',
    nowIso: '2026-12-30T10:00:00.000Z',
  });
  state = flagged.state;
  assert.equal(flagged.added, true);
  assert.equal(isListingHiddenAgency(listingA, state), true);
  // Second ad sharing the same phone is automatically classified as covert agency
  assert.equal(isListingHiddenAgency(listingB, state), true);
  assert.equal(isListingHiddenAgency(listingC, state), false);

  // Toggling off restores both the listing and phone
  const unflagged = toggleListingHiddenAgency(listingA, state);
  assert.equal(unflagged.added, false);
  assert.equal(isListingHiddenAgency(listingA, unflagged.state), false);
  assert.equal(isListingHiddenAgency(listingB, unflagged.state), false);
});

test('addPhoneToBlacklist validates duplicates and removePhoneFromBlacklist clears matching listing IDs', () => {
  let state = createEmptyHiddenAgencyState();
  const bad = addPhoneToBlacklist(state, '12345');
  assert.equal(bad.added, false);
  assert.ok(bad.error);

  const added = addPhoneToBlacklist(state, '+34 655 000 111', {
    reason: 'Agencia oculta',
    advertiserName: 'Gestión Directa',
    nowIso: '2026-12-30T10:00:00.000Z',
  });
  assert.equal(added.added, true);
  state = added.state;

  const dup = addPhoneToBlacklist(state, '655000111');
  assert.equal(dup.added, false);
  assert.match(dup.error || '', /ya está en la lista negra/i);

  const listings = [
    { id: 'rp-200', phoneFull: '655 000 111' },
    { id: 'rp-201', phoneFull: '600 111 222' },
  ];
  state = { ...state, listingIds: ['rp-200'] };
  const cleaned = removePhoneFromBlacklist(state, '655 000 111', listings);
  assert.equal(cleaned.phones.length, 0);
  assert.equal(cleaned.listingIds.length, 0);
});
