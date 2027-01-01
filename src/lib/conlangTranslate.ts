export const ELVISH_CODE = 'sjn';
export const VULCAN_CODE = 'vul';
export const NAVI_CODE = 'x-navi';
export const BELTER_CODE = 'x-belter';
export const MANDOA_CODE = 'x-mandoa';
export const VALYRIAN_CODE = 'x-valyrian';
export const DOTHRAKI_CODE = 'x-dothraki';
export const YODA_CODE = 'x-yoda';
export const GUNGAN_CODE = 'x-gungan';
export const ANCIENT_GREEK_CODE = 'grc';
export const OLD_NORSE_CODE = 'non';
export const LOJBAN_CODE = 'jbo';
export const EGYPTIAN_CODE = 'x-egyptian';
export const MAYA_CODE = 'x-maya';
export const HUTTESE_CODE = 'x-huttese';
export const BLACK_SPEECH_CODE = 'x-blackspeech';
export const KHUZDUL_CODE = 'x-khuzdul';
export const DOVAHZUL_CODE = 'x-dovahzul';
export const DRACONIC_CODE = 'x-draconic';
export const GALLIFREYAN_CODE = 'x-gallifreyan';
export const NADSAT_CODE = 'x-nadsat';
export const SIMLISH_CODE = 'x-simlish';
export const IDO_CODE = 'io';
export const INTERLINGUA_CODE = 'ia';
export const TOKI_PONA_CODE = 'tok';
export const VOLAPUK_CODE = 'vo';
export const NOVIAL_CODE = 'nov';
export const ELEFEN_CODE = 'lfn';
export const QUENYA_CODE = 'qya';
export const BRITHENIG_CODE = 'bzt';
export const AKKADIAN_CODE = 'akk';
export const SUMERIAN_CODE = 'sux';
export const GOTHIC_CODE = 'got';
export const OLD_ENGLISH_CODE = 'ang';
export const OLD_FRENCH_CODE = 'fro';
export const OLD_SPANISH_CODE = 'osp';
export const ARAMAIC_CODE = 'arc';
export const GAULISH_CODE = 'xtg';
export const AUREBESH_CODE = 'x-aurebesh';
export const ITHKUIL_CODE = 'x-ithkuil';
export const SOLRESOL_CODE = 'x-solresol';
export const TRIGEDASLENG_CODE = 'x-trigedasleng';
export const LAPINE_CODE = 'x-lapine';
export const ENOCHIAN_CODE = 'x-enochian';
export const SILBO_CODE = 'x-silbo';
export const MINIONESE_CODE = 'x-minionese';
export const RUNIC_CODE = 'x-runic';
export const TENGWAR_CODE = 'x-tengwar';
export const CIRTH_CODE = 'x-cirth';
export const SGA_CODE = 'x-sga';
export const LEET_CODE = 'x-leet';
export const ROT13_CODE = 'x-rot13';
export const MORSE_CODE = 'x-morse';
export const BINARY_CODE = 'x-binary';

export const EXTRA_CONLANG_CODES = [
  ELVISH_CODE,
  QUENYA_CODE,
  VULCAN_CODE,
  NAVI_CODE,
  BELTER_CODE,
  MANDOA_CODE,
  VALYRIAN_CODE,
  DOTHRAKI_CODE,
  YODA_CODE,
  GUNGAN_CODE,
  ANCIENT_GREEK_CODE,
  OLD_NORSE_CODE,
  LOJBAN_CODE,
  IDO_CODE,
  INTERLINGUA_CODE,
  TOKI_PONA_CODE,
  VOLAPUK_CODE,
  NOVIAL_CODE,
  ELEFEN_CODE,
  BRITHENIG_CODE,
  EGYPTIAN_CODE,
  MAYA_CODE,
  HUTTESE_CODE,
  BLACK_SPEECH_CODE,
  KHUZDUL_CODE,
  DOVAHZUL_CODE,
  DRACONIC_CODE,
  GALLIFREYAN_CODE,
  NADSAT_CODE,
  SIMLISH_CODE,
  AKKADIAN_CODE,
  SUMERIAN_CODE,
  GOTHIC_CODE,
  OLD_ENGLISH_CODE,
  OLD_FRENCH_CODE,
  OLD_SPANISH_CODE,
  ARAMAIC_CODE,
  GAULISH_CODE,
  AUREBESH_CODE,
  ITHKUIL_CODE,
  SOLRESOL_CODE,
  TRIGEDASLENG_CODE,
  LAPINE_CODE,
  ENOCHIAN_CODE,
  SILBO_CODE,
  MINIONESE_CODE,
  RUNIC_CODE,
  TENGWAR_CODE,
  CIRTH_CODE,
  SGA_CODE,
  LEET_CODE,
  ROT13_CODE,
  MORSE_CODE,
  BINARY_CODE,
] as const;

export type ExtraConlangCode = (typeof EXTRA_CONLANG_CODES)[number];

export function isElvishCode(code: string): boolean {
  const clean = code.trim().toLowerCase();
  return (
    clean === 'sjn' ||
    clean === 'elfico' ||
    clean === 'élfico' ||
    clean === 'elvish' ||
    clean === 'sindarin' ||
    clean === 'edhellen' ||
    clean === 'elfico gris' ||
    clean === 'élfico gris'
  );
}

export function isVulcanCode(code: string): boolean {
  const clean = code.trim().toLowerCase();
  return (
    clean === 'vul' ||
    clean === 'vulcano' ||
    clean === 'vulcan' ||
    clean === 'vuhlkansu' ||
    clean === 'vulcaniano'
  );
}

export function resolveExtraConlangCode(code: string): ExtraConlangCode | null {
  const clean = code.trim().toLowerCase();
  if (isElvishCode(clean)) return ELVISH_CODE;
  if (isVulcanCode(clean)) return VULCAN_CODE;
  if (clean === 'x-navi' || clean === 'navi' || clean === "na'vi" || clean === 'na’vi' || clean === 'pandora') {
    return NAVI_CODE;
  }
  if (
    clean === 'x-belter' ||
    clean === 'belter' ||
    clean === 'belter creole' ||
    clean === 'lang belta' ||
    clean === 'beltalowda' ||
    clean === 'expanse'
  ) {
    return BELTER_CODE;
  }
  if (
    clean === 'x-mandoa' ||
    clean === 'mandoa' ||
    clean === "mando'a" ||
    clean === 'mando’a' ||
    clean === 'mandaloriano' ||
    clean === 'mandalorian' ||
    clean === 'beskar'
  ) {
    return MANDOA_CODE;
  }
  if (
    clean === 'x-valyrian' ||
    clean === 'valyrian' ||
    clean === 'valyrio' ||
    clean === 'alto valyrio' ||
    clean === 'high valyrian' ||
    clean === 'valyrio mazis'
  ) {
    return VALYRIAN_CODE;
  }
  if (clean === 'x-dothraki' || clean === 'dothraki' || clean === 'khalasar') {
    return DOTHRAKI_CODE;
  }
  if (
    clean === 'x-yoda' ||
    clean === 'yoda' ||
    clean === 'yodish' ||
    clean === 'maestro yoda' ||
    clean === 'dialecto yoda' ||
    clean === 'dialecto de yoda'
  ) {
    return YODA_CODE;
  }
  if (
    clean === 'x-gungan' ||
    clean === 'gungan' ||
    clean === 'jar jar' ||
    clean === 'jarjar' ||
    clean === 'jar jar binks' ||
    clean === 'binks' ||
    clean === 'meesa'
  ) {
    return GUNGAN_CODE;
  }
  if (
    clean === 'grc' ||
    clean === 'griego antiguo' ||
    clean === 'ancient greek' ||
    clean === 'koine' ||
    clean === 'koiné' ||
    clean === 'atico' ||
    clean === 'ático'
  ) {
    return ANCIENT_GREEK_CODE;
  }
  if (
    clean === 'x-egyptian' ||
    clean === 'egipcio' ||
    clean === 'egyptian' ||
    clean === 'jeroglifico' ||
    clean === 'jeroglífico' ||
    clean === 'jeroglificos' ||
    clean === 'jeroglíficos' ||
    clean === 'jeroglificos egipcios' ||
    clean === 'jeroglíficos egipcios' ||
    clean === 'hieroglyphs'
  ) {
    return EGYPTIAN_CODE;
  }
  if (
    clean === 'x-maya' ||
    clean === 'maya' ||
    clean === 'mayan' ||
    clean === 'jeroglificos mayas' ||
    clean === 'jeroglíficos mayas' ||
    clean === 'glifos mayas'
  ) {
    return MAYA_CODE;
  }
  if (clean === 'non' || clean === 'nordico antiguo' || clean === 'nórdico antiguo' || clean === 'old norse' || clean === 'norse' || clean === 'vikingo') {
    return OLD_NORSE_CODE;
  }
  if (clean === 'jbo' || clean === 'lojban' || clean === 'la .lojban.') {
    return LOJBAN_CODE;
  }
  if (clean === 'x-huttese' || clean === 'huttese' || clean === 'hutt' || clean === 'jabba') {
    return HUTTESE_CODE;
  }
  if (clean === 'x-blackspeech' || clean === 'blackspeech' || clean === 'black speech' || clean === 'lengua negra' || clean === 'mordor') {
    return BLACK_SPEECH_CODE;
  }
  if (clean === 'x-khuzdul' || clean === 'khuzdul' || clean === 'enano' || clean === 'dwarvish' || clean === 'dwarven') {
    return KHUZDUL_CODE;
  }
  if (
    clean === 'x-dovahzul' ||
    clean === 'dovahzul' ||
    clean === 'dovah' ||
    clean === 'skyrim' ||
    clean === 'lengua dragon' ||
    clean === 'lengua dragón' ||
    clean === 'lengua de los dragones'
  ) {
    return DOVAHZUL_CODE;
  }
  if (clean === 'x-draconic' || clean === 'draconic' || clean === 'draconico' || clean === 'dracónico' || clean === 'iokharic' || clean === 'dnd') {
    return DRACONIC_CODE;
  }
  if (
    clean === 'x-gallifreyan' ||
    clean === 'gallifreyan' ||
    clean === 'galifreyano' ||
    clean === 'circular gallifreyan' ||
    clean === 'galifreyano circular' ||
    clean === 'doctor who'
  ) {
    return GALLIFREYAN_CODE;
  }
  if (
    clean === 'x-nadsat' ||
    clean === 'nadsat' ||
    clean === 'naranja mecanica' ||
    clean === 'naranja mecánica' ||
    clean === 'clockwork orange'
  ) {
    return NADSAT_CODE;
  }
  if (clean === 'x-simlish' || clean === 'simlish' || clean === 'sims' || clean === 'los sims') {
    return SIMLISH_CODE;
  }
  if (clean === 'io' || clean === 'ido') {
    return IDO_CODE;
  }
  if (clean === 'ia' || clean === 'interlingua') {
    return INTERLINGUA_CODE;
  }
  if (clean === 'tok' || clean === 'toki pona' || clean === 'tokipona') {
    return TOKI_PONA_CODE;
  }
  if (clean === 'vo' || clean === 'volapuk' || clean === 'volapük') {
    return VOLAPUK_CODE;
  }
  if (clean === 'nov' || clean === 'novial') {
    return NOVIAL_CODE;
  }
  if (clean === 'lfn' || clean === 'elefen' || clean === 'lingua franca nova') {
    return ELEFEN_CODE;
  }
  if (clean === 'qya' || clean === 'quenya' || clean === 'elfico alto' || clean === 'élfico alto' || clean === 'high elvish') {
    return QUENYA_CODE;
  }
  if (clean === 'bzt' || clean === 'brithenig') {
    return BRITHENIG_CODE;
  }
  if (clean === 'akk' || clean === 'acadio' || clean === 'babilonio' || clean === 'akkadian') return AKKADIAN_CODE;
  if (clean === 'sux' || clean === 'sumerico' || clean === 'sumérico' || clean === 'sumerian') return SUMERIAN_CODE;
  if (clean === 'got' || clean === 'gotico' || clean === 'gótico' || clean === 'gothic') return GOTHIC_CODE;
  if (clean === 'ang' || clean === 'ingles antiguo' || clean === 'inglés antiguo' || clean === 'old english' || clean === 'beowulf') return OLD_ENGLISH_CODE;
  if (clean === 'fro' || clean === 'frances antiguo' || clean === 'francés antiguo' || clean === 'old french') return OLD_FRENCH_CODE;
  if (clean === 'osp' || clean === 'castellano medieval' || clean === 'castellano antiguo' || clean === 'espanol medieval' || clean === 'español medieval') return OLD_SPANISH_CODE;
  if (clean === 'arc' || clean === 'arameo' || clean === 'aramaic' || clean === 'hebreo biblico' || clean === 'hebreo bíblico') return ARAMAIC_CODE;
  if (clean === 'xtg' || clean === 'galo' || clean === 'celta continental' || clean === 'gaulish') return GAULISH_CODE;
  if (clean === 'x-aurebesh' || clean === 'aurebesh') return AUREBESH_CODE;
  if (clean === 'x-ithkuil' || clean === 'ithkuil') return ITHKUIL_CODE;
  if (clean === 'x-solresol' || clean === 'solresol' || clean === 'solaresol') return SOLRESOL_CODE;
  if (clean === 'x-trigedasleng' || clean === 'trigedasleng' || clean === 'trig' || clean === 'los 100') return TRIGEDASLENG_CODE;
  if (clean === 'x-lapine' || clean === 'lapine' || clean === 'watership') return LAPINE_CODE;
  if (clean === 'x-enochian' || clean === 'enochiano' || clean === 'enochian') return ENOCHIAN_CODE;
  if (clean === 'x-silbo' || clean === 'silbo' || clean === 'silbo gomero' || clean === 'idioma de los pajaros' || clean === 'idioma de los pájaros') return SILBO_CODE;
  if (clean === 'x-minionese' || clean === 'miniones' || clean === 'minionés' || clean === 'minionese' || clean === 'minions') return MINIONESE_CODE;
  if (clean === 'x-runic' || clean === 'runico' || clean === 'rúnico' || clean === 'futhark' || clean === 'runas') return RUNIC_CODE;
  if (clean === 'x-tengwar' || clean === 'tengwar') return TENGWAR_CODE;
  if (clean === 'x-cirth' || clean === 'cirth') return CIRTH_CODE;
  if (clean === 'x-sga' || clean === 'sga' || clean === 'minecraft' || clean === 'alfabeto galactico' || clean === 'alfabeto galáctico' || clean === 'alfabeto galactico estandar' || clean === 'alfabeto galáctico estándar') return SGA_CODE;
  if (clean === 'x-leet' || clean === 'leet' || clean === 'leetspeak' || clean === '1337') return LEET_CODE;
  if (clean === 'x-rot13' || clean === 'rot13') return ROT13_CODE;
  if (clean === 'x-morse' || clean === 'morse' || clean === 'codigo morse' || clean === 'código morse') return MORSE_CODE;
  if (clean === 'x-binary' || clean === 'binario' || clean === 'binary') return BINARY_CODE;
  return null;
}

export function isExtraConlangCode(code: string): code is ExtraConlangCode {
  return resolveExtraConlangCode(code) !== null;
}

type PhraseList = ReadonlyArray<readonly [string, string]>;
type WordMap = Record<string, string>;

interface ConlangDictionary {
  phrases: PhraseList;
  words: WordMap;
}

/* -------------------------------------------------------------------------- */
/* Dictionaries                                                                */
/* -------------------------------------------------------------------------- */

const ELVISH_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido de ayuda para anuncio', 'Tiro i randir nath ar an íl'],
    ['ver recorrido de ayuda para', 'Tiro i randir nath'],
    ['ver recorrido completo', 'Tiro i randir pân'],
    ['ver fotos reales del anuncio original', 'Tiro i thil annui en íl iaur'],
    ['ver fotos reales', 'Tiro i thil annui'],
    ['no tiene ascensor', 'û-gar i-arad'],
    ['sin ascensor', 'pen arad'],
    ['con ascensor', 'na arad'],
    ['ya he contactado', 'ephedinnen ahir'],
    ['no me interesa', 'û-inîdhon'],
    ['alquilado o no disponible', 'haelonnen egor û-vaur'],
    ['todavía no has contactado', 'û-pedich cîn'],
    ['mensajes enviados', 'nethir mînath'],
    ['ver descripción', 'Tiro i pedith'],
    ['agendar visita', 'Teitho i govad'],
    ['comprar este contacto', 'Mano i govad sin'],
    ['añadir al carrito', 'Onno vi gâr'],
    ['limpiar filtros', 'Puio i thêl'],
    ['aplicar filtros', 'Caro i thêl'],
    ['ocultar filtros', 'Delio i thêl'],
    ['mostrar filtros', 'Tanno i thêl'],
    ['filtros de búsqueda', 'thêl en cîr'],
    ['crear cuenta y probar', 'Echio thîr a thano'],
    ['crear cuenta', 'Echio thîr'],
    ['iniciar sesión', 'Minno'],
    ['cerrar sesión', 'Telio'],
    ['mi cuenta', 'nîn thîr'],
    ['panel de verificador', 'thâm en tírann'],
    ['tienda a la carta', 'mbâr-man pân'],
    ['tienda virtual', 'mbâr-man'],
    ['compra a la carta', 'mano'],
    ['ver ofertas', 'Tiro i nath'],
    ['ver como:', 'tiro sui:'],
    ['ver como', 'tiro sui'],
    ['seleccionar idioma', 'Cílo i lam'],
    ['precio medio', 'mîr ened'],
    ['más barato', 'mîr tithen'],
    ['más caro', 'mîr daer'],
    ['referencia del anuncio', 'ess en íl'],
    ['fecha de publicación', 'aur en neth'],
    ['antigüedad del anuncio', 'iaur en íl'],
    ['sigue disponible', 'dartha maur'],
    ['porcentaje de', 'edhellen o'],
    ['este anuncio', 'íl sin'],
    ['anuncio original', 'íl iaur'],
    ['imagen orientativa', 'thil hen'],
    ['ilustración creada', 'thil echannen'],
    ['todos los idiomas', 'pân i lîm'],
    ['idiomas más usados', 'lîm amren'],
    ['español (original)', 'ES iaur'],
    ['reproducir voz', 'Pado lam'],
    ['pausar voz', 'Dartho lam'],
    ['voz desactivada', 'lam lîn û-var'],
    ['voz activada', 'lam lîn var'],
    ['ir al paso', 'Bado na thind'],
    ['resultados', 'irchîr'],
    ['habitaciones', 'samb'],
    ['habitación', 'sam'],
    ['baños', 'lîw'],
    ['baño', 'lîw'],
    ['propietario/a', 'hîr/hîril bar'],
    ['propietario', 'hîr bar'],
    ['propietaria', 'hîril bar'],
    ['ascensor', 'arad'],
    ['verificado', 'tírannen'],
    ['verificadores', 'tírinn'],
    ['verificador', 'tírann'],
    ['disponible', 'maur'],
    ['alquilado', 'haelonnen'],
    ['contactar', 'govado'],
    ['chatear', 'pedith'],
    ['descargar', 'tulo'],
    ['favoritos', 'mellyn'],
    ['favorito', 'mellon'],
    ['siguiente', 'ab'],
    ['anterior', 'io'],
    ['silencio', 'dîn'],
    ['recorrido', 'randir'],
    ['descripción', 'pedith'],
    ['teléfono', 'rûth-lam'],
    ['mensaje', 'neth'],
    ['mensajes', 'nethir'],
    ['visita', 'govad'],
    ['informe', 'parf'],
    ['carrito', 'gâr'],
    ['creditos', 'mîr'],
    ['créditos', 'mîr'],
    ['crédito', 'mîr'],
    ['comprar', 'mano'],
    ['ofertas', 'nath'],
    ['planes', 'nîdh'],
    ['buscar', 'Cîro'],
    ['tienda', 'Mbâr'],
    ['ayuda', 'Rêd'],
    ['entrar', 'Minno'],
    ['salir', 'Gwenno'],
    ['filtros', 'Thêl'],
    ['filtro', 'Thêl'],
    ['aplicar', 'Caro'],
    ['ocultar', 'Delio'],
    ['mostrar', 'Tanno'],
    ['limpiar', 'Puio'],
    ['precio', 'mîr'],
    ['barrio', 'gondor-gwaith'],
    ['zona', 'ardh'],
    ['ciudad', 'ost'],
    ['mapa', 'parf-dor'],
    ['ordenar', 'têlo'],
    ['recientes', 'cîl'],
    ['nuevo', 'cîl'],
    ['nueva', 'cîl'],
    ['todos', 'pân'],
    ['todas', 'pân'],
    ['todo', 'pân'],
    ['cerrar', 'Sollo'],
    ['guardar', 'Hebo'],
    ['editar', 'Presto'],
    ['aceptar', 'Lavo'],
    ['cancelar', 'Avaro'],
    ['reintentar', 'Ad-thano'],
    ['mínimo', 'pîn'],
    ['máximo', 'beleg'],
    ['desde', 'o'],
    ['hasta', 'na'],
    ['paso', 'thind'],
    ['ahora', 'sí'],
    ['aquí', 'sí'],
    ['cuenta', 'thîr'],
    ['gratis', 'pen mîr'],
    ['contacto', 'govad'],
    ['contactos', 'govadir'],
    ['cliente', 'edhel'],
    ['anuncios', 'ílir'],
    ['anuncio', 'íl'],
    ['fotos', 'thil'],
    ['foto', 'thil'],
    ['piso', 'bar'],
    ['pisos', 'barad'],
    ['alquiler', 'haelon'],
    ['publicado', 'nethannen'],
    ['antigüedad', 'iaur'],
    ['metros', 'andrath'],
    ['calidad', 'maer'],
    ['hola', 'Mae govannen'],
    ['gracias', 'Hannon le'],
    ['sí', 'Mâ'],
    ['no', 'Lâ'],
    ['más', 'am'],
    ['menos', 'pen'],
    ['ver', 'Tiro'],
    ['con', 'na'],
    ['sin', 'pen'],
    ['para', 'an'],
    ['por', 'o'],
    ['del', 'en'],
    ['de', 'en'],
    ['en', 'vi'],
    ['el', 'i'],
    ['la', 'i'],
    ['los', 'in'],
    ['las', 'in'],
    ['un', 'mîn'],
    ['una', 'mîn'],
    ['y', 'a'],
    ['o', 'egor'],
  ],
  words: {
    este: 'sin', esta: 'sin', estos: 'sin', estas: 'sin', ese: 'en', esa: 'en',
    que: 'i', como: 'sui', pero: 'dan', muy: 'an-', solo: 'er', también: 'hîn',
    cuando: 'îr', donde: 'mas', puede: 'pol', puedes: 'polich', podrás: 'polathach',
    tienes: 'garich', tiene: 'gâr', tienen: 'garir', está: 'nâ', están: 'nar',
    son: 'nar', es: 'nâ', será: 'naetha', hay: 'nâ', hace: 'câr', hacer: 'caro',
    tu: 'lîn', tus: 'lîn', su: 'tîn', sus: 'tîn', mi: 'nîn', mis: 'nîn',
    hoy: 'sîr', ayer: 'iaur-aur', días: 'eryn', día: 'aur', mes: 'astar',
    meses: 'estair', año: 'îd', años: 'îdh', idioma: 'lam', idiomas: 'lîm',
    lista: 'teith', búsqueda: 'cîr', ayudar: 'rêdo', enviar: 'mento',
    enviado: 'mentannen', elegir: 'cílo', pulsa: 'daro', pulsar: 'daro',
    botón: 'gond', botones: 'gynd', pantalla: 'cenn', imagen: 'thil',
    imágenes: 'thil', original: 'iaur', nombre: 'ess', correo: 'parf-lam',
    contraseña: 'tang-ess', panel: 'thâm', opciones: 'cîl', opción: 'cîl',
    activa: 'cuin', activo: 'cuin', activado: 'cuinnen', desactivada: 'û-cuin',
    estado: 'ind', disponibles: 'maur', reales: 'annui', directamente: 'têw',
    mejor: 'maer', mejores: 'maer', siempre: 'ui', nunca: 'û-ui', bueno: 'maer',
    bien: 'mae', mal: 'faeg', listo: 'man', particulares: 'edhil',
    particular: 'edhel', verás: 'cenathach', guías: 'parf-nath', guía: 'parf-nath',
    premium: 'Vanya', ordenar: 'têlo', total: 'pân', dudas: 'athrad',
    precios: 'mîr', baratos: 'tithen', media: 'ened', encima: 'or',
    coloreados: 'thil-cîl', ayudarte: 'rêdo cîn', encuentra: 'hir', alquileres: 'haeloin',
  },
};

const VULCAN_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido de ayuda para anuncio', 'Tor heh-torik wak-lar nosh'],
    ['ver recorrido de ayuda para', 'Tor heh-torik wak-lar'],
    ['ver recorrido completo', 'Tor heh-torik kal'],
    ['ver fotos reales del anuncio original', 'Tor skann-tra nosh teret'],
    ['ver fotos reales', 'Tor skann-tra'],
    ['no tiene ascensor', 'ri-vesh kal-tukh'],
    ['sin ascensor', 'ri kal-tukh'],
    ['con ascensor', 'ma kal-tukh'],
    ['ya he contactado', 'nam-tor fosh-veh'],
    ['no me interesa', 'ri-nash-veh'],
    ['alquilado o no disponible', 'shek-tukh eh ri-fosh'],
    ['todavía no has contactado', 'ri-tor fosh-nosh'],
    ['mensajes enviados', 'fosh-lar t’kan'],
    ['ver descripción', 'Tor t’kan-lar'],
    ['agendar visita', 'Shahtau kahr'],
    ['comprar este contacto', 'Vesh fosh-sa-t’ek'],
    ['añadir al carrito', 'T’kel na-pak'],
    ['limpiar filtros', 'Pash kal-shon'],
    ['aplicar filtros', 'Tor kal-shon'],
    ['ocultar filtros', 'Sehl kal-shon'],
    ['mostrar filtros', 'Tor kal-shon'],
    ['filtros de búsqueda', 'shon-lar weh'],
    ['crear cuenta y probar', 'Kov t’kan-ek eh shat'],
    ['crear cuenta', 'Kov t’kan-ek'],
    ['iniciar sesión', 'Min-tor'],
    ['cerrar sesión', 'Kal-tor'],
    ['mi cuenta', 'nosh-t’kan'],
    ['panel de verificador', 'sakh-torik t’plauk'],
    ['tienda a la carta', 'vesh-pak kal'],
    ['tienda virtual', 'vesh-pak'],
    ['compra a la carta', 'vesh'],
    ['ver ofertas', 'Tor vesh-lar'],
    ['ver como:', 'tor sui:'],
    ['ver como', 'tor sui'],
    ['seleccionar idioma', 'Kov-torik nash-veh'],
    ['precio medio', 'kahr-ek enet'],
    ['más barato', 'kahr-ek t’pa'],
    ['más caro', 'kahr-ek t’su'],
    ['referencia del anuncio', 'ek-nosh'],
    ['fecha de publicación', 'shal-tor nosh'],
    ['antigüedad del anuncio', 'teret nosh'],
    ['sigue disponible', 'fosh-tor'],
    ['porcentaje de', 'kal-ek du'],
    ['este anuncio', 'nosh sa'],
    ['anuncio original', 'nosh teret'],
    ['imagen orientativa', 'skann t’shat'],
    ['ilustración creada', 'skann kov-tor'],
    ['todos los idiomas', 'kal nash-veh-lar'],
    ['idiomas más usados', 'nash-veh-lar t’su'],
    ['español (original)', 'ES teret'],
    ['reproducir voz', 'Fosh-khaf'],
    ['pausar voz', 'Dar-khaf'],
    ['voz desactivada', 'khaf ri-tor'],
    ['voz activada', 'khaf tor'],
    ['ir al paso', 'Shau na-t’lar'],
    ['resultados', 'weh-torik'],
    ['habitaciones', 'kahr-lar'],
    ['habitación', 'kahr'],
    ['baños', 'shav-lar'],
    ['baño', 'shav'],
    ['propietario/a', 'sarek-ek'],
    ['propietario', 'sarek'],
    ['propietaria', 'sarek-sa'],
    ['ascensor', 'kal-tukh'],
    ['verificado', 't’plauk-tor'],
    ['verificadores', 't’plauk-lar'],
    ['verificador', 't’plauk'],
    ['disponible', 'fosh'],
    ['alquilado', 'shek-tukh'],
    ['contactar', 'fosh-tor'],
    ['chatear', 'khaf-tor'],
    ['descargar', 't’vok'],
    ['favoritos', 'ashau-lar'],
    ['favorito', 'ashau'],
    ['siguiente', 'ab-tor'],
    ['anterior', 'ter-tor'],
    ['silencio', 'd’ash'],
    ['recorrido', 'heh-torik'],
    ['descripción', 't’kan-lar'],
    ['teléfono', 'khaf-ek'],
    ['mensaje', 'fosh-ek'],
    ['mensajes', 'fosh-lar'],
    ['visita', 'kahr-tor'],
    ['informe', 'sakh-ek'],
    ['carrito', 'na-pak'],
    ['creditos', 'kal-ek-lar'],
    ['créditos', 'kal-ek-lar'],
    ['crédito', 'kal-ek'],
    ['comprar', 'vesh'],
    ['ofertas', 'vesh-lar'],
    ['planes', 't’shon-lar'],
    ['buscar', 'Weh'],
    ['tienda', 'Vesh-pak'],
    ['ayuda', 'Wak'],
    ['entrar', 'Min-tor'],
    ['salir', 'Kal-tor'],
    ['filtros', 'Shon-lar'],
    ['filtro', 'Shon'],
    ['aplicar', 'Tor'],
    ['ocultar', 'Sehl'],
    ['mostrar', 'Torik'],
    ['limpiar', 'Pash'],
    ['precio', 'kahr-ek'],
    ['barrio', 'shi-kahr'],
    ['zona', 't’kal'],
    ['ciudad', 'shi-tor'],
    ['mapa', 'sakh-dor'],
    ['ordenar', 't’shal'],
    ['recientes', 't’kahr'],
    ['nuevo', 't’kahr'],
    ['nueva', 't’kahr'],
    ['todos', 'kal'],
    ['todas', 'kal'],
    ['todo', 'kal'],
    ['cerrar', 'Sol'],
    ['guardar', 'Heh'],
    ['editar', 'Pre'],
    ['aceptar', 'Dif-tor'],
    ['cancelar', 'Ri-tor'],
    ['reintentar', 'Ad-shat'],
    ['mínimo', 't’pa'],
    ['máximo', 't’su'],
    ['desde', 'du'],
    ['hasta', 'na'],
    ['paso', 't’lar'],
    ['ahora', 'shek'],
    ['aquí', 'sakh'],
    ['cuenta', 't’kan'],
    ['gratis', 'ri-kahr'],
    ['contacto', 'fosh-ek'],
    ['contactos', 'fosh-ek-lar'],
    ['cliente', 'vesh-veh'],
    ['anuncios', 'nosh-lar'],
    ['anuncio', 'nosh'],
    ['fotos', 'skann-lar'],
    ['foto', 'skann'],
    ['piso', 'vok-kahr'],
    ['pisos', 'vok-kahr-lar'],
    ['alquiler', 'shek'],
    ['publicado', 'shal-tor'],
    ['antigüedad', 'teret'],
    ['metros', 't’vok-m'],
    ['calidad', 't’plauk'],
    ['hola', 'Dif-tor heh smusma'],
    ['gracias', 'K’dath'],
    ['sí', 'Ha'],
    ['no', 'Ri'],
    ['más', 't’su'],
    ['menos', 't’pa'],
    ['ver', 'Tor'],
    ['con', 'ma'],
    ['sin', 'ri'],
    ['para', 'lar'],
    ['por', 'du'],
    ['del', 'du'],
    ['de', 'du'],
    ['en', 'na'],
    ['el', 't’'],
    ['la', 't’'],
    ['los', 't’lar'],
    ['las', 't’lar'],
    ['un', 'sa'],
    ['una', 'sa'],
    ['y', 'eh'],
    ['o', 'eh-ri'],
  ],
  words: {
    este: 'sa', esta: 'sa', estos: 'sa-lar', estas: 'sa-lar', ese: 'ek', esa: 'ek',
    que: 'ku', como: 'sui', pero: 'dan', muy: 't’su', solo: 'esh', también: 'eh-sa',
    cuando: 'shal', donde: 'sakh', puede: 'pol', puedes: 'pol-tor', podrás: 'pol-t’ek',
    tienes: 'vesh-tor', tiene: 'vesh-ek', tienen: 'vesh-lar', está: 'tor', están: 'tor-lar',
    son: 'tor-lar', es: 'tor', será: 'shek-tor', hay: 'tor', hace: 'kar', hacer: 'kar-tor',
    tu: 'ek', tus: 'ek-lar', su: 'sa', sus: 'sa-lar', mi: 'nosh', mis: 'nosh-lar',
    hoy: 'shek-aur', ayer: 'ter-aur', días: 'aur-lar', día: 'aur', mes: 'mon',
    meses: 'mon-lar', año: 'kal-aur', años: 'kal-aur-lar', idioma: 'nash-veh',
    idiomas: 'nash-veh-lar', lista: 'sakh-lar', búsqueda: 'weh-tor', ayudar: 'wak-tor',
    enviar: 'kan-tor', enviado: 't’kan', elegir: 'kov-tor', pulsa: 't’ek', pulsar: 't’ek',
    botón: 'kahr-t’ek', botones: 'kahr-t’ek-lar', pantalla: 'sakh-skann', imagen: 'skann',
    imágenes: 'skann-lar', original: 'teret', nombre: 'es-ek', correo: 'khaf-parf',
    contraseña: 'sehl-ek', panel: 'sakh-torik', opciones: 'kov-lar', opción: 'kov',
    activa: 'tor', activo: 'tor', activado: 'torik', desactivada: 'ri-tor',
    estado: 'shal-ek', disponibles: 'fosh-lar', reales: 'tra', directamente: 't’plauk',
    mejor: 't’su-plauk', mejores: 't’su-plauk', siempre: 'kal-shal', nunca: 'ri-shal',
    bueno: 'plauk', bien: 'plauk', mal: 'ri-plauk', listo: 'shek',
    particulares: 'sar-ek-lar', particular: 'sar-ek', verás: 'tor-t’ek',
    guías: 'sakh-parf-lar', guía: 'sakh-parf', premium: 'Kolinahr', ordenar: 't’shal',
    total: 'kal', dudas: 'ri-t’plauk', precios: 'kahr-ek-lar', baratos: 't’pa-kahr',
    media: 'enet', encima: 'or-tor', coloreados: 'skann-t’ek', ayudarte: 'wak ek',
    encuentra: 'weh', alquileres: 'shek-lar',
  },
};

