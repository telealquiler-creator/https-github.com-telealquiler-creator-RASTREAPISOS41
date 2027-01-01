import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToolGroup,
  countAllShortcuts,
  createDefaultToolsBoard,
  deleteToolGroup,
  deleteToolShortcut,
  ensureSafeHttpUrl,
  getFaviconUrl,
  isSafeIconUrl,
  moveGroup,
  moveShortcutToPosition,
  moveShortcutWithinGroup,
  searchToolsBoard,
  updateToolGroup,
  upsertToolShortcut,
} from './toolsBoard';

test('default tools board contains all 7 requested groups and key shortcuts', () => {
  const board = createDefaultToolsBoard();
  assert.deepEqual(
    board.map((g) => g.title),
    [
      'REDES SOCIALES',
      'HACIENDA Y ADMINISTRACIÓN',
      'CATASTRO Y REGISTRO',
      'BANCOS',
      'API Y PROGRAMAS',
      'PORTALES',
      'FORMACION',
    ]
  );
  assert.equal(countAllShortcuts(board), 37);
  assert.ok(board[0].items.some((i) => i.name === 'Facebook'));
  assert.ok(board[0].items.some((i) => i.name === 'Metricool'));
  assert.ok(board[2].items.some((i) => i.name === 'Sede Catastro'));
  assert.ok(board[5].items.some((i) => i.name === 'Idealista'));
});

test('URL and icon sanitizers accept safe sources and reject dangerous schemes', () => {
  assert.equal(ensureSafeHttpUrl('catastro.gob.es'), 'https://catastro.gob.es/');
  assert.equal(ensureSafeHttpUrl('https://www.bbva.es/'), 'https://www.bbva.es/');
  assert.equal(ensureSafeHttpUrl('javascript:alert(1)'), null);
  assert.equal(ensureSafeHttpUrl('data:text/html,<script>'), null);
  assert.equal(ensureSafeHttpUrl('not a url'), null);

  assert.equal(isSafeIconUrl('https://example.com/logo.png'), true);
  assert.equal(isSafeIconUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeIconUrl('/assets/aistudio/logo.png'), true);
  assert.equal(isSafeIconUrl('javascript:alert(1)'), false);
  assert.equal(getFaviconUrl('https://www.idealista.com'), 'https://www.google.com/s2/favicons?domain=idealista.com&sz=64');
});

test('searchToolsBoard matches accents-insensitively across shortcut names and group titles', () => {
  const board = createDefaultToolsBoard();
  const catastroHits = searchToolsBoard(board, 'catastro');
  assert.ok(catastroHits.length >= 1);
  assert.equal(catastroHits[0].itemName, 'Sede Catastro');

  const haciendaHits = searchToolsBoard(board, 'hacienda');
  assert.ok(haciendaHits.length >= 5);
  assert.equal(haciendaHits[0].groupTitle, 'HACIENDA Y ADMINISTRACIÓN');

  const adminHits = searchToolsBoard(board, 'administracion');
  assert.ok(adminHits.some((h) => h.groupTitle === 'HACIENDA Y ADMINISTRACIÓN'));

  assert.equal(searchToolsBoard(board, '').length, 0);
});

test('group and shortcut reordering and CRUD work deterministically', () => {
  let board = createDefaultToolsBoard();
  const firstId = board[0].id;
  const secondId = board[1].id;

  board = moveGroup(board, firstId, 'down');
  assert.equal(board[0].id, secondId);
  assert.equal(board[1].id, firstId);

  board = moveGroup(board, firstId, 'up');
  assert.equal(board[0].id, firstId);

  const firstItem = board[0].items[0].id;
  const secondItem = board[0].items[1].id;
  board = moveShortcutWithinGroup(board, firstId, firstItem, 'right');
  assert.equal(board[0].items[0].id, secondItem);
  assert.equal(board[0].items[1].id, firstItem);

  // Drag/move across groups
  board = moveShortcutToPosition(board, firstId, firstItem, board[2].id, board[2].items[0].id);
  assert.ok(!board[0].items.some((i) => i.id === firstItem));
  assert.equal(board[2].items[0].id, firstItem);

  // Add, update, delete group
  board = addToolGroup(board, { title: 'Utilidades', icon: 'star' });
  const newGroup = board[board.length - 1];
  assert.equal(newGroup.title, 'UTILIDADES');

  board = updateToolGroup(board, newGroup.id, { title: 'Mis utilidades', icon: 'briefcase' });
  assert.equal(board[board.length - 1].title, 'MIS UTILIDADES');
  assert.equal(board[board.length - 1].icon, 'briefcase');

  // Add and edit shortcut
  board = upsertToolShortcut(board, newGroup.id, {
    name: 'Canva',
    url: 'canva.com',
    note: 'diseño carteles',
  });
  const added = board[board.length - 1].items[0];
  assert.equal(added.name, 'Canva');
  assert.equal(added.url, 'https://canva.com/');

  board = deleteToolShortcut(board, newGroup.id, added.id);
  assert.equal(board[board.length - 1].items.length, 0);

  board = deleteToolGroup(board, newGroup.id);
  assert.ok(!board.some((g) => g.id === newGroup.id));
});
