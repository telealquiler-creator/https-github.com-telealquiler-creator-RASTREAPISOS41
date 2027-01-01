import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANCIENT_GREEK_CODE,
  BELTER_CODE,
  BLACK_SPEECH_CODE,
  BRITHENIG_CODE,
  DOTHRAKI_CODE,
  DOVAHZUL_CODE,
  DRACONIC_CODE,
  EGYPTIAN_CODE,
  ELEFEN_CODE,
  ELVISH_CODE,
  GALLIFREYAN_CODE,
  GUNGAN_CODE,
  HUTTESE_CODE,
  IDO_CODE,
  INTERLINGUA_CODE,
  KHUZDUL_CODE,
  LOJBAN_CODE,
  MANDOA_CODE,
  MAYA_CODE,
  NADSAT_CODE,
  NAVI_CODE,
  NOVIAL_CODE,
  OLD_NORSE_CODE,
  QUENYA_CODE,
  SIMLISH_CODE,
  TOKI_PONA_CODE,
  VALYRIAN_CODE,
  VOLAPUK_CODE,
  VULCAN_CODE,
  YODA_CODE,
  isElvishCode,
  isExtraConlangCode,
  isVulcanCode,
  resolveExtraConlangCode,
  translateTextToAncientGreek,
  translateTextToBelter,
  translateTextToBlackSpeech,
  translateTextToBrithenig,
  translateTextToDothraki,
  translateTextToDovahzul,
  translateTextToDraconic,
  translateTextToEgyptian,
  translateTextToElefen,
  translateTextToElvish,
  translateTextToGallifreyan,
  translateTextToGungan,
  translateTextToHuttese,
  translateTextToIdo,
  translateTextToInterlingua,
  translateTextToKhuzdul,
  translateTextToLojban,
  translateTextToMandoa,
  translateTextToMaya,
  translateTextToNadsat,
  translateTextToNavi,
  translateTextToNovial,
  translateTextToOldNorse,
  translateTextToQuenya,
  translateTextToSimlish,
  translateTextToTokiPona,
  translateTextToValyrian,
  translateTextToVolapuk,
  translateTextToVulcan,
  translateTextToYoda,
} from './conlangTranslate.ts';

test('resolveExtraConlangCode identifies all supported conlangs and aliases', () => {
  assert.equal(isElvishCode('sjn'), true);
  assert.equal(isElvishCode('élfico'), true);
  assert.equal(isVulcanCode('vul'), true);
  assert.equal(resolveExtraConlangCode('sindarin'), ELVISH_CODE);
  assert.equal(resolveExtraConlangCode('vuhlkansu'), VULCAN_CODE);
  assert.equal(resolveExtraConlangCode("Na'vi"), NAVI_CODE);
  assert.equal(resolveExtraConlangCode('beltalowda'), BELTER_CODE);
  assert.equal(resolveExtraConlangCode("Mando'a"), MANDOA_CODE);
  assert.equal(resolveExtraConlangCode('Alto Valyrio'), VALYRIAN_CODE);
  assert.equal(resolveExtraConlangCode('dothraki'), DOTHRAKI_CODE);
  assert.equal(resolveExtraConlangCode('maestro yoda'), YODA_CODE);
  assert.equal(resolveExtraConlangCode('jar jar binks'), GUNGAN_CODE);
  assert.equal(resolveExtraConlangCode('griego antiguo'), ANCIENT_GREEK_CODE);
  assert.equal(resolveExtraConlangCode('jeroglíficos egipcios'), EGYPTIAN_CODE);
  assert.equal(resolveExtraConlangCode('jeroglificos mayas'), MAYA_CODE);
  assert.equal(resolveExtraConlangCode('huttese'), HUTTESE_CODE);
  assert.equal(resolveExtraConlangCode('lengua negra'), BLACK_SPEECH_CODE);
  assert.equal(resolveExtraConlangCode('khuzdul'), KHUZDUL_CODE);
  assert.equal(resolveExtraConlangCode('dovahzul'), DOVAHZUL_CODE);
  assert.equal(resolveExtraConlangCode('dracónico'), DRACONIC_CODE);
  assert.equal(resolveExtraConlangCode('galifreyano'), GALLIFREYAN_CODE);
  assert.equal(resolveExtraConlangCode('nadsat'), NADSAT_CODE);
  assert.equal(resolveExtraConlangCode('simlish'), SIMLISH_CODE);
  assert.equal(resolveExtraConlangCode('lojban'), LOJBAN_CODE);
  assert.equal(resolveExtraConlangCode('nórdico antiguo'), OLD_NORSE_CODE);
  assert.equal(resolveExtraConlangCode('ido'), IDO_CODE);
  assert.equal(resolveExtraConlangCode('interlingua'), INTERLINGUA_CODE);
  assert.equal(resolveExtraConlangCode('toki pona'), TOKI_PONA_CODE);
  assert.equal(resolveExtraConlangCode('volapük'), VOLAPUK_CODE);
  assert.equal(resolveExtraConlangCode('novial'), NOVIAL_CODE);
  assert.equal(resolveExtraConlangCode('elefen'), ELEFEN_CODE);
  assert.equal(resolveExtraConlangCode('quenya'), QUENYA_CODE);
  assert.equal(resolveExtraConlangCode('brithenig'), BRITHENIG_CODE);
  assert.equal(resolveExtraConlangCode('es'), null);
  assert.equal(isExtraConlangCode(YODA_CODE), true);
  assert.equal(isExtraConlangCode(GUNGAN_CODE), true);
  assert.equal(isExtraConlangCode(MAYA_CODE), true);
  assert.equal(isExtraConlangCode(QUENYA_CODE), true);
  assert.equal(isExtraConlangCode(BRITHENIG_CODE), true);
  assert.equal(isExtraConlangCode('es'), false);
});

