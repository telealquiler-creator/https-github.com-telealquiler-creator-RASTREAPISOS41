import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSavedFilterSummary,
  createSavedFilterPreset,
  sanitizeSavedFilters,
} from './savedFilters';
import {
  getListingDistanceFromPointKm,
  isListingWithinNearby,
  resolveManualNearbyCenter,
} from './nearbySearch';
import {
  AGE_RANGE_OPTIONS,
  ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
  CAPTOR_OBJECTION_OPTIONS,
  DEFAULT_QUE_ME_DIRA_QUESTIONS,
  PRO_GAME_OPTIONS,
  QMD_PROMO_COOLDOWN_MS,
  QUE_ME_DIRA_CATEGORIES,
  type QueMeDiraUserState,
  calculateAssignedRasPool,
  computeGameAnalytics,
  computePlayerRankAndStreak,
  computeRasSummary,
  computeWeeklyChallenge,
  createEmptyQueMeDiraState,
  createMasterQuestion,
  estimateBetRiskAndReward,
  findContradictorySelections,
  getConditionalListingHints,
  getDefaultTemplateForCategory,
  getQuestionsForPropertyCategory,
  getRecommendedDeadlineHoursForChannel,
  placeListingBet,
  resolveListingBet,
  resolveQueMeDiraPropertyCategory,
  shouldAutoShowQueMeDiraPromo,
} from './queMeDira';
import JSZip from 'jszip';
import { buildQueMeDiraXlsxBlob, buildPrintableQueMeDiraHtml } from './queMeDiraExport';
import { parseLocalLupaCommand } from './lupaAssistant';
import { DEFAULT_FILTERS } from './storage';
import { formatStreetAddress } from './listingFilters';
import {
  DEFAULT_AI_SETTINGS,
  countActiveAiFeatures,
  isAiFeatureActive,
  sanitizeAiSettings,
} from './aiSettings';
import {
  inferImageMimeType,
  isSupportedPhotoFileName,
} from './listingPhotos';

test('savedFilters creates, summarizes and sanitizes filter presets', () => {
  const preset = createSavedFilterPreset({
    name: 'Habitaciones Benimaclet',
    filters: {
      ...DEFAULT_FILTERS,
      neighborhoods: ['Benimaclet'],
      maxPrice: '450',
      onlyVerified: true,
    },
    selectedOperations: ['Alquiler'],
    selectedPropertyTypes: ['Habitación'],
    nearby: { lat: 39.4857, lng: -0.3596, radiusKm: 3, label: 'tu ubicación' },
  });

  const summary = buildSavedFilterSummary(preset);
  assert.ok(summary.some((s) => s.includes('Alquiler')));
  assert.ok(summary.some((s) => s.includes('Habitación')));
  assert.ok(summary.some((s) => s.includes('Benimaclet')));
  assert.ok(summary.some((s) => s.includes('3 km')));
  assert.ok(summary.some((s) => s.includes('450 €')));
  assert.ok(summary.some((s) => s.includes('Solo verificados')));

  const sanitized = sanitizeSavedFilters([preset, { broken: true }]);
  assert.equal(sanitized.length, 1);
  assert.equal(sanitized[0].name, 'Habitaciones Benimaclet');
});

test('nearbySearch filters listings by radius accurately', () => {
  const valenciaCenter = { lat: 39.4699, lng: -0.3763 };
  const closeListing = {
    id: 'l1',
    reference: 1,
    neighborhood: 'Russafa',
    city: 'València',
    province: 'Valencia',
  };
  const farListing = {
    id: 'l2',
    reference: 2,
    neighborhood: '',
    city: 'Madrid',
    province: 'Madrid',
  };

  const dClose = getListingDistanceFromPointKm(closeListing, valenciaCenter);
  const dFar = getListingDistanceFromPointKm(farListing, valenciaCenter);
  assert.ok(dClose < 5);
  assert.ok(dFar > 200);

  assert.equal(
    isListingWithinNearby(closeListing, {
      ...valenciaCenter,
      radiusKm: 5,
      label: 'mi ubicación',
    }),
    true
  );
  assert.equal(
    isListingWithinNearby(farListing, {
      ...valenciaCenter,
      radiusKm: 5,
      label: 'mi ubicación',
    }),
    false
  );

  // Manual zone fallback works case/accent-insensitively across neighborhood, city, and province
  const manualCenter = resolveManualNearbyCenter('valencia', [closeListing, farListing]);
  assert.ok(manualCenter && manualCenter.label === 'València');
  const barrioCenter = resolveManualNearbyCenter('russafa', [closeListing, farListing]);
  assert.ok(barrioCenter && barrioCenter.label === 'Russafa');
  assert.equal(resolveManualNearbyCenter('zona-inexistente', [closeListing, farListing]), null);
});

