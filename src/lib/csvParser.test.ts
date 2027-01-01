import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deduplicateListings,
  detectNoPhoto,
  detectOperation,
  extractPhotoCount,
  extractStreetAndNumber,
  isValenciaProvinceListing,
  mergeSyncedListings,
  parseRastreaPisosCsv,
} from './csvParser';
import { getOriginalAdPhotoLabel } from './listingFilters';

test('detectOperation classifies Venta accurately from explicit column, URL, and title without false positives', () => {
  assert.equal(detectOperation('Venta', 'Piso en Ruzafa', ''), 'Venta');
  assert.equal(detectOperation('comprar', 'Piso', ''), 'Venta');
  assert.equal(detectOperation('Alquiler', 'Piso en venta', 'https://www.idealista.com/venta-viviendas/1/'), 'Alquiler');
  assert.equal(
    detectOperation('', 'Piso', 'https://www.idealista.com/venta-viviendas/valencia/123/'),
    'Venta'
  );
  assert.equal(
    detectOperation('', 'Piso en venta', 'https://www.idealista.com/inmueble/123/'),
    'Venta'
  );
  assert.equal(
    detectOperation('', 'Habitación con ventana exterior', 'https://www.idealista.com/inmueble/123/'),
    'Alquiler'
  );
  assert.equal(
    detectOperation('', 'Piso luminoso', 'https://www.fotocasa.es/es/alquiler/vivienda/valencia/123/d'),
    'Alquiler'
  );
});

test('parseRastreaPisosCsv parses Venta listings with explicit OPERACIÓN column and uses en venta fallback description', () => {
  const csv = [
    'FECHA,CONTACTO,INMUEBLE,BARRIO / ZONA,PRECIO,CALLE Y ESPACIOS,DESCRIPCION,OPERACIÓN,GESTION,URL',
    '"29/12/2026","Carlos\n612345678","Piso\nIDEALISTA","RuzafaValència 46006","245.000 €\n2.450 €/m²","Calle Cádiz, 100 m² 3 hab. 2 baños\nAscensor Amueblado","Sin descripción","Venta","","https://www.idealista.com/inmueble/999001/"',
    '"29/12/2026","Lucía\n698765432","Piso\nIDEALISTA","BenimacletValència 46020","1.100 €\n15 €/m²","Calle Mistral, 75 m² 2 hab. 1 baño\nAscensor","Sin descripción","Alquiler","","https://www.idealista.com/inmueble/999002/"',
  ].join('\n');

  const listings = parseRastreaPisosCsv(csv);
  assert.equal(listings.length, 2);

  const sale = listings[0];
  assert.equal(sale.operation, 'Venta');
  assert.equal(sale.price, 245000);
  assert.equal(sale.type, 'Piso');
  assert.match(sale.description, /en venta/i);
  assert.doesNotMatch(sale.description, /en alquiler/i);

  const rental = listings[1];
  assert.equal(rental.operation, undefined);
  assert.equal(rental.price, 1100);
  assert.match(rental.description, /en alquiler/i);
});

test('parseRastreaPisosCsv detects Venta from INMUEBLE text even without an OPERACIÓN column', () => {
  const csv = [
    'FECHA,CONTACTO,INMUEBLE,BARRIO / ZONA,PRECIO,CALLE Y ESPACIOS,DESCRIPCION',
    '"29/12/2026","Ana\n655111222","Ático en venta\nFOTOCASA","El CarmenValència 46003","320.000 €","Calle Alta, 90 m² 2 hab. 2 baños\nTerraza","Ático reformado con terraza soleada"',
  ].join('\n');

  const listings = parseRastreaPisosCsv(csv);
  assert.equal(listings.length, 1);
  assert.equal(listings[0].operation, 'Venta');
  assert.equal(listings[0].type, 'Ático');
  assert.equal(listings[0].price, 320000);
});