const NAVI_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', "Tse'a muntxa holpxay"],
    ['ver recorrido de ayuda para anuncio', "Tse'a srung-tseng fyape"],
    ['ver fotos reales del anuncio original', "Tse'a aysìlpxìng nìngay"],
    ['ver fotos reales', "Tse'a aysìlpxìng"],
    ['sin ascensor', "ke'u sätswa"],
    ['con ascensor', 'hu sätswa'],
    ['ya he contactado', 'oel tìng-fpxìl'],
    ['no me interesa', "ke'u oe-srane"],
    ['todavía no has contactado', "ke'u ngal tìng-fpxìl"],
    ['mensajes enviados', "ayfpxìl a-fpom"],
    ['ver descripción', "Tse'a aypamrel"],
    ['agendar visita', 'Mìftxele kä'],
    ['limpiar filtros', 'Pey aysäkxel'],
    ['aplicar filtros', 'Nìn aysäkxel'],
    ['ocultar filtros', 'Kìm aysäkxel'],
    ['mostrar filtros', "Tse'a aysäkxel"],
    ['filtros de búsqueda', 'aysäkxel fwew-ä'],
    ['crear cuenta', 'Ngop tìngay'],
    ['iniciar sesión', 'Kä-txìn'],
    ['cerrar sesión', 'Hüm-txìn'],
    ['mi cuenta', 'ohe-tìngay'],
    ['ver ofertas', "Tse'a ayfpxìl"],
    ['seleccionar idioma', 'Ftxey fpxìl'],
    ['precio medio', 'tsimpxì net'],
    ['más barato', 'tsimpxì syaw'],
    ['más caro', 'tsimpxì nìpxi'],
    ['fecha de publicación', 'trr a-fpom'],
    ['anuncio original', 'tìngay nìngay'],
    ['todos los idiomas', 'fra-fpxìl'],
    ['español (original)', 'ES nìngay'],
    ['habitaciones', 'aykelku-tseng'],
    ['habitación', 'kelku-tseng'],
    ['baños', 'aypay-tseng'],
    ['baño', 'pay-tseng'],
    ['propietario/a', 'olo’eyktan'],
    ['propietario', 'olo’eyktan'],
    ['propietaria', 'tsahìk'],
    ['ascensor', 'sätswa'],
    ['verificado', 'nìngay-lu'],
    ['disponible', 'ngop-lu'],
    ['alquilado', 'kä-tìng'],
    ['contactar', 'plltxe'],
    ['chatear', 'fpom-plltxe'],
    ['favoritos', 'ayyìheyu'],
    ['favorito', 'yìheyu'],
    ['siguiente', 'trr-lìu'],
    ['anterior', 'trr-mì'],
    ['recorrido', 'muntxa'],
    ['descripción', 'pamrel'],
    ['teléfono', 'lì’fya-tseng'],
    ['mensaje', 'fpxìl'],
    ['mensajes', 'ayfpxìl'],
    ['visita', 'mìftxele'],
    ['carrito', 'vrrtep-tseng'],
    ['comprar', 'mawey-tìng'],
    ['ofertas', 'ayti’ng'],
    ['buscar', 'Fwew'],
    ['tienda', 'Tìkangkem'],
    ['ayuda', 'Srung'],
    ['entrar', 'Kä-txìn'],
    ['salir', 'Hüm'],
    ['filtros', 'Säkxel'],
    ['filtro', 'Säkxel'],
    ['aplicar', 'Nìn'],
    ['ocultar', 'Kìm'],
    ['mostrar', "Tse'a"],
    ['limpiar', 'Pey'],
    ['precio', 'tsimpxì'],
    ['barrio', 'kelku-na’vi'],
    ['zona', 'tseng'],
    ['ciudad', 'hometree'],
    ['ordenar', 'tìm'],
    ['recientes', 'mip'],
    ['todos', 'fra'],
    ['todas', 'fra'],
    ['todo', 'fra'],
    ['cerrar', 'Hìm'],
    ['guardar', 'Zong'],
    ['desde', 'ta'],
    ['hasta', 'ne'],
    ['aquí', 'tseng-mì'],
    ['cuenta', 'tìngay'],
    ['contacto', 'tì-plltxe'],
    ['anuncios', 'aytìngay'],
    ['anuncio', 'tìngay'],
    ['fotos', 'aysìlpxìng'],
    ['piso', 'kelku'],
    ['pisos', 'aykelku'],
    ['alquiler', 'kelku-tìng'],
    ['publicado', 'fpom-lu'],
    ['antigüedad', 'mawfwa'],
    ['hola', 'Kaltxì'],
    ['gracias', 'Irayo'],
    ['sí', 'Srane'],
    ['no', "Ke'u"],
    ['más', 'nì’it-am'],
    ['menos', 'syaw'],
    ['ver', "Tse'a"],
    ['con', 'hu'],
    ['sin', 'fa'],
    ['para', 'fpi'],
    ['por', 'lì’'],
    ['del', 'yä'],
    ['de', 'ä'],
    ['en', 'mì'],
    ['el', 'a'],
    ['la', 'a'],
    ['los', 'ay'],
    ['las', 'ay'],
    ['un', '’aw'],
    ['una', '’aw'],
    ['y', 'sì'],
    ['o', 'fu'],
  ],
  words: {
    particulares: "Na'vi-tìng", particular: "Na'vi", verás: "tse'a-ay",
    guías: 'aytsahìk-pamrel', guía: 'tsahìk-pamrel', premium: 'Tìyora',
    total: 'fra', dudas: 'ayfpxìl-ke', precios: 'aytsimpxì', baratos: 'syaw',
    media: 'net', encima: 'nu', coloreados: 'sìlpxìng', días: 'aytrr',
    día: 'trr', mes: 'tsawke', hoy: 'setrr', hace: 'tìm', solo: 'nì’aw',
    es: 'lu', está: 'lu', son: 'lu', tiene: 'fì-lu', puedes: 'tsun',
    tu: 'ngey', tus: 'ngey', mi: 'ohe', mis: 'ohe', mejor: 'sìltsan',
    enviar: 'fpom', enviado: 'fpom-lu', disponible: 'ngop-lu',
  },
};

const BELTER_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Luk da hol tur, kopeng'],
    ['ver recorrido de ayuda para anuncio', 'Luk da help tur fo diswan'],
    ['ver fotos reales del anuncio original', 'Luk da rial pik fo original'],
    ['ver fotos reales', 'Luk da rial pik'],
    ['sin ascensor', 'no lifta'],
    ['con ascensor', 'wit lifta'],
    ['ya he contactado', 'Mi alredi tök'],
    ['no me interesa', 'No fo mi, beratna'],
    ['todavía no has contactado', 'Yu no tök yet'],
    ['mensajes enviados', 'Mesej sent'],
    ['ver descripción', 'Luk da info'],
    ['agendar visita', 'Buk da vizit'],
    ['limpiar filtros', 'Klin da filta'],
    ['aplicar filtros', 'Yuz da filta'],
    ['ocultar filtros', 'Haid da filta'],
    ['mostrar filtros', 'Sho da filta'],
    ['filtros de búsqueda', 'sésata filta'],
    ['crear cuenta', 'Mek yu akaunt'],
    ['iniciar sesión', 'Go in'],
    ['cerrar sesión', 'Go aut'],
    ['mi cuenta', 'mi akaunt'],
    ['ver ofertas', 'Luk da dilz'],
    ['seleccionar idioma', 'Pík da lang'],
    ['precio medio', 'midel prais'],
    ['más barato', 'chípa'],
    ['más caro', 'expensiva'],
    ['fecha de publicación', 'dei it drop'],
    ['anuncio original', 'original post'],
    ['todos los idiomas', 'ol lang'],
    ['español (original)', 'ES original'],
    ['habitaciones', 'rúmz'],
    ['habitación', 'rúm'],
    ['baños', 'wosh-rúmz'],
    ['baño', 'wosh-rúm'],
    ['propietario/a', 'bossmang'],
    ['propietario', 'bossmang'],
    ['propietaria', 'bossmang'],
    ['ascensor', 'lifta'],
    ['verificado', 'checkt gut'],
    ['disponible', 'redi fo yu'],
    ['alquilado', 'teiken'],
    ['contactar', 'tök'],
    ['chatear', 'chat'],
    ['favoritos', 'fevritz'],
    ['favorito', 'fevrit'],
    ['siguiente', 'nekst'],
    ['anterior', 'bak'],
    ['recorrido', 'tur'],
    ['descripción', 'info'],
    ['teléfono', 'hand-term'],
    ['mensaje', 'mesej'],
    ['mensajes', 'mesejz'],
    ['visita', 'vizit'],
    ['carrito', 'kargo'],
    ['comprar', 'bai'],
    ['ofertas', 'dilz'],
    ['buscar', 'Sésata'],
    ['tienda', 'Shop'],
    ['ayuda', 'Help'],
    ['entrar', 'Go in'],
    ['salir', 'Go aut'],
    ['filtros', 'Filtaz'],
    ['filtro', 'Filta'],
    ['aplicar', 'Yuz'],
    ['ocultar', 'Haid'],
    ['mostrar', 'Sho'],
    ['limpiar', 'Klin'],
    ['precio', 'prais'],
    ['barrio', 'sektor'],
    ['zona', 'belt'],
    ['ciudad', 'steshon'],
    ['ordenar', 'sort'],
    ['recientes', 'nyu'],
    ['todos', 'ol'],
    ['todas', 'ol'],
    ['todo', 'ol'],
    ['cerrar', 'Kloz'],
    ['guardar', 'Sev'],
    ['desde', 'from'],
    ['hasta', 'til'],
    ['aquí', 'hir'],
    ['cuenta', 'akaunt'],
    ['contacto', 'tök-wan'],
    ['anuncios', 'postz'],
    ['anuncio', 'post'],
    ['fotos', 'pikz'],
    ['piso', 'háb'],
    ['pisos', 'hábz'],
    ['alquiler', 'rent'],
    ['publicado', 'dropt'],
    ['antigüedad', 'old'],
    ['hola', 'Oye, beltalowda'],
    ['gracias', 'Taki taki'],
    ['sí', 'Ya'],
    ['no', 'Na'],
    ['más', 'mo'],
    ['menos', 'les'],
    ['ver', 'Luk'],
    ['con', 'wit'],
    ['sin', 'witout'],
    ['para', 'fo'],
    ['por', 'bi'],
    ['del', 'of'],
    ['de', 'of'],
    ['en', 'in'],
    ['el', 'da'],
    ['la', 'da'],
    ['los', 'da'],
    ['las', 'da'],
    ['un', 'wan'],
    ['una', 'wan'],
    ['y', 'an'],
    ['o', 'or'],
  ],
  words: {
    particulares: 'belter-folks', particular: 'belter', verás: 'go si',
    guías: 'gaidz', guía: 'gaid', premium: 'Bossmang', total: 'ol',
    dudas: 'kweschonz', precios: 'praisz', baratos: 'chípa', media: 'midel',
    encima: 'op', coloreados: 'kolor', días: 'deiz', día: 'dei', mes: 'munt',
    hoy: 'tudei', hace: 'mek', solo: 'onli', es: 'iz', está: 'iz', son: 'iz',
    tiene: 'gat', puedes: 'ken', tu: 'yu', tus: 'yu', mi: 'mi', mis: 'mi',
    mejor: 'beter', enviar: 'send', enviado: 'sent', amigo: 'kopeng',
    hermano: 'beratna', hermana: 'sésata',
  },
};

const MANDOA_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', "Hibirar be'yaim gaan"],
    ['ver recorrido de ayuda para anuncio', "Hibirar be'alor ad"],
    ['ver fotos reales del anuncio original', 'Hibirar akaanir ori’beskar'],
    ['ver fotos reales', 'Hibirar akaanir'],
    ['sin ascensor', "nu'beskar-lift"],
    ['con ascensor', 'be’beskar-lift'],
    ['ya he contactado', "Ni jorhaa'ir-yc"],
    ['no me interesa', "Nu'kandosii"],
    ['todavía no has contactado', "Nu'jorhaa'ir gar"],
    ['mensajes enviados', 'Mando-koor sent'],
    ['ver descripción', 'Hibirar beskar-tal'],
    ['agendar visita', 'Aay’han yaim'],
    ['limpiar filtros', 'Kyr’tsad balac'],
    ['aplicar filtros', 'Dura balac'],
    ['ocultar filtros', 'Dar’yaim balac'],
    ['mostrar filtros', 'Hibirar balac'],
    ['filtros de búsqueda', 'jahaatir balac'],
    ['crear cuenta', 'Oya aliit-skir'],
    ['iniciar sesión', "Cuy'gar"],
    ['cerrar sesión', 'Slanar'],
    ['mi cuenta', 'ner aliit'],
    ['ver ofertas', 'Hibirar kandosii'],
    ['seleccionar idioma', "Tion Mando'a"],
    ['precio medio', 'kandosii en'],
    ['más barato', 'chí-kandosii'],
    ['más caro', 'ori-kandosii'],
    ['fecha de publicación', 'tuur be’koor'],
    ['anuncio original', 'koor ori’yc'],
    ['todos los idiomas', 'gaan jorhaa’ir'],
    ['español (original)', 'ES ori’yc'],
    ['habitaciones', 'oya-yaim’e'],
    ['habitación', 'oya-yaim'],
    ['baños', 'ba’yaim’e'],
    ['baño', 'ba’yaim'],
    ['propietario/a', 'alor'],
    ['propietario', 'alor'],
    ['propietaria', 'alor'],
    ['ascensor', 'beskar-lift'],
    ['verificado', 'beskar-te'],
    ['disponible', 'oya-red'],
    ['alquilado', 'dar’yaim'],
    ['contactar', "jorhaa'ir"],
    ['chatear', 'koor-tal'],
    ['favoritos', 'cyare’e'],
    ['favorito', 'cyare'],
    ['siguiente', 'ori’next'],
    ['anterior', 'ba’sol'],
    ['recorrido', 'be’yaim'],
    ['descripción', 'beskar-tal'],
    ['teléfono', 'comlink'],
    ['mensaje', 'koor'],
    ['mensajes', 'koor’e'],
    ['visita', 'aay’han'],
    ['carrito', 'buy’ce-pak'],
    ['comprar', 'par’jila'],
    ['ofertas', 'kandosii’e'],
    ['buscar', 'Jahaatir'],
    ['tienda', 'Beskar-yaim'],
    ['ayuda', 'Riduur'],
    ['entrar', "Cuy'gar"],
    ['salir', 'Slanar'],
    ['filtros', 'Balac’e'],
    ['filtro', 'Balac'],
    ['aplicar', 'Dura'],
    ['ocultar', 'Dar’yaim'],
    ['mostrar', 'Hibirar'],
    ['limpiar', 'Kyr’tsad'],
    ['precio', 'kandosii'],
    ['barrio', 'vode-tseng'],
    ['zona', 'yaim-bal'],
    ['ciudad', 'keldabe'],
    ['ordenar', 't’ad-tal'],
    ['recientes', 'evay’yc'],
    ['todos', 'gaan'],
    ['todas', 'gaan'],
    ['todo', 'gaan'],
    ['cerrar', 'Kyr’am'],
    ['guardar', 'Beskar-heb'],
    ['desde', 'ba’'],
    ['hasta', 'na’'],
    ['aquí', 'ibac-yaim'],
    ['cuenta', 'aliit'],
    ['contacto', 'vod-koor'],
    ['anuncios', 'koor’e'],
    ['anuncio', 'koor'],
    ['fotos', 'akaanir’e'],
    ['piso', 'yaim'],
    ['pisos', 'yaim’e'],
    ['alquiler', 'yaim-kandos'],
    ['publicado', 'koor-yc'],
    ['antigüedad', 'tuur-ori'],
    ['hola', "Su cuy'gar"],
    ['gracias', "Vor'e"],
    ['sí', 'Elek'],
    ['no', "Nayc"],
    ['más', 'ori'],
    ['menos', 'chí'],
    ['ver', 'Hibirar'],
    ['con', 'be’'],
    ['sin', "nu'"],
    ['para', 'par'],
    ['por', 'mando'],
    ['del', 'be'],
    ['de', 'be'],
    ['en', 'ti'],
    ['el', 'te'],
    ['la', 'te'],
    ['los', 'te'],
    ['las', 'te'],
    ['un', 'sol'],
    ['una', 'sol'],
    ['y', 'bal'],
    ['o', 'eh'],
  ],
  words: {
    particulares: 'vod’e', particular: 'vod', verás: 'hibirar-ven',
    guías: 'alor-tal’e', guía: 'alor-tal', premium: 'Beskar', total: 'gaan',
    dudas: 'aruetii-tal', precios: 'kandosii’e', baratos: 'chí-kandos',
    media: 'en', encima: 'or', coloreados: 'beskar-kal', días: 'tuur’e',
    día: 'tuur', mes: 're’tur', hoy: 'ibac-tuur', hace: 't’ad', solo: 'sol',
    es: 'cuyi', está: 'cuyi', son: 'cuyi', tiene: 'ga’yc', puedes: 'liser',
    tu: 'gar', tus: 'gar', mi: 'ner', mis: 'ner', mejor: 'ori’kandosii',
    enviar: 'koor-ti', enviado: 'koor-yc',
  },
};

const VALYRIAN_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Udrir syt bantis'],
    ['ver recorrido de ayuda para anuncio', 'Udrir syt rūsīr'],
    ['ver fotos reales del anuncio original', 'Udrir jēda prūmia māzis'],
    ['ver fotos reales', 'Udrir jēda prūmia'],
    ['sin ascensor', 'daor drēje'],
    ['con ascensor', 'tolī drēje'],
    ['ya he contactado', 'Ñuha udligon issa'],
    ['no me interesa', 'Daor ñuha jorrāelagon'],
    ['todavía no has contactado', 'Daor ao udligon'],
    ['mensajes enviados', 'Mēre jēda'],
    ['ver descripción', 'Udrir tolī-valyre'],
    ['agendar visita', 'Māzīlar lentor'],
    ['limpiar filtros', 'Zūgo drēje'],
    ['aplicar filtros', 'Sīrū drēje'],
    ['ocultar filtros', 'Vīlībāz drēje'],
    ['mostrar filtros', 'Udrir drēje'],
    ['filtros de búsqueda', 'drēje sīrū'],
    ['crear cuenta', 'Pārī ñuha-id'],
    ['iniciar sesión', 'Māzīl'],
    ['cerrar sesión', 'Drēj'],
    ['mi cuenta', 'ñuha-id'],
    ['ver ofertas', 'Udrir jēda-kēlio'],
    ['seleccionar idioma', 'Kīvio Valyrio'],
    ['precio medio', 'jēda rholī'],
    ['más barato', 'jēda byka'],
    ['más caro', 'jēda rōva'],
    ['fecha de publicación', 'tīkun jēda'],
    ['anuncio original', 'mēre māzis'],
    ['todos los idiomas', 'bantis valyrio'],
    ['español (original)', 'ES māzis'],
    ['habitaciones', 'hūrenki'],
    ['habitación', 'hūrenkon'],
    ['baños', 'bātī'],
    ['baño', 'bātis'],
    ['propietario/a', 'dārys'],
    ['propietario', 'dārys'],
    ['propietaria', 'dāria'],
    ['ascensor', 'drēje-māz'],
    ['verificado', 'valyrio-tīk'],
    ['disponible', 'māzis'],
    ['alquilado', 'dārilaros'],
    ['contactar', 'udligon'],
    ['chatear', 'udli-mēre'],
    ['favoritos', 'jorrāelī'],
    ['favorito', 'jorrāel'],
    ['siguiente', 'tolī'],
    ['anterior', 'va'],
    ['recorrido', 'bantis'],
    ['descripción', 'valyre-mēre'],
    ['teléfono', 'lēkia-māz'],
    ['mensaje', 'mēre'],
    ['mensajes', 'mēri'],
    ['visita', 'māzīlar'],
    ['carrito', 'kēlio-syr'],
    ['comprar', 'gōntī'],
    ['ofertas', 'kēlio'],
    ['buscar', 'Sīrū'],
    ['tienda', 'Kēlio'],
    ['ayuda', 'Rūsīr'],
    ['entrar', 'Māzīl'],
    ['salir', 'Drēj'],
    ['filtros', 'Drēji'],
    ['filtro', 'Drēje'],
    ['aplicar', 'Sīrū'],
    ['ocultar', 'Vīlībāz'],
    ['mostrar', 'Udrir'],
    ['limpiar', 'Zūgo'],
    ['precio', 'jēda'],
    ['barrio', 'lent-vȳs'],
    ['zona', 'tegor'],
    ['ciudad', 'valyria'],
    ['ordenar', 'rūs'],
    ['recientes', 'syz'],
    ['todos', 'bantis'],
    ['todas', 'bantis'],
    ['todo', 'bantis'],
    ['cerrar', 'Sīrg'],
    ['guardar', 'Zōbr'],
    ['desde', 'zy'],
    ['hasta', 'va'],
    ['aquí', 'kē'],
    ['cuenta', 'ñuha-id'],
    ['contacto', 'udlig'],
    ['anuncios', 'mērī'],
    ['anuncio', 'mēre'],
    ['fotos', 'prūmia'],
    ['piso', 'lentor'],
    ['pisos', 'lenti'],
    ['alquiler', 'dāris-lent'],
    ['publicado', 'māz-tīk'],
    ['antigüedad', 'pēk'],
    ['hola', 'Rytsas'],
    ['gracias', 'Kirimvose'],
    ['sí', 'Kessa'],
    ['no', 'Daor'],
    ['más', 'rōva'],
    ['menos', 'byka'],
    ['ver', 'Udrir'],
    ['con', 'tolī'],
    ['sin', 'daor'],
    ['para', 'syt'],
    ['por', 'zāl'],
    ['del', 'sȳ'],
    ['de', 'sȳ'],
    ['en', 'vā'],
    ['el', 'zȳ'],
    ['la', 'zȳ'],
    ['los', 'zȳ'],
    ['las', 'zȳ'],
    ['un', 'mēre'],
    ['una', 'mēre'],
    ['y', 'se'],
    ['o', 'se-daor'],
  ],
  words: {
    particulares: 'dārī-valyrī', particular: 'dārys', verás: 'udrir',
    guías: 'septa-mērī', guía: 'septa-mēre', premium: 'Dracarys', total: 'bantis',
    dudas: 'daor-tīk', precios: 'jēdi', baratos: 'byka', media: 'rholī',
    encima: 'or', coloreados: 'prūm', días: 'tīki', día: 'tīk', mes: 'hūz',
    hoy: 'syz-tīk', hace: 'tīk', solo: 'mēr', es: 'issa', está: 'issa',
    son: 'issi', tiene: 'gōnt', puedes: 'kostagon', tu: 'ao', tus: 'ao',
    mi: 'ñuha', mis: 'ñuha', mejor: 'syz-rōva', enviar: 'māz', enviado: 'māz-tīk',
  },
};

const DOTHRAKI_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Thirat hash yer'],
    ['ver recorrido de ayuda para anuncio', 'Thirat hash kash'],
    ['ver fotos reales del anuncio original', 'Thirat shieraki zhorre'],
    ['ver fotos reales', 'Thirat shieraki'],
    ['sin ascensor', 'vos arakh-lift'],
    ['con ascensor', 'ma arakh-lift'],
    ['ya he contactado', 'Anha astolat'],
    ['no me interesa', 'Vos anha dothrae'],
    ['todavía no has contactado', 'Vos yer astolat'],
    ['mensajes enviados', 'Zhorre-mra doth'],
    ['ver descripción', 'Thirat dothrae-tal'],
    ['agendar visita', 'Dothrae kash-mra'],
    ['limpiar filtros', 'Zhorre-ok shafkiat'],
    ['aplicar filtros', 'Dothrae shafkiat'],
    ['ocultar filtros', 'Vos-thirat shafkiat'],
    ['mostrar filtros', 'Thirat shafkiat'],
    ['filtros de búsqueda', 'shafkiat-mra'],
    ['crear cuenta', 'Oshk khal-id'],
    ['iniciar sesión', 'Dothrae'],
    ['cerrar sesión', 'Hrazef'],
    ['mi cuenta', 'anha khal-id'],
    ['ver ofertas', 'Thirat hraz-khal'],
    ['seleccionar idioma', 'Thirat Dothraki'],
    ['precio medio', 'doth-ki en'],
    ['más barato', 'doth-ki chek'],
    ['más caro', 'doth-ki khal'],
    ['fecha de publicación', 'assa shieraki'],
    ['anuncio original', 'kash zhorre'],
    ['todos los idiomas', 'mra Dothraki'],
    ['español (original)', 'ES zhorre'],
    ['habitaciones', 'chek-mra’e'],
    ['habitación', 'chek-mra'],
    ['baños', 'qoy-mra’e'],
    ['baño', 'qoy-mra'],
    ['propietario/a', 'khal'],
    ['propietario', 'khal'],
    ['propietaria', 'khaleesi'],
    ['ascensor', 'arakh-lift'],
    ['verificado', 'khal-ok'],
    ['disponible', 'shieraki'],
    ['alquilado', 'doth-mra'],
    ['contactar', 'astolat'],
    ['chatear', 'astol-mra'],
    ['favoritos', 'zhalia’e'],
    ['favorito', 'zhalia'],
    ['siguiente', 'nem'],
    ['anterior', 'ma'],
    ['recorrido', 'doth-hash'],
    ['descripción', 'dothrae-tal'],
    ['teléfono', 'lajak-com'],
    ['mensaje', 'zhorre'],
    ['mensajes', 'zhorre’e'],
    ['visita', 'doth-mra'],
    ['carrito', 'arakh-pak'],
    ['comprar', 'khal-gakh'],
    ['ofertas', 'hraz-khal'],
    ['buscar', 'Shafkiat'],
    ['tienda', 'Khal-bazar'],
    ['ayuda', 'Kash'],
    ['entrar', 'Dothrae'],
    ['salir', 'Hrazef'],
    ['filtros', 'Shafkiat’e'],
    ['filtro', 'Shafkiat'],
    ['aplicar', 'Dothrae'],
    ['ocultar', 'Vos-thirat'],
    ['mostrar', 'Thirat'],
    ['limpiar', 'Zhorre-ok'],
    ['precio', 'doth-ki'],
    ['barrio', 'vaes-khal'],
    ['zona', 'dothraki-dor'],
    ['ciudad', 'vaes dothrak'],
    ['ordenar', 'hraz'],
    ['recientes', 'shierak'],
    ['todos', 'mra'],
    ['todas', 'mra'],
    ['todo', 'mra'],
    ['cerrar', 'Vos'],
    ['guardar', 'Rakh'],
    ['desde', 'ma'],
    ['hasta', 'va'],
    ['aquí', 'kash-mra'],
    ['cuenta', 'khal-id'],
    ['contacto', 'astol'],
    ['anuncios', 'kash’e'],
    ['anuncio', 'kash'],
    ['fotos', 'shieraki’e'],
    ['piso', 'lajak-mra'],
    ['pisos', 'lajak-mra’e'],
    ['alquiler', 'khal-mra'],
    ['publicado', 'assa-ok'],
    ['antigüedad', 'qoy-assa'],
    ['hola', "M'athchomaroon"],
    ['gracias', 'San athchomari'],
    ['sí', 'Sek'],
    ['no', 'Vos'],
    ['más', 'khal'],
    ['menos', 'chek'],
    ['ver', 'Thirat'],
    ['con', 'ma'],
    ['sin', 'vos'],
    ['para', 'hraz'],
    ['por', 'ki'],
    ['del', 'ki'],
    ['de', 'ki'],
    ['en', 'va'],
    ['el', 'ma'],
    ['la', 'ma'],
    ['los', 'ma'],
    ['las', 'ma'],
    ['un', 'at'],
    ['una', 'at'],
    ['y', 'ma'],
    ['o', 'vos-ma'],
  ],
  words: {
    particulares: 'khalasar', particular: 'dothraki', verás: 'thirat',
    guías: 'khaleesi-tal', guía: 'khaleesi-tal', premium: 'Khalasar',
    total: 'mra', dudas: 'vos-sek', precios: 'doth-ki’e', baratos: 'chek',
    media: 'en', encima: 'or', coloreados: 'shieraki', días: 'assa’e',
    día: 'assa', mes: 'shierak', hoy: 'assa-me', hace: 't’ad', solo: 'at',
    es: 'mra', está: 'mra', son: 'mra', tiene: 'ma', puedes: 'dothrae',
    tu: 'yer', tus: 'yer', mi: 'anha', mis: 'anha', mejor: 'khal-ok',
    enviar: 'doth', enviado: 'doth-ok',
  },
};