test('all conlang translators translate RastreaPisos UI phrases cleanly', () => {
  assert.equal(translateTextToElvish('Buscar'), 'Cîro');
  assert.equal(translateTextToVulcan('Buscar'), 'Weh');
  assert.equal(translateTextToNavi('Hola'), 'Kaltxì');
  assert.equal(translateTextToNavi('Gracias'), 'Irayo');
  assert.equal(translateTextToBelter('Propietario'), 'bossmang');
  assert.equal(translateTextToBelter('Gracias'), 'Taki taki');
  assert.equal(translateTextToMandoa('Hola'), "Su cuy'gar");
  assert.equal(translateTextToMandoa('Gracias'), "Vor'e");
  assert.equal(translateTextToValyrian('Hola'), 'Rytsas');
  assert.equal(translateTextToValyrian('Gracias'), 'Kirimvose');
  assert.equal(translateTextToDothraki('Hola'), "M'athchomaroon");
  assert.equal(translateTextToDothraki('Propietario'), 'khal');
  assert.equal(translateTextToGungan('Hola'), 'Wesa! Exsqueeze me!');
  assert.equal(translateTextToGungan('Gracias'), 'Bombad gracias');
  assert.equal(translateTextToAncientGreek('Hola'), 'Χαῖρε');
  assert.equal(translateTextToAncientGreek('Buscar'), 'Ζητεῖν');
  assert.ok(translateTextToEgyptian('Casa').includes('𓉐'));
  assert.ok(translateTextToMaya('Hola').includes('Ba’ax'));
  assert.equal(translateTextToHuttese('Hola'), 'Bo shuda');
  assert.equal(translateTextToBlackSpeech('Buscar'), 'Gimbatul');
  assert.equal(translateTextToKhuzdul('Hola'), 'Baruk Khazâd');
  assert.equal(translateTextToDovahzul('Hola'), 'Drem yol lok');
  assert.equal(translateTextToDraconic('Hola'), 'Svent wux');
  assert.ok(translateTextToGallifreyan('Hola').includes('Allons-y'));
  assert.ok(translateTextToNadsat('Gracias').includes('joroshó'));
  assert.equal(translateTextToSimlish('Hola'), 'Sul sul!');
  assert.equal(translateTextToLojban('Hola'), 'coi');
  assert.equal(translateTextToOldNorse('Hola'), 'Heill');
  assert.equal(translateTextToIdo('Gracias'), 'Danko');
  assert.equal(translateTextToInterlingua('Gracias'), 'Gratias');
  assert.equal(translateTextToTokiPona('Hola'), 'toki');
  assert.equal(translateTextToVolapuk('Hola'), 'Glidis');
  assert.equal(translateTextToNovial('Gracias'), 'Mersi');
  assert.equal(translateTextToElefen('Gracias'), 'Grasias');
  assert.equal(translateTextToQuenya('Hola'), 'Aiya');
  assert.equal(translateTextToBrithenig('Gracias'), 'Grasys');
});

test('translateTextToYoda transforms exact UI phrases and inverts Spanish clauses', () => {
  assert.equal(translateTextToYoda('Buscar'), 'Buscar, debes');
  assert.equal(translateTextToYoda('Mi cuenta'), 'Cuenta mía');
  assert.equal(translateTextToYoda('Ya he contactado'), 'Contactado ya he, sí');
  const inverted = translateTextToYoda('Habitación amueblada con terraza en Benimaclet');
  assert.ok(inverted.startsWith('En Benimaclet,') || inverted.startsWith('Con terraza'), `unexpected: ${inverted}`);
  assert.ok(inverted.includes(','));
});

test('conlang translators preserve numbers, prices, whitespace, URLs, and brand names', () => {
  const fns = [
    translateTextToElvish,
    translateTextToVulcan,
    translateTextToNavi,
    translateTextToBelter,
    translateTextToMandoa,
    translateTextToValyrian,
    translateTextToDothraki,
    translateTextToYoda,
    translateTextToGungan,
    translateTextToAncientGreek,
    translateTextToEgyptian,
    translateTextToMaya,
    translateTextToHuttese,
    translateTextToBlackSpeech,
    translateTextToKhuzdul,
    translateTextToDovahzul,
    translateTextToDraconic,
    translateTextToGallifreyan,
    translateTextToNadsat,
    translateTextToSimlish,
    translateTextToLojban,
    translateTextToOldNorse,
    translateTextToIdo,
    translateTextToInterlingua,
    translateTextToTokiPona,
    translateTextToVolapuk,
    translateTextToNovial,
    translateTextToElefen,
    translateTextToQuenya,
    translateTextToBrithenig,
  ];
  for (const fn of fns) {
    assert.equal(fn('450 €'), '450 €');
    assert.equal(fn('https://rastreapisos.es'), 'https://rastreapisos.es');
    assert.ok(fn('Contactar con RastreaPisos').includes('RastreaPisos'));
  }
});
