import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getListingReportSummary,
  resetListingReports,
  resolveReporterWeightMultiplier,
  submitCommunityReport,
  formatRelativeReportTimeEs,
  type CommunityReportEntry,
} from './communityReports';

const BASE_NOW = new Date('2026-12-30T12:00:00.000Z').getTime();

test('single user report never pauses listing and blocks duplicate reason within 24h', () => {
  let reports: CommunityReportEntry[] = [];

  const first = submitCommunityReport({
    reports,
    listingId: 'rp-1',
    userHash: 'u_alice',
    reason: 'already_rented',
    weightMultiplier: 1.0,
    nowMs: BASE_NOW,
  });
  assert.equal(first.ok, true);
  assert.equal(first.summary.statusFlag, 'ok');
  assert.equal(first.summary.score, 1.5);
  assert.equal(first.summary.counts.already_rented, 1);

  reports = first.reports;

  // Duplicate same reason within 24h must be blocked
  const dup = submitCommunityReport({
    reports,
    listingId: 'rp-1',
    userHash: 'u_alice',
    reason: 'already_rented',
    weightMultiplier: 1.0,
    nowMs: BASE_NOW + 60 * 60 * 1000,
  });
  assert.equal(dup.ok, false);
  assert.equal(dup.duplicate, true);
  assert.equal(dup.summary.counts.already_rented, 1);

  // Even adding another reason from the same user keeps uniqueReporters=1 and does not pause
  const secondReason = submitCommunityReport({
    reports,
    listingId: 'rp-1',
    userHash: 'u_alice',
    reason: 'unavailable',
    weightMultiplier: 1.0,
    nowMs: BASE_NOW + 2 * 60 * 60 * 1000,
  });
  assert.equal(secondReason.ok, true);
  assert.equal(secondReason.summary.uniqueReporters, 1);
  assert.notEqual(secondReason.summary.statusFlag, 'under_review');
});

test('two distinct users with already_rented/unavailable pause listing (under_review)', () => {
  let reports: CommunityReportEntry[] = [];

  reports = submitCommunityReport({
    reports,
    listingId: 'rp-2',
    userHash: 'u_one',
    reason: 'already_rented',
    weightMultiplier: 1.0,
    nowMs: BASE_NOW,
  }).reports;

  const second = submitCommunityReport({
    reports,
    listingId: 'rp-2',
    userHash: 'u_two',
    reason: 'unavailable',
    weightMultiplier: 0.5, // even trial weight counts toward 2 distinct high-risk users
    nowMs: BASE_NOW + 30 * 60 * 1000,
  });
  assert.equal(second.summary.statusFlag, 'under_review');
  assert.equal(second.summary.distinctHighRiskUsers24h, 2);
});

test('warning threshold triggers at 2.0 points without pausing', () => {
  let reports: CommunityReportEntry[] = [];
  reports = submitCommunityReport({
    reports,
    listingId: 'rp-3',
    userHash: 'u_one',
    reason: 'already_rented', // 1.5
    weightMultiplier: 1.0,
    nowMs: BASE_NOW,
  }).reports;
  const second = submitCommunityReport({
    reports,
    listingId: 'rp-3',
    userHash: 'u_two',
    reason: 'no_answer', // 0.5 -> total 2.0
    weightMultiplier: 1.0,
    nowMs: BASE_NOW + 10 * 60 * 1000,
  });
  assert.equal(second.summary.score, 2.0);
  assert.equal(second.summary.statusFlag, 'warning');
});

test('rejected (me descarta) stays low weight and never triggers warning on its own', () => {
  let reports: CommunityReportEntry[] = [];
  for (let i = 0; i < 4; i++) {
    reports = submitCommunityReport({
      reports,
      listingId: 'rp-4',
      userHash: `u_${i}`,
      reason: 'rejected',
      weightMultiplier: 1.0,
      nowMs: BASE_NOW + i * 1000,
    }).reports;
  }
  const summary = getListingReportSummary('rp-4', reports, null, BASE_NOW + 10_000);
  assert.equal(summary.score, 1.0);
  assert.equal(summary.statusFlag, 'ok');
});

test('resetListingReports archives active entries and issues reward notice on confirmation', () => {
  let reports: CommunityReportEntry[] = [];
  reports = submitCommunityReport({
    reports,
    listingId: 'rp-5',
    userHash: 'u_helper',
    reason: 'already_rented',
    weightMultiplier: 1.0,
    nowMs: BASE_NOW,
  }).reports;

  const result = resetListingReports({
    reports,
    listingId: 'rp-5',
    listingRef: 'RP-0005',
    confirmedReason: 'already_rented',
    nowIso: new Date(BASE_NOW + 5000).toISOString(),
  });
  assert.equal(result.archivedCount, 1);
  assert.equal(result.newRewards.length, 1);
  assert.equal(result.newRewards[0].userHash, 'u_helper');
  assert.equal(result.newRewards[0].bonusHours, 12);

  const after = getListingReportSummary('rp-5', result.reports, 'u_helper', BASE_NOW + 6000);
  assert.equal(after.totalActive48h, 0);
  assert.equal(after.statusFlag, 'ok');
});

test('reporter weight multiplier respects paid/trusted vs new trial user', () => {
  assert.equal(
    resolveReporterWeightMultiplier({ isPaidOrTrusted: true, nowMs: BASE_NOW }),
    1.0
  );
  assert.equal(
    resolveReporterWeightMultiplier({
      isPaidOrTrusted: false,
      accountCreatedAtIso: new Date(BASE_NOW - 60 * 60 * 1000).toISOString(),
      nowMs: BASE_NOW,
    }),
    0.5
  );
  assert.equal(
    resolveReporterWeightMultiplier({
      isPaidOrTrusted: false,
      accountCreatedAtIso: new Date(BASE_NOW - 10 * 24 * 60 * 60 * 1000).toISOString(),
      nowMs: BASE_NOW,
    }),
    1.0
  );
});

test('formatRelativeReportTimeEs returns human readable spanish strings', () => {
  assert.equal(
    formatRelativeReportTimeEs(new Date(BASE_NOW - 15 * 60_000).toISOString(), BASE_NOW),
    'hace 15 min'
  );
  assert.equal(
    formatRelativeReportTimeEs(new Date(BASE_NOW - 2 * 3600_000).toISOString(), BASE_NOW),
    'hace 2 h'
  );
});
