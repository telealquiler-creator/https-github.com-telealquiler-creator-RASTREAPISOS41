import test from 'node:test';
import assert from 'node:assert/strict';
import type { PropertyListing } from '../types';
import { buildChatHistoryEntries } from './chatHistory';

const sampleListings: PropertyListing[] = [
  {
    id: 'l-1',
    reference: 101,
    rastreaReference: 'RP-0101',
    type: 'Piso',
    operation: 'Alquiler',
    availabilityLabel: 'Disponible',
    neighborhood: 'Ruzafa',
    city: 'València',
    province: 'Valencia',
    price: 950,
    areaSqm: 78,
    rooms: 2,
    bathrooms: 1,
    hasElevator: true,
    isFurnished: true,
    publishedDate: '20/12/2026',
    daysAgo: 2,
    phoneMasked: '612 *** ***',
    phoneFull: '612 345 678',
    street: 'Calle Cádiz',
    advertiserName: 'Marta',
    description: 'Luminoso en Ruzafa',
  },
  {
    id: 'l-2',
    reference: 102,
    rastreaReference: 'RP-0102',
    type: 'Habitación',
    operation: 'Alquiler',
    availabilityLabel: 'Disponible',
    neighborhood: 'Patraix',
    city: 'València',
    province: 'Valencia',
    price: 420,
    areaSqm: 16,
    rooms: 1,
    bathrooms: 1,
    hasElevator: false,
    isFurnished: true,
    publishedDate: '21/12/2026',
    daysAgo: 1,
    phoneMasked: '612 *** ***',
    phoneFull: '612345678',
    street: 'Calle Cuenca',
    advertiserName: 'Marta',
    description: 'Habitación amplia',
  },
];

test('buildChatHistoryEntries merges log and legacy whatsappMessages, groups by phone, and tracks channels', () => {
  const entries = buildChatHistoryEntries({
    listings: sampleListings,
    whatsappMessages: {
      'l-1': 'Hola Marta, me interesa el piso de Ruzafa.',
    },
    whatsappSentAt: {
      'l-1': '2026-12-25T10:00:00.000Z',
    },
    chatLog: [
      {
        id: 'log-1',
        listingId: 'l-1',
        phoneDigits: '612345678',
        channel: 'telegram',
        message: 'Hola Marta, te escribo por Telegram sobre Ruzafa.',
        sentAt: '2026-12-26T12:00:00.000Z',
      },
      {
        id: 'log-2',
        listingId: 'l-2',
        phoneDigits: '612345678',
        channel: 'whatsapp',
        message: 'Hola Marta, ¿sigue libre la habitación?',
        sentAt: '2026-12-24T09:00:00.000Z',
      },
    ],
  });

  assert.equal(entries.length, 2);
  // Newest first (l-1)
  assert.equal(entries[0].listingId, 'l-1');
  assert.equal(entries[0].rastreaReference, 'RP-0101');
  assert.equal(entries[0].channelSummary, 'ambos');
  assert.equal(entries[0].messages.length, 2);
  assert.equal(entries[0].samePhoneCount, 2);
  assert.equal(entries[0].samePhoneOtherMessagesCount, 1);

  assert.equal(entries[1].listingId, 'l-2');
  assert.equal(entries[1].channelSummary, 'whatsapp');
  assert.equal(entries[1].samePhoneCount, 2);
});

test('buildChatHistoryEntries filters by channel and accent-insensitive query', () => {
  const args = {
    listings: sampleListings,
    whatsappMessages: {
      'l-1': 'Hola Marta, me interesa el piso.',
    },
    whatsappSentAt: {
      'l-1': '2026-12-25T10:00:00.000Z',
    },
    chatLog: [
      {
        id: 'log-tg',
        listingId: 'l-2',
        phoneDigits: '612345678',
        channel: 'telegram' as const,
        message: 'Mensaje enviado por Telegram para Patraix',
        sentAt: '2026-12-26T12:00:00.000Z',
      },
    ],
  };

  const onlyTg = buildChatHistoryEntries({ ...args, channelFilter: 'telegram' });
  assert.equal(onlyTg.length, 1);
  assert.equal(onlyTg[0].listingId, 'l-2');

  const onlyWa = buildChatHistoryEntries({ ...args, channelFilter: 'whatsapp' });
  assert.equal(onlyWa.length, 1);
  assert.equal(onlyWa[0].listingId, 'l-1');

  const byRef = buildChatHistoryEntries({ ...args, searchQuery: 'rp-0102' });
  assert.equal(byRef.length, 1);
  assert.equal(byRef[0].rastreaReference, 'RP-0102');

  const byText = buildChatHistoryEntries({ ...args, searchQuery: 'patraix telegram' });
  assert.equal(byText.length, 1);
  assert.equal(byText[0].listingId, 'l-2');
});
