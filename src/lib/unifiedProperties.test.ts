import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyExtractedScreenshotToDraft,
  createEmptyOwnerPropertyDraft,
} from './unifiedProperties';

test('applyExtractedScreenshotToDraft maps normalized values and tracks filled fields', () => {
  const base = createEmptyOwnerPropertyDraft('Admin');
  const { next, filledFields } = applyExtractedScreenshotToDraft(base, {
    operation: 'En venta',
    type: 'Atico luminoso',
    price: '179.000 €',
    city: 'Llombai',
    province: 'Valencia',
    neighborhood: 'Centro',
    street: 'Calle San Antonio',
    areaSqm: '95 m²',
    rooms: '3 hab.',
    bathrooms: '2',
    hasElevator: false,
    hasTerrace: true,
    advertiserName: 'Sara',
    phoneFull: '642 863 909',
    description: 'Casa luminosa con terraza.',
    isParticular: true,
  });

  assert.equal(next.operation, 'Venta');
  assert.equal(next.type, 'Ático');
  assert.equal(next.price, '179000');
  assert.equal(next.city, 'Llombai');
  assert.equal(next.neighborhood, 'Centro');
  assert.equal(next.areaSqm, '95');
  assert.equal(next.rooms, '3');
  assert.equal(next.bathrooms, '2');
  assert.equal(next.hasTerrace, true);
  assert.equal(next.hasElevator, false);
  assert.equal(next.advertiserName, 'Sara');
  assert.equal(next.phoneFull, '642 863 909');
  assert.equal(next.confirmParticular, true);
  assert.ok(filledFields.includes('Precio'));
  assert.ok(filledFields.includes('Teléfono'));
});

test('applyExtractedScreenshotToDraft preserves existing values when extracted fields are blank', () => {
  const base = {
    ...createEmptyOwnerPropertyDraft('Carlos'),
    price: '850',
    city: 'València',
    neighborhood: 'Russafa',
    phoneFull: '611222333',
  };
  const { next, filledFields } = applyExtractedScreenshotToDraft(base, {
    price: '',
    city: '   ',
    neighborhood: '',
    phoneFull: '123',
    hasAirConditioning: true,
  });

  assert.equal(next.price, '850');
  assert.equal(next.city, 'València');
  assert.equal(next.neighborhood, 'Russafa');
  assert.equal(next.phoneFull, '611222333');
  assert.equal(next.hasAirConditioning, true);
  assert.equal(filledFields.length, 0);
});
