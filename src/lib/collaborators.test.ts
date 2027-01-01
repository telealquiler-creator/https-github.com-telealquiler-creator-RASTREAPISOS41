import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_COLLABORATORS,
  getActiveCollaborators,
  mergeCollaboratorsCatalog,
  sanitizeLogoUrl,
  sanitizeWebsiteUrl,
  slugifyCollaboratorId,
} from './collaborators';

test('DEFAULT_COLLABORATORS includes all 10 partners requested from the screenshot', () => {
  const names = DEFAULT_COLLABORATORS.map((c) => c.name);
  assert.equal(names.length, 10);
  for (const expected of [
    'ALTAGES',
    'GARANTIFY',
    'apivirtual.com',
    'ALERTER',
    'Hipoo',
    'HOME BOX',
    'Registradores de España',
    'Mudanzas24',
    'Inventario del Inmueble',
    'habitissimo',
  ]) {
    assert.ok(names.includes(expected), `Missing collaborator: ${expected}`);
  }
});

test('mergeCollaboratorsCatalog hides deactivated defaults and appends custom partners in order', () => {
  const merged = mergeCollaboratorsCatalog([
    {
      id: 'altages',
      name: 'ALTAGES',
      category: 'Gestión inmobiliaria',
      websiteUrl: '',
      logoUrl: '',
      accentHex: '#b91c1c',
      order: 1,
      active: false,
    },
    {
      id: 'seguros-norte',
      name: 'Seguros Norte',
      category: 'Seguros',
      websiteUrl: 'segurosnorte.es',
      logoUrl: '',
      accentHex: '#2541ff',
      order: 11,
      active: true,
    },
  ]);

  const active = getActiveCollaborators(merged);
  assert.equal(active.some((c) => c.id === 'altages'), false);
  const custom = active.find((c) => c.id === 'seguros-norte');
  assert.ok(custom);
  assert.equal(custom.websiteUrl, 'https://segurosnorte.es');
  assert.equal(active.length, 10);
});

test('slugifyCollaboratorId and URL sanitizers reject unsafe inputs', () => {
  assert.equal(slugifyCollaboratorId('Registradores de España!'), 'registradores-de-espana');
  assert.equal(sanitizeWebsiteUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeWebsiteUrl('example.com'), 'https://example.com');
  assert.equal(sanitizeLogoUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeLogoUrl('https://cdn.example.com/logo.png'), 'https://cdn.example.com/logo.png');
});
