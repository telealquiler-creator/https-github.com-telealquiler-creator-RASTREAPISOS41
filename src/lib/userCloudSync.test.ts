import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAlertData,
  buildContractDraftData,
  buildDocumentData,
  buildExpedienteData,
  buildProcedureData,
  buildSavedFilterData,
  buildTicketData,
  diffRecordsById,
  EMPTY_CLOUD_FILTERS,
  isTextLikeDocument,
  MAX_INLINE_DOC_TEXT_CHARS,
  sanitizeCloudDocId,
  sanitizeUserPreferences,
} from './userCloudSyncPayloads';

test('sanitizeCloudDocId removes disallowed characters and preserves valid ids', () => {
  assert.equal(sanitizeCloudDocId('flt-123_abc'), 'flt-123_abc');
  assert.equal(sanitizeCloudDocId('bad/id with spaces!'), 'badidwithspaces');
  assert.match(sanitizeCloudDocId('///'), /^item-/);
});

test('buildSavedFilterData preserves all extended FilterState fields and ownerId', () => {
  const payload = buildSavedFilterData('uid_123', {
    id: 'flt-1',
    name: 'Valencia Ruzafa',
    filters: {
      ...EMPTY_CLOUD_FILTERS,
      provinces: ['València'],
      photoFilter: 'with',
      portals: ['Idealista'],
      rooms: ['2'],
      bathrooms: ['1'],
      elevator: ['Sí'],
      areaRanges: ['60-90'],
      features: ['Terraza'],
    },
    selectedOperations: ['Alquiler'],
    selectedPropertyTypes: ['Piso'],
    hideNoAnswer: true,
    hideRejected: false,
    nearby: { lat: 39.46, lng: -0.37, radiusKm: 5, label: 'Centro' },
    createdAt: '2027-01-01T10:00:00.000Z',
    updatedAt: '2027-01-01T10:05:00.000Z',
  });
  assert.equal(payload.ownerId, 'uid_123');
  assert.equal(payload.id, 'flt-1');
  assert.equal((payload.filters as { photoFilter: string }).photoFilter, 'with');
  assert.deepEqual((payload.filters as { portals: string[] }).portals, ['Idealista']);
  assert.deepEqual((payload.filters as { features: string[] }).features, ['Terraza']);
  assert.equal(payload.hideNoAnswer, true);
  assert.deepEqual(payload.selectedOperations, ['Alquiler']);
});

test('buildDocumentData stores small text content in cloud and omits oversized contentText', () => {
  const small = buildDocumentData('uid_1', {
    id: 'doc-1',
    expedienteId: 'exp-1',
    title: 'Contrato',
    fileName: 'contrato.html',
    category: 'contratos_arras',
    mimeType: 'text/html',
    sizeBytes: 120,
    tags: ['generado'],
    notes: 'nota',
    source: 'generado',
    contentText: '<h1>Contrato</h1>',
    createdAt: '2027-01-01T10:00:00.000Z',
    updatedAt: '2027-01-01T10:00:00.000Z',
  });
  assert.equal(small.contentStoredInCloud, true);
  assert.equal(small.contentText, '<h1>Contrato</h1>');

  const huge = buildDocumentData('uid_1', {
    id: 'doc-2',
    expedienteId: 'exp-1',
    title: 'Grande',
    fileName: 'grande.txt',
    category: 'otros',
    mimeType: 'text/plain',
    sizeBytes: MAX_INLINE_DOC_TEXT_CHARS + 50,
    tags: [],
    notes: '',
    source: 'upload',
    contentText: 'a'.repeat(MAX_INLINE_DOC_TEXT_CHARS + 50),
    createdAt: '2027-01-01T10:00:00.000Z',
    updatedAt: '2027-01-01T10:00:00.000Z',
  });
  assert.equal(huge.contentStoredInCloud, false);
  assert.equal('contentText' in huge, false);
});

test('all entity payload builders enforce ownerId and safe bounds', () => {
  const alert = buildAlertData('u1', {
    id: 'alt-1',
    name: 'Alerta Valencia',
    email: 'test@example.com',
    active: true,
    filters: EMPTY_CLOUD_FILTERS,
    selectedOperations: ['Alquiler'],
    selectedPropertyTypes: ['Piso'],
    createdAt: '2027-01-01T10:00:00.000Z',
    updatedAt: '2027-01-01T10:00:00.000Z',
    lastMatchCount: 4,
  });
  assert.equal(alert.ownerId, 'u1');
  assert.equal(alert.lastMatchCount, 4);

  const proc = buildProcedureData('u1', {
    id: 'proc-1',
    templateId: 'alq-basico',
    title: 'Firma contrato',
    category: 'alquiler',
    status: 'en-curso',
    notes: 'Revisar fianza',
    steps: [{ id: 's1', label: 'DNI', done: true }],
    createdAt: '2027-01-01T10:00:00.000Z',
    updatedAt: '2027-01-01T10:00:00.000Z',
  });
  assert.equal(proc.ownerId, 'u1');
  assert.equal((proc.steps as Array<{ done: boolean }>)[0].done, true);

  const exp = buildExpedienteData('u1', {
    id: 'exp-1',
    name: 'Piso Ruzafa',
    operation: 'alquiler_vivienda',
    status: 'en_curso',
    address: 'Calle Cuba',
    reference: 'REF-1',
    clientName: 'Ana',
    notes: '',
    createdAt: '2027-01-01T10:00:00.000Z',
    updatedAt: '2027-01-01T10:00:00.000Z',
  });
  assert.equal(exp.ownerId, 'u1');

  const draft = buildContractDraftData('u1', {
    id: 'drf-1',
    templateId: 'alquiler-vivienda-2026',
    title: 'Borrador 1',
    values: { renta: '950' },
    updatedAt: '2027-01-01T10:00:00.000Z',
  });
  assert.equal(draft.ownerId, 'u1');

  const ticket = buildTicketData('u1', {
    id: 'tkt-1',
    code: 'TK-0001',
    subject: 'Duda',
    message: 'Hola',
    category: 'soporte',
    priority: 'media',
    status: 'abierto',
    source: 'ticket',
    createdAt: '2027-01-01T10:00:00.000Z',
    updatedAt: '2027-01-01T10:00:00.000Z',
  });
  assert.equal(ticket.ownerId, 'u1');
});

test('isTextLikeDocument, sanitizeUserPreferences, and diffRecordsById behave accurately', () => {
  assert.equal(isTextLikeDocument('text/html', 'a.html'), true);
  assert.equal(isTextLikeDocument('application/octet-stream', 'notas.md'), true);
  assert.equal(isTextLikeDocument('application/pdf', 'contrato.pdf'), false);

  const prefs = sanitizeUserPreferences({
    premiumOnboardingSeen: true,
    contractsChecklistChecked: { item1: true, bad: 'yes' },
    contractsChecklistNotes: { item1: 'ok', bad: 123 },
  });
  assert.equal(prefs.premiumOnboardingSeen, true);
  assert.deepEqual(prefs.contractsChecklistChecked, { item1: true });
  assert.deepEqual(prefs.contractsChecklistNotes, { item1: 'ok' });

  const diff = diffRecordsById(
    [
      { id: 'a', updatedAt: '1' },
      { id: 'b', updatedAt: '1' },
    ],
    [
      { id: 'a', updatedAt: '1' },
      { id: 'c', updatedAt: '2' },
    ]
  );
  assert.deepEqual(diff.upserted, [{ id: 'c', updatedAt: '2' }]);
  assert.deepEqual(diff.deletedIds, ['b']);
});
