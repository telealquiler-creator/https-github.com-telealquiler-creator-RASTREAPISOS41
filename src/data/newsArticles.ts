export interface NewsArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  readMinutes: number;
  imageUrl: string;
  excerpt: string;
  keywords: string[];
  targetSearchQuery: string;
  targetOperation: 'Alquiler' | 'Venta';
  paragraphs: string[];
}

export const NEWS_ARTICLES: ReadonlyArray<NewsArticle> = [
  {
    id: 'art-piso-particular',
    title: 'Cómo encontrar piso de particular sin inmobiliaria y sin pagar comisiones',
    category: 'Piso de particular',
    date: '30 dic 2026',
    readMinutes: 5,
    imageUrl: '/src/assets/images/news_valuation_interior_1798706920565.jpg',
    excerpt:
      'Estrategias reales para localizar pisos de particular en alquiler y venta directa, contactar primero por WhatsApp y cerrar contrato con seguridad.',
    keywords: [
      'piso de particular',
      'alquiler sin inmobiliaria',
      'alquiler sin comisiones',
      'trato directo propietario',
    ],
    targetSearchQuery: 'piso en València',
    targetOperation: 'Alquiler',
    paragraphs: [
      'Buscar un piso de particular requiere constancia y buenos filtros. En las grandes ciudades, los anuncios de propietarios reales reciben decenas de mensajes en las primeras horas porque evitan honorarios de agencia y ofrecen comunicación directa.',
      'En RastreaPisos puedes activar el interruptor «Solo particulares» para ocultar anuncios profesionales y revisar el historial de teléfonos repetidos, asegurándote de hablar realmente con el dueño de la vivienda.',
      'Antes de escribir al propietario, prepara un mensaje breve con fecha de entrada, perfil laboral, estabilidad de ingresos y tu evaluación orientativa de viabilidad para seguro de impagos. Esa preparación te sitúa por delante de otros candidatos.',
    ],
  },
  {
    id: 'art-habitacion-particular',
    title: 'Alquilar habitación de particular: guía para estudiantes y jóvenes profesionales',
    category: 'Habitación de particular',
    date: '29 dic 2026',
    readMinutes: 4,
    imageUrl: '/src/assets/images/bedroom_double_modern_1798385724357.jpg',
    excerpt:
      'Qué revisar antes de reservar una habitación de particular en piso compartido: gastos incluidos, convivencia, fianza y contrato legal.',
    keywords: [
      'habitación de particular',
      'alquilar habitación sin comisiones',
      'piso compartido directo',
      'habitación estudiantes',
    ],
    targetSearchQuery: 'habitación en Benimaclet',
    targetOperation: 'Alquiler',
    paragraphs: [
      'La demanda de habitación de particular ha crecido especialmente cerca de universidades, estaciones de metro y distritos con vida joven como Benimaclet, Aiora o Algirós. Contratar directamente con el propietario reduce gastos iniciales y facilita aclarar normas desde el primer día.',
      'Comprueba siempre si el precio mensual incluye suministros (luz, agua, gas, internet y limpieza), cuál es el importe de la fianza y si puedes empadronarte en la vivienda. Pide que todo quede reflejado por escrito en el contrato.',
      'Si todavía estás buscando, publica tu perfil gratuito en «Compradores e inquilinos que buscan» dentro de la pestaña Habitación para que propietarios con cuartos libres te contacten directamente.',
    ],
  },
  {
    id: 'art-chalet-particular',
    title: 'Chalet de particular en venta o alquiler: qué revisar en parcelas y urbanizaciones',
    category: 'Chalet de particular',
    date: '28 dic 2026',
    readMinutes: 5,
    imageUrl: '/src/assets/images/chalet_particular_valencia_1798708382861.jpg',
    excerpt:
      'Claves para comprar o alquilar chalet de particular en el área metropolitana de València: orientación, gastos de comunidad, cédula y transporte.',
    keywords: [
      'chalet de particular',
      'casa de particular con jardín',
      'comprar chalet directo propietario',
      'vivienda unifamiliar València',
    ],
    targetSearchQuery: 'chalet o casa con jardín',
    targetOperation: 'Venta',
    paragraphs: [
      'Adquirir o alquilar un chalet de particular con jardín y terraza exige comprobar algunos aspectos técnicos adicionales respecto a un piso urbano: estado de la cubierta, aislamiento térmico, sistema de calefacción, pozo o riego y situación urbanística de ampliaciones.',
      'Tratar directamente con el propietario te permite conocer el historial real de mantenimiento, consumos anuales de suministros y gastos de comunidad de la urbanización sin filtros ni comisiones de intermediación.',
      'Utiliza nuestro planificador «¿Cómo llegar?» desde la ficha de cada anuncio para medir tus tiempos reales en coche o transporte público hacia tu lugar de trabajo, colegios y comercios.',
    ],
  },
  {
    id: 'art-comprar-piso-particular',
    title: 'Comprar piso de particular paso a paso: arras, hipoteca y ahorro en comisiones',
    category: 'Venta directa',
    date: '24 dic 2026',
    readMinutes: 6,
    imageUrl: '/src/assets/images/news_mortgage_keys_1798706920563.jpg',
    excerpt:
      'Cómo comparar hipoteca fija, variable y mixta, calcular gastos de compraventa y negociar precio al comprar piso de particular.',
    keywords: [
      'comprar piso de particular',
      'venta directa propietario',
      'hipoteca fija variable mixta',
      'pisos baratos de particular',
    ],
    targetSearchQuery: 'piso en venta',
    targetOperation: 'Venta',
    paragraphs: [
      'Comprar un piso de particular directamente al dueño puede suponer un ahorro muy relevante en honorarios comerciales. Para cerrar la operación con total garantía basta seguir una secuencia clara: nota simple registral, tasación, contrato de arras y escritura pública ante notario.',
      'Antes de hacer una contraoferta, revisa la mediana por metro cuadrado del barrio en la Vista Lista 3 y compara tres escenarios de hipoteca (fija, variable y mixta) contemplando un margen de seguridad sobre el Euríbor.',
      'Recuerda reservar entre un 10% y un 12% adicional al precio de venta para afrontar impuestos (ITP o IVA), notaría, registro de la propiedad y gestoría.',
    ],
  },
  {
    id: 'art-atico-terraza',
    title: 'Áticos y pisos con terraza de particular: cómo detectar oportunidades reales',
    category: 'Ático de particular',
    date: '21 dic 2026',
    readMinutes: 4,
    imageUrl: '/src/assets/images/hero_mediterranean_home_1798706920403.jpg',
    excerpt:
      'Orientación solar, impermeabilización, vistas y diferencias de precio €/m² al buscar ático o piso con terraza de particular.',
    keywords: [
      'ático de particular',
      'piso con terraza de particular',
      'vivienda luminosa València',
    ],
    targetSearchQuery: 'ático con terraza',
    targetOperation: 'Venta',
    paragraphs: [
      'Los áticos de particular y pisos con terraza habitable son de los inmuebles más buscados de la costa mediterránea. Al analizar el precio por metro cuadrado conviene distinguir los metros útiles interiores de los metros de terraza.',
      'Durante la visita, fíjate en la orientación (este/sureste ofrece luz amable todo el año), la pendiente y sumideros del suelo exterior y el estado de los cerramientos de aluminio o PVC para el confort en verano.',
      'Con la herramienta de dibujo libre en el mapa de RastreaPisos puedes trazar un polígono exacto alrededor de tus calles preferidas y recibir solo viviendas que encajen allí.',
    ],
  },
  {
    id: 'art-seguro-impagos',
    title: 'Seguro de impagos en alquiler de particular: requisitos y cómo comprobar tu viabilidad',
    category: 'Seguro de impagos',
    date: '19 dic 2026',
    readMinutes: 4,
    imageUrl: '/src/assets/images/barrio_cabanyal_1798590110630.jpg',
    excerpt:
      'Qué ratio renta/ingresos exigen las aseguradoras, qué documentación preparar y cómo destacar tu candidatura ante propietarios particulares.',
    keywords: [
      'seguro de impagos alquiler',
      'solvencia inquilino',
      'alquiler seguro particular',
    ],
    targetSearchQuery: 'estudio o piso alquiler',
    targetOperation: 'Alquiler',
    paragraphs: [
      'Cada vez más propietarios que publican su piso de particular solicitan un seguro de impagos de alquiler para garantizar el cobro mensual. Como norma general, las aseguradoras exigen que el alquiler no supere entre el 35% y el 40% de los ingresos netos de los titulares.',
      'En la nueva ficha completa de cada anuncio de alquiler en RastreaPisos puedes usar el comprobador «¿Soy viable para un seguro de impagos?» para conocer tu ratio real, estimar el coste anual orientativo y añadir tu resumen de solvencia directamente al mensaje de WhatsApp.',
      'Si tu contrato es temporal, eres autónomo o estudiante, aportar un avalista solidario en España o combinar dos nóminas facilita notablemente la aprobación.',
    ],
  },
  {
    id: 'art-barrios-valencia',
    title: 'Guía de barrios en València: dónde buscar piso o habitación de particular en 2027',
    category: 'Barrios y zonas',
    date: '15 dic 2026',
    readMinutes: 6,
    imageUrl: '/src/assets/images/news_neighborhood_street_1798706921054.jpg',
    excerpt:
      'Comparativa práctica de precios, metro, ambiente y servicios en Russafa, Benimaclet, Patraix, Aiora y El Cabanyal.',
    keywords: [
      'alquiler València particular',
      'barrios València precios',
      'piso en Russafa particular',
    ],
    targetSearchQuery: 'Russafa',
    targetOperation: 'Alquiler',
    paragraphs: [
      'Elegir barrio determina tanto tu calidad de vida diaria como el presupuesto mensual. Russafa combina gastronomía y ubicación céntrica; Patraix y Aiora ofrecen gran equilibrio familiar; Benimaclet lidera la búsqueda universitaria de habitaciones.',
      'Usa nuestro explorador de barrios para comparar precios medianos reales en venta y alquiler, y salta en un clic al mapa interactivo de cada zona.',
    ],
  },
  {
    id: 'art-valora-casa',
    title: 'Valorar tu casa gratis online: cuánto pedir al vender o alquilar como particular',
    category: 'Propietarios',
    date: '12 dic 2026',
    readMinutes: 4,
    imageUrl: '/src/assets/images/barrio_russafa_1798590109417.jpg',
    excerpt:
      'Cómo ajustar el precio de salida según estado de conservación, extras y comparables reales antes de publicar gratis.',
    keywords: [
      'valorar casa gratis',
      'tasación online vivienda',
      'publicar anuncio gratis particular',
    ],
    targetSearchQuery: 'València',
    targetOperation: 'Venta',
    paragraphs: [
      'Fijar el precio adecuado durante los primeros 15 días multiplica las llamadas de compradores cualificados y evita rebajas innecesarias después.',
      'Con «Valora tu inmueble» puedes obtener al instante una horquilla mínima, estimada y máxima basada en los datos reales del catálogo, comparar tu precio deseado frente al mercado y solicitar tasación oficial homologada si la necesitas para banco.',
    ],
  },
  {
    id: 'art-agencias-encubiertas',
    title: 'Cómo detectar inmobiliarias encubiertas y tratar solo con particulares reales',
    category: 'Consejos legales',
    date: '05 dic 2026',
    readMinutes: 3,
    imageUrl: '/src/assets/images/agency_advisory_meeting_1798706921156.jpg',
    excerpt:
      'Señales en teléfonos repetidos, textos y fotos para distinguir un piso o chalet de particular auténtico.',
    keywords: [
      'inmobiliarias encubiertas',
      'anuncios verificados particulares',
      'sin intermediarios',
    ],
    targetSearchQuery: 'piso particular',
    targetOperation: 'Alquiler',
    paragraphs: [
      'Revisar cuántos anuncios comparten el mismo número de teléfono es una de las formas más rápidas de detectar intermediarios disfrazados de particulares.',
      'RastreaPisos señala los anuncios con teléfonos repetidos y recoge reportes de la comunidad para ahorrar tiempo y proteger tu búsqueda de comisiones ocultas.',
    ],
  },
];

