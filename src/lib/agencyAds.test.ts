import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGENCY_AD_VARIANTS,
  DEFAULT_AGENCY_ADS_SETTINGS,
  formatAgencyAdText,
  getAgencyAdSlotAfterListing,
  normalizeAgencyAdsSettings,
  normalizeEveryNListings,
  resolveAgencyAdSlot,
} from './agencyAds';
import { createInversimediaDefaultMicrosite } from './agencyMicrosite';

test('normalizeEveryNListings clamps between 1 and 50 and falls back to default', () => {
  assert.equal(normalizeEveryNListings(0), 1);
  assert.equal(normalizeEveryNListings(-4), 1);
  assert.equal(normalizeEveryNListings(999), 50);
  assert.equal(normalizeEveryNListings(7.6), 8);
  assert.equal(normalizeEveryNListings('invalid'), DEFAULT_AGENCY_ADS_SETTINGS.everyNListings);
});

test('normalizeAgencyAdsSettings safely restores defaults and sanitizes input', () => {
  assert.deepEqual(normalizeAgencyAdsSettings(null), DEFAULT_AGENCY_ADS_SETTINGS);
  assert.deepEqual(
    normalizeAgencyAdsSettings({
      enabled: false,
      everyNListings: 6,
      avoidInvisibilityEffect: false,
      updatedBy: 'admin@test.com',
    }),
    {
      enabled: false,
      everyNListings: 6,
      avoidInvisibilityEffect: false,
      updatedAt: undefined,
      updatedBy: 'admin@test.com',
    }
  );
});

test('getAgencyAdSlotAfterListing inserts banners every N listings and skips trailing last item', () => {
  const settings = { enabled: true, everyNListings: 4, avoidInvisibilityEffect: true };
  // 12 rendered items -> ads after indices 3 (slot 0) and 7 (slot 1), not after 11 (last item)
  const slots = Array.from({ length: 12 }, (_, idx) =>
    getAgencyAdSlotAfterListing(idx, 12, settings)
  );
  assert.deepEqual(slots, [null, null, null, 0, null, null, null, 1, null, null, null, null]);

  assert.equal(
    getAgencyAdSlotAfterListing(3, 12, { ...settings, enabled: false }),
    null
  );
  assert.equal(getAgencyAdSlotAfterListing(1, 3, settings), null);
});

test('resolveAgencyAdSlot rotates distinct creatives when only INVERSIMEDIA exists', () => {
  const onlyInversimedia = [createInversimediaDefaultMicrosite()];
  const settings = { enabled: true, everyNListings: 4, avoidInvisibilityEffect: true };

  const seenVariantIds = new Set<string>();
  const seenHeadlines = new Set<string>();
  for (let i = 0; i < 6; i += 1) {
    const slot = resolveAgencyAdSlot(i, onlyInversimedia, settings);
    assert.ok(slot);
    assert.equal(slot.agency.slug, 'inversimedia');
    seenVariantIds.add(slot.variant.id);
    seenHeadlines.add(formatAgencyAdText(slot.variant.headlineTemplate, slot.agency));
  }
  assert.equal(seenVariantIds.size, 6);
  assert.equal(seenHeadlines.size, 6);

  // Includes alternating light and dark variants
  assert.ok(AGENCY_AD_VARIANTS.some((v) => v.theme === 'dark'));
  assert.ok(AGENCY_AD_VARIANTS.some((v) => v.theme === 'light'));

  // When avoidInvisibilityEffect is disabled, keeps the first variant
  const staticSlot0 = resolveAgencyAdSlot(0, onlyInversimedia, {
    ...settings,
    avoidInvisibilityEffect: false,
  });
  const staticSlot1 = resolveAgencyAdSlot(1, onlyInversimedia, {
    ...settings,
    avoidInvisibilityEffect: false,
  });
  assert.equal(staticSlot0?.variant.id, AGENCY_AD_VARIANTS[0].id);
  assert.equal(staticSlot1?.variant.id, AGENCY_AD_VARIANTS[0].id);
});