test('parseLocalLupaCommand detects nearby radius, saved filters and Qué me dirá game', () => {
  const ctx = {
    provinces: ['Valencia'],
    cities: ['València'],
    neighborhoods: ['Benimaclet', 'Russafa'],
    totalListings: 100,
    filteredCount: 50,
  };

  const nearbyRes = parseLocalLupaCommand('habitaciones cerca de mi en 3 km', ctx);
  assert.equal(nearbyRes.matched, true);
  assert.ok(nearbyRes.actions.some((a) => a.type === 'search_nearby' && a.radiusKm === 3));

  const savedRes = parseLocalLupaCommand('ver mis filtros preferidos', ctx);
  assert.equal(savedRes.matched, true);
  assert.ok(
    savedRes.actions.some((a) => a.type === 'navigate' && a.view === 'filtros-preferidos')
  );

  const gameRes = parseLocalLupaCommand('abrir juego que me dira con RAS', ctx);
  assert.equal(gameRes.matched, true);
  assert.ok(gameRes.actions.some((a) => a.type === 'navigate' && a.view === 'que-me-dira'));
});

test('queMeDira allocates RAS pools, locks bets, prevents edits, resolves payouts and supports admin master list', () => {
  // Master list includes all requested binary categories + complete age options
  assert.ok(DEFAULT_QUE_ME_DIRA_QUESTIONS.length >= 28);
  assert.ok(AGE_RANGE_OPTIONS.some((a) => a.id === '18_indiferente'));
  assert.ok(AGE_RANGE_OPTIONS.some((a) => a.id === '88_98'));

  const trialPool = calculateAssignedRasPool({
    plan: 'trial',
    roomListingsCount: 200,
    questionsCount: DEFAULT_QUE_ME_DIRA_QUESTIONS.length,
  });
  const freemiumPool = calculateAssignedRasPool({
    plan: 'freemium',
    roomListingsCount: 200,
    questionsCount: DEFAULT_QUE_ME_DIRA_QUESTIONS.length,
  });
  const premiumPool = calculateAssignedRasPool({
    plan: 'premium',
    roomListingsCount: 200,
    questionsCount: DEFAULT_QUE_ME_DIRA_QUESTIONS.length,
  });
  assert.equal(trialPool.assignedTotal, DEFAULT_QUE_ME_DIRA_QUESTIONS.length);
  assert.equal(freemiumPool.assignedTotal, 2000);
  assert.equal(premiumPool.assignedTotal, 6000);

  const adminQ = createMasterQuestion({
    category: 'Gastos',
    text: 'Incluye internet en el alquiler.',
    kind: 'binary_prediction',
    defaultStake: 2,
    createdBy: 'admin@rastreapisos.com',
  });
  const allQuestions = [...DEFAULT_QUE_ME_DIRA_QUESTIONS, adminQ];

  const initial = createEmptyQueMeDiraState();
  const initialSummary = computeRasSummary({
    plan: 'freemium',
    roomListingsCount: 100,
    questionsCount: allQuestions.length,
    state: initial,
  });
  assert.equal(initialSummary.availableRas, 1000);

  const placed = placeListingBet({
    state: initial,
    availableRas: initialSummary.availableRas,
    listingId: 'room-1',
    listingRef: 'RP-0001',
    listingTitle: 'Benimaclet · 400 €',
    listingCity: 'València',
    questions: allQuestions,
    saveAsDefault: true,
    selections: {
      qmd_responde_si: { enabled: true, stake: 5, prediction: 'si' },
      qmd_mascotas_si: { enabled: true, stake: 3, prediction: 'no' },
      qmd_edad_admitida: { enabled: true, stake: 2, ageRanges: ['18_28', '28_38'] },
    },
  });
  assert.equal(placed.ok, true);
  if (!placed.ok) return;
  assert.equal(placed.bet.totalStaked, 10);
  assert.equal(placed.bet.locked, true);

  // Attempting to modify an already placed bet is rejected
  const duplicate = placeListingBet({
    state: placed.nextState,
    availableRas: 990,
    listingId: 'room-1',
    listingRef: 'RP-0001',
    listingTitle: 'Benimaclet · 400 €',
    listingCity: 'València',
    questions: allQuestions,
    selections: { qmd_responde_si: { enabled: true, stake: 1, prediction: 'no' } },
  });
  assert.equal(duplicate.ok, false);

  const afterBetSummary = computeRasSummary({
    plan: 'freemium',
    roomListingsCount: 100,
    questionsCount: allQuestions.length,
    state: placed.nextState,
  });
  assert.equal(afterBetSummary.availableRas, 990);
  assert.equal(afterBetSummary.totalStakedPending, 10);

  // Resolve: qmd_responde_si won (+5), qmd_mascotas_si lost (-3), age won (+2) => net +4
  const resolved = resolveListingBet({
    state: placed.nextState,
    listingId: 'room-1',
    actualBinaryAnswers: {
      qmd_responde_si: 'si',
      qmd_mascotas_si: 'si', // predicted 'no' -> loss
    },
    actualAgeRange: '18_28',
  });
  assert.equal(resolved.ok, true);
  if (!resolved.ok) return;
  assert.equal(resolved.bet.hitsCount, 2);
  assert.equal(resolved.bet.totalBetsCount, 3);
  assert.equal(resolved.bet.netDelta, 4);

  const finalSummary = computeRasSummary({
    plan: 'freemium',
    roomListingsCount: 100,
    questionsCount: allQuestions.length,
    state: resolved.nextState,
  });
  assert.equal(finalSummary.availableRas, 1004);
  assert.equal(finalSummary.netFromResolved, 4);
});