test('extractStreetAndNumber splits glued portal number and areaSqm cleanly', () => {
  assert.deepEqual(extractStreetAndNumber("calle d'Enric Navarro, 2465 m² 3 hab.", 65), {
    street: "calle d'Enric Navarro",
    streetNumber: '24',
  });
  assert.deepEqual(extractStreetAndNumber('calle de Yecla, 599 m² 2 hab.', 99), {
    street: 'calle de Yecla',
    streetNumber: '5',
  });
  assert.deepEqual(extractStreetAndNumber('calle Guillem de Castro, 138110 m² 3 hab.', 110), {
    street: 'calle Guillem de Castro',
    streetNumber: '138',
  });
  assert.deepEqual(extractStreetAndNumber('calle Colón, 14 80 m² 2 hab.', 80), {
    street: 'calle Colón',
    streetNumber: '14',
  });
  assert.deepEqual(extractStreetAndNumber('— 80 m² 2 hab.', 80), { street: '' });
  assert.deepEqual(extractStreetAndNumber('calle Cádiz, 100 m² 3 hab.', 100), {
    street: 'calle Cádiz',
  });
});

test('isValenciaProvinceListing removes Madrid, Vigo, Pontevedra and non-46 postal codes while keeping real Valencia towns', () => {
  assert.equal(
    isValenciaProvinceListing({
      province: 'Madrid',
      city: 'Collado Villalba',
      neighborhood: 'Centro',
      street: 'calle Real',
    }),
    false
  );
  assert.equal(
    isValenciaProvinceListing({
      province: 'Valencia',
      city: 'Vigo',
      neighborhood: 'Vigo Centro urbano',
      street: 'rúa de Aragón',
      listingUrl: 'https://www.fotocasa.es/es/alquiler/vivienda/vigo/123/d',
    }),
    false
  );
  assert.equal(
    isValenciaProvinceListing({
      province: 'Valencia',
      city: 'Pontevedra',
      neighborhood: 'Centro',
      street: 'calle Echegaray',
      listingUrl: 'https://www.pisos.com/alquilar/piso-centro_echegaray36002-945856_109800/',
    }),
    false
  );
  assert.equal(
    isValenciaProvinceListing({
      province: 'Valencia',
      city: 'Villanueva de Castellon',
      neighborhood: 'Villanueva de Castellon',
      street: 'avenida de Madrid',
    }),
    true
  );
  assert.equal(
    isValenciaProvinceListing({
      province: 'Valencia',
      city: 'València',
      neighborhood: 'Ruzafa',
      street: 'calle de Alicante',
    }),
    true
  );
});

test('detectNoPhoto and parseRastreaPisosCsv detect glued Sin foto labels in column 0 and update on sync merge', () => {
  assert.equal(detectNoPhoto('PUBLICADO\n24/12/2026\nhace 2 días\nNUEVOSin foto'), true);
  assert.equal(detectNoPhoto('PUBLICADO\n24/12/2026\nhace 2 días\n↓ BAJADASin foto'), true);
  assert.equal(detectNoPhoto('SIN FOTO'), true);
  assert.equal(detectNoPhoto('PUBLICADO\n24/12/2026\nhace 2 días\nNUEVO'), false);

  const csv = [
    'FECHA,CONTACTO,INMUEBLE,BARRIO / ZONA,PRECIO,CALLE Y ESPACIOS,DESCRIPCION',
    '"PUBLICADO\n29/12/2026\nNUEVOSin foto","Marta\n612345678","Piso\nIDEALISTA","RuzafaValència 46006","950 €\n12 €/m²","Calle Cádiz, 80 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
    '"PUBLICADO\n29/12/2026\nNUEVO","Luis\n698765432","Piso\nIDEALISTA","PatraixValència 46014","850 €\n11 €/m²","Calle Cuenca, 75 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
  ].join('\n');

  const parsed = parseRastreaPisosCsv(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].noPhoto, true);
  assert.equal(parsed[1].noPhoto, undefined);

  // When a later sync removes "Sin foto" from the same listing, mergeSyncedListings clears noPhoto.
  const csvWithPhoto = [
    'FECHA,CONTACTO,INMUEBLE,BARRIO / ZONA,PRECIO,CALLE Y ESPACIOS,DESCRIPCION',
    '"PUBLICADO\n29/12/2026\nNUEVO","Marta\n612345678","Piso\nIDEALISTA","RuzafaValència 46006","950 €\n12 €/m²","Calle Cádiz, 80 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
  ].join('\n');
  const incoming = parseRastreaPisosCsv(csvWithPhoto);
  const merged = mergeSyncedListings([parsed[0]], incoming, '2026-12-30T10:00:00.000Z', {
    removeMissing: true,
  });
  assert.equal(merged.listings.length, 1);
  assert.equal(merged.listings[0].noPhoto, undefined);
});

