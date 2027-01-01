import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDefaultQualitiesCatalog,
  consolidateQualitiesCatalog,
  reconcileAndUpsertQualities,
  slugifyQualityId,
  splitCompoundQuality,
} from './propertyQualities';

test('reconcileAndUpsertQualities merges synonyms across portals without duplicates', () => {
  const base = buildDefaultQualitiesCatalog('2026-01-01T00:00:00.000Z');
  const res = reconcileAndUpsertQualities(
    base,
    [
      'A/A',
      'Aire acond.',
      'Aire acondicionado frío/calor',
      'Plaza de garaje incluida en el precio',
      'Parking',
      'Garaje',
      'Solo acceso exterior adaptado para personas con movilidad reducida',
      'Segunda mano/buen estado',
    ],
    'Idealista',
    '2026-01-02T00:00:00.000Z'
  );

  assert.equal(res.newlyCreated.length, 0);
  assert.ok(res.mergedCount >= 4);
  assert.deepEqual(
    res.canonicalLabels.sort(),
    [
      'Acceso adaptado movilidad reducida',
      'Aire acondicionado',
      'Buen estado',
      'Plaza de garaje incluida',
    ].sort()
  );

  // Confirm no duplicate canonical names exist in nextCatalog
  const names = res.nextCatalog.map((q) => q.canonicalName.toLowerCase());
  assert.equal(new Set(names).size, names.length);
});

test('reconcileAndUpsertQualities auto-creates brand-new portal qualities once and splits compounds', () => {
  const base = buildDefaultQualitiesCatalog('2026-01-01T00:00:00.000Z');
  const first = reconcileAndUpsertQualities(
    base,
    [
      'zonas comunes piscina jardín',
      'Pista de pádel',
      'pista de padel',
      'Pérgola bioclimática',
    ],
    'Idealista'
  );

  assert.equal(first.newlyCreated.length, 2);
  assert.deepEqual(
    first.newlyCreated.map((q) => q.canonicalName).sort(),
    ['Pista de pádel', 'Pérgola bioclimática'].sort()
  );
  assert.ok(first.canonicalLabels.includes('Zonas comunes'));
  assert.ok(first.canonicalLabels.includes('Piscina'));
  assert.ok(first.canonicalLabels.includes('Jardín'));

  // Second portal imports same custom quality — must reuse, NOT duplicate!
  const second = reconcileAndUpsertQualities(
    first.nextCatalog,
    ['Pista de padel'],
    'Fotocasa'
  );
  assert.equal(second.newlyCreated.length, 0);
  const padel = second.nextCatalog.find((q) => q.id === slugifyQualityId('Pista de pádel'));
  assert.ok(padel);
  assert.ok(padel.sourcePortals.includes('Idealista'));
  assert.ok(padel.sourcePortals.includes('Fotocasa'));
});

test('consolidateQualitiesCatalog collapses duplicate/triplicate/quadruplicate records', () => {
  const dirty = [
    ...buildDefaultQualitiesCatalog(),
    {
      id: 'dup-1',
      canonicalName: 'Aire acond.',
      category: 'Otros' as const,
      aliases: [],
      sourcePortals: ['Fotocasa'],
      usageCount: 3,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'dup-2',
      canonicalName: 'a/a',
      category: 'Otros' as const,
      aliases: ['Clima'],
      sourcePortals: ['Pisos.com'],
      usageCount: 2,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'dup-3',
      canonicalName: 'Garaje incluido',
      category: 'Otros' as const,
      aliases: [],
      sourcePortals: ['Habitaclia'],
      usageCount: 4,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ];

  const { catalog, mergedDuplicates } = consolidateQualitiesCatalog(dirty);
  assert.equal(mergedDuplicates, 3);
  const ac = catalog.find((q) => q.canonicalName === 'Aire acondicionado');
  assert.ok(ac);
  assert.equal(ac.usageCount, 5);
  assert.ok(ac.sourcePortals.includes('Fotocasa'));
  assert.ok(ac.sourcePortals.includes('Pisos.com'));
  assert.ok(ac.aliases.includes('Clima'));
  assert.deepEqual(splitCompoundQuality('Piscina y jardín'), ['Piscina', 'jardín']);
});
