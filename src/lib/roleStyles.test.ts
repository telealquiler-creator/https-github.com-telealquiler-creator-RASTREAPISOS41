import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRoleBadgeClasses,
  getRoleDotClass,
  getRoleStyleTokens,
  getRoleTextClass,
} from './roleStyles';

const ALL_VIEW_AS_OPTIONS = [
  { roleLabel: 'Central', isPremium: true },
  { roleLabel: 'Distribuidor', isPremium: true },
  { roleLabel: 'Afiliado', isPremium: true },
  { roleLabel: 'Verificador', isPremium: true },
  { roleLabel: 'Captador', isPremium: true },
  { roleLabel: 'Propietario', isPremium: true },
  { roleLabel: 'Cliente', isPremium: true },
  { roleLabel: 'Cliente', isPremium: false },
];

test('assigns a unique badge, dot, and text color to every role/plan option', () => {
  const badges = new Set<string>();
  const dots = new Set<string>();
  const texts = new Set<string>();

  for (const opt of ALL_VIEW_AS_OPTIONS) {
    badges.add(getRoleBadgeClasses(opt.roleLabel, opt.isPremium));
    dots.add(getRoleDotClass(opt.roleLabel, opt.isPremium));
    texts.add(getRoleTextClass(opt.roleLabel, opt.isPremium));
  }

  assert.equal(badges.size, ALL_VIEW_AS_OPTIONS.length);
  assert.equal(dots.size, ALL_VIEW_AS_OPTIONS.length);
  assert.equal(texts.size, ALL_VIEW_AS_OPTIONS.length);
});

test('matches case-insensitively and handles whitespace', () => {
  assert.deepEqual(
    getRoleStyleTokens('  verificador ', false),
    getRoleStyleTokens('Verificador', true)
  );
  assert.deepEqual(
    getRoleStyleTokens('central', false),
    getRoleStyleTokens('Central', true)
  );
});

test('returns identical tokens for Mi cuenta and Ver como lookups', () => {
  for (const opt of ALL_VIEW_AS_OPTIONS) {
    const tokens = getRoleStyleTokens(opt.roleLabel, opt.isPremium);
    assert.equal(getRoleBadgeClasses(opt.roleLabel, opt.isPremium), tokens.badgeClass);
    assert.equal(getRoleDotClass(opt.roleLabel, opt.isPremium), tokens.dotClass);
    assert.equal(getRoleTextClass(opt.roleLabel, opt.isPremium), tokens.textClass);
  }
});