test('extractPhotoCount parses numeric photo counts from column 0 and preserves them across sync merges', () => {
  assert.equal(extractPhotoCount('14 fotos'), 14);
  assert.equal(extractPhotoCount('PUBLICADO\n24/12/2026\nNUEVO5 fotos'), 5);
  assert.equal(extractPhotoCount('PUBLICADO\n24/12/2026\n14 fotosNUEVO'), 14);
  assert.equal(extractPhotoCount('1 foto'), 1);
  assert.equal(extractPhotoCount('0 fotos'), 0);
  assert.equal(extractPhotoCount('PUBLICADO\n24/12/2026\nNUEVOSin foto'), 0);
  assert.equal(extractPhotoCount('PUBLICADO\n04/12/2026\nNUEVO📷9'), 9);
  assert.equal(extractPhotoCount('PUBLICADO\n25/12/2026\n↓ BAJADA📷15'), 15);
  assert.equal(extractPhotoCount('PUBLICADO\n25/12/2026\n📸 1'), 1);
  assert.equal(extractPhotoCount('PUBLICADO\n25/12/2026\nNUEVO📷'), undefined);
  assert.equal(extractPhotoCount('PUBLICADO\n24/12/2026\nNUEVO'), undefined);
  assert.equal(extractPhotoCount('3 fotografías'), undefined);

  const csvInitial = [
    'FECHA,CONTACTO,INMUEBLE,BARRIO / ZONA,PRECIO,CALLE Y ESPACIOS,DESCRIPCION',
    '"PUBLICADO\n29/12/2026\n0 fotos","Elena\n611222333","Piso\nIDEALISTA","RuzafaValència 46006","950 €\n12 €/m²","Calle Cádiz, 80 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
    '"PUBLICADO\n29/12/2026\n14 fotos","Pedro\n622333444","Piso\nIDEALISTA","PatraixValència 46014","850 €\n11 €/m²","Calle Cuenca, 75 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
    '"PUBLICADO\n29/12/2026\n1 foto","Sofia\n633444555","Piso\nIDEALISTA","BenimacletValència 46020","900 €\n12 €/m²","Calle Mistral, 70 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
  ].join('\n');

  const initial = parseRastreaPisosCsv(csvInitial);
  assert.equal(initial.length, 3);
  assert.equal(initial[0].photoCount, 0);
  assert.equal(initial[0].noPhoto, true);
  assert.equal(initial[1].photoCount, 14);
  assert.equal(initial[1].noPhoto, undefined);
  assert.equal(initial[2].photoCount, 1);
  assert.equal(initial[2].noPhoto, undefined);

  // Sync updates 0 fotos -> 12 fotos (clearing noPhoto) and 14 fotos -> 5 fotos.
  const csvUpdated = [
    'FECHA,CONTACTO,INMUEBLE,BARRIO / ZONA,PRECIO,CALLE Y ESPACIOS,DESCRIPCION',
    '"PUBLICADO\n29/12/2026\n12 fotos","Elena\n611222333","Piso\nIDEALISTA","RuzafaValència 46006","950 €\n12 €/m²","Calle Cádiz, 80 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
    '"PUBLICADO\n29/12/2026\n5 fotos","Pedro\n622333444","Piso\nIDEALISTA","PatraixValència 46014","850 €\n11 €/m²","Calle Cuenca, 75 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
  ].join('\n');
  const incoming = parseRastreaPisosCsv(csvUpdated);
  const merged = mergeSyncedListings(
    [initial[0], initial[1]],
    incoming,
    '2026-12-30T10:00:00.000Z',
    { removeMissing: true }
  );
  const elena = merged.listings.find((l) => l.advertiserName === 'Elena');
  const pedro = merged.listings.find((l) => l.advertiserName === 'Pedro');
  assert.equal(elena?.photoCount, 12);
  assert.equal(elena?.noPhoto, undefined);
  assert.equal(pedro?.photoCount, 5);
  assert.equal(pedro?.noPhoto, undefined);

  // Sync updates 5 fotos -> 0 fotos (sets noPhoto: true).
  const csvBackToZero = [
    'FECHA,CONTACTO,INMUEBLE,BARRIO / ZONA,PRECIO,CALLE Y ESPACIOS,DESCRIPCION',
    '"PUBLICADO\n29/12/2026\n0 fotos","Pedro\n622333444","Piso\nIDEALISTA","PatraixValència 46014","850 €\n11 €/m²","Calle Cuenca, 75 m² 2 hab. 1 baño\nAscensor","Sin descripción"',
  ].join('\n');
  const zeroMerged = mergeSyncedListings(
    [pedro!],
    parseRastreaPisosCsv(csvBackToZero),
    '2026-12-30T11:00:00.000Z',
    { removeMissing: true }
  );
  assert.equal(zeroMerged.listings[0].photoCount, 0);
  assert.equal(zeroMerged.listings[0].noPhoto, true);
});

