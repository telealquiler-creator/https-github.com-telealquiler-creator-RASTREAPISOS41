import test from 'node:test';
import assert from 'node:assert/strict';
import { isAgencySuspectAdvertiser, parseNaturalSearchQuery } from './naturalSearch';

test('parseNaturalSearchQuery extracts type, area, neighborhood, price and features', () => {
  const parsed = parseNaturalSearchQuery(
    'piso de 80 m² en Ruzafa hasta 1.100 € con terraza y ascensor',
    'Alquiler'
  );
  assert.equal(parsed.operation, 'Alquiler');
  assert.equal(parsed.propertyType, 'Piso');
  assert.equal(parsed.neighborhood, 'Russafa');
  assert.equal(parsed.city, 'València');
  assert.equal(parsed.minAreaSqm, 80);
  assert.equal(parsed.maxPrice, 1100);
  assert.deepEqual(parsed.features.sort(), ['Ascensor', 'Terraza']);
});

test('parseNaturalSearchQuery detects Venta and k-notation prices', () => {
  const parsed = parseNaturalSearchQuery('comprar ático 3 habs en Benimaclet max 250k');
  assert.equal(parsed.operation, 'Venta');
  assert.equal(parsed.propertyType, 'Ático');
  assert.equal(parsed.neighborhood, 'Benimaclet');
  assert.equal(parsed.minRooms, 3);
  assert.equal(parsed.maxPrice, 250000);
});

test('isAgencySuspectAdvertiser flags corporate names and leaves private owners alone', () => {
  assert.equal(isAgencySuspectAdvertiser('Inmobiliaria Soluciones SL'), true);
  assert.equal(isAgencySuspectAdvertiser('Fincas del Turia'), true);
  assert.equal(isAgencySuspectAdvertiser('María'), false);
  assert.equal(isAgencySuspectAdvertiser('Fco'), false);
});

test('parseNaturalSearchQuery matches cities regardless of accent presence or direction', () => {
  assert.equal(parseNaturalSearchQuery('piso en valencia').city, 'València');
  assert.equal(parseNaturalSearchQuery('piso en valéncia').city, 'València');
  assert.equal(parseNaturalSearchQuery('piso en València').city, 'València');
  assert.equal(parseNaturalSearchQuery('piso en xativa').city, 'Xàtiva');
  assert.equal(parseNaturalSearchQuery('piso en gandia').city, 'Gandia');
});
