import type {
  ContractTemplateId,
  ContractTemplateMeta,
  GeneratedDocument,
} from './contractsTypes';
import { CHECKLIST_GROUPS } from './contractsChecklists';

function val(values: Record<string, string>, key: string, fallback = '____________________'): string {
  const v = (values[key] ?? '').trim();
  return v.length > 0 ? v : fallback;
}

function numVal(values: Record<string, string>, key: string): number {
  const raw = (values[key] ?? '').replace(/[^\d.,-]/g, '').replace(',', '.');
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function euro(n: number): string {
  return `${n.toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;
}

function formatDateEs(raw?: string): string {
  if (!raw) return '____/____/202__';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-');
    const months = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
    ];
    const mi = Math.max(0, Math.min(11, Number(m) - 1));
    return `${Number(d)} de ${months[mi]} de ${y}`;
  }
  return raw;
}

function makeRef(prefix: string, rawDate?: string): string {
  const year = rawDate && /^\d{4}/.test(rawDate) ? rawDate.slice(0, 4) : '2026';
  return `RP-${prefix}-${year}`;
}

export const CONTRACT_TEMPLATES: ContractTemplateMeta[] = [
  {
    id: 'alquiler-vivienda-2026',
    title: 'Contrato de alquiler de vivienda habitual (LAU 2026/2027)',
    shortTitle: 'Alquiler vivienda 2026/27',
    group: 'arrendamiento',
    groupLabel: 'Contratos de alquiler',
    badge: 'LAU + IRAV',
    legalBasis: 'Ley 29/1994 (LAU), Ley 12/2023 y límite IRAV INE / 2 % 2026-2027',
    description:
      'Contrato actualizado de vivienda habitual con duración mínima 5/7 años, prórroga tácita de 3 años, actualización por IRAV/tope 2 %, zona tensionada, fianza, garantías (máx. 2 meses), gastos art. 20 LAU y anexo de inventario.',
    suggestedCategory: 'contratos_arras',
    suggestedOperation: 'alquiler_vivienda',
    fields: [
      { key: 'ciudadFirma', label: 'Ciudad de firma', section: 'Encabezado', type: 'text', placeholder: 'Valencia', half: true },
      { key: 'fechaFirma', label: 'Fecha de firma', section: 'Encabezado', type: 'date', half: true },
      { key: 'arrendadorTipo', label: 'Tipo de arrendador', section: 'Arrendador (propietario)', type: 'select', half: true, options: [
        { value: 'fisica', label: 'Persona física (mín. 5 años)' },
        { value: 'juridica', label: 'Persona jurídica / empresa (mín. 7 años)' },
      ] },
      { key: 'granTenedor', label: '¿Gran tenedor?', section: 'Arrendador (propietario)', type: 'select', half: true, options: [
        { value: 'no', label: 'No (pequeño tenedor)' },
        { value: 'si', label: 'Sí (según Ley 12/2023 / zona tensionada)' },
      ] },
      { key: 'arrendadorNombre', label: 'Nombre / Razón social', section: 'Arrendador (propietario)', type: 'text', placeholder: 'María López Serrano', half: true },
      { key: 'arrendadorDni', label: 'DNI / NIE / CIF', section: 'Arrendador (propietario)', type: 'text', placeholder: '12345678A', half: true },
      { key: 'arrendadorDomicilio', label: 'Domicilio a efectos de notificaciones', section: 'Arrendador (propietario)', type: 'text', placeholder: 'C/ Colón 12, 46004 Valencia' },
      { key: 'arrendadorEmail', label: 'Correo electrónico / Teléfono', section: 'Arrendador (propietario)', type: 'text', placeholder: 'maria@ejemplo.es · 600 123 456' },
      { key: 'arrendatarioNombre', label: 'Nombre y apellidos (inquilino/s)', section: 'Arrendatario (inquilino)', type: 'text', placeholder: 'Carlos Martín Pérez', half: true },
      { key: 'arrendatarioDni', label: 'DNI / NIE / Pasaporte', section: 'Arrendatario (inquilino)', type: 'text', placeholder: '87654321B', half: true },
      { key: 'arrendatarioDomicilio', label: 'Domicilio previo / notificaciones', section: 'Arrendatario (inquilino)', type: 'text', placeholder: 'Av. del Reino 45, Valencia' },
      { key: 'arrendatarioEmail', label: 'Correo electrónico / Teléfono', section: 'Arrendatario (inquilino)', type: 'text', placeholder: 'carlos@ejemplo.es · 611 987 654' },
      { key: 'inmuebleDireccion', label: 'Dirección completa de la vivienda', section: 'Inmueble arrendado', type: 'text', placeholder: 'C/ Sueca 38, planta 3ª, puerta 6, 46006 Valencia' },
      { key: 'refCatastral', label: 'Referencia catastral (20 caracteres)', section: 'Inmueble arrendado', type: 'text', placeholder: '1234567YJ2713S0006AB', half: true },
      { key: 'superficie', label: 'Superficie útil / construida (m²)', section: 'Inmueble arrendado', type: 'text', placeholder: '82 m² útiles', half: true },
      { key: 'ceeLetra', label: 'Calificación CEE y n.º registro', section: 'Inmueble arrendado', type: 'text', placeholder: 'Letra C · Reg. CV-2026-00412', half: true },
      { key: 'anexos', label: 'Garaje, trastero u otros anexos', section: 'Inmueble arrendado', type: 'text', placeholder: 'Plaza de garaje n.º 14 y trastero T-6', half: true },
      { key: 'fechaInicio', label: 'Fecha de entrada / inicio vigencia', section: 'Duración y renta 2026/2027', type: 'date', half: true },
      { key: 'duracionPactada', label: 'Plazo inicial pactado', section: 'Duración y renta 2026/2027', type: 'select', half: true, options: [
        { value: '1 año', label: '1 año (prorrogable hasta mínimo legal)' },
        { value: '3 años', label: '3 años (prorrogable hasta mínimo legal)' },
        { value: '5 años', label: '5 años (persona física)' },
        { value: '7 años', label: '7 años (persona jurídica)' },
      ] },
      { key: 'rentaMensual', label: 'Renta mensual (€)', section: 'Duración y renta 2026/2027', type: 'number', placeholder: '1050', half: true },
      { key: 'diaPago', label: 'Día límite mensual de pago', section: 'Duración y renta 2026/2027', type: 'text', placeholder: 'Del 1 al 5 de cada mes', half: true },
      { key: 'ibanPago', label: 'IBAN de pago', section: 'Duración y renta 2026/2027', type: 'text', placeholder: 'ES12 2100 0418 4502 0005 1332' },
      { key: 'regimenActualizacion', label: 'Regla de actualización anual (2026/2027)', section: 'Duración y renta 2026/2027', type: 'select', options: [
        { value: 'irav_tope2', label: 'IRAV (INE) sujeto al límite legal vigente del 2 % hasta 31/12/2027' },
        { value: 'irav_pacto', label: 'IRAV mensual publicado por el INE (ref. nov 2026: 2,32 %)' },
        { value: 'tensionada_0', label: 'Zona tensionada con tope estatal superado (congelación 0 %)' },
      ] },
      { key: 'zonaTensionada', label: '¿Vivienda en zona de mercado tensionado?', section: 'Zona tensionada y fianza', type: 'select', half: true, options: [
        { value: 'no', label: 'No declarada tensionada' },
        { value: 'si', label: 'Sí, declarada zona tensionada' },
      ] },
      { key: 'rentaAnterior', label: 'Renta último contrato (si tensionada)', section: 'Zona tensionada y fianza', type: 'text', placeholder: '980 €/mes (o N/A)', half: true },
      { key: 'organismoFianza', label: 'Organismo autonómico de depósito de fianza', section: 'Zona tensionada y fianza', type: 'text', placeholder: 'Generalitat Valenciana / IVIMA / INCASÒL / AVRA', half: true },
      { key: 'garantiaAdicionalMeses', label: 'Garantía adicional (máx. 2 meses art. 36.5)', section: 'Zona tensionada y fianza', type: 'select', half: true, options: [
        { value: '0', label: 'Sin garantía adicional (solo 1 mes fianza)' },
        { value: '1', label: '1 mensualidad adicional' },
        { value: '2', label: '2 mensualidades adicionales (máximo legal)' },
      ] },
      { key: 'gastosComunidad', label: 'Gastos de comunidad / IBI / basuras', section: 'Gastos, normas e inventario', type: 'text', placeholder: 'Comunidad (65 €/mes) e IBI (410 €/año) a cargo del arrendador' },
      { key: 'mascotas', label: 'Régimen de mascotas', section: 'Gastos, normas e inventario', type: 'select', half: true, options: [
        { value: 'permitidas', label: 'Se permiten mascotas responsables' },
        { value: 'previa_autorizacion', label: 'Solo con autorización escrita' },
        { value: 'no_permitidas', label: 'No permitidas' },
      ] },
      { key: 'numeroLlaves', label: 'Juegos de llaves entregados', section: 'Gastos, normas e inventario', type: 'text', placeholder: '2 juegos completos (portal, puerta, buzón)', half: true },
      { key: 'inventario', label: 'Anexo de inventario (una línea por estancia/elemento)', section: 'Gastos, normas e inventario', type: 'textarea', rows: 4, placeholder: 'Salón: sofá 3 plazas, mesa comedor y 4 sillas\nCocina: frigorífico Bosch, lavadora LG, horno y vitrocerámica' },
    ],
  },
  {
    id: 'encargo-alquiler',
    title: 'Nota de encargo de gestión de servicios de alquiler',
    shortTitle: 'Encargo de alquiler',
    group: 'agencia',
    groupLabel: 'Documentos de inmobiliaria',
    badge: 'Agencia',
    legalBasis: 'Código Civil, art. 20.1 LAU (Ley 12/2023), TRLGDCU y registro AICAT/RAICV',
    description:
      'Autorización formal del propietario a la inmobiliaria para comercializar, filtrar candidatos, gestionar visitas y redactar el alquiler.',
    suggestedCategory: 'contratos_arras',
    suggestedOperation: 'gestion_agencia',
    fields: [
      { key: 'ciudadFirma', label: 'Ciudad de firma', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'fechaFirma', label: 'Fecha de firma', section: 'Agencia y cabecera', type: 'date', half: true },
      { key: 'agenciaNombre', label: 'Nombre / Razón social agencia', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'agenciaCif', label: 'CIF / NIF agencia', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'agenciaRegistro', label: 'N.º Registro profesional (RAICV / AICAT / API)', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'agenciaDireccion', label: 'Domicilio profesional', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'propietarioNombre', label: 'Nombre propietario / representante', section: 'Propietario e inmueble', type: 'text', half: true },
      { key: 'propietarioDni', label: 'DNI / NIE / CIF', section: 'Propietario e inmueble', type: 'text', half: true },
      { key: 'propietarioContacto', label: 'Teléfono y correo', section: 'Propietario e inmueble', type: 'text' },
      { key: 'inmuebleDireccion', label: 'Dirección del inmueble', section: 'Propietario e inmueble', type: 'text' },
      { key: 'refCatastral', label: 'Referencia catastral', section: 'Propietario e inmueble', type: 'text', half: true },
      { key: 'tipoUso', label: 'Modalidad de alquiler', section: 'Propietario e inmueble', type: 'select', half: true, options: [
        { value: 'Vivienda habitual (LAU)', label: 'Vivienda habitual (LAU)' },
        { value: 'Temporada justificada', label: 'Temporada justificada' },
        { value: 'Habitación (CC)', label: 'Habitación (Código Civil)' },
        { value: 'Local / oficina (uso distinto)', label: 'Local / oficina (uso distinto)' },
      ] },
      { key: 'rentaObjetivo', label: 'Renta mensual pretendida (€)', section: 'Condiciones del encargo', type: 'number', half: true },
      { key: 'modalidadEncargo', label: 'Tipo de encargo', section: 'Condiciones del encargo', type: 'select', half: true, options: [
        { value: 'exclusiva', label: 'En exclusiva' },
        { value: 'agente_unico', label: 'Agente único (compartida)' },
        { value: 'sin_exclusiva', label: 'Sin exclusiva' },
      ] },
      { key: 'duracionDias', label: 'Vigencia del encargo (días)', section: 'Condiciones del encargo', type: 'number', half: true },
      { key: 'honorariosTexto', label: 'Honorarios (sin IVA)', section: 'Condiciones del encargo', type: 'text', placeholder: '1 mensualidad de renta + 21 % IVA', half: true },
      { key: 'serviciosIncluidos', label: 'Servicios comprometidos por la agencia', section: 'Condiciones del encargo', type: 'textarea', rows: 3, placeholder: 'Reportaje fotográfico, publicación en portales, filtrado de solvencia, acompañamiento en visitas y redacción de contrato LAU.' },
    ],
  },
  {
    id: 'encargo-venta',
    title: 'Nota de encargo de gestión de servicios de venta',
    shortTitle: 'Encargo de venta',
    group: 'agencia',
    groupLabel: 'Documentos de inmobiliaria',
    badge: 'Agencia',
    legalBasis: 'Código Civil (mediación/corretaje), TRLGDCU y normativa autonómica (AICAT/RAICV)',
    description:
      'Contrato completo de mediación inmobiliaria para venta con exclusiva/sin exclusiva, precio mínimo, comisión + IVA, vigencia, marketing y RGPD.',
    suggestedCategory: 'contratos_arras',
    suggestedOperation: 'venta',
    fields: [
      { key: 'ciudadFirma', label: 'Ciudad de firma', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'fechaFirma', label: 'Fecha de firma', section: 'Agencia y cabecera', type: 'date', half: true },
      { key: 'agenciaNombre', label: 'Nombre / Razón social agencia', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'agenciaCif', label: 'CIF / NIF agencia', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'agenciaRegistro', label: 'N.º Registro (RAICV / AICAT / API)', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'agenciaDireccion', label: 'Domicilio profesional', section: 'Agencia y cabecera', type: 'text', half: true },
      { key: 'propietarioNombre', label: 'Propietario / vendedor', section: 'Vendedor e inmueble', type: 'text', half: true },
      { key: 'propietarioDni', label: 'DNI / NIE / CIF', section: 'Vendedor e inmueble', type: 'text', half: true },
      { key: 'propietarioContacto', label: 'Teléfono y correo', section: 'Vendedor e inmueble', type: 'text' },
      { key: 'inmuebleDireccion', label: 'Dirección completa del inmueble', section: 'Vendedor e inmueble', type: 'text' },
      { key: 'refCatastral', label: 'Referencia catastral / finca registral', section: 'Vendedor e inmueble', type: 'text', half: true },
      { key: 'cargasActuales', label: 'Cargas o hipoteca viva', section: 'Vendedor e inmueble', type: 'text', placeholder: 'Libre de cargas / Hipoteca Caixabank 82.000 €', half: true },
      { key: 'precioVenta', label: 'Precio de salida de venta (€)', section: 'Precio y honorarios', type: 'number', half: true },
      { key: 'precioMinimo', label: 'Precio mínimo autorizado (€)', section: 'Precio y honorarios', type: 'number', half: true },
      { key: 'modalidadEncargo', label: 'Modalidad de encargo', section: 'Precio y honorarios', type: 'select', half: true, options: [
        { value: 'exclusiva', label: 'En exclusiva (con colaboración MLS opcional)' },
        { value: 'sin_exclusiva', label: 'Sin exclusiva' },
      ] },
      { key: 'duracionMeses', label: 'Duración (meses)', section: 'Precio y honorarios', type: 'number', half: true },
      { key: 'comisionPorcentaje', label: 'Honorarios de agencia (% o fijo + IVA)', section: 'Precio y honorarios', type: 'text', placeholder: '3 % del precio final + 21 % IVA (mín. 3.000 € + IVA)' },
      { key: 'serviciosIncluidos', label: 'Plan de comercialización y servicios', section: 'Precio y honorarios', type: 'textarea', rows: 3, placeholder: 'Valoración comparativa, fotografía profesional, plano acotado, publicación en portales, cualificación de compradores, arras y acompañamiento hasta notaría.' },
    ],
  },
  {
    id: 'hoja-visita',
    title: 'Hoja de visita inmobiliaria',
    shortTitle: 'Hoja de visita',
    group: 'agencia',
    groupLabel: 'Documentos de inmobiliaria',
    badge: 'Probatorio',
    legalBasis: 'Valor probatorio de mediación (art. 326 LEC) y transparencia TRLGDCU',
    description:
      'Acredita fecha, hora, inmueble visitado y cliente presentado por la agencia, con aviso transparente de causalidad y confidencialidad conforme a jurisprudencia.',
    suggestedCategory: 'contratos_arras',
    suggestedOperation: 'gestion_agencia',
    fields: [
      { key: 'ciudadFirma', label: 'Ciudad', section: 'Datos de la visita', type: 'text', half: true },
      { key: 'fechaVisita', label: 'Fecha de visita', section: 'Datos de la visita', type: 'date', half: true },
      { key: 'horaVisita', label: 'Hora', section: 'Datos de la visita', type: 'text', placeholder: '18:30', half: true },
      { key: 'agenteNombre', label: 'Asesor / agente presente', section: 'Datos de la visita', type: 'text', half: true },
      { key: 'agenciaNombre', label: 'Agencia inmobiliaria', section: 'Datos de la visita', type: 'text', half: true },
      { key: 'refInmueble', label: 'Referencia del inmueble', section: 'Datos de la visita', type: 'text', half: true },
      { key: 'inmuebleDireccion', label: 'Dirección del inmueble visitado', section: 'Datos de la visita', type: 'text' },
      { key: 'operacion', label: 'Tipo de operación', section: 'Datos de la visita', type: 'select', half: true, options: [
        { value: 'Compra / Venta', label: 'Compra / Venta' },
        { value: 'Alquiler vivienda', label: 'Alquiler vivienda' },
        { value: 'Alquiler habitación', label: 'Alquiler habitación' },
        { value: 'Local / inversión', label: 'Local / inversión' },
      ] },
      { key: 'precioPublicado', label: 'Precio ofertado (€)', section: 'Datos de la visita', type: 'text', placeholder: '265.000 €', half: true },
      { key: 'visitanteNombre', label: 'Nombre completo del visitante', section: 'Visitante', type: 'text', half: true },
      { key: 'visitanteDni', label: 'DNI / NIE / Pasaporte', section: 'Visitante', type: 'text', half: true },
      { key: 'visitanteTelefono', label: 'Teléfono y correo', section: 'Visitante', type: 'text', half: true },
      { key: 'acompanante', label: 'Acompañante (si procede)', section: 'Visitante', type: 'text', half: true },
      { key: 'observaciones', label: 'Impresiones, dudas u oferta preliminar', section: 'Observaciones', type: 'textarea', rows: 3, placeholder: 'Cliente interesado en segunda visita con arquitecto; le encaja luz y terraza.' },
    ],
  },
  {
    id: 'reconocimiento-honorarios',
    title: 'Hoja de reconocimiento de honorarios',
    shortTitle: 'Reconocimiento honorarios',
    group: 'agencia',
    groupLabel: 'Documentos de inmobiliaria',
    badge: 'Honorarios',
    legalBasis: 'Arts. 60 y 80 TRLGDCU, arts. 1254-1255 CC y aviso art. 20.1 LAU',
    description:
      'Documento independiente y transparente donde se fija el importe exacto + 21 % IVA de los honorarios, devengo y forma de pago, evitando cláusulas oscuras.',
    suggestedCategory: 'contratos_arras',
    suggestedOperation: 'gestion_agencia',
    fields: [
      { key: 'ciudadFirma', label: 'Ciudad de firma', section: 'Agencia', type: 'text', half: true },
      { key: 'fechaFirma', label: 'Fecha de firma', section: 'Agencia', type: 'date', half: true },
      { key: 'agenciaNombre', label: 'Agencia / Intermediario', section: 'Agencia', type: 'text', half: true },
      { key: 'agenciaCif', label: 'CIF / NIF', section: 'Agencia', type: 'text', half: true },
      { key: 'agenciaRegistro', label: 'N.º Registro profesional', section: 'Agencia', type: 'text', half: true },
      { key: 'refEncargo', label: 'Fecha / ref. nota de encargo vinculada', section: 'Agencia', type: 'text', half: true },
      { key: 'clienteNombre', label: 'Cliente obligado al pago', section: 'Cliente y operación', type: 'text', half: true },
      { key: 'clienteDni', label: 'DNI / NIE / CIF', section: 'Cliente y operación', type: 'text', half: true },
      { key: 'clienteRol', label: 'Calidad del cliente', section: 'Cliente y operación', type: 'select', half: true, options: [
        { value: 'Vendedor / propietario', label: 'Vendedor / propietario' },
        { value: 'Comprador (con encargo de búsqueda)', label: 'Comprador (con encargo de búsqueda)' },
        { value: 'Arrendador (propietario)', label: 'Arrendador (propietario)' },
        { value: 'Arrendatario de uso distinto (local/oficina)', label: 'Arrendatario de uso distinto (local/oficina)' },
      ] },
      { key: 'operacion', label: 'Operación', section: 'Cliente y operación', type: 'text', placeholder: 'Compraventa de vivienda / Alquiler', half: true },
      { key: 'inmuebleDireccion', label: 'Inmueble objeto de intermediación', section: 'Cliente y operación', type: 'text' },
      { key: 'baseHonorarios', label: 'Base imponible de honorarios (€)', section: 'Importe y devengo', type: 'number', placeholder: '4500', half: true },
      { key: 'tipoIva', label: 'Tipo de IVA (%)', section: 'Importe y devengo', type: 'number', placeholder: '21', half: true },
      { key: 'momentoDevengo', label: 'Momento de devengo y exigibilidad', section: 'Importe y devengo', type: 'select', options: [
        { value: 'A la firma del contrato de arras o privado de compraventa', label: 'A la firma del contrato de arras / privado' },
        { value: '50 % en arras y 50 % en escritura pública ante notario', label: '50 % en arras y 50 % en escritura pública' },
        { value: 'A la firma de la escritura pública ante notario', label: 'A la firma de la escritura pública' },
        { value: 'A la firma del contrato de arrendamiento y entrega de llaves', label: 'A la firma del contrato de alquiler' },
      ] },
      { key: 'formaPago', label: 'Forma de pago / IBAN', section: 'Importe y devengo', type: 'text', placeholder: 'Transferencia bancaria a ES12 2100 ... contra factura' },
    ],
  },
  {
    id: 'entrega-llaves',
    title: 'Hoja de entrega de llaves (Inicio de contrato / Posesión)',
    shortTitle: 'Entrega de llaves',
    group: 'llaves',
    groupLabel: 'Entrega y devolución de llaves',
    badge: 'Inicio',
    legalBasis: 'Arts. 1462, 1554 y 1561 del Código Civil',
    description:
      'Acta bilateral para la entrega inicial de llaves al inquilino o comprador con inventario de copias, mandos, lecturas de contadores y estado inicial.',
    suggestedCategory: 'fianza_pagos',
    suggestedOperation: 'alquiler_vivienda',
    fields: [
      { key: 'ciudadFirma', label: 'Ciudad', section: 'Datos del acto', type: 'text', half: true },
      { key: 'fechaActo', label: 'Fecha de entrega', section: 'Datos del acto', type: 'date', half: true },
      { key: 'inmuebleDireccion', label: 'Dirección del inmueble', section: 'Datos del acto', type: 'text' },
      { key: 'fechaContrato', label: 'Fecha del contrato asociado', section: 'Datos del acto', type: 'date', half: true },
      { key: 'motivo', label: 'Motivo de la entrega', section: 'Datos del acto', type: 'select', half: true, options: [
        { value: 'Inicio de contrato de alquiler de vivienda', label: 'Inicio de alquiler de vivienda' },
        { value: 'Inicio de alquiler de habitación', label: 'Inicio de alquiler de habitación' },
        { value: 'Entrega de posesión tras compraventa', label: 'Entrega tras compraventa' },
        { value: 'Entrega temporal para obras / visita técnica', label: 'Entrega temporal para obras' },
      ] },
      { key: 'entregaNombre', label: 'Quien entrega (propietario / agencia)', section: 'Partes intervinientes', type: 'text', half: true },
      { key: 'entregaDni', label: 'DNI / NIE / CIF', section: 'Partes intervinientes', type: 'text', half: true },
      { key: 'recibeNombre', label: 'Quien recibe (inquilino / comprador)', section: 'Partes intervinientes', type: 'text', half: true },
      { key: 'recibeDni', label: 'DNI / NIE / Pasaporte', section: 'Partes intervinientes', type: 'text', half: true },
      { key: 'llavesDetalle', label: 'Detalle exacto de llaves y mandos', section: 'Llaves y contadores', type: 'textarea', rows: 3, placeholder: '2 llaves de portal\n2 llaves acorazadas vivienda\n1 llave de buzón\n1 mando de garaje' },
      { key: 'lecturaLuz', label: 'Lectura luz (kWh) + CUPS', section: 'Llaves y contadores', type: 'text', half: true },
      { key: 'lecturaAgua', label: 'Lectura agua (m³)', section: 'Llaves y contadores', type: 'text', half: true },
      { key: 'lecturaGas', label: 'Lectura gas (m³)', section: 'Llaves y contadores', type: 'text', half: true },
      { key: 'estadoGeneral', label: 'Estado general del inmueble', section: 'Llaves y contadores', type: 'text', placeholder: 'Pintado reciente, limpio y electrodomésticos operativos', half: true },
      { key: 'observaciones', label: 'Observaciones / desperfectos previos', section: 'Llaves y contadores', type: 'textarea', rows: 3, placeholder: 'Se adjuntan 18 fotografías fechadas. Pequeña marca en zócalo del pasillo.' },
    ],
  },
  {
    id: 'devolucion-llaves',
    title: 'Hoja de devolución de llaves y liquidación de fianza',
    shortTitle: 'Devolución de llaves',
    group: 'llaves',
    groupLabel: 'Entrega y devolución de llaves',
    badge: 'Fin contrato',
    legalBasis: 'Art. 36.4 LAU (plazo 30 días para fianza) y art. 1561 Código Civil',
    description:
      'Acta de fin de arrendamiento con recepción de llaves, contadores finales, revisión de desperfectos, deducciones justificadas y liquidación neta de la fianza.',
    suggestedCategory: 'fianza_pagos',
    suggestedOperation: 'alquiler_vivienda',
    fields: [
      { key: 'ciudadFirma', label: 'Ciudad', section: 'Datos del cierre', type: 'text', half: true },
      { key: 'fechaActo', label: 'Fecha de devolución', section: 'Datos del cierre', type: 'date', half: true },
      { key: 'inmuebleDireccion', label: 'Dirección del inmueble', section: 'Datos del cierre', type: 'text' },
      { key: 'fechaContrato', label: 'Fecha del contrato que finaliza', section: 'Datos del cierre', type: 'date', half: true },
      { key: 'tipoCierre', label: 'Resultado de la revisión', section: 'Datos del cierre', type: 'select', half: true, options: [
        { value: 'conforme', label: 'Conforme · Sin incidencias ni retenciones' },
        { value: 'reservas', label: 'Con reservas · Pendiente de facturas/suministros' },
        { value: 'deducciones', label: 'Con liquidación y retenciones pactadas' },
      ] },
      { key: 'arrendadorNombre', label: 'Arrendador (recibe llaves)', section: 'Partes intervinientes', type: 'text', half: true },
      { key: 'arrendadorDni', label: 'DNI / NIE / CIF', section: 'Partes intervinientes', type: 'text', half: true },
      { key: 'arrendatarioNombre', label: 'Arrendatario (devuelve llaves)', section: 'Partes intervinientes', type: 'text', half: true },
      { key: 'arrendatarioDni', label: 'DNI / NIE / Pasaporte', section: 'Partes intervinientes', type: 'text', half: true },
      { key: 'llavesDevueltas', label: 'Llaves y mandos devueltos', section: 'Llaves y contadores finales', type: 'textarea', rows: 3, placeholder: '2 llaves de portal, 2 de vivienda, 1 de buzón y 1 mando de garaje.' },
      { key: 'lecturaLuz', label: 'Lectura final luz (kWh)', section: 'Llaves y contadores finales', type: 'text', half: true },
      { key: 'lecturaAgua', label: 'Lectura final agua (m³)', section: 'Llaves y contadores finales', type: 'text', half: true },
      { key: 'lecturaGas', label: 'Lectura final gas (m³)', section: 'Llaves y contadores finales', type: 'text', half: true },
      { key: 'ibanDevolucion', label: 'IBAN del inquilino para devolución', section: 'Llaves y contadores finales', type: 'text', placeholder: 'ES__ ____ ____ ____ ____ ____', half: true },
      { key: 'fianzaDepositada', label: 'Fianza y garantías depositadas (€)', section: 'Liquidación económica', type: 'number', placeholder: '1050', half: true },
      { key: 'retenciones', label: 'Retenciones / conceptos a descontar (€)', section: 'Liquidación económica', type: 'number', placeholder: '0', half: true },
      { key: 'detalleRetenciones', label: 'Detalle de desperfectos o suministros pendientes', section: 'Liquidación económica', type: 'textarea', rows: 3, placeholder: 'Ejemplo: última factura estimada de agua o sustitución de mando roto (con factura justificativa).' },
    ],
  },
  ...CHECKLIST_GROUPS.map<ContractTemplateMeta>((group) => ({
    id: group.templateId,
    title: `Hoja de solicitud de documentos — ${group.shortTitle}`,
    shortTitle: `Solicitud docs: ${group.shortTitle}`,
    group: 'solicitudes',
    groupLabel: 'Hojas de solicitud de documentos',
    badge: `${group.items.length} ítems`,
    legalBasis: 'Listado profesional actualizado para España (2026/2027)',
    description: `Carta formal imprimible con casillas de verificación para solicitar toda la documentación de ${group.shortTitle.toLowerCase()}.`,
    suggestedCategory: 'contratos_arras',
    suggestedOperation:
      group.id === 'alquiler_vivienda'
        ? 'alquiler_vivienda'
        : group.id === 'alquiler_habitacion'
        ? 'alquiler_habitacion'
        : group.id,
    fields: [
      { key: 'ciudadFirma', label: 'Ciudad', section: 'Destinatario y envío', type: 'text', half: true },
      { key: 'fechaFirma', label: 'Fecha de solicitud', section: 'Destinatario y envío', type: 'date', half: true },
      { key: 'solicitanteNombre', label: 'Solicitado por (agencia / asesor / particular)', section: 'Destinatario y envío', type: 'text', half: true },
      { key: 'solicitanteContacto', label: 'Correo / WhatsApp de entrega', section: 'Destinatario y envío', type: 'text', half: true },
      { key: 'destinatarioNombre', label: 'Dirigido a (cliente / propietario / inquilino)', section: 'Destinatario y envío', type: 'text', half: true },
      { key: 'fechaLimite', label: 'Plazo recomendado de entrega', section: 'Destinatario y envío', type: 'date', half: true },
      { key: 'inmuebleDireccion', label: 'Expediente / dirección del inmueble', section: 'Destinatario y envío', type: 'text' },
      { key: 'notasExtra', label: 'Instrucciones adicionales o notas', section: 'Destinatario y envío', type: 'textarea', rows: 3, placeholder: 'Enviar en formato PDF legible o fotografía completa con las cuatro esquinas visibles.' },
    ],
  })),
];

export function getTemplateMeta(id: ContractTemplateId): ContractTemplateMeta {
  return CONTRACT_TEMPLATES.find((t) => t.id === id) ?? CONTRACT_TEMPLATES[0];
}

export function getSampleValuesForTemplate(id: ContractTemplateId): Record<string, string> {
  const today = '2026-12-31';
  switch (id) {
    case 'alquiler-vivienda-2026':
      return {
        ciudadFirma: 'Valencia',
        fechaFirma: today,
        arrendadorTipo: 'fisica',
        granTenedor: 'no',
        arrendadorNombre: 'María López Serrano',
        arrendadorDni: '20456789K',
        arrendadorDomicilio: 'C/ Colón 14, pta. 4, 46004 Valencia',
        arrendadorEmail: 'maria.lopez@ejemplo.es · 600 123 456',
        arrendatarioNombre: 'Carlos Martín Pérez',
        arrendatarioDni: '48912345M',
        arrendatarioDomicilio: 'Av. Reino de Valencia 45, 46005 Valencia',
        arrendatarioEmail: 'carlos.martin@ejemplo.es · 611 987 654',
        inmuebleDireccion: 'C/ Sueca 38, planta 3ª, puerta 6, 46006 Valencia',
        refCatastral: '1234567YJ2713S0006AB',
        superficie: '82 m² útiles (94 m² construidos)',
        ceeLetra: 'Letra C · Reg. CV-2026-00412',
        anexos: 'Plaza de garaje n.º 14 y trastero T-6',
        fechaInicio: '2027-01-15',
        duracionPactada: '1 año',
        rentaMensual: '1050',
        diaPago: 'Del 1 al 5 de cada mes',
        ibanPago: 'ES12 2100 0418 4502 0005 1332',
        regimenActualizacion: 'irav_tope2',
        zonaTensionada: 'no',
        rentaAnterior: 'N/A',
        organismoFianza: 'Generalitat Valenciana (Conselleria de Vivienda)',
        garantiaAdicionalMeses: '1',
        gastosComunidad: 'Comunidad (65 €/mes) e IBI (410 €/año) a cargo del arrendador; suministros individualizados por cuenta del arrendatario.',
        mascotas: 'previa_autorizacion',
        numeroLlaves: '2 juegos completos (portal, puerta acorazada, buzón) y 1 mando de garaje',
        inventario:
          'Salón-comedor: sofá 3 plazas gris, mesa extensible, 4 sillas y mueble TV\nCocina: frigorífico Bosch, lavadora LG, horno, microondas y placa inducción\nDormitorio principal: cama 150x190 con canapé y mesillas\nBaño: mampara cristal, mueble lavabo y espejo con luz LED',
      };
    case 'encargo-alquiler':
      return {
        ciudadFirma: 'Valencia',
        fechaFirma: today,
        agenciaNombre: 'RastreaPisos Gestión Inmobiliaria S.L.',
        agenciaCif: 'B-98765432',
        agenciaRegistro: 'RAICV 0000 / Colegiado API',
        agenciaDireccion: 'Gran Vía Marqués del Turia 49, 46005 Valencia',
        propietarioNombre: 'Ana Belén Navarro',
        propietarioDni: '29123456T',
        propietarioContacto: '622 334 455 · ana@ejemplo.es',
        inmuebleDireccion: 'C/ Literato Azorín 18, 2ºB, 46006 Valencia',
        refCatastral: '9876543YJ2713S0002KL',
        tipoUso: 'Vivienda habitual (LAU)',
        rentaObjetivo: '1150',
        modalidadEncargo: 'exclusiva',
        duracionDias: '90',
        honorariosTexto: '1 mensualidad de renta + 21 % IVA (a cargo del arrendador)',
        serviciosIncluidos:
          'Reportaje fotográfico profesional, publicación destacada en portales, verificación de solvencia (nóminas/vida laboral/ASNEF), visitas acompañadas y redacción de contrato LAU 2026/2027.',
      };
    case 'encargo-venta':
      return {
        ciudadFirma: 'Valencia',
        fechaFirma: today,
        agenciaNombre: 'RastreaPisos Gestión Inmobiliaria S.L.',
        agenciaCif: 'B-98765432',
        agenciaRegistro: 'RAICV 0000 / Colegiado API',
        agenciaDireccion: 'Gran Vía Marqués del Turia 49, 46005 Valencia',
        propietarioNombre: 'Javier Ruiz Gómez',
        propietarioDni: '22334455X',
        propietarioContacto: '655 112 233 · javier@ejemplo.es',
        inmuebleDireccion: 'Av. Blasco Ibáñez 84, 5ºA, 46021 Valencia',
        refCatastral: '4567890YJ2713S0005WX',
        cargasActuales: 'Hipoteca pendiente aprox. 62.000 € (se cancela en escritura)',
        precioVenta: '315000',
        precioMinimo: '295000',
        modalidadEncargo: 'exclusiva',
        duracionMeses: '6',
        comisionPorcentaje: '3 % del precio final de venta + 21 % IVA',
        serviciosIncluidos:
          'Estudio comparativo de mercado, fotografía HD y plano acotado, publicación en portales, filtrado de compradores con financiación real, arras penitenciales y acompañamiento en notaría.',
      };
    case 'hoja-visita':
      return {
        ciudadFirma: 'Valencia',
        fechaVisita: today,
        horaVisita: '18:30',
        agenteNombre: 'Laura Méndez',
        agenciaNombre: 'RastreaPisos Gestión Inmobiliaria S.L.',
        refInmueble: 'RP-2026-0842',
        inmuebleDireccion: 'C/ Sueca 38, 3º6, 46006 Valencia',
        operacion: 'Compra / Venta',
        precioPublicado: '268.000 €',
        visitanteNombre: 'Sofía Herrero Díaz',
        visitanteDni: '53678912N',
        visitanteTelefono: '644 778 899 · sofia@ejemplo.es',
        acompanante: 'Diego Morales (cónyuge)',
        observaciones: 'Interesada en la luminosidad del salón y balcón. Solicita nota simple y certificado de comunidad para valorar oferta.',
      };
    case 'reconocimiento-honorarios':
      return {
        ciudadFirma: 'Valencia',
        fechaFirma: today,
        agenciaNombre: 'RastreaPisos Gestión Inmobiliaria S.L.',
        agenciaCif: 'B-98765432',
        agenciaRegistro: 'RAICV 0000',
        refEncargo: 'Nota de encargo de 15/11/2026 (Ref. RP-ENC-2026)',
        clienteNombre: 'Javier Ruiz Gómez',
        clienteDni: '22334455X',
        clienteRol: 'Vendedor / propietario',
        operacion: 'Compraventa de vivienda habitual',
        inmuebleDireccion: 'Av. Blasco Ibáñez 84, 5ºA, 46021 Valencia',
        baseHonorarios: '9000',
        tipoIva: '21',
        momentoDevengo: '50 % en arras y 50 % en escritura pública ante notario',
        formaPago: 'Transferencia bancaria a ES12 2100 0418 4502 0005 1332 contra factura oficial',
      };
    case 'entrega-llaves':
      return {
        ciudadFirma: 'Valencia',
        fechaActo: today,
        inmuebleDireccion: 'C/ Sueca 38, 3º6, 46006 Valencia',
        fechaContrato: '2026-12-28',
        motivo: 'Inicio de contrato de alquiler de vivienda',
        entregaNombre: 'María López Serrano',
        entregaDni: '20456789K',
        recibeNombre: 'Carlos Martín Pérez',
        recibeDni: '48912345M',
        llavesDetalle: '2 llaves de portal\n2 llaves acorazadas de vivienda\n1 llave de buzón\n1 mando de garaje (plaza 14)\n1 llave de trastero (T-6)',
        lecturaLuz: '14.285 kWh (CUPS ES0021000012345678AB)',
        lecturaAgua: '312,45 m³',
        lecturaGas: '1.084,10 m³',
        estadoGeneral: 'Recién pintado, limpio y con todos los electrodomésticos operativos.',
        observaciones: 'Se adjunta reportaje de 16 fotografías fechadas. Pequeña marca estética en puerta de dormitorio 2.',
      };
    case 'devolucion-llaves':
      return {
        ciudadFirma: 'Valencia',
        fechaActo: today,
        inmuebleDireccion: 'C/ Sueca 38, 3º6, 46006 Valencia',
        fechaContrato: '2024-01-01',
        tipoCierre: 'reservas',
        arrendadorNombre: 'María López Serrano',
        arrendadorDni: '20456789K',
        arrendatarioNombre: 'Carlos Martín Pérez',
        arrendatarioDni: '48912345M',
        llavesDevueltas: '2 llaves de portal, 2 llaves de vivienda, 1 llave de buzón, 1 mando de garaje y 1 llave de trastero.',
        lecturaLuz: '19.840 kWh',
        lecturaAgua: '496,20 m³',
        lecturaGas: '1.690,80 m³',
        ibanDevolucion: 'ES91 0049 1500 0512 3456 7892',
        fianzaDepositada: '1050',
        retenciones: '85',
        detalleRetenciones: 'Provisión estimada de última factura de agua y luz hasta cierre de periodo de lectura (se liquidará exacto con facturas originales).',
      };
    default:
      return {
        ciudadFirma: 'Valencia',
        fechaFirma: today,
        solicitanteNombre: 'RastreaPisos Gestión Inmobiliaria S.L.',
        solicitanteContacto: 'documentacion@rastreapisos.com · 600 123 456',
        destinatarioNombre: 'Elena Vidal Torregrosa',
        fechaLimite: '2027-01-10',
        inmuebleDireccion: 'C/ Colón 24, 3ºB, 46004 Valencia',
        notasExtra: 'Enviar en PDF legible o fotografía completa con las cuatro esquinas visibles. Todos los datos serán tratados conforme al RGPD.',
      };
  }
}

export function generateContractDocument(
  templateId: ContractTemplateId,
  values: Record<string, string>
): GeneratedDocument {
  const ciudad = val(values, 'ciudadFirma', '________________');
  const fecha = formatDateEs(values.fechaFirma || values.fechaVisita || values.fechaActo);
  const datePlaceLine = `En ${ciudad}, a ${fecha}.`;

  if (templateId === 'alquiler-vivienda-2026') {
    const renta = numVal(values, 'rentaMensual');
    const rentaStr = renta > 0 ? `${euro(renta)} (${values.rentaMensual} €/mes)` : '___________ €/mes';
    const isJuridica = values.arrendadorTipo === 'juridica';
    const minAnios = isJuridica ? 'siete (7)' : 'cinco (5)';
    const garantiaMeses = Number(values.garantiaAdicionalMeses || '0');
    const garantiaStr =
      garantiaMeses > 0 && renta > 0
        ? `${garantiaMeses} mensualidad(es) (${euro(renta * garantiaMeses)})`
        : garantiaMeses > 0
        ? `${garantiaMeses} mensualidad(es)`
        : 'ninguna garantía adicional';

    let actualizacionClause =
      'Durante la vigencia del contrato la renta podrá actualizarse anualmente, únicamente si se ha cumplido cada anualidad y previo aviso por escrito con un mes de antelación, aplicando el Índice de Referencia de Arrendamientos de Vivienda (IRAV) publicado mensualmente por el Instituto Nacional de Estadística (INE), y en todo caso respetando el límite máximo extraordinario del 2 % hasta el 31 de diciembre de 2027 cuando así resulte aplicable por la normativa vigente (sin perjuicio de la aplicación del IRAV vigente en el supuesto de nuevo pacto expreso conforme al marco legal).';
    if (values.regimenActualizacion === 'irav_pacto') {
      actualizacionClause =
        'Las partes pactan expresamente que la renta se actualizará en cada anualidad de vigencia aplicando el último índice interanual del IRAV (Índice de Referencia de Arrendamientos de Vivienda) publicado por el INE a la fecha de cada revisión (valor de referencia orientativo publicado para noviembre de 2026: 2,32 %), con preaviso escrito mínimo de 30 días naturales.';
    } else if (values.regimenActualizacion === 'tensionada_0') {
      actualizacionClause =
        'Dado que la vivienda se encuentra ubicada en una zona de mercado residencial tensionado y su renta supera el límite máximo del sistema estatal de índices de referencia, las partes acuerdan expresamente la congelación de la actualización anual (0 %) mientras subsista dicha limitación legal.';
    }

    const tensionadaText =
      values.zonaTensionada === 'si'
        ? `La vivienda SÍ se encuentra declarada en zona de mercado residencial tensionado conforme a la Ley 12/2023. Renta del último contrato vigente en los últimos cinco años: ${val(values, 'rentaAnterior', 'N/A')}. Condición de gran tenedor del arrendador: ${values.granTenedor === 'si' ? 'SÍ' : 'NO'}.`
        : `La vivienda NO se encuentra actualmente declarada en zona de mercado residencial tensionado. Condición de gran tenedor del arrendador: ${values.granTenedor === 'si' ? 'SÍ' : 'NO'}.`;

    const inventoryLines = (values.inventario || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const sections: GeneratedDocument['sections'] = [
      {
        heading: 'REUNIDOS',
        paragraphs: [
          `De una parte, como ARRENDADOR/A, ${val(values, 'arrendadorNombre')}, con DNI/NIE/CIF ${val(values, 'arrendadorDni')}, domicilio a efectos de notificaciones en ${val(values, 'arrendadorDomicilio')}, y datos de contacto ${val(values, 'arrendadorEmail')}, actuando en su propio nombre y derecho como ${isJuridica ? 'persona jurídica' : 'persona física'} titular/facultada sobre el inmueble.`,
          `De otra parte, como ARRENDATARIO/A, ${val(values, 'arrendatarioNombre')}, mayor de edad, con DNI/NIE/Pasaporte ${val(values, 'arrendatarioDni')}, domicilio previo a efectos de notificaciones en ${val(values, 'arrendatarioDomicilio')}, y datos de contacto ${val(values, 'arrendatarioEmail')}.`,
          'Ambas partes se reconocen mutuamente la capacidad legal necesaria para otorgar el presente contrato de arrendamiento de vivienda habitual y, al efecto,',
        ],
      },
      {
        heading: 'EXPONEN Y ESTIPULAN',
        paragraphs: [
          `PRIMERA. Objeto y uso de vivienda habitual (art. 2 LAU). El arrendador cede en arrendamiento al arrendatario la vivienda sita en ${val(values, 'inmuebleDireccion')}, con referencia catastral ${val(values, 'refCatastral')}, superficie ${val(values, 'superficie')}, y calificación energética ${val(values, 'ceeLetra')}. Anexos incluidos: ${val(values, 'anexos', 'Ninguno')}. El inmueble se destinará exclusiva y permanentemente a satisfacer la necesidad de vivienda habitual del arrendatario.`,
          `SEGUNDA. Duración, prórroga obligatoria y prórroga tácita (arts. 9 y 10 LAU). El presente contrato entrará en vigor el día ${formatDateEs(values.fechaInicio)} por un plazo inicial de ${val(values, 'duracionPactada', '1 año')}. Si el plazo pactado fuera inferior a ${minAnios} años, llegado el vencimiento se prorrogará obligatoriamente por anualidades hasta alcanzar dicha duración mínima legal, salvo que el arrendatario comunique su voluntad de no renovar con al menos 30 días de antelación. Una vez transcurridos los ${minAnios} años, si ninguna parte notifica su intención de no renovar (4 meses el arrendador; 2 meses el arrendatario), el contrato se prorrogará tácitamente por plazos anuales hasta un máximo de tres (3) años adicionales.`,
          'TERCERA. Desistimiento del arrendatario (art. 11 LAU). El arrendatario podrá desistir del contrato una vez transcurridos al menos seis (6) meses desde su inicio, siempre que lo comunique fehacientemente al arrendador con al menos treinta (30) días de antelación. Salvo pacto en contra, no procederá indemnización adicional; en caso de pactarse, no podrá exceder de una mensualidad por año que reste por cumplir (o la parte proporcional).',
          `CUARTA. Renta y forma de pago. La renta inicial se fija en ${rentaStr}, pagadera por meses anticipados ${val(values, 'diaPago', 'del 1 al 5 de cada mes')}, mediante transferencia bancaria a la cuenta IBAN ${val(values, 'ibanPago')}. ${tensionadaText}`,
          `QUINTA. Actualización anual de la renta (IRAV / Ley 12/2023 · 2026-2027). ${actualizacionClause}`,
          `SEXTA. Fianza legal y garantías adicionales (art. 36 LAU). En este acto el arrendatario entrega en concepto de fianza legal una (1) mensualidad de renta (${renta > 0 ? euro(renta) : '_________ €'}), que el arrendador se obliga a depositar en ${val(values, 'organismoFianza')}. Garantía adicional pactada (máximo legal de 2 mensualidades): ${garantiaStr}. La fianza se devolverá en el plazo máximo de 30 días desde la entrega de llaves tras comprobar el buen estado del inmueble y el abono de los suministros.`,
          `SÉPTIMA. Gastos, suministros y honorarios (art. 20 LAU). Conforme al artículo 20.1 de la LAU modificado por la Ley 12/2023, los gastos de gestión inmobiliaria y formalización del presente contrato son íntegramente a cargo del arrendador. Respecto al resto de gastos: ${val(values, 'gastosComunidad')}`,
          `OCTAVA. Conservación, obras, cesión y mascotas. El arrendador realizará las reparaciones necesarias para conservar la habitabilidad (art. 21 LAU); las pequeñas reparaciones derivadas del desgaste ordinario corresponderán al arrendatario. Queda prohibido el subarriendo o cesión total o parcial sin consentimiento escrito previo (art. 8 LAU) y la realización de obras que modifiquen la configuración sin autorización. Régimen de mascotas: ${values.mascotas === 'permitidas' ? 'Se permite la tenencia responsable de animales domésticos.' : values.mascotas === 'no_permitidas' ? 'No se permite la tenencia de animales domésticos salvo acuerdo posterior por escrito.' : 'Solo se permitirá la tenencia de mascotas previa autorización expresa y por escrito del arrendador.'}`,
          `NOVENA. Entrega de llaves, certificado energético y protección de datos. El arrendador entrega ${val(values, 'numeroLlaves')} y copia del Certificado de Eficiencia Energética (${val(values, 'ceeLetra')}). Las partes tratarán los datos personales exclusivamente para la ejecución y gestión del contrato conforme al RGPD (UE) 2016/679 y la LOPDGDD 3/2018.`,
          'DÉCIMA. Legislación aplicable y fuero. En lo no previsto se aplicará la Ley 29/1994 (LAU), la Ley 12/2023 y supletoriamente el Código Civil. Para cualquier litigio las partes se someten a los Juzgados y Tribunales del partido judicial donde radique la vivienda (art. 52.1.7.º LEC).',
        ],
      },
    ];

    if (inventoryLines.length > 0) {
      sections.push({
        heading: 'ANEXO I — INVENTARIO DE MOBILIARIO Y EQUIPAMIENTO',
        paragraphs: [
          'El arrendatario recibe el inmueble en buen estado de uso y conservación, junto con el siguiente mobiliario y equipamiento:',
        ],
        bullets: inventoryLines,
      });
    }

    return {
      templateId,
      title: 'CONTRATO DE ARRENDAMIENTO DE VIVIENDA HABITUAL',
      subtitle: 'Actualizado conforme a la LAU, Ley 12/2023 e IRAV/límite 2026-2027',
      legalBasis: 'Ley 29/1994 (LAU) · Ley 12/2023 · IRAV INE',
      referenceCode: makeRef('ALQ', values.fechaFirma),
      datePlaceLine,
      sections,
      signatures: [
        { role: 'El/La Arrendador/a', name: val(values, 'arrendadorNombre', 'Nombre y firma'), idLabel: val(values, 'arrendadorDni', 'DNI/NIE/CIF') },
        { role: 'El/La Arrendatario/a', name: val(values, 'arrendatarioNombre', 'Nombre y firma'), idLabel: val(values, 'arrendatarioDni', 'DNI/NIE') },
      ],
      footerNotice:
        'Modelo orientativo generado por RastreaPisos para España (2026/2027). Verifica las particularidades de tu Comunidad Autónoma (zonas tensionadas, índice autonómico y depósito de fianza) con asesoramiento jurídico profesional antes de firmar.',
    };
  }

  if (templateId === 'encargo-alquiler') {
    const modLabel =
      values.modalidadEncargo === 'exclusiva'
        ? 'EN EXCLUSIVA'
        : values.modalidadEncargo === 'agente_unico'
        ? 'DE AGENTE ÚNICO (COMPARTIDA)'
        : 'SIN EXCLUSIVA';
    return {
      templateId,
      title: 'NOTA DE ENCARGO DE GESTIÓN DE SERVICIOS DE ALQUILER',
      subtitle: `Autorización de mediación inmobiliaria · Modalidad ${modLabel}`,
      legalBasis: 'Código Civil · Art. 20.1 LAU (Ley 12/2023) · TRLGDCU',
      referenceCode: makeRef('ENC-ALQ', values.fechaFirma),
      datePlaceLine,
      sections: [
        {
          heading: 'INTERVINIENTES',
          paragraphs: [
            `DE UNA PARTE, ${val(values, 'agenciaNombre')}, con CIF/NIF ${val(values, 'agenciaCif')}, inscripción profesional ${val(values, 'agenciaRegistro')} y domicilio en ${val(values, 'agenciaDireccion')} (en adelante, LA AGENCIA).`,
            `DE OTRA PARTE, ${val(values, 'propietarioNombre')}, con DNI/NIE/CIF ${val(values, 'propietarioDni')}, contacto ${val(values, 'propietarioContacto')} (en adelante, EL PROPIETARIO).`,
          ],
        },
        {
          heading: 'CLÁUSULAS DEL ENCARGO',
          paragraphs: [
            `PRIMERA. Objeto e inmueble. EL PROPIETARIO encomienda a LA AGENCIA la gestión comercial y mediación para el arrendamiento del inmueble sito en ${val(values, 'inmuebleDireccion')}, referencia catastral ${val(values, 'refCatastral')}, bajo la modalidad ${val(values, 'tipoUso', 'Vivienda habitual (LAU)')}, por una renta mensual pretendida de ${values.rentaObjetivo ? euro(numVal(values, 'rentaObjetivo')) : '_________ €'}.`,
            `SEGUNDA. Exclusividad y duración. El presente encargo se otorga en régimen ${modLabel} por un plazo de ${val(values, 'duracionDias', '90')} días naturales a contar desde la firma. Finalizado el plazo, solo se prorrogará mediante acuerdo expreso y por escrito.`,
            `TERCERA. Honorarios profesionales (Ley 12/2023). Los honorarios de LA AGENCIA ascienden a ${val(values, 'honorariosTexto', '1 mensualidad de renta + 21 % IVA')}, devengándose a la firma del contrato de arrendamiento. Conforme al artículo 20.1 de la LAU, en alquileres de vivienda habitual los gastos de gestión inmobiliaria y formalización corren exclusivamente a cargo de EL PROPIETARIO.`,
            `CUARTA. Servicios comprometidos y publicidad. LA AGENCIA queda autorizada a fotografiar, grabar plano y promocionar el inmueble en portales y su propia cartera. Servicios incluidos: ${val(values, 'serviciosIncluidos', 'Reportaje fotográfico, publicación, filtrado de solvencia, visitas y redacción de contrato.')}`,
            'QUINTA. Documentación y veracidad. EL PROPIETARIO declara disponer de facultades legales para arrendar y se compromete a facilitar título de propiedad/nota simple, Certificado de Eficiencia Energética registrado, cédula/LPO si aplica y últimos recibos de suministros.',
            'SEXTA. Protección de datos (RGPD). Los datos personales serán tratados por LA AGENCIA para la ejecución del encargo y obligaciones legales. El titular puede ejercer sus derechos de acceso, rectificación, supresión y oposición en el domicilio profesional indicado.',
          ],
        },
      ],
      signatures: [
        { role: 'El/La Propietario/a', name: val(values, 'propietarioNombre', 'Nombre y firma'), idLabel: val(values, 'propietarioDni', 'DNI/NIE/CIF') },
        { role: 'Por La Agencia', name: val(values, 'agenciaNombre', 'Sello y firma'), idLabel: val(values, 'agenciaCif', 'CIF/NIF') },
      ],
      footerNotice:
        'Documento de encargo conforme a la normativa española de consumo y mediación. Comprueba el número de registro autonómico obligatorio (RAICV/AICAT) cuando proceda.',
    };
  }

  if (templateId === 'encargo-venta') {
    const modLabel = values.modalidadEncargo === 'exclusiva' ? 'EN EXCLUSIVA' : 'SIN EXCLUSIVA';
    return {
      templateId,
      title: 'NOTA DE ENCARGO DE GESTIÓN DE SERVICIOS DE VENTA',
      subtitle: `Contrato de mediación inmobiliaria · Modalidad ${modLabel}`,
      legalBasis: 'Código Civil · TRLGDCU · Normativa autonómica de agentes',
      referenceCode: makeRef('ENC-VTA', values.fechaFirma),
      datePlaceLine,
      sections: [
        {
          heading: 'INTERVINIENTES',
          paragraphs: [
            `LA AGENCIA: ${val(values, 'agenciaNombre')}, CIF/NIF ${val(values, 'agenciaCif')}, Registro profesional ${val(values, 'agenciaRegistro')}, con domicilio en ${val(values, 'agenciaDireccion')}.`,
            `EL PROPIETARIO / VENDEDOR: ${val(values, 'propietarioNombre')}, DNI/NIE/CIF ${val(values, 'propietarioDni')}, contacto ${val(values, 'propietarioContacto')}.`,
          ],
        },
        {
          heading: 'ESTIPULACIONES',
          paragraphs: [
            `PRIMERA. Objeto y precio. EL PROPIETARIO encarga a LA AGENCIA la intermediación para la venta del inmueble ubicado en ${val(values, 'inmuebleDireccion')} (Ref. Catastral / Finca: ${val(values, 'refCatastral')}), situación de cargas: ${val(values, 'cargasActuales', 'a confirmar con Nota Simple')}. Precio de salida autorizado: ${values.precioVenta ? euro(numVal(values, 'precioVenta')) : '___________ €'}. Precio mínimo aceptable sin nueva autorización: ${values.precioMinimo ? euro(numVal(values, 'precioMinimo')) : '___________ €'}.`,
            `SEGUNDA. Modalidad y vigencia. Encargo ${modLabel} por un periodo de ${val(values, 'duracionMeses', '6')} meses desde la fecha de firma. Ninguna cláusula implicará renovación tácita automática sin consentimiento escrito.`,
            `TERCERA. Honorarios y devengo. En caso de formalizarse la venta con un comprador presentado por LA AGENCIA (o durante la vigencia si es exclusiva), los honorarios serán de ${val(values, 'comisionPorcentaje', '3 % + 21 % IVA')}, devengándose al perfeccionarse el contrato de arras o compraventa y abonándose contra factura oficial.`,
            `CUARTA. Servicios comprometidos. ${val(values, 'serviciosIncluidos', 'Valoración de mercado, reportaje fotográfico, publicación en portales, filtro de solvencia y acompañamiento hasta notaría.')}`,
            'QUINTA. Autorización de comercialización y documentación. EL PROPIETARIO autoriza la difusión comercial sin revelar datos personales privados y aportará: escritura, nota simple reciente, CEE registrado, último recibo IBI, certificado de comunidad y cédula/LPO si resulta obligatoria.',
            'SEXTA. Derecho de desistimiento y RGPD. Si el encargo se firma fuera del establecimiento mercantil, EL PROPIETARIO consumidor dispone de 14 días naturales para desistir conforme al TRLGDCU, salvo ejecución anticipada expresamente solicitada. Datos tratados conforme al RGPD (UE) 2016/679.',
          ],
        },
      ],
      signatures: [
        { role: 'El/La Propietario/a Vendedor/a', name: val(values, 'propietarioNombre', 'Nombre y firma'), idLabel: val(values, 'propietarioDni', 'DNI/NIE/CIF') },
        { role: 'Por La Agencia', name: val(values, 'agenciaNombre', 'Sello y firma'), idLabel: val(values, 'agenciaCif', 'CIF/NIF') },
      ],
      footerNotice:
        'Modelo orientativo de mediación de venta conforme al Código Civil y defensa de consumidores en España.',
    };
  }

  if (templateId === 'hoja-visita') {
    return {
      templateId,
      title: 'HOJA DE VISITA INMOBILIARIA',
      subtitle: 'Constancia probatoria de presentación comercial y confidencialidad',
      legalBasis: 'Art. 326 LEC (valor probatorio) · Transparencia TRLGDCU',
      referenceCode: makeRef('VIS', values.fechaVisita),
      datePlaceLine: `En ${ciudad}, a ${fecha} a las ${val(values, 'horaVisita', '__:__')} horas.`,
      sections: [
        {
          heading: 'DATOS DE LA VISITA Y DEL INMUEBLE',
          table: {
            headers: ['Campo', 'Detalle'],
            rows: [
              ['Agencia inmobiliaria', val(values, 'agenciaNombre')],
              ['Agente / asesor presente', val(values, 'agenteNombre')],
              ['Referencia inmueble', val(values, 'refInmueble')],
              ['Dirección visitada', val(values, 'inmuebleDireccion')],
              ['Operación / precio ofertado', `${val(values, 'operacion', 'Compra / Venta')} · ${val(values, 'precioPublicado', 'A consultar')}`],
              ['Visitante principal', `${val(values, 'visitanteNombre')} · ${val(values, 'visitanteDni')}`],
              ['Teléfono y correo', val(values, 'visitanteTelefono')],
              ['Acompañante/s', val(values, 'acompanante', 'Ninguno')],
            ],
          },
          paragraphs: [],
        },
        {
          heading: 'DECLARACIÓN DE CONOCIMIENTO Y TRANSPARENCIA',
          paragraphs: [
            '1. El/la visitante reconoce expresamente haber visitado el inmueble arriba descrito en la fecha y hora indicadas por mediación y presentación directa de la agencia reseñada.',
            '2. El/la visitante se compromete a respetar la confidencialidad sobre la identidad del propietario y a no contactar de forma elusiva para evitar la labor mediadora reconocida.',
            '3. Cláusula de transparencia al consumidor: la firma de esta hoja de visita acredita exclusivamente la realización de la visita y NO supone por sí sola un contrato de encargo de compra ni el devengo automático de honorarios a cargo del visitante. Cualquier honorario de búsqueda o intermediación al comprador/cliente exigirá un documento independiente, previo y expresamente aceptado (Hoja de reconocimiento de honorarios).',
            '4. Protección de datos (RGPD): los datos facilitados se usarán únicamente para gestionar la visita, responder consultas y remitir documentación solicitada del inmueble.',
          ],
        },
        {
          heading: 'OBSERVACIONES DE LA VISITA',
          paragraphs: [val(values, 'observaciones', 'Sin observaciones adicionales registradas en este acto.')],
        },
      ],
      signatures: [
        { role: 'El/La Visitante', name: val(values, 'visitanteNombre', 'Nombre y firma'), idLabel: val(values, 'visitanteDni', 'DNI/NIE') },
        { role: 'El/La Agente / Asesor', name: val(values, 'agenteNombre', 'Nombre y firma'), idLabel: val(values, 'agenciaNombre', 'Agencia') },
      ],
      footerNotice:
        'Hoja de visita redactada conforme a la jurisprudencia española evitando cláusulas abusivas o cobros sorpresa al consumidor.',
    };
  }

  if (templateId === 'reconocimiento-honorarios') {
    const base = numVal(values, 'baseHonorarios');
    const ivaPct = numVal(values, 'tipoIva') || 21;
    const ivaAmt = base * (ivaPct / 100);
    const total = base + ivaAmt;
    return {
      templateId,
      title: 'HOJA DE RECONOCIMIENTO DE HONORARIOS',
      subtitle: 'Aceptación expresa, transparente y desglosada de retribución por intermediación',
      legalBasis: 'Arts. 60 y 80 TRLGDCU · Arts. 1254-1255 CC · Art. 20.1 LAU',
      referenceCode: makeRef('HON', values.fechaFirma),
      datePlaceLine,
      sections: [
        {
          heading: 'IDENTIFICACIÓN DE LAS PARTES',
          paragraphs: [
            `AGENCIA / INTERMEDIARIO: ${val(values, 'agenciaNombre')}, con CIF/NIF ${val(values, 'agenciaCif')} y registro profesional ${val(values, 'agenciaRegistro')}.`,
            `CLIENTE OBLIGADO AL PAGO: ${val(values, 'clienteNombre')}, con DNI/NIE/CIF ${val(values, 'clienteDni')}, actuando en calidad de ${val(values, 'clienteRol', 'Vendedor / propietario')}.`,
            `OPERACIÓN E INMUEBLE: ${val(values, 'operacion')} respecto al inmueble sito en ${val(values, 'inmuebleDireccion')}. Vinculado al encargo previo: ${val(values, 'refEncargo')}.`,
          ],
        },
        {
          heading: 'DESGLOSE ECONÓMICO DE HONORARIOS',
          table: {
            headers: ['Concepto', 'Importe'],
            rows: [
              ['Base imponible de honorarios profesionales', base > 0 ? euro(base) : '___________ €'],
              [`IVA aplicable (${ivaPct} %)`, base > 0 ? euro(ivaAmt) : '___________ €'],
              ['TOTAL A ABONAR (IVA incluido)', base > 0 ? euro(total) : '___________ €'],
            ],
          },
          paragraphs: [
            `MOMENTO DE DEVENGO: ${val(values, 'momentoDevengo', 'A la firma del contrato correspondiente.')}.`,
            `FORMA DE PAGO: ${val(values, 'formaPago', 'Transferencia bancaria contra emisión de factura oficial.')}.`,
          ],
        },
        {
          heading: 'DECLARACIÓN DE TRANSPARENCIA Y ADVERTENCIA LEGAL',
          paragraphs: [
            '1. El cliente declara haber recibido información previa, clara y comprensible del importe exacto de los honorarios, incluidos impuestos, antes de comprometerse a la operación.',
            '2. En cumplimiento del artículo 20.1 de la LAU (modificado por la Ley 12/2023), este documento NO puede emplearse para repercutir gastos de gestión inmobiliaria ni de formalización al inquilino en contratos de arrendamiento de vivienda habitual.',
            '3. La agencia emitirá factura oficial legalmente desglosada en el momento del cobro.',
          ],
        },
      ],
      signatures: [
        { role: 'El/La Cliente (conforme y acepto)', name: val(values, 'clienteNombre', 'Nombre y firma'), idLabel: val(values, 'clienteDni', 'DNI/NIE/CIF') },
        { role: 'Por La Agencia', name: val(values, 'agenciaNombre', 'Sello y firma'), idLabel: val(values, 'agenciaCif', 'CIF/NIF') },
      ],
      footerNotice:
        'Asegúrate de conservar copia firmada junto con la nota de encargo y la factura emitida.',
    };
  }

  if (templateId === 'entrega-llaves') {
    const llavesLines = (values.llavesDetalle || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return {
      templateId,
      title: 'ACTA DE ENTREGA DE LLAVES Y POSESIÓN',
      subtitle: 'Constancia de entrega inicial, inventario de copias y lecturas de contadores',
      legalBasis: 'Arts. 1462, 1554 y 1561 del Código Civil',
      referenceCode: makeRef('ENT-LLV', values.fechaActo),
      datePlaceLine: `En ${ciudad}, a ${formatDateEs(values.fechaActo)}.`,
      sections: [
        {
          heading: 'DATOS DEL INMUEBLE Y PARTES',
          paragraphs: [
            `Inmueble: ${val(values, 'inmuebleDireccion')}. Motivo: ${val(values, 'motivo', 'Inicio de contrato de alquiler de vivienda')}. Contrato asociado de fecha: ${formatDateEs(values.fechaContrato)}.`,
            `Entrega las llaves: ${val(values, 'entregaNombre')}, con DNI/NIE/CIF ${val(values, 'entregaDni')}.`,
            `Recibe las llaves: ${val(values, 'recibeNombre')}, con DNI/NIE/Pasaporte ${val(values, 'recibeDni')}.`,
          ],
        },
        {
          heading: 'RELACIÓN DE LLAVES Y MANDOS ENTREGADOS',
          paragraphs: ['En este acto se hace entrega efectiva y material de los siguientes elementos de acceso:'],
          bullets: llavesLines.length > 0 ? llavesLines : ['____ llaves de portal', '____ llaves de puerta principal', '____ llaves de buzón', '____ mandos de garaje'],
        },
        {
          heading: 'LECTURAS DE CONTADORES Y ESTADO INICIAL',
          table: {
            headers: ['Suministro', 'Lectura inicial / Identificación'],
            rows: [
              ['Electricidad (kWh / CUPS)', val(values, 'lecturaLuz', 'Pendiente de lectura')],
              ['Agua (m³)', val(values, 'lecturaAgua', 'Pendiente de lectura')],
              ['Gas (m³)', val(values, 'lecturaGas', 'No aplica / pendiente')],
            ],
          },
          paragraphs: [
            `Estado general verificado: ${val(values, 'estadoGeneral', 'Buen estado de uso y habitabilidad.')}.`,
            `Observaciones y reservas: ${val(values, 'observaciones', 'Ninguna incidencia detectada.')}`,
          ],
        },
      ],
      signatures: [
        { role: 'Entrega (Propietario / Agencia)', name: val(values, 'entregaNombre', 'Nombre y firma'), idLabel: val(values, 'entregaDni', 'DNI/NIE/CIF') },
        { role: 'Recibe (Inquilino / Comprador)', name: val(values, 'recibeNombre', 'Nombre y firma'), idLabel: val(values, 'recibeDni', 'DNI/NIE') },
      ],
      footerNotice:
        'Se recomienda acompañar este acta con fotografías fechadas de los contadores y de cada estancia.',
    };
  }

  if (templateId === 'devolucion-llaves') {
    const fianza = numVal(values, 'fianzaDepositada');
    const retencion = numVal(values, 'retenciones');
    const saldo = Math.max(0, fianza - retencion);
    const cierreText =
      values.tipoCierre === 'conforme'
        ? 'CONFORME SIN INCIDENCIAS: El arrendador declara recibir la vivienda en estado conforme al desgaste normal por el uso, sin nada que reclamar por daños físicos.'
        : values.tipoCierre === 'deducciones'
        ? 'CON LIQUIDACIÓN Y RETENCIONES PACTADAS: Ambas partes acuerdan aplicar los descuentos justificados que se detallan abajo sobre la fianza depositada.'
        : 'CON RESERVAS: Se dejan pendientes de liquidación exacta las facturas de suministros del último periodo o reparaciones a acreditar documentalmente mediante factura.';
    return {
      templateId,
      title: 'ACTA DE DEVOLUCIÓN DE LLAVES Y LIQUIDACIÓN DE FIANZA',
      subtitle: 'Finalización del arrendamiento, entrega de posesión y cierre económico',
      legalBasis: 'Art. 36.4 LAU (devolución en 30 días) · Art. 1561 Código Civil',
      referenceCode: makeRef('DEV-LLV', values.fechaActo),
      datePlaceLine: `En ${ciudad}, a ${formatDateEs(values.fechaActo)}.`,
      sections: [
        {
          heading: 'EXTINCIÓN DEL CONTRATO Y PARTES',
          paragraphs: [
            `Inmueble: ${val(values, 'inmuebleDireccion')}. Contrato que finaliza de fecha: ${formatDateEs(values.fechaContrato)}.`,
            `Arrendador/a (recibe las llaves): ${val(values, 'arrendadorNombre')}, DNI/NIE/CIF ${val(values, 'arrendadorDni')}.`,
            `Arrendatario/a (devuelve las llaves): ${val(values, 'arrendatarioNombre')}, DNI/NIE/Pasaporte ${val(values, 'arrendatarioDni')}.`,
            'Con la firma de este acta queda oficialmente extinguida la relación arrendaticia y devuelta la plena posesión del inmueble al arrendador.',
          ],
        },
        {
          heading: 'LLAVES DEVUELTAS Y LECTURAS FINALES',
          paragraphs: [`Llaves y mandos efectivamente recibidos: ${val(values, 'llavesDevueltas')}`],
          table: {
            headers: ['Suministro', 'Lectura final en entrega'],
            rows: [
              ['Electricidad (kWh)', val(values, 'lecturaLuz', 'Pendiente')],
              ['Agua (m³)', val(values, 'lecturaAgua', 'Pendiente')],
              ['Gas (m³)', val(values, 'lecturaGas', 'No aplica')],
            ],
          },
        },
        {
          heading: 'ESTADO DEL INMUEBLE Y LIQUIDACIÓN DE FIANZA',
          paragraphs: [cierreText],
          table: {
            headers: ['Concepto de liquidación', 'Importe'],
            rows: [
              ['Fianza y garantías adicionales depositadas', fianza > 0 ? euro(fianza) : '___________ €'],
              ['Retenciones / descuentos acreditados', retencion > 0 ? `- ${euro(retencion)}` : '0,00 €'],
              ['SALDO NETO A DEVOLVER AL ARRENDATARIO', fianza > 0 ? euro(saldo) : '___________ €'],
            ],
          },
        },
        {
          heading: 'PLAZO LEGAL Y CUENTA DE DEVOLUCIÓN',
          paragraphs: [
            `Detalle de retenciones o facturas pendientes: ${val(values, 'detalleRetenciones', 'Ninguna.')}`,
            `Conforme al artículo 36.4 de la LAU, el saldo de la fianza deberá reintegrarse en el plazo máximo de treinta (30) días naturales desde la fecha de este acta mediante transferencia a la cuenta IBAN ${val(values, 'ibanDevolucion')}, devengando el interés legal del dinero transcurrido dicho plazo sin restitución injustificada.`,
          ],
        },
      ],
      signatures: [
        { role: 'El/La Arrendador/a (recibe llaves)', name: val(values, 'arrendadorNombre', 'Nombre y firma'), idLabel: val(values, 'arrendadorDni', 'DNI/NIE/CIF') },
        { role: 'El/La Arrendatario/a (entrega llaves)', name: val(values, 'arrendatarioNombre', 'Nombre y firma'), idLabel: val(values, 'arrendatarioDni', 'DNI/NIE') },
      ],
      footerNotice:
        'Toda retención de fianza debe estar justificada mediante factura o presupuesto real de reparación o recibo de suministro pendiente.',
    };
  }

  // Solicitud de listado de documentos (5 checklists)
  const checklistGroup =
    CHECKLIST_GROUPS.find((g) => g.templateId === templateId) ?? CHECKLIST_GROUPS[0];
  return {
    templateId,
    title: `SOLICITUD DE DOCUMENTACIÓN — ${checklistGroup.shortTitle.toUpperCase()}`,
    subtitle: checklistGroup.title,
    legalBasis: 'Listado de verificación documental actualizado (España 2026/2027)',
    referenceCode: makeRef('DOC', values.fechaFirma),
    datePlaceLine,
    sections: [
      {
        heading: 'DATOS DEL EXPEDIENTE',
        paragraphs: [
          `De: ${val(values, 'solicitanteNombre')} (${val(values, 'solicitanteContacto')}).`,
          `Para: ${val(values, 'destinatarioNombre')}.`,
          `Inmueble / Expediente: ${val(values, 'inmuebleDireccion')}.`,
          `Plazo recomendado de entrega: ${formatDateEs(values.fechaLimite)}.`,
          'Agradecemos que nos haga llegar copia legible (PDF o fotografía completa sin recortes) de los documentos marcados en la siguiente lista:',
        ],
      },
      {
        heading: 'LISTADO DE DOCUMENTOS SOLICITADOS',
        paragraphs: [],
        table: {
          headers: ['Estado', 'Documento requerido', 'Carácter / Nota'],
          rows: checklistGroup.items.map((item) => [
            '[  ]',
            item.label,
            `${item.required ? 'Obligatorio' : 'Según caso'} · ${item.detail}`,
          ]),
        },
      },
      {
        heading: 'INSTRUCCIONES DE ENVÍO Y PROTECCIÓN DE DATOS',
        paragraphs: [
          val(values, 'notasExtra', 'Enviar en PDF legible o fotografía completa con buena iluminación.'),
          'Los documentos remitidos serán tratados con estricta confidencialidad conforme al RGPD (UE) 2016/679 y la LOPDGDD 3/2018, destinándose únicamente a la tramitación del expediente señalado.',
        ],
      },
    ],
    signatures: [
      { role: 'Solicitado por', name: val(values, 'solicitanteNombre', 'Responsable / Agencia'), idLabel: val(values, 'solicitanteContacto', 'Contacto') },
      { role: 'Recibí / Conforme', name: val(values, 'destinatarioNombre', 'Nombre y firma'), idLabel: 'Fecha: ____/____/202__' },
    ],
    footerNotice:
      'Puedes tachar u ocultar datos no necesarios en documentación bancaria o marcar copias con «Solo para estudio inmobiliario».',
  };
}

export function renderDocumentToPlainText(doc: GeneratedDocument): string {
  const lines: string[] = [];
  lines.push('='.repeat(70));
  lines.push(doc.title);
  lines.push(doc.subtitle);
  lines.push(`Ref.: ${doc.referenceCode} | Base: ${doc.legalBasis}`);
  lines.push(doc.datePlaceLine);
  lines.push('='.repeat(70));
  lines.push('');

  for (const sec of doc.sections) {
    lines.push(sec.heading);
    lines.push('-'.repeat(Math.min(60, sec.heading.length + 4)));
    for (const p of sec.paragraphs) {
      lines.push(p);
      lines.push('');
    }
    if (sec.bullets && sec.bullets.length > 0) {
      for (const b of sec.bullets) {
        lines.push(`• ${b}`);
      }
      lines.push('');
    }
    if (sec.table) {
      lines.push(sec.table.headers.join(' | '));
      for (const row of sec.table.rows) {
        lines.push(row.join(' | '));
      }
      lines.push('');
    }
  }

  lines.push('FIRMAS:');
  for (const sig of doc.signatures) {
    lines.push(`- ${sig.role}: ${sig.name} (${sig.idLabel}) __________________________`);
  }
  lines.push('');
  lines.push(`NOTA: ${doc.footerNotice}`);
  return lines.join('\n');
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderDocumentToHtml(doc: GeneratedDocument): string {
  const sectionsHtml = doc.sections
    .map((sec) => {
      const paras = sec.paragraphs
        .map((p) => `<p style="margin:0 0 10px 0;text-align:justify;line-height:1.58;">${escapeHtml(p)}</p>`)
        .join('');
      const bullets =
        sec.bullets && sec.bullets.length > 0
          ? `<ul style="margin:6px 0 12px 20px;padding:0;line-height:1.55;">${sec.bullets
              .map((b) => `<li style="margin-bottom:4px;">${escapeHtml(b)}</li>`)
              .join('')}</ul>`
          : '';
      const table = sec.table
        ? `<table style="width:100%;border-collapse:collapse;margin:10px 0 14px 0;font-size:12px;">
            <thead>
              <tr>${sec.table.headers
                .map(
                  (h) =>
                    `<th style="border:1px solid #cbd5e1;background:#f1f5f9;padding:7px 9px;text-align:left;color:#0f2342;">${escapeHtml(h)}</th>`
                )
                .join('')}</tr>
            </thead>
            <tbody>
              ${sec.table.rows
                .map(
                  (row) =>
                    `<tr>${row
                      .map(
                        (cell) =>
                          `<td style="border:1px solid #cbd5e1;padding:6px 9px;vertical-align:top;">${escapeHtml(cell)}</td>`
                      )
                      .join('')}</tr>`
                )
                .join('')}
            </tbody>
          </table>`
        : '';
      return `<section style="margin:18px 0;">
        <h2 style="font-size:13px;letter-spacing:0.04em;color:#0f2342;border-bottom:1.5px solid #0f2342;padding-bottom:4px;margin:0 0 10px 0;">${escapeHtml(sec.heading)}</h2>
        ${paras}${bullets}${table}
      </section>`;
    })
    .join('');

  const sigsHtml = doc.signatures
    .map(
      (sig) => `<div style="flex:1;min-width:200px;padding-top:10px;">
        <p style="font-size:11px;font-weight:700;color:#0f2342;margin:0 0 38px 0;text-transform:uppercase;">${escapeHtml(sig.role)}</p>
        <div style="border-top:1px solid #334155;padding-top:5px;">
          <p style="font-size:12px;font-weight:600;margin:0;color:#0f172a;">${escapeHtml(sig.name)}</p>
          <p style="font-size:11px;margin:2px 0 0 0;color:#475569;">${escapeHtml(sig.idLabel)}</p>
        </div>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(doc.title)}</title>
</head>
<body style="font-family:Georgia,'Times New Roman',serif;color:#1e293b;background:#ffffff;margin:0;padding:28px 34px;font-size:13px;">
  <header style="border-bottom:2px solid #0f2342;padding-bottom:14px;margin-bottom:18px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
      <div>
        <h1 style="margin:0;font-size:19px;color:#0f2342;line-height:1.25;">${escapeHtml(doc.title)}</h1>
        <p style="margin:4px 0 0 0;font-size:12px;color:#475569;">${escapeHtml(doc.subtitle)}</p>
      </div>
      <div style="text-align:right;font-family:monospace;font-size:11px;color:#334155;">
        <div><strong>Ref.:</strong> ${escapeHtml(doc.referenceCode)}</div>
        <div>${escapeHtml(doc.legalBasis)}</div>
      </div>
    </div>
    <p style="margin:12px 0 0 0;font-size:12.5px;font-weight:600;color:#0f2342;">${escapeHtml(doc.datePlaceLine)}</p>
  </header>
  ${sectionsHtml}
  <div style="display:flex;gap:32px;flex-wrap:wrap;margin-top:28px;page-break-inside:avoid;">
    ${sigsHtml}
  </div>
  <footer style="margin-top:26px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:10.5px;color:#64748b;line-height:1.45;">
    ${escapeHtml(doc.footerNotice)}
  </footer>
</body>
</html>`;
}