const GUNGAN_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido de ayuda para anuncio', 'Help tour for dis anuncio'],
    ['ver recorrido de ayuda para', 'Help tour for'],
    ['ver recorrido completo', 'See big bombad tour'],
    ['ver fotos reales del anuncio original', 'See real-real fotos of da original anuncio'],
    ['ver fotos reales', 'See real-real fotos'],
    ['no tiene ascensor', 'No havin elevador, oh no!'],
    ['sin ascensor', 'No elevador'],
    ['con ascensor', 'Wif bombad elevador'],
    ['ya he contactado', 'Meesa already talked!'],
    ['no me interesa', 'Meesa no likey dis'],
    ['todavía no has contactado', 'Yousa no talked yet, okieday'],
    ['mensajes enviados', 'Messages go-go!'],
    ['ver descripción', 'Looky-looky descripshun'],
    ['agendar visita', 'Go visity soon-soon!'],
    ['comprar este contacto', 'Buy dis bombad contacto'],
    ['añadir al carrito', 'Put in da carrito'],
    ['limpiar filtros', 'Washy-washy filtros'],
    ['aplicar filtros', 'Do da filtros, okieday!'],
    ['ocultar filtros', 'Hidey da filtros'],
    ['mostrar filtros', 'Showy da filtros'],
    ['filtros de búsqueda', 'Huntin-huntin filtros'],
    ['crear cuenta', 'Make new cuenta'],
    ['iniciar sesión', 'Come inside sesión'],
    ['cerrar sesión', 'Bye-bye sesión'],
    ['mi cuenta', 'Meesa cuenta'],
    ['ver ofertas', 'Looky bombad ofertas'],
    ['seleccionar idioma', 'Picky-picky lingo'],
    ['precio medio', 'Middle-middle precio'],
    ['más barato', 'Cheapy-cheapy!'],
    ['más caro', 'Mui-mui expensive!'],
    ['fecha de publicación', 'When anuncio popped up'],
    ['sigue disponible', 'Still here-here!'],
    ['anuncio original', 'Original anuncio'],
    ['todos los idiomas', 'All-all da lingos'],
    ['no disponible', 'Gone-gone, how wude!'],
    ['¡aquí solo verás particulares!', 'Exsqueeze me! Only bombad particulares here-here!'],
    ['aquí solo verás particulares', 'Only bombad particulares here-here'],
    ['guías premium', 'Bombad guías'],
    ['anuncios en pantalla', 'anuncios on da screeny'],
    ['pregúntame o háblame', 'Asky-asky meesa!'],
    ['busco, filtro y resuelvo dudas', 'Meesa looky, filtery and helpy!'],
    ['recorrido guiado', 'Bombad tour'],
    ['habitaciones', 'sleepy rooms'],
    ['habitación', 'sleepy room'],
    ['pisos', 'bombad pisos'],
    ['piso', 'bombad piso'],
    ['alquiler', 'renty-rent'],
    ['buscar', 'Looky'],
    ['tienda', 'Shoppy'],
    ['ayuda', 'Helpy'],
    ['entrar', 'Come in'],
    ['salir', 'Bye-bye'],
    ['filtros', 'Filtros'],
    ['aplicar', 'Okieday'],
    ['ocultar', 'Hidey'],
    ['mostrar', 'Showy'],
    ['limpiar', 'Washy'],
    ['disponible', 'Here-here'],
    ['alquilado', 'Taken-gone'],
    ['contactar', 'Talky-talky'],
    ['chatear', 'Chatty'],
    ['favoritos', 'Favsies'],
    ['gracias', 'Bombad gracias'],
    ['hola', 'Wesa! Exsqueeze me!'],
    ['cargando', 'Waitin-waitin…'],
    ['guardar', 'Keepy'],
    ['cerrar', 'Bye-bye'],
    ['sí', 'Okieday'],
    ['ok', 'Okieday'],
  ],
  words: {
    yo: 'meesa', me: 'meesa', mi: 'meesa', mis: 'meesa', mío: 'meesa', mía: 'meesa',
    tú: 'yousa', tu: 'yousa', tus: 'yousa', te: 'yousa', ti: 'yousa', usted: 'yousa',
    él: 'hesa', ella: 'shesa', nosotros: 'wesa', nos: 'wesa', nuestro: 'wesa',
    muy: 'mui-mui', mucho: 'bombad', mucha: 'bombad', gran: 'bombad', grande: 'bombad',
    genial: 'bombad', excelente: 'bombad', bueno: 'okieday', bien: 'okieday',
    malo: 'how-wude', no: 'no-no', esta: 'dis', este: 'dis', esto: 'dis',
    ese: 'dat', esa: 'dat', eso: 'dat', qué: 'watta', quién: 'whosa', aquí: 'here-here',
    hoy: 'today-day', ver: 'looky', verás: 'looky-see', casa: 'homey', casas: 'homeys',
    piso: 'piso', pisos: 'pisos', baño: 'splashy-room', cocina: 'eat-room',
    terraza: 'sun-deck', garaje: 'speeder-park', precio: 'shiny-precio', precios: 'shiny-precios',
    baratos: 'cheapy', barato: 'cheapy', caros: 'ouch-price', dudas: 'thinkies',
    solo: 'only-only', para: 'for', con: 'wif', sin: 'no-wif', pero: 'but-but',
    amigo: 'palo', amigos: 'palos', ayuda: 'helpy', rápido: 'zoom-zoom',
    nuevo: 'new-new', nueva: 'new-new', todos: 'all-all', todas: 'all-all',
    mejor: 'bombadest', favoritos: 'favsies', enviar: 'sendy', enviado: 'sent-sent',
    total: 'big-total', mes: 'moony', día: 'sunny', días: 'sunnies',
  },
};

const ANCIENT_GREEK_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido de ayuda para anuncio', 'Θέα τῆς βοηθείας περιόδου περὶ ἀγγελίας'],
    ['ver recorrido de ayuda para', 'Θέα τῆς βοηθείας περιόδου περὶ'],
    ['ver recorrido completo', 'Θέα ὅλης τῆς περιόδου'],
    ['ver fotos reales del anuncio original', 'Εἰκόνας ἀληθεῖς τῆς πρώτης ἀγγελίας θέα'],
    ['ver fotos reales', 'Εἰκόνας ἀληθεῖς θέα'],
    ['no tiene ascensor', 'Οὐκ ἔχει ἀναβατῆρα'],
    ['sin ascensor', 'ἄνευ ἀναβατῆρος'],
    ['con ascensor', 'σὺν ἀναβατῆρι'],
    ['ya he contactado', 'Ἤδη προσωμίλησα'],
    ['no me interesa', 'Οὐ μέλει μοι'],
    ['todavía no has contactado', 'Οὔπω προσωμίλησας'],
    ['mensajes enviados', 'Ἐπιστολαὶ πεμφθεῖσαι'],
    ['ver descripción', 'Διήγησιν θέα'],
    ['agendar visita', 'Ἐπίσκεψιν τάξαι'],
    ['comprar este contacto', 'Τοῦτον τὸν σύνδεσμον ὠνήσασθαι'],
    ['añadir al carrito', 'Εἰς τὸν κόφινον βάλλειν'],
    ['limpiar filtros', 'Καθαρίζειν τὰ ἠθμοὺς'],
    ['aplicar filtros', 'Τὰ ἠθμοὺς ἐφαρμόζειν'],
    ['ocultar filtros', 'Κρύπτειν τὰ ἠθμοὺς'],
    ['mostrar filtros', 'Δεικνύναι τὰ ἠθμοὺς'],
    ['filtros de búsqueda', 'Ἠθμοὶ ζητήσεως'],
    ['crear cuenta', 'Λογαριασμὸν ποιεῖν'],
    ['iniciar sesión', 'Εἰσελθεῖν'],
    ['cerrar sesión', 'Ἐξελθεῖν'],
    ['mi cuenta', 'Ὁ ἐμὸς λόγος'],
    ['ver ofertas', 'Τὰς προσφορὰς θέα'],
    ['seleccionar idioma', 'Γλῶσσαν ἐκλέγειν'],
    ['precio medio', 'Μέση τιμή'],
    ['más barato', 'Εὐωνότερον'],
    ['más caro', 'Τιμιώτερον'],
    ['fecha de publicación', 'Ἡμέρα ἀνακηρύξεως'],
    ['sigue disponible', 'Ἔτι πρόχειρον ἐστί'],
    ['anuncio original', 'Πρώτη ἀγγελία'],
    ['todos los idiomas', 'Πᾶσαι αἱ γλῶσσαι'],
    ['no disponible', 'Οὐ πρόχειρον'],
    ['¡aquí solo verás particulares!', 'Ἐνθάδε μόνον ἰδιώτας ὄψει!'],
    ['aquí solo verás particulares', 'Ἐνθάδε μόνον ἰδιώτας ὄψει'],
    ['guías premium', 'Ἄριστοι ὁδηγοί'],
    ['anuncios en pantalla', 'ἀγγελίαι ἐν ὁράσει'],
    ['recorrido guiado', 'Ὁδηγουμένη περίοδος'],
    ['habitaciones', 'θάλαμοι'],
    ['habitación', 'θάλαμος'],
    ['pisos', 'οἰκίαι'],
    ['piso', 'οἰκία'],
    ['alquiler', 'μίσθωσις'],
    ['buscar', 'Ζητεῖν'],
    ['tienda', 'Ἀγορά'],
    ['ayuda', 'Βοήθεια'],
    ['entrar', 'Εἰσελθεῖν'],
    ['salir', 'Ἐξελθεῖν'],
    ['filtros', 'Ἠθμοί'],
    ['aplicar', 'Ἐφαρμόζειν'],
    ['ocultar', 'Κρύπτειν'],
    ['mostrar', 'Δεικνύναι'],
    ['limpiar', 'Καθαρίζειν'],
    ['disponible', 'Πρόχειρον'],
    ['alquilado', 'Μεμισθωμένον'],
    ['contactar', 'Προσομιλεῖν'],
    ['chatear', 'Διαλέγεσθαι'],
    ['favoritos', 'Φίλτατα'],
    ['gracias', 'Χάρις σοι'],
    ['hola', 'Χαῖρε'],
    ['cargando', 'Φορτίζεται…'],
    ['guardar', 'Φυλάττειν'],
    ['cerrar', 'Κλείειν'],
    ['sí', 'Ναί'],
    ['no', 'Οὔ'],
  ],
  words: {
    casa: 'οἶκος', casas: 'οἶκοι', piso: 'οἰκία', pisos: 'οἰκίαι',
    habitación: 'θάλαμος', habitaciones: 'θάλαμοι', precio: 'τιμή', precios: 'τιμαί',
    ver: 'βλέπειν', verás: 'ὄψει', solo: 'μόνον', aquí: 'ἐνθάδε',
    con: 'σύν', sin: 'ἄνευ', de: 'ἐκ', del: 'τοῦ', en: 'ἐν', para: 'πρός',
    por: 'διά', y: 'καί', o: 'ἤ', el: 'ὁ', la: 'ἡ', los: 'οἱ', las: 'αἱ',
    un: 'εἷς', una: 'μία', es: 'ἐστί', está: 'ἐστί', son: 'εἰσί',
    día: 'ἡμέρα', días: 'ἡμέραι', mes: 'μήν', hoy: 'σήμερον',
    nuevo: 'νέος', nueva: 'νέα', mejor: 'ἄριστος', total: 'πᾶν',
    baratos: 'εὔωνα', barato: 'εὔωνον', media: 'μέση', dudas: 'ἀπορίαι',
    particulares: 'ἰδιῶται', particular: 'ἰδιώτης', guía: 'ὁδηγός', guías: 'ὁδηγοί',
    baño: 'λουτρόν', cocina: 'μαγειρεῖον', terraza: 'αἴθριον', garaje: 'σταθμός',
    enviar: 'πέμπειν', enviado: 'πεμφθέν', mi: 'ἐμός', tu: 'σός',
  },
};

const EGYPTIAN_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido de ayuda para anuncio', '𓁹 𓈖 𓉐 𓆣 𓂀 𓏤'],
    ['ver recorrido de ayuda para', '𓁹 𓈖 𓆣 𓂀'],
    ['ver recorrido completo', '𓁹 𓇳 𓏤 𓋹'],
    ['ver fotos reales del anuncio original', '𓁹 𓏏 𓇳 𓉐 𓂀'],
    ['ver fotos reales', '𓁹 𓏏 𓇳'],
    ['no tiene ascensor', '𓂜 𓉐 𓂀'],
    ['sin ascensor', '𓂜 𓉐'],
    ['con ascensor', '𓋹 𓉐 𓂀'],
    ['ya he contactado', '𓀀 𓂋 𓊖 𓋹'],
    ['no me interesa', '𓂜 𓄣 𓀀'],
    ['todavía no has contactado', '𓂜 𓂋 𓊖 𓀀'],
    ['mensajes enviados', '𓏞 𓏥 𓂋 𓇳'],
    ['ver descripción', '𓁹 𓏞 𓏤'],
    ['agendar visita', '𓂋 𓇳 𓉐 𓏤'],
    ['comprar este contacto', '𓋞 𓈖 𓀀 𓂋'],
    ['añadir al carrito', '𓏏 𓈖 𓊖'],
    ['limpiar filtros', '𓈗 𓏥 𓐍'],
    ['aplicar filtros', '𓆣 𓏥 𓐍'],
    ['ocultar filtros', '𓂜 𓁹 𓐍'],
    ['mostrar filtros', '𓁹 𓏥 𓐍'],
    ['filtros de búsqueda', '𓐍 𓈖 𓁹'],
    ['crear cuenta', '𓆣 𓏞 𓀀'],
    ['iniciar sesión', '𓂋 𓉐 𓋹'],
    ['cerrar sesión', '𓐍 𓉐'],
    ['mi cuenta', '𓀀 𓏞'],
    ['ver ofertas', '𓁹 𓋞 𓏥'],
    ['seleccionar idioma', '𓏞 𓂋 𓇳'],
    ['precio medio', '𓋞 𓇳'],
    ['más barato', '𓋞 𓈗'],
    ['más caro', '𓋞 𓇳 𓇳'],
    ['fecha de publicación', '𓇳 𓏞'],
    ['sigue disponible', '𓋹 𓉐 𓇳'],
    ['anuncio original', '𓏞 𓇳 𓀀'],
    ['todos los idiomas', '𓏞 𓏥 𓇳'],
    ['no disponible', '𓂜 𓉐'],
    ['¡aquí solo verás particulares!', '𓉐 𓀀 𓁹 𓋹!'],
    ['aquí solo verás particulares', '𓉐 𓀀 𓁹 𓋹'],
    ['guías premium', '𓏞 𓋞 𓇳'],
    ['anuncios en pantalla', '𓏞 𓏥 𓁹'],
    ['recorrido guiado', '𓂋 𓆣 𓇳'],
    ['habitaciones', '𓉐 𓉐 𓏥'],
    ['habitación', '𓉐 𓏤'],
    ['pisos', '𓉐 𓏥'],
    ['piso', '𓉐'],
    ['alquiler', '𓋞 𓉐'],
    ['buscar', '𓁹 𓂋'],
    ['tienda', '𓊖 𓋞'],
    ['ayuda', '𓋹 𓂀'],
    ['entrar', '𓂋 𓉐'],
    ['salir', '𓐍 𓉐'],
    ['filtros', '𓐍 𓏥'],
    ['aplicar', '𓆣'],
    ['ocultar', '𓂜 𓁹'],
    ['mostrar', '𓁹'],
    ['limpiar', '𓈗'],
    ['disponible', '𓋹'],
    ['alquilado', '𓂜 𓋹'],
    ['contactar', '𓂋 𓀀'],
    ['chatear', '𓂋 𓏞'],
    ['favoritos', '𓄣 𓏥'],
    ['gracias', '𓋹 𓄣'],
    ['hola', '𓋹 𓀀'],
    ['cargando', '𓇳 𓈗…'],
    ['guardar', '𓏞 𓏤'],
    ['cerrar', '𓐍'],
    ['sí', '𓋹'],
    ['no', '𓂜'],
  ],
  words: {
    casa: '𓉐', casas: '𓉐𓏥', piso: '𓉐', pisos: '𓉐𓏥',
    habitación: '𓉐𓏤', habitaciones: '𓉐𓏥', precio: '𓋞', precios: '𓋞𓏥',
    ver: '𓁹', verás: '𓁹', solo: '𓏤', aquí: '𓊖',
    con: '𓋹', sin: '𓂜', de: '𓈖', del: '𓈖', en: '𓅓', para: '𓂋',
    por: '𓈖', y: '𓏤', o: '𓇳', el: '𓊖', la: '𓏏', los: '𓏥', las: '𓏥',
    un: '𓏤', una: '𓏏', es: '𓆣', está: '𓊖', son: '𓏥',
    día: '𓇳', días: '𓇳𓏥', mes: '𓇹', hoy: '𓇳𓏤',
    nuevo: '𓆣', nueva: '𓆣', mejor: '𓄤', total: '𓋞𓏥',
    baratos: '𓋞𓈗', barato: '𓋞𓈗', media: '𓇳', dudas: '𓂀',
    particulares: '𓀀𓏥', particular: '𓀀', guía: '𓏞', guías: '𓏞𓏥',
    baño: '𓈗', cocina: '𓊮', terraza: '𓇳', garaje: '𓊖',
    enviar: '𓂋', enviado: '𓂋𓏤', mi: '𓀀', tu: '𓎡',
    sol: '𓇳', agua: '𓈗', vida: '𓋹', corazón: '𓄣', ojo: '𓂀',
  },
};

const MAYA_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido de ayuda para anuncio', '⟐ Ilah · K’ul · Naah ━'],
    ['ver recorrido de ayuda para', '⟐ Ilah · K’ul'],
    ['ver recorrido de ayuda para filtros', '⟐ Ilah · K’ul · May'],
    ['ver recorrido completo', '⟐ Ilah · Tuláakal ▪'],
    ['ver fotos reales del anuncio original', '◈ Ilah · Ja’aj Naah ••'],
    ['ver fotos reales', '◈ Ilah · Ja’aj'],
    ['no tiene ascensor', '◉ Ma’ · Na’akal'],
    ['sin ascensor', '◉ Ma’ Na’akal'],
    ['con ascensor', '⟐ Yetel Na’akal'],
    ['ya he contactado', '✦ Ts’o’ok T’aan'],
    ['no me interesa', '◉ Ma’ Uts In’'],
    ['todavía no has contactado', '◉ Ma’ T’aan Bejla’e’'],
    ['mensajes enviados', '◈ T’aan-oob ••'],
    ['ver descripción', '⟐ Ilah · Ts’íib'],
    ['agendar visita', '✦ K’in · Xíimbal'],
    ['comprar este contacto', '◆ Man · T’aan'],
    ['añadir al carrito', '⟐ Ts’áa · P’óok'],
    ['limpiar filtros', '◈ P’o’ · May-oob'],
    ['aplicar filtros', '✦ Beet · May-oob'],
    ['ocultar filtros', '◉ Ta’ak · May-oob'],
    ['mostrar filtros', '⟐ E’es · May-oob'],
    ['filtros de búsqueda', '◈ May-oob · Kaxan'],
    ['crear cuenta', '✦ Beet · K’aaba’'],
    ['iniciar sesión', '⟐ Okol · Naah'],
    ['cerrar sesión', '◉ Jóok’ol'],
    ['mi cuenta', '✦ In K’aaba’'],
    ['ver ofertas', '◆ Ilah · Tojol'],
    ['seleccionar idioma', '⟐ Yéey · T’aan ━•'],
    ['precio medio', '◆ Chúumuk Tojol'],
    ['más barato', '◈ Ma’ K’aab'],
    ['más caro', '◆ Jach Tojol'],
    ['fecha de publicación', '✦ K’in · Ts’íib'],
    ['sigue disponible', '⟐ Yaan · Naah'],
    ['anuncio original', '◈ Yáax Ts’íib'],
    ['todos los idiomas', '✦ Tuláakal T’aan ▪'],
    ['no disponible', '◉ Ma’ Yaan'],
    ['¡aquí solo verás particulares!', '⟐ ¡Wayé’ Chéen Máak-oob Naah!'],
    ['aquí solo verás particulares', '⟐ Wayé’ Chéen Máak-oob Naah'],
    ['guías premium', '◆ Ajaw Ts’íib'],
    ['anuncios en pantalla', '◈ Ts’íib-oob Ilah'],
    ['recorrido guiado', '✦ Balam Béej'],
    ['habitaciones', '⟐ Naah-oob ••'],
    ['habitación', '⟐ Naah ▪'],
    ['pisos', '◈ Otoch-oob ━'],
    ['piso', '◈ Otoch'],
    ['alquiler', '◆ Tojol Otoch'],
    ['buscar', '⟐ Kaxan'],
    ['tienda', '◆ K’íiwik'],
    ['ayuda', '✦ Áantaj'],
    ['entrar', '⟐ Okol'],
    ['salir', '◉ Jóok’ol'],
    ['filtros', '◈ May-oob'],
    ['aplicar', '✦ Beet'],
    ['ocultar', '◉ Ta’ak'],
    ['mostrar', '⟐ E’es'],
    ['limpiar', '◈ P’o’'],
    ['disponible', '⟐ Yaan'],
    ['alquilado', '◉ Ts’o’ok'],
    ['contactar', '✦ T’aan'],
    ['chatear', '✦ T’aan-b'],
    ['favoritos', '◆ Yaj-oob'],
    ['gracias', '⟐ Dios Bo’otik'],
    ['hola', '✦ Ba’ax Ka Wa’alik'],
    ['cargando', '◈ K’in…'],
    ['guardar', '◆ Ta’ak'],
    ['cerrar', '◉ K’al'],
    ['sí', '✦ Je’el'],
    ['no', '◉ Ma’'],
  ],
  words: {
    casa: '⟐Naah', casas: '⟐Naah-oob', piso: '◈Otoch', pisos: '◈Otoch-oob',
    habitación: '⟐Naah', habitaciones: '⟐Naah-oob', precio: '◆Tojol', precios: '◆Tojol-oob',
    ver: 'Ilah', verás: 'Ilah', solo: 'Chéen', aquí: 'Wayé’',
    con: 'Yetel', sin: 'Ma’', de: 'Ti’', del: 'Ti’', en: 'Ich', para: 'Utia’al',
    por: 'Tu', y: 'Yéetel', o: 'Wa', el: 'Le', la: 'Le', los: 'Le', las: 'Le',
    un: '▪Jun', una: '▪Jun', es: 'U', está: 'Yaan', son: 'U',
    día: 'K’in', días: 'K’in-oob', mes: 'Uinal', hoy: 'Bejla’e’',
    nuevo: 'Túumben', nueva: 'Túumben', mejor: 'Uts', total: 'Tuláakal',
    baratos: 'K’as-tojol', barato: 'K’as-tojol', media: 'Chúumuk', dudas: 'K’áat-oob',
    particulares: 'Máak-oob', particular: 'Máak', guía: 'Ajaw-ts’íib', guías: 'Ajaw-ts’íib',
    baño: 'Ja’', cocina: 'K’óoben', terraza: 'K’in-pak', garaje: 'Béej-naah',
    enviar: 'Túuxt', enviado: 'Túuxta’an', mi: 'In', tu: 'A',
    sol: 'K’in', agua: 'Ja’', jaguar: 'Balam', rey: 'Ajaw',
  },
};

const HUTTESE_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Chesko wermo pankpa'],
    ['ver fotos reales', 'Chesko holo bona'],
    ['sin ascensor', 'neka up-vator'],
    ['con ascensor', 'ka up-vator'],
    ['no tiene ascensor', 'ni goola up-vator'],
    ['ya he contactado', 'Chuba, nee pakka'],
    ['no me interesa', 'Bargon wan cheech'],
    ['todavía no has contactado', 'Nipa pakka'],
    ['mensajes enviados', 'comlinks chawa'],
    ['ver descripción', 'Chesko bata'],
    ['agendar visita', 'Boska vana'],
    ['comprar este contacto', 'Kava yanee pakka'],
    ['añadir al carrito', 'Jee carto'],
    ['limpiar filtros', 'Pateesa filt'],
    ['aplicar filtros', 'Boska filt'],
    ['ocultar filtros', 'Nukee filt'],
    ['mostrar filtros', 'Chesko filt'],
    ['filtros de búsqueda', 'filt ko seeka'],
    ['crear cuenta', 'Chuba akka'],
    ['iniciar sesión', 'Bona in'],
    ['cerrar sesión', 'Bona out'],
    ['mi cuenta', 'pee akka'],
    ['ver ofertas', 'Chesko kava-bona'],
    ['seleccionar idioma', 'Pateesa hutt'],
    ['precio medio', 'wu medio'],
    ['más barato', 'maga cheapa'],
    ['más caro', 'maga wu'],
    ['sigue disponible', 'yanna boska'],
    ['no disponible', 'ni yanna'],
    ['anuncio original', 'holo bona'],
    ['todos los idiomas', 'oota hutt'],
    ['español (original)', 'ES bona'],
    ['¡aquí solo verás particulares!', 'Kava! Solo owners yanna!'],
    ['aquí solo verás particulares', 'Solo owners yanna'],
    ['guías premium', 'Bona Guides'],
    ['habitaciones', 'bunkos'],
    ['habitación', 'bunko'],
    ['baños', 'fresheros'],
    ['baño', 'freshero'],
    ['propietario/a', 'Boska/Hutta'],
    ['propietario', 'Boska'],
    ['propietaria', 'Hutta'],
    ['particulares', 'owners'],
    ['particular', 'owner'],
    ['ascensor', 'up-vator'],
    ['disponible', 'yanna'],
    ['alquilado', 'bargon'],
    ['contactar', 'pakka'],
    ['contacto', 'pakka'],
    ['contactos', 'pakkas'],
    ['chatear', 'comlink'],
    ['favoritos', 'pateesas'],
    ['favorito', 'pateesa'],
    ['comprar', 'kava'],
    ['ofertas', 'kavas'],
    ['buscar', 'Seeka'],
    ['tienda', 'Bazaar'],
    ['ayuda', 'Haku'],
    ['entrar', 'Bo shuda'],
    ['salir', 'Oota'],
    ['filtros', 'Filt'],
    ['filtro', 'Filt'],
    ['aplicar', 'Boska'],
    ['ocultar', 'Nukee'],
    ['mostrar', 'Chesko'],
    ['limpiar', 'Pateesa'],
    ['precio', 'wupiupi'],
    ['precios', 'wupiupi'],
    ['ciudad', 'Mos'],
    ['barrio', 'sector'],
    ['mapa', 'holomap'],
    ['cerrar', 'Shut'],
    ['guardar', 'Kepa'],
    ['cancelar', 'Bargon'],
    ['aceptar', 'Tagwa'],
    ['cuenta', 'akka'],
    ['gratis', 'no wu'],
    ['anuncio', 'holo'],
    ['anuncios', 'holos'],
    ['piso', 'domo'],
    ['pisos', 'domos'],
    ['casa', 'palace'],
    ['alquiler', 'renta'],
    ['venta', 'kava'],
    ['hola', 'Bo shuda'],
    ['gracias', 'Yanna-ka'],
    ['sí', 'Tagwa'],
    ['no', 'Nee'],
    ['más', 'maga'],
    ['menos', 'nipa'],
    ['ver', 'Chesko'],
    ['nuevo', 'newa'],
    ['nueva', 'newa'],
    ['todos', 'oota'],
    ['todas', 'oota'],
    ['cargando', 'Warming...'],
  ],
  words: {
    este: 'yanee', esta: 'yanee', estos: 'yanee', estas: 'yanee',
    tu: 'jee', tus: 'jee', mi: 'pee', mis: 'pee',
    con: 'ka', sin: 'neka', para: 'ko', por: 'fo', de: 'ko', del: 'ko',
    en: 'un', y: 'a', o: 'oh', el: 'da', la: 'da', los: 'da', las: 'da',
    un: 'un', una: 'un', aquí: 'heya', ahora: 'na', bueno: 'bona', bien: 'bona',
    mal: 'sleemo', mejor: 'maga bona', siempre: 'oota-tem', día: 'sol',
    hoy: 'dis-sol', mes: 'moona', año: 'yera', idioma: 'hutt', idiomas: 'hutts',
    dinero: 'wupiupi', crédito: 'wu', créditos: 'wupiupi', enviar: 'chawa',
    mensaje: 'comlink', mensajes: 'comlinks', fotos: 'holos', foto: 'holo',
  },
};