test('formatStreetAddress capitalizes the first letter of the first word', () => {
  assert.equal(formatStreetAddress('calle San Antonio'), 'Calle San Antonio');
  assert.equal(
    formatStreetAddress('  avenida del General Avilés'),
    'Avenida del General Avilés'
  );
  assert.equal(formatStreetAddress('plaza de España'), 'Plaza de España');
  assert.equal(formatStreetAddress(''), '');
});

test('shouldAutoShowQueMeDiraPromo respects active game, never-show-again, session cap and cooldown', () => {
  const baseNow = 1_700_000_000_000;
  // First visit, never shown, not enabled
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: null,
      prefs: { neverShowAgain: false, lastShownAt: null },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    true
  );
  // Already active
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: true,
      prefs: { neverShowAgain: false, lastShownAt: null },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    false
  );
  // User opted out permanently
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: false,
      prefs: { neverShowAgain: true, lastShownAt: null },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    false
  );
  // Already shown in current session
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: null,
      prefs: { neverShowAgain: false, lastShownAt: null },
      sessionAlreadyShown: true,
      nowMs: baseNow,
    }),
    false
  );
  // Within cooldown
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: false,
      prefs: { neverShowAgain: false, lastShownAt: baseNow - 60_000 },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    false
  );
  // After cooldown elapsed
  assert.equal(
    shouldAutoShowQueMeDiraPromo({
      enabled: false,
      prefs: {
        neverShowAgain: false,
        lastShownAt: baseNow - QMD_PROMO_COOLDOWN_MS - 1,
      },
      sessionAlreadyShown: false,
      nowMs: baseNow,
    }),
    true
  );
});

test('aiSettings enables only Lupita by default and gates each feature strictly by masterEnabled', () => {
  assert.equal(DEFAULT_AI_SETTINGS.masterEnabled, true);
  assert.equal(isAiFeatureActive(DEFAULT_AI_SETTINGS, 'screenshotExtraction'), false);
  assert.equal(isAiFeatureActive(DEFAULT_AI_SETTINGS, 'lupaAssistant'), true);
  assert.equal(isAiFeatureActive(DEFAULT_AI_SETTINGS, 'legalAi'), false);
  assert.equal(countActiveAiFeatures(DEFAULT_AI_SETTINGS), 1);

  const partialMasterOff = sanitizeAiSettings({
    masterEnabled: false,
    features: { screenshotExtraction: true, lupaAssistant: true, legalAi: false },
  });
  assert.equal(isAiFeatureActive(partialMasterOff, 'screenshotExtraction'), false);
  assert.equal(isAiFeatureActive(partialMasterOff, 'lupaAssistant'), false);
  assert.equal(countActiveAiFeatures(partialMasterOff), 0);

  const selectiveOn = sanitizeAiSettings({
    masterEnabled: true,
    features: { screenshotExtraction: false, lupaAssistant: true, legalAi: false },
  });
  assert.equal(isAiFeatureActive(selectiveOn, 'screenshotExtraction'), false);
  assert.equal(isAiFeatureActive(selectiveOn, 'lupaAssistant'), true);
  assert.equal(isAiFeatureActive(selectiveOn, 'legalAi'), false);
  assert.equal(countActiveAiFeatures(selectiveOn), 1);
});

test('listingPhotos filters valid image files inside zip archives and infers MIME types', () => {
  assert.equal(isSupportedPhotoFileName('salon.jpg'), true);
  assert.equal(isSupportedPhotoFileName('fotos/cocina.PNG'), true);
  assert.equal(isSupportedPhotoFileName('habitacion.webp'), true);
  assert.equal(isSupportedPhotoFileName('__MACOSX/._salon.jpg'), false);
  assert.equal(isSupportedPhotoFileName('documento.pdf'), false);
  assert.equal(isSupportedPhotoFileName('notas.txt'), false);

  assert.equal(inferImageMimeType('a.png'), 'image/png');
  assert.equal(inferImageMimeType('b.webp'), 'image/webp');
  assert.equal(inferImageMimeType('c.gif'), 'image/gif');
  assert.equal(inferImageMimeType('d.jpg'), 'image/jpeg');
});

