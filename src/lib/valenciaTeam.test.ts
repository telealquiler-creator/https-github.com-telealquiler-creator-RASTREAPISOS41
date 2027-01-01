import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_VALENCIA_TEAM_ROLES,
  getActiveValenciaRoles,
  mergeValenciaTeamCatalog,
  sanitizeRolePhotoUrl,
  slugifyValenciaRoleId,
} from './valenciaTeam';

test('slugifyValenciaRoleId normalizes Spanish accents and punctuation', () => {
  assert.equal(slugifyValenciaRoleId('Asesora Jurídica Valencia'), 'asesora-juridica-valencia');
  assert.equal(slugifyValenciaRoleId('  Coordinación / Visitas  '), 'coordinacion-visitas');
});

test('mergeValenciaTeamCatalog preserves 8 defaults and applies tombstones and additions', () => {
  const merged = mergeValenciaTeamCatalog([
    {
      id: 'rastreo-diario',
      roleTitle: 'Analista de Rastreo',
      memberName: 'Equipo Valencia',
      specialty: 'Detección temprana',
      avatarKey: 'researcher',
      customPhotoUrl: '',
      order: 1,
      active: false,
    },
    {
      id: 'captador-costa',
      roleTitle: 'Captador Costa',
      memberName: 'Sergio Martín',
      specialty: 'Malvarrosa y Patacona',
      avatarKey: 'scout',
      customPhotoUrl: '',
      order: 9,
      active: true,
    },
  ]);

  assert.equal(DEFAULT_VALENCIA_TEAM_ROLES.length, 8);
  assert.equal(merged.length, 9);
  const active = getActiveValenciaRoles(merged);
  assert.equal(active.length, 8);
  assert.ok(!active.some((r) => r.id === 'rastreo-diario'));
  assert.ok(active.some((r) => r.id === 'captador-costa'));
});

test('sanitizeRolePhotoUrl accepts https and bounded image data URLs only', () => {
  assert.equal(sanitizeRolePhotoUrl('https://example.com/avatar.jpg'), 'https://example.com/avatar.jpg');
  assert.equal(sanitizeRolePhotoUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeRolePhotoUrl('data:image/png;base64,iVBORw0KGgo='), 'data:image/png;base64,iVBORw0KGgo=');
});