const BLACK_SPEECH_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Thrak bûrz thrak'],
    ['ver fotos reales', 'Ghâsh shakh'],
    ['sin ascensor', 'ul-uruk ar'],
    ['con ascensor', 'agh ar'],
    ['no tiene ascensor', 'nar gakh ar'],
    ['ya he contactado', 'Ash krimpatul'],
    ['no me interesa', 'Nar-ub'],
    ['todavía no has contactado', 'Nar-krimpatul'],
    ['mensajes enviados', 'lug-krimpatul'],
    ['ver descripción', 'Gimbatul ur'],
    ['agendar visita', 'Thrak lug'],
    ['comprar este contacto', 'Krimpatul ash nazg'],
    ['añadir al carrito', 'Thrak gakh'],
    ['limpiar filtros', 'Pushdug gakh'],
    ['aplicar filtros', 'Krimpatul gakh'],
    ['ocultar filtros', 'Bûrz gakh'],
    ['mostrar filtros', 'Gimbatul gakh'],
    ['filtros de búsqueda', 'gakh agh gimbatul'],
    ['crear cuenta', 'Nazg thar'],
    ['iniciar sesión', 'Ishi lug'],
    ['cerrar sesión', 'Uglúk lug'],
    ['mi cuenta', 'ub thar'],
    ['ver ofertas', 'Gimbatul bûrz'],
    ['seleccionar idioma', 'Ash burz-mâl'],
    ['precio medio', 'gûl en'],
    ['más barato', 'gûl pûsh'],
    ['más caro', 'gûl daer'],
    ['sigue disponible', 'durb ash'],
    ['no disponible', 'nar durb'],
    ['anuncio original', 'lug bûrz'],
    ['todos los idiomas', 'ash burz-mâl'],
    ['español (original)', 'ES bûrz'],
    ['¡aquí solo verás particulares!', 'Ash nazg! Snaga-ul!'],
    ['aquí solo verás particulares', 'Snaga-ul durb'],
    ['guías premium', 'Nazg-Gûl'],
    ['habitaciones', 'lugir'],
    ['habitación', 'lug'],
    ['baños', 'gush'],
    ['baño', 'gush'],
    ['propietario/a', 'Sharkû/Gûl'],
    ['propietario', 'Sharkû'],
    ['propietaria', 'Gûl'],
    ['particulares', 'snaga-ul'],
    ['particular', 'snaga-ul'],
    ['ascensor', 'ar-gakh'],
    ['disponible', 'durb'],
    ['alquilado', 'krimpatul'],
    ['contactar', 'krimpatul'],
    ['contacto', 'nazg-gakh'],
    ['contactos', 'nazg-gakh'],
    ['chatear', 'ghâsh'],
    ['favoritos', 'ash-nazg'],
    ['favorito', 'ash-nazg'],
    ['comprar', 'thrak'],
    ['ofertas', 'gûl-ir'],
    ['buscar', 'Gimbatul'],
    ['tienda', 'Lugbûrz'],
    ['ayuda', 'Mát'],
    ['entrar', 'Ishi'],
    ['salir', 'Uglúk'],
    ['filtros', 'Gakh'],
    ['filtro', 'Gakh'],
    ['aplicar', 'Krimpatul'],
    ['ocultar', 'Bûrz'],
    ['mostrar', 'Gimbatul'],
    ['limpiar', 'Pushdug'],
    ['precio', 'gûl'],
    ['precios', 'gûl'],
    ['ciudad', 'Lugbûrz'],
    ['barrio', 'burzum'],
    ['mapa', 'gorgoroth'],
    ['cerrar', 'Krim'],
    ['guardar', 'Durb'],
    ['cancelar', 'Nar'],
    ['aceptar', 'Gakh'],
    ['cuenta', 'thar'],
    ['gratis', 'ul-gûl'],
    ['anuncio', 'lug'],
    ['anuncios', 'lugir'],
    ['piso', 'barad'],
    ['pisos', 'baradûr'],
    ['casa', 'lugbûrz'],
    ['alquiler', 'krimp'],
    ['venta', 'thrak'],
    ['hola', 'Ghâsh'],
    ['gracias', 'Urz'],
    ['sí', 'Gakh'],
    ['no', 'Nar'],
    ['más', 'mat'],
    ['menos', 'ul'],
    ['ver', 'Gimbatul'],
    ['nuevo', 'shakh'],
    ['nueva', 'shakh'],
    ['todos', 'ash'],
    ['todas', 'ash'],
    ['cargando', 'Burzum...'],
  ],
  words: {
    el: 'ash', la: 'ash', los: 'ash', las: 'ash', un: 'ash', una: 'ash',
    y: 'agh', o: 'ub', en: 'ishi', de: 'bûrz', del: 'bûrz', con: 'agh',
    sin: 'ul', para: 'lat', por: 'lat', mi: 'ub', tu: 'lat',
    fuego: 'ghâsh', oscuridad: 'burzum', sombra: 'burzum', anillo: 'nazg',
    uno: 'ash', aquí: 'ishi-g', ahora: 'mat', idioma: 'mâl', idiomas: 'mâl',
    bueno: 'urz', bien: 'urz', mal: 'glob', día: 'sha', noche: 'burzum',
    dinero: 'gûl', enviar: 'thrak', mensaje: 'ghâsh', mensajes: 'ghâsh',
  },
};

const KHUZDUL_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Baruk khazâd pân'],
    ['ver fotos reales', 'Dûm kheled'],
    ['sin ascensor', 'nul arad'],
    ['con ascensor', 'az arad'],
    ['no tiene ascensor', 'nul-gabil arad'],
    ['ya he contactado', 'Ai-mênu khazâd'],
    ['no me interesa', 'Nul-tharkûn'],
    ['todavía no has contactado', 'Nul mênu'],
    ['mensajes enviados', 'mazarbul nala'],
    ['ver descripción', 'Kheled mazarbul'],
    ['agendar visita', 'Baruk gathol'],
    ['comprar este contacto', 'Zaram mênu'],
    ['añadir al carrito', 'Fundin gâr'],
    ['limpiar filtros', 'Zân thêl'],
    ['aplicar filtros', 'Baruk thêl'],
    ['ocultar filtros', 'Dûm thêl'],
    ['mostrar filtros', 'Kheled thêl'],
    ['filtros de búsqueda', 'thêl khuzd'],
    ['crear cuenta', 'Khazâd gathol'],
    ['iniciar sesión', 'Ai-mênu'],
    ['cerrar sesión', 'Uruk dûm'],
    ['mi cuenta', 'nîn gathol'],
    ['ver ofertas', 'Kheled zaram'],
    ['seleccionar idioma', 'Cílo Khuzdul'],
    ['precio medio', 'zaram ened'],
    ['más barato', 'zaram tithen'],
    ['más caro', 'zaram gabil'],
    ['sigue disponible', 'durb gabil'],
    ['no disponible', 'nul durb'],
    ['anuncio original', 'mazarbul zân'],
    ['todos los idiomas', 'pân khuzd'],
    ['español (original)', 'ES zân'],
    ['¡aquí solo verás particulares!', 'Baruk Khazâd! Khazâd-ai-mênu!'],
    ['aquí solo verás particulares', 'Khazâd solo'],
    ['guías premium', 'Gabil Mazarbul'],
    ['habitaciones', 'tumir'],
    ['habitación', 'tum'],
    ['baños', 'zaram-lîw'],
    ['baño', 'zaram-lîw'],
    ['propietario/a', 'Uzbad'],
    ['propietario', 'Uzbad'],
    ['propietaria', 'Uzbad'],
    ['particulares', 'khazâd'],
    ['particular', 'khuzd'],
    ['ascensor', 'arad-bund'],
    ['disponible', 'durb'],
    ['alquilado', 'biz'],
    ['contactar', 'mênu'],
    ['contacto', 'mênu'],
    ['contactos', 'mênur'],
    ['chatear', 'azagh'],
    ['favoritos', 'gabil-mîr'],
    ['favorito', 'gabil-mîr'],
    ['comprar', 'zaram'],
    ['ofertas', 'zaramir'],
    ['buscar', 'Kheled'],
    ['tienda', 'Gathol-zaram'],
    ['ayuda', 'Baruk'],
    ['entrar', 'Ai-mênu'],
    ['salir', 'Rêd'],
    ['filtros', 'Thêl'],
    ['filtro', 'Thêl'],
    ['aplicar', 'Caro'],
    ['ocultar', 'Dûm'],
    ['mostrar', 'Kheled'],
    ['limpiar', 'Zân'],
    ['precio', 'zaram'],
    ['precios', 'zaram'],
    ['ciudad', 'Khazad-dûm'],
    ['barrio', 'gathol'],
    ['mapa', 'mazarbul'],
    ['cerrar', 'Sollo'],
    ['guardar', 'Fundin'],
    ['cancelar', 'Nul'],
    ['aceptar', 'Gabil'],
    ['cuenta', 'gathol'],
    ['gratis', 'nul zaram'],
    ['anuncio', 'mazarbul'],
    ['anuncios', 'mazarbul'],
    ['piso', 'sâl'],
    ['pisos', 'dûmir'],
    ['casa', 'gathol'],
    ['alquiler', 'tum-zaram'],
    ['venta', 'zaram'],
    ['hola', 'Baruk Khazâd'],
    ['gracias', 'Gabil thark'],
    ['sí', 'Ai'],
    ['no', 'Nul'],
    ['más', 'gabil'],
    ['menos', 'pîn'],
    ['ver', 'Kheled'],
    ['nuevo', 'zân'],
    ['nueva', 'zân'],
    ['todos', 'pân'],
    ['todas', 'pân'],
    ['cargando', 'Fundin...'],
  ],
  words: {
    el: 'i', la: 'i', los: 'in', las: 'in', un: 'ash', una: 'ash',
    y: 'az', o: 'or', en: 'nala', de: 'dûm', del: 'dûm', con: 'az',
    sin: 'nul', para: 'an', por: 'o', mi: 'nîn', tu: 'lîn',
    enano: 'khuzd', enanos: 'khazâd', piedra: 'bund', montaña: 'gabil',
    oro: 'zaram', hacha: 'baruk', lago: 'kheled', salón: 'dûm',
    aquí: 'nala-sin', ahora: 'sîr', bueno: 'gabil', bien: 'gabil',
    idioma: 'khuzd-lam', idiomas: 'khuzd-lîm', día: 'aur',
  },
};

const DOVAHZUL_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Mindok faal wah'],
    ['ver fotos reales', 'Mindok pruzah rona'],
    ['sin ascensor', 'nid strun-tah'],
    ['con ascensor', 'wah strun-tah'],
    ['no tiene ascensor', 'nid los strun-tah'],
    ['ya he contactado', 'Zu’u fen tinvaak'],
    ['no me interesa', 'Nid zu’u laas'],
    ['todavía no has contactado', 'Nid tinvaak'],
    ['mensajes enviados', 'tinvaak bo'],
    ['ver descripción', 'Mindok tinvaak'],
    ['agendar visita', 'Wah bo dovah'],
    ['comprar este contacto', 'Bahlok tinvaak'],
    ['añadir al carrito', 'Bahlok gâr'],
    ['limpiar filtros', 'Koor faal'],
    ['aplicar filtros', 'Fus Ro Dah'],
    ['ocultar filtros', 'Lok faal'],
    ['mostrar filtros', 'Mindok faal'],
    ['filtros de búsqueda', 'faal ko koor'],
    ['crear cuenta', 'Kogaan zu’u'],
    ['iniciar sesión', 'Drem yol lok'],
    ['cerrar sesión', 'Vokul yol'],
    ['mi cuenta', 'diin kogaan'],
    ['ver ofertas', 'Mindok pruzah'],
    ['seleccionar idioma', 'Kogaan Dovahzul'],
    ['precio medio', 'mulaag en'],
    ['más barato', 'pruzah fin'],
    ['más caro', 'mulaag daer'],
    ['sigue disponible', 'los pruzah'],
    ['no disponible', 'nid los'],
    ['anuncio original', 'tinvaak zân'],
    ['todos los idiomas', 'pah Dovahzul'],
    ['español (original)', 'ES zân'],
    ['¡aquí solo verás particulares!', 'Fus Ro Dah! Joor wah!'],
    ['aquí solo verás particulares', 'Joor wah solo'],
    ['guías premium', 'Dovah Kogaan'],
    ['habitaciones', 'sahlokir'],
    ['habitación', 'sahlok'],
    ['baños', 'zeymah-lîw'],
    ['baño', 'zeymah-lîw'],
    ['propietario/a', 'Dovah/Joor'],
    ['propietario', 'Dovah'],
    ['propietaria', 'Dovah'],
    ['particulares', 'joor'],
    ['particular', 'joor'],
    ['ascensor', 'strun-tah'],
    ['disponible', 'los'],
    ['alquilado', 'bahlok'],
    ['contactar', 'tinvaak'],
    ['contacto', 'tinvaak'],
    ['contactos', 'tinvaak'],
    ['chatear', 'tinvaak'],
    ['favoritos', 'pruzah-maar'],
    ['favorito', 'pruzah-maar'],
    ['comprar', 'bahlok'],
    ['ofertas', 'pruzahir'],
    ['buscar', 'Koor'],
    ['tienda', 'Mulaag-sot'],
    ['ayuda', 'Gaan'],
    ['entrar', 'Bo'],
    ['salir', 'Faan'],
    ['filtros', 'Faal'],
    ['filtro', 'Faal'],
    ['aplicar', 'Fus'],
    ['ocultar', 'Lok'],
    ['mostrar', 'Mindok'],
    ['limpiar', 'Koor'],
    ['precio', 'mulaag'],
    ['precios', 'mulaag'],
    ['ciudad', 'Sovngarde'],
    ['barrio', 'vah'],
    ['mapa', 'lok-parf'],
    ['cerrar', 'Sot'],
    ['guardar', 'Kren'],
    ['cancelar', 'Nid'],
    ['aceptar', 'Geh'],
    ['cuenta', 'kogaan'],
    ['gratis', 'nid mulaag'],
    ['anuncio', 'tinvaak'],
    ['anuncios', 'tinvaak'],
    ['piso', 'sot'],
    ['pisos', 'sotir'],
    ['casa', 'sot'],
    ['alquiler', 'bahlok'],
    ['venta', 'bahlok'],
    ['hola', 'Drem yol lok'],
    ['gracias', 'Kogaan'],
    ['sí', 'Geh'],
    ['no', 'Nid'],
    ['más', 'mulaag'],
    ['menos', 'fod'],
    ['ver', 'Mindok'],
    ['nuevo', 'wuth'],
    ['nueva', 'wuth'],
    ['todos', 'pah'],
    ['todas', 'pah'],
    ['cargando', 'Strun...'],
  ],
  words: {
    el: 'faal', la: 'faal', los: 'faal', las: 'faal', un: 'gein', una: 'gein',
    y: 'aa', o: 'su', en: 'ko', de: 'do', del: 'do', con: 'wah',
    sin: 'nid', para: 'ko', por: 'pa', mi: 'diin', tu: 'hiin',
    dragón: 'dovah', fuego: 'yol', paz: 'drem', cielo: 'lok', fuerza: 'fus',
    equilibrio: 'ro', empuje: 'dah', vida: 'laas', bueno: 'pruzah', bien: 'pruzah',
    mal: 'vokul', hermano: 'zeymah', mortal: 'joor', voz: 'thu’um',
    aquí: 'hin', ahora: 'nus', idioma: 'tinvaak', idiomas: 'tinvaak',
  },
};

const DRACONIC_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Vorel svent pân'],
    ['ver fotos reales', 'Vorel aun iokh'],
    ['sin ascensor', 'xek arad'],
    ['con ascensor', 'uth arad'],
    ['no tiene ascensor', 'xek darastrix arad'],
    ['ya he contactado', 'Svent wux jalk'],
    ['no me interesa', 'Xek vargach'],
    ['todavía no has contactado', 'Xek jalk'],
    ['mensajes enviados', 'iokharic jalk'],
    ['ver descripción', 'Vorel iokharic'],
    ['agendar visita', 'Turalisj gah'],
    ['comprar este contacto', 'Oma jalk'],
    ['añadir al carrito', 'Clax gâr'],
    ['limpiar filtros', 'Zek thric'],
    ['aplicar filtros', 'Svent thric'],
    ['ocultar filtros', 'Bret thric'],
    ['mostrar filtros', 'Vorel thric'],
    ['filtros de búsqueda', 'thric ir korth'],
    ['crear cuenta', 'Turalisj aun'],
    ['iniciar sesión', 'Ir darastrix'],
    ['cerrar sesión', 'Xek darastrix'],
    ['mi cuenta', 'wux aun'],
    ['ver ofertas', 'Vorel aurix'],
    ['seleccionar idioma', 'Cílo Iokharic'],
    ['precio medio', 'aurix en'],
    ['más barato', 'aurix pîn'],
    ['más caro', 'aurix dar'],
    ['sigue disponible', 'durb aun'],
    ['no disponible', 'xek durb'],
    ['anuncio original', 'iokh zân'],
    ['todos los idiomas', 'yth Iokharic'],
    ['español (original)', 'ES zân'],
    ['¡aquí solo verás particulares!', 'Darastrix! Aurix ir aun!'],
    ['aquí solo verás particulares', 'Aun solo'],
    ['guías premium', 'Aurix Lore'],
    ['habitaciones', 'korthir'],
    ['habitación', 'korth'],
    ['baños', 'heka-lîw'],
    ['baño', 'heka-lîw'],
    ['propietario/a', 'Darastrix'],
    ['propietario', 'Darastrix'],
    ['propietaria', 'Darastrix'],
    ['particulares', 'aun'],
    ['particular', 'aun'],
    ['ascensor', 'arad-qel'],
    ['disponible', 'durb'],
    ['alquilado', 'oma'],
    ['contactar', 'jalk'],
    ['contacto', 'jalk'],
    ['contactos', 'jalkir'],
    ['chatear', 'tinva'],
    ['favoritos', 'aurix-svern'],
    ['favorito', 'aurix-svern'],
    ['comprar', 'oma'],
    ['ofertas', 'aurix'],
    ['buscar', 'Korth'],
    ['tienda', 'Aurix-gah'],
    ['ayuda', 'Heka'],
    ['entrar', 'Ir'],
    ['salir', 'Xek'],
    ['filtros', 'Thric'],
    ['filtro', 'Thric'],
    ['aplicar', 'Svent'],
    ['ocultar', 'Bret'],
    ['mostrar', 'Vorel'],
    ['limpiar', 'Zek'],
    ['precio', 'aurix'],
    ['precios', 'aurix'],
    ['ciudad', 'Draco-gah'],
    ['barrio', 'clax'],
    ['mapa', 'lore-parf'],
    ['cerrar', 'Bret'],
    ['guardar', 'Pothoc'],
    ['cancelar', 'Xek'],
    ['aceptar', 'Svent'],
    ['cuenta', 'aun'],
    ['gratis', 'xek aurix'],
    ['anuncio', 'iokh'],
    ['anuncios', 'iokhir'],
    ['piso', 'gah'],
    ['pisos', 'gahir'],
    ['casa', 'gah'],
    ['alquiler', 'oma-korth'],
    ['venta', 'oma'],
    ['hola', 'Svent wux'],
    ['gracias', 'Heka aun'],
    ['sí', 'Svent'],
    ['no', 'Xek'],
    ['más', 'dar'],
    ['menos', 'pîn'],
    ['ver', 'Vorel'],
    ['nuevo', 'vargach'],
    ['nueva', 'vargach'],
    ['todos', 'yth'],
    ['todas', 'yth'],
    ['cargando', 'Heka...'],
  ],
  words: {
    el: 'ir', la: 'ir', los: 'ir', las: 'ir', un: 'qel', una: 'qel',
    y: 'uth', o: 'su', en: 'ir', de: 'do', del: 'do', con: 'uth',
    sin: 'xek', para: 'an', por: 'o', mi: 'wux', tu: 'wux',
    dragón: 'darastrix', oro: 'aurix', magia: 'heka', fuego: 'ix',
    bueno: 'svern', bien: 'svern', mal: 'vargach', idioma: 'iokharic',
    idiomas: 'iokharic', día: 'aur', saber: 'lore', aquí: 'ir-gah',
  },
};

const GALLIFREYAN_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', '◎ Vorel Vortex ◎'],
    ['ver fotos reales', '◎ Lens Bona ◎'],
    ['sin ascensor', '⊘ Tardis-Lift'],
    ['con ascensor', '◎ Tardis-Lift'],
    ['no tiene ascensor', '⊘ Tardis-Lift'],
    ['ya he contactado', '◎ Signal Sent ◎'],
    ['no me interesa', '⊘ Reverse Polarity'],
    ['todavía no has contactado', '⊘ Pending Signal'],
    ['mensajes enviados', '◎ Transmissions ◎'],
    ['ver descripción', '◎ Read Timeline'],
    ['agendar visita', '◎ Set Coordinates'],
    ['comprar este contacto', '◎ Lock Signal'],
    ['añadir al carrito', '◎ Add to TARDIS'],
    ['limpiar filtros', '⊘ Reset Vortex'],
    ['aplicar filtros', '◎ Allons-y!'],
    ['ocultar filtros', '⊘ Perception Filter'],
    ['mostrar filtros', '◎ Reveal Grid'],
    ['filtros de búsqueda', '◎ Vortex Filters'],
    ['crear cuenta', '◎ Regenerate ID'],
    ['iniciar sesión', '◎ Enter TARDIS'],
    ['cerrar sesión', '⊘ Seal Door'],
    ['mi cuenta', '◎ My Timeline'],
    ['ver ofertas', '◎ Time Deals'],
    ['seleccionar idioma', '◎ Gallifreyan Circle'],
    ['precio medio', '◎ Mean Artron'],
    ['más barato', '◎ Low Artron'],
    ['más caro', '◎ High Artron'],
    ['sigue disponible', '◎ Active Node'],
    ['no disponible', '⊘ Time-Locked'],
    ['anuncio original', '◎ Prime Node'],
    ['todos los idiomas', '◎ Universal Matrix'],
    ['español (original)', '◎ ES Prime'],
    ['¡aquí solo verás particulares!', '◎ Allons-y! Solo Time Lords!'],
    ['aquí solo verás particulares', '◎ Solo Time Lords'],
    ['guías premium', '◎ Rassilon Matrix'],
    ['habitaciones', '◎ Chambers'],
    ['habitación', '◎ Chamber'],
    ['baños', '◎ Wash-Pods'],
    ['baño', '◎ Wash-Pod'],
    ['propietario/a', '◎ Time Lord'],
    ['propietario', '◎ Time Lord'],
    ['propietaria', '◎ Time Lady'],
    ['particulares', '◎ Citizens'],
    ['particular', '◎ Citizen'],
    ['ascensor', '◎ Lift'],
    ['disponible', '◎ Active'],
    ['alquilado', '⊘ Time-Locked'],
    ['contactar', '◎ Signal'],
    ['contacto', '◎ Signal'],
    ['contactos', '◎ Signals'],
    ['chatear', '◎ Comms'],
    ['favoritos', '◎ Star-Nodes'],
    ['favorito', '◎ Star-Node'],
    ['comprar', '◎ Acquire'],
    ['ofertas', '◎ Anomalies'],
    ['buscar', '◎ Scan'],
    ['tienda', '◎ Citadel'],
    ['ayuda', '◎ Matrix'],
    ['entrar', '◎ Allons-y'],
    ['salir', '⊘ Depart'],
    ['filtros', '◎ Rings'],
    ['filtro', '◎ Ring'],
    ['aplicar', '◎ Engage'],
    ['ocultar', '⊘ Cloaked'],
    ['mostrar', '◎ Reveal'],
    ['limpiar', '⊘ Reset'],
    ['precio', '◎ Artron'],
    ['precios', '◎ Artron'],
    ['ciudad', '◎ Arcadia'],
    ['barrio', '◎ Sector'],
    ['mapa', '◎ Star-Map'],
    ['cerrar', '⊘ Seal'],
    ['guardar', '◎ Anchor'],
    ['cancelar', '⊘ Abort'],
    ['aceptar', '◎ Geronimo'],
    ['cuenta', '◎ Timeline'],
    ['gratis', '◎ Zero Artron'],
    ['anuncio', '◎ Node'],
    ['anuncios', '◎ Nodes'],
    ['piso', '◎ Deck'],
    ['pisos', '◎ Decks'],
    ['casa', '◎ Citadel'],
    ['alquiler', '◎ Lease-Cycle'],
    ['venta', '◎ Transfer'],
    ['hola', '◎ Allons-y!'],
    ['gracias', '◎ Geronimo!'],
    ['sí', '◎ Yes'],
    ['no', '⊘ No'],
    ['más', '◎ +'],
    ['menos', '◎ −'],
    ['ver', '◎ Observe'],
    ['nuevo', '◎ Regenerated'],
    ['nueva', '◎ Regenerated'],
    ['todos', '◎ Omni'],
    ['todas', '◎ Omni'],
    ['cargando', '◎ Swirling...'],
  ],
  words: {
    el: '○', la: '○', los: '◎', las: '◎', un: '○', una: '○',
    y: '•', o: '⊘', en: '◎', de: '·', del: '·', con: '⊕',
    sin: '⊘', para: '→', por: '↔', tiempo: 'Vortex', espacio: 'Kasterborous',
    bueno: 'Fantastic', bien: 'Brilliant', idioma: 'Matrix', idiomas: 'Matrix',
  },
};

const NADSAT_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Vídy el full radosty'],
    ['ver fotos reales', 'Vídy real fotos'],
    ['sin ascensor', 'no lift-o'],
    ['con ascensor', 'con lift-o'],
    ['no tiene ascensor', 'no hay lift-o, oh my brothers'],
    ['ya he contactado', 'Ya govorit, droog'],
    ['no me interesa', 'No joroshó para mí'],
    ['todavía no has contactado', 'Sin govorit todavía'],
    ['mensajes enviados', 'slovo enviados'],
    ['ver descripción', 'Vídy el slovo'],
    ['agendar visita', 'Go a vídy el domy'],
    ['comprar este contacto', 'Kúsh este slovo'],
    ['añadir al carrito', 'Meter al carrito, droog'],
    ['limpiar filtros', 'Chisty filtros'],
    ['aplicar filtros', 'Sdelay filtros'],
    ['ocultar filtros', 'Skryt filtros'],
    ['mostrar filtros', 'Vídy filtros'],
    ['filtros de búsqueda', 'filtros de skorry'],
    ['crear cuenta', 'Crear cuenta, droog'],
    ['iniciar sesión', 'Entrar, droog'],
    ['cerrar sesión', 'Salir, droog'],
    ['mi cuenta', 'mi akkount'],
    ['ver ofertas', 'Vídy joroshó ofertas'],
    ['seleccionar idioma', 'Elegir Nadsat'],
    ['precio medio', 'deng medio'],
    ['más barato', 'malo deng'],
    ['más caro', 'bolshoy deng'],
    ['sigue disponible', 'joroshó y ready'],
    ['no disponible', 'no ready, droog'],
    ['anuncio original', 'real domy-nota'],
    ['todos los idiomas', 'all slovos'],
    ['español (original)', 'ES real'],
    ['¡aquí solo verás particulares!', '¡Real joroshó! ¡Solo chéloveks!'],
    ['aquí solo verás particulares', 'Solo chéloveks'],
    ['guías premium', 'Joroshó Guides'],
    ['habitaciones', 'kómnatas'],
    ['habitación', 'kómnata'],
    ['baños', 'vannas'],
    ['baño', 'vanna'],
    ['propietario/a', 'Chélovek/Dama'],
    ['propietario', 'Chélovek'],
    ['propietaria', 'Devotchka'],
    ['particulares', 'chéloveks'],
    ['particular', 'chélovek'],
    ['ascensor', 'lift-o'],
    ['disponible', 'joroshó'],
    ['alquilado', 'gone'],
    ['contactar', 'govorit'],
    ['contacto', 'govorit'],
    ['contactos', 'govorits'],
    ['chatear', 'govorit'],
    ['favoritos', 'real droogs'],
    ['favorito', 'droog'],
    ['comprar', 'kúsh'],
    ['ofertas', 'joroshó deals'],
    ['buscar', 'Vídy'],
    ['tienda', 'Korova Shop'],
    ['ayuda', 'Pomosch'],
    ['entrar', 'In-go'],
    ['salir', 'Out-go'],
    ['filtros', 'Filtros'],
    ['filtro', 'Filtro'],
    ['aplicar', 'Sdelay'],
    ['ocultar', 'Skryt'],
    ['mostrar', 'Vídy'],
    ['limpiar', 'Chisty'],
    ['precio', 'deng'],
    ['precios', 'deng'],
    ['ciudad', 'gorod'],
    ['barrio', 'sector'],
    ['mapa', 'karta'],
    ['cerrar', 'Zakryt'],
    ['guardar', 'Kepa'],
    ['cancelar', 'Nyet'],
    ['aceptar', 'Joroshó'],
    ['cuenta', 'akkount'],
    ['gratis', 'sin deng'],
    ['anuncio', 'domy-nota'],
    ['anuncios', 'domy-notas'],
    ['piso', 'domy'],
    ['pisos', 'domys'],
    ['casa', 'domy'],
    ['alquiler', 'rent-o'],
    ['venta', 'kúsh'],
    ['hola', 'Oh my droog!'],
    ['gracias', 'Real joroshó!'],
    ['sí', 'Da'],
    ['no', 'Nyet'],
    ['más', 'bolshoy'],
    ['menos', 'malo'],
    ['ver', 'Vídy'],
    ['nuevo', 'fresh-o'],
    ['nueva', 'fresh-o'],
    ['todos', 'all'],
    ['todas', 'all'],
    ['cargando', 'Skorry...'],
  ],
  words: {
    amigo: 'droog', amigos: 'droogs', bueno: 'joroshó', bien: 'joroshó',
    mal: 'plott', dinero: 'deng', leche: 'moloko', palabra: 'slovo',
    palabras: 'slovos', hombre: 'chélovek', chica: 'devotchka', ojos: 'glazzies',
    hablar: 'govorit', rápido: 'skorry', grande: 'bolshoy', pequeño: 'malo',
    todo: 'all', feliz: 'radosty', idioma: 'slovo', idiomas: 'slovos',
    día: 'deng-sol', noche: 'noch', mensaje: 'slovo', mensajes: 'slovos',
  },
};