export interface PressMilestone {
  id: string;
  tag: string;
  title: string;
  summary: string;
  dateLabel: string;
}

export const PRESS_MILESTONES: ReadonlyArray<PressMilestone> = [
  {
    id: 'press-1',
    tag: 'Producto',
    title: 'Nuevo tasador orientativo basado en comparables reales del catálogo',
    summary:
      'RastreaPisos incorpora una herramienta gratuita de valoración en venta y alquiler calculada directamente sobre la oferta activa por barrio y localidad.',
    dateLabel: 'Diciembre 2026',
  },
  {
    id: 'press-2',
    tag: 'Alquiler seguro',
    title: 'Ficha completa con URL propia y viabilidad para seguro de impagos',
    summary:
      'Cada inmueble cuenta ahora con su propia ficha compartible, calculadora hipotecaria, propiedades similares y análisis orientativo de solvencia.',
    dateLabel: 'Diciembre 2026',
  },
  {
    id: 'press-3',
    tag: 'Comunidad',
    title: 'Espacio «Compradores e inquilinos que buscan» con vivienda y habitación',
    summary:
      'Propietarios, compradores e inquilinos de piso o habitación conectan directamente con presupuestos reales y mapa interactivo de la demanda.',
    dateLabel: 'Diciembre 2026',
  },
];
