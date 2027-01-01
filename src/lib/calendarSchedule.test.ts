import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVisitChartBuckets,
  buildVisitsReportCsv,
  computeVisitReportStats,
  filterVisitsForReport,
  isValidTimeRange,
  sortAvailabilitySlots,
} from './calendarSchedule';
import type { ScheduledVisit } from '../types';

const sampleVisits: ScheduledVisit[] = [
  {
    id: 'v1',
    listingId: 'l1',
    listingRef: 'RP-101',
    title: 'Visita Ático Centro',
    address: 'Calle Mayor 10',
    city: 'Madrid',
    price: 1200,
    date: '2026-12-28',
    time: '10:00',
    durationMinutes: 45,
    status: 'confirmada',
    notes: 'Llevar DNI',
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'v2',
    listingId: 'l2',
    listingRef: 'RP-102',
    title: 'Visita Estudio Norte',
    address: 'Av. Norte 3',
    city: 'Madrid',
    price: 850,
    date: '2026-12-28',
    time: '12:00',
    durationMinutes: 30,
    status: 'pendiente',
    notes: '',
    createdAt: '2026-12-21T10:00:00.000Z',
    updatedAt: '2026-12-21T10:00:00.000Z',
  },
  {
    id: 'v3',
    listingId: '',
    listingRef: '',
    title: 'Cita cancelada',
    address: '',
    city: 'Barcelona',
    price: 0,
    date: '2026-12-20',
    time: '17:00',
    durationMinutes: 30,
    status: 'cancelada',
    notes: '=SUM(1,2)',
    createdAt: '2026-12-19T10:00:00.000Z',
    updatedAt: '2026-12-19T10:00:00.000Z',
  },
  {
    id: 'v4',
    listingId: '',
    listingRef: '',
    title: 'Visita ya realizada',
    address: 'Plaza España 1',
    city: 'Sevilla',
    price: 950,
    date: '2026-12-29',
    time: '09:30',
    durationMinutes: 60,
    status: 'realizada',
    notes: '',
    createdAt: '2026-12-22T10:00:00.000Z',
    updatedAt: '2026-12-22T10:00:00.000Z',
  },
];

test('availability time validation and sorting work correctly', () => {
  assert.equal(isValidTimeRange('09:00', '13:30'), true);
  assert.equal(isValidTimeRange('13:30', '09:00'), false);
  assert.equal(isValidTimeRange('10:00', '10:00'), false);
  assert.equal(isValidTimeRange('9:00', '10:00'), false);

  const sorted = sortAvailabilitySlots([
    { id: 'b', dayOfWeek: 2, startTime: '16:00', endTime: '19:00' },
    { id: 'a', dayOfWeek: 0, startTime: '10:00', endTime: '12:00' },
    { id: 'c', dayOfWeek: 0, startTime: '08:30', endTime: '09:30' },
  ]);
  assert.deepEqual(
    sorted.map((s) => s.id),
    ['c', 'a', 'b']
  );
});

test('filterVisitsForReport, stats, buckets and CSV export handle real visits cleanly', () => {
  const now = new Date(2026, 11, 30);
  const last7 = filterVisitsForReport(sampleVisits, '7d', 'todas', now);
  assert.deepEqual(
    last7.map((v) => v.id),
    ['v1', 'v2', 'v4']
  );

  const stats = computeVisitReportStats(sampleVisits);
  assert.deepEqual(stats, {
    total: 4,
    confirmed: 2,
    completed: 1,
    cancelled: 1,
    pending: 1,
  });

  const buckets = buildVisitChartBuckets(sampleVisits);
  assert.equal(buckets.length, 3);
  const dec28 = buckets.find((b) => b.key === '2026-12-28');
  assert.ok(dec28);
  assert.equal(dec28.confirmed, 1);
  assert.equal(dec28.pending, 1);
  assert.equal(dec28.cancelled, 0);

  const csv = buildVisitsReportCsv(sampleVisits);
  assert.ok(csv.includes('"Fecha";"Hora"'));
  assert.ok(csv.includes('"\'=SUM(1,2)"'), 'CSV must neutralize formula injection');
});