const SIMLISH_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Shibby blooz!'],
    ['ver fotos reales', 'Groob lens!'],
    ['sin ascensor', 'no-bop lift'],
    ['con ascensor', 'bop lift!'],
    ['no tiene ascensor', 'no-bop lift!'],
    ['ya he contactado', 'Sul sul! Blarfy!'],
    ['no me interesa', 'Meecho no!'],
    ['todavía no has contactado', 'No blarfy yet!'],
    ['mensajes enviados', 'plumbob mail!'],
    ['ver descripción', 'Ooboo blurb'],
    ['agendar visita', 'Go-go plumbob'],
    ['comprar este contacto', 'Simoleon blarfy'],
    ['añadir al carrito', 'Jiboo carto!'],
    ['limpiar filtros', 'Zibby clear'],
    ['aplicar filtros', 'Gerbit!'],
    ['ocultar filtros', 'Fretishay hide'],
    ['mostrar filtros', 'Litzergam!'],
    ['filtros de búsqueda', 'zibby filters'],
    ['crear cuenta', 'Nooboo Sim!'],
    ['iniciar sesión', 'Sul sul!'],
    ['cerrar sesión', 'Dag dag!'],
    ['mi cuenta', 'My Plumbob'],
    ['ver ofertas', 'Simoleon deals!'],
    ['seleccionar idioma', 'Simlish Talk!'],
    ['precio medio', 'mid §'],
    ['más barato', 'low §!'],
    ['más caro', 'big §!'],
    ['sigue disponible', 'Green plumbob!'],
    ['no disponible', 'Red plumbob!'],
    ['anuncio original', 'RealSim'],
    ['todos los idiomas', 'All Simlish'],
    ['español (original)', 'ES Sim'],
    ['¡aquí solo verás particulares!', 'Sul sul! Solo Sim-owners!'],
    ['aquí solo verás particulares', 'Solo Sim-owners'],
    ['guías premium', 'Super Sim Guides'],
    ['habitaciones', 'snoozos'],
    ['habitación', 'snoozo'],
    ['baños', 'blub-rooms'],
    ['baño', 'blub-room'],
    ['propietario/a', 'Big Sim'],
    ['propietario', 'Big Sim'],
    ['propietaria', 'Big Sim'],
    ['particulares', 'Sim-owners'],
    ['particular', 'Sim-owner'],
    ['ascensor', 'bop-lift'],
    ['disponible', 'Shibby!'],
    ['alquilado', 'Dag-dag'],
    ['contactar', 'Blarfy'],
    ['contacto', 'Blarfy'],
    ['contactos', 'Blarfies'],
    ['chatear', 'Gabba'],
    ['favoritos', 'Wub-wubs'],
    ['favorito', 'Wub-wub'],
    ['comprar', 'Kachoo'],
    ['ofertas', 'Sim-deals'],
    ['buscar', 'Cummuns'],
    ['tienda', 'SimMart'],
    ['ayuda', 'Ooboo!'],
    ['entrar', 'Sul sul!'],
    ['salir', 'Dag dag!'],
    ['filtros', 'Zibby'],
    ['filtro', 'Zibby'],
    ['aplicar', 'Gerbit!'],
    ['ocultar', 'Hide-o'],
    ['mostrar', 'Show-o'],
    ['limpiar', 'Swipe-o'],
    ['precio', '§'],
    ['precios', '§'],
    ['ciudad', 'SimCity'],
    ['barrio', 'Lot'],
    ['mapa', 'SimMap'],
    ['cerrar', 'Dag dag'],
    ['guardar', 'Plumbob!'],
    ['cancelar', 'Narf'],
    ['aceptar', 'Vadish!'],
    ['cuenta', 'Plumbob'],
    ['gratis', 'Free §!'],
    ['anuncio', 'Lot-ad'],
    ['anuncios', 'Lot-ads'],
    ['piso', 'Domo'],
    ['pisos', 'Domos'],
    ['casa', 'Lot'],
    ['alquiler', 'Rent-o'],
    ['venta', 'Kachoo'],
    ['hola', 'Sul sul!'],
    ['gracias', 'Vadish!'],
    ['sí', 'Ooboo!'],
    ['no', 'Narf'],
    ['más', 'Moo'],
    ['menos', 'Loo'],
    ['ver', 'Litz'],
    ['nuevo', 'Shiny'],
    ['nueva', 'Shiny'],
    ['todos', 'All-o'],
    ['todas', 'All-o'],
    ['cargando', 'Reticulating splines...'],
  ],
  words: {
    bien: 'shibby', bueno: 'shibby', dinero: 'Simoleons', bebé: 'nooboo',
    amor: 'wub', agua: 'blub', comida: 'choba', perro: 'dog', gato: 'meow',
    día: 'sun-o', noche: 'zZz', idioma: 'Simlish', idiomas: 'Simlish',
    mensaje: 'gabba', mensajes: 'gabbas', amigo: 'fren', amigos: 'frens',
  },
};

const LOJBAN_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'viska loi mulno pluta'],
    ['ver fotos reales', 'viska loi fatci pixra'],
    ['sin ascensor', 'na se larcu gapru'],
    ['con ascensor', 'se larcu gapru'],
    ['no tiene ascensor', 'na ponse lo gapru'],
    ['ya he contactado', 'mi pu tavla'],
    ['no me interesa', 'mi na cinmo'],
    ['todavía no has contactado', 'na pu tavla'],
    ['mensajes enviados', 'loi pu mrilu notci'],
    ['ver descripción', 'viska lo skicu'],
    ['agendar visita', 'platu lo vitke'],
    ['comprar este contacto', 'vecnu lo ti tavla'],
    ['añadir al carrito', 'jmina loi zdani'],
    ['limpiar filtros', 'lumci loi klesi'],
    ['aplicar filtros', 'pilno loi klesi'],
    ['ocultar filtros', 'mipri loi klesi'],
    ['mostrar filtros', 'jarco loi klesi'],
    ['filtros de búsqueda', 'loi klesi be lo sisku'],
    ['crear cuenta', 'zbasu lo jaspu'],
    ['iniciar sesión', 'nerkla'],
    ['cerrar sesión', 'bartu'],
    ['mi cuenta', 'lo mi jaspu'],
    ['ver ofertas', 'viska loi jdima'],
    ['seleccionar idioma', 'cuxna lo bangu'],
    ['precio medio', 'cnano jdima'],
    ['más barato', 'mleca jdima'],
    ['más caro', 'zmadu jdima'],
    ['sigue disponible', 'ca ka’e pilno'],
    ['no disponible', 'na ka’e pilno'],
    ['anuncio original', 'cfari notci'],
    ['todos los idiomas', 'ro lo bangu'],
    ['español (original)', 'ES cfari'],
    ['¡aquí solo verás particulares!', 'coi! po’o lo se zdani prenu!'],
    ['aquí solo verás particulares', 'po’o lo se zdani prenu'],
    ['guías premium', 'banli sidju'],
    ['habitaciones', 'loi kumfa'],
    ['habitación', 'kumfa'],
    ['baños', 'loi lumci kumfa'],
    ['baño', 'lumci kumfa'],
    ['propietario/a', 'ponse'],
    ['propietario', 'ponse'],
    ['propietaria', 'ponse'],
    ['particulares', 'prenu'],
    ['particular', 'prenu'],
    ['ascensor', 'gapru'],
    ['disponible', 'ka’e pilno'],
    ['alquilado', 'pu canja'],
    ['contactar', 'tavla'],
    ['contacto', 'tavla'],
    ['contactos', 'loi tavla'],
    ['chatear', 'casnu'],
    ['favoritos', 'nelci'],
    ['favorito', 'nelci'],
    ['comprar', 'te vecnu'],
    ['ofertas', 'loi jdima'],
    ['buscar', 'Sisku'],
    ['tienda', 'Zarci'],
    ['ayuda', 'Sidju'],
    ['entrar', 'Nerkla'],
    ['salir', 'Bartu'],
    ['filtros', 'Klesi'],
    ['filtro', 'Klesi'],
    ['aplicar', 'Pilno'],
    ['ocultar', 'Mipri'],
    ['mostrar', 'Jarco'],
    ['limpiar', 'Lumci'],
    ['precio', 'jdima'],
    ['precios', 'loi jdima'],
    ['ciudad', 'tcadu'],
    ['barrio', 'stuzi'],
    ['mapa', 'cartu'],
    ['cerrar', 'Ga’org'],
    ['guardar', 'Rekom'],
    ['cancelar', 'Sisti'],
    ['aceptar', 'Curmi'],
    ['cuenta', 'jaspu'],
    ['gratis', 'no jdima'],
    ['anuncio', 'notci'],
    ['anuncios', 'loi notci'],
    ['piso', 'zdani'],
    ['pisos', 'loi zdani'],
    ['casa', 'zdani'],
    ['alquiler', 'terbe’i'],
    ['venta', 'vecnu'],
    ['hola', 'coi'],
    ['gracias', 'ki’e'],
    ['sí', 'go’i'],
    ['no', 'na go’i'],
    ['más', 'zmadu'],
    ['menos', 'mleca'],
    ['ver', 'viska'],
    ['nuevo', 'cnino'],
    ['nueva', 'cnino'],
    ['todos', 'ro'],
    ['todas', 'ro'],
    ['cargando', 'jmina...'],
  ],
  words: {
    el: 'lo', la: 'lo', los: 'loi', las: 'loi', un: 'pa', una: 'pa',
    y: 'e', o: 'a', en: 'ne’i', de: 'be', del: 'be', con: 'kansan',
    sin: 'na’e', para: 'tezu’e', por: 'ri’a', mi: 'mi', tu: 'do',
    casa: 'zdani', cuarto: 'kumfa', dinero: 'jdini', idioma: 'bangu',
    idiomas: 'bangu', bueno: 'xamgu', bien: 'xamgu', mal: 'xlali',
    persona: 'prenu', amigo: 'pendo', día: 'djedi', mensaje: 'notci',
  },
};

const OLD_NORSE_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Sjá alla leið'],
    ['ver fotos reales', 'Sjá sannar myndir'],
    ['sin ascensor', 'án lyftu'],
    ['con ascensor', 'með lyftu'],
    ['no tiene ascensor', 'hefir eigi lyftu'],
    ['ya he contactado', 'Ek hefi mælt'],
    ['no me interesa', 'Eigi lystir mik'],
    ['todavía no has contactado', 'Eigi hefir mælt'],
    ['mensajes enviados', 'send bréf'],
    ['ver descripción', 'Sjá sǫgu'],
    ['agendar visita', 'Skipa fund'],
    ['comprar este contacto', 'Kaupa þenna fund'],
    ['añadir al carrito', 'Leggja í vagn'],
    ['limpiar filtros', 'Hreinsa val'],
    ['aplicar filtros', 'Nýta val'],
    ['ocultar filtros', 'Fela val'],
    ['mostrar filtros', 'Sýna val'],
    ['filtros de búsqueda', 'val leitar'],
    ['crear cuenta', 'Gera reikning'],
    ['iniciar sesión', 'Ganga inn'],
    ['cerrar sesión', 'Fara út'],
    ['mi cuenta', 'minn reikningr'],
    ['ver ofertas', 'Sjá boð'],
    ['seleccionar idioma', 'Kjós tungu'],
    ['precio medio', 'meðalverð'],
    ['más barato', 'minna verð'],
    ['más caro', 'meira verð'],
    ['sigue disponible', 'er laust'],
    ['no disponible', 'eigi laust'],
    ['anuncio original', 'forn boðskapr'],
    ['todos los idiomas', 'allar tungur'],
    ['español (original)', 'ES forn'],
    ['¡aquí solo verás particulares!', 'Heill! Einir eigendr hér!'],
    ['aquí solo verás particulares', 'Einir eigendr'],
    ['guías premium', 'Góðar Leiðir'],
    ['habitaciones', 'herbergi'],
    ['habitación', 'herbergi'],
    ['baños', 'baðstofur'],
    ['baño', 'baðstofa'],
    ['propietario/a', 'Eigandi'],
    ['propietario', 'Eigandi'],
    ['propietaria', 'Eigi-kona'],
    ['particulares', 'eigendr'],
    ['particular', 'eigandi'],
    ['ascensor', 'lyfta'],
    ['disponible', 'laust'],
    ['alquilado', 'leigt'],
    ['contactar', 'mæla'],
    ['contacto', 'fundr'],
    ['contactos', 'fundir'],
    ['chatear', 'tala'],
    ['favoritos', 'kærir'],
    ['favorito', 'kærr'],
    ['comprar', 'kaupa'],
    ['ofertas', 'boð'],
    ['buscar', 'Leita'],
    ['tienda', 'Kaupstaðr'],
    ['ayuda', 'Hjálp'],
    ['entrar', 'Ganga inn'],
    ['salir', 'Fara út'],
    ['filtros', 'Val'],
    ['filtro', 'Val'],
    ['aplicar', 'Nýta'],
    ['ocultar', 'Fela'],
    ['mostrar', 'Sýna'],
    ['limpiar', 'Hreinsa'],
    ['precio', 'verð'],
    ['precios', 'verð'],
    ['ciudad', 'borg'],
    ['barrio', 'hverfi'],
    ['mapa', 'landkort'],
    ['cerrar', 'Loka'],
    ['guardar', 'Geyma'],
    ['cancelar', 'Hætta'],
    ['aceptar', 'Játa'],
    ['cuenta', 'reikningr'],
    ['gratis', 'verðlaust'],
    ['anuncio', 'boð'],
    ['anuncios', 'boð'],
    ['piso', 'hús'],
    ['pisos', 'hús'],
    ['casa', 'hús'],
    ['alquiler', 'leiga'],
    ['venta', 'sala'],
    ['hola', 'Heill'],
    ['gracias', 'Þökk'],
    ['sí', 'Já'],
    ['no', 'Eigi'],
    ['más', 'meira'],
    ['menos', 'minna'],
    ['ver', 'Sjá'],
    ['nuevo', 'nýr'],
    ['nueva', 'ný'],
    ['todos', 'allir'],
    ['todas', 'allar'],
    ['cargando', 'Bíðr...'],
  ],
  words: {
    el: 'sá', la: 'sú', los: 'þeir', las: 'þær', un: 'einn', una: 'ein',
    y: 'ok', o: 'eða', en: 'í', de: 'af', del: 'af', con: 'með',
    sin: 'án', para: 'til', por: 'fyrir', mi: 'minn', tu: 'þinn',
    amigo: 'vinr', amigos: 'vinir', bueno: 'góðr', bien: 'vel', mal: 'illr',
    día: 'dagr', noche: 'nótt', idioma: 'tunga', idiomas: 'tungur',
    mensaje: 'bréf', mensajes: 'bréf', aquí: 'hér', ahora: 'nú',
    dinero: 'fé', oro: 'gull', camino: 'leið', paz: 'friðr',
  },
};

const IDO_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Videz kompleta turo'],
    ['ver fotos reales', 'Videz reala fotografuri'],
    ['sin ascensor', 'sen elevadoro'],
    ['con ascensor', 'kun elevadoro'],
    ['no tiene ascensor', 'ne havas elevadoro'],
    ['ya he contactado', 'Me ja kontaktis'],
    ['no me interesa', 'Ne interesas me'],
    ['todavía no has contactado', 'Vu ankore ne kontaktis'],
    ['mensajes enviados', 'sendita mesaji'],
    ['ver descripción', 'Videz deskripto'],
    ['agendar visita', 'Fixigar vizito'],
    ['comprar este contacto', 'Komprar ca kontakto'],
    ['añadir al carrito', 'Adjuntar a kareto'],
    ['limpiar filtros', 'Netigar filtrili'],
    ['aplicar filtros', 'Aplikar filtrili'],
    ['ocultar filtros', 'Celar filtrili'],
    ['mostrar filtros', 'Montrar filtrili'],
    ['filtros de búsqueda', 'serchofiltrili'],
    ['crear cuenta', 'Krear konto'],
    ['iniciar sesión', 'Enirar'],
    ['cerrar sesión', 'Ek-irar'],
    ['mi cuenta', 'mea konto'],
    ['ver ofertas', 'Videz ofri'],
    ['seleccionar idioma', 'Selektar linguo'],
    ['precio medio', 'mezavalora preco'],
    ['más barato', 'plu chipa'],
    ['más caro', 'plu chera'],
    ['sigue disponible', 'ankore disponebla'],
    ['no disponible', 'ne disponebla'],
    ['anuncio original', 'originala anuncajo'],
    ['todos los idiomas', 'omna lingui'],
    ['español (original)', 'ES originala'],
    ['¡aquí solo verás particulares!', 'Hike nur privata proprietanti!'],
    ['aquí solo verás particulares', 'Hike nur privata proprietanti'],
    ['guías premium', 'Premium Guidi'],
    ['habitaciones', 'chambri'],
    ['habitación', 'chambro'],
    ['baños', 'balneyi'],
    ['baño', 'balneyo'],
    ['propietario/a', 'Proprietanto'],
    ['propietario', 'Proprietanto'],
    ['propietaria', 'Proprietantino'],
    ['particulares', 'privati'],
    ['particular', 'privato'],
    ['ascensor', 'elevadoro'],
    ['disponible', 'disponebla'],
    ['alquilado', 'lokacita'],
    ['contactar', 'kontaktar'],
    ['contacto', 'kontakto'],
    ['contactos', 'kontakti'],
    ['chatear', 'konversar'],
    ['favoritos', 'favorati'],
    ['favorito', 'favorato'],
    ['comprar', 'komprar'],
    ['ofertas', 'ofri'],
    ['buscar', 'Serchar'],
    ['tienda', 'Butiko'],
    ['ayuda', 'Helpo'],
    ['entrar', 'Enirar'],
    ['salir', 'Ekirar'],
    ['filtros', 'Filtrili'],
    ['filtro', 'Filtrilo'],
    ['aplicar', 'Aplikar'],
    ['ocultar', 'Celar'],
    ['mostrar', 'Montrar'],
    ['limpiar', 'Netigar'],
    ['precio', 'preco'],
    ['precios', 'preci'],
    ['ciudad', 'urbo'],
    ['barrio', 'quartero'],
    ['mapa', 'mapo'],
    ['cerrar', 'Klozar'],
    ['guardar', 'Konservar'],
    ['cancelar', 'Nuligar'],
    ['aceptar', 'Aceptar'],
    ['cuenta', 'konto'],
    ['gratis', 'gratuita'],
    ['anuncio', 'anuncajo'],
    ['anuncios', 'anuncaji'],
    ['piso', 'apartamento'],
    ['pisos', 'apartamenti'],
    ['casa', 'domo'],
    ['alquiler', 'lokaco'],
    ['venta', 'vendo'],
    ['hola', 'Saluto'],
    ['gracias', 'Danko'],
    ['sí', 'Yes'],
    ['no', 'No'],
    ['más', 'plu'],
    ['menos', 'min'],
    ['ver', 'Videz'],
    ['nuevo', 'nova'],
    ['nueva', 'nova'],
    ['todos', 'omna'],
    ['todas', 'omna'],
    ['cargando', 'Karganta...'],
  ],
  words: {
    el: 'la', la: 'la', los: 'la', las: 'la', un: 'una', una: 'una',
    y: 'e', o: 'o', en: 'en', de: 'di', del: 'di la', con: 'kun',
    sin: 'sen', para: 'por', por: 'per', mi: 'mea', tu: 'tua',
    bueno: 'bona', bien: 'bone', mal: 'male', día: 'dio', noche: 'nokto',
    idioma: 'linguo', idiomas: 'lingui', mensaje: 'mesajo', mensajes: 'mesaji',
    aquí: 'hike', ahora: 'nun', dinero: 'pekunio', amigo: 'amiko',
  },
};

const INTERLINGUA_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Vider percurso complete'],
    ['ver fotos reales', 'Vider photos real'],
    ['sin ascensor', 'sin ascensor'],
    ['con ascensor', 'con ascensor'],
    ['no tiene ascensor', 'non ha ascensor'],
    ['ya he contactado', 'Io ja ha contactate'],
    ['no me interesa', 'Non me interessa'],
    ['todavía no has contactado', 'Tu non ha ancora contactate'],
    ['mensajes enviados', 'messages inviate'],
    ['ver descripción', 'Vider description'],
    ['agendar visita', 'Programmar visita'],
    ['comprar este contacto', 'Comprar iste contacto'],
    ['añadir al carrito', 'Adder al carretto'],
    ['limpiar filtros', 'Purgar filtros'],
    ['aplicar filtros', 'Applicar filtros'],
    ['ocultar filtros', 'Celar filtros'],
    ['mostrar filtros', 'Monstrar filtros'],
    ['filtros de búsqueda', 'filtros de cerca'],
    ['crear cuenta', 'Crear conto'],
    ['iniciar sesión', 'Initiar session'],
    ['cerrar sesión', 'Clauder session'],
    ['mi cuenta', 'mi conto'],
    ['ver ofertas', 'Vider offertas'],
    ['seleccionar idioma', 'Selectionar lingua'],
    ['precio medio', 'pretio medie'],
    ['más barato', 'plus economic'],
    ['más caro', 'plus car'],
    ['sigue disponible', 'resta disponibile'],
    ['no disponible', 'non disponibile'],
    ['anuncio original', 'annuncio original'],
    ['todos los idiomas', 'tote le linguas'],
    ['español (original)', 'ES original'],
    ['¡aquí solo verás particulares!', 'Ci solo proprietarios private!'],
    ['aquí solo verás particulares', 'Ci solo proprietarios private'],
    ['guías premium', 'Guidas Premium'],
    ['habitaciones', 'cameras'],
    ['habitación', 'camera'],
    ['baños', 'banios'],
    ['baño', 'banio'],
    ['propietario/a', 'Proprietario'],
    ['propietario', 'Proprietario'],
    ['propietaria', 'Proprietaria'],
    ['particulares', 'privatos'],
    ['particular', 'privato'],
    ['ascensor', 'ascensor'],
    ['disponible', 'disponibile'],
    ['alquilado', 'locate'],
    ['contactar', 'contactar'],
    ['contacto', 'contacto'],
    ['contactos', 'contactos'],
    ['chatear', 'conversar'],
    ['favoritos', 'favoritos'],
    ['favorito', 'favorito'],
    ['comprar', 'comprar'],
    ['ofertas', 'offertas'],
    ['buscar', 'Cercar'],
    ['tienda', 'Boteca'],
    ['ayuda', 'Adjuta'],
    ['entrar', 'Entrar'],
    ['salir', 'Exir'],
    ['filtros', 'Filtros'],
    ['filtro', 'Filtro'],
    ['aplicar', 'Applicar'],
    ['ocultar', 'Celar'],
    ['mostrar', 'Monstrar'],
    ['limpiar', 'Purgar'],
    ['precio', 'pretio'],
    ['precios', 'pretios'],
    ['ciudad', 'citate'],
    ['barrio', 'quartiero'],
    ['mapa', 'mappa'],
    ['cerrar', 'Clauder'],
    ['guardar', 'Salveguardar'],
    ['cancelar', 'Cancellar'],
    ['aceptar', 'Acceptar'],
    ['cuenta', 'conto'],
    ['gratis', 'gratuit'],
    ['anuncio', 'annuncio'],
    ['anuncios', 'annuncios'],
    ['piso', 'appartamento'],
    ['pisos', 'appartamentos'],
    ['casa', 'domo'],
    ['alquiler', 'location'],
    ['venta', 'vendita'],
    ['hola', 'Salve'],
    ['gracias', 'Gratias'],
    ['sí', 'Si'],
    ['no', 'Non'],
    ['más', 'plus'],
    ['menos', 'minus'],
    ['ver', 'Vider'],
    ['nuevo', 'nove'],
    ['nueva', 'nove'],
    ['todos', 'tote'],
    ['todas', 'tote'],
    ['cargando', 'Cargante...'],
  ],
  words: {
    el: 'le', la: 'le', los: 'le', las: 'le', un: 'un', una: 'un',
    y: 'e', o: 'o', en: 'in', de: 'de', del: 'del', con: 'con',
    sin: 'sin', para: 'pro', por: 'per', mi: 'mi', tu: 'tu',
    bueno: 'bon', bien: 'ben', mal: 'mal', día: 'die', noche: 'nocte',
    idioma: 'lingua', idiomas: 'linguas', mensaje: 'message', mensajes: 'messages',
    aquí: 'ci', ahora: 'nunc', dinero: 'moneta', amigo: 'amico',
  },
};

const TOKI_PONA_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'o lukin e nasin ale'],
    ['ver fotos reales', 'o lukin e sitelen lon'],
    ['sin ascensor', 'poki tawa sewi ala'],
    ['con ascensor', 'poki tawa sewi'],
    ['no tiene ascensor', 'poki tawa sewi li lon ala'],
    ['ya he contactado', 'mi toki pinimale'],
    ['no me interesa', 'ni li pona ala tawa mi'],
    ['todavía no has contactado', 'sina toki ala'],
    ['mensajes enviados', 'lipu toki pi pana'],
    ['ver descripción', 'o lukin e toki'],
    ['agendar visita', 'o toki e kama lukin'],
    ['comprar este contacto', 'o esun e toki ni'],
    ['añadir al carrito', 'o pana lon poki esun'],
    ['limpiar filtros', 'o weka e nasin lukin'],
    ['aplicar filtros', 'o kepeken nasin lukin'],
    ['ocultar filtros', 'o len e nasin lukin'],
    ['mostrar filtros', 'o pana e nasin lukin'],
    ['filtros de búsqueda', 'nasin lukin pi alasa'],
    ['crear cuenta', 'o pali e lipu jan'],
    ['iniciar sesión', 'o kama lon'],
    ['cerrar sesión', 'o tawa weka'],
    ['mi cuenta', 'lipu jan mi'],
    ['ver ofertas', 'o lukin e esun pona'],
    ['seleccionar idioma', 'o toki pona e toki'],
    ['precio medio', 'mani insa'],
    ['más barato', 'mani lili'],
    ['más caro', 'mani suli'],
    ['sigue disponible', 'li lon'],
    ['no disponible', 'li lon ala'],
    ['anuncio original', 'lipu nanpa wan'],
    ['todos los idiomas', 'toki ale'],
    ['español (original)', 'ES lon'],
    ['¡aquí solo verás particulares!', 'toki! jan tomo taso!'],
    ['aquí solo verás particulares', 'jan tomo taso'],
    ['guías premium', 'lipu nasin suli'],
    ['habitaciones', 'tomo lili'],
    ['habitación', 'tomo lili'],
    ['baños', 'tomo telo'],
    ['baño', 'tomo telo'],
    ['propietario/a', 'jan tomo'],
    ['propietario', 'jan tomo'],
    ['propietaria', 'jan tomo'],
    ['particulares', 'jan tomo'],
    ['particular', 'jan tomo'],
    ['ascensor', 'poki sewi'],
    ['disponible', 'lon'],
    ['alquilado', 'pini'],
    ['contactar', 'toki'],
    ['contacto', 'toki'],
    ['contactos', 'toki'],
    ['chatear', 'toki'],
    ['favoritos', 'pona mute'],
    ['favorito', 'pona mute'],
    ['comprar', 'esun'],
    ['ofertas', 'esun pona'],
    ['buscar', 'Alasa'],
    ['tienda', 'Tomo esun'],
    ['ayuda', 'Pona'],
    ['entrar', 'Kama'],
    ['salir', 'We-ka'],
    ['filtros', 'Nasin'],
    ['filtro', 'Nasin'],
    ['aplicar', 'Pali'],
    ['ocultar', 'Len'],
    ['mostrar', 'Lukin'],
    ['limpiar', 'Weka'],
    ['precio', 'mani'],
    ['precios', 'mani'],
    ['ciudad', 'ma tomo'],
    ['barrio', 'ma lili'],
    ['mapa', 'sitelen ma'],
    ['cerrar', 'Pini'],
    ['guardar', 'Aweni'],
    ['cancelar', 'Ala'],
    ['aceptar', 'Pona'],
    ['cuenta', 'lipu jan'],
    ['gratis', 'mani ala'],
    ['anuncio', 'lipu'],
    ['anuncios', 'lipu'],
    ['piso', 'tomo'],
    ['pisos', 'tomo'],
    ['casa', 'tomo'],
    ['alquiler', 'mani tomo'],
    ['venta', 'esun'],
    ['hola', 'toki'],
    ['gracias', 'pona'],
    ['sí', 'lon'],
    ['no', 'ala'],
    ['más', 'mute'],
    ['menos', 'lili'],
    ['ver', 'Lukin'],
    ['nuevo', 'sin'],
    ['nueva', 'sin'],
    ['todos', 'ale'],
    ['todas', 'ale'],
    ['cargando', 'pali...'],
  ],
  words: {
    el: 'ni', la: 'ni', los: 'ni', las: 'ni', un: 'wan', una: 'wan',
    y: 'en', o: 'anu', en: 'lon', de: 'pi', del: 'pi', con: 'kepeken',
    sin: 'ala', para: 'tawa', por: 'tan', mi: 'mi', tu: 'sina',
    bueno: 'pona', bien: 'pona', mal: 'ike', día: 'suno', noche: 'pimeja',
    idioma: 'toki', idiomas: 'toki', agua: 'telo', persona: 'jan',
    casa: 'tomo', dinero: 'mani', amigo: 'jan pona', grande: 'suli',
    pequeño: 'lili', todo: 'ale', aquí: 'lon ni', ahora: 'tenpo ni',
  },
};