test('getOriginalAdPhotoLabel formats singular, plural, zero, and undefined counts accurately', () => {
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 14 }, 'overlay'),
    'VER 14 FOTOS REALES DEL ANUNCIO ORIGINAL'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 1 }, 'overlay'),
    'VER 1 FOTO REAL DEL ANUNCIO ORIGINAL'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 0, noPhoto: true }, 'overlay'),
    'VER FOTOS REALES DEL ANUNCIO ORIGINAL'
  );
  assert.equal(
    getOriginalAdPhotoLabel({}, 'overlay'),
    'VER FOTOS REALES DEL ANUNCIO ORIGINAL'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 14 }, 'overlay-compact'),
    'VER 14 FOTOS'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 1 }, 'overlay-compact'),
    'VER 1 FOTO'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 5 }, 'cta'),
    'Ver 5 fotos que tiene el anuncio'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 1 }, 'standard'),
    'Ver 1 foto del anuncio original'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 0 }, 'standard'),
    'Ver anuncio original'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 14 }, 'compact'),
    'Ver anuncio (14 fotos)'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 14 }, 'list3-overlay'),
    'Ver 14 fotos reales'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 14 }, 'description'),
    'Ver 14 fotos y descripción original del propietario'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 14 }, 'description-locked'),
    'Ver 14 fotos del anuncio original · Solo Premium'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 14 }, 'map-overlay'),
    'Ver 14 fotos'
  );
  assert.equal(
    getOriginalAdPhotoLabel({ photoCount: 1 }, 'map-overlay-short'),
    '1 foto'
  );
});

test('deduplicateListings preserves distinct portal URLs with different descriptions while removing duplicate URLs and identical repost descriptions', () => {
  const csv = [
    'FECHA,CONTACTO,INMUEBLE,BARRIO / ZONA,PRECIO,CALLE Y ESPACIOS,DESCRIPCION,URL',
    // Two different URLs, same owner/price/street/area, one synthetic description, one real description -> MUST BOTH STAY
    '"29/12/2026","Carlos\n612345678","Habitación\nIDEALISTA","Benaguasil\n46180","550 €","calle del Castell, 160 m² 5 hab. 4 baños","Sin descripción","https://www.idealista.com/inmueble/113338818/"',
    '"29/12/2026","Carlos\n612345678","Habitación\nIDEALISTA","Benaguasil\n46180","550 €","calle del Castell, 160 m² 4 hab. 4 baños","Habitación exterior muy luminosa con escritorio y armario empotrado grande.","https://www.idealista.com/inmueble/112469314/"',
    // Exact duplicate URL -> MUST DEDUP
    '"29/12/2026","Carlos\n612345678","Habitación\nIDEALISTA","Benaguasil\n46180","550 €","calle del Castell, 160 m² 4 hab. 4 baños","Habitación exterior muy luminosa con escritorio y armario empotrado grande.","https://www.idealista.com/inmueble/112469314/"',
    // Different URLs, same exact real description (>=20 chars) -> MUST DEDUP as repost
    '"30/12/2026","Carlos\n612345678","Habitación\nIDEALISTA","Benaguasil\n46180","550 €","calle del Castell, 160 m² 4 hab. 4 baños","Habitación exterior muy luminosa con escritorio y armario empotrado grande.","https://www.idealista.com/inmueble/199999999/"',
  ].join('\n');

  const parsed = parseRastreaPisosCsv(csv);
  assert.equal(parsed.length, 4);
  const { unique, duplicatesRemoved } = deduplicateListings(parsed);
  assert.equal(unique.length, 2);
  assert.equal(duplicatesRemoved, 2);
});