test('queMeDira categorizes questions across all property types and subtypes accurately', () => {
  // Operation & subtype resolution
  assert.equal(resolveQueMeDiraPropertyCategory('Habitación', 'Alquiler'), 'habitacion');
  assert.equal(resolveQueMeDiraPropertyCategory('Piso', 'Alquiler'), 'vivienda');
  assert.equal(resolveQueMeDiraPropertyCategory('Ático', 'Alquiler'), 'vivienda');
  assert.equal(resolveQueMeDiraPropertyCategory('Dúplex', 'Alquiler'), 'vivienda');
  assert.equal(resolveQueMeDiraPropertyCategory('Piso', 'Venta'), 'vivienda_venta');
  assert.equal(resolveQueMeDiraPropertyCategory('Casa / Chalet', 'Venta'), 'vivienda_venta');
  assert.equal(resolveQueMeDiraPropertyCategory('Garaje / Parking', 'Alquiler'), 'garaje');
  assert.equal(resolveQueMeDiraPropertyCategory('Local comercial', 'Alquiler'), 'local');
  assert.equal(resolveQueMeDiraPropertyCategory('Oficina', 'Alquiler'), 'oficina');
  assert.equal(resolveQueMeDiraPropertyCategory('Nave industrial', 'Alquiler'), 'nave');
  assert.equal(resolveQueMeDiraPropertyCategory('Trastero', 'Alquiler'), 'trastero');
  assert.equal(resolveQueMeDiraPropertyCategory('Terreno / Parcela', 'Venta'), 'terreno');
  assert.equal(resolveQueMeDiraPropertyCategory('Edificio', 'Venta'), 'edificio');

  // Every property category has a substantial, dedicated question bank
  for (const meta of QUE_ME_DIRA_CATEGORIES) {
    const qs = getQuestionsForPropertyCategory(ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, meta.id);
    assert.ok(qs.length >= 10, `${meta.id} should have >= 10 questions, got ${qs.length}`);
  }

  // Vivienda alquiler matches user specification (no solo chicos/chicas, includes compartir piso, seguro de impago & garaje)
  const pisoQs = getQuestionsForPropertyCategory(
    ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
    'vivienda',
    'Piso'
  );
  assert.ok(pisoQs.some((q) => q.text.toLowerCase().includes('seguro de impago')));
  assert.ok(pisoQs.some((q) => q.text.toLowerCase().includes('compartir piso')));
  assert.ok(pisoQs.some((q) => q.text.toLowerCase().includes('garaje en el precio')));
  assert.ok(!pisoQs.some((q) => q.text.toLowerCase().includes('solo admite chicos')));
  assert.ok(!pisoQs.some((q) => q.text.toLowerCase().includes('solo admite chicas')));
  assert.ok(!pisoQs.some((q) => q.id === 'qmd_viv_subtipo_mantenimiento_jardin'));

  // Subtype-specific extras appear on Ático and Casa / Chalet
  const aticoQs = getQuestionsForPropertyCategory(
    ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
    'vivienda',
    'Ático'
  );
  assert.ok(aticoQs.some((q) => q.id === 'qmd_viv_subtipo_terraza_privativa'));

  const chaletQs = getQuestionsForPropertyCategory(
    ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS,
    'vivienda',
    'Casa / Chalet'
  );
  assert.ok(chaletQs.some((q) => q.id === 'qmd_viv_subtipo_mantenimiento_jardin'));

  // Garaje & Local tailored content
  const garajeQs = getQuestionsForPropertyCategory(ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, 'garaje');
  assert.ok(garajeQs.some((q) => q.text.toLowerCase().includes('coche grande')));
  assert.ok(garajeQs.some((q) => q.text.toLowerCase().includes('coche eléctrico')));
  assert.ok(!garajeQs.some((q) => q.kind === 'age_range'));

  const localQs = getQuestionsForPropertyCategory(ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, 'local');
  assert.ok(localQs.some((q) => q.text.toLowerCase().includes('salida de humos')));
  assert.ok(localQs.some((q) => q.text.toLowerCase().includes('traspaso')));
  assert.ok(localQs.some((q) => q.text.toLowerCase().includes('carencia')));

  // Per-category default templates stay isolated
  const placedGaraje = placeListingBet({
    state: createEmptyQueMeDiraState(),
    availableRas: 100,
    listingId: 'gar-1',
    listingRef: 'RP-9001',
    listingTitle: 'Garaje Russafa',
    listingCity: 'València',
    propertyCategory: 'garaje',
    propertySubType: 'Garaje / Parking',
    operation: 'Alquiler',
    saveAsDefault: true,
    questions: garajeQs,
    selections: {
      qmd_gar_coche_grande: { enabled: true, stake: 2, prediction: 'si' },
    },
  });
  assert.equal(placedGaraje.ok, true);
  if (!placedGaraje.ok) return;
  assert.equal(
    getDefaultTemplateForCategory(placedGaraje.nextState, 'garaje').qmd_gar_coche_grande?.stake,
    2
  );
  assert.equal(placedGaraje.nextState.betsByListingId['gar-1'].propertyCategory, 'garaje');
});

