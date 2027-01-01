import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGENCY_MICROSITE_TOURS,
  MAP_DRAW_TOUR_ID,
  findAgencyMicrositeTourByPage,
  findExtendedTourById,
  getVisibleAgencyMicrositeTours,
  getVisiblePlatformExtendedTours,
} from './extendedTours';

test('map draw zone tour covers full drawing workflow', () => {
  const drawTour = findExtendedTourById(MAP_DRAW_TOUR_ID);
  assert.ok(drawTour);
  assert.equal(drawTour.visibility, 'public');
  assert.ok(drawTour.steps.length >= 6);
  const fullText = drawTour.steps
    .map((s) => `${s.title} ${s.summary} ${s.howTo} ${s.bullets.join(' ')}`)
    .join(' ');
  assert.match(fullText, /Dibujar zona/i);
  assert.match(fullText, /Deshacer/i);
  assert.match(fullText, /Aplicar y ver/i);
  assert.match(fullText, /Ver resultados/i);
  assert.match(fullText, /Quitar zona/i);
  assert.match(fullText, /Filtrar por mapa/i);
});

test('platform tours include detailed buscar-filtros and step-by-step herramientas with selectors', () => {
  const filtrosTour = findExtendedTourById('buscar-filtros');
  assert.ok(filtrosTour);
  assert.equal(filtrosTour.visibility, 'public');
  assert.ok(filtrosTour.steps.length >= 5);
  const filtrosText = filtrosTour.steps
    .map((s) => `${s.title} ${s.summary} ${s.howTo} ${s.bullets.join(' ')}`)
    .join(' ');
  assert.match(filtrosText, /Anuncios con foto SI o NO/i);
  assert.match(filtrosText, /Ver qué hay cerca/i);

  const herramientasTour = findExtendedTourById('herramientas');
  assert.ok(herramientasTour);
  assert.equal(herramientasTour.visibility, 'public');
  assert.ok(herramientasTour.steps.length >= 9);
  assert.ok(herramientasTour.steps.every((s) => Boolean(s.targetSelector)));
});

test('non-premium, guest, and freemium users NEVER see internal microsite-panel tour', () => {
  for (const ctx of [
    { isAuthenticated: false, isFreemium: true, isAdmin: false, isAgency: false },
    { isAuthenticated: true, isFreemium: true, isAdmin: false, isAgency: false },
    { isAuthenticated: true, isFreemium: false, isAdmin: false, isAgency: false },
  ]) {
    const visible = getVisiblePlatformExtendedTours(ctx);
    assert.ok(visible.some((t) => t.id === MAP_DRAW_TOUR_ID));
    assert.ok(visible.some((t) => t.id === 'inicio'));
    assert.equal(
      visible.some((t) => t.id === 'microsite-panel'),
      false,
      'internal microsite-panel tour must be hidden from non-agency/non-admin users'
    );
  }
});

test('agency and admin users DO see internal microsite-panel tour', () => {
  assert.ok(
    getVisiblePlatformExtendedTours({
      isAuthenticated: true,
      isAgency: true,
      isAdmin: false,
    }).some((t) => t.id === 'microsite-panel')
  );
  assert.ok(
    getVisiblePlatformExtendedTours({
      isAuthenticated: true,
      isAgency: false,
      isAdmin: true,
    }).some((t) => t.id === 'microsite-panel')
  );
});

test('all 18 public agency microsite sections have thorough step-by-step tours and no internal leaks', () => {
  const expectedSlugs = [
    'inicio',
    'inmuebles',
    'compradores',
    'venta',
    'alquiler',
    'servicios',
    'vendemos-tu-casa-rapido',
    'contacto',
    'blog',
    'nosotros',
    'valoracion',
    'alta-inmueble',
    'hipoteca',
    'resenas',
    'herencias',
    'opiniones',
    'canal-de-reclamaciones',
    'ayuda',
  ];
  const publicMicrositeTours = getVisibleAgencyMicrositeTours();
  assert.equal(publicMicrositeTours.length, AGENCY_MICROSITE_TOURS.length);
  for (const slug of expectedSlugs) {
    const match = findAgencyMicrositeTourByPage(slug);
    assert.equal(match.micrositePageSlug, slug);
    assert.equal(match.visibility, 'public');
    assert.ok(
      match.steps.length >= 2,
      `Expected ${slug} tour to have at least 2 detailed steps, got ${match.steps.length}`
    );
  }

  // microsite-inicio covers every major UI element with spotlight selectors
  const inicioTour = findAgencyMicrositeTourByPage('inicio');
  assert.ok(inicioTour.steps.length >= 17);
  assert.ok(inicioTour.steps.every((s) => Boolean(s.targetSelector)));
  const inicioText = inicioTour.steps
    .map((s) => `${s.title} ${s.summary} ${s.howTo}`)
    .join(' ');
  assert.match(inicioText, /logo de la agencia/i);
  assert.match(inicioText, /idioma/i);
  assert.match(inicioText, /WhatsApp/i);
  assert.match(inicioText, /teléfono/i);

  // Public alta-inmueble stays owner-friendly (no portal GoFullPage requirement for public owners)
  const altaTour = findAgencyMicrositeTourByPage('alta-inmueble');
  const altaText = altaTour.steps
    .map((s) => `${s.title} ${s.summary} ${s.howTo}`)
    .join(' ');
  assert.match(altaText, /privad/i);
  assert.doesNotMatch(altaText, /GoFullPage/i);

  // Agent-only GoFullPage tour is visible to agency/admin and never to public guests
  const guestTours = getVisiblePlatformExtendedTours({
    isAdmin: false,
    isAgency: false,
    isAuthenticated: false,
  });
  const agencyTours = getVisiblePlatformExtendedTours({
    isAdmin: false,
    isAgency: true,
    isAuthenticated: true,
  });
  assert.equal(
    guestTours.some((t) => t.id === 'alta-desde-anuncio-gofullpage'),
    false
  );
  const gfpTour = agencyTours.find((t) => t.id === 'alta-desde-anuncio-gofullpage');
  assert.ok(gfpTour, 'Expected alta-desde-anuncio-gofullpage tour for agencies');
  const gfpText = gfpTour.steps
    .map((s) => `${s.title} ${s.summary} ${s.howTo}`)
    .join(' ');
  assert.match(gfpText, /GoFullPage/i);
  assert.match(gfpText, /METE EL CURSOR DENTRO DE ESTA CELDA Y PEGA LA IMAGEN/i);
  assert.match(gfpText, /Verificar R[aá]pido/i);

  assert.equal(
    publicMicrositeTours.some((t) => t.id === 'microsite-panel'),
    false
  );
});

test('findAgencyMicrositeTourByPage falls back cleanly to inicio for unknown slugs', () => {
  assert.equal(findAgencyMicrositeTourByPage('desconocida').micrositePageSlug, 'inicio');
  assert.equal(findAgencyMicrositeTourByPage(null).micrositePageSlug, 'inicio');
});
