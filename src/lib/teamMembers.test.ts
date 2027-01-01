import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TEAM_MEMBERS,
  getActiveTeamMembers,
  getMemberInitials,
  mergeTeamMembersCatalog,
  sanitizePhotoUrl,
  slugifyTeamMemberId,
} from './teamMembers';

test('DEFAULT_TEAM_MEMBERS includes all 4 members from the Equipo screenshot', () => {
  const names = DEFAULT_TEAM_MEMBERS.map((m) => m.name);
  assert.equal(names.length, 4);
  for (const expected of [
    'Albert Parell',
    'Manuel Sánchez',
    'Ana Mª Pérez',
    'Jose Antonio Valls',
  ]) {
    assert.ok(names.includes(expected), `Missing member: ${expected}`);
  }
});

test('mergeTeamMembersCatalog hides removed defaults and appends custom members cleanly', () => {
  const merged = mergeTeamMembersCatalog([
    {
      id: 'manuel-sanchez',
      name: 'Manuel Sánchez',
      role: 'DISTRIBUIDOR',
      bio: '',
      photoUrl: '',
      accentHex: '#2541ff',
      order: 2,
      active: false,
    },
    {
      id: 'laura-gomez',
      name: 'Laura Gómez',
      role: 'HOUSE FINDER',
      bio: 'Especialista en Valencia centro.',
      photoUrl: '',
      accentHex: '#059669',
      order: 5,
      active: true,
    },
  ]);

  const active = getActiveTeamMembers(merged);
  assert.equal(active.length, 4);
  assert.equal(active.some((m) => m.id === 'manuel-sanchez'), false);
  assert.equal(active.some((m) => m.id === 'laura-gomez'), true);
});

test('helpers compute initials, slugs, and reject unsafe photo URLs', () => {
  assert.equal(getMemberInitials('Jose Antonio Valls'), 'JV');
  assert.equal(slugifyTeamMemberId('Ana Mª Pérez'), 'ana-ma-perez');
  assert.equal(sanitizePhotoUrl('javascript:alert(1)'), '');
  assert.equal(sanitizePhotoUrl('https://cdn.example.com/ana.jpg'), 'https://cdn.example.com/ana.jpg');
});