test('queMeDira Pro options: difficulty odds, All-In star, contradictory rules, Nula, streak x1.5, duel +2, Tabla B and analytics', () => {
  const ventaQs = getQuestionsForPropertyCategory(ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, 'vivienda_venta');
  assert.ok(ventaQs.length >= 23, `expected >= 23 venta questions, got ${ventaQs.length}`);
  assert.ok(ventaQs.some((q) => q.id === 'qmd_ven_no_negociable'));
  assert.ok(ventaQs.some((q) => q.id === 'qmd_ven_solo_contado'));
  assert.ok(ventaQs.some((q) => q.id === 'qmd_ven_arras_altas'));
  assert.ok(ventaQs.some((q) => q.id === 'qmd_ven_tiene_prisa'));
  assert.ok(ventaQs.some((q) => q.id === 'qmd_ven_escucha_agencias'));
  assert.ok(ventaQs.some((q) => q.id === 'qmd_ven_plazo_notaria' && q.kind === 'notaria_term'));

  // Conditional hints
  const hints = getConditionalListingHints({
    daysAgo: 45,
    price: 185000,
    previousPrice: 199000,
    propertyCategory: 'vivienda_venta',
  });
  assert.ok(hints.some((h) => h.label.includes('Bajada de precio')));
  assert.ok(hints.some((h) => h.label.includes('45 días')));

  // Contradictory selection detection & blocking
  const conflicts = findContradictorySelections(
    {
      qmd_ven_responde_si: { enabled: true, stake: 1, prediction: 'si' },
      qmd_ven_responde_no: { enabled: true, stake: 1, prediction: 'si' },
    },
    ventaQs
  );
  assert.equal(conflicts.length, 1);

  const baseState = { ...createEmptyQueMeDiraState(), gameOptions: { ...PRO_GAME_OPTIONS } };
  const blocked = placeListingBet({
    state: baseState,
    availableRas: 100,
    listingId: 'ven-block',
    listingRef: 'RP-10',
    listingTitle: 'Piso Centro',
    listingCity: 'València',
    propertyCategory: 'vivienda_venta',
    questions: ventaQs,
    selections: {
      qmd_ven_responde_si: { enabled: true, stake: 1, prediction: 'si' },
      qmd_ven_responde_no: { enabled: true, stake: 1, prediction: 'si' },
    },
  });
  assert.equal(blocked.ok, false);

  // Penalty mode adds +1 RAS per contradictory pair
  const penaltyState = {
    ...createEmptyQueMeDiraState(),
    gameOptions: { ...PRO_GAME_OPTIONS, contradictoryRule: 'penalty' as const },
  };
  const withPenalty = placeListingBet({
    state: penaltyState,
    availableRas: 100,
    listingId: 'ven-pen',
    listingRef: 'RP-11',
    listingTitle: 'Piso Centro',
    listingCity: 'València',
    propertyCategory: 'vivienda_venta',
    questions: ventaQs,
    selections: {
      qmd_ven_responde_si: { enabled: true, stake: 1, prediction: 'si' },
      qmd_ven_responde_no: { enabled: true, stake: 1, prediction: 'si' },
    },
  });
  assert.equal(withPenalty.ok, true);
  if (!withPenalty.ok) return;
  assert.equal(withPenalty.bet.contradictoryPenalty, 1);
  assert.equal(withPenalty.bet.totalStaked, 3);

  // Difficulty odds + All-In star + Nula + notaria_term + duel bonus
  const placedPro = placeListingBet({
    state: baseState,
    availableRas: 100,
    listingId: 'ven-1',
    listingRef: 'RP-101',
    listingTitle: 'Ático Russafa',
    listingCity: 'València',
    listingNeighborhood: 'Russafa',
    propertyCategory: 'vivienda_venta',
    channel: 'llamada',
    duelOpponentName: 'Carlos',
    starQuestionId: 'qmd_ven_arras_altas', // alta (+3) * star (2) = +6 win / -2 loss
    questions: ventaQs,
    selections: {
      qmd_ven_responde_si: { enabled: true, stake: 1, prediction: 'si' }, // basica (+1) -> nula (0)
      qmd_ven_precio_negociable: { enabled: true, stake: 1, prediction: 'si' }, // media (+2) -> won (+2)
      qmd_ven_arras_altas: { enabled: true, stake: 1, prediction: 'si' }, // alta + star (+6) -> won (+6)
      qmd_ven_plazo_notaria: { enabled: true, stake: 1, notariaTerms: ['1-2m'] }, // alta -> lost (-1)
    },
  });
  assert.equal(placedPro.ok, true);
  if (!placedPro.ok) return;

  const resolvedPro = resolveListingBet({
    state: placedPro.nextState,
    listingId: 'ven-1',
    questions: ventaQs,
    actualBinaryAnswers: {
      qmd_ven_responde_si: 'nula',
      qmd_ven_precio_negociable: 'si',
      qmd_ven_arras_altas: 'si',
    },
    actualNotariaTerm: '>3m',
    surpriseEvents: ['oferta_mesa'],
    duelWon: true,
    postPartidaNote: 'Tenía señal previa',
  });
  assert.equal(resolvedPro.ok, true);
  if (!resolvedPro.ok) return;
  // net = 0 (nula) + 2 (media) + 6 (alta*star) - 1 (notaria lost) + 2 (duel) = 9
  assert.equal(resolvedPro.bet.netDelta, 9);
  assert.equal(resolvedPro.bet.nulasCount, 1);
  assert.equal(resolvedPro.bet.duelBonus, 2);

  // All-In star loss costs -2x stake
  const placedStarLoss = placeListingBet({
    state: resolvedPro.nextState,
    availableRas: 109,
    listingId: 'ven-star-loss',
    listingRef: 'RP-102',
    listingTitle: 'Piso Ruzafa',
    listingCity: 'València',
    propertyCategory: 'vivienda_venta',
    starQuestionId: 'qmd_ven_precio_negociable',
    questions: ventaQs,
    selections: {
      qmd_ven_precio_negociable: { enabled: true, stake: 2, prediction: 'si' },
    },
  });
  assert.equal(placedStarLoss.ok, true);
  if (!placedStarLoss.ok) return;
  const resolvedStarLoss = resolveListingBet({
    state: placedStarLoss.nextState,
    listingId: 'ven-star-loss',
    questions: ventaQs,
    actualBinaryAnswers: { qmd_ven_precio_negociable: 'no' },
  });
  assert.equal(resolvedStarLoss.ok, true);
  if (!resolvedStarLoss.ok) return;
  assert.equal(resolvedStarLoss.bet.netDelta, -4);

  // 3 consecutive positive resolved listings unlock x1.5 streak bonus
  let streakState: QueMeDiraUserState = {
    ...createEmptyQueMeDiraState(),
    gameOptions: { ...PRO_GAME_OPTIONS },
  };
  for (let i = 1; i <= 3; i++) {
    const p = placeListingBet({
      state: streakState,
      availableRas: 200,
      listingId: `st-${i}`,
      listingRef: `ST-${i}`,
      listingTitle: `Casa ${i}`,
      listingCity: 'València',
      propertyCategory: 'vivienda_venta',
      questions: ventaQs,
      selections: { qmd_ven_precio_negociable: { enabled: true, stake: 2, prediction: 'si' } },
      now: new Date(Date.UTC(2026, 0, i)),
    });
    assert.equal(p.ok, true);
    if (!p.ok) return;
    const r = resolveListingBet({
      state: p.nextState,
      listingId: `st-${i}`,
      questions: ventaQs,
      actualBinaryAnswers: { qmd_ven_precio_negociable: 'si' },
      now: new Date(Date.UTC(2026, 0, i, 12)),
    });
    assert.equal(r.ok, true);
    if (!r.ok) return;
    streakState = r.nextState;
  }
  const streakInfo = computePlayerRankAndStreak(streakState);
  assert.equal(streakInfo.consecutivePositiveWins, 3);
  assert.equal(streakInfo.streakBonusReady, true);
  assert.equal(streakInfo.rank.id, 'novato'); // 12 RAS net (0-15)

  // Next bet applies x1.5 on wins (2 stake * 2 media * 1.5 streak = +6)
  const p4 = placeListingBet({
    state: streakState,
    availableRas: 200,
    listingId: 'st-4',
    listingRef: 'ST-4',
    listingTitle: 'Casa 4',
    listingCity: 'València',
    propertyCategory: 'vivienda_venta',
    questions: ventaQs,
    selections: { qmd_ven_precio_negociable: { enabled: true, stake: 2, prediction: 'si' } },
    now: new Date(Date.UTC(2026, 0, 4)),
  });
  assert.equal(p4.ok, true);
  if (!p4.ok) return;
  assert.equal(p4.bet.streakMultiplierApplied, 1.5);
  const r4 = resolveListingBet({
    state: p4.nextState,
    listingId: 'st-4',
    questions: ventaQs,
    actualBinaryAnswers: { qmd_ven_precio_negociable: 'si' },
    now: new Date(Date.UTC(2026, 0, 4, 12)),
  });
  assert.equal(r4.ok, true);
  if (!r4.ok) return;
  assert.equal(r4.bet.netDelta, 6);

  // Rank moves up to Ojeador (18 RAS)
  assert.equal(computePlayerRankAndStreak(r4.nextState).rank.id, 'ojeador');

  // Analytics aggregation
  const analytics = computeGameAnalytics(resolvedPro.nextState);
  assert.equal(analytics.byZone[0]?.label, 'Russafa');
  assert.equal(analytics.byChannel[0]?.key, 'llamada');
  assert.equal(analytics.surpriseEventCounts[0]?.id, 'oferta_mesa');
  assert.equal(analytics.postPartidaNotes[0]?.note, 'Tenía señal previa');
});

