import type {
  ChecklistOperationId,
  GlossaryCategoryId,
  GlossaryEntry,
  LegalRequirementLevel,
} from './contractsTypes';

export const GLOSSARY_CATEGORIES: Array<{
  id: GlossaryCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'registro_propiedad',
    label: 'Registro y propiedad',
    shortLabel: 'Registro',
    description: 'Títulos de dominio, cargas registrales, Catastro y situación jurídica de la finca.',
  },
  {
    id: 'tecnicos_habitabilidad',
    label: 'Técnicos y habitabilidad',
    shortLabel: 'Técnicos',
    description: 'Eficiencia energética, inspecciones estructurales, licencias y boletines.',
  },
  {
    id: 'fiscal_comunidad',
    label: 'Fiscalidad, comunidad y suministros',
    shortLabel: 'Fiscal y comunidad',
    description: 'Tributos estatales, autonómicos y municipales, recibos y certificados vecinales.',
  },
  {
    id: 'compraventa_mediacion',
    label: 'Compraventa y mediación inmobiliaria',
    shortLabel: 'Compraventa y agencia',
    description: 'Encargos, visitas, honorarios, reservas, arras y transmisión definitiva.',
  },
  {
    id: 'arrendamiento_llaves',
    label: 'Arrendamientos, anexos y llaves',
    shortLabel: 'Alquiler y llaves',
    description: 'Contratos LAU y Código Civil, fianza, inventario y actas de posesión.',
  },
  {
    id: 'hipoteca_banca',
    label: 'Hipoteca y financiación',
    shortLabel: 'Hipoteca',
    description: 'Tasación, transparencia LCCI, CIRBE, ofertas vinculantes y préstamo.',
  },
  {
    id: 'identidad_solvencia',
    label: 'Identidad y solvencia',
    shortLabel: 'Solvencia e identidad',
    description: 'Acreditación personal, laboral, fiscal, bancaria y poderes notariales.',
  },
];

