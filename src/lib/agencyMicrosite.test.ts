import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAgencyMonogram,
  buildMicrositePath,
  calculateAgencyMortgage,
  cloneAgencyTemplate,
  computeDemandZoneStats,
  createInversimediaDefaultMicrosite,
  estimateAgencyValuation,
  evaluateChatAvailability,
  filterAgencyAgents,
  filterAgencyProperties,
  filterPartnerAgencies,
  formatDemandDateEs,
  formatSpanishPhoneDisplay,
  getPropertiesForAgent,
  getPropertiesForPartnerAgency,
  matchBuyerDemands,
  normalizeAgencyPhoneForTel,
  normalizeAgencySlug,
  normalizeAgencyWhatsappDigits,
  parseMicrositeSlugFromPath,
} from './agencyMicrosite';

test('INVERSIMEDIA default template points contact email to inversimedia@gmail.com', () => {
  const im = createInversimediaDefaultMicrosite();
  assert.equal(im.slug, 'inversimedia');
  assert.equal(im.contactEmail, 'inversimedia@gmail.com');
  assert.equal(im.phone, '+34 685 36 75 33');
  assert.equal(im.whatsapp, '34685367533');
  assert.equal(normalizeAgencyPhoneForTel('685 367 533'), '+34685367533');
  assert.equal(normalizeAgencyPhoneForTel('+34 685 36 75 33'), '+34685367533');
  assert.equal(normalizeAgencyWhatsappDigits('34685367533'), '34685367533');
  assert.equal(normalizeAgencyWhatsappDigits('', '685 367 533'), '34685367533');
  assert.equal(formatSpanishPhoneDisplay('34685367533'), '+34 685 36 75 33');
  assert.equal(formatSpanishPhoneDisplay('685 367 533'), '+34 685 36 75 33');
  assert.equal(im.isRecommended, true);
  assert.equal(im.isTemplate, true);
  assert.ok(im.properties.length >= 6);
  assert.ok(im.blogPosts.length >= 6);
  assert.ok(im.buyers.length >= 18);
  assert.ok(im.services.length === 4);
});

test('normalizeAgencySlug and parseMicrositeSlugFromPath handle clean URLs and reserved paths', () => {
  assert.equal(normalizeAgencySlug('Costa Sol Inmobiliaria!'), 'costa-sol-inmobiliaria');
  assert.equal(normalizeAgencySlug('buscar'), 'buscar-inmobiliaria');
  assert.equal(buildAgencyMonogram('Costa Sol'), 'CS');

  assert.deepEqual(parseMicrositeSlugFromPath('/inversimedia'), {
    slug: 'inversimedia',
    pageSlug: null,
  });
  assert.deepEqual(parseMicrositeSlugFromPath('/inversimedia/nosotros'), {
    slug: 'inversimedia',
    pageSlug: 'nosotros',
  });
  assert.deepEqual(parseMicrositeSlugFromPath('/', '?microsite=mi-agencia&pagina=equipo'), {
    slug: 'mi-agencia',
    pageSlug: 'equipo',
  });
  assert.equal(parseMicrositeSlugFromPath('/'), null);
  assert.equal(parseMicrositeSlugFromPath('/buscar'), null);
  assert.equal(parseMicrositeSlugFromPath('/api/health'), null);
  assert.equal(buildMicrositePath('inversimedia', 'nosotros'), '/inversimedia/nosotros');
});

test('cloneAgencyTemplate creates an isolated agency copy keeping design and services', () => {
  const base = createInversimediaDefaultMicrosite();
  const clone = cloneAgencyTemplate(base, {
    name: 'Mediterráneo Hogar',
    contactEmail: 'hola@medhogar.es',
    city: 'Alicante',
  });
  assert.equal(clone.slug, 'mediterraneo-hogar');
  assert.equal(clone.contactEmail, 'hola@medhogar.es');
  assert.equal(clone.city, 'Alicante');
  assert.equal(clone.isRecommended, false);
  assert.equal(clone.isTemplate, false);
  assert.equal(clone.properties.length, 0);
  assert.equal(clone.clients.length, 0);
  assert.equal(clone.buyers.length, 0);
  assert.equal(clone.colors.primaryDark, base.colors.primaryDark);
  assert.equal(clone.services.length, base.services.length);
});

test('evaluateChatAvailability respects weekday schedule, hours, and manual overrides', () => {
  const schedule = {
    enabled: true,
    mode: 'schedule' as const,
    timezone: 'UTC',
    activeDays: [1, 2, 3, 4, 5],
    startTime: '09:30',
    endTime: '19:30',
    greetingMessage: 'Hola',
    offlineMessage: 'Cerrado',
  };

  const wedOpen = new Date('2026-12-30T10:00:00Z');
  assert.equal(evaluateChatAvailability(schedule, wedOpen).isOnline, true);

  const wedClosed = new Date('2026-12-30T20:00:00Z');
  assert.equal(evaluateChatAvailability(schedule, wedClosed).isOnline, false);
  assert.equal(evaluateChatAvailability(schedule, wedClosed).reason, 'outside_hours');

  const sunday = new Date('2026-12-27T12:00:00Z');
  assert.equal(evaluateChatAvailability(schedule, sunday).isOnline, false);
  assert.equal(evaluateChatAvailability(schedule, sunday).reason, 'outside_days');

  assert.equal(
    evaluateChatAvailability({ ...schedule, mode: 'always_on' }, sunday).isOnline,
    true
  );
  assert.equal(
    evaluateChatAvailability({ ...schedule, mode: 'always_off' }, wedOpen).isOnline,
    false
  );
  assert.equal(
    evaluateChatAvailability({ ...schedule, enabled: false }, wedOpen).isOnline,
    false
  );
});

