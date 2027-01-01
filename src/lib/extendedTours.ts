import type { AppView } from '../types';

export type ExtendedTourVisibility = 'public' | 'agency_or_admin' | 'admin_only';

export type ExtendedTourCategory = 'platform' | 'agency_microsite';

export interface ExtendedTourStep {
  id: string;
  badge: string;
  title: string;
  summary: string;
  howTo: string;
  bullets: string[];
  /** Optional CSS selector (usually `[data-tour="..."]`) highlighted on screen with a spotlight ring. */
  targetSelector?: string;
  /** Optional scroll alignment when bringing the highlighted element into view. */
  scrollAlign?: 'start' | 'center' | 'end';
}

export interface ExtendedTourDefinition {
  id: string;
  category: ExtendedTourCategory;
  visibility: ExtendedTourVisibility;
  label: string;
  shortLabel: string;
  description: string;
  /** Target AppView in RastreaPisos (for platform tours). */
  appView?: AppView;
  /** When true, launching this platform tour opens Buscar in map + draw mode. */
  openMapDraw?: boolean;
  /** Target page slug inside the agency microsite (for agency_microsite tours). */
  micrositePageSlug?: string;
  steps: ExtendedTourStep[];
}

export interface TourVisibilityContext {
  isAuthenticated?: boolean;
  isAdmin?: boolean;
  isAgency?: boolean;
  isFreemium?: boolean;
}

export const MAP_DRAW_TOUR_ID = 'dibujar-zona';