export const REQUIREMENT_LEVEL_LABELS: Record<LegalRequirementLevel, string> = {
  obligatorio_ley: 'Obligatorio por ley',
  obligatorio_practica: 'Exigido en la práctica',
  recomendado: 'Recomendado',
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // 1. Registro y propiedad
  {
    id: 'nota-simple',
    title: 'Nota simple informativa',
    acronym: 'NSR',
    category: 'registro_propiedad',
    requirement: 'obligatorio_practica',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'hipoteca'],
    summary:
      'Extracto oficial emitido por el Registro de la Propiedad que acredita la titularidad vigente de la finca, su descripción física, linderos, cuota de participación y si existen cargas (hipotecas, embargos, afecciones fiscales, usufructos o servidumbres).',
    legalBasis: 'Art. 222 de la Ley Hipotecaria y art. 332 del Reglamento Hipotecario.',
    issuer: 'Registro de la Propiedad (sede electrónica registradores.org o presencial).',
    whoProvides: 'Propietario / vendedor (o solicitada directamente por comprador, banco o agencia con interés legítimo).',
    validity: 'Informativa. En compraventa y firma de arras/hipoteca se exige expedida en los últimos 30–90 días; el notario pide nota simple continuada antes de la firma.',
    verifyChecklist: [
      'Comprobar que quien firma como vendedor/arrendador coincide al 100 % con el titular registral y su porcentaje.',
      'Revisar el apartado de cargas: hipotecas pendientes de cancelar (aunque estén pagadas económicamente), embargos, condiciones resolutorias o derecho de retracto.',
      'Confirmar que la superficie y descripción coinciden con la realidad física y con Catastro.',
      'Verificar si existe calificación de vivienda protegida (VPO/VPP) con prohibición de venta o tope de precio.',
    ],
    warning:
      'No tiene fe pública frente a terceros (esa función la cumple la certificación registral). Nunca entregues una señal o arras sin comprobar una nota simple actualizada.',
  },
  {
    id: 'certificacion-registral',
    title: 'Certificación registral de dominio y cargas',
    category: 'registro_propiedad',
    requirement: 'recomendado',
    operations: ['venta', 'compra', 'hipoteca'],
    summary:
      'Documento público firmado por el Registrador de la Propiedad que certifica de forma fehaciente el historial jurídico, titularidad y cargas de una finca. Es el único medio que acredita legalmente frente a tribunales y administraciones el contenido de los asientos registrales.',
    legalBasis: 'Arts. 223 a 237 de la Ley Hipotecaria.',
    issuer: 'Registrador de la Propiedad competente.',
    whoProvides: 'Solicitante con interés legítimo (habitual en herencias complejas, ejecuciones, inversores o litigios).',
    validity: 'Refleja la situación exacta en la fecha y hora de expedición; para garantías se pide reciente.',
    verifyChecklist: [
      'Solicitarla literal si se necesita revisar cláusulas antiguas, estatutos inscritos o transmisiones previas.',
      'Verificar la ausencia de asientos de presentación pendientes en el Libro Diario.',
    ],
    warning:
      'Tarda más y tiene un coste superior a la nota simple. Para operaciones residenciales ordinarias suele bastar la nota simple reciente.',
  },
  {
    id: 'escritura-propiedad',
    title: 'Escritura pública de propiedad (Título)',
    category: 'registro_propiedad',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra', 'hipoteca'],
    summary:
      'Instrumento público autorizado por notario mediante el cual se acredita cómo adquirió el actual propietario la finca (compraventa, herencia, donación, permuta o adjudicación) y sirve de base para su inscripción registral.',
    legalBasis: 'Arts. 1216, 1280 y 1462 del Código Civil; Ley del Notariado.',
    issuer: 'Notario autorizante (copia autorizada o copia simple).',
    whoProvides: 'Vendedor / propietario.',
    validity: 'Permanente mientras no se transmita o modifique la finca.',
    verifyChecklist: [
      'Comprobar que lleva al final el sello de liquidación del impuesto (ITP/AJD/ISD) y la cajetilla de inscripción en el Registro de la Propiedad.',
      'Verificar que el número de protocolo, finca registral y referencia catastral están actualizados.',
      'En herencias, revisar que todos los herederos hayan aceptado y adjudicado la cuota.',
    ],
    warning:
      'Si el vendedor solo tiene contrato privado o herencia sin inscribir, será necesario regularizar el tracto sucesivo antes de otorgar la escritura de venta o conceder hipoteca.',
  },
  {
    id: 'certificacion-catastral',
    title: 'Certificación catastral descriptiva y gráfica',
    acronym: 'CCD / Ref. Catastral',
    category: 'registro_propiedad',
    requirement: 'obligatorio_practica',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'hipoteca'],
    summary:
      'Documento oficial de la Dirección General del Catastro que recoge la referencia catastral (20 caracteres), plano georreferenciado, superficie construida y útil estimada, año de construcción, uso y valor catastral del inmueble.',
    legalBasis: 'RDL 1/2004, Texto Refundido de la Ley del Catastro Inmobiliario (arts. 38 y 40).',
    issuer: 'Sede Electrónica del Catastro (sedecatastro.gob.es).',
    whoProvides: 'Vendedor o propietario (la consulta básica pública no requiere certificado).',
    validity: 'Permanente salvo alteración física, reforma, segregación o revisión catastral.',
    verifyChecklist: [
      'Confirmar que la referencia catastral consta en el contrato de alquiler y en la escritura de compraventa (obligación legal de suministro).',
      'Contrastar que los metros cuadrados construidos y el uso (residencial/oficina/local) concuerdan con Registro y licencia.',
    ],
    warning:
      'Discrepancias mayores del 10 % entre superficie registral, catastral y real pueden paralizar la tasación hipotecaria o exigir expediente de coordinación gráfica (art. 199 LH).',
  },
  {
    id: 'division-horizontal',
    title: 'Escritura de obra nueva y división horizontal',
    category: 'registro_propiedad',
    requirement: 'recomendado',
    operations: ['venta', 'compra', 'hipoteca'],
    summary:
      'Título constitutivo que describe el edificio completo, cada piso, local, garaje y trastero como fincas independientes, sus cuotas de participación en elementos comunes y posibles normas de uso o estatutos.',
    legalBasis: 'Ley 49/1960 de Propiedad Horizontal (art. 5).',
    issuer: 'Promotor / comunidad de propietarios / Registro de la Propiedad.',
    whoProvides: 'Administrador de fincas o vendedor en dudas sobre terrazas, patios o cambios de uso.',
    validity: 'Permanente salvo modificación unánime o legal en junta.',
    verifyChecklist: [
      'Comprobar si una terraza o jardín es elemento común de uso privativo o propiedad exclusiva.',
      'Verificar si se permiten alquileres turísticos, actividades profesionales o segregaciones.',
    ],
    warning:
      'Un bajo comercial o estudio vendido como «loft» puede no tener uso residencial en la división horizontal aunque se use como vivienda.',
  },
  {
    id: 'nota-localizacion-valor-referencia',
    title: 'Valor de referencia de Catastro',
    category: 'fiscal_comunidad',
    requirement: 'obligatorio_practica',
    operations: ['venta', 'compra'],
    summary:
      'Valor fiscal objetivo determinado anualmente por Catastro a partir de precios de compraventas reales ante notario. Sirve como base imponible mínima para liquidar el ITP (segunda mano) o el ISD (herencias y donaciones), salvo que el precio escriturado sea superior.',
    legalBasis: 'Ley 11/2021 de medidas de prevención y lucha contra el fraude fiscal; TR Ley del Catastro.',
    issuer: 'Dirección General del Catastro (consulta con DNI/certificado/Cl@ve).',
    whoProvides: 'Comprador o asesor fiscal antes de firmar arras y escritura.',
    validity: 'Se actualiza cada año natural (consultar el ejercicio correspondiente a la fecha de escritura).',
    verifyChecklist: [
      'Comparar precio de compraventa frente al valor de referencia: se tributa siempre por el mayor de ambos.',
      'Guardar el PDF oficial del certificado con la fecha de devengo para adjuntarlo al Modelo 600.',
    ],
    warning:
      'Si compras una ganga por debajo del valor de referencia, Hacienda te exigirá pagar ITP igualmente sobre el valor de referencia, salvo que impugnes acreditando el mal estado.',
  },

  // 2. Técnicos y habitabilidad
  {
    id: 'cee',
    title: 'Certificado de eficiencia energética',
    acronym: 'CEE',
    category: 'tecnicos_habitabilidad',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'alquiler_habitacion'],
    summary:
      'Informe suscrito por técnico competente (arquitecto, arquitecto técnico o ingeniero) que califica el consumo de energía primaria no renovable y las emisiones de CO₂ del inmueble en una escala de la letra A (máxima eficiencia) a la G (mínima).',
    legalBasis: 'Real Decreto 390/2021, de 1 de junio, sobre certificación energética de los edificios.',
    issuer: 'Técnico certificador competente + registro en el órgano autonómico correspondiente.',
    whoProvides: 'Propietario / vendedor / arrendador.',
    validity: '10 años (5 años si la calificación energética es la letra G).',
    verifyChecklist: [
      'Debe mostrar la etiqueta energética con número de registro autonómico oficial (no basta el borrador del técnico).',
      'La calificación debe publicarse desde el primer anuncio comercial, no solo el día de la firma.',
      'Entregar copia o anexo en el contrato de arrendamiento y escritura de compraventa.',
    ],
    warning:
      'Publicitar o alquilar/vender sin CEE registrado conlleva sanciones administrativas que pueden oscilar entre 300 € y 6.000 € según la infracción.',
  },
  {
    id: 'cedula-habitabilidad',
    title: 'Cédula de habitabilidad / Licencia de primera ocupación',
    acronym: 'LPO / DR / CH',
    category: 'tecnicos_habitabilidad',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'hipoteca'],
    summary:
      'Documento administrativo que acredita que una vivienda cumple las condiciones legales mínimas de superficie, ventilación, salubridad, altura y equipamiento para uso residencial. En algunas comunidades se exige cédula periódica (ej. Cataluña, Baleares, Cantabria, Asturias, Navarra, La Rioja) y en otras licencia de primera/segunda ocupación o declaración responsable (ej. Comunitat Valenciana).',
    legalBasis: 'Normativa autonómica de vivienda y habitabilidad (p. ej. Decreto 141/2012 en Cataluña, Ley 3/2004 en Comunitat Valenciana).',
    issuer: 'Ayuntamiento o Comunidad Autónoma según el territorio.',
    whoProvides: 'Vendedor / propietario.',
    validity: 'Generalmente entre 10 y 15 años para cédulas / licencias de ocupación según comunidad.',
    verifyChecklist: [
      'Confirmar si está en vigor antes de firmar arras o alquiler.',
      'Verificar que el número de habitantes o dormitorios declarados coincide con el uso.',
      'Comprobar que permite el alta o cambio de titularidad de agua, luz y gas.',
    ],
    warning:
      'Sin cédula o licencia vigente, en determinadas autonomías no se puede escriturar la vivienda ni dar de alta suministros básicos.',
  },
  {
    id: 'ite',
    title: 'Inspección Técnica de Edificios',
    acronym: 'ITE',
    category: 'tecnicos_habitabilidad',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra'],
    summary:
      'Revisión técnica periódica obligatoria para edificios residenciales que superen la antigüedad fijada por el municipio (habitualmente 30–50 años). Evalúa estructura, cimentación, fachadas, cubiertas, fontanería y saneamiento.',
    legalBasis: 'Ordenanzas municipales de conservación y RD Legislativo 7/2015 (Texto Refundido Ley del Suelo).',
    issuer: 'Arquitecto o arquitecto técnico contratado por la comunidad y registrado ante el ayuntamiento.',
    whoProvides: 'Vendedor / administrador de fincas.',
    validity: 'Por lo general cada 10 años.',
    verifyChecklist: [
      'Verificar si el resultado es Favorable o Desfavorable.',
      'Si es desfavorable, comprobar qué obras se exigen, su presupuesto y si ya existen derramas aprobadas o pendientes.',
    ],
    warning:
      'Una ITE desfavorable no impide vender, pero obliga a informar al comprador y puede traducirse en derramas extraordinarias elevadas a corto plazo.',
  },
  {
    id: 'iee',
    title: 'Informe de Evaluación del Edificio',
    acronym: 'IEE',
    category: 'tecnicos_habitabilidad',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra'],
    summary:
      'Informe integral que amplía la antigua ITE incorporando tres bloques: estado de conservación (ITE), condiciones básicas de accesibilidad universal y certificación energética del edificio completo.',
    legalBasis: 'RDL 7/2015 y decretos autonómicos (en varias comunidades obligatorio a los 50 años y para solicitar ayudas de rehabilitación).',
    issuer: 'Técnico competente + registro autonómico.',
    whoProvides: 'Comunidad de propietarios / administrador de fincas.',
    validity: 'Habitualmente 10 años (según normativa autonómica).',
    verifyChecklist: [
      'Revisar el plan de actuación y posibles deficiencias graves en estructura o envolvente.',
      'Comprobar si el edificio cumple los requisitos para optar a subvenciones de rehabilitación energética.',
    ],
    warning:
      'En regiones como Comunitat Valenciana (IEEV.CV) o Madrid, su ausencia puede bloquear subvenciones públicas y generar multas a la comunidad.',
  },
  {
    id: 'boletines-suministros',
    title: 'Boletines técnicos de instalaciones (CIE, agua y gas)',
    acronym: 'CIE / IRG',
    category: 'tecnicos_habitabilidad',
    requirement: 'obligatorio_practica',
    operations: ['venta', 'compra', 'alquiler_vivienda'],
    summary:
      'Certificados emitidos por instaladores autorizados que acreditan que la instalación eléctrica (Boletín eléctrico o CIE), de gas o de fontanería cumple el reglamento de seguridad y soporta la potencia contratada.',
    legalBasis: 'REBT (RD 842/2002) y Reglamento de instalaciones térmicas/gas (RITE / RD 919/2006).',
    issuer: 'Instalador autorizado registrado en Industria de la Comunidad Autónoma.',
    whoProvides: 'Propietario / vendedor (cuando se solicita aumento de potencia, alta nueva o tras más de 20 años).',
    validity: 'El CIE eléctrico tiene una validez típica de 20 años a efectos de compañías distribuidoras.',
    verifyChecklist: [
      'Comprobar que no hay defectos ni cortes pendientes en la revisión obligatoria quinquenal de gas.',
      'Si la vivienda lleva años sin luz o se pretende subir potencia, exigir boletín en vigor.',
    ],
    warning:
      'En viviendas antiguas sin boletín, reactivar un suministro dado de baja puede exigir actualizar todo el cuadro eléctrico y costar entre 600 € y 2.000 €.',
  },
  {
    id: 'plano-superficie',
    title: 'Plano acotado / certificado de superficies',
    category: 'tecnicos_habitabilidad',
    requirement: 'recomendado',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'alquiler_habitacion'],
    summary:
      'Representación gráfica a escala de la distribución de la vivienda o habitación con medidas útiles y construidas reales, ubicación de tabiques, pilares y bajantes.',
    legalBasis: 'Información precontractual de consumo (RD 515/1989 en obra nueva y buenas prácticas en segunda mano).',
    issuer: 'Arquitecto, topógrafo o técnico.',
    whoProvides: 'Promotor, vendedor o agencia inmobiliaria.',
    validity: 'Vigente mientras no se ejecuten obras de redistribución.',
    verifyChecklist: [
      'No confundir metros útiles con metros construidos o con parte proporcional de elementos comunes.',
      'En alquiler de habitación, marcar expresamente la estancia arrendada y las zonas comunes.',
    ],
    warning:
      'Un plano meramente comercial sin leyenda «orientativo» puede generar reclamaciones si difiere sustancialmente de los metros reales.',
  },

  // 3. Fiscalidad, comunidad y suministros
  {
    id: 'ibi',
    title: 'Recibo del Impuesto sobre Bienes Inmuebles (Contribución)',
    acronym: 'IBI',
    category: 'fiscal_comunidad',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'hipoteca'],
    summary:
      'Tributo municipal anual que grava la titularidad de bienes inmuebles urbanos y rústicos. El recibo acredita el pago al Ayuntamiento e identifica la referencia catastral y el valor catastral del bien.',
    legalBasis: 'Arts. 60 a 77 del RDL 2/2004 (Ley Reguladora de las Haciendas Locales).',
    issuer: 'Ayuntamiento o Diputación Provincial / Suma / organismo recaudador.',
    whoProvides: 'Vendedor / propietario.',
    validity: 'Anual (conviene aportar los últimos 4 ejercicios pagados en compraventa por el plazo de prescripción fiscal).',
    verifyChecklist: [
      'Comprobar que no existen recibos atrasados ni recargos (afección real: la finca responde por deudas de IBI de años previos).',
      'En alquiler, si se repercute el IBI al inquilino, su importe anual debe constar por escrito en el contrato (art. 20 LAU).',
      'En compraventa, acordar expresamente si se prorratea el IBI del año en curso (STS 15/06/2016).',
    ],
    warning:
      'El notario advierte sobre el estado de deudas del IBI. Un inmueble con recibos impagados arrastra la obligación de pago sobre la propia finca.',
  },
  {
    id: 'certificado-comunidad',
    title: 'Certificado de estar al corriente de comunidad y derramas',
    category: 'fiscal_comunidad',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra', 'hipoteca'],
    summary:
      'Certificación firmada por el secretario-administrador de la comunidad (con visto bueno del presidente) que acredita las cuotas satisfechas, si existe deuda y el estado de derramas ordinarias o extraordinarias aprobadas o previstas.',
    legalBasis: 'Art. 9.1.e) de la Ley 49/1960 de Propiedad Horizontal.',
    issuer: 'Administrador de fincas / secretario con visto bueno del presidente.',
    whoProvides: 'Vendedor (exigible obligatoriamente para otorgar escritura pública salvo renuncia expresa del comprador).',
    validity: 'Se exige emitido pocos días antes de la escritura (habitualmente < 15 días).',
    verifyChecklist: [
      'Comprobar que el certificado especifica tanto deudas vencidas como derramas ya aprobadas pendientes de pago.',
      'Preguntar además por presupuestos en estudio en actas de los últimos 12 meses (ascensor, fachada, cubierta).',
    ],
    warning:
      'La vivienda transmitida queda legalmente afecta a las deudas comunitarias del año en curso y los tres años naturales anteriores.',
  },
  {
    id: 'estatutos-comunidad',
    title: 'Estatutos de la comunidad y últimas actas',
    category: 'fiscal_comunidad',
    requirement: 'recomendado',
    operations: ['venta', 'compra'],
    summary:
      'Normas internas inscritas (estatutos) y libros de actas de las juntas de propietarios que regulan usos prohibidos, horarios, reparto de gastos, mascotas, pisos turísticos y obras pendientes.',
    legalBasis: 'Arts. 5, 6 y 19 de la Ley de Propiedad Horizontal.',
    issuer: 'Comunidad de propietarios / administrador de fincas.',
    whoProvides: 'Vendedor previa solicitud al administrador.',
    validity: 'Estatutos permanentes salvo reforma; actas de los últimos 1–2 años.',
    verifyChecklist: [
      'Verificar si está prohibido el alquiler vacacional o de habitaciones por acuerdo de 3/5 o estatuto.',
      'Detectar morosidad alta en la finca o litigios abiertos con vecinos/constructora.',
    ],
    warning:
      'Muchas compras de inversión pierden rentabilidad por descubrir tras firmar que los estatutos vetan el uso previsto.',
  },
  {
    id: 'recibos-suministros',
    title: 'Últimas facturas de suministros (luz, agua, gas, internet)',
    category: 'fiscal_comunidad',
    requirement: 'obligatorio_practica',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'alquiler_habitacion'],
    summary:
      'Facturas recientes que recogen el CUPS eléctrico/gas, número de póliza de agua, titularidad actual, potencia contratada y ausencia de deuda o cortes programados.',
    legalBasis: 'Práctica habitual de contratación y prevención de deudas asociadas al punto de suministro.',
    issuer: 'Empresas comercializadoras / distribuidoras.',
    whoProvides: 'Propietario / vendedor.',
    validity: 'Últimos 1–2 meses.',
    verifyChecklist: [
      'Anotar los códigos CUPS y lecturas de contador el mismo día de entrega o devolución de llaves.',
      'Confirmar si existe permanencia o mantenimiento vinculado a la tarifa.',
    ],
    warning:
      'En alquileres, cambiar el titular del suministro (no solo domiciliar el pago) evita responsabilidades por impagos cruzados.',
  },
  {
    id: 'plusvalia-municipal',
    title: 'Autoliquidación de Plusvalía Municipal (IIVTNU)',
    acronym: 'IIVTNU',
    category: 'fiscal_comunidad',
    requirement: 'obligatorio_ley',
    operations: ['venta'],
    summary:
      'Impuesto sobre el Incremento de Valor de los Terrenos de Naturaleza Urbana. Grava el incremento de valor del suelo desde que el vendedor adquirió el inmueble hasta su venta. Tras la reforma (RDL 26/2021), puede calcularse por método objetivo o por plusvalía real, aplicando el más favorable; si hubo pérdida patrimonial acreditada, queda no sujeto.',
    legalBasis: 'Arts. 104 a 110 del RDL 2/2004 (reformado por RDL 26/2021).',
    issuer: 'Ayuntamiento correspondiente.',
    whoProvides: 'Vendedor (sujeto pasivo en compraventa onerosa).',
    validity: 'Plazo de presentación: 30 días hábiles desde la escritura de venta (6 meses prorrogables en herencias).',
    verifyChecklist: [
      'Comparar ambos métodos de cálculo (objetivo vs real) antes de presentar la autoliquidación.',
      'Si no hubo ganancia (precio venta ≤ compra), presentar igualmente escritura de compra y venta acreditando no sujeción.',
    ],
    warning:
      'No presentar en plazo conlleva recargos e intereses aunque el resultado a pagar sea cero.',
  },
  {
    id: 'itp-modelo-600',
    title: 'Impuesto de Transmisiones Patrimoniales (Modelo 600)',
    acronym: 'ITP / Mod. 600',
    category: 'fiscal_comunidad',
    requirement: 'obligatorio_ley',
    operations: ['compra'],
    summary:
      'Impuesto indirecto cedido a las comunidades autónomas que grava la compraventa de viviendas de segunda mano. Su tipo general oscila habitualmente entre el 6 % y el 10 % (con tipos reducidos para jóvenes, familias numerosas, discapacidad o vivienda habitual según cada comunidad).',
    legalBasis: 'RDL 1/1993 (Texto Refundido Ley ITPAJD) y leyes autonómicas de tributos cedidos.',
    issuer: 'Agencia Tributaria de la Comunidad Autónoma correspondiente.',
    whoProvides: 'Comprador.',
    validity: 'Plazo general: 30 días hábiles desde el otorgamiento de la escritura (según CCAA).',
    verifyChecklist: [
      'Aplicar siempre como base imponible el mayor entre el precio escriturado y el valor de referencia de Catastro.',
      'Verificar requisitos de edad/renta/empadronamiento antes de aplicar un tipo reducido.',
      'Conservar la carta de pago con CSV para inscribir la escritura en el Registro de la Propiedad.',
    ],
    warning:
      'También existe un Modelo 600 exento o reducido en algunos supuestos de alquiler de vivienda habitual según comunidad autónoma.',
  },
  {
    id: 'iva-ajd-obra-nueva',
    title: 'IVA y Actos Jurídicos Documentados (Obra nueva)',
    acronym: 'IVA + AJD',
    category: 'fiscal_comunidad',
    requirement: 'obligatorio_ley',
    operations: ['compra'],
    summary:
      'En primera transmisión de vivienda nueva comprada a promotor/constructor no se paga ITP, sino IVA (generalmente 10 % en vivienda libre, 4 % en VPO de régimen especial/protección pública) más el impuesto autonómico de AJD (entre 0,5 % y 1,5 % según comunidad).',
    legalBasis: 'Ley 37/1992 del IVA y RDL 1/1993 (ITPAJD).',
    issuer: 'Factura del promotor (IVA) y autoliquidación autonómica Modelo 600 (AJD).',
    whoProvides: 'Comprador (el promotor repercute el IVA en escritura).',
    validity: '30 días hábiles desde la escritura para AJD.',
    verifyChecklist: [
      'Garajes (máx. 2) y trasteros comprados conjuntamente tributan al mismo IVA reducido que la vivienda.',
      'Comprobar que no se aplica erróneamente ITP en lugar de IVA o viceversa.',
    ],
    warning:
      'Un local o segunda transmisión rehabilitada puede tributar de forma distinta; revisa la calificación fiscal con tu notaría o asesor.',
  },
  {
    id: 'modelo-210',
    title: 'Modelo 210 — Impuesto de No Residentes',
    acronym: 'IRNR / Mod. 210',
    category: 'fiscal_comunidad',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra', 'alquiler_vivienda'],
    summary:
      'Declaración de la Agencia Tributaria para propietarios no residentes en España. Cuando un no residente vende un inmueble, el comprador está legalmente obligado a retener el 3 % del precio escriturado e ingresarlo directamente en Hacienda (Modelo 211).',
    legalBasis: 'RDL 5/2004 (Ley del Impuesto sobre la Renta de no Residentes, art. 25.2).',
    issuer: 'Agencia Estatal de Administración Tributaria (AEAT).',
    whoProvides: 'Comprador (retención 3 % / Mod. 211) y vendedor no residente (liquidación Mod. 210).',
    validity: 'Mod. 211 en 1 mes desde la venta; Mod. 210 en 3 meses adicionales (total 4 meses).',
    verifyChecklist: [
      'Verificar la residencia fiscal real del vendedor antes de ir a notaría (certificado de residencia fiscal AEAT).',
      'Retener exactamente el 3 % mediante cheque/ingreso bancario cuando el vendedor sea no residente.',
    ],
    warning:
      'Si el comprador olvida practicar la retención del 3 %, la finca queda afecta al pago y Hacienda le reclamará directamente el importe.',
  },

  // 4. Compraventa y mediación inmobiliaria
  {
    id: 'nota-encargo-venta',
    title: 'Nota de encargo de venta (Mediación inmobiliaria)',
    category: 'compraventa_mediacion',
    requirement: 'obligatorio_ley',
    operations: ['venta'],
    summary:
      'Contrato de corretaje/mediación firmado entre propietario y agencia inmobiliaria que autoriza a comercializar la venta del inmueble, fijando si es exclusiva o sin exclusiva, precio objetivo/mínimo, honorarios, plazo de vigencia, obligaciones de ambas partes y protección de datos.',
    legalBasis: 'Código Civil (autonomía de la voluntad), TRLGDCU (consumidores) y leyes autonómicas de vivienda (p. ej. Ley 18/2007 Cataluña, RAICV Comunitat Valenciana).',
    issuer: 'Agencia inmobiliaria / agente registrado.',
    whoProvides: 'Firmado por propietario y agencia antes de publicitar el inmueble.',
    validity: 'Plazo determinado pactado expresamente (habitualmente 3 a 6 meses).',
    verifyChecklist: [
      'Indicar con total claridad si es exclusiva, compartida o sin exclusiva y las condiciones de desistimiento.',
      'Incluir referencia catastral o registral, precio, porcentaje o importe fijo de honorarios e IVA desglosado.',
      'Detallar el plan de marketing y canales de publicación autorizados.',
    ],
    warning:
      'En varias comunidades autónomas (Cataluña, Comunitat Valenciana, etc.) está prohibido publicitar un inmueble sin nota de encargo firmada por escrito.',
    relatedTemplateId: 'encargo-venta',
  },
  {
    id: 'nota-encargo-alquiler',
    title: 'Nota de encargo de gestión de alquiler',
    category: 'compraventa_mediacion',
    requirement: 'obligatorio_ley',
    operations: ['alquiler_vivienda', 'alquiler_habitacion'],
    summary:
      'Contrato de mediación que faculta a una inmobiliaria a promocionar un inmueble en alquiler, filtrar candidatos solventes, organizar visitas y preparar el contrato. Debe reflejar expresamente que en vivienda habitual los honorarios de agencia corresponden al arrendador.',
    legalBasis: 'Art. 20.1 LAU (modificado por Ley 12/2023), Código Civil y normativa autonómica de registro de agentes.',
    issuer: 'Agencia inmobiliaria.',
    whoProvides: 'Propietario y agencia.',
    validity: 'Plazo pactado (frecuente 1–3 meses prorrogable por escrito).',
    verifyChecklist: [
      'Aclarar importe de honorarios + IVA y quién los abona (en vivienda habitual: siempre el arrendador).',
      'Adjuntar copia de nota simple/escritura, CEE y cédula/LPO si aplica.',
    ],
    warning:
      'Cargar honorarios de gestión inmobiliaria al inquilino en contratos de vivienda habitual es contrario al art. 20.1 de la LAU.',
    relatedTemplateId: 'encargo-alquiler',
  },
  {
    id: 'hoja-visita',
    title: 'Hoja de visita inmobiliaria',
    category: 'compraventa_mediacion',
    requirement: 'recomendado',
    operations: ['venta', 'compra', 'alquiler_vivienda'],
    summary:
      'Documento probatorio firmado por el potencial comprador o inquilino que acredita la fecha, hora, inmueble visitado y agente que realizó la mediación. Demuestra la autoría de la gestión comercial frente a posibles acuerdos directos («puenteo»).',
    legalBasis: 'Valor probatorio en derecho civil (art. 326 LEC) y jurisprudencia del Tribunal Supremo sobre mediación inmobiliaria.',
    issuer: 'Agencia inmobiliaria.',
    whoProvides: 'Firmada por visitante y agente en la visita.',
    validity: 'Acredita el hecho de la visita y su relación causal en el plazo pactado.',
    verifyChecklist: [
      'Identificar correctamente el inmueble (dirección, piso, referencia) y los datos completos del visitante (DNI/NIE).',
      'Anotar observaciones reales del visitante y firmar con fecha y hora exactas.',
    ],
    warning:
      'Los tribunales españoles suelen considerar abusivas las cláusulas «sorpresa» de cobro de honorarios al comprador ocultas en la letra pequeña de una hoja de visita. Para cobrar al comprador debe existir un encargo de búsqueda previo y transparente.',
    relatedTemplateId: 'hoja-visita',
  },
  {
    id: 'reconocimiento-honorarios',
    title: 'Hoja de reconocimiento de honorarios',
    category: 'compraventa_mediacion',
    requirement: 'obligatorio_practica',
    operations: ['venta', 'compra', 'alquiler_vivienda'],
    summary:
      'Documento específico e independiente donde el cliente (propietario, comprador o arrendatario en usos distintos de vivienda) reconoce expresamente la tarifa de intermediación, el porcentaje o importe fijo más IVA, la forma de pago y el momento exacto del devengo.',
    legalBasis: 'Principio de transparencia contractual (TRLGDCU arts. 60 y 80) y Código Civil (arts. 1254 y 1255).',
    issuer: 'Agencia inmobiliaria.',
    whoProvides: 'Firmado por el cliente obligado al pago.',
    validity: 'Vigente durante la operación identificada y vinculada al contrato de mediación.',
    verifyChecklist: [
      'Desglosar base imponible, tipo de IVA (21 %) e importe total exacto.',
      'Indicar el hecho exacto que genera el cobro (firma de arras, contrato privado o escritura pública).',
      'Verificar que no vulnera la prohibición del art. 20.1 LAU en alquiler de vivienda habitual.',
    ],
    warning:
      'Evitar cualquier ambigüedad o doble cobro no consentido: la transparencia plena evita nulidades judiciales.',
    relatedTemplateId: 'reconocimiento-honorarios',
  },
  {
    id: 'oferta-reserva',
    title: 'Oferta / Propuesta de compra y documento de reserva',
    category: 'compraventa_mediacion',
    requirement: 'recomendado',
    operations: ['venta', 'compra'],
    summary:
      'Acuerdo inicial por el que el comprador formula una oferta de precio y condiciones (plazo, financiación, mobiliario), habitualmente respaldada por una pequeña señal de retirada del mercado (1.000 €–5.000 €) hasta la firma del contrato de arras.',
    legalBasis: 'Arts. 1254 a 1262 del Código Civil (oferta, aceptación y perfeccionamiento).',
    issuer: 'Agencia inmobiliaria o partes.',
    whoProvides: 'Comprador y vendedor (aceptación expresa).',
    validity: 'Plazo breve pactado (habitualmente 3–10 días hábiles).',
    verifyChecklist: [
      'Aclarar qué ocurre con la reserva si el vendedor rechaza la oferta o si existen cargas ocultas (debe devolverse íntegramente).',
      'Incluir el importe en la cuenta de arras posterior.',
    ],
    warning:
      'No entregar dinero en efectivo ni a cuentas no verificadas; usar transferencia con concepto claro y exigir recibo firmado.',
  },
  {
    id: 'contrato-arras',
    title: 'Contrato de arras (penitenciales, confirmatorias o penales)',
    category: 'compraventa_mediacion',
    requirement: 'obligatorio_practica',
    operations: ['venta', 'compra', 'hipoteca'],
    summary:
      'Contrato privado clave previo a la escritura pública. Las más utilizadas son las arras penitenciales (art. 1454 CC): el comprador entrega una señal (generalmente el 10 %); si desiste él la pierde, y si desiste el vendedor debe devolverla duplicada. Es imprescindible incluir una cláusula suspensiva de financiación si se necesita hipoteca.',
    legalBasis: 'Art. 1454 del Código Civil (penitenciales) y arts. 1124 y 1152 CC (confirmatorias y penales).',
    issuer: 'Abogado, agencia o partes.',
    whoProvides: 'Comprador y vendedor.',
    validity: 'Hasta la fecha límite pactada para otorgar escritura pública (habitualmente 60–90 días).',
    verifyChecklist: [
      'Citar explícitamente el artículo 1454 del Código Civil si se pactan arras penitenciales (de lo contrario se presumen confirmatorias).',
      'Adjuntar nota simple reciente, reparto de gastos (notaría, registro, IBI, plusvalía) e inventario si queda amueblada.',
      'Incluir cláusula de devolución íntegra si se deniega la hipoteca (con justificante bancario) o si aparecen cargas no declaradas.',
    ],
    warning:
      'Si el contrato no menciona expresamente que son «arras penitenciales ex art. 1454 CC», un juez puede obligar a cumplir la venta forzosa en lugar de permitir desistir perdiendo la señal.',
  },
  {
    id: 'opcion-compra',
    title: 'Contrato de opción de compra (o alquiler con opción)',
    category: 'compraventa_mediacion',
    requirement: 'recomendado',
    operations: ['venta', 'compra', 'alquiler_vivienda'],
    summary:
      'Concede al optante el derecho (no la obligación) de adquirir el inmueble en un plazo determinado y a un precio fijado de antemano, habitualmente a cambio de una prima que puede descontarse del precio final. Puede inscribirse en el Registro de la Propiedad (art. 14 RH).',
    legalBasis: 'Jurisprudencia TS, Código Civil y art. 14 del Reglamento Hipotecario.',
    issuer: 'Abogado / notario (recomendable escritura si se desea inscribir).',
    whoProvides: 'Concedente (propietario) y optante (futuro comprador).',
    validity: 'Plazo pactado (máximo inscribible en Registro: 4 años).',
    verifyChecklist: [
      'Pactar claramente si las rentas pagadas durante el alquiler y la prima se descuentan del precio de venta (total o parcialmente).',
      'Especificar qué ocurre con la prima si no se ejerce la opción.',
    ],
    warning:
      'Si el optante incumple el alquiler asociado, debe definirse contractualmente si pierde también el derecho de opción.',
  },

  // 5. Arrendamientos, anexos y llaves
  {
    id: 'contrato-alquiler-vivienda',
    title: 'Contrato de alquiler de vivienda habitual (LAU 2026/2027)',
    acronym: 'LAU',
    category: 'arrendamiento_llaves',
    requirement: 'obligatorio_ley',
    operations: ['alquiler_vivienda'],
    summary:
      'Contrato principal para vivienda permanente. Garantiza duración mínima de 5 años (arrendador persona física) o 7 años (persona jurídica), prórroga tácita hasta 3 años, fianza legal de 1 mes (máx. 2 meses de garantías adicionales), actualización anual sujeta al IRAV del INE / límite legal extraordinario del 2 % hasta 31/12/2027 (0 % si excede tope en zona tensionada) y asunción de gastos de agencia por el arrendador.',
    legalBasis: 'Ley 29/1994 de Arrendamientos Urbanos (LAU), modificada por RDL 7/2019 y Ley 12/2023 por el Derecho a la Vivienda.',
    issuer: 'Partes / abogado / agencia / generador de RastreaPisos.',
    whoProvides: 'Arrendador y arrendatario (copia para cada parte + registro autonómico de fianza).',
    validity: 'Mínimo legal 5 o 7 años prorrogable; desistimiento del inquilino posible desde el mes 6 con 30 días de preaviso.',
    verifyChecklist: [
      'Comprobar cláusula de actualización anual de renta (IRAV del INE / tope 2 % / zona tensionada).',
      'Confirmar que NO se repercuten honorarios de gestión inmobiliaria ni formalización al inquilino.',
      'Adjuntar Certificado de Eficiencia Energética e inventario detallado con fotos.',
      'Revisar si el inmueble está en zona de mercado residencial tensionado y si el propietario es gran tenedor.',
    ],
    warning:
      'En zonas tensionadas, omitir la renta del contrato anterior o el índice estatal de referencia puede invalidar el precio fijado e implicar sanciones.',
    relatedTemplateId: 'alquiler-vivienda-2026',
  },
  {
    id: 'contrato-alquiler-temporada',
    title: 'Contrato de arrendamiento de temporada',
    category: 'arrendamiento_llaves',
    requirement: 'obligatorio_ley',
    operations: ['alquiler_vivienda'],
    summary:
      'Arrendamiento de uso distinto al de vivienda habitual motivado exclusivamente por una causa temporal concreta y acreditable (curso universitario, desplazamiento laboral, reforma de vivienda propia, tratamiento médico). Fianza legal obligatoria de 2 mensualidades.',
    legalBasis: 'Art. 3.2 y Título III de la LAU (art. 36.1 fianza de 2 meses).',
    issuer: 'Partes / asesor jurídico.',
    whoProvides: 'Arrendador y arrendatario.',
    validity: 'Duración pactada estrictamente alineada con la causa temporal acreditada.',
    verifyChecklist: [
      'Acreditar documentalmente la causa de temporalidad (matrícula, carta de empresa, parte de obra) y adjuntarla como anexo.',
      'Consignar el domicilio habitual permanente del inquilino.',
    ],
    warning:
      'Utilizar un contrato de temporada para esquivar los 5/7 años de la LAU en un alquiler permanente constituye fraude de ley y puede ser recalificado judicialmente como vivienda habitual.',
  },
  {
    id: 'contrato-alquiler-habitacion',
    title: 'Contrato de alquiler de habitación',
    category: 'arrendamiento_llaves',
    requirement: 'obligatorio_practica',
    operations: ['alquiler_habitacion'],
    summary:
      'Contrato por el que se cede el uso exclusivo de un dormitorio concreto en una vivienda compartida más el uso compartido de zonas comunes (cocina, baños, salón). Se rige primordialmente por el Código Civil y lo libremente pactado por las partes.',
    legalBasis: 'Arts. 1542 y ss. del Código Civil (salvo normativa autonómica específica de alquiler parcial o coliving).',
    issuer: 'Propietario (o arrendatario con autorización escrita de subarriendo) e inquilino.',
    whoProvides: 'Ambas partes.',
    validity: 'Duración pactada libremente; no rigen automáticamente las prórrogas de 5/7 años de la LAU (salvo normativa autonómica sobre habitaciones).',
    verifyChecklist: [
      'Identificar la habitación concreta (plano/número) y el inventario de mobiliario privado.',
      'Detallar el criterio de reparto de luz, agua, gas e internet.',
      'Incluir normas de convivencia (limpieza, visitas, ruidos, mascotas, humo).',
    ],
    warning:
      'Si alquila un inquilino (subarriendo parcial), exige siempre autorización expresa por escrito del propietario (art. 8.2 LAU).',
  },
  {
    id: 'contrato-local-traspaso',
    title: 'Contrato de arrendamiento de local y traspaso de negocio',
    category: 'arrendamiento_llaves',
    requirement: 'obligatorio_ley',
    operations: ['otro' as ChecklistOperationId],
    summary:
      'Regula el alquiler de inmuebles destinados a actividad económica, comercial o profesional (uso distinto de vivienda). Permite la cesión o traspaso a un tercero (art. 32 LAU) con derecho del arrendador a elevar la renta un 10 % (cesión parcial) o 20 % (cesión total).',
    legalBasis: 'Arts. 3, 29 a 35 de la LAU y Código Civil.',
    issuer: 'Partes / abogado mercantil-inmobiliario.',
    whoProvides: 'Arrendador y arrendatario (con factura IVA 21 % y retención IRPF cuando proceda).',
    validity: 'Plazo libremente pactado; fianza obligatoria de 2 mensualidades.',
    verifyChecklist: [
      'Confirmar compatibilidad urbanística y licencia de apertura/actividad en el Ayuntamiento.',
      'Clarificar quién asume obras de adecuación, comunidad, IBI y cláusula de carencia.',
    ],
    warning:
      'La mayoría de arrendamientos de locales requieren emitir factura mensual con 21 % de IVA y practicar retención (19 %) en el Modelo 115.',
  },
  {
    id: 'anexo-inventario',
    title: 'Anexo de inventario y estado de conservación',
    category: 'arrendamiento_llaves',
    requirement: 'recomendado',
    operations: ['alquiler_vivienda', 'alquiler_habitacion'],
    summary:
      'Relación detallada y firmada de muebles, electrodomésticos, menaje, cortinas, iluminación y estado de paredes, suelos y sanitarios en el momento de la entrada, acompañada idealmente de reportaje fotográfico fechado.',
    legalBasis: 'Art. 1561 y 1562 del Código Civil (presunción de buen estado si no se hace constar lo contrario).',
    issuer: 'Arrendador y arrendatario.',
    whoProvides: 'Se firma junto al contrato de alquiler y se revisa al finalizar.',
    validity: 'Vigencia paralela al contrato de arrendamiento.',
    verifyChecklist: [
      'Anotar marca/modelo y estado (nuevo, bueno, desgaste leve) de electrodomésticos principales.',
      'Reflejar desperfectos preexistentes para evitar imputarlos al inquilino en la salida.',
    ],
    warning:
      'Sin inventario ni fotos fechadas al inicio, probar daños o ausencias al devolver la vivienda resulta extremadamente difícil.',
    relatedTemplateId: 'entrega-llaves',
  },
  {
    id: 'acta-llaves-liquidacion',
    title: 'Acta de entrega / devolución de llaves y liquidación de fianza',
    category: 'arrendamiento_llaves',
    requirement: 'obligatorio_practica',
    operations: ['alquiler_vivienda', 'alquiler_habitacion'],
    summary:
      'Documento bilateral que marca el inicio o la extinción efectiva de la posesión del inmueble. En la salida deja constancia de la entrega de llaves, lecturas de contadores, revisión del inmueble, importes retenidos (con factura/justificante) y saldo neto de fianza a devolver en un máximo de 30 días.',
    legalBasis: 'Art. 36.4 de la LAU (interés legal a partir del mes desde la entrega de llaves) y art. 1561 CC.',
    issuer: 'Propietario / agencia e inquilino.',
    whoProvides: 'Firmado por ambas partes por duplicado en el mismo acto de entrega o devolución.',
    validity: 'Documento definitivo de cierre posesorio y liquidación económica.',
    verifyChecklist: [
      'Contar exactamente cada llave entregada (portal, vivienda, buzón, garaje, trastero, mandos).',
      'Apuntar lecturas de luz, agua y gas y tomar foto de cada contador el día del acto.',
      'Marcar claramente si el fin de contrato es «conforme sin incidencias» o con reservas pendientes de presupuesto.',
    ],
    warning:
      'No devuelvas ni aceptes llaves sin firmar el acta: mientras no exista documento firmado de entrega de posesión, el contrato puede considerarse jurídicamente activo.',
    relatedTemplateId: 'devolucion-llaves',
  },
  {
    id: 'resguardo-deposito-fianza',
    title: 'Resguardo de depósito de fianza autonómica',
    category: 'arrendamiento_llaves',
    requirement: 'obligatorio_ley',
    operations: ['alquiler_vivienda', 'alquiler_habitacion'],
    summary:
      'Justificante oficial que acredita que el propietario ha ingresado la fianza legal obligatoria en el organismo competente de su comunidad autónoma (ej. IVIMA en Madrid, INCASÒL en Cataluña, AVRA en Andalucía, GVA/Vivienda en Comunitat Valenciana).',
    legalBasis: 'Disposición Adicional Tercera de la LAU y decretos autonómicos de fianzas de arrendamiento.',
    issuer: 'Organismo autonómico de vivienda.',
    whoProvides: 'Arrendador (debe entregar copia al inquilino cuando este lo requiera o para deducciones IRPF).',
    validity: 'Hasta la extinción del contrato y solicitud de devolución.',
    verifyChecklist: [
      'Conservar el justificante: en muchas CCAA es obligatorio para que el inquilino pueda aplicar deducciones autonómicas en la Renta.',
      'Ingresarlo en plazo (habitualmente 15–30 días hábiles desde la firma) para evitar recargos.',
    ],
    warning:
      'El impago o depósito tardío de la fianza conlleva recargos y sanciones económicas al arrendador.',
  },
  {
    id: 'comunicacion-desistimiento',
    title: 'Comunicación fehaciente de desistimiento / no renovación',
    category: 'arrendamiento_llaves',
    requirement: 'obligatorio_practica',
    operations: ['alquiler_vivienda'],
    summary:
      'Aviso escrito enviado con acuse de recibo y certificación de contenido (burofax o medio fehaciente pactado) para finalizar el alquiler tras el 6.º mes (30 días inquilino), impedir la prórroga legal (4 meses arrendador / 2 meses inquilino) o resolver por incumplimiento.',
    legalBasis: 'Arts. 10 y 11 de la LAU.',
    issuer: 'Parte que comunica la terminación.',
    whoProvides: 'Arrendatario o arrendador a la contraparte.',
    validity: 'Debe remitirse respetando escrupulosamente los días de antelación respecto al vencimiento.',
    verifyChecklist: [
      'Comprobar plazos exactos: 30 días (desistimiento tras mes 6), 2 meses (inquilino fin de periodo) o 4 meses (propietario fin de 5/7 años).',
      'Conservar resguardo de envío y certificación de entrega o intento de notificación.',
    ],
    warning:
      'Un simple WhatsApp sin respuesta puede resultar insuficiente si la otra parte niega haberlo recibido en plazo.',
  },

  // 6. Hipoteca y financiación
  {
    id: 'tasacion-eco',
    title: 'Tasación hipotecaria homologada (Orden ECO)',
    acronym: 'ECO 805/2003',
    category: 'hipoteca_banca',
    requirement: 'obligatorio_ley',
    operations: ['compra', 'hipoteca'],
    summary:
      'Valoración técnica independiente del inmueble emitida por una sociedad de tasación homologada por el Banco de España. Determina el valor sobre el que el banco calcula el porcentaje máximo de financiación (habitualmente 80 % del menor entre tasación y compra).',
    legalBasis: 'Orden ECO/805/2003 y Ley 5/2019 (LCCI).',
    issuer: 'Sociedad de tasación homologada por el Banco de España.',
    whoProvides: 'Pagada por el cliente (el cliente tiene derecho a elegir tasadora y aportar tasación válida a cualquier banco).',
    validity: '6 meses desde la fecha de emisión.',
    verifyChecklist: [
      'Revisar posibles condicionantes urbanísticos o superficies no incluidas en el cómputo de tasación.',
      'Comprobar que el valor de tasación permite alcanzar la financiación necesaria antes de que venza el plazo de arras.',
    ],
    warning:
      'Si la vivienda tiene ampliaciones ilegales o falta de licencia, la tasación las descontará o incluirá advertencias que frenen la hipoteca.',
  },
  {
    id: 'fein',
    title: 'Ficha Europea de Información Normalizada',
    acronym: 'FEIN',
    category: 'hipoteca_banca',
    requirement: 'obligatorio_ley',
    operations: ['compra', 'hipoteca'],
    summary:
      'Documento precontractual obligatorio y estandarizado que tiene carácter de oferta vinculante para el banco durante un plazo mínimo de 10–14 días naturales. Detalla TIN, TAE, cuotas, comisiones, bonificaciones, amortización anticipada y coste total del préstamo.',
    legalBasis: 'Art. 14 de la Ley 5/2019, de 15 de marzo, reguladora de los contratos de crédito inmobiliario (LCCI).',
    issuer: 'Entidad financiera prestamista.',
    whoProvides: 'Banco al prestatario (y al notario vía plataforma telemática).',
    validity: 'Mínimo legal 10 días naturales antes de la firma (14 días en Cataluña).',
    verifyChecklist: [
      'Comparar TAE, vinculaciones reales (seguros, nómina, alarmas) y comisiones por amortización o subrogación.',
      'Confirmar que la oferta coincide con la escritura final antes de firmar ante notario.',
    ],
    warning:
      'Nunca firmes sin haber recibido la FEIN con al menos 10 días de antelación para revisarla con calma junto a la FiAE.',
  },
  {
    id: 'fiae',
    title: 'Ficha de Advertencias Estandarizadas',
    acronym: 'FiAE',
    category: 'hipoteca_banca',
    requirement: 'obligatorio_ley',
    operations: ['hipoteca'],
    summary:
      'Documento complementario a la FEIN que alerta de manera sencilla sobre las cláusulas más sensibles del préstamo hipotecario: vencimiento anticipado, intereses de demora, tipo variable/Euríbor, divisas, gastos y consecuencias de impago.',
    legalBasis: 'Art. 14.1.b) de la Ley 5/2019 (LCCI).',
    issuer: 'Entidad financiera prestamista.',
    whoProvides: 'Banco al prestatario junto con la FEIN.',
    validity: 'Entregada al menos 10 días naturales antes de firmar (14 días en Cataluña).',
    verifyChecklist: [
      'Revisar el escenario de subida de tipos en hipotecas variables o mixtas.',
      'Verificar qué gastos paga el banco (gestoría, registro, tasación no, notaría del préstamo, AJD del préstamo) y cuáles el cliente.',
    ],
    warning:
      'Si existen discrepancias entre FiAE, FEIN y borrador de escritura, el notario suspenderá la firma.',
  },
  {
    id: 'acta-transparencia-notarial',
    title: 'Acta notarial previa de transparencia (LCCI)',
    category: 'hipoteca_banca',
    requirement: 'obligatorio_ley',
    operations: ['hipoteca'],
    summary:
      'Reunión gratuita y obligatoria con el notario elegido por el comprador, al menos un día antes de la firma de la hipoteca, donde el notario comprueba que el banco ha entregado toda la documentación y realiza un test de comprensión de las cláusulas.',
    legalBasis: 'Art. 15 de la Ley 5/2019 (LCCI).',
    issuer: 'Notario elegido por el prestatario.',
    whoProvides: 'Prestatario (y fiadores/hipotecantes no deudores) sin asistencia del banco.',
    validity: 'Imprescindible para poder autorizar la escritura de préstamo hipotecario.',
    verifyChecklist: [
      'Elegir libremente el notario: el banco no puede imponerte uno.',
      'Llevar todas tus dudas anotadas sobre comisiones, productos bonificados y tipos.',
    ],
    warning:
      'Sin acta previa positiva no se puede firmar la hipoteca; calcula siempre este trámite dentro de los plazos de tus arras.',
  },
  {
    id: 'cirbe',
    title: 'Informe CIRBE (Riesgos del Banco de España)',
    acronym: 'CIRBE',
    category: 'hipoteca_banca',
    requirement: 'obligatorio_practica',
    operations: ['hipoteca'],
    summary:
      'Informe confidencial del Banco de España que recoge los préstamos, créditos, avales y riesgos bancarios activos que superan los 1.000 € acumulados por entidad.',
    legalBasis: 'Ley 44/2002 de Medidas de Reforma del Sistema Financiero.',
    issuer: 'Central de Información de Riesgos del Banco de España (bde.es).',
    whoProvides: 'El banco lo consulta con autorización firmada; el interesado puede descargarlo gratis para auditar su perfil.',
    validity: 'Actualización mensual con un desfase habitual de ~1 mes.',
    verifyChecklist: [
      'Revisar avales familiares, tarjetas con saldo aplazado y préstamos de coche o reformas.',
      'Si acabas de cancelar una deuda, guardar el certificado de deuda cero del banco porque la CIRBE tarda semanas en reflejarlo.',
    ],
    warning:
      'Omitir un préstamo en la solicitud hipotecaria alarga o tumba la operación en cuanto el departamento de riesgos consulta la CIRBE.',
  },

  // 7. Identidad y solvencia
  {
    id: 'dni-nie',
    title: 'DNI, NIE / TIE o Pasaporte en vigor',
    acronym: 'DNI / NIE',
    category: 'identidad_solvencia',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'alquiler_habitacion', 'hipoteca'],
    summary:
      'Documento oficial de identificación fiscal y personal de todos los titulares, compradores, vendedores, arrendadores, arrendatarios y fiadores. Los extranjeros no residentes necesitan NIE para comprar o vender en España.',
    legalBasis: 'Ley 10/2010 de prevención de blanqueo de capitales y legislación notarial/registral.',
    issuer: 'Policía Nacional / Oficina de Extranjería / autoridad consular.',
    whoProvides: 'Cada interviniente.',
    validity: 'Debe estar estrictamente en vigor en la fecha de firma (en notaría no se admiten documentos caducados).',
    verifyChecklist: [
      'Comprobar fecha de caducidad de todos los firmantes.',
      'Verificar que el NIE aparece tanto en los contratos privados como en la escritura pública.',
    ],
    warning:
      'Si un documento caduca días antes de la escritura, la firma ante notario puede quedar paralizada.',
  },
  {
    id: 'vida-laboral',
    title: 'Informe de vida laboral actualizado',
    category: 'identidad_solvencia',
    requirement: 'obligatorio_practica',
    operations: ['alquiler_vivienda', 'hipoteca'],
    summary:
      'Certificado oficial de la Tesorería General de la Seguridad Social que resume el historial completo de altas y bajas laborales, tipo de contrato (indefinido/temporal), jornada y antigüedad acumulada.',
    legalBasis: 'Análisis de riesgo y estabilidad de ingresos (seguros de impago y entidades financieras).',
    issuer: 'Seguridad Social (portal Importass / Sede Electrónica).',
    whoProvides: 'Inquilino o solicitante de hipoteca.',
    validity: 'Reciente (últimos 30–60 días).',
    verifyChecklist: [
      'Comprobar la antigüedad en la empresa actual y si ya se ha superado el periodo de prueba.',
      'En seguros de impago se suele exigir continuidad laboral de al menos 6–12 meses.',
    ],
    warning:
      'Comparte solo el documento con propietarios o agencias verificadas (añade marca de agua «Solo para estudio de alquiler/hipoteca»).',
  },
  {
    id: 'nominas-contrato',
    title: 'Últimas nóminas y contrato de trabajo',
    category: 'identidad_solvencia',
    requirement: 'obligatorio_practica',
    operations: ['alquiler_vivienda', 'alquiler_habitacion', 'hipoteca'],
    summary:
      'Acreditación de ingresos periódicos y netos de trabajadores por cuenta ajena. Suele exigirse aportar las 3 últimas nóminas junto con el contrato indefinido o temporal en vigor (y certificado de antigüedad en funcionarios).',
    legalBasis: 'Criterio de solvencia estándar (ratio de esfuerzo ≤ 30–35 % para alquiler e hipoteca).',
    issuer: 'Empresa empleadora.',
    whoProvides: 'Trabajador / inquilino / solicitante.',
    validity: 'Últimos 3 meses.',
    verifyChecklist: [
      'Verificar que el salario neto es estable y no depende únicamente de bonus extraordinarios o dietas puntuales.',
      'Contrastar con las transferencias recibidas en el extracto bancario.',
    ],
    warning:
      'En alquileres, la alteración o falsificación de nóminas constituye delito de falsedad documental con graves consecuencias penales.',
  },
  {
    id: 'irpf-autonomos',
    title: 'Declaración de la Renta (IRPF) y modelos de autónomos',
    acronym: 'IRPF / 130 / 303',
    category: 'identidad_solvencia',
    requirement: 'obligatorio_practica',
    operations: ['alquiler_vivienda', 'hipoteca'],
    summary:
      'Respaldo fiscal obligatorio para autónomos y habitual en hipotecas para asalariados. Incluye la última (o dos últimas) declaraciones del IRPF (Modelo 100), pagos fraccionados trimestrales (Mod. 130/131), liquidaciones de IVA (Mod. 303) y resumen anual (Mod. 390).',
    legalBasis: 'Normativa fiscal AEAT y evaluación de solvencia LCCI.',
    issuer: 'Agencia Estatal de Administración Tributaria (AEAT).',
    whoProvides: 'Solicitante de hipoteca o inquilino autónomo.',
    validity: 'Últimos 1–2 ejercicios cerrados + trimestres del año en curso.',
    verifyChecklist: [
      'Descargar siempre el PDF oficial con CSV de verificación de la AEAT.',
      'En autónomos, comprobar el rendimiento neto real y no la facturación bruta.',
    ],
    warning:
      'Los bancos suelen exigir también certificados actualizados de estar al corriente con AEAT y Seguridad Social.',
  },
  {
    id: 'origen-fondos-pbc',
    title: 'Justificante de medios de pago y origen de fondos (PBC)',
    acronym: 'PBC / FT',
    category: 'identidad_solvencia',
    requirement: 'obligatorio_ley',
    operations: ['compra', 'venta', 'hipoteca'],
    summary:
      'Acreditación obligatoria del origen lícito y trazabilidad del dinero utilizado en reservas, arras y escritura de compraventa (extractos bancarios, justificante de transferencia, copia de cheque bancario conformado con número de cuenta emisora y receptora).',
    legalBasis: 'Ley 10/2010 de prevención del blanqueo de capitales y financiación del terrorismo.',
    issuer: 'Entidad bancaria del comprador (y revisión obligatoria del notario).',
    whoProvides: 'Comprador (el notario incorpora el medio de pago a la escritura).',
    validity: 'Vigencia inmediata respecto a cada pago realizado.',
    verifyChecklist: [
      'No realizar pagos en efectivo por encima del límite legal (1.000 € si interviene empresario/profesional).',
      'Guardar siempre copia exacta del cheque bancario o justificante de transferencia OMF antes de entregarlo.',
    ],
    warning:
      'Las entradas de dinero procedentes de cuentas extranjeras o donaciones familiares requieren justificación documental adicional previa a la cita notarial.',
  },
  {
    id: 'poder-notarial',
    title: 'Poder notarial de representación',
    category: 'identidad_solvencia',
    requirement: 'obligatorio_ley',
    operations: ['venta', 'compra', 'alquiler_vivienda', 'hipoteca'],
    summary:
      'Escritura pública que autoriza a un tercero (apoderado) a firmar contratos, reservas o escrituras en nombre y representación del titular. Si se otorga en el extranjero requiere Apostilla de La Haya y traducción jurada.',
    legalBasis: 'Arts. 1709 y ss. del Código Civil y legislación notarial.',
    issuer: 'Notario español o notario/consulado extranjero con apostilla.',
    whoProvides: 'Apoderado en el acto de firma (copia autorizada original, no fotocopia).',
    validity: 'Hasta su revocación formal o el plazo señalado en el poder.',
    verifyChecklist: [
      'Confirmar que las facultades cubren explícitamente vender/comprar/hipotecar y percibir o entregar el precio.',
      'Si el poder es de fuera de España, comprobar la Apostilla de La Haya y traducción oficial.',
    ],
    warning:
      'Una fotocopia o PDF sin firma digital válida notarial no permite firmar ante notario.',
  },
  {
    id: 'certificado-solvencia-rp',
    title: 'Certificado de solvencia / seguro de impago de alquiler',
    category: 'identidad_solvencia',
    requirement: 'recomendado',
    operations: ['alquiler_vivienda', 'alquiler_habitacion'],
    summary:
      'Evaluación preventiva de la capacidad de pago del futuro inquilino (ratio renta/ingresos, estabilidad laboral, ausencia de ficheros de morosidad ASNEF/BADEXCUG) o póliza de seguro de impago que cubre rentas impagadas, desahucio y vandalismo.',
    legalBasis: 'Pólizas de seguro reguladas por la Ley 50/1980 de Contrato de Seguro y art. 36 LAU.',
    issuer: 'Aseguradora especializada / servicio de scoring / plataforma RastreaPisos.',
    whoProvides: 'Inquilino (scoring/declaración) o propietario (póliza).',
    validity: 'Estudio puntual antes de firmar; póliza anual renovable.',
    verifyChecklist: [
      'Confirmar que el importe total de la renta no supera el 35–40 % de los ingresos netos mensuales de la unidad.',
      'En seguros de impago, el contrato suele incluir franquicia de 1 mes y límite de 6–18 meses.',
    ],
    warning:
      'No confundir una declaración jurada de solvencia con un aval bancario o seguro contratado.',
  },
];

export function searchGlossary(
  query: string,
  options?: {
    category?: GlossaryCategoryId | 'all';
    operation?: ChecklistOperationId | 'all';
    requirement?: LegalRequirementLevel | 'all';
  }
): GlossaryEntry[] {
  const normalized = query.trim().toLowerCase();
  const category = options?.category ?? 'all';
  const operation = options?.operation ?? 'all';
  const requirement = options?.requirement ?? 'all';

  return GLOSSARY_ENTRIES.filter((entry) => {
    if (category !== 'all' && entry.category !== category) return false;
    if (requirement !== 'all' && entry.requirement !== requirement) return false;
    if (operation !== 'all' && !entry.operations.includes(operation)) return false;
    if (!normalized) return true;
    const haystack = [
      entry.title,
      entry.acronym ?? '',
      entry.summary,
      entry.legalBasis,
      entry.issuer,
      entry.whoProvides,
      entry.warning,
      ...entry.verifyChecklist,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}