test('queMeDiraExport generates valid OOXML .xlsx workbook with formulas/dropdowns and printable HTML', async () => {
  const state = { ...createEmptyQueMeDiraState(), gameOptions: { ...PRO_GAME_OPTIONS } };
  const blob = await buildQueMeDiraXlsxBlob(state, ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS);
  const arrayBuf = await blob.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuf);
  assert.ok(zip.file('[Content_Types].xml'));
  assert.ok(zip.file('xl/workbook.xml'));
  assert.ok(zip.file('xl/styles.xml'));
  const sheet1 = await zip.file('xl/worksheets/sheet1.xml')?.async('string');
  const sheet2 = await zip.file('xl/worksheets/sheet2.xml')?.async('string');
  assert.ok(
    sheet1 &&
      sheet1.includes('COUNTIF(') &&
      sheet1.includes('<dataValidations') &&
      sheet1.includes('CONTRADICCIÓN') &&
      sheet1.includes('SÍ,NO,1,X') &&
      sheet1.includes('<conditionalFormatting')
  );
  assert.ok(
    (sheet2 && sheet2.includes('SUM(') && sheet2.includes('plazo')) ||
      (sheet2?.includes('notaría') ?? false)
  );

  const sheet3 = await zip.file('xl/worksheets/sheet3.xml')?.async('string');
  const sheet4 = await zip.file('xl/worksheets/sheet4.xml')?.async('string');
  const workbook = await zip.file('xl/workbook.xml')?.async('string');
  assert.ok(workbook && workbook.includes('Tabla C - Captación'));
  assert.ok(workbook && workbook.includes('Histórico de Partidas'));
  assert.ok(
    sheet3 &&
      sheet3.includes('Objeción estrella') &&
      sheet3.includes('No quiero agencias') &&
      sheet3.includes('CONTRADICCIÓN')
  );
  assert.ok(
    sheet4 &&
      sheet4.includes('ROW()-5') &&
      sheet4.includes('Modalidad') &&
      sheet4.includes('Evento Sorpresa') &&
      sheet4.includes('Resultado Comercial') &&
      sheet4.includes('operator="greaterThan"') &&
      sheet4.includes('operator="lessThan"') &&
      sheet4.includes('J6:J105')
  );

  const html = buildPrintableQueMeDiraHtml(state, ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS);
  assert.ok(html.includes('Tabla A'));
  assert.ok(html.includes('Tabla B'));
  assert.ok(html.includes('Tabla C'));
  assert.ok(html.includes('Reglamento'));
});