export const PLATFORM_EXTENDED_TOURS: readonly ExtendedTourDefinition[] = [
  {
    id: MAP_DRAW_TOUR_ID,
    category: 'platform',
    visibility: 'public',
    label: 'Dibujar zona en el mapa',
    shortLabel: 'Dibujar zona',
    description:
      'Guía paso a paso para activar el modo dibujo, marcar tus calles sobre el mapa, aplicar la zona, editarla o usar el radio en kilómetros.',
    appView: 'buscar',
    openMapDraw: true,
    steps: [
      {
        id: 'draw-1',
        badge: 'Paso 1 de 6 · Situarse en el mapa',
        title: 'Centra el mapa en tu ciudad o barrio',
        summary:
          'Antes de trazar tu zona, sitúa el mapa en las calles que te interesan para dibujar con precisión.',
        howTo:
          'En la parte superior del mapa tienes accesos rápidos («València», «Gandía», «Torrent»...) y en la esquina los botones «+» y «−» (o la rueda del ratón) para acercar o alejar.',
        bullets: [
          'Cuanto más acerques el mapa, mejor verás cada calle, plaza o parada de metro.',
          'Puedes arrastrar el mapa manteniendo pulsado el botón izquierdo del ratón (o el dedo en el móvil).',
        ],
      },
      {
        id: 'draw-2',
        badge: 'Paso 2 de 6 · Activar dibujo',
        title: 'Pulsa el botón «Dibujar zona»',
        summary:
          'Este botón activa el modo polígono: convierte el ratón en un lápiz para rodear exactamente tu área favorita.',
        howTo:
          'Búscalo en la barra de controles superior del mapa y haz clic una sola vez. Verás que cambia a verde y pasa a decir «Dibujando…».',
        bullets: [
          'Al activarse aparece un recuadro verde con las instrucciones y los botones de control.',
          'Cada clic que hagas sobre el mapa a partir de ahora colocará una esquina verde.',
        ],
      },
      {
        id: 'draw-3',
        badge: 'Paso 3 de 6 · Marcar vértices',
        title: 'Haz clic en 3 o más puntos rodeando tu zona',
        summary:
          'Cada clic coloca un vértice verde y traza automáticamente la línea con el punto anterior para formar tu contorno.',
        howTo:
          'Haz clic en las esquinas de tu zona en orden (por ejemplo: norte, este, sur y oeste). A partir del tercer punto verás un sombreado verde y el número en directo de anuncios que caen dentro.',
        bullets: [
          'Necesitas mínimo 3 puntos para poder cerrar y aplicar el polígono.',
          'Si colocas un punto mal, pulsa «Deshacer» (o «Deshacer punto») para borrar solo el último sin empezar de cero.',
        ],
      },
      {
        id: 'draw-4',
        badge: 'Paso 4 de 6 · Aplicar zona',
        title: 'Pulsa «Aplicar y ver X» para filtrar',
        summary:
          'El botón verde inferior aplica el polígono y muestra únicamente los inmuebles que están dentro de las calles que has rodeado.',
        howTo:
          'Haz clic en la barra flotante de la parte inferior del mapa donde pone «Aplicar y ver X», o cierra la forma pulsando directamente sobre el primer punto verde que marcaste.',
        bullets: [
          'El mapa hace zoom automáticamente hacia tu polígono para que veas todos los marcadores claros.',
          'La barra flotante siempre permanece visible aunque hayas bajado con el scroll.',
        ],
      },
      {
        id: 'draw-5',
        badge: 'Paso 5 de 6 · Ver, editar o quitar',
        title: 'Revisa los resultados, ajusta o limpia el área',
        summary:
          'Con la zona aplicada tienes tres botones rápidos para controlar el listado sin perder el resto de filtros.',
        howTo:
          'Pulsa «Ver resultados (X)» para bajar al listado filtrado, «Editar» para añadir o quitar puntos del contorno, o «Quitar» / «Quitar zona» para volver a ver toda la ciudad.',
        bullets: [
          '«Centrar» recoloca el mapa en la zona principal manteniendo tus filtros.',
          '«Ver todo» aleja el mapa para comprobar anuncios en otras localidades cercanas.',
        ],
      },
      {
        id: 'draw-6',
        badge: 'Paso 6 de 6 · Filtrar por radio',
        title: 'Alternativa rápida: «Filtrar por mapa»',
        summary:
          'Si prefieres un círculo exacto en lugar de dibujar esquinas, usa el filtro por radio alrededor de un punto de referencia.',
        howTo:
          'Pulsa «Filtrar por mapa» junto a «Dibujar zona», elige un punto o parada clave y selecciona la distancia (0,5 km, 1 km, 2 km…).',
        bullets: [
          'Perfecto para buscar cerca del trabajo, la universidad o el colegio.',
          'Se combina con precio, habitaciones, baños, operación y fotos.',
        ],
      },
    ],
  },
  {
    id: 'inicio',
    category: 'platform',
    visibility: 'public',
    label: 'Portada de Inicio',
    shortLabel: 'Inicio',
    description:
      'Recorrido paso a paso por el menú superior, los titulares principales, el buscador inteligente por texto o voz, los accesos rápidos y la publicación gratuita.',
    appView: 'inicio',
    steps: [
      {
        id: 'inicio-1',
        badge: 'Paso 1 de 6 · Cabecera y navegación',
        title: 'Barra superior: logo, menú principal, idioma y cuenta',
        summary:
          'Desde arriba puedes volver siempre a Inicio, entrar en Buscar, Tienda, Carrito, Mi cuenta, cambiar el idioma o cerrar sesión.',
        howTo:
          'El logo «RastreaPisos» está arriba a la izquierda. En el centro tienes las secciones (según tu perfil) y a la derecha el selector de idioma con bandera y tu botón de cuenta.',
        bullets: [
          'Cada botón cambia al instante de pantalla sin perder tus filtros guardados.',
          'En modo Inmobiliaria el menú se simplifica para que te centres en lo que usas.',
        ],
      },
      {
        id: 'inicio-2',
        badge: 'Paso 2 de 6 · Titulares y carrusel',
        title: 'Banner principal con propuestas para cada perfil',
        summary:
          'El titular superior resume las ventajas de RastreaPisos para compradores, inquilinos, propietarios y agencias.',
        howTo:
          'La diapositiva rota automáticamente, pero puedes pulsar los puntos indicadores bajo el subtítulo para cambiarla manualmente.',
        bullets: [
          'Cada mensaje destaca una herramienta real disponible en la plataforma.',
        ],
      },
      {
        id: 'inicio-3',
        badge: 'Paso 3 de 6 · Selector Venta o Alquiler',
        title: 'Elige primero el tipo de operación',
        summary:
          'Justo encima de la caja de búsqueda tienes las pestañas «Venta» y «Alquiler» para acotar el buscador desde el primer clic.',
        howTo:
          'Pulsa «Venta» si quieres comprar o «Alquiler» si buscas piso o habitación para alquilar. La pestaña activa queda marcada en azul oscuro.',
        bullets: [
          'Puedes cambiar de operación en cualquier momento antes o después de buscar.',
        ],
      },
      {
        id: 'inicio-4',
        badge: 'Paso 4 de 6 · Barra de búsqueda y micrófono',
        title: 'Busca escribiendo, por voz o con las 4 opciones rápidas',
        summary:
          'La barra central entiende frases naturales como «piso de 80 m² en Ruzafa hasta 1.100 €» y también acepta dictado por voz.',
        howTo:
          'Haz clic dentro de la barra para abrir las 4 formas de búsqueda (Cerca de ti, Búsqueda inteligente, Referencia/Teléfono o Por mapa). Pulsa el icono de micrófono para dictar tu frase o «Buscar» (naranja) para lanzar la búsqueda.',
        bullets: [
          'La frase dictada se escribe dentro de la celda para que puedas revisarla antes de buscar.',
          'Pulsa la tecla Esc para cerrar el desplegable cuando quieras.',
        ],
      },
      {
        id: 'inicio-5',
        badge: 'Paso 5 de 6 · Cuatro accesos rápidos',
        title: 'Herramientas clave justo debajo del buscador',
        summary:
          'Sin necesidad de navegar por menús, tienes acceso directo a las 4 funciones más usadas del portal.',
        howTo:
          'Pulsa la tarjeta que necesites: «¿Cómo llegar a tu inmueble ideal?», «Valora tu inmueble», «Calcula hipoteca rápido» o «Compradores e Inquilinos que buscan».',
        bullets: [
          'Debajo puedes activar o desactivar «Solo particulares» si también quieres incluir anuncios de agencias.',
          'También tienes acceso directo a «Dibujar zona en el mapa».',
        ],
      },
      {
        id: 'inicio-6',
        badge: 'Paso 6 de 6 · Publicación gratuita y actualidad',
        title: 'Publicar en 3 pasos, guías y boletín',
        summary:
          'Al bajar por la portada encuentras el acceso para publicar un inmueble gratis, novedades del sector y el registro de avisos.',
        howTo:
          'Haz scroll hacia abajo y pulsa «Publicar ahora gratis» para entrar al formulario guiado con menú de anclas a la izquierda.',
        bullets: [
          'También puedes abrir a Lupita (el botón circular abajo a la derecha) para buscar hablando o escribiendo.',
        ],
      },
    ],
  },
  {
    id: 'buscar-filtros',
    category: 'platform',
    visibility: 'public',
    label: 'Filtros, tarjetas y botones de cada anuncio',
    shortLabel: 'Filtros y tarjetas',
    description:
      'Recorrido por la búsqueda sin tildes, filtros Recientes y con foto, botones de cada tarjeta (zona, qué hay cerca, fotos reales, agenda) y banners de agencia.',
    appView: 'buscar',
    steps: [
      {
        id: 'bf-1',
        badge: 'Paso 1 de 5 · Provincia y zona sin tildes',
        title: 'Escribe sin preocuparte por tildes ni mayúsculas',
        summary:
          'El buscador de Provincia, Ciudad y Barrio normaliza el texto automáticamente.',
        howTo:
          'Abre el desplegable de Provincia o Zona y escribe «vale» o «valencia»: verás aparecer tanto «Valencia» como «València».',
        bullets: [
          'Solo aparecen ubicaciones que tienen anuncios activos disponibles.',
        ],
      },
      {
        id: 'bf-2',
        badge: 'Paso 2 de 5 · Recientes y fotos',
        title: 'Filtra por «Recientes (30 días)» y «Anuncios con foto SI o NO»',
        summary:
          'Antes de mostrar el listado puedes limitar la antigüedad de los anuncios y elegir si quieres ver solo anuncios con fotos.',
        howTo:
          'En la ventana de filtros iniciales o en el panel lateral selecciona «Recientes (últimos 30 días)» o «Todos», y marca «Anuncios con foto SI o NO».',
        bullets: [
          'El filtro «Anuncios con foto SI o NO» mantiene el mismo nombre en toda la web.',
          'Puedes cambiarlo en cualquier momento sin perder el resto de filtros.',
        ],
      },
      {
        id: 'bf-3',
        badge: 'Paso 3 de 5 · Zona y qué hay cerca',
        title: 'Botones «¿Cómo es la zona?» y «Ver qué hay cerca»',
        summary:
          'Cada tarjeta en Lista 1, Lista 2 y Lista 3 incluye accesos claros en azul suave para analizar el entorno antes de llamar.',
        howTo:
          'Pulsa «¿Cómo es la zona?» para leer el perfil del barrio o «Ver qué hay cerca» para abrir el mapa con supermercados, transporte, colegios y servicios alrededor.',
        bullets: [
          'Te ahorra desplazamientos innecesarios cuando buscas en barrios nuevos.',
        ],
      },
      {
        id: 'bf-4',
        badge: 'Paso 4 de 5 · Fotos reales, ficha y agenda',
        title: 'Ver X fotos reales del anuncio, ficha completa y cita',
        summary:
          'Cuando el anuncio original indica el número de imágenes, el botón te muestra exactamente cuántas fotos tiene.',
        howTo:
          'Pulsa «Ver X fotos reales del anuncio original» para abrirlas, «Ver nuestra ficha» para revisar los detalles internos, o «Agendar visita» para guardarla en tu calendario.',
        bullets: [
          'También puedes guardar favoritos, escribir notas privadas y marcar estados.',
        ],
      },
      {
        id: 'bf-5',
        badge: 'Paso 5 de 5 · Agencias destacadas',
        title: 'Bloques de agencia intercalados con diseño variado',
        summary:
          'Cada cierto número de resultados aparecen bloques de agencias recomendadas con distintos diseños para no resultar repetitivos.',
        howTo:
          'Pulsa en cualquiera de ellos para visitar el microsite público de la agencia. Desde el panel Admin se controla si se muestran y cada cuántos anuncios.',
        bullets: [
          'Permite descubrir agencias locales verificadas mientras buscas vivienda.',
        ],
      },
    ],
  },
  {
    id: 'herramientas',
    category: 'platform',
    visibility: 'public',
    label: 'Herramientas y atajos personales',
    shortLabel: 'Herramientas',
    description:
      'Recorrido paso a paso por toda la pantalla de Herramientas: cabecera, contador, buscador con salto directo, «¿Qué hace?», grupos dorados, tarjetas de atajos y modo Edición completo.',
    appView: 'herramientas',
    steps: [
      {
        id: 'herr-1',
        badge: 'Paso 1 de 9 · Volver atrás',
        title: 'Botones superiores «Volver a Mi cuenta» y «Buscar anuncios»',
        summary:
          'En la esquina superior izquierda tienes los accesos para salir de Herramientas sin perder lo que has guardado.',
        howTo:
          'Pulsa «Volver a Mi cuenta» para regresar a tu panel personal, o «Buscar anuncios» para saltar directamente al listado de viviendas.',
        bullets: [
          'Todos tus cambios de Herramientas se guardan automáticamente en tu cuenta / navegador.',
        ],
        targetSelector: '[data-tour="tools-back-btn"]',
        scrollAlign: 'center',
      },
      {
        id: 'herr-2',
        badge: 'Paso 2 de 9 · Contador de tu tablero',
        title: 'Cuántos grupos y atajos tienes activos',
        summary:
          'Arriba a la derecha aparece siempre el resumen numérico de tu tablero.',
        howTo:
          'Mira el texto «X grupos · Y atajos» para saber al instante cuántos bloques y enlaces rápidos tienes organizados.',
        bullets: [
          'Se actualiza en directo cada vez que añades, eliminas o restauras grupos o botones.',
        ],
        targetSelector: '[data-tour="tools-counter"]',
        scrollAlign: 'center',
      },
      {
        id: 'herr-3',
        badge: 'Paso 3 de 9 · Título y barra principal',
        title: 'Cabecera «HERRAMIENTAS»: tu chuleta visual del día a día',
        summary:
          'Esta barra fija reúne el título, el buscador instantáneo, la ayuda rápida y el botón para editar tu tablero.',
        howTo:
          'Desde aquí controlas toda la página sin tener que desplazarte abajo.',
        bullets: [
          'Pensada para reunir Hacienda, Catastro, bancos, redes sociales, portales y programas de trabajo en un solo sitio.',
        ],
        targetSelector: '[data-tour="tools-title"]',
        scrollAlign: 'center',
      },
      {
        id: 'herr-4',
        badge: 'Paso 4 de 9 · Buscador instantáneo',
        title: 'Encuentra cualquier web y salta directo a su tarjeta',
        summary:
          'La caja central con borde dorado filtra tanto nombres de grupos como botones individuales.',
        howTo:
          'Haz clic en «Buscar (hacienda, banco, catastro...)» y escribe una palabra. Aparecerá un desplegable con resultados: pulsa uno (o Enter) para que la pantalla baje sola hasta ese botón y lo resalte en amarillo. Pulsa la «X» para limpiar.',
        bullets: [
          'No hace falta escribir tildes ni mayúsculas.',
          'Ideal cuando acumulas decenas de atajos.',
        ],
        targetSelector: '[data-tour="tools-search-input"]',
        scrollAlign: 'center',
      },
      {
        id: 'herr-5',
        badge: 'Paso 5 de 9 · Botón «¿Qué hace?»',
        title: 'Explicación sencilla de la pantalla',
        summary:
          'El botón «¿Qué hace?» abre y cierra un recuadro amarillo con las 4 claves básicas de uso.',
        howTo:
          'Púlsalo una vez para desplegar la guía rápida (Buscar, Editar, Iconos y Terminar). Púlsalo de nuevo o haz clic en la «X» del recuadro para cerrarlo.',
        bullets: [
          'Perfecto para recordar cómo funcionan los iconos automáticos o la restauración de la plantilla.',
        ],
        targetSelector: '[data-tour="tools-help-toggle"]',
        scrollAlign: 'center',
      },
      {
        id: 'herr-6',
        badge: 'Paso 6 de 9 · Grupos con marco dorado',
        title: 'Cómo se organizan los bloques temáticos',
        summary:
          'Cada grupo tiene un icono de color, un título en mayúsculas doradas y una cuadrícula de tarjetas.',
        howTo:
          'Baja con el scroll para recorrer todos tus grupos (por ejemplo: organismos oficiales, bancos, portales inmobiliarios o redes sociales).',
        bullets: [
          'Cada grupo acepta tantos atajos como necesites.',
          'En modo edición puedes subir o bajar grupos enteros con las flechas.',
        ],
        targetSelector: '[data-tour="tools-first-group"]',
        scrollAlign: 'start',
      },
      {
        id: 'herr-7',
        badge: 'Paso 7 de 9 · Tarjetas de atajo',
        title: 'Abrir cualquier enlace externo en un clic',
        summary:
          'Cada botón blanco muestra el icono (favicon automático o imagen personalizada) y el nombre claro de la herramienta.',
        howTo:
          'Haz clic en cualquier tarjeta para abrir la web correspondiente en una nueva pestaña del navegador sin cerrar RastreaPisos.',
        bullets: [
          'Si dejas el ratón encima verás un aviso con el nombre y la dirección completa.',
        ],
        targetSelector: '[data-tour="tools-first-shortcut"]',
        scrollAlign: 'center',
      },
      {
        id: 'herr-8',
        badge: 'Paso 8 de 9 · Botón dorado «Editar»',
        title: 'Activa el modo edición para crear, mover o borrar',
        summary:
          'Este botón transforma la página en un editor visual donde puedes añadir grupos, botones, iconos y reorganizar todo.',
        howTo:
          'Pulsa «Editar». Arriba aparecerán «NUEVO GRUPO» y «TERMINAR», y debajo una barra con el enlace «Restaurar plantilla» por si algún día quieres volver al diseño inicial.',
        bullets: [
          'Dentro de cada grupo aparecerá el recuadro discontinuo «+ AÑADIR» para crear nuevos atajos.',
          'En cada botón verás 4 iconos pequeños: flecha izquierda, flecha derecha, lápiz (editar nombre/URL/icono) y papelera (eliminar).',
        ],
        targetSelector: '[data-tour="tools-edit-btn"]',
        scrollAlign: 'center',
      },
      {
        id: 'herr-9',
        badge: 'Paso 9 de 9 · Arrastrar y guardar cambios',
        title: 'Reordena arrastrando y pulsa «TERMINAR»',
        summary:
          'Con el modo edición activo puedes arrastrar cualquier tarjeta con el ratón (incluso de un grupo a otro) o usar las flechas.',
        howTo:
          'Al terminar de añadir o mover tus botones, pulsa el botón dorado «TERMINAR» arriba a la derecha para salir del modo edición y confirmar que todo queda guardado.',
        bullets: [
          'Al añadir un botón y pegar su URL, el icono de la web se intenta cargar automáticamente; también puedes subir tu propia imagen o pegar una URL de icono.',
          'El borrado de grupos siempre pide confirmación («Sí» / «No») para evitar errores.',
        ],
        targetSelector: '[data-tour="tools-groups-stack"]',
        scrollAlign: 'start',
      },
    ],
  },
  {
    id: 'valora-tu-casa',
    category: 'platform',
    visibility: 'public',
    label: 'Valora tu inmueble',
    shortLabel: 'Valoración',
    description:
      'Guía paso a paso para introducir los datos de tu vivienda, interpretar la horquilla mínima/media/máxima y dar el siguiente paso.',
    appView: 'valora-tu-casa',
    steps: [
      {
        id: 'valora-1',
        badge: 'Paso 1 de 4 · Operación y tipo de inmueble',
        title: 'Indica si quieres valorar venta o alquiler',
        summary:
          'Selecciona primero el tipo de operación y qué tipo de propiedad es (piso, ático, chalet, estudio, local…).',
        howTo:
          'Pulsa la opción correspondiente en la cabecera del formulario para que el cálculo use comparables adecuados.',
        bullets: ['Sirve tanto para propietarios como para compradores que quieren comprobar si un precio es justo.'],
      },
      {
        id: 'valora-2',
        badge: 'Paso 2 de 4 · Ubicación y superficie',
        title: 'Completa ciudad, barrio, metros y habitaciones',
        summary:
          'La zona y los metros cuadrados son los dos datos que más peso tienen en la estimación de mercado.',
        howTo:
          'Rellena ciudad, barrio, superficie útil o construida, número de habitaciones y baños.',
        bullets: ['Cuanto más precisos sean los datos, más ajustada será la horquilla final.'],
      },
      {
        id: 'valora-3',
        badge: 'Paso 3 de 4 · Estado y extras',
        title: 'Marca el estado de conservación y comodidades',
        summary:
          'Extras como ascensor, terraza, garaje o reforma reciente ajustan al alza o a la baja el precio estimado.',
        howTo:
          'Selecciona el estado (obra nueva, reformado, buen estado, a reformar) y marca las casillas de extras que tenga tu vivienda.',
        bullets: ['Puedes probar diferentes combinaciones para ver cuánto influye cada mejora.'],
      },
      {
        id: 'valora-4',
        badge: 'Paso 4 de 4 · Horquilla y siguientes pasos',
        title: 'Interpreta mínimo, medio y máximo',
        summary:
          'Al calcular verás una horquilla clara, comparables cercanos y accesos directos para continuar.',
        howTo:
          'Desde el resultado puedes saltar a la calculadora de hipoteca, publicar tu anuncio gratis con datos pre-rellenados o pedir ayuda a una agencia verificada.',
        bullets: ['También puedes guardar varias valoraciones para compararlas.'],
      },
    ],
  },
  {
    id: 'compradores',
    category: 'platform',
    visibility: 'public',
    label: 'Compradores e Inquilinos que buscan',
    shortLabel: 'Demandas',
    description:
      'Cómo explorar demandas reales de compra o alquiler, filtrarlas por zona y presupuesto y conectar tu inmueble con interesados.',
    appView: 'compradores',
    steps: [
      {
        id: 'comp-1',
        badge: 'Paso 1 de 4 · Operación y filtros',
        title: 'Filtra por compra o alquiler, zona y presupuesto',
        summary:
          'Esta pantalla muestra personas que están buscando activamente vivienda o habitación y dicen cuánto pueden pagar.',
        howTo:
          'Usa los controles superiores para alternar entre Compra y Alquiler, escribir una localidad o acotar por tipo de inmueble y presupuesto.',
        bullets: ['Perfecto para propietarios e inmobiliarias que quieren ir al grano.'],
      },
      {
        id: 'comp-2',
        badge: 'Paso 2 de 4 · Leer cada ficha de demanda',
        title: 'Qué información verás en cada tarjeta',
        summary:
          'Cada demanda resume lo imprescindible para saber si tu vivienda encaja.',
        howTo:
          'Revisa la zona deseada, el presupuesto máximo, el tipo de inmueble, los metros o habitaciones y el perfil orientativo.',
        bullets: ['Los datos personales privados nunca quedan expuestos públicamente.'],
      },
      {
        id: 'comp-3',
        badge: 'Paso 3 de 4 · Ofrecer tu inmueble',
        title: 'Salta a valorar o publicar gratis si tienes un encaje',
        summary:
          'Desde los botones superiores puedes dar el siguiente paso sin perder el contexto.',
        howTo:
          'Pulsa «Publicar gratis» para subir tu vivienda o «Valora tu inmueble» para comprobar si tu precio coincide con lo que buscan los compradores.',
        bullets: ['Publicar tu anuncio te permite recibir contactos directos de interesados reales.'],
      },
      {
        id: 'comp-4',
        badge: 'Paso 4 de 4 · Volver al buscador',
        title: 'Combínalo con el catálogo general',
        summary:
          'Si eres comprador o inquilino, también puedes revisar los anuncios ya disponibles.',
        howTo:
          'Usa el botón superior de vuelta al buscador para filtrar viviendas activas en esas mismas zonas.',
        bullets: ['Así comparas oferta real frente a demanda activa en un minuto.'],
      },
    ],
  },
  {
    id: 'publicar-gratis',
    category: 'platform',
    visibility: 'public',
    label: 'Publicar anuncio gratis (3 pasos)',
    shortLabel: 'Publicar gratis',
    description:
      'Alta completa guiada con menú de anclas a la izquierda para cubrir fotos, datos básicos, ubicación, extras, contacto y revisión final.',
    appView: 'publicar-gratis',
    steps: [
      {
        id: 'pub-1',
        badge: 'Paso 1 de 5 · Índice lateral con anclas',
        title: 'Navega por cada bloque desde el panel izquierdo',
        summary:
          'Tienes un índice fijo a la izquierda con enlaces directos a Fotos, Datos básicos, Ubicación, Características, Contacto, Descripción y Revisar.',
        howTo:
          'Haz clic en cualquiera de esos apartados para saltar directamente sin hacer scroll largo. Los bloques completados muestran un icono verde.',
        bullets: ['Así nunca pierdes el hilo aunque el anuncio sea muy completo.'],
      },
      {
        id: 'pub-2',
        badge: 'Paso 2 de 5 · Subir fotos claras',
        title: 'Añade las fotografías de la vivienda',
        summary:
          'Las fotos luminosas y horizontales multiplican los clics y visitas.',
        howTo:
          'Sube las imágenes desde tu ordenador o móvil, revisa que estén bien orientadas y coloca la más atractiva en primer lugar como portada.',
        bullets: ['Evita capturas con texto encima o fotos muy oscuras.'],
      },
      {
        id: 'pub-3',
        badge: 'Paso 3 de 5 · Datos básicos y ubicación',
        title: 'Define operación, precio, metros y zona',
        summary:
          'Indica si es venta o alquiler, precio exacto, superficie, habitaciones, baños y dirección aproximada o exacta.',
        howTo:
          'Completa cada campo obligatorio con números claros y sin símbolos extraños.',
        bullets: ['Puedes guardar y volver atrás en cualquier momento sin perder lo escrito.'],
      },
      {
        id: 'pub-4',
        badge: 'Paso 4 de 5 · Extras, descripción y contacto',
        title: 'Marca comodidades y deja tu vía de contacto',
        summary:
          'Cuantos más extras marques (ascensor, terraza, garaje, aire acondicionado, mascotas…), en más filtros aparecerá tu anuncio.',
        howTo:
          'Redacta una descripción honesta destacando lo mejor del piso y del barrio, y verifica tu teléfono o correo.',
        bullets: ['Indica también el horario en el que prefieres recibir llamadas o WhatsApps.'],
      },
      {
        id: 'pub-5',
        badge: 'Paso 5 de 5 · Revisar y publicar',
        title: 'Comprueba la vista previa antes de activar',
        summary:
          'El último bloque muestra exactamente cómo verán tu anuncio los interesados.',
        howTo:
          'Repasa precio, fotos y teléfono y pulsa el botón de publicar. Después podrás editarlo, pausarlo o borrarlo desde «Mis anuncios».',
        bullets: ['Si prefieres delegar visitas y contratos, también puedes optar por gestionarlo con una agencia verificada.'],
      },
    ],
  },
  {
    id: 'barrios',
    category: 'platform',
    visibility: 'public',
    label: 'Comparador de barrios',
    shortLabel: 'Barrios',
    description:
      'Cómo buscar y comparar zonas lado a lado, revisar precios orientativos y ambiente, y saltar a los anuncios de cada barrio.',
    appView: 'barrios',
    steps: [
      {
        id: 'barrios-1',
        badge: 'Paso 1 de 3 · Elegir ciudad y filtrar',
        title: 'Busca y filtra por tipo de ambiente',
        summary:
          'Explora zonas familiares, céntricas, universitarias o de inversión antes de salir a visitar viviendas.',
        howTo:
          'Usa el buscador de barrio y los filtros superiores para centrarte únicamente en las zonas que encajan con tu estilo de vida.',
        bullets: ['Te permite descubrir barrios alternativos con mejor relación calidad-precio.'],
      },
      {
        id: 'barrios-2',
        badge: 'Paso 2 de 3 · Comparar datos clave',
        title: 'Revisa precios medios y servicios',
        summary:
          'Cada ficha resume el perfil del barrio, el tipo de vivienda habitual y una referencia de precios.',
        howTo:
          'Pon dos o más zonas en perspectiva para ajustar tu presupuesto con expectativas realistas.',
        bullets: ['Muy útil si te mudas a una ciudad nueva.'],
      },
      {
        id: 'barrios-3',
        badge: 'Paso 3 de 3 · Ver anuncios del barrio',
        title: 'Salta directamente al buscador o mapa filtrado',
        summary:
          'Una vez elegido tu barrio favorito, pasa en un clic a ver las viviendas disponibles allí.',
        howTo:
          'Pulsa el acceso hacia los anuncios del barrio y combínalo con «Dibujar zona» para acotar exactamente hasta tus calles favoritas.',
        bullets: ['Ahorra tiempo y te evita revisar anuncios fuera de tu zona objetivo.'],
      },
    ],
  },
  {
    id: 'agencia',
    category: 'platform',
    visibility: 'public',
    label: 'Vender o alquilar con agencia',
    shortLabel: 'Con agencia',
    description:
      'Cómo consultar la agencia local verificada recomendada, abrir su microsite público y enviar tu solicitud de contacto.',
    appView: 'agencia',
    steps: [
      {
        id: 'agencia-1',
        badge: 'Paso 1 de 3 · Agencia recomendada',
        title: 'Conoce a la agencia local verificada',
        summary:
          'Esta pantalla te presenta a la agencia colaboradora destacada (como INVERSIMEDIA) para delegar visitas, negociación y contratos.',
        howTo:
          'Revisa su zona de trabajo, servicios incluidos y forma de contactar antes de tomar una decisión.',
        bullets: ['Accesible para cualquier visitante, esté registrado o no.'],
      },
      {
        id: 'agencia-2',
        badge: 'Paso 2 de 3 · Abrir su microsite público',
        title: 'Visita su web completa con cartera y reseñas',
        summary:
          'Desde aquí puedes abrir en un clic el microsite propio de la agencia para ver sus viviendas, blog, hipoteca, valoración y opiniones.',
        howTo:
          'Pulsa el botón para abrir el microsite público. Siempre podrás volver a RastreaPisos pulsando el logo superior.',
        bullets: ['Te permite comprobar cómo presentan los inmuebles de otros propietarios.'],
      },
      {
        id: 'agencia-3',
        badge: 'Paso 3 de 3 · Solicitar propuesta',
        title: 'Envía los datos básicos de tu vivienda',
        summary:
          'Completa el formulario rápido para que el equipo te contacte con un plan de comercialización.',
        howTo:
          'Indica operación (venta o alquiler), tipo de vivienda, zona, plazo y teléfono. Al enviar recibirás una referencia de seguimiento.',
        bullets: ['Puedes combinarlo con la valoración gratuita previa.'],
      },
    ],
  },
  {
    id: 'planes',
    category: 'platform',
    visibility: 'public',
    label: 'Planes por perfil',
    shortLabel: 'Planes',
    description:
      'Cómo comparar las opciones para comprador/inquilino, propietario e inmobiliaria, revisar prestaciones y pasar a la tienda.',
    appView: 'planes',
    steps: [
      {
        id: 'planes-1',
        badge: 'Paso 1 de 3 · Elegir perfil',
        title: 'Selecciona comprador/inquilino, propietario o agencia',
        summary:
          'Los planes están agrupados según el uso que le das a RastreaPisos para que no pagues por lo que no necesitas.',
        howTo:
          'Pulsa las pestañas o revisa las tarjetas de cada perfil para ver claramente qué incluye cada nivel.',
        bullets: ['Las inmobiliarias cuentan con su propio microsite público editable y CRM privado.'],
      },
      {
        id: 'planes-2',
        badge: 'Paso 2 de 3 · Comparar prestaciones y precios',
        title: 'Duración y precio claros sin renovaciones ocultas',
        summary:
          'Cada tarjeta indica qué desbloquea, cuántos días dura y el importe exacto.',
        howTo:
          'Fíjate en las ventajas con marca verde de cada columna para elegir la opción que mejor encaja contigo.',
        bullets: ['Puedes empezar con acceso gratuito o de prueba antes de pasar a un plan superior.'],
      },
      {
        id: 'planes-3',
        badge: 'Paso 3 de 3 · Activar o consultar',
        title: 'Añadir a la tienda o resolver dudas con soporte',
        summary:
          'Cuando sepas qué modalidad prefieres, puedes pasar a la tienda o escribir a soporte.',
        howTo:
          'Pulsa el botón del plan para ir al carrito/tienda, o usa el contacto si necesitas factura o condiciones especiales para agencias.',
        bullets: ['Transparencia total antes de confirmar el pago.'],
      },
    ],
  },
  {
    id: 'microsite-panel',
    category: 'platform',
    visibility: 'agency_or_admin',
    label: 'Panel y plantilla de microsite (Inmobiliaria / Admin)',
    shortLabel: 'Panel microsite',
    description:
      'Recorrido interno paso a paso para gestionar identidad, colores, cartera, CRM privado, documentos y plantilla multi-agencia.',
    appView: 'microsite-panel',
    steps: [
      {
        id: 'mp-1',
        badge: 'Paso 1 de 5 · Acceso exclusivo',
        title: 'Panel privado solo para Inmobiliaria y Admin',
        summary:
          'Este panel interno personaliza la web pública de la agencia. Los usuarios invitados, Freemium o clientes particulares nunca ven este apartado.',
        howTo:
          'Accede desde «Mi cuenta → Microsite y plantilla de agencia» o desde el botón «Editar microsite» que ves en la franja superior cuando visitas tu web.',
        bullets: ['Admin puede crear y supervisar múltiples agencias; cada inmobiliaria edita solo su propia plantilla.'],
      },
      {
        id: 'mp-2',
        badge: 'Paso 2 de 5 · Marca, colores y oficina',
        title: 'Configura logo, monograma, paleta y contacto',
        summary:
          'Define la identidad visual y los datos de contacto que se muestran en la cabecera, portada, contacto y pie de página.',
        howTo:
          'Actualiza logo, color principal, acento dorado, teléfono, WhatsApp, email, dirección, horario y coordenadas del mapa, y pulsa Guardar.',
        bullets: ['Los cambios se reflejan al instante en la URL pública (por ejemplo `/inversimedia`).'],
      },
      {
        id: 'mp-3',
        badge: 'Paso 3 de 5 · Cartera, servicios y blog',
        title: 'Gestiona inmuebles propios, artículos y páginas',
        summary:
          'Añade, edita o pausa viviendas de la agencia, actualiza servicios y publica artículos en el blog.',
        howTo:
          'Entra en cada pestaña del panel para crear fichas con fotos, precio, referencia, ubicación y extras, y pulsa el botón para previsualizar el microsite en 1 clic.',
        bullets: ['Puedes marcar viviendas como borrador privado mientras preparas fotos o autorización de venta.'],
      },
      {
        id: 'mp-4',
        badge: 'Paso 4 de 5 · CRM inmobiliario y cruces',
        title: 'Propietarios, copropietarios, compradores y expedientes',
        summary:
          'En la pestaña «CRM inmobiliario» guardas teléfonos, correos y DNI privados, das de alta demandas de compradores/inquilinos y ves cruces automáticos con su motivo exacto.',
        howTo:
          'Las altas enviadas desde «Alta de inmueble (Propietarios)» entran en borrador privado hasta que pulsas «Publicar». En cada cruce verás el % de compatibilidad y podrás abrir un expediente en 1 clic.',
        bullets: ['Adjunta documentos de cada expediente (nota simple, certificado energético, encargo) de forma privada.'],
      },
      {
        id: 'mp-5',
        badge: 'Paso 5 de 5 · Plantilla reutilizable',
        title: 'Replica la estructura completa de 18 secciones',
        summary:
          'Toda la web pública (Inicio, Inmuebles, Compradores, Venta, Alquiler, Servicios, Vendemos tu Casa Rápido, Contacto, Blog, Nosotros, Valoración, Alta de inmueble, Hipoteca, Herencias, Reseñas, Opiniones, Reclamaciones y Ayuda) funciona como plantilla reutilizable.',
        howTo:
          'Asigna un slug público único para cada agencia y marca cuál aparecerá destacada en el banner de agencia recomendada del buscador.',
        bullets: ['Cada visitante ve únicamente la web pública de la agencia, nunca ajustes internos.'],
      },
    ],
  },
  {
    id: 'alta-desde-anuncio-gofullpage',
    category: 'platform',
    visibility: 'agency_or_admin',
    label: 'Alta desde anuncio con GoFullPage (Agentes)',
    shortLabel: 'Alta con GoFullPage',
    description:
      'Cómo instalar GoFullPage en Chrome, capturar la web completa del anuncio, pegar la imagen en la celda en blanco y dar de alta el inmueble verificado (también desde Verificar Rápido).',
    steps: [
      {
        id: 'ag-gfp-1',
        badge: 'Paso 1 de 4 · Extensión obligatoria GoFullPage',
        title: 'Instala la extensión GoFullPage en Chrome',
        summary:
          'Una captura normal de pantalla solo recoge un trozo del anuncio. Para que la IA lea precio, características, teléfono/nombre del propietario y todas las fotos, necesitas la página entera.',
        howTo:
          'Pulsa «Instalar GoFullPage» dentro del importador (o busca GoFullPage en Chrome Web Store) y fíjala en la barra superior de Chrome.',
        bullets: [
          'Es gratuita y funciona en Idealista, Fotocasa, Pisos.com, Milanuncios, Yaencontre, Habitaclia y Wallapop.',
          'Esta herramienta solo se muestra a agentes e inmobiliarias, nunca al propietario público.',
        ],
      },
      {
        id: 'ag-gfp-2',
        badge: 'Paso 2 de 4 · Captura completa del anuncio',
        title: 'Captura la web entera y copia la imagen PNG',
        summary:
          'Abre la ficha del anuncio en el portal y deja que GoFullPage recorra la página de arriba abajo.',
        howTo:
          'Cuando termine la captura, haz clic derecho sobre la imagen → «Copiar imagen» (o pulsa «Descargar PNG» para arrastrarla o adjuntarla).',
        bullets: ['No copies la URL ni el texto de GoFullPage: debe ser la imagen PNG.'],
      },
      {
        id: 'ag-gfp-3',
        badge: 'Paso 3 de 4 · Pegar en la celda en blanco',
        title: 'METE EL CURSOR DENTRO DE ESTA CELDA Y PEGA LA IMAGEN',
        summary:
          'Vuelve al alta de inmueble (en el panel CRM, en el microsite en modo agencia o en Verificar Rápido).',
        howTo:
          'Pon el cursor dentro de la celda en blanco marcada en rojo y pulsa Ctrl+V (o botón derecho del ratón → «Pegar»). También puedes usar «Pegar captura» o «Añadir captura».',
        bullets: ['Las capturas muy largas se dividen automáticamente en varios tramos para no perder detalle.'],
      },
      {
        id: 'ag-gfp-4',
        badge: 'Paso 4 de 4 · Alta verificada desde anuncio o Verificar Rápido',
        title: 'Extrae datos, fotos y da de alta el inmueble verificado',
        summary:
          'Pulsa «Cargar datos y fotografías desde la imagen» (o «Analizar imagen con IA y preparar alta verificada» en Verificar Rápido).',
        howTo:
          'Revisa siempre lo que ha verificado la IA (metros, extras, teléfono/nombre del propietario y fotos separadas) y guarda el borrador en tu agencia o añádelo a Observaciones para informar a compradores.',
        bullets: ['Solo se publica cuando tú lo apruebas dentro de tu CRM.'],
      },
    ],
  },
];

