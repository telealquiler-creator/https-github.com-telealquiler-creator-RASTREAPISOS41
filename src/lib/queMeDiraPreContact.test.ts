import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldPromptQueMeDiraBeforeContact } from './queMeDira';

test('prompts only when game is enabled, not muted, and listing has no bet yet', () => {
  assert.equal(
    shouldPromptQueMeDiraBeforeContact({
      enabled: true,
      neverShowPreContact: false,
      hasExistingBet: false,
    }),
    true
  );
  assert.equal(
    shouldPromptQueMeDiraBeforeContact({
      enabled: true,
      neverShowPreContact: undefined,
      hasExistingBet: false,
    }),
    true
  );
});

test('does not prompt when game is not enabled (null or false)', () => {
  assert.equal(
    shouldPromptQueMeDiraBeforeContact({
      enabled: null,
      neverShowPreContact: false,
      hasExistingBet: false,
    }),
    false
  );
  assert.equal(
    shouldPromptQueMeDiraBeforeContact({
      enabled: false,
      neverShowPreContact: false,
      hasExistingBet: false,
    }),
    false
  );
});

test('does not prompt when user opted out with neverShowPreContact', () => {
  assert.equal(
    shouldPromptQueMeDiraBeforeContact({
      enabled: true,
      neverShowPreContact: true,
      hasExistingBet: false,
    }),
    false
  );
});

test('does not prompt when user already placed a bet on that listing', () => {
  assert.equal(
    shouldPromptQueMeDiraBeforeContact({
      enabled: true,
      neverShowPreContact: false,
      hasExistingBet: true,
    }),
    false
  );
});