test('captador role bank has 26 questions in 6 sections, 6 star objections, opposite pairs, v2 funnel analytics and resolution flow', () => {
  const captQs = getQuestionsForPropertyCategory(ALL_DEFAULT_QUE_ME_DIRA_QUESTIONS, 'captador');
  assert.equal(captQs.length, 26);

  const sectionCounts = new Map<string, number>();
  for (const q of captQs) {
    sectionCounts.set(q.category, (sectionCounts.get(q.category) ?? 0) + 1);
  }
  assert.equal(sectionCounts.size, 6);
  assert.equal(sectionCounts.get('1. Primer choque y reacción al saber que eres agente'), 6);
  assert.equal(sectionCounts.get('2. Situación actual y motivación del propietario'), 4);
  assert.equal(sectionCounts.get('3. Precio, condiciones y expectativas'), 5);
  assert.equal(sectionCounts.get('4. Apertura a la visita, encargo y colaboración'), 6);
  assert.equal(sectionCounts.get('5. Objeción estrella de la llamada/mensaje'), 1);
  assert.equal(sectionCounts.get('6. Gancho / puerta de entrada que funciona'), 4);

  assert.equal(CAPTOR_OBJECTION_OPTIONS.length, 6);
  const objQ = captQs.find((q) => q.id === 'qmd_cap_objecion_estrella');
  assert.ok(objQ && objQ.kind === 'captador_objection');

  // Channel default silence deadlines
  assert.equal(getRecommendedDeadlineHoursForChannel('whatsapp'), 24);
  assert.equal(getRecommendedDeadlineHoursForChannel('llamada'), 24);
  assert.equal(getRecommendedDeadlineHoursForChannel('portal_chat'), 48);

  // Contradictory pair checks (primer choque & no agencias vs abierto a colaborar)
  const conflicts = findContradictorySelections(
    {
      qmd_cap_responde_si: { enabled: true, stake: 1, prediction: 'si' },
      qmd_cap_corta_no: { enabled: true, stake: 1, prediction: 'si' },
    },
    captQs
  );
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0]?.group, 'capt_choque');

  const agencyConflicts = findContradictorySelections(
    {
      qmd_cap_no_agencias: { enabled: true, stake: 1, prediction: 'si' },
      qmd_cap_abierto_colaborar: { enabled: true, stake: 1, prediction: 'si' },
    },
    captQs
  );
  assert.equal(agencyConflicts.length, 1);
  assert.equal(agencyConflicts[0]?.group, 'capt_agencias');

  // Estimate risk/reward before contacting
  const risk = estimateBetRiskAndReward({
    selections: {
      qmd_cap_responde_si: { enabled: true, stake: 1, prediction: 'si' }, // basica +1 / -1
      qmd_cap_objecion_estrella: { enabled: true, stake: 2, objections: ['cuanto_cobrais', 'otra'] }, // alta +6 / -2
    },
    questions: captQs,
    gameOptions: PRO_GAME_OPTIONS,
    starQuestionId: 'qmd_cap_objecion_estrella', // doubled -> +12 / -4
  });
  assert.equal(risk.activeCount, 2);
  assert.equal(risk.totalStaked, 3);
  assert.equal(risk.maxPossibleWin, 13);
  assert.equal(risk.maxPossibleLoss, 5);

  // Betting & resolving captador_objection (won) with commercial funnel outcome
  const baseState: QueMeDiraUserState = {
    ...createEmptyQueMeDiraState(),
    gameOptions: { ...PRO_GAME_OPTIONS },
  };
  const placed = placeListingBet({
    state: baseState,
    availableRas: 100,
    listingId: 'cap-1',
    listingRef: 'CAP-1',
    listingTitle: 'Piso Captación',
    listingCity: 'Madrid',
    propertyCategory: 'captador',
    channel: 'whatsapp',
    questions: captQs,
    selections: {
      qmd_cap_responde_si: { enabled: true, stake: 1, prediction: 'si' },
      qmd_cap_objecion_estrella: { enabled: true, stake: 2, objections: ['cuanto_cobrais', 'otra'] },
    },
  });
  assert.equal(placed.ok, true);
  if (!placed.ok) return;
  assert.equal(placed.bet.silenceDeadlineHours, 24);

  const resolvedWin = resolveListingBet({
    state: placed.nextState,
    listingId: 'cap-1',
    questions: captQs,
    actualBinaryAnswers: { qmd_cap_responde_si: 'si' },
    actualObjection: 'otra',
    actualObjectionNote: 'Prefiere esperar a septiembre',
    commercialOutcome: 'visita_captacion',
    seenNoReply: true,
  });
  assert.equal(resolvedWin.ok, true);
  if (!resolvedWin.ok) return;
  assert.equal(resolvedWin.bet.hitsCount, 2);
  assert.equal(resolvedWin.bet.commercialOutcome, 'visita_captacion');
  assert.equal(resolvedWin.bet.seenNoReply, true);
  assert.equal(resolvedWin.bet.results?.qmd_cap_objecion_estrella?.actualObjection, 'otra');
  assert.equal(
    resolvedWin.bet.results?.qmd_cap_objecion_estrella?.actualObjectionNote,
    'Prefiere esperar a septiembre'
  );
  // basica 1*1=1 + alta 2*3=6 = 7
  assert.equal(resolvedWin.bet.netDelta, 7);

  // Funnel analytics & weekly challenge
  const analytics = computeGameAnalytics(resolvedWin.nextState);
  assert.equal(analytics.averageRasPerBet, 7);
  assert.equal(analytics.byCommercialOutcome[0]?.key, 'visita_captacion');
  assert.equal(analytics.byCommercialOutcome[0]?.betsCount, 1);

  const weekly = computeWeeklyChallenge(resolvedWin.nextState);
  assert.equal(weekly.weekBetsResolved, 1);
  assert.equal(weekly.weekNetRas, 7);
  assert.equal(weekly.weekCaptadorReads, 1);
  assert.equal(weekly.weekVisitsOrCaptaciones, 1);

  // Nula resolution returns stake with net 0
  const placedNula = placeListingBet({
    state: baseState,
    availableRas: 100,
    listingId: 'cap-2',
    listingRef: 'CAP-2',
    listingTitle: 'Ático Captación',
    listingCity: 'Sevilla',
    propertyCategory: 'captador',
    questions: captQs,
    selections: {
      qmd_cap_objecion_estrella: { enabled: true, stake: 2, objections: ['no_agencias'] },
    },
  });
  assert.equal(placedNula.ok, true);
  if (!placedNula.ok) return;
  const resolvedNula = resolveListingBet({
    state: placedNula.nextState,
    listingId: 'cap-2',
    questions: captQs,
    actualBinaryAnswers: { qmd_cap_objecion_estrella: 'nula' },
  });
  assert.equal(resolvedNula.ok, true);
  if (!resolvedNula.ok) return;
  assert.equal(resolvedNula.bet.nulasCount, 1);
  assert.equal(resolvedNula.bet.netDelta, 0);
});
