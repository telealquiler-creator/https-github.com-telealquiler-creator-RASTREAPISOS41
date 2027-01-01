import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildListingDescriptionNarrationText,
  type ProcessedListingDescription,
} from './listingDescription';

test('buildListingDescriptionNarrationText strips emojis and expands units for Spanish speech', () => {
  const sample: ProcessedListingDescription = {
    headline: '🏡 Piso por 900 €/mes con 85 m² en Patraix',
    sections: [
      {
        emoji: '📍',
        title: 'Espacio y distribución',
        text: 'Cuenta con 3 hab. y terraza · 10 % más barato.',
      },
    ],
    highlights: [{ emoji: '☀️', label: 'Luminoso' }],
    closingCta: '📞 Llama hoy mismo a Irina (617 922 247)',
  };

  const narrated = buildListingDescriptionNarrationText(sample);

  assert.doesNotMatch(narrated, /[\p{Extended_Pictographic}]/u);
  assert.match(narrated, /900 euros al mes/i);
  assert.match(narrated, /85 metros cuadrados/i);
  assert.match(narrated, /3 habitaciones/i);
  assert.match(narrated, /10 por ciento/i);
  assert.match(narrated, /Espacio y distribución\./);
  assert.match(narrated, /Llama hoy mismo a Irina \(617 922 247\)\./);
});