export const AGENCY_MICROSITE_TOURS: readonly ExtendedTourDefinition[] = [
  {
    id: 'microsite-inicio',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Portada y cabecera de la agencia (completa)',
    shortLabel: 'Inicio',
    description:
      'Recorrido completo elemento por elemento: logo de la agencia, menú, «Más», idioma, valoración gratis, WhatsApp, teléfono, portada, buscador, estadísticas, filtros, mapa, servicios, contacto, blog, pie de página y chat.',
    micrositePageSlug: 'inicio',
    steps: [
      {
        id: 'ms-inicio-1',
        badge: 'Paso 1 de 17 · Logo de la agencia',
        title: 'Este es el logo de la agencia',
        summary:
          'A la izquierda de la barra oscura tienes el emblema y el nombre de la agencia (por ejemplo INVERSIMEDIA).',
        howTo:
          'Pulsa el logo desde cualquier sección del microsite para volver al instante a la portada principal de la agencia.',
        bullets: [
          'Si además quieres regresar al portal general RastreaPisos, pulsa el logo «RastreaPisos», «Inicio» o «Buscar» en la barra blanca superior.',
        ],
        targetSelector: '[data-tour="ms-logo"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-2',
        badge: 'Paso 2 de 17 · Menú principal',
        title: 'Barra de secciones: Inmuebles, Compradores, Venta, Alquiler, Servicios, Contacto y Blog',
        summary:
          'Aquí tienes los accesos directos a los apartados principales de la web de la agencia.',
        howTo:
          'Haz clic en cualquiera de ellos: «Inmuebles», «Venta» y «Alquiler» bajan al catálogo con ese filtro aplicado; «Compradores e inquilinos», «Servicios», «Contacto» y «Blog» abren su página dedicada. La sección activa se ilumina en dorado.',
        bullets: [
          'En móvil o pantallas pequeñas, todas estas opciones se agrupan en el botón de menú (tres rayas) de la esquina derecha.',
        ],
        targetSelector: '[data-tour="ms-nav"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-3',
        badge: 'Paso 3 de 17 · Desplegable «Más»',
        title: 'Menú «Más» con las herramientas y secciones adicionales',
        summary:
          'Al final de la navegación tienes el botón «Más» con una flecha hacia abajo.',
        howTo:
          'Púlsalo para desplegar: «Alta de inmueble (Propietarios)», «Calculadora hipoteca», «Vendemos tu Casa Rápido», «Herencias», «Reseñas», «Opiniones», «Canal de reclamaciones» y «Ayuda (Ver Recorridos)».',
        bullets: [
          'También aparecerán aquí las páginas personalizadas que cree la agencia desde su panel.',
        ],
        targetSelector: '[data-tour="ms-more-btn"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-4',
        badge: 'Paso 4 de 17 · Botón «Recorrido»',
        title: 'Icono de brújula para abrir la guía de la página actual',
        summary:
          'En la barra superior derecha verás el botón circular o píldora con una brújula («Recorrido»).',
        howTo:
          'Púlsalo en cualquier página para abrir el recorrido exacto de la sección que estás viendo, con lectura en voz alta y reproducción automática opcional.',
        bullets: [
          'En pantallas estrechas siempre tienes también el botón flotante «Recorrido · …» abajo a la izquierda.',
        ],
        targetSelector: '[data-tour="ms-tour-btn"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-5',
        badge: 'Paso 5 de 17 · Menú de idiomas',
        title: 'Selector de idioma con bandera',
        summary:
          'Este botón con la bandera te permite traducir toda la web de la agencia al idioma que prefieras.',
        howTo:
          'Haz clic en la bandera, elige el idioma deseado en la lista desplegable y toda la página (menús, textos, filtros y secciones) se traducirá automáticamente.',
        bullets: [
          'Muy útil para compradores o propietarios extranjeros.',
        ],
        targetSelector: '[data-tour="ms-language"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-6',
        badge: 'Paso 6 de 17 · Botón dorado de valoración',
        title: 'Acceso directo «Valora tu vivienda · Gratis»',
        summary:
          'El botón dorado destacado en la cabecera te lleva al calculador gratuito de valoración de la agencia.',
        howTo:
          'Púlsalo si tienes una propiedad y quieres estimar su precio de venta o alquiler en menos de un minuto sin compromiso.',
        bullets: ['Permite indicar barrio, metros, estado y calle opcional.'],
        targetSelector: '[data-tour="ms-valuation-cta"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-7',
        badge: 'Paso 7 de 17 · Botón de WhatsApp',
        title: 'Contacto directo por WhatsApp',
        summary:
          'El círculo verde con el icono de WhatsApp abre una conversación directa con la oficina de la agencia.',
        howTo:
          'Púlsalo para escribir al instante desde WhatsApp Web o tu móvil sin tener que guardar el número.',
        bullets: ['Siempre apunta al WhatsApp oficial configurado por la agencia.'],
        targetSelector: '[data-tour="ms-whatsapp-btn"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-8',
        badge: 'Paso 8 de 17 · Botón de teléfono',
        title: 'Llamada directa a la oficina',
        summary:
          'El círculo dorado con el icono de teléfono inicia una llamada rápida con el equipo comercial.',
        howTo:
          'Púlsalo desde el móvil para llamar directamente o deja el ratón encima en ordenador para ver el número completo.',
        bullets: ['Junto a WhatsApp, es la vía más rápida para concertar una visita.'],
        targetSelector: '[data-tour="ms-phone-btn"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-9',
        badge: 'Paso 9 de 17 · Buscador de portada',
        title: 'Encuentra inmuebles desde la caja blanca principal',
        summary:
          'Sobre la foto de portada tienes un buscador rápido conectado directamente con la cartera de la agencia.',
        howTo:
          'Elige arriba «Todos», «Venta» o «Alquiler», escribe una zona, barrio o referencia, selecciona el tipo de inmueble, pon un precio máximo si quieres y pulsa «Buscar» para bajar al catálogo filtrado.',
        bullets: [
          'Deja el precio máximo vacío si prefieres ver todas las opciones de esa zona.',
        ],
        targetSelector: '[data-tour="ms-hero-search"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-10',
        badge: 'Paso 10 de 17 · Filosofía y cifras clave',
        title: 'Presentación e indicadores (KPIs) de la agencia',
        summary:
          'Debajo de la portada la agencia explica cómo trabaja junto a sus tres cifras principales.',
        howTo:
          'Revisa estos indicadores para conocer su volumen de cartera, experiencia o clientes asesorados de un vistazo.',
        bullets: ['Las cifras se editan desde el panel interno de la agencia.'],
        targetSelector: '[data-tour="ms-kpis"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-11',
        badge: 'Paso 11 de 17 · Barra rápida de filtros',
        title: 'Filtra por texto, ciudad, barrio, tipo y orden',
        summary:
          'Justo encima de las tarjetas del catálogo tienes la tira gris con los filtros esenciales siempre visibles.',
        howTo:
          'Escribe zona/calle/referencia en la lupa, elige ciudad, barrio y tipo de inmueble en los desplegables, y usa el último desplegable para ordenar por «Más recientes», «Precio: menor a mayor», «Precio: mayor a menor», «Más superficie (m²)» o «Mejor €/m²».',
        bullets: ['El listado se actualiza al instante cada vez que cambias una opción.'],
        targetSelector: '[data-tour="ms-filter-strip"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-12',
        badge: 'Paso 12 de 17 · Botón «Filtros» avanzados',
        title: 'Despliega todos los filtros avanzados',
        summary:
          'A la derecha del encabezado «Inmuebles que merece la pena ver» tienes los botones «Todos / Venta / Alquiler» y el botón «Filtros».',
        howTo:
          'Pulsa «Filtros» para abrir el panel completo con precio mínimo/máximo, habitaciones, baños, superficie, extras y más. El número entre paréntesis indica cuántos filtros llevas activos.',
        bullets: ['Pulsa cualquier tarjeta del catálogo para abrir su ficha completa con fotos, detalles y WhatsApp.'],
        targetSelector: '[data-tour="ms-filters-toggle"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-13',
        badge: 'Paso 13 de 17 · Mapa interactivo de inmuebles',
        title: 'Ubica toda la cartera sobre el mapa',
        summary:
          'La sección «Nuestros inmuebles en el mapa» muestra dónde está cada vivienda y la oficina de la agencia.',
        howTo:
          'Usa los botones «Todos», «Venta» y «Alquiler» de arriba a la derecha para filtrar los pines y pulsa cualquier marcador para abrir la ficha del inmueble.',
        bullets: ['Ideal para elegir zona mirando calles, plazas y proximidad.'],
        targetSelector: '[data-tour="ms-map-section"]',
        scrollAlign: 'start',
      },
      {
        id: 'ms-inicio-14',
        badge: 'Paso 14 de 17 · Banner «¿Vendes tu casa?»',
        title: 'Llamada directa a propietarios vendedores',
        summary:
          'El bloque oscuro a doble columna explica cómo comercializa la agencia las viviendas en venta.',
        howTo:
          'Pulsa su botón dorado para saltar directamente a la página de valoración gratuita.',
        bullets: ['Pensado para propietarios que buscan acompañamiento profesional de principio a fin.'],
        targetSelector: '[data-tour="ms-sell-banner"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inicio-15',
        badge: 'Paso 15 de 17 · Servicios y tarifa fija',
        title: 'Resumen de servicios y «Vendemos tu Casa Rápido»',
        summary:
          'Aquí ves los pilares de servicio de la agencia y, justo debajo, la tarjeta destacada de tarifa fija sin comisión.',
        howTo:
          'Pulsa «Ver todos los servicios» arriba a la derecha para ir a la página completa, o «Solicitar estudio rápido» en la tarjeta destacada para abrir «Vendemos tu Casa Rápido».',
        bullets: ['Muestra con claridad las opciones con exclusiva y sin exclusiva.'],
        targetSelector: '[data-tour="ms-services-summary"]',
        scrollAlign: 'start',
      },
      {
        id: 'ms-inicio-16',
        badge: 'Paso 16 de 17 · Contacto directo y blog',
        title: 'Mapa de oficina, formulario de consulta, blog y directorio',
        summary:
          'En la parte inferior de la portada tienes la tarjeta oscura con el mapa de la oficina, botones de llamada/WhatsApp/«Cómo llegar» y un formulario rápido de contacto.',
        howTo:
          'Rellena Nombre, Teléfono, Email y «¿Qué necesitas?», acepta la privacidad y pulsa «Enviar consulta». Más abajo verás los últimos artículos del blog y el directorio de pisos en venta y alquiler por barrio.',
        bullets: [
          'En el pie de página oscuro tienes todos los enlaces ordenados, la dirección, el horario de oficina y la URL pública del microsite.',
        ],
        targetSelector: '[data-tour="ms-contact-section"]',
        scrollAlign: 'start',
      },
      {
        id: 'ms-inicio-17',
        badge: 'Paso 17 de 17 · Chat y botón flotante de recorrido',
        title: 'Botón «¿Te ayudo?» (abajo derecha) y «Recorrido» (abajo izquierda)',
        summary:
          'Siempre llevas contigo dos ayudas flotantes en todas las páginas de la agencia.',
        howTo:
          'Pulsa «¿Te ayudo?» abajo a la derecha para chatear en directo con la agencia (o dejar un mensaje si está fuera de horario). Abajo a la izquierda tienes «Recorrido · Inicio» para abrir la guía paso a paso de la sección en la que estés.',
        bullets: [
          'En «Más → Ayuda (Ver Recorridos)» encuentras el índice completo con todas las guías públicas de la agencia.',
        ],
        targetSelector: '[data-tour="ms-chat-launcher"]',
        scrollAlign: 'end',
      },
    ],
  },
  {
    id: 'microsite-inmuebles',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Inmuebles de la agencia',
    shortLabel: 'Inmuebles',
    description:
      'Paso a paso por los filtros rápidos, el panel de filtros avanzados, el orden de resultados, las tarjetas de vivienda y el mapa interactivo.',
    micrositePageSlug: 'inmuebles',
    steps: [
      {
        id: 'ms-inm-1',
        badge: 'Paso 1 de 5 · Operación',
        title: 'Alterna entre Todos, Venta y Alquiler',
        summary:
          'En la cabecera de «Inmuebles que merece la pena ver» tienes las tres pastillas principales de operación.',
        howTo:
          'Pulsa «Venta» para ver únicamente pisos en compra, «Alquiler» para rentas mensuales o «Todos» para ver la cartera entera.',
        bullets: ['El contador superior se actualiza al instante con el número exacto de inmuebles.'],
        targetSelector: '[data-tour="ms-filters-toggle"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inm-2',
        badge: 'Paso 2 de 5 · Tira de filtros rápidos',
        title: 'Busca por texto, ciudad, barrio, tipo y orden',
        summary:
          'La barra gris bajo el título te permite acotar la cartera en dos segundos.',
        howTo:
          'Escribe una calle, zona o referencia en «Buscar zona, calle o ref...», despliega Ciudad, Barrio y Tipo, y elige cómo ordenar los resultados (más recientes, precio, m² o €/m²).',
        bullets: ['Los barrios disponibles se filtran automáticamente según la ciudad que elijas.'],
        targetSelector: '[data-tour="ms-filter-strip"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inm-3',
        badge: 'Paso 3 de 5 · Panel de filtros avanzados',
        title: 'Pulsa «Filtros» para afinar al detalle',
        summary:
          'Al desplegar «Filtros» aparecen los controles completos heredados de RastreaPisos.',
        howTo:
          'Ajusta precio mínimo y máximo, habitaciones, baños, superficie y extras. Si el botón muestra «Filtros (3)», significa que tienes 3 filtros aplicados.',
        bullets: ['Puedes cerrar el panel volviendo a pulsar «Filtros» sin perder tu selección.'],
        targetSelector: '[data-tour="ms-filters-toggle"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-inm-4',
        badge: 'Paso 4 de 5 · Abrir la ficha de un inmueble',
        title: 'Fotos, características, referencia y WhatsApp directo',
        summary:
          'Cada tarjeta resume foto, operación, precio, zona, superficie y referencia interna.',
        howTo:
          'Haz clic en cualquier tarjeta para abrir su ficha completa con galería de fotos, descripción, extras y botones para contactar por WhatsApp o formulario con la referencia ya pre-rellenada.',
        bullets: ['Dar la referencia acelera muchísimo la atención en oficina.'],
      },
      {
        id: 'ms-inm-5',
        badge: 'Paso 5 de 5 · Mapa interactivo',
        title: 'Localiza cada propiedad en el mapa',
        summary:
          'Justo debajo del listado tienes el mapa interactivo con todos los anuncios geoposicionados y la ubicación de la oficina.',
        howTo:
          'Cambia el filtro superior del mapa («Todos», «Venta», «Alquiler») y pulsa un marcador para abrir su ficha directamente.',
        bullets: ['Perfecto para comparar distancias entre varias viviendas favoritas.'],
        targetSelector: '[data-tour="ms-map-section"]',
        scrollAlign: 'start',
      },
    ],
  },
  {
    id: 'microsite-compradores',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Compradores e inquilinos',
    shortLabel: 'Compradores',
    description:
      'Cómo comprobar si ya hay compradores/inquilinos buscando una vivienda como la tuya usando el buscador de coincidencias y el listado de demandas.',
    micrositePageSlug: 'compradores',
    steps: [
      {
        id: 'ms-comp-1',
        badge: 'Paso 1 de 4 · Portada y accesos rápidos',
        title: 'Alterna entre demandas de Venta y Alquiler',
        summary:
          'En la parte superior ves el resumen de clientes activos que buscan vivienda con la agencia.',
        howTo:
          'Pulsa los botones para saltar al bloque de compradores («Venta») o de inquilinos («Alquiler»).',
        bullets: ['Ayuda a propietarios a comprobar la demanda real antes de poner su piso en el mercado.'],
      },
      {
        id: 'ms-comp-2',
        badge: 'Paso 2 de 4 · Comprobador de encaje',
        title: 'Elige operación, zona y precio para ver coincidencias',
        summary:
          'El buscador interactivo cruza al momento los datos básicos de tu vivienda con las demandas activas.',
        howTo:
          'Selecciona «Venta» o «Alquiler», escoge la zona (o «Cualquier zona») e introduce el precio aproximado para ver cuántas personas buscan algo similar.',
        bullets: ['Muy útil para decidir el precio de salida realista.'],
      },
      {
        id: 'ms-comp-3',
        badge: 'Paso 3 de 4 · Listado detallado de demandas',
        title: 'Revisa presupuestos, barrios y requisitos',
        summary:
          'Cada ficha muestra de forma anónima qué necesita cada comprador o inquilino.',
        howTo:
          'Baja al listado y usa las pestañas de operación para ver los perfiles ordenados por fecha más reciente.',
        bullets: ['Los datos personales de los clientes se mantienen siempre privados.'],
      },
      {
        id: 'ms-comp-4',
        badge: 'Paso 4 de 4 · Contactar o dar de alta tu inmueble',
        title: 'Conecta con la agencia para cruzar tu propiedad',
        summary:
          'Si tu vivienda encaja con una demanda o quieres encargar tu búsqueda, puedes enviársela directamente al equipo.',
        howTo:
          'Usa el botón de contacto, WhatsApp o «Más → Alta de inmueble (Propietarios)» para que la agencia gestione el cruce.',
        bullets: ['La agencia solo publica tu inmueble cuando tú lo revisas y apruebas.'],
      },
    ],
  },
  {
    id: 'microsite-venta',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Venta',
    shortLabel: 'Venta',
    description: 'Cómo filtrar la cartera en venta, revisar detalles en mapa y solicitar valoración gratuita para vender.',
    micrositePageSlug: 'venta',
    steps: [
      {
        id: 'ms-venta-1',
        badge: 'Paso 1 de 3 · Catálogo filtrado en Venta',
        title: 'Explora solo propiedades disponibles para compra',
        summary:
          'Al pulsar «Venta» en el menú superior, el catálogo se centra automáticamente en inmuebles en venta.',
        howTo:
          'Combina la barra de filtros rápidos (ciudad, barrio, tipo, orden) con el botón «Filtros» para afinar por precio, metros o habitaciones.',
        bullets: ['Incluye pisos, áticos, chalets, estudios y locales en cartera.'],
        targetSelector: '[data-tour="ms-filter-strip"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-venta-2',
        badge: 'Paso 2 de 3 · Ficha y mapa',
        title: 'Abre cualquier ficha o mira su ubicación',
        summary:
          'Cada propiedad tiene fotos, características, precio y referencia para que consultes con rapidez.',
        howTo:
          'Pulsa la tarjeta para abrir su ficha completa o baja al mapa interactivo para ubicarla.',
        bullets: ['Desde la ficha puedes escribir por WhatsApp o pedir visita en un clic.'],
        targetSelector: '[data-tour="ms-map-section"]',
        scrollAlign: 'start',
      },
      {
        id: 'ms-venta-3',
        badge: 'Paso 3 de 3 · Si eres propietario vendedor',
        title: 'Empieza por una valoración gratuita',
        summary:
          'Si deseas vender tu vivienda, la agencia te ofrece estimación orientativa y asesoramiento sin compromiso.',
        howTo:
          'Pulsa «Valora tu vivienda · Gratis» arriba en la barra dorada o revisa «Más → Vendemos tu Casa Rápido» si te interesa tarifa fija sin comisión.',
        bullets: ['Acompañamiento desde el precio de salida hasta notaría.'],
        targetSelector: '[data-tour="ms-valuation-cta"]',
        scrollAlign: 'center',
      },
    ],
  },
  {
    id: 'microsite-alquiler',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Alquiler',
    shortLabel: 'Alquiler',
    description: 'Cómo revisar las viviendas en alquiler, filtrar por zona y precio, y delegar el alquiler si eres propietario.',
    micrositePageSlug: 'alquiler',
    steps: [
      {
        id: 'ms-alq-1',
        badge: 'Paso 1 de 3 · Catálogo filtrado en Alquiler',
        title: 'Revisa los inmuebles en alquiler activos',
        summary:
          'Al pulsar «Alquiler» en el menú superior ves únicamente las propiedades disponibles en renta mensual.',
        howTo:
          'Filtra por ciudad, barrio, tipo o precio mensual máximo con la tira gris y el botón «Filtros».',
        bullets: ['Ordena por «Precio: menor a mayor» para localizar rápido las opciones más económicas.'],
        targetSelector: '[data-tour="ms-filter-strip"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-alq-2',
        badge: 'Paso 2 de 3 · Consultar condiciones y visitar',
        title: 'Abre la ficha y escribe directo por WhatsApp',
        summary:
          'Cada ficha muestra superficie, habitaciones, extras y referencia propia.',
        howTo:
          'Pulsa la tarjeta para abrir los detalles y utiliza los botones de WhatsApp o teléfono de la cabecera para confirmar disponibilidad y agendar visita.',
        bullets: ['Indica la referencia del anuncio para agilizar la respuesta.'],
        targetSelector: '[data-tour="ms-whatsapp-btn"]',
        scrollAlign: 'center',
      },
      {
        id: 'ms-alq-3',
        badge: 'Paso 3 de 3 · Alquilar tu vivienda como propietario',
        title: 'Delega selección de inquilinos, contrato y gestión',
        summary:
          'Los propietarios pueden solicitar asesoramiento sobre precio mensual ideal, solvencia y documentación del contrato.',
        howTo:
          'Pulsa «Valora tu vivienda · Gratis» o «Más → Alta de inmueble (Propietarios)» para enviar los datos de tu piso de forma privada.',
        bullets: ['Tu contacto nunca se publica en la web.'],
        targetSelector: '[data-tour="ms-valuation-cta"]',
        scrollAlign: 'center',
      },
    ],
  },
  {
    id: 'microsite-servicios',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Servicios',
    shortLabel: 'Servicios',
    description: 'Paso a paso por todos los servicios de la agencia, la tarjeta destacada de tarifa fija y las preguntas frecuentes.',
    micrositePageSlug: 'servicios',
    steps: [
      {
        id: 'ms-serv-1',
        badge: 'Paso 1 de 4 · Servicio destacado de tarifa fija',
        title: 'Tarjeta «Vendemos tu Casa Rápido»',
        summary:
          'En la parte superior tienes el acceso al servicio de venta con tarifa fija sin comisión inmobiliaria.',
        howTo:
          'Pulsa «Ver servicio» en esa tarjeta para revisar la tabla comparativa, la calculadora de ahorro y las opciones con o sin exclusiva.',
        bullets: ['Tarifa fija clara: 1.999 € + IVA con exclusiva o 2.999 € + IVA sin exclusiva.'],
      },
      {
        id: 'ms-serv-2',
        badge: 'Paso 2 de 4 · Bloques para propietarios y compradores',
        title: 'Revisa qué incluye cada servicio',
        summary:
          'Los servicios se agrupan de forma ordenada cubriendo valoración, comercialización, visitas, negociación, hipotecas y gestión integral.',
        howTo:
          'Desplázate por las tarjetas y lee cada bloque para elegir el acompañamiento exacto que necesitas.',
        bullets: ['Incluye tanto venta/alquiler tradicional como asesoramiento en herencias e inversión.'],
      },
      {
        id: 'ms-serv-3',
        badge: 'Paso 3 de 4 · Preguntas frecuentes (FAQ)',
        title: 'Despliega las dudas habituales antes de contactar',
        summary:
          'Al final de la página encontrarás el acordeón de preguntas frecuentes.',
        howTo:
          'Haz clic en cualquier pregunta para desplegar la respuesta y vuelve a pulsarla para cerrarla.',
        bullets: ['Resuelve de un vistazo honorarios, plazos y documentación.'],
      },
      {
        id: 'ms-serv-4',
        badge: 'Paso 4 de 4 · Solicitar el servicio',
        title: 'Pasa a contacto o WhatsApp con el asunto listo',
        summary:
          'Cada bloque tiene su botón de acción para escribir a la oficina sin repetir toda tu historia.',
        howTo:
          'Pulsa el botón del servicio que te interesa para saltar al formulario de contacto o usa los iconos circulares de WhatsApp y llamada de la cabecera.',
        bullets: ['Respuesta directa por parte del equipo local.'],
      },
    ],
  },
  {
    id: 'microsite-vendemos-tu-casa-rapido',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Vendemos tu Casa Rápido',
    shortLabel: 'Venta rápida',
    description:
      'Guía paso a paso de la página de tarifa fija sin comisión: navegación interna, planes, comparador de ahorro, valoración rápida y reserva de llamada.',
    micrositePageSlug: 'vendemos-tu-casa-rapido',
    steps: [
      {
        id: 'ms-vcr-1',
        badge: 'Paso 1 de 4 · Barra rápida y planes',
        title: 'Salta a Planes, Comparativa, Valoración o Reservar Llamada',
        summary:
          'La cabecera de esta sección incluye enlaces internos para moverte sin hacer scroll largo.',
        howTo:
          'Pulsa los botones «Reservar Llamada», ver planes (1.999 € + IVA con exclusiva o 2.999 € + IVA sin exclusiva) o bajar a la valoración.',
        bullets: ['La tarifa fija no depende del precio final de tu vivienda.'],
      },
      {
        id: 'ms-vcr-2',
        badge: 'Paso 2 de 4 · Tabla comparativa',
        title: 'Compara el ahorro frente a una comisión tradicional',
        summary:
          'La tabla enfrenta lo que pagarías con comisión porcentual frente a la tarifa fija de cada modalidad.',
        howTo:
          'Revisa fila por fila qué servicios están incluidos y cuánto dinero ahorras según el valor de tu piso.',
        bullets: ['Cobertura nacional pensada para transparencia total en costes.'],
      },
      {
        id: 'ms-vcr-3',
        badge: 'Paso 3 de 4 · Valoración rápida integrada',
        title: 'Introduce tipo, estado y zona para estimar tu vivienda',
        summary:
          'Sin salir de la misma página puedes preparar tu valoración inicial.',
        howTo:
          'Selecciona tipo de inmueble, estado de conservación y completa el resto de campos para obtener tu estimación.',
        bullets: ['Sirve como punto de partida antes de hablar con el equipo.'],
      },
      {
        id: 'ms-vcr-4',
        badge: 'Paso 4 de 4 · Reservar llamada',
        title: 'Deja tus datos para que un asesor te llame',
        summary:
          'Al final de la página tienes el formulario de reserva de llamada.',
        howTo:
          'Indica tu nombre, teléfono y preferencia de contacto y envía la solicitud para concertar la llamada informativa.',
        bullets: ['Sin compromiso de contratación hasta revisar tu caso.'],
      },
    ],
  },
  {
    id: 'microsite-contacto',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Contacto y oficina',
    shortLabel: 'Contacto',
    description: 'Paso a paso por los datos de oficina, botones de llamada/WhatsApp y el formulario completo con referencia opcional.',
    micrositePageSlug: 'contacto',
    steps: [
      {
        id: 'ms-cont-1',
        badge: 'Paso 1 de 3 · Canales directos y dirección',
        title: 'Llama, escribe por WhatsApp o consulta cómo llegar',
        summary:
          'Tienes a la vista teléfono, WhatsApp, correo electrónico, dirección exacta y horario de la oficina.',
        howTo:
          'Pulsa los botones directos para iniciar llamada o abrir WhatsApp; también puedes abrir la ubicación en Google Maps.',
        bullets: ['Los datos siempre corresponden a la oficina activa del microsite.'],
      },
      {
        id: 'ms-cont-2',
        badge: 'Paso 2 de 3 · Rellenar el formulario',
        title: 'Indica nombre, teléfono, email, referencia y mensaje',
        summary:
          'El formulario valida tus datos y permite indicar el código del inmueble si preguntas por uno concreto.',
        howTo:
          'Completa «Nombre *», «Teléfono», «Email», opcionalmente «Referencia del inmueble (si la sabes)» y «¿En qué te ayudamos?». Marca la casilla de privacidad.',
        bullets: ['Si llegaste desde un piso, servicio o hipoteca, el asunto o referencia se rellena solo.'],
      },
      {
        id: 'ms-cont-3',
        badge: 'Paso 3 de 3 · Confirmación y copia por correo',
        title: 'Envía y recibe confirmación al instante',
        summary:
          'Al enviar tu consulta queda registrada en la bandeja de la agencia.',
        howTo:
          'Tras pulsar enviar verás el mensaje de confirmación y un botón «Abrir correo hacia …» por si prefieres remitir una copia desde tu propio gestor de email.',
        bullets: ['Puedes usar el botón de volver en el formulario si necesitas enviar otra consulta.'],
      },
    ],
  },
  {
    id: 'microsite-blog',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Blog de la agencia',
    shortLabel: 'Blog',
    description: 'Cómo buscar artículos por palabra o categoría, leer cada guía en ventana ampliada y consultar dudas a la agencia.',
    micrositePageSlug: 'blog',
    steps: [
      {
        id: 'ms-blog-1',
        badge: 'Paso 1 de 3 · Buscador y categorías',
        title: 'Encuentra artículos por tema o palabra clave',
        summary:
          'Arriba del blog tienes una caja de búsqueda y un selector de categoría.',
        howTo:
          'Escribe en «Buscar artículo...» o elige una categoría en el desplegable para filtrar al instante las publicaciones.',
        bullets: ['Los artículos aparecen ordenados del más reciente al más antiguo.'],
      },
      {
        id: 'ms-blog-2',
        badge: 'Paso 2 de 3 · Leer el artículo completo',
        title: 'Pulsa cualquier tarjeta para abrirla en detalle',
        summary:
          'Cada publicación muestra portada, fecha, título y resumen.',
        howTo:
          'Haz clic en la tarjeta para abrir el texto completo en un modal cómodo de lectura. Pulsa la «X» o fuera de la ventana para volver al listado.',
        bullets: ['Pensado para resolver dudas prácticas de compra, venta, alquiler o impuestos.'],
      },
      {
        id: 'ms-blog-3',
        badge: 'Paso 3 de 3 · Consultar dudas sobre ese tema',
        title: 'Salta a Contacto desde el final del artículo',
        summary:
          'Al terminar de leer cada guía verás una llamada directa para resolver tu caso concreto.',
        howTo:
          'Pulsa «Consultar a …» para abrir el formulario de contacto de la agencia.',
        bullets: ['Ideal cuando tienes una duda particular sobre una norma, barrio o trámite.'],
      },
    ],
  },
  {
    id: 'microsite-nosotros',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Quiénes somos',
    shortLabel: 'Nosotros',
    description: 'Cómo conocer la historia, valores, metodología de trabajo y equipo local de la agencia.',
    micrositePageSlug: 'nosotros',
    steps: [
      {
        id: 'ms-nos-1',
        badge: 'Paso 1 de 2 · Historia y equipo',
        title: 'Descubre quién gestiona tu vivienda o tu búsqueda',
        summary:
          'Esta sección presenta la trayectoria, los valores, la zona principal de actuación y las personas detrás de la agencia.',
        howTo:
          'Lee cada bloque para entender su método de trabajo antes de encargar una venta, alquiler o búsqueda.',
        bullets: ['Transparencia total sobre el equipo real que te atiende.'],
      },
      {
        id: 'ms-nos-2',
        badge: 'Paso 2 de 2 · Dar el siguiente paso',
        title: 'Salta a Contacto, Valoración o Inmuebles',
        summary:
          'Desde la cabecera superior o el pie de página puedes conectar al momento con el equipo.',
        howTo:
          'Pulsa «Contacto» en el menú, el botón dorado «Valora tu vivienda · Gratis» o el icono de WhatsApp para empezar a hablar.',
        bullets: ['También puedes revisar las opiniones y reseñas de otros clientes en el menú «Más».'],
      },
    ],
  },
  {
    id: 'microsite-valoracion',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Valoración gratuita',
    shortLabel: 'Valoración',
    description: 'Guía paso a paso para rellenar operación, tipo, zona, metros, estado y obtener tu estimación gratuita.',
    micrositePageSlug: 'valoracion',
    steps: [
      {
        id: 'ms-val-1',
        badge: 'Paso 1 de 4 · Operación y tipo',
        title: 'Elige Venta o Alquiler y el tipo de inmueble',
        summary:
          'Comienza indicando si deseas vender o alquilar y qué tipo de propiedad es (Piso, Ático, Chalet, Estudio o Local).',
        howTo:
          'Pulsa el botón «Venta» o «Alquiler» y selecciona la tipología en el desplegable.',
        bullets: ['La estimación cambia automáticamente entre precio total de venta y renta mensual.'],
      },
      {
        id: 'ms-val-2',
        badge: 'Paso 2 de 4 · Zona y calle opcional',
        title: 'Indica barrio y dirección orientativa',
        summary:
          'La zona determina la horquilla de referencia del mercado local.',
        howTo:
          'Elige el barrio en la lista (o «Otra zona») y, si quieres más precisión, escribe la calle aproximada.',
        bullets: ['No es obligatorio indicar el portal exacto.'],
      },
      {
        id: 'ms-val-3',
        badge: 'Paso 3 de 4 · Metros, estado y estancias',
        title: 'Rellena superficie, estado, habitaciones y baños',
        summary:
          'Estos datos afinan la estimación según el tamaño y la reforma de la vivienda.',
        howTo:
          'Introduce los metros cuadrados, selecciona «Obra nueva», «Reformado», «Buen estado» o «A reformar», y marca habitaciones y baños.',
        bullets: ['Gratis y sin compromiso.'],
      },
      {
        id: 'ms-val-4',
        badge: 'Paso 4 de 4 · Resultado e informe detallado',
        title: 'Consulta la estimación y pide estudio personalizado',
        summary:
          'Al completar el formulario obtienes una horquilla clara de mercado.',
        howTo:
          'Si quieres que un asesor revise vistas, altura, calidades o calle exacta, envía tus datos para recibir un informe local o pulsa el icono de WhatsApp.',
        bullets: ['Muy útil también para herencias, divorcios o cambios de vivienda.'],
      },
    ],
  },
  {
    id: 'microsite-hipoteca',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Calculadora de hipoteca',
    shortLabel: 'Hipoteca',
    description: 'Cómo usar el precio, el ahorro, el plazo, el tipo de interés, el tipo de vivienda y enviar tu simulación a la agencia.',
    micrositePageSlug: 'hipoteca',
    steps: [
      {
        id: 'ms-hip-1',
        badge: 'Paso 1 de 4 · Precio y ahorro',
        title: 'Introduce el precio del inmueble y tu ahorro aportado',
        summary:
          'Los dos primeros campos controlan cuánto pedirías al banco y qué parte cubres con tus ahorros.',
        howTo:
          'Escribe el precio de compra y el dinero que aportas. Recuerda que los gastos e impuestos se calculan aparte.',
        bullets: ['Puedes cambiar las cifras tantas veces como quieras; todo se recalcula al instante.'],
      },
      {
        id: 'ms-hip-2',
        badge: 'Paso 2 de 4 · Plazo, interés y tipo de vivienda',
        title: 'Ajusta años, tipo de interés y segunda mano u obra nueva',
        summary:
          'El plazo y el interés definen la cuota mensual, y el tipo de vivienda ajusta los impuestos estimados.',
        howTo:
          'Mueve los deslizadores de plazo e interés y pulsa «Segunda mano» u «Obra nueva» para comparar.',
        bullets: ['Comprueba cómo bajar o subir 5 años cambia la cuota mensual.'],
      },
      {
        id: 'ms-hip-3',
        badge: 'Paso 3 de 4 · Leer el resultado',
        title: 'Cuota mensual, hipoteca, ahorro mínimo e ingresos recomendados',
        summary:
          'A la derecha ves en grande tu cuota mensual estimada y cuatro cifras clave debajo.',
        howTo:
          'Revisa «Hipoteca que pedirías», «Lo que pones tú del piso», «Ahorro mínimo que necesitas» e «Ingresos netos recomendados».',
        bullets: ['Te evita sorpresas antes de reservar una vivienda o hacer una oferta.'],
      },
      {
        id: 'ms-hip-4',
        badge: 'Paso 4 de 4 · Pedir ayuda financiera',
        title: 'Pulsa «Quiero que me ayudéis con la hipoteca»',
        summary:
          'Si quieres valorar opciones reales con el equipo, puedes enviar tu simulación directamente.',
        howTo:
          'Pulsa el botón «Quiero que me ayudéis con la hipoteca» para saltar al formulario de contacto con el tema pre-rellenado.',
        bullets: ['También puedes escribir por WhatsApp para resolver dudas rápidas.'],
      },
    ],
  },
  {
    id: 'microsite-resenas',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Reseñas de clientes',
    shortLabel: 'Reseñas',
    description: 'Paso a paso para puntuar con estrellas, escribir un comentario y publicar directamente en Google.',
    micrositePageSlug: 'resenas',
    steps: [
      {
        id: 'ms-res-1',
        badge: 'Paso 1 de 3 · Elegir estrellas',
        title: 'Toca de 1 a 5 estrellas para valorar tu experiencia',
        summary:
          'El selector interactivo ilumina las estrellas al pasar el ratón o al pulsarlas.',
        howTo:
          'Haz clic en el número de estrellas que refleje tu experiencia con la agencia.',
        bullets: ['El proceso lleva menos de un minuto.'],
      },
      {
        id: 'ms-res-2',
        badge: 'Paso 2 de 3 · Nombre opcional y comentario',
        title: 'Escribe qué te ha parecido el servicio',
        summary:
          'Puedes dejar tu nombre o enviarlo de forma anónima.',
        howTo:
          'Rellena «Tu nombre (opcional)» y escribe tu comentario en el cuadro inferior antes de enviar.',
        bullets: ['Según la puntuación, el sistema te guía a publicar en Google o abre una vía directa de mejora con la oficina.'],
      },
      {
        id: 'ms-res-3',
        badge: 'Paso 3 de 3 · Escribir directamente en Google',
        title: 'Enlace rápido a Google y reseñas recientes',
        summary:
          'También tienes el botón directo para publicar en la ficha oficial de Google y leer valoraciones de otros clientes.',
        howTo:
          'Pulsa «Escribir directamente en Google» si ya quieres dejar tu reseña pública ahí.',
        bullets: ['Tu opinión ayuda a otros compradores y propietarios a elegir con confianza.'],
      },
    ],
  },
  {
    id: 'microsite-herencias',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Gestión de herencias',
    shortLabel: 'Herencias',
    description: 'Cómo entender el proceso de venta o alquiler de viviendas heredadas, preguntar por WhatsApp y valorar en 1 minuto.',
    micrositePageSlug: 'herencias',
    steps: [
      {
        id: 'ms-her-1',
        badge: 'Paso 1 de 3 · Cómo te ayudan',
        title: 'Resumen claro de valoración, trámites y gestión a distancia',
        summary:
          'La columna principal explica paso a paso cómo se gestiona una vivienda heredada sin tecnicismos.',
        howTo:
          'Repasa los 4 puntos clave: valoración real gratis para todos los herederos, aceptación/plusvalía/sucesiones, gestión aunque vivas fuera y asesoramiento sin compromiso.',
        bullets: ['Ideal cuando varios herederos necesitan un precio objetivo y transparente.'],
      },
      {
        id: 'ms-her-2',
        badge: 'Paso 2 de 3 · Consulta directa por WhatsApp',
        title: 'Botón «Pregúntanos por WhatsApp»',
        summary:
          'Si prefieres resolver una primera duda hablando, tienes el botón verde destacado.',
        howTo:
          'Púlsalo para abrir una conversación directa con la oficina y contar tu situación sin compromiso.',
        bullets: ['Atención confidencial desde el primer mensaje.'],
      },
      {
        id: 'ms-her-3',
        badge: 'Paso 3 de 3 · Valorador rápido integrado',
        title: 'Indica qué quieres hacer y calcula el valor en la misma página',
        summary:
          'El formulario integrado recoge si prefieres «Venta» o «Alquiler», la zona y los datos básicos de la casa.',
        howTo:
          'Marca la operación, elige el barrio, escribe la calle si quieres y pulsa «Siguiente» para completar la solicitud de valoración.',
        bullets: ['Gratuito y basado en referencias reales de la zona.'],
      },
    ],
  },
  {
    id: 'microsite-opiniones',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Opiniones y sugerencias',
    shortLabel: 'Opiniones',
    description: 'Cómo publicar una opinión o sugerencia de mejora con tema y estrellas, y cómo filtrar el tablón por categoría.',
    micrositePageSlug: 'opiniones',
    steps: [
      {
        id: 'ms-op-1',
        badge: 'Paso 1 de 3 · Elegir tema y estrellas',
        title: 'Rellena nombre opcional, tema y valoración rápida',
        summary:
          'El formulario te permite opinar sobre la atención recibida, el proceso de visita, la web y herramientas o dejar una sugerencia.',
        howTo:
          'Escribe «Tu nombre (opcional)», despliega «Tema» y pulsa el número de estrellas en «Valoración rápida».',
        bullets: ['No hace falta registrarse para dejar una sugerencia.'],
      },
      {
        id: 'ms-op-2',
        badge: 'Paso 2 de 3 · Escribir y publicar',
        title: 'Envía tu comentario al tablón',
        summary:
          'El cuadro «Comentario o sugerencia *» es el único campo principal obligatorio.',
        howTo:
          'Describe qué te ha gustado o qué mejorarías y pulsa el botón para publicar. Verás el aviso verde confirmando que ya aparece en el tablón.',
        bullets: ['Las aportaciones quedan guardadas en este navegador para consultarlas cuando vuelvas.'],
      },
      {
        id: 'ms-op-3',
        badge: 'Paso 3 de 3 · Filtrar opiniones publicadas',
        title: 'Usa las pestañas de categoría del tablón',
        summary:
          'Encima de las tarjetas de opinión tienes las pestañas («Todas», «Atención recibida», «Web y herramientas», «Sugerencia»…).',
        howTo:
          'Pulsa cualquier pestaña para filtrar instantáneamente lo que opinan otros clientes sobre ese aspecto concreto.',
        bullets: ['Complementa la página de Reseñas con enlace directo a Google.'],
      },
    ],
  },
  {
    id: 'microsite-canal-de-reclamaciones',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Canal de reclamaciones',
    shortLabel: 'Reclamaciones',
    description: 'Cómo registrar una incidencia comercial o de servicio, obtener tu código REC-XXXX-XXXX y consultar su estado más adelante.',
    micrositePageSlug: 'canal-de-reclamaciones',
    steps: [
      {
        id: 'ms-rec-1',
        badge: 'Paso 1 de 4 · Pestañas principales',
        title: 'Cambia entre registrar una reclamación o consultar tu código',
        summary:
          'En la parte superior tienes dos botones claros para alternar de modo.',
        howTo:
          'Quédate en el formulario para presentar una nueva incidencia o pulsa «Consultar mi código» si ya tienes un identificador REC guardado.',
        bullets: ['Canal oficial de atención al cliente de la agencia.'],
      },
      {
        id: 'ms-rec-2',
        badge: 'Paso 2 de 4 · Motivo y referencia',
        title: 'Selecciona el motivo y añade la referencia si aplica',
        summary:
          'Clasificar la reclamación ayuda a que la oficina la tramite más rápido.',
        howTo:
          'Abre «Motivo de la reclamación *», elige la opción adecuada y escribe opcionalmente la referencia del inmueble (por ejemplo INV-104).',
        bullets: ['También puedes añadir tus datos de contacto y explicar qué solución esperas.'],
      },
      {
        id: 'ms-rec-3',
        badge: 'Paso 3 de 4 · Código de seguimiento',
        title: 'Guarda tu código REC-XXXX-XXXX al confirmar',
        summary:
          'Cuando envías la reclamación, la página genera un código único de seguimiento.',
        howTo:
          'Apúntalo o cópialo desde el recuadro de confirmación que aparece en pantalla.',
        bullets: ['Te servirá para comprobar en qué punto está tu solicitud.'],
      },
      {
        id: 'ms-rec-4',
        badge: 'Paso 4 de 4 · Consultar estado',
        title: 'Introduce tu código REC en «Consultar mi código»',
        summary:
          'Podrás revisar tu incidencia siempre que quieras sin repetir la llamada.',
        howTo:
          'Cambia a la pestaña «Consultar mi código», pega tu identificador REC y verás la categoría, el resumen y el estado de tramitación.',
        bullets: ['No distingue entre mayúsculas y minúsculas.'],
      },
    ],
  },
  {
    id: 'microsite-ayuda',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Ayuda (Ver Recorridos)',
    shortLabel: 'Ayuda',
    description: 'Cómo buscar cualquier guía del microsite, lanzar el recorrido paso a paso o saltar directamente a esa sección.',
    micrositePageSlug: 'ayuda',
    steps: [
      {
        id: 'ms-ayuda-1',
        badge: 'Paso 1 de 3 · Buscador de guías',
        title: 'Filtra entre los 18 recorridos de la agencia',
        summary:
          'Arriba a la derecha tienes la barra «Buscar guía o sección…» junto al contador de recorridos disponibles.',
        howTo:
          'Escribe cualquier palabra (hipoteca, fotos, mapa, reclamaciones, logo…) y las tarjetas se filtran al instante sin importar tildes ni mayúsculas. Pulsa la «X» para volver a verlas todas.',
        bullets: ['Cada tarjeta indica arriba cuántos pasos tiene esa guía.'],
      },
      {
        id: 'ms-ayuda-2',
        badge: 'Paso 2 de 3 · Botón dorado «Ver recorrido»',
        title: 'Abre la guía interactiva con resaltado y voz',
        summary:
          'El botón dorado de cada tarjeta abre el recorrido paso a paso de esa sección.',
        howTo:
          'Púlsalo para avanzar con «Siguiente» / «Anterior», saltar a cualquier número de paso, activar la voz en español o pulsar «Auto» para verlo reproducirse solo.',
        bullets: ['Desde el desplegable «Sección:» del propio recorrido puedes cambiar de página al instante.'],
      },
      {
        id: 'ms-ayuda-3',
        badge: 'Paso 3 de 3 · Botón «Ir» y acceso permanente',
        title: 'Salta a la sección real o usa «Recorrido» abajo a la izquierda',
        summary:
          'El botón blanco «Ir» te lleva directamente a esa página del microsite.',
        howTo:
          'Además, en cualquier página de la agencia verás el botón flotante «Recorrido · …» abajo a la izquierda y el icono de brújula en la cabecera para abrir su guía sin volver a Ayuda.',
        bullets: ['Accesible siempre desde «Más → Ayuda (Ver Recorridos)».'],
      },
    ],
  },
  {
    id: 'microsite-alta-inmueble',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Alta de inmueble (Propietarios)',
    shortLabel: 'Alta inmueble',
    description:
      'Paso a paso completo: indica la ubicación, características, fotografías y datos privados del propietario para recibir tu referencia interna.',
    micrositePageSlug: 'alta-inmueble',
    steps: [
      {
        id: 'ms-alta-1',
        badge: 'Paso 1 de 5 · Presentación y privacidad',
        title: 'Envía los datos de tu vivienda de forma privada',
        summary:
          'Rellena nuestro formulario propio en pocos minutos para que la agencia valore y revise tu inmueble contigo antes de publicarlo.',
        howTo:
          'Empieza revisando el aviso de privacidad superior: tu teléfono, correo opcional, DNI y datos del copropietario nunca se publican en la web.',
        bullets: [
          'El anuncio entra en borrador privado dentro del CRM de la agencia.',
          'Un agente contactará contigo para revisar cada detalle antes de salir publicado.',
        ],
      },
      {
        id: 'ms-alta-2',
        badge: 'Paso 2 de 5 · Datos básicos de la vivienda',
        title: 'Selecciona operación, tipo, dirección, barrio y precio',
        summary:
          'El bloque «1. Datos del inmueble» recoge la ficha principal de la propiedad.',
        howTo:
          'Pulsa «Venta» o «Alquiler», elige «Tipo de inmueble *», escribe «Calle y número *», «Barrio / zona», «Ciudad» y el precio orientativo.',
        bullets: ['Cuanto más completos estén los datos, mejor podrá prepararte la agencia la valoración y los cruces.'],
      },
      {
        id: 'ms-alta-3',
        badge: 'Paso 3 de 5 · Superficie, estado y extras',
        title: 'Completa metros, habitaciones, baños y características',
        summary:
          'Indica los detalles técnicos para emparejar tu casa con compradores o inquilinos reales.',
        howTo:
          'Rellena superficie, dormitorios, baños, estado de conservación, extras y, si la tienes a mano, la referencia catastral opcional.',
        bullets: ['Estos datos se cargan en modo borrador dentro del CRM privado de la agencia.'],
      },
      {
        id: 'ms-alta-4',
        badge: 'Paso 4 de 5 · Propietario y copropietario (PRIVADO)',
        title: 'Tus datos personales nunca se publican en la web',
        summary:
          'El teléfono, correo electrónico y DNI/NIE se guardan únicamente en la ficha privada del CRM de la agencia.',
        howTo:
          'Completa tus datos de contacto y despliega «Añadir copropietario» solo si el inmueble pertenece a más de una persona (con su porcentaje de propiedad).',
        bullets: ['El anuncio no se hace público hasta que tú y el agente lo reviséis juntos.'],
      },
      {
        id: 'ms-alta-5',
        badge: 'Paso 5 de 5 · Confirmación y referencia',
        title: 'Envía el alta y guarda tu código de seguimiento',
        summary:
          'Al confirmar verás el recuadro verde con la referencia interna asignada a tu vivienda.',
        howTo:
          'Guarda ese código para comentar con el agente tu valoración, nota simple, certificado energético o posibles interesados.',
        bullets: ['Transparencia total y control sobre tu propiedad en todo momento.'],
      },
    ],
  },
];