const VOLAPUK_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Logolöd tüpi lölik'],
    ['ver fotos reales', 'Logolöd fotogafis jenöfik'],
    ['sin ascensor', 'nen läsäd'],
    ['con ascensor', 'ko läsäd'],
    ['no tiene ascensor', 'no labon läsäd'],
    ['ya he contactado', 'Ya ekontaktöf'],
    ['no me interesa', 'No nitedon ob'],
    ['todavía no has contactado', 'No nog ekontaktol'],
    ['mensajes enviados', 'nuns esedöf'],
    ['ver descripción', 'Logolöd bepenami'],
    ['agendar visita', 'Plänolöd visiti'],
    ['comprar este contacto', 'Remolöd kontakti at'],
    ['añadir al carrito', 'Läükolöd in vab'],
    ['limpiar filtros', 'Klinükolöd filtis'],
    ['aplicar filtros', 'Gebölöd filtis'],
    ['ocultar filtros', 'Klämolöd filtis'],
    ['mostrar filtros', 'Jonolöd filtis'],
    ['filtros de búsqueda', 'filts süka'],
    ['crear cuenta', 'Jafolöd kali'],
    ['iniciar sesión', 'Nünükolöd'],
    ['cerrar sesión', 'Sefükolöd'],
    ['mi cuenta', 'kal obik'],
    ['ver ofertas', 'Logolöd lofis'],
    ['seleccionar idioma', 'Välolöd püki'],
    ['precio medio', 'suäm zenodik'],
    ['más barato', 'suäm smalik'],
    ['más caro', 'suäm gretik'],
    ['sigue disponible', 'blibon gebädik'],
    ['no disponible', 'no gebädik'],
    ['anuncio original', 'nun rigik'],
    ['todos los idiomas', 'püks valik'],
    ['español (original)', 'ES rigik'],
    ['¡aquí solo verás particulares!', 'Glidis! Pösodiks te!'],
    ['aquí solo verás particulares', 'Pösodiks te'],
    ['guías premium', 'Dukans Löpik'],
    ['habitaciones', 'cems'],
    ['habitación', 'cem'],
    ['baños', 'banacems'],
    ['baño', 'banacem'],
    ['propietario/a', 'Dalan'],
    ['propietario', 'Dalan'],
    ['propietaria', 'Jidal'],
    ['particulares', 'pösodiks'],
    ['particular', 'pösodik'],
    ['ascensor', 'läsäd'],
    ['disponible', 'gebädik'],
    ['alquilado', 'eködol'],
    ['contactar', 'kontaktön'],
    ['contacto', 'kontakt'],
    ['contactos', 'kontakts'],
    ['chatear', 'pükön'],
    ['favoritos', 'löfiks'],
    ['favorito', 'löfik'],
    ['comprar', 'remön'],
    ['ofertas', 'lofs'],
    ['buscar', 'Sükön'],
    ['tienda', 'Selidöp'],
    ['ayuda', 'Yuf'],
    ['entrar', 'Nün'],
    ['salir', 'Se'],
    ['filtros', 'Filts'],
    ['filtro', 'Filt'],
    ['aplicar', 'Gebön'],
    ['ocultar', 'Klämön'],
    ['mostrar', 'Jonön'],
    ['limpiar', 'Klinükön'],
    ['precio', 'suäm'],
    ['precios', 'suäms'],
    ['ciudad', 'zif'],
    ['barrio', 'top'],
    ['mapa', 'kaed'],
    ['cerrar', 'Färmükön'],
    ['guardar', 'Konsefön'],
    ['cancelar', 'Nolükön'],
    ['aceptar', 'Zetön'],
    ['cuenta', 'kal'],
    ['gratis', 'glatik'],
    ['anuncio', 'nun'],
    ['anuncios', 'nuns'],
    ['piso', 'dom'],
    ['pisos', 'doms'],
    ['casa', 'dom'],
    ['alquiler', 'köd'],
    ['venta', 'sel'],
    ['hola', 'Glidis'],
    ['gracias', 'Danö'],
    ['sí', 'Si'],
    ['no', 'No'],
    ['más', 'plu'],
    ['menos', 'läs'],
    ['ver', 'Logön'],
    ['nuevo', 'nulik'],
    ['nueva', 'nulik'],
    ['todos', 'valik'],
    ['todas', 'valik'],
    ['cargando', 'Lodön...'],
  ],
  words: {
    el: 'el', la: 'ji', los: 'els', las: 'jis', un: 'bal', una: 'bal',
    y: 'e', o: 'u', en: 'in', de: 'de', del: 'de', con: 'ko',
    sin: 'nen', para: 'pro', por: 'fa', mi: 'obik', tu: 'olik',
    bueno: 'gudik', bien: 'gudiko', mal: 'badik', día: 'del', noche: 'neit',
    idioma: 'pük', idiomas: 'püks', mundo: 'vol', paz: 'püd',
    dinero: 'mon', amigo: 'flen', mensaje: 'nun',
  },
};

const NOVIAL_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Vida kompleti ture'],
    ['ver fotos reales', 'Vida reali fotografes'],
    ['sin ascensor', 'sin elevatore'],
    ['con ascensor', 'kun elevatore'],
    ['no tiene ascensor', 'non have elevatore'],
    ['ya he contactado', 'Me ja ha kontakta'],
    ['no me interesa', 'Non interesa me'],
    ['todavía no has contactado', 'Vu ankore non kontakta'],
    ['mensajes enviados', 'sendat mesajes'],
    ['ver descripción', 'Vida deskriptione'],
    ['agendar visita', 'Fixa visite'],
    ['comprar este contacto', 'Kompra disi kontakte'],
    ['añadir al carrito', 'Adjuntem al karete'],
    ['limpiar filtros', 'Pura filtros'],
    ['aplicar filtros', 'Aplika filtros'],
    ['ocultar filtros', 'Kasha filtros'],
    ['mostrar filtros', 'Monstra filtros'],
    ['filtros de búsqueda', 'filtros de serche'],
    ['crear cuenta', 'Krea konto'],
    ['iniciar sesión', 'Enira'],
    ['cerrar sesión', 'Ek-ira'],
    ['mi cuenta', 'men konto'],
    ['ver ofertas', 'Vida ofertes'],
    ['seleccionar idioma', 'Selekte lingue'],
    ['precio medio', 'medi pretie'],
    ['más barato', 'plu kape'],
    ['más caro', 'plu cheri'],
    ['sigue disponible', 'ankore disponebli'],
    ['no disponible', 'non disponebli'],
    ['anuncio original', 'original anuntio'],
    ['todos los idiomas', 'omni lingues'],
    ['español (original)', 'ES original'],
    ['¡aquí solo verás particulares!', 'Salve! Nur privati proprietos!'],
    ['aquí solo verás particulares', 'Nur privati proprietos'],
    ['guías premium', 'Premium Guides'],
    ['habitaciones', 'chambres'],
    ['habitación', 'chambre'],
    ['baños', 'banyes'],
    ['baño', 'banye'],
    ['propietario/a', 'Proprieto'],
    ['propietario', 'Proprieto'],
    ['propietaria', 'Proprieta'],
    ['particulares', 'privatis'],
    ['particular', 'privati'],
    ['ascensor', 'elevatore'],
    ['disponible', 'disponebli'],
    ['alquilado', 'lokati'],
    ['contactar', 'kontakta'],
    ['contacto', 'kontakte'],
    ['contactos', 'kontaktes'],
    ['chatear', 'konversa'],
    ['favoritos', 'favorites'],
    ['favorito', 'favorite'],
    ['comprar', 'kompra'],
    ['ofertas', 'ofertes'],
    ['buscar', 'Sercha'],
    ['tienda', 'Butike'],
    ['ayuda', 'Helpe'],
    ['entrar', 'Enira'],
    ['salir', 'Ek-ira'],
    ['filtros', 'Filtros'],
    ['filtro', 'Filtro'],
    ['aplicar', 'Aplika'],
    ['ocultar', 'Kasha'],
    ['mostrar', 'Monstra'],
    ['limpiar', 'Pura'],
    ['precio', 'pretie'],
    ['precios', 'preties'],
    ['ciudad', 'urbe'],
    ['barrio', 'quartere'],
    ['mapa', 'mape'],
    ['cerrar', 'Klosa'],
    ['guardar', 'Konserva'],
    ['cancelar', 'Anula'],
    ['aceptar', 'Asepta'],
    ['cuenta', 'konto'],
    ['gratis', 'gratuiti'],
    ['anuncio', 'anuntio'],
    ['anuncios', 'anuntios'],
    ['piso', 'apartamente'],
    ['pisos', 'apartamentes'],
    ['casa', 'dome'],
    ['alquiler', 'lokatione'],
    ['venta', 'vende'],
    ['hola', 'Salve'],
    ['gracias', 'Mersi'],
    ['sí', 'Yes'],
    ['no', 'No'],
    ['más', 'plu'],
    ['menos', 'min'],
    ['ver', 'Vida'],
    ['nuevo', 'novi'],
    ['nueva', 'novi'],
    ['todos', 'omni'],
    ['todas', 'omni'],
    ['cargando', 'Kargant...'],
  ],
  words: {
    el: 'li', la: 'li', los: 'li', las: 'li', un: 'un', una: 'un',
    y: 'e', o: 'o', en: 'in', de: 'de', del: 'del', con: 'kun',
    sin: 'sin', para: 'por', por: 'per', mi: 'men', tu: 'vun',
    bueno: 'boni', bien: 'bonim', mal: 'malim', día: 'die', noche: 'nokte',
    idioma: 'lingue', idiomas: 'lingues', dinero: 'pekunie', amigo: 'amike',
  },
};

const ELEFEN_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Vide la pasea completa'],
    ['ver fotos reales', 'Vide fotos real'],
    ['sin ascensor', 'sin asensor'],
    ['con ascensor', 'con asensor'],
    ['no tiene ascensor', 'no ave un asensor'],
    ['ya he contactado', 'Me ia contata ja'],
    ['no me interesa', 'No interesa me'],
    ['todavía no has contactado', 'Tu no ia contata ancora'],
    ['mensajes enviados', 'mesajes enviada'],
    ['ver descripción', 'Vide la descrive'],
    ['agendar visita', 'Orari un visita'],
    ['comprar este contacto', 'Compra esta contata'],
    ['añadir al carrito', 'Ajunta a la caro'],
    ['limpiar filtros', 'Limpia filtros'],
    ['aplicar filtros', 'Aplica filtros'],
    ['ocultar filtros', 'Asconde filtros'],
    ['mostrar filtros', 'Mostra filtros'],
    ['filtros de búsqueda', 'filtros de xerca'],
    ['crear cuenta', 'Crea conta'],
    ['iniciar sesión', 'Entra'],
    ['cerrar sesión', 'Sorti'],
    ['mi cuenta', 'mea conta'],
    ['ver ofertas', 'Vide ofertadas'],
    ['seleccionar idioma', 'Eleje lingua'],
    ['precio medio', 'preso media'],
    ['más barato', 'plu barata'],
    ['más caro', 'plu cara'],
    ['sigue disponible', 'resta otenable'],
    ['no disponible', 'no otenable'],
    ['anuncio original', 'anunsia orijinal'],
    ['todos los idiomas', 'tota linguas'],
    ['español (original)', 'ES orijinal'],
    ['¡aquí solo verás particulares!', 'Ala! Sola propriores privata!'],
    ['aquí solo verás particulares', 'Sola propriores privata'],
    ['guías premium', 'Gidas Premium'],
    ['habitaciones', 'salas'],
    ['habitación', 'sala'],
    ['baños', 'banios'],
    ['baño', 'banio'],
    ['propietario/a', 'Proprior'],
    ['propietario', 'Proprior'],
    ['propietaria', 'Proprior'],
    ['particulares', 'privatas'],
    ['particular', 'privata'],
    ['ascensor', 'asensor'],
    ['disponible', 'otenable'],
    ['alquilado', 'luida'],
    ['contactar', 'contata'],
    ['contacto', 'contata'],
    ['contactos', 'contatas'],
    ['chatear', 'parla'],
    ['favoritos', 'favoridas'],
    ['favorito', 'favorida'],
    ['comprar', 'compra'],
    ['ofertas', 'ofertadas'],
    ['buscar', 'Xerca'],
    ['tienda', 'Boteca'],
    ['ayuda', 'Aida'],
    ['entrar', 'Entra'],
    ['salir', 'Sorti'],
    ['filtros', 'Filtros'],
    ['filtro', 'Filtro'],
    ['aplicar', 'Aplica'],
    ['ocultar', 'Asconde'],
    ['mostrar', 'Mostra'],
    ['limpiar', 'Limpia'],
    ['precio', 'preso'],
    ['precios', 'presos'],
    ['ciudad', 'site'],
    ['barrio', 'cuartal'],
    ['mapa', 'mapa'],
    ['cerrar', 'Clui'],
    ['guardar', 'Salva'],
    ['cancelar', 'Anula'],
    ['aceptar', 'Aceta'],
    ['cuenta', 'conta'],
    ['gratis', 'sin custa'],
    ['anuncio', 'anunsia'],
    ['anuncios', 'anunsias'],
    ['piso', 'apartamento'],
    ['pisos', 'apartamentos'],
    ['casa', 'casa'],
    ['alquiler', 'lui'],
    ['venta', 'vende'],
    ['hola', 'Alo'],
    ['gracias', 'Grasias'],
    ['sí', 'Si'],
    ['no', 'No'],
    ['más', 'plu'],
    ['menos', 'min'],
    ['ver', 'Vide'],
    ['nuevo', 'nova'],
    ['nueva', 'nova'],
    ['todos', 'tota'],
    ['todas', 'tota'],
    ['cargando', 'Cargante...'],
  ],
  words: {
    el: 'la', la: 'la', los: 'la', las: 'la', un: 'un', una: 'un',
    y: 'e', o: 'o', en: 'en', de: 'de', del: 'de la', con: 'con',
    sin: 'sin', para: 'per', por: 'par', mi: 'mea', tu: 'tua',
    bueno: 'bon', bien: 'bon', mal: 'mal', día: 'dia', noche: 'note',
    idioma: 'lingua', idiomas: 'linguas', dinero: 'mone', amigo: 'ami',
  },
};

const QUENYA_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Céla i tier ilqua'],
    ['ver fotos reales', 'Céla i cále anwa'],
    ['sin ascensor', 'ú ortaliéva'],
    ['con ascensor', 'as ortaliéva'],
    ['no tiene ascensor', 'lá hára ortaliéva'],
    ['ya he contactado', 'E-quenten as'],
    ['no me interesa', 'Lá melin'],
    ['todavía no has contactado', 'Lá quentel'],
    ['mensajes enviados', 'mentar menna'],
    ['ver descripción', 'Céla i quenta'],
    ['agendar visita', 'Tehta i omentië'],
    ['comprar este contacto', 'Manca sina omentië'],
    ['añadir al carrito', 'Ona mi raxa'],
    ['limpiar filtros', 'Poita i cilya'],
    ['aplicar filtros', 'Carë i cilya'],
    ['ocultar filtros', 'Nurtë i cilya'],
    ['mostrar filtros', 'Tana i cilya'],
    ['filtros de búsqueda', 'cilya hirëva'],
    ['crear cuenta', 'Onta i sámë'],
    ['iniciar sesión', 'Mitta'],
    ['cerrar sesión', 'Hauta'],
    ['mi cuenta', 'nya sámë'],
    ['ver ofertas', 'Céla i mirwa'],
    ['seleccionar idioma', 'Cilya Quenya'],
    ['precio medio', 'mirwa ened'],
    ['más barato', 'mirwa pitya'],
    ['más caro', 'mirwa alta'],
    ['sigue disponible', 'hála'],
    ['no disponible', 'ú-hála'],
    ['anuncio original', 'yára mentë'],
    ['todos los idiomas', 'ilyë lambi'],
    ['español (original)', 'ES yára'],
    ['¡aquí solo verás particulares!', 'Aiya! Erë Eldar sina!'],
    ['aquí solo verás particulares', 'Erë Eldar sina'],
    ['guías premium', 'Parma Vanya'],
    ['habitaciones', 'sambi'],
    ['habitación', 'sambo'],
    ['baños', 'néni'],
    ['baño', 'nén'],
    ['propietario/a', 'Hér/Héri'],
    ['propietario', 'Hér'],
    ['propietaria', 'Héri'],
    ['particulares', 'Eldar'],
    ['particular', 'Elda'],
    ['ascensor', 'ortaliéva'],
    ['disponible', 'hála'],
    ['alquilado', 'nerta'],
    ['contactar', 'omentë'],
    ['contacto', 'omentë'],
    ['contactos', 'omentië'],
    ['chatear', 'quet'],
    ['favoritos', 'meldor'],
    ['favorito', 'melda'],
    ['comprar', 'manca'],
    ['ofertas', 'mirwi'],
    ['buscar', 'Hirë'],
    ['tienda', 'Mar-manca'],
    ['ayuda', 'Rét'],
    ['entrar', 'Mitta'],
    ['salir', 'Lelya'],
    ['filtros', 'Cilyar'],
    ['filtro', 'Cilya'],
    ['aplicar', 'Carë'],
    ['ocultar', 'Nurtë'],
    ['mostrar', 'Tana'],
    ['limpiar', 'Poita'],
    ['precio', 'mirwa'],
    ['precios', 'mirwi'],
    ['ciudad', 'osto'],
    ['barrio', 'mardë'],
    ['mapa', 'parma-norë'],
    ['cerrar', 'Cenda'],
    ['guardar', 'Hepa'],
    ['cancelar', 'Áva'],
    ['aceptar', 'Láva'],
    ['cuenta', 'sámë'],
    ['gratis', 'ú-mirwa'],
    ['anuncio', 'mentë'],
    ['anuncios', 'menti'],
    ['piso', 'coä'],
    ['pisos', 'coär'],
    ['casa', 'mar'],
    ['alquiler', 'manca-coä'],
    ['venta', 'manca'],
    ['hola', 'Aiya'],
    ['gracias', 'Hantalë'],
    ['sí', 'Ná'],
    ['no', 'Lá'],
    ['más', 'ambë'],
    ['menos', 'pitya'],
    ['ver', 'Céla'],
    ['nuevo', 'vinya'],
    ['nueva', 'vinya'],
    ['todos', 'ilya'],
    ['todas', 'ilya'],
    ['cargando', 'Carë...'],
  ],
  words: {
    el: 'i', la: 'i', los: 'i', las: 'i', un: 'minë', una: 'minë',
    y: 'ar', o: 'hye', en: 'mi', de: 'va', del: 'va', con: 'as',
    sin: 'ú', para: 'an', por: 'ho', mi: 'nya', tu: 'lya',
    bueno: 'mára', bien: 'mára', mal: 'ulca', día: 'aurë', noche: 'lómë',
    estrella: 'elen', luz: 'calma', idioma: 'lambë', idiomas: 'lambi',
    amigo: 'meldo', paz: 'sérë', agua: 'nén', fuego: 'nárë',
  },
};

const BRITHENIG_DICT: ConlangDictionary = {
  phrases: [
    ['ver recorrido completo', 'Gwydir cursu cumplet'],
    ['ver fotos reales', 'Gwydir ffotows rreal'],
    ['sin ascensor', 'sen elevador'],
    ['con ascensor', 'gwn elevador'],
    ['no tiene ascensor', 'non ha elevador'],
    ['ya he contactado', 'Io ja cuntactath'],
    ['no me interesa', 'Non me interres'],
    ['todavía no has contactado', 'Tu non cuntactath ancor'],
    ['mensajes enviados', 'mensachys enviath'],
    ['ver descripción', 'Gwydir describsiwn'],
    ['agendar visita', 'Fixar gwyd'],
    ['comprar este contacto', 'Cumprar ist cuntact'],
    ['añadir al carrito', 'Adynir al cart'],
    ['limpiar filtros', 'Llimpiar ffiltrs'],
    ['aplicar filtros', 'Aplicar ffiltrs'],
    ['ocultar filtros', 'Celu ffiltrs'],
    ['mostrar filtros', 'Munstrar ffiltrs'],
    ['filtros de búsqueda', 'ffiltrs ddy cerca'],
    ['crear cuenta', 'Crear cwnt'],
    ['iniciar sesión', 'Entrar'],
    ['cerrar sesión', 'Surtir'],
    ['mi cuenta', 'my cwnt'],
    ['ver ofertas', 'Gwydir offert'],
    ['seleccionar idioma', 'Selesionar llingw'],
    ['precio medio', 'pres medd'],
    ['más barato', 'plu barat'],
    ['más caro', 'plu car'],
    ['sigue disponible', 'rest dysponibl'],
    ['no disponible', 'non dysponibl'],
    ['anuncio original', 'anuns orichinal'],
    ['todos los idiomas', 'tut llingwys'],
    ['español (original)', 'ES orichinal'],
    ['¡aquí solo verás particulares!', 'Si! Sol prwprietarys privat!'],
    ['aquí solo verás particulares', 'Sol prwprietarys privat'],
    ['guías premium', 'Gwidys Premiwm'],
    ['habitaciones', 'cambrys'],
    ['habitación', 'cambr'],
    ['baños', 'banyys'],
    ['baño', 'bany'],
    ['propietario/a', 'Prwprietary'],
    ['propietario', 'Prwprietary'],
    ['propietaria', 'Prwprietary'],
    ['particulares', 'privats'],
    ['particular', 'privat'],
    ['ascensor', 'elevador'],
    ['disponible', 'dysponibl'],
    ['alquilado', 'llogath'],
    ['contactar', 'cuntactar'],
    ['contacto', 'cuntact'],
    ['contactos', 'cuntacts'],
    ['chatear', 'parlar'],
    ['favoritos', 'favorits'],
    ['favorito', 'favorit'],
    ['comprar', 'cumprar'],
    ['ofertas', 'offerts'],
    ['buscar', 'Cercar'],
    ['tienda', 'Boteg'],
    ['ayuda', 'Addwd'],
    ['entrar', 'Entrar'],
    ['salir', 'Surtir'],
    ['filtros', 'Ffiltrs'],
    ['filtro', 'Ffiltr'],
    ['aplicar', 'Aplicar'],
    ['ocultar', 'Celu'],
    ['mostrar', 'Munstrar'],
    ['limpiar', 'Llimpiar'],
    ['precio', 'pres'],
    ['precios', 'presys'],
    ['ciudad', 'ciwdad'],
    ['barrio', 'cwart'],
    ['mapa', 'map'],
    ['cerrar', 'Claw'],
    ['guardar', 'Cadw'],
    ['cancelar', 'Anwlar'],
    ['aceptar', 'Aceptar'],
    ['cuenta', 'cwnt'],
    ['gratis', 'gratis'],
    ['anuncio', 'anuns'],
    ['anuncios', 'anunsys'],
    ['piso', 'apartament'],
    ['pisos', 'apartaments'],
    ['casa', 'tŷ'],
    ['alquiler', 'llog'],
    ['venta', 'gwend'],
    ['hola', 'Salf'],
    ['gracias', 'Grasys'],
    ['sí', 'Si'],
    ['no', 'Non'],
    ['más', 'plu'],
    ['menos', 'min'],
    ['ver', 'Gwydir'],
    ['nuevo', 'newydd'],
    ['nueva', 'newydd'],
    ['todos', 'tut'],
    ['todas', 'tut'],
    ['cargando', 'Cargant...'],
  ],
  words: {
    el: 'y', la: 'la', los: 'ys', las: 'las', un: 'yn', una: 'yna',
    y: 'a', o: 'o', en: 'yn', de: 'ddy', del: 'ddel', con: 'gwn',
    sin: 'sen', para: 'par', por: 'per', mi: 'my', tu: 'ty',
    bueno: 'bon', bien: 'ben', mal: 'mal', día: 'ddi', noche: 'nos',
    idioma: 'llingw', idiomas: 'llingwys', dinero: 'muned', amigo: 'amig',
  },
};

const AKKADIAN_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Šulmu'],
    ['gracias', 'Ušabšû'],
    ['sí', 'Anna'],
    ['no', 'Ula'],
    ['buscar', 'Še’û'],
    ['tienda', 'Bīt tamkāri'],
    ['ayuda', 'Rēṣūtu'],
    ['entrar', 'Erēbu'],
    ['salir', 'Waṣû'],
    ['piso', 'Bītu'],
    ['pisos', 'Bītātu'],
    ['casa', 'Bītu'],
    ['precio', 'Šīmu'],
    ['alquiler', 'Idi bīti'],
    ['venta', 'Nadānu'],
    ['habitación', 'Kummu'],
    ['habitaciones', 'Kummū'],
    ['propietario', 'Bēl bīti'],
    ['propietaria', 'Bēlet bīti'],
    ['contacto', 'Riksu'],
    ['contactar', 'Qabû'],
    ['guardar', 'Naṣāru'],
    ['cerrar', 'Edēlu'],
    ['ver', 'Amāru'],
    ['disponible', 'Ibašši'],
    ['gratis', 'Lā šīmi'],
    ['ciudad', 'Ālu'],
    ['más', 'Mādu'],
    ['menos', 'Īṣu'],
    ['nuevo', 'Eššu'],
    ['todos', 'Kalû'],
    ['filtros', 'Bīru'],
    ['mi cuenta', 'Nikkassī'],
  ],
  words: {
    el: 'ša', la: 'ša', y: 'u', o: 'lū', en: 'ina', de: 'ša', del: 'ša',
    con: 'itti', sin: 'balu', para: 'ana', bueno: 'damiq', día: 'ūmu',
    dinero: 'kaspu', agua: 'mû', amigo: 'ibrī', idioma: 'lišānu',
  },
};

const SUMERIAN_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Silim-ma'],
    ['gracias', 'Šùd-dè'],
    ['sí', 'Ḫe-àm'],
    ['no', 'Nu'],
    ['buscar', 'Kiŋ'],
    ['tienda', 'É-dam-gàr'],
    ['ayuda', 'Á-taḫ'],
    ['entrar', 'Ku₄'],
    ['salir', 'È'],
    ['piso', 'É'],
    ['pisos', 'É-didli'],
    ['casa', 'É'],
    ['precio', 'Šám'],
    ['alquiler', 'É-á'],
    ['venta', 'Šám-til-la'],
    ['habitación', 'Gá'],
    ['propietario', 'Lugal-é'],
    ['contacto', 'Du₁₁'],
    ['contactar', 'Du₁₁-ga'],
    ['guardar', 'Gál'],
    ['cerrar', 'Kéš'],
    ['ver', 'Igi'],
    ['disponible', 'Ì-gál'],
    ['gratis', 'Šám-nu'],
    ['ciudad', 'Uru'],
    ['más', 'Maḫ'],
    ['menos', 'Tur'],
    ['nuevo', 'Gibil'],
    ['todos', 'Dù-a-bi'],
    ['filtros', 'Ság'],
    ['mi cuenta', 'Níg-šid-mu'],
  ],
  words: {
    y: 'ù', en: 'ta', de: 'ak', del: 'ak', con: 'da', sin: 'nu',
    bueno: 'sa₆', agua: 'a', día: 'u₄', dinero: 'kù-babbar', idioma: 'eme',
  },
};

const GOTHIC_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Hails'],
    ['gracias', 'Awiliud'],
    ['sí', 'Ja'],
    ['no', 'Ni'],
    ['buscar', 'Sokjan'],
    ['tienda', 'Garda'],
    ['ayuda', 'Hilpa'],
    ['entrar', 'Inngaggan'],
    ['salir', 'Usgaggan'],
    ['piso', 'Razn'],
    ['pisos', 'Razna'],
    ['casa', 'Gards'],
    ['precio', 'Andawairþi'],
    ['alquiler', 'Leihi'],
    ['venta', 'Bugjan'],
    ['habitación', 'Heþjo'],
    ['propietario', 'Frauja'],
    ['contacto', 'Waurd'],
    ['contactar', 'Rodjan'],
    ['guardar', 'Fastan'],
    ['cerrar', 'Lukan'],
    ['ver', 'Saiƕan'],
    ['disponible', 'Ist'],
    ['gratis', 'Arwjo'],
    ['ciudad', 'Baurgs'],
    ['más', 'Mais'],
    ['menos', 'Mins'],
    ['nuevo', 'Niujis'],
    ['todos', 'Allai'],
    ['filtros', 'Gaskaiþ'],
    ['mi cuenta', 'Mein raihts'],
  ],
  words: {
    el: 'sa', la: 'so', y: 'jah', o: 'aiþþau', en: 'in', de: 'af',
    con: 'miþ', sin: 'inu', para: 'du', bueno: 'goþs', día: 'dags',
    dinero: 'faihu', amigo: 'frijonds', idioma: 'razda',
  },
};

const OLD_ENGLISH_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Wes hāl'],
    ['gracias', 'Þanc'],
    ['sí', 'Ġēa'],
    ['no', 'Nā'],
    ['buscar', 'Sēċan'],
    ['tienda', 'Ċēap'],
    ['ayuda', 'Helpe'],
    ['entrar', 'Ingān'],
    ['salir', 'Ūtgān'],
    ['piso', 'Hūs'],
    ['pisos', 'Hūs'],
    ['casa', 'Hām'],
    ['precio', 'Weorþ'],
    ['alquiler', 'Hȳr'],
    ['venta', 'Selen'],
    ['habitación', 'Būr'],
    ['propietario', 'Āgend'],
    ['contacto', 'Sprǣċ'],
    ['contactar', 'Sprecan'],
    ['guardar', 'Healdan'],
    ['cerrar', 'Lūcan'],
    ['ver', 'Sēon'],
    ['disponible', 'Ġearu'],
    ['gratis', 'Unboht'],
    ['ciudad', 'Burh'],
    ['más', 'Mā'],
    ['menos', 'Lǣs'],
    ['nuevo', 'Nīwe'],
    ['todos', 'Ealle'],
    ['filtros', 'Tōsceād'],
    ['mi cuenta', 'Mīn ġerīm'],
  ],
  words: {
    el: 'sē', la: 'sēo', y: 'and', o: 'oþþe', en: 'on', de: 'of',
    con: 'mid', sin: 'būtan', para: 'tō', bueno: 'gōd', día: 'dæġ',
    dinero: 'feoh', amigo: 'frēond', idioma: 'ġeþēode',
  },
};

