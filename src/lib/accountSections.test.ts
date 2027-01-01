import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAccountHubGroups } from './accountSections';

const baseCounts = {
  contacted: 3,
  noAnswer: 2,
  discarded: 1,
  unavailable: 0,
  rejected: 1,
  rented: 4,
  hiddenAgencies: 5,
  pendingInvoices: 1,
  totalInvoices: 2,
  savedFilters: 3,
  alerts: 2,
  chats: 4,
  tramites: 2,
  contratos: 1,
  tickets: 1,
};

test('buildAccountHubGroups returns all main groups for a regular client', () => {
  const groups = buildAccountHubGroups({
    isAuthenticated: true,
    isAdmin: false,
    isCentralRole: false,
    isVerifierRole: false,
    isCaptadorRole: false,
    isOwnerRole: false,
    isPartnerRestrictedRole: false,
    canAccessVerifier: false,
    canAccessCrm: false,
    crmLabel: 'CRM',
    legalAiEnabled: true,
    guidesCount: 55,
    appFaqCount: 28,
    toursCount: 13,
    favoritesCount: 7,
    visitsCount: 2,
    counts: baseCounts,
  });

  assert.deepEqual(
    groups.map((g) => g.id),
    ['gestion', 'cuenta', 'listas', 'guias']
  );

  const allViews = groups.flatMap((g) => g.items.map((item) => item.view));
  for (const requiredView of [
    'buscar',
    'filtros-preferidos',
    'mis-alertas',
    'visitas',
    'que-me-dira',
    'chats',
    'tramites',
    'contratos',
    'herramientas',
    'hipoteca',
    'ficha-anuncio',
    'estadisticas',
    'perfil',
    'facturas',
    'tienda',
    'tickets',
    'contactar',
    'faq-app',
    'recorridos',
    'favoritos',
    'contactados',
    'no-contesta',
    'descartados',
    'no-disponibles',
    'me-rechaza',
    'alquilados',
    'inmobiliarias-encubiertas',
    'certificado',
    'historia',
    'faq',
    'blogs',
    'asesoria-ia',
    'guias',
  ]) {
    assert.ok(allViews.includes(requiredView as typeof allViews[number]), `Missing ${requiredView}`);
  }
});

test('buildAccountHubGroups adds role tools for admin and hides private lists for restricted partners', () => {
  const adminGroups = buildAccountHubGroups({
    isAuthenticated: true,
    isAdmin: true,
    isCentralRole: true,
    isVerifierRole: false,
    isCaptadorRole: false,
    isOwnerRole: false,
    isPartnerRestrictedRole: false,
    canAccessVerifier: true,
    canAccessCrm: true,
    crmLabel: 'CRM Admin',
    legalAiEnabled: false,
    guidesCount: 55,
    appFaqCount: 28,
    toursCount: 15,
    favoritesCount: 0,
    visitsCount: 0,
    counts: baseCounts,
  });

  const roleGroup = adminGroups.find((g) => g.id === 'rol');
  assert.ok(roleGroup);
  assert.ok(roleGroup.items.some((i) => i.view === 'crm' && i.label === 'CRM Admin'));
  assert.ok(roleGroup.items.some((i) => i.view === 'verificador'));
  assert.ok(roleGroup.items.some((i) => i.view === 'mis-propiedades'));
  assert.ok(roleGroup.items.some((i) => i.view === 'prueba-gratis'));
  assert.ok(
    !adminGroups
      .find((g) => g.id === 'guias')
      ?.items.some((i) => i.view === 'asesoria-ia')
  );

  const partnerGroups = buildAccountHubGroups({
    isAuthenticated: true,
    isAdmin: false,
    isCentralRole: false,
    isVerifierRole: true,
    isCaptadorRole: false,
    isOwnerRole: false,
    isPartnerRestrictedRole: true,
    canAccessVerifier: true,
    canAccessCrm: true,
    crmLabel: 'CRM Verificador',
    legalAiEnabled: false,
    guidesCount: 55,
    appFaqCount: 28,
    toursCount: 9,
    favoritesCount: 0,
    visitsCount: 1,
    counts: baseCounts,
  });

  assert.ok(!partnerGroups.some((g) => g.id === 'listas'));
  assert.equal(
    partnerGroups.find((g) => g.id === 'cuenta')?.items.find((i) => i.view === 'facturas')?.label,
    'Cobros'
  );
  assert.equal(
    partnerGroups.find((g) => g.id === 'gestion')?.items.find((i) => i.view === 'visitas')?.label,
    'Calendario de citas'
  );
});