export function isTourVisibleToContext(
  tour: ExtendedTourDefinition,
  ctx: TourVisibilityContext
): boolean {
  if (tour.visibility === 'public') return true;
  if (tour.visibility === 'admin_only') return Boolean(ctx.isAdmin);
  if (tour.visibility === 'agency_or_admin') {
    return Boolean(ctx.isAdmin || ctx.isAgency);
  }
  return false;
}

/**
 * Returns only the platform extended tours allowed for the user's current role/plan.
 * Guest / Freemium / non-agency clients NEVER receive internal panel or admin tours.
 */
export function getVisiblePlatformExtendedTours(
  ctx: TourVisibilityContext
): ExtendedTourDefinition[] {
  return PLATFORM_EXTENDED_TOURS.filter((tour) => isTourVisibleToContext(tour, ctx));
}

/**
 * Public tours for the agency microsite (INVERSIMEDIA and any agency using the template).
 * Always visible to visitors of the agency microsite, with ZERO internal/admin tours included.
 */
export function getVisibleAgencyMicrositeTours(): ExtendedTourDefinition[] {
  return AGENCY_MICROSITE_TOURS.filter((tour) => tour.visibility === 'public');
}

export function findAgencyMicrositeTourByPage(
  pageSlug?: string | null
): ExtendedTourDefinition {
  const normalized = (pageSlug || 'inicio').toLowerCase().trim();
  return (
    AGENCY_MICROSITE_TOURS.find((t) => t.micrositePageSlug === normalized) ??
    AGENCY_MICROSITE_TOURS[0]
  );
}

export function findExtendedTourById(
  id?: string | null
): ExtendedTourDefinition | null {
  if (!id) return null;
  return (
    PLATFORM_EXTENDED_TOURS.find((t) => t.id === id) ??
    AGENCY_MICROSITE_TOURS.find((t) => t.id === id) ??
    null
  );
}