const OLD_FRENCH_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Salut, sire'],
    ['gracias', 'Grant merci'],
    ['sí', 'Oïl'],
    ['no', 'Nenil'],
    ['buscar', 'Querre'],
    ['tienda', 'Eschope'],
    ['ayuda', 'Aïde'],
    ['entrar', 'Entrer'],
    ['salir', 'Issir'],
    ['piso', 'Ostel'],
    ['pisos', 'Ostels'],
    ['casa', 'Maison'],
    ['precio', 'Pris'],
    ['alquiler', 'Loier'],
    ['venta', 'Vente'],
    ['habitación', 'Chambre'],
    ['propietario', 'Seignor'],
    ['contacto', 'Araison'],
    ['contactar', 'Parler'],
    ['guardar', 'Garder'],
    ['cerrar', 'Clore'],
    ['ver', 'Veoir'],
    ['disponible', 'Preste'],
    ['gratis', 'Por nient'],
    ['ciudad', 'Cité'],
    ['más', 'Plus'],
    ['menos', 'Moins'],
    ['nuevo', 'Novel'],
    ['todos', 'Tuit'],
    ['filtros', 'Trier'],
    ['mi cuenta', 'Mon conte'],
  ],
  words: {
    el: 'li', la: 'la', y: 'et', o: 'ou', en: 'en', de: 'de',
    con: 'o', sin: 'sanz', para: 'por', bueno: 'bon', día: 'jor',
    dinero: 'denier', amigo: 'ami', idioma: 'langue',
  },
};

const OLD_SPANISH_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Dios vos salve'],
    ['gracias', 'Muchas graçias'],
    ['sí', 'Sí, por cierto'],
    ['no', 'Non'],
    ['buscar', 'Catar'],
    ['tienda', 'Alhóndiga'],
    ['ayuda', 'Acorro'],
    ['entrar', 'Entrar'],
    ['salir', 'Exir'],
    ['piso', 'Posada'],
    ['pisos', 'Posadas'],
    ['casa', 'Solar'],
    ['precio', 'Preçio'],
    ['alquiler', 'Alguiler'],
    ['venta', 'Vendida'],
    ['habitación', 'Cámara'],
    ['habitaciones', 'Cámaras'],
    ['propietario', 'Señor de la casa'],
    ['propietaria', 'Dueña'],
    ['particular', 'Fidalgo'],
    ['particulares', 'Fidalgos'],
    ['contacto', 'Fabla'],
    ['contactar', 'Fablar'],
    ['guardar', 'Cudar'],
    ['cerrar', 'Çerrar'],
    ['ver', 'Veer'],
    ['disponible', 'Presto'],
    ['gratis', 'De balde'],
    ['ciudad', 'Çibdat'],
    ['más', 'Más'],
    ['menos', 'Ménos'],
    ['nuevo', 'Nuevo'],
    ['todos', 'Todos'],
    ['filtros', 'Escoger'],
    ['mi cuenta', 'La mi cuenta'],
    ['ya he contactado', 'Ya fable con él'],
    ['crear cuenta', 'Fazer cuenta'],
    ['iniciar sesión', 'Entrar en logar'],
    ['cerrar sesión', 'Salir de logar'],
  ],
  words: {
    hacer: 'fazer', hablar: 'fablar', decir: 'dezir', ahora: 'agora',
    aquí: 'aquende', dinero: 'maravedís', bueno: 'buen', muy: 'muyt',
    idioma: 'fabla', idiomas: 'fablas', mensaje: 'carta', mensajes: 'cartas',
  },
};

const ARAMAIC_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Šlāmā (שְׁלָמָא)'],
    ['gracias', 'Tawdī (תּוֹדִי)'],
    ['sí', 'Īn (אִין)'],
    ['no', 'Lā (לָא)'],
    ['buscar', 'Bəʿā (בְּעָא)'],
    ['tienda', 'Ḥānūtā'],
    ['ayuda', 'ʿIdrānā'],
    ['entrar', 'ʿAl (עַל)'],
    ['salir', 'Nəfaq'],
    ['piso', 'Baytā'],
    ['pisos', 'Bātē'],
    ['casa', 'Baytā (בֵּיתָא)'],
    ['precio', 'Dəmē'],
    ['alquiler', 'ʾAgārā'],
    ['venta', 'Zəbinā'],
    ['habitación', 'ʾIdrōnā'],
    ['propietario', 'Mārē baytā'],
    ['contacto', 'Qišrā'],
    ['contactar', 'Mallel'],
    ['guardar', 'Nəṭar'],
    ['cerrar', 'Səgar'],
    ['ver', 'Ḥəzā'],
    ['disponible', 'Zəmin'],
    ['gratis', 'Maggān'],
    ['ciudad', 'Qartā'],
    ['más', 'Yattīr'],
    ['menos', 'Zəʿōr'],
    ['nuevo', 'Ḥădat'],
    ['todos', 'Kul'],
    ['filtros', 'Bərar'],
    ['mi cuenta', 'Ḥušbānī'],
  ],
  words: {
    el: 'hā', la: 'hā', y: 'wə', o: 'ʾō', en: 'bə', de: 'də',
    con: 'ʿam', sin: 'bəlā', para: 'lə', bueno: 'ṭāb', día: 'yōmā',
    dinero: 'kaspā', amigo: 'raḥmā', idioma: 'lišnā', paz: 'šlāmā',
  },
};

const GAULISH_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Aue, caros'],
    ['gracias', 'Gratia'],
    ['sí', 'Es'],
    ['no', 'Ne'],
    ['buscar', 'Sagi'],
    ['tienda', 'Marga'],
    ['ayuda', 'Aretia'],
    ['entrar', 'In-teg'],
    ['salir', 'Ex-teg'],
    ['piso', 'Tego'],
    ['pisos', 'Tegī'],
    ['casa', 'Tego'],
    ['precio', 'Pretia'],
    ['alquiler', 'Loco'],
    ['venta', 'Vendi'],
    ['habitación', 'Buda'],
    ['propietario', 'Rix-tego'],
    ['contacto', 'Rito'],
    ['contactar', 'Iexto'],
    ['guardar', 'Uer-teg'],
    ['cerrar', 'Clod'],
    ['ver', 'Uidi'],
    ['disponible', 'Ueni'],
    ['gratis', 'Ne-pretia'],
    ['ciudad', 'Dūnon'],
    ['más', 'Māro'],
    ['menos', 'Lagu'],
    ['nuevo', 'Nouios'],
    ['todos', 'Uissu'],
    ['filtros', 'Sīr'],
    ['mi cuenta', 'Mo rīm'],
  ],
  words: {
    el: 'in', la: 'in', y: 'etic', en: 'in', de: 'de', con: 'com',
    sin: 'ne', para: 'are', bueno: 'dagos', día: 'diiu', amigo: 'caros',
    idioma: 'iextis', oro: 'or', agua: 'abona',
  },
};

const ITHKUIL_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Çal-řa'],
    ['gracias', 'Ḑai-kwa'],
    ['sí', 'Îw'],
    ['no', 'Ûw'],
    ['buscar', 'Třal-p'],
    ['tienda', 'Vẓal-k'],
    ['ayuda', 'Ḷař-m'],
    ['entrar', 'Kša-t'],
    ['salir', 'Kša-ţ'],
    ['piso', 'Pţal-ë'],
    ['pisos', 'Pţal-î'],
    ['casa', 'Pţal'],
    ['precio', 'Vẓu-r'],
    ['alquiler', 'Vẓal-u'],
    ['venta', 'Vẓel-a'],
    ['habitación', 'Pţel'],
    ['propietario', 'Rpal-a'],
    ['contacto', 'Mřal'],
    ['contactar', 'Mřal-e'],
    ['guardar', 'Qwal-s'],
    ['cerrar', 'Ŋwal-z'],
    ['ver', 'Žal-k'],
    ['disponible', 'Ţal-ü'],
    ['gratis', 'Vẓo-ň'],
    ['ciudad', 'Çpal'],
    ['más', 'Hral'],
    ['menos', 'Hrel'],
    ['nuevo', 'Žwel'],
    ['todos', 'Kwal'],
    ['filtros', 'Špal'],
    ['mi cuenta', 'Šal-i'],
  ],
  words: {
    bueno: 'řal', mal: 'řol', dinero: 'vẓu', idioma: 'eňk',
  },
};

const SOLRESOL_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Do-mi'],
    ['gracias', 'Do-sol-la'],
    ['sí', 'Si'],
    ['no', 'Do'],
    ['buscar', 'Re-mi-sol'],
    ['tienda', 'Fa-sol-re'],
    ['ayuda', 'Sol-mi-do'],
    ['entrar', 'Mi-fa'],
    ['salir', 'Fa-mi'],
    ['piso', 'Sol-do-re'],
    ['pisos', 'Sol-do-re'],
    ['casa', 'Sol-do'],
    ['precio', 'Fa-la-mi'],
    ['alquiler', 'Fa-re-si'],
    ['venta', 'Fa-re-do'],
    ['habitación', 'Sol-re-mi'],
    ['propietario', 'La-do-sol'],
    ['contacto', 'Do-la-mi'],
    ['contactar', 'Do-la-sol'],
    ['guardar', 'Si-la-do'],
    ['cerrar', 'La-fa-do'],
    ['ver', 'Mi-sol-do'],
    ['disponible', 'Sol-la-mi'],
    ['gratis', 'Do-do-fa'],
    ['ciudad', 'Do-fa-sol'],
    ['más', 'Re-re'],
    ['menos', 'Mi-mi'],
    ['nuevo', 'La-re-mi'],
    ['todos', 'Sol-sol'],
    ['filtros', 'Si-re-fa'],
    ['mi cuenta', 'Mi fa-do-re'],
  ],
  words: {
    el: 'do', la: 're', y: 'si', o: 'la', en: 'sol', de: 'fa',
    con: 'mi', sin: 'do-re', bueno: 'fa-la', mal: 'la-fa',
    dinero: 'fa-sol', amigo: 'do-mi-sol', idioma: 'sol-re-sol',
  },
};

const TRIGEDASLENG_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Ai gonplei / Hey!'],
    ['gracias', 'Mochof'],
    ['sí', 'Sha'],
    ['no', 'No'],
    ['buscar', 'Lukot'],
    ['tienda', 'Treid-haus'],
    ['ayuda', 'Help kom'],
    ['entrar', 'Kom in'],
    ['salir', 'Ste out'],
    ['piso', 'Haus'],
    ['pisos', 'Haus'],
    ['casa', 'Haus'],
    ['precio', 'Chit-kred'],
    ['alquiler', 'Rent-op'],
    ['venta', 'Sel-op'],
    ['habitación', 'Bunk'],
    ['propietario', 'Heda'],
    ['contacto', 'Tok-op'],
    ['contactar', 'Tok kom'],
    ['guardar', 'Kip em'],
    ['cerrar', 'Klos em'],
    ['ver', 'Luk em'],
    ['disponible', 'Redi'],
    ['gratis', 'No kred'],
    ['ciudad', 'Polis'],
    ['más', 'Mo'],
    ['menos', 'Les'],
    ['nuevo', 'Nu'],
    ['todos', 'Ol'],
    ['filtros', 'Sort-op'],
    ['mi cuenta', 'Ai akaunt'],
    ['sin ascensor', 'no lift-op'],
    ['con ascensor', 'on lift-op'],
    ['¡aquí solo verás particulares!', 'Jus drein! Solo owners!'],
  ],
  words: {
    yo: 'ai', tú: 'yu', tu: 'yu', mi: 'ai', y: 'en', en: 'op',
    de: 'of', con: 'on', sin: 'no', bueno: 'gon', bien: 'gon',
    mal: 'bada', amigo: 'kru', amigos: 'kru', idioma: 'Trig',
  },
};

const LAPINE_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Silflay'],
    ['gracias', 'Frith-em'],
    ['sí', 'Zorn-no'],
    ['no', 'Zorn'],
    ['buscar', 'Thlay'],
    ['tienda', 'Hrairoo'],
    ['ayuda', 'El-ahrairah'],
    ['entrar', 'In-burrow'],
    ['salir', 'Silflay'],
    ['piso', 'Madriguera'],
    ['casa', 'Burrow'],
    ['precio', 'Lendri'],
    ['alquiler', 'Warren-share'],
    ['venta', 'Owsla-deal'],
    ['habitación', 'Niche'],
    ['propietario', 'Threarah'],
    ['contacto', 'Flay'],
    ['contactar', 'Flayrah'],
    ['guardar', 'Inlé'],
    ['cerrar', 'U-burrow'],
    ['ver', 'Narn'],
    ['disponible', 'Silf'],
    ['gratis', 'Frith-gift'],
    ['ciudad', 'Great Warren'],
    ['más', 'Hraka-na'],
    ['menos', 'Roo'],
    ['nuevo', 'Ni-frith'],
    ['todos', 'Rah'],
    ['filtros', 'Owsla'],
    ['mi cuenta', 'My warren'],
  ],
  words: {
    conejo: 'hrududu-no', sol: 'Frith', luna: 'Inlé', peligro: 'tharn',
    bueno: 'silf', idioma: 'Lapine', amigo: 'fiver',
  },
};

const ENOCHIAN_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Ol micma'],
    ['gracias', 'Zacar'],
    ['sí', 'Zir'],
    ['no', 'Ag'],
    ['buscar', 'Vomsarg'],
    ['tienda', 'Bitalom'],
    ['ayuda', 'Iadpil'],
    ['entrar', 'Gohon'],
    ['salir', 'Trian'],
    ['piso', 'Mad'],
    ['casa', 'Aethyr'],
    ['precio', 'Cormp'],
    ['alquiler', 'Vav'],
    ['venta', 'Drux'],
    ['habitación', 'Calz'],
    ['propietario', 'Enay'],
    ['contacto', 'Oiad'],
    ['contactar', 'Cial'],
    ['guardar', 'Cicle'],
    ['cerrar', 'Micalz'],
    ['ver', 'Taba'],
    ['disponible', 'Zirdo'],
    ['gratis', 'Ag cormp'],
    ['ciudad', 'Bralges'],
    ['más', 'Ioi'],
    ['menos', 'Pugo'],
    ['nuevo', 'Noc'],
    ['todos', 'Torzu'],
    ['filtros', 'Biah'],
    ['mi cuenta', 'Ol cicle'],
  ],
  words: {
    el: 'de', la: 'de', y: 'od', en: 'i', de: 'ov', con: 'ds',
    sin: 'ag', bueno: 'iad', luz: 'ol', idioma: 'Enochian',
  },
};

const SILBO_DICT: ConlangDictionary = {
  phrases: [
    ['hola', '¡Fiiiuuu-i!'],
    ['gracias', '¡Fiu-íí-u!'],
    ['sí', '¡Ííí!'],
    ['no', '¡Uuu-o!'],
    ['buscar', '¡Fiu-tii-a!'],
    ['tienda', '¡Tii-ee-a!'],
    ['ayuda', '¡Aaa-iuu-a!'],
    ['entrar', '¡Eee-a!'],
    ['salir', '¡Aaa-ii!'],
    ['piso', '¡Pii-ooo!'],
    ['pisos', '¡Pii-ooo-s!'],
    ['casa', '¡Caa-saa!'],
    ['precio', '¡Pre-sii-o!'],
    ['alquiler', '¡A-kii-ee!'],
    ['venta', '¡Vee-taa!'],
    ['habitación', '¡A-ii-a-oo!'],
    ['propietario', '¡Po-pie-a-io!'],
    ['contacto', '¡Ko-ta-to!'],
    ['contactar', '¡Ko-ta-ta!'],
    ['guardar', '¡Gua-daa!'],
    ['cerrar', '¡Se-raa!'],
    ['ver', '¡Vee!'],
    ['disponible', '¡Di-po-ii-e!'],
    ['gratis', '¡Ga-tii!'],
    ['ciudad', '¡Siu-daa!'],
    ['más', '¡Máá!'],
    ['menos', '¡Mee-no!'],
    ['nuevo', '¡Nue-vo!'],
    ['todos', '¡To-do!'],
    ['filtros', '¡Fi-tro!'],
    ['mi cuenta', '¡Mii kue-ta!'],
  ],
  words: {
    bien: '¡bii-ee!', bueno: '¡bue-oo!', agua: '¡a-gua!',
    idioma: '¡Silbo!', idiomas: '¡Silbos!',
  },
};

const MINIONESE_DICT: ConlangDictionary = {
  phrases: [
    ['hola', 'Bello!'],
    ['gracias', 'Tank yu!'],
    ['sí', 'Po ka? Si!'],
    ['no', 'Nooo!'],
    ['buscar', 'Luka luka!'],
    ['tienda', 'Banana Mart!'],
    ['ayuda', 'Bee-do bee-do!'],
    ['entrar', 'In-o!'],
    ['salir', 'Out-o!'],
    ['piso', 'Crib-o'],
    ['pisos', 'Crib-os'],
    ['casa', 'Gru-haus'],
    ['precio', 'Banana$'],
    ['alquiler', 'Rent-a banana'],
    ['venta', 'Buy-a banana'],
    ['habitación', 'Bed-o'],
    ['habitaciones', 'Bed-os'],
    ['propietario', 'Big Boss Gru'],
    ['contacto', 'Bello-call'],
    ['contactar', 'Bello-call!'],
    ['guardar', 'Tulaliloo!'],
    ['cerrar', 'Poopaye!'],
    ['ver', 'Luka!'],
    ['disponible', 'Ready!'],
    ['gratis', 'Free banana!'],
    ['ciudad', 'Mega-Town'],
    ['más', 'More!'],
    ['menos', 'Less-o'],
    ['nuevo', 'Shiny!'],
    ['todos', 'All-o!'],
    ['filtros', 'Sort-a!'],
    ['mi cuenta', 'Mi Banana-ID'],
    ['añadir al carrito', 'Gimme banana!'],
    ['crear cuenta', 'Join Gru!'],
    ['iniciar sesión', 'Bello in!'],
    ['cerrar sesión', 'Poopaye!'],
  ],
  words: {
    bien: 'bellísimo', bueno: 'bueno banana', dinero: 'bananas',
    amigo: 'buddy', amigos: 'buddies', amor: 'gelato',
    helado: 'gelato', fiesta: 'par-tay', idioma: 'Minionés',
  },
};

const TENGWAR_DICT: ConlangDictionary = {
  phrases: [
    ['hola', '⟨ Mae govannen ·  ⟩'],
    ['gracias', '⟨ Hannon le ⟩'],
    ['sí', '⟨ Mâ ⟩'],
    ['no', '⟨ Lâ ⟩'],
    ['buscar', '⟨ Cîro ⟩'],
    ['tienda', '⟨ Mbâr-man ⟩'],
    ['ayuda', '⟨ Rêd ⟩'],
    ['entrar', '⟨ Minno ⟩'],
    ['salir', '⟨ Gwenno ⟩'],
    ['piso', '⟨ Bar ⟩'],
    ['casa', '⟨ Mar ⟩'],
    ['precio', '⟨ Mîr ⟩'],
    ['alquiler', '⟨ Haelon ⟩'],
    ['contacto', '⟨ Govad ⟩'],
    ['guardar', '⟨ Hebo ⟩'],
    ['cerrar', '⟨ Sollo ⟩'],
    ['ver', '⟨ Tiro ⟩'],
  ],
  words: {},
};

const DICTIONARIES: Record<
  Exclude<
    ExtraConlangCode,
    | typeof YODA_CODE
    | typeof RUNIC_CODE
    | typeof CIRTH_CODE
    | typeof SGA_CODE
    | typeof AUREBESH_CODE
    | typeof LEET_CODE
    | typeof ROT13_CODE
    | typeof MORSE_CODE
    | typeof BINARY_CODE
  >,
  ConlangDictionary
> = {
  [ELVISH_CODE]: ELVISH_DICT,
  [QUENYA_CODE]: QUENYA_DICT,
  [VULCAN_CODE]: VULCAN_DICT,
  [NAVI_CODE]: NAVI_DICT,
  [BELTER_CODE]: BELTER_DICT,
  [MANDOA_CODE]: MANDOA_DICT,
  [VALYRIAN_CODE]: VALYRIAN_DICT,
  [DOTHRAKI_CODE]: DOTHRAKI_DICT,
  [GUNGAN_CODE]: GUNGAN_DICT,
  [ANCIENT_GREEK_CODE]: ANCIENT_GREEK_DICT,
  [OLD_NORSE_CODE]: OLD_NORSE_DICT,
  [LOJBAN_CODE]: LOJBAN_DICT,
  [IDO_CODE]: IDO_DICT,
  [INTERLINGUA_CODE]: INTERLINGUA_DICT,
  [TOKI_PONA_CODE]: TOKI_PONA_DICT,
  [VOLAPUK_CODE]: VOLAPUK_DICT,
  [NOVIAL_CODE]: NOVIAL_DICT,
  [ELEFEN_CODE]: ELEFEN_DICT,
  [BRITHENIG_CODE]: BRITHENIG_DICT,
  [EGYPTIAN_CODE]: EGYPTIAN_DICT,
  [MAYA_CODE]: MAYA_DICT,
  [HUTTESE_CODE]: HUTTESE_DICT,
  [BLACK_SPEECH_CODE]: BLACK_SPEECH_DICT,
  [KHUZDUL_CODE]: KHUZDUL_DICT,
  [DOVAHZUL_CODE]: DOVAHZUL_DICT,
  [DRACONIC_CODE]: DRACONIC_DICT,
  [GALLIFREYAN_CODE]: GALLIFREYAN_DICT,
  [NADSAT_CODE]: NADSAT_DICT,
  [SIMLISH_CODE]: SIMLISH_DICT,
  [AKKADIAN_CODE]: AKKADIAN_DICT,
  [SUMERIAN_CODE]: SUMERIAN_DICT,
  [GOTHIC_CODE]: GOTHIC_DICT,
  [OLD_ENGLISH_CODE]: OLD_ENGLISH_DICT,
  [OLD_FRENCH_CODE]: OLD_FRENCH_DICT,
  [OLD_SPANISH_CODE]: OLD_SPANISH_DICT,
  [ARAMAIC_CODE]: ARAMAIC_DICT,
  [GAULISH_CODE]: GAULISH_DICT,
  [ITHKUIL_CODE]: ITHKUIL_DICT,
  [SOLRESOL_CODE]: SOLRESOL_DICT,
  [TRIGEDASLENG_CODE]: TRIGEDASLENG_DICT,
  [LAPINE_CODE]: LAPINE_DICT,
  [ENOCHIAN_CODE]: ENOCHIAN_DICT,
  [SILBO_CODE]: SILBO_DICT,
  [MINIONESE_CODE]: MINIONESE_DICT,
  [TENGWAR_CODE]: TENGWAR_DICT,
};

/* -------------------------------------------------------------------------- */
/* Yodish (Maestro Yoda) clause-inversion translator                           */
/* -------------------------------------------------------------------------- */

const YODA_PHRASES: ReadonlyArray<readonly [string, string]> = [
  ['ver recorrido de ayuda para anuncio', 'Del anuncio, el recorrido de ayuda ver, debes'],
  ['ver recorrido de ayuda para', 'El recorrido de ayuda ver, para'],
  ['ver recorrido completo', 'Completo el recorrido ver, debes'],
  ['ver fotos reales del anuncio original', 'Del anuncio original, fotos reales ver'],
  ['ver fotos reales', 'Reales las fotos ver'],
  ['no tiene ascensor', 'Ascensor no tiene, hmm'],
  ['sin ascensor', 'Ascensor sin'],
  ['con ascensor', 'Ascensor con'],
  ['ya he contactado', 'Contactado ya he, sí'],
  ['no me interesa', 'Interesarme esto no'],
  ['todavía no has contactado', 'Contactado todavía no has, hmm'],
  ['mensajes enviados', 'Enviados mensajes'],
  ['ver descripción', 'Descripción ver'],
  ['agendar visita', 'Visita agendar, debes'],
  ['comprar este contacto', 'Este contacto comprar, tú puedes'],
  ['añadir al carrito', 'Al carrito añadir'],
  ['limpiar filtros', 'Los filtros limpiar'],
  ['aplicar filtros', 'Los filtros aplicar, debes'],
  ['ocultar filtros', 'Los filtros ocultar'],
  ['mostrar filtros', 'Los filtros mostrar'],
  ['filtros de búsqueda', 'De búsqueda, los filtros'],
  ['crear cuenta', 'Cuenta crear, debes'],
  ['iniciar sesión', 'Sesión iniciar'],
  ['cerrar sesión', 'Sesión cerrar'],
  ['mi cuenta', 'Cuenta mía'],
  ['ver ofertas', 'Ofertas ver'],
  ['seleccionar idioma', 'El idioma elegir, debes'],
  ['precio medio', 'Medio el precio es'],
  ['más barato', 'Más barato es, sí'],
  ['más caro', 'Más caro es, hmm'],
  ['fecha de publicación', 'De publicación, la fecha'],
  ['sigue disponible', 'Disponible aún está'],
  ['anuncio original', 'Original el anuncio es'],
  ['todos los idiomas', 'Idiomas todos'],
  ['no disponible', 'Disponible no está'],
  ['buscar', 'Buscar, debes'],
  ['tienda', 'La Tienda'],
  ['ayuda', 'Ayuda, encontrarás'],
  ['entrar', 'Entrar, puedes'],
  ['salir', 'Salir, debes'],
  ['filtros', 'Filtros'],
  ['aplicar', 'Aplicar, sí'],
  ['ocultar', 'Ocultar'],
  ['mostrar', 'Mostrar'],
  ['limpiar', 'Limpiar'],
  ['disponible', 'Disponible es'],
  ['alquilado', 'Alquilado ya está'],
  ['contactar', 'Contactar, debes'],
  ['chatear', 'Chatear, puedes'],
  ['favoritos', 'Favoritos tuyos'],
  ['gracias', 'Agradecido estoy, hmm'],
  ['hola', 'Saludos, joven padawan'],
  ['cargando', 'Cargando está, paciencia ten'],
  ['guardar', 'Guardar, debes'],
  ['cerrar', 'Cerrar'],
  ['guías premium', 'Premium las Guías son'],
  ['¡aquí solo verás particulares!', '¡Particulares solo, aquí verás!'],
  ['aquí solo verás particulares', 'Particulares solo, aquí verás'],
];

const SORTED_YODA_PHRASES: ReadonlyArray<readonly [string, string, RegExp]> = [...YODA_PHRASES]
  .sort((a, b) => b[0].length - a[0].length)
  .map(([es, yoda]) => {
    const escaped = es.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu');
    return [es, yoda, regex] as const;
  });

function lowerFirstIfNeeded(str: string): string {
  if (!str) return str;
  if (str.length > 1 && str[0] === str[0].toUpperCase() && str[1] === str[1].toUpperCase()) {
    return str;
  }
  return str.charAt(0).toLowerCase() + str.slice(1);
}