test('filterAgencyProperties filters by RastreaPisos attributes and sorts properly', () => {
  const im = createInversimediaDefaultMicrosite();
  const rentals = filterAgencyProperties(im.properties, { operation: 'Alquiler' });
  assert.ok(rentals.length > 0 && rentals.every((p) => p.operation === 'Alquiler'));

  const saleChalets = filterAgencyProperties(im.properties, {
    operation: 'Venta',
    propertyType: 'Chalet',
  });
  assert.equal(saleChalets.length, 1);
  assert.equal(saleChalets[0].city, 'Villamarchante');

  const budgetFiltered = filterAgencyProperties(im.properties, {
    operation: 'Alquiler',
    maxPrice: 1100,
  });
  assert.ok(budgetFiltered.every((p) => p.price <= 1100));

  const queryFiltered = filterAgencyProperties(im.properties, { query: 'ruzafa' });
  assert.equal(queryFiltered.length, 1);

  const terraceFiltered = filterAgencyProperties(im.properties, {
    features: ['Terraza'],
    elevator: ['Con ascensor'],
  });
  assert.ok(terraceFiltered.length >= 2);

  const priceDrops = filterAgencyProperties(im.properties, { onlyPriceDrop: true });
  assert.ok(priceDrops.length >= 2);

  const sortedAsc = filterAgencyProperties(im.properties, { sortBy: 'precio_asc' });
  assert.ok(sortedAsc[0].price <= sortedAsc[sortedAsc.length - 1].price);
});

test('matchBuyerDemands, computeDemandZoneStats, and formatDemandDateEs work accurately', () => {
  const im = createInversimediaDefaultMicrosite();
  const matches = matchBuyerDemands(im.buyers, {
    operation: 'Venta',
    zone: 'Torrent',
    price: 250000,
    rooms: 3,
  });
  assert.equal(matches.length, 2);

  const stats = computeDemandZoneStats(im.buyers);
  assert.ok(stats.length > 5);
  assert.ok(stats[0].count >= stats[stats.length - 1].count);

  assert.equal(formatDemandDateEs('2026-12-21T10:00:00.000Z'), '21/12/2026');
});

test('estimateAgencyValuation and calculateAgencyMortgage compute realistic ranges', () => {
  const saleVal = estimateAgencyValuation({
    operation: 'Venta',
    propertyType: 'Piso',
    zone: 'Ruzafa',
    areaSqm: 90,
    rooms: 3,
    bathrooms: 2,
    condition: 'Reformado',
    hasElevator: true,
    hasTerrace: true,
    hasGarage: false,
  });
  assert.ok(saleVal.low < saleVal.mid && saleVal.mid < saleVal.high);
  assert.equal(saleVal.confidence, 'Alta');

  const mortgage = calculateAgencyMortgage({
    price: 180000,
    savings: 50000,
    years: 30,
    interestRatePct: 3.0,
    isNewBuild: false,
  });
  assert.equal(mortgage.purchaseCosts, Math.round(180000 * 0.115));
  assert.ok(mortgage.monthlyPayment > 500 && mortgage.monthlyPayment < 800);
  assert.equal(mortgage.insufficientSavings, true);
});

test('agents and partner agencies filter cleanly and agency counts sum their agents properties', () => {
  const im = createInversimediaDefaultMicrosite();
  assert.ok((im.agents?.length || 0) >= 2);
  assert.ok((im.partnerAgencies?.length || 0) >= 3);

  const joseProps = getPropertiesForAgent(im.properties, 'agent-jose-antonio');
  const anaProps = getPropertiesForAgent(im.properties, 'agent-ana-maria');
  assert.equal(joseProps.length, 4);
  assert.equal(anaProps.length, 2);

  const alborayaProps = getPropertiesForPartnerAgency(
    im.properties,
    im.agents || [],
    'partner-im-alboraya'
  );
  assert.equal(alborayaProps.length, 4);

  const alfafarProps = getPropertiesForPartnerAgency(
    im.properties,
    im.agents || [],
    'partner-im-alfafar'
  );
  assert.equal(alfafarProps.length, 2);

  assert.equal(
    filterAgencyAgents(im.agents || [], 'Ana María', '', im.partnerAgencies || []).length,
    1
  );
  assert.equal(
    filterAgencyAgents(im.agents || [], '', 'partner-im-alboraya', im.partnerAgencies || []).length,
    1
  );
  assert.equal(
    filterPartnerAgencies(im.partnerAgencies || [], 'mislata', 'Valencia').length,
    1
  );
  assert.equal(
    filterPartnerAgencies(im.partnerAgencies || [], '', 'Madrid').length,
    0
  );
});