function upperFirst(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function invertClauseToYodish(clause: string): string {
  const trimmed = clause.trim();
  if (!trimmed) return clause;
  const words = trimmed.split(/\s+/);
  // Only algorithmically invert natural 4..12 word Spanish clauses
  if (words.length < 4 || words.length > 14) return trimmed;
  // Preserve leading exclamation/question mark
  const leadPunctMatch = trimmed.match(/^[¡¿]+/);
  const tailPunctMatch = trimmed.match(/[.!?]+$/);
  const leadPunct = leadPunctMatch ? leadPunctMatch[0] : '';
  const tailPunct = tailPunctMatch ? tailPunctMatch[0] : '';
  const body = trimmed.slice(leadPunct.length, trimmed.length - tailPunct.length).trim();
  const bodyWords = body.split(/\s+/);
  if (bodyWords.length < 4) return trimmed;

  // Classic Yoda split: move the tail (last 2-3 words / prepositional phrase) to the front
  const pivot = bodyWords.findIndex(
    (w, i) =>
      i >= 2 &&
      i <= bodyWords.length - 2 &&
      /^(en|con|sin|para|por|del|de)$/i.test(w)
  );
  const splitAt = pivot >= 2 ? pivot : Math.ceil(bodyWords.length / 2);
  const firstPart = lowerFirstIfNeeded(bodyWords.slice(0, splitAt).join(' '));
  const secondPart = upperFirst(bodyWords.slice(splitAt).join(' '));
  return `${leadPunct}${secondPart}, ${firstPart}${tailPunct}`;
}

/** Pure Spanish → Yoda (Yodish) UI translator combining curated phrases and clause inversion. */
export function translateTextToYoda(text: string): string {
  if (shouldSkipText(text)) return text;

  const leadingMatch = text.match(/^\s*/);
  const trailingMatch = text.match(/\s*$/);
  const leading = leadingMatch ? leadingMatch[0] : '';
  const trailing = trailingMatch ? trailingMatch[0] : '';
  const core = text.slice(leading.length, text.length - trailing.length);

  // Protect exact matches against brand names first
  for (const [, yoda, regex] of SORTED_YODA_PHRASES) {
    regex.lastIndex = 0;
    const match = core.match(regex);
    if (match && match[0].length === core.length) {
      const replacement =
        core === core.toUpperCase() && core.length > 1 ? yoda.toUpperCase() : yoda;
      return `${leading}${replacement}${trailing}`;
    }
  }

  // Replace embedded exact Yoda UI phrases
  const tokens: string[] = [];
  let work = core.replace(
    /\b(RastreaPisos|WhatsApp|Google Translate|Google|Yodish|Yoda)\b/gi,
    (m) => {
      const idx = tokens.push(m) - 1;
      return `\u0000${idx}\u0000`;
    }
  );

  let phraseMatched = false;
  for (const [, yoda, regex] of SORTED_YODA_PHRASES) {
    regex.lastIndex = 0;
    if (regex.test(work)) {
      regex.lastIndex = 0;
      work = work.replace(regex, (matched) => {
        phraseMatched = true;
        const replacement =
          matched === matched.toUpperCase() && matched.length > 1 ? yoda.toUpperCase() : yoda;
        const idx = tokens.push(replacement) - 1;
        return `\u0000${idx}\u0000`;
      });
    }
  }

  // For untouched multi-word Spanish sentences/headings, apply Yoda clause inversion!
  if (!phraseMatched && !work.includes('\u0000')) {
    work = invertClauseToYodish(work);
  }

  work = work.replace(/\u0000(\d+)\u0000/g, (_, idxStr) => tokens[Number(idxStr)] ?? '');
  return `${leading}${work}${trailing}`;
}

/* -------------------------------------------------------------------------- */
/* Shared compiler & pure translation runner                                   */
/* -------------------------------------------------------------------------- */

function compilePhrases(phrases: PhraseList): ReadonlyArray<readonly [string, string, RegExp]> {
  return [...phrases]
    .sort((a, b) => b[0].length - a[0].length)
    .map(([es, target]) => {
      const escaped = es.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu');
      return [es, target, regex] as const;
    });
}

const COMPILED_DICTS: Record<
  keyof typeof DICTIONARIES,
  { phrases: ReadonlyArray<readonly [string, string, RegExp]>; words: WordMap }
> = {
  [ELVISH_CODE]: { phrases: compilePhrases(DICTIONARIES[ELVISH_CODE].phrases), words: DICTIONARIES[ELVISH_CODE].words },
  [QUENYA_CODE]: { phrases: compilePhrases(DICTIONARIES[QUENYA_CODE].phrases), words: DICTIONARIES[QUENYA_CODE].words },
  [VULCAN_CODE]: { phrases: compilePhrases(DICTIONARIES[VULCAN_CODE].phrases), words: DICTIONARIES[VULCAN_CODE].words },
  [NAVI_CODE]: { phrases: compilePhrases(DICTIONARIES[NAVI_CODE].phrases), words: DICTIONARIES[NAVI_CODE].words },
  [BELTER_CODE]: { phrases: compilePhrases(DICTIONARIES[BELTER_CODE].phrases), words: DICTIONARIES[BELTER_CODE].words },
  [MANDOA_CODE]: { phrases: compilePhrases(DICTIONARIES[MANDOA_CODE].phrases), words: DICTIONARIES[MANDOA_CODE].words },
  [VALYRIAN_CODE]: { phrases: compilePhrases(DICTIONARIES[VALYRIAN_CODE].phrases), words: DICTIONARIES[VALYRIAN_CODE].words },
  [DOTHRAKI_CODE]: { phrases: compilePhrases(DICTIONARIES[DOTHRAKI_CODE].phrases), words: DICTIONARIES[DOTHRAKI_CODE].words },
  [GUNGAN_CODE]: { phrases: compilePhrases(DICTIONARIES[GUNGAN_CODE].phrases), words: DICTIONARIES[GUNGAN_CODE].words },
  [ANCIENT_GREEK_CODE]: { phrases: compilePhrases(DICTIONARIES[ANCIENT_GREEK_CODE].phrases), words: DICTIONARIES[ANCIENT_GREEK_CODE].words },
  [OLD_NORSE_CODE]: { phrases: compilePhrases(DICTIONARIES[OLD_NORSE_CODE].phrases), words: DICTIONARIES[OLD_NORSE_CODE].words },
  [LOJBAN_CODE]: { phrases: compilePhrases(DICTIONARIES[LOJBAN_CODE].phrases), words: DICTIONARIES[LOJBAN_CODE].words },
  [IDO_CODE]: { phrases: compilePhrases(DICTIONARIES[IDO_CODE].phrases), words: DICTIONARIES[IDO_CODE].words },
  [INTERLINGUA_CODE]: { phrases: compilePhrases(DICTIONARIES[INTERLINGUA_CODE].phrases), words: DICTIONARIES[INTERLINGUA_CODE].words },
  [TOKI_PONA_CODE]: { phrases: compilePhrases(DICTIONARIES[TOKI_PONA_CODE].phrases), words: DICTIONARIES[TOKI_PONA_CODE].words },
  [VOLAPUK_CODE]: { phrases: compilePhrases(DICTIONARIES[VOLAPUK_CODE].phrases), words: DICTIONARIES[VOLAPUK_CODE].words },
  [NOVIAL_CODE]: { phrases: compilePhrases(DICTIONARIES[NOVIAL_CODE].phrases), words: DICTIONARIES[NOVIAL_CODE].words },
  [ELEFEN_CODE]: { phrases: compilePhrases(DICTIONARIES[ELEFEN_CODE].phrases), words: DICTIONARIES[ELEFEN_CODE].words },
  [BRITHENIG_CODE]: { phrases: compilePhrases(DICTIONARIES[BRITHENIG_CODE].phrases), words: DICTIONARIES[BRITHENIG_CODE].words },
  [EGYPTIAN_CODE]: { phrases: compilePhrases(DICTIONARIES[EGYPTIAN_CODE].phrases), words: DICTIONARIES[EGYPTIAN_CODE].words },
  [MAYA_CODE]: { phrases: compilePhrases(DICTIONARIES[MAYA_CODE].phrases), words: DICTIONARIES[MAYA_CODE].words },
  [HUTTESE_CODE]: { phrases: compilePhrases(DICTIONARIES[HUTTESE_CODE].phrases), words: DICTIONARIES[HUTTESE_CODE].words },
  [BLACK_SPEECH_CODE]: { phrases: compilePhrases(DICTIONARIES[BLACK_SPEECH_CODE].phrases), words: DICTIONARIES[BLACK_SPEECH_CODE].words },
  [KHUZDUL_CODE]: { phrases: compilePhrases(DICTIONARIES[KHUZDUL_CODE].phrases), words: DICTIONARIES[KHUZDUL_CODE].words },
  [DOVAHZUL_CODE]: { phrases: compilePhrases(DICTIONARIES[DOVAHZUL_CODE].phrases), words: DICTIONARIES[DOVAHZUL_CODE].words },
  [DRACONIC_CODE]: { phrases: compilePhrases(DICTIONARIES[DRACONIC_CODE].phrases), words: DICTIONARIES[DRACONIC_CODE].words },
  [GALLIFREYAN_CODE]: { phrases: compilePhrases(DICTIONARIES[GALLIFREYAN_CODE].phrases), words: DICTIONARIES[GALLIFREYAN_CODE].words },
  [NADSAT_CODE]: { phrases: compilePhrases(DICTIONARIES[NADSAT_CODE].phrases), words: DICTIONARIES[NADSAT_CODE].words },
  [SIMLISH_CODE]: { phrases: compilePhrases(DICTIONARIES[SIMLISH_CODE].phrases), words: DICTIONARIES[SIMLISH_CODE].words },
  [AKKADIAN_CODE]: { phrases: compilePhrases(DICTIONARIES[AKKADIAN_CODE].phrases), words: DICTIONARIES[AKKADIAN_CODE].words },
  [SUMERIAN_CODE]: { phrases: compilePhrases(DICTIONARIES[SUMERIAN_CODE].phrases), words: DICTIONARIES[SUMERIAN_CODE].words },
  [GOTHIC_CODE]: { phrases: compilePhrases(DICTIONARIES[GOTHIC_CODE].phrases), words: DICTIONARIES[GOTHIC_CODE].words },
  [OLD_ENGLISH_CODE]: { phrases: compilePhrases(DICTIONARIES[OLD_ENGLISH_CODE].phrases), words: DICTIONARIES[OLD_ENGLISH_CODE].words },
  [OLD_FRENCH_CODE]: { phrases: compilePhrases(DICTIONARIES[OLD_FRENCH_CODE].phrases), words: DICTIONARIES[OLD_FRENCH_CODE].words },
  [OLD_SPANISH_CODE]: { phrases: compilePhrases(DICTIONARIES[OLD_SPANISH_CODE].phrases), words: DICTIONARIES[OLD_SPANISH_CODE].words },
  [ARAMAIC_CODE]: { phrases: compilePhrases(DICTIONARIES[ARAMAIC_CODE].phrases), words: DICTIONARIES[ARAMAIC_CODE].words },
  [GAULISH_CODE]: { phrases: compilePhrases(DICTIONARIES[GAULISH_CODE].phrases), words: DICTIONARIES[GAULISH_CODE].words },
  [ITHKUIL_CODE]: { phrases: compilePhrases(DICTIONARIES[ITHKUIL_CODE].phrases), words: DICTIONARIES[ITHKUIL_CODE].words },
  [SOLRESOL_CODE]: { phrases: compilePhrases(DICTIONARIES[SOLRESOL_CODE].phrases), words: DICTIONARIES[SOLRESOL_CODE].words },
  [TRIGEDASLENG_CODE]: { phrases: compilePhrases(DICTIONARIES[TRIGEDASLENG_CODE].phrases), words: DICTIONARIES[TRIGEDASLENG_CODE].words },
  [LAPINE_CODE]: { phrases: compilePhrases(DICTIONARIES[LAPINE_CODE].phrases), words: DICTIONARIES[LAPINE_CODE].words },
  [ENOCHIAN_CODE]: { phrases: compilePhrases(DICTIONARIES[ENOCHIAN_CODE].phrases), words: DICTIONARIES[ENOCHIAN_CODE].words },
  [SILBO_CODE]: { phrases: compilePhrases(DICTIONARIES[SILBO_CODE].phrases), words: DICTIONARIES[SILBO_CODE].words },
  [MINIONESE_CODE]: { phrases: compilePhrases(DICTIONARIES[MINIONESE_CODE].phrases), words: DICTIONARIES[MINIONESE_CODE].words },
  [TENGWAR_CODE]: { phrases: compilePhrases(DICTIONARIES[TENGWAR_CODE].phrases), words: DICTIONARIES[TENGWAR_CODE].words },
};

/* -------------------------------------------------------------------------- */
/* Algorithmic script & cipher transliterators (protecting brands/URLs/prices) */
/* -------------------------------------------------------------------------- */

const PROTECTED_BRAND_REGEX =
  /\b(RastreaPisos|WhatsApp|Google Translate|Google|tlhIngan Hol|Klingon|Sindarin|Edhellen|Quenya|Élfico|Vuhlkansu|Vulcano|Na'vi|Pandora|Belter Creole|Lang Belta|Beltalowda|Mando'a|Mandaloriano|Alto Valyrio|Valyrio Māzis|Dothraki|Esperanto|Ido|Interlingua|Toki Pona|Volapük|Novial|Lingua Franca Nova|Elefen|Brithenig|Yodish|Yoda|Jar Jar Binks|Jar Jar|Gungan|Latín|Griego antiguo|Jeroglíficos|Maya|Huttese|Lengua Negra|Black Speech|Khuzdul|Dovahzul|Dracónico|Iokharic|Galifreyano|Gallifreyan|Nadsat|Simlish|Lojban|Nórdico antiguo|Old Norse|Sánscrito|Acadio|Sumérico|Gótico|Arameo|Galo|Aurebesh|Ithkuil|Solresol|Trigedasleng|Lapine|Enochiano|Silbo|Minionés|Rúnico|Tengwar|Cirth|Leetspeak|ROT13|Morse|Binario)\b/gi;

function translateWithCharTransform(
  text: string,
  transformChunk: (chunk: string) => string
): string {
  if (shouldSkipText(text)) return text;
  const leadingMatch = text.match(/^\s*/);
  const trailingMatch = text.match(/\s*$/);
  const leading = leadingMatch ? leadingMatch[0] : '';
  const trailing = trailingMatch ? trailingMatch[0] : '';
  const core = text.slice(leading.length, text.length - trailing.length);

  const parts: string[] = [];
  let lastIndex = 0;
  PROTECTED_BRAND_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PROTECTED_BRAND_REGEX.exec(core)) !== null) {
    if (match.index > lastIndex) {
      parts.push(transformChunk(core.slice(lastIndex, match.index)));
    }
    parts.push(match[0]);
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < core.length) {
    parts.push(transformChunk(core.slice(lastIndex)));
  }
  return `${leading}${parts.join('')}${trailing}`;
}

function stripAccentsLower(input: string): string {
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

const RUNIC_MAP: Record<string, string> = {
  a: 'ᚨ', b: 'ᛒ', c: 'ᚲ', d: 'ᛞ', e: 'ᛖ', f: 'ᚠ', g: 'ᚷ', h: 'ᚺ',
  i: 'ᛁ', j: 'ᛃ', k: 'ᚲ', l: 'ᛚ', m: 'ᛗ', n: 'ᚾ', ñ: 'ᚾᛃ', o: 'ᛟ',
  p: 'ᛈ', q: 'ᚲ', r: 'ᚱ', s: 'ᛊ', t: 'ᛏ', u: 'ᚢ', v: 'ᚹ', w: 'ᚹ',
  x: 'ᚲᛊ', y: 'ᛃ', z: 'ᛉ',
};

const CIRTH_MAP: Record<string, string> = {
  a: 'ᛅ', b: 'ᛓ', c: 'ᚳ', d: 'ᛑ', e: 'ᛂ', f: 'ᛇ', g: 'ᚸ', h: 'ᚻ',
  i: 'ᛁ', j: 'ᛄ', k: 'ᚳ', l: 'ᛐ', m: 'ᛘ', n: 'ᚿ', ñ: 'ᚿᚵ', o: 'ᚬ',
  p: 'ᛕ', q: 'ᚳ', r: 'ᚱ', s: 'ᛍ', t: 'ᛐ', u: 'ᚢ', v: 'ᚡ', w: 'ᚡ',
  x: 'ᚳᛍ', y: 'ᛦ', z: 'ᛎ',
};

const SGA_MAP: Record<string, string> = {
  a: 'ᔑ', b: 'ʖ', c: 'ᓵ', d: '↸', e: 'ᒷ', f: '⎓', g: '⊣', h: '⍑',
  i: '╎', j: '⋮', k: 'ꖌ', l: 'ꖎ', m: 'ᒲ', n: 'リ', ñ: 'リ̇', o: '𝙹',
  p: '!¡', q: 'ᑑ', r: '∷', s: 'ᓭ', t: 'ℸ', u: '⚍', v: '⍊', w: '∴',
  x: '̇/', y: '||', z: '⨅',
};

const SMALLCAPS_MAP: Record<string, string> = {
  a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ',
  i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ',
  q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x',
  y: 'ʏ', z: 'ᴢ',
};

const LEET_MAP: Record<string, string> = {
  a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', b: '8', g: '6',
};

const MORSE_MAP: Record<string, string> = {
  a: '·−', b: '−···', c: '−·−·', d: '−··', e: '·', f: '··−·', g: '−−·',
  h: '····', i: '··', j: '·−−−', k: '−·−', l: '·−··', m: '−−', n: '−·',
  o: '−−−', p: '·−−·', q: '−−·−', r: '·−·', s: '···', t: '−', u: '··−',
  v: '···−', w: '·−−', x: '−··−', y: '−·−−', z: '−−··',
  '0': '−−−−−', '1': '·−−−−', '2': '··−−−', '3': '···−−', '4': '····−',
  '5': '·····', '6': '−····', '7': '−−···', '8': '−−−··', '9': '−−−−·',
};

function mapLetters(text: string, table: Record<string, string>): string {
  return Array.from(stripAccentsLower(text))
    .map((ch) => table[ch] ?? ch)
    .join('');
}

export function translateTextToRunic(text: string): string {
  return translateWithCharTransform(text, (chunk) => mapLetters(chunk, RUNIC_MAP));
}

export function translateTextToCirth(text: string): string {
  return translateWithCharTransform(text, (chunk) => mapLetters(chunk, CIRTH_MAP));
}

export function translateTextToSga(text: string): string {
  return translateWithCharTransform(text, (chunk) => mapLetters(chunk, SGA_MAP));
}

export function translateTextToAurebesh(text: string): string {
  return translateWithCharTransform(text, (chunk) => {
    const trimmed = chunk.trim();
    if (!trimmed) return chunk;
    return `⸢${mapLetters(chunk, SMALLCAPS_MAP)}⸣`;
  });
}

export function translateTextToLeet(text: string): string {
  return translateWithCharTransform(text, (chunk) =>
    chunk.replace(/[a-zA-Z]/g, (ch) => LEET_MAP[ch.toLowerCase()] ?? ch)
  );
}

export function translateTextToRot13(text: string): string {
  return translateWithCharTransform(text, (chunk) =>
    chunk.replace(/[a-zA-Z]/g, (ch) => {
      const base = ch <= 'Z' ? 65 : 97;
      return String.fromCharCode(((ch.charCodeAt(0) - base + 13) % 26) + base);
    })
  );
}

export function translateTextToMorse(text: string): string {
  return translateWithCharTransform(text, (chunk) =>
    Array.from(stripAccentsLower(chunk))
      .map((ch) => (ch === ' ' ? ' / ' : MORSE_MAP[ch] ?? ch))
      .join(' ')
      .replace(/\s+\/\s+/g, ' / ')
      .replace(/\s{2,}/g, ' ')
      .trim()
  );
}

export function translateTextToBinary(text: string): string {
  return translateWithCharTransform(text, (chunk) => {
    const trimmed = chunk.trim();
    if (!trimmed) return chunk;
    return Array.from(stripAccentsLower(trimmed))
      .map((ch) => {
        const code = ch.charCodeAt(0);
        if (code === 32) return '/';
        if (code >= 33 && code <= 126) return code.toString(2).padStart(8, '0');
        return ch;
      })
      .join(' ');
  });
}

const WORD_REGEX = /[\p{L}]+/gu;

function shouldSkipText(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (/^[\d\s€$£.,:;!?()[\]{}/\\+—–·•_%|-]+$/.test(trimmed)) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(trimmed)) return true;
  return false;
}

function translateWithDictionary(
  text: string,
  sortedPhrases: ReadonlyArray<readonly [string, string, RegExp]>,
  wordMap: WordMap
): string {
  if (shouldSkipText(text)) return text;

  const leadingMatch = text.match(/^\s*/);
  const trailingMatch = text.match(/\s*$/);
  const leading = leadingMatch ? leadingMatch[0] : '';
  const trailing = trailingMatch ? trailingMatch[0] : '';
  const core = text.slice(leading.length, text.length - trailing.length);

  // Protect brand names and constructed language self-names
  const tokens: string[] = [];
  let work = core.replace(
    PROTECTED_BRAND_REGEX,
    (m) => {
      const idx = tokens.push(m) - 1;
      return `\u0000${idx}\u0000`;
    }
  );

  for (const [, target, regex] of sortedPhrases) {
    regex.lastIndex = 0;
    work = work.replace(regex, (matched) => {
      const replacement =
        matched === matched.toUpperCase() && matched.length > 1
          ? target.toUpperCase()
          : target;
      const idx = tokens.push(replacement) - 1;
      return `\u0000${idx}\u0000`;
    });
  }

  work = work.replace(WORD_REGEX, (word) => {
    const lower = word.toLowerCase();
    const mapped = wordMap[lower];
    if (!mapped) return word;
    if (word === word.toUpperCase() && word.length > 1) return mapped.toUpperCase();
    return mapped;
  });

  work = work.replace(/\u0000(\d+)\u0000/g, (_, idxStr) => tokens[Number(idxStr)] ?? '');

  return `${leading}${work}${trailing}`;
}

export function translateTextToElvish(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[ELVISH_CODE].phrases, COMPILED_DICTS[ELVISH_CODE].words);
}

export function translateTextToVulcan(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[VULCAN_CODE].phrases, COMPILED_DICTS[VULCAN_CODE].words);
}

export function translateTextToNavi(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[NAVI_CODE].phrases, COMPILED_DICTS[NAVI_CODE].words);
}

export function translateTextToBelter(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[BELTER_CODE].phrases, COMPILED_DICTS[BELTER_CODE].words);
}

export function translateTextToMandoa(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[MANDOA_CODE].phrases, COMPILED_DICTS[MANDOA_CODE].words);
}

export function translateTextToValyrian(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[VALYRIAN_CODE].phrases, COMPILED_DICTS[VALYRIAN_CODE].words);
}

export function translateTextToDothraki(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[DOTHRAKI_CODE].phrases, COMPILED_DICTS[DOTHRAKI_CODE].words);
}

export function translateTextToGungan(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[GUNGAN_CODE].phrases, COMPILED_DICTS[GUNGAN_CODE].words);
}

export function translateTextToAncientGreek(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[ANCIENT_GREEK_CODE].phrases, COMPILED_DICTS[ANCIENT_GREEK_CODE].words);
}

export function translateTextToEgyptian(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[EGYPTIAN_CODE].phrases, COMPILED_DICTS[EGYPTIAN_CODE].words);
}

export function translateTextToMaya(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[MAYA_CODE].phrases, COMPILED_DICTS[MAYA_CODE].words);
}

export function translateTextToOldNorse(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[OLD_NORSE_CODE].phrases, COMPILED_DICTS[OLD_NORSE_CODE].words);
}

export function translateTextToLojban(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[LOJBAN_CODE].phrases, COMPILED_DICTS[LOJBAN_CODE].words);
}

export function translateTextToHuttese(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[HUTTESE_CODE].phrases, COMPILED_DICTS[HUTTESE_CODE].words);
}

export function translateTextToBlackSpeech(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[BLACK_SPEECH_CODE].phrases, COMPILED_DICTS[BLACK_SPEECH_CODE].words);
}

export function translateTextToKhuzdul(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[KHUZDUL_CODE].phrases, COMPILED_DICTS[KHUZDUL_CODE].words);
}

export function translateTextToDovahzul(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[DOVAHZUL_CODE].phrases, COMPILED_DICTS[DOVAHZUL_CODE].words);
}

export function translateTextToDraconic(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[DRACONIC_CODE].phrases, COMPILED_DICTS[DRACONIC_CODE].words);
}

export function translateTextToGallifreyan(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[GALLIFREYAN_CODE].phrases, COMPILED_DICTS[GALLIFREYAN_CODE].words);
}

export function translateTextToNadsat(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[NADSAT_CODE].phrases, COMPILED_DICTS[NADSAT_CODE].words);
}

export function translateTextToSimlish(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[SIMLISH_CODE].phrases, COMPILED_DICTS[SIMLISH_CODE].words);
}

export function translateTextToIdo(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[IDO_CODE].phrases, COMPILED_DICTS[IDO_CODE].words);
}

export function translateTextToInterlingua(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[INTERLINGUA_CODE].phrases, COMPILED_DICTS[INTERLINGUA_CODE].words);
}

export function translateTextToTokiPona(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[TOKI_PONA_CODE].phrases, COMPILED_DICTS[TOKI_PONA_CODE].words);
}

export function translateTextToVolapuk(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[VOLAPUK_CODE].phrases, COMPILED_DICTS[VOLAPUK_CODE].words);
}

export function translateTextToNovial(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[NOVIAL_CODE].phrases, COMPILED_DICTS[NOVIAL_CODE].words);
}

export function translateTextToElefen(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[ELEFEN_CODE].phrases, COMPILED_DICTS[ELEFEN_CODE].words);
}

export function translateTextToQuenya(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[QUENYA_CODE].phrases, COMPILED_DICTS[QUENYA_CODE].words);
}

export function translateTextToBrithenig(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[BRITHENIG_CODE].phrases, COMPILED_DICTS[BRITHENIG_CODE].words);
}

export function translateTextToAkkadian(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[AKKADIAN_CODE].phrases, COMPILED_DICTS[AKKADIAN_CODE].words);
}

export function translateTextToSumerian(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[SUMERIAN_CODE].phrases, COMPILED_DICTS[SUMERIAN_CODE].words);
}

export function translateTextToGothic(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[GOTHIC_CODE].phrases, COMPILED_DICTS[GOTHIC_CODE].words);
}

export function translateTextToOldEnglish(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[OLD_ENGLISH_CODE].phrases, COMPILED_DICTS[OLD_ENGLISH_CODE].words);
}

export function translateTextToOldFrench(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[OLD_FRENCH_CODE].phrases, COMPILED_DICTS[OLD_FRENCH_CODE].words);
}

export function translateTextToOldSpanish(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[OLD_SPANISH_CODE].phrases, COMPILED_DICTS[OLD_SPANISH_CODE].words);
}

export function translateTextToAramaic(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[ARAMAIC_CODE].phrases, COMPILED_DICTS[ARAMAIC_CODE].words);
}

export function translateTextToGaulish(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[GAULISH_CODE].phrases, COMPILED_DICTS[GAULISH_CODE].words);
}

export function translateTextToIthkuil(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[ITHKUIL_CODE].phrases, COMPILED_DICTS[ITHKUIL_CODE].words);
}

export function translateTextToSolresol(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[SOLRESOL_CODE].phrases, COMPILED_DICTS[SOLRESOL_CODE].words);
}

export function translateTextToTrigedasleng(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[TRIGEDASLENG_CODE].phrases, COMPILED_DICTS[TRIGEDASLENG_CODE].words);
}

export function translateTextToLapine(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[LAPINE_CODE].phrases, COMPILED_DICTS[LAPINE_CODE].words);
}

export function translateTextToEnochian(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[ENOCHIAN_CODE].phrases, COMPILED_DICTS[ENOCHIAN_CODE].words);
}

export function translateTextToSilbo(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[SILBO_CODE].phrases, COMPILED_DICTS[SILBO_CODE].words);
}

export function translateTextToMinionese(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[MINIONESE_CODE].phrases, COMPILED_DICTS[MINIONESE_CODE].words);
}

export function translateTextToTengwar(text: string): string {
  return translateWithDictionary(text, COMPILED_DICTS[TENGWAR_CODE].phrases, COMPILED_DICTS[TENGWAR_CODE].words);
}

export function translateTextToConlang(lang: ExtraConlangCode, text: string): string {
  if (lang === YODA_CODE) return translateTextToYoda(text);
  if (lang === RUNIC_CODE) return translateTextToRunic(text);
  if (lang === CIRTH_CODE) return translateTextToCirth(text);
  if (lang === SGA_CODE) return translateTextToSga(text);
  if (lang === AUREBESH_CODE) return translateTextToAurebesh(text);
  if (lang === LEET_CODE) return translateTextToLeet(text);
  if (lang === ROT13_CODE) return translateTextToRot13(text);
  if (lang === MORSE_CODE) return translateTextToMorse(text);
  if (lang === BINARY_CODE) return translateTextToBinary(text);
  const compiled = COMPILED_DICTS[lang];
  return translateWithDictionary(text, compiled.phrases, compiled.words);
}

/* -------------------------------------------------------------------------- */
/* Browser DOM applier with clean, lossless Spanish restoration                */
/* -------------------------------------------------------------------------- */

const SKIP_SELECTOR =
  '.notranslate, [translate="no"], script, style, noscript, code, pre, textarea, select, option, svg, #google_translate_element';

const TRANSLATED_ATTRS = ['placeholder', 'title', 'aria-label'] as const;

const originalTextMap = new WeakMap<Text, string>();
const appliedTextMap = new WeakMap<Text, string>();
const trackedTextNodes = new Set<Text>();

const originalAttrMap = new WeakMap<Element, Partial<Record<(typeof TRANSLATED_ATTRS)[number], string>>>();
const trackedAttrElements = new Set<Element>();

let observer: MutationObserver | null = null;
let isApplying = false;
let activeLang: ExtraConlangCode | null = null;

function isInsideSkippedElement(node: Node): boolean {
  const el = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  if (!el) return true;
  return Boolean(el.closest(SKIP_SELECTOR));
}

function translateSingleTextNode(node: Text): void {
  if (!activeLang || isInsideSkippedElement(node)) return;
  const current = node.nodeValue ?? '';
  if (!current.trim()) return;

  if (appliedTextMap.get(node) === current) return;

  const translated = translateTextToConlang(activeLang, current);
  if (translated === current) return;

  originalTextMap.set(node, current);
  appliedTextMap.set(node, translated);
  trackedTextNodes.add(node);
  node.nodeValue = translated;
}

function translateElementAttrs(el: Element): void {
  if (!activeLang || isInsideSkippedElement(el)) return;
  for (const attr of TRANSLATED_ATTRS) {
    const val = el.getAttribute(attr);
    if (!val || !val.trim()) continue;
    const translated = translateTextToConlang(activeLang, val);
    if (translated === val) continue;

    let saved = originalAttrMap.get(el);
    if (!saved) {
      saved = {};
      originalAttrMap.set(el, saved);
    }
    if (!(attr in saved)) {
      saved[attr] = val;
    }
    trackedAttrElements.add(el);
    el.setAttribute(attr, translated);
  }
}

function walkAndTranslate(root: Node): void {
  if (typeof document === 'undefined' || !activeLang) return;
  if (root.nodeType === Node.TEXT_NODE) {
    translateSingleTextNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) {
    return;
  }
  if (root.nodeType === Node.ELEMENT_NODE && isInsideSkippedElement(root)) {
    return;
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (isInsideSkippedElement(node)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let current = walker.nextNode();
  while (current) {
    translateSingleTextNode(current as Text);
    current = walker.nextNode();
  }

  if (root.nodeType === Node.ELEMENT_NODE) {
    const rootEl = root as Element;
    translateElementAttrs(rootEl);
    rootEl.querySelectorAll('[placeholder], [title], [aria-label]').forEach((el) => {
      translateElementAttrs(el);
    });
  }
}

function startObserver(): void {
  if (observer || typeof MutationObserver === 'undefined' || typeof document === 'undefined') {
    return;
  }
  observer = new MutationObserver((mutations) => {
    if (!activeLang || isApplying) return;
    isApplying = true;
    try {
      for (const m of mutations) {
        if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
          translateSingleTextNode(m.target as Text);
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((added) => walkAndTranslate(added));
        }
      }
    } finally {
      isApplying = false;
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
}

export function getActiveConlangTranslation(): ExtraConlangCode | null {
  return activeLang;
}

export function applyConlangDomTranslation(lang: ExtraConlangCode): void {
  if (typeof document === 'undefined') return;
  if (activeLang && activeLang !== lang) {
    restoreConlangDomTranslation();
  }
  activeLang = lang;
  document.documentElement.setAttribute('data-rp-conlang', lang);
  isApplying = true;
  try {
    walkAndTranslate(document.body);
  } finally {
    isApplying = false;
  }
  startObserver();
}

export function restoreConlangDomTranslation(): void {
  if (typeof document === 'undefined') return;
  activeLang = null;
  document.documentElement.removeAttribute('data-rp-conlang');

  if (observer) {
    observer.disconnect();
    observer = null;
  }

  isApplying = true;
  try {
    for (const node of trackedTextNodes) {
      if (node.isConnected) {
        const original = originalTextMap.get(node);
        if (original !== undefined && node.nodeValue === appliedTextMap.get(node)) {
          node.nodeValue = original;
        }
      }
      originalTextMap.delete(node);
      appliedTextMap.delete(node);
    }
    trackedTextNodes.clear();

    for (const el of trackedAttrElements) {
      if (el.isConnected) {
        const saved = originalAttrMap.get(el);
        if (saved) {
          for (const attr of TRANSLATED_ATTRS) {
            if (saved[attr] !== undefined) {
              el.setAttribute(attr, saved[attr] as string);
            }
          }
        }
      }
      originalAttrMap.delete(el);
    }
    trackedAttrElements.clear();
  } finally {
    isApplying = false;
  }
}
