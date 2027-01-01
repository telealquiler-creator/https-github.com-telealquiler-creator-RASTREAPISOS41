import type {
  ChecklistGroupDef,
  ChecklistOperationId,
  DocumentCategoryId,
  OperationKind,
} from './contractsTypes';

export const DOCUMENT_CATEGORIES: Array<{
  id: DocumentCategoryId;
  label: string;
  shortLabel: string;
  badgeClass: string;
}> = [
  { id: 'escrituras', label: 'Escrituras y títulos', shortLabel: 'Escrituras', badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { id: 'nota_simple', label: 'Nota simple y Registro', shortLabel: 'Nota simple', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  { id: 'ibi_catastro', label: 'IBI / Contribución y Catastro', shortLabel: 'IBI / Catastro', badgeClass: 'bg-amber-50 text-amber-900 border-amber-200' },
  { id: 'nominas_solvencia', label: 'Nóminas, IRPF y solvencia', shortLabel: 'Nóminas / Solv.', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { id: 'contratos_arras', label: 'Contratos, encargos y arras', shortLabel: 'Contratos', badgeClass: 'bg-[#0f2342]/10 text-[#0f2342] border-[#0f2342]/20' },
  { id: 'cee_tecnicos', label: 'CEE, cédula, ITE y planos', shortLabel: 'CEE / Técnicos', badgeClass: 'bg-teal-50 text-teal-800 border-teal-200' },
  { id: 'comunidad_suministros', label: 'Comunidad y suministros', shortLabel: 'Comunidad / Luz', badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
  { id: 'hipoteca_banca', label: 'Hipoteca, tasación y banca', shortLabel: 'Hipoteca / Banca', badgeClass: 'bg-violet-50 text-violet-800 border-violet-200' },
  { id: 'identificacion', label: 'Identificación (DNI / NIE / Poder)', shortLabel: 'DNI / NIE', badgeClass: 'bg-slate-100 text-slate-800 border-slate-200' },
  { id: 'fianza_pagos', label: 'Fianza, llaves y justificantes de pago', shortLabel: 'Fianza / Pagos', badgeClass: 'bg-orange-50 text-orange-800 border-orange-200' },
  { id: 'impuestos_hacienda', label: 'Impuestos y Hacienda (ITP, Plusvalía)', shortLabel: 'Impuestos', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
  { id: 'otros', label: 'Otros documentos', shortLabel: 'Otros', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
];

export const OPERATION_LABELS: Record<OperationKind, string> = {
  venta: 'Venta',
  compra: 'Compra',
  alquiler_vivienda: 'Alquiler vivienda',
  alquiler_habitacion: 'Alquiler habitación',
  hipoteca: 'Solicitud hipoteca',
  gestion_agencia: 'Gestión agencia',
  otro: 'Otro expediente',
};

export const CHECKLIST_GROUPS: ChecklistGroupDef[] = [
  {
    id: 'venta',
    title: 'Documentación para vender una vivienda',
    shortTitle: 'Venta',
    subtitle: 'Expediente completo exigible al propietario para comercializar, firmar arras y escriturar ante notario sin sorpresas.',
    templateId: 'solicitud-docs-venta',
    items: [
      { id: 'v-dni', label: 'DNI, NIE / TIE o Pasaporte en vigor de todos los titulares', who: 'propietario', required: true, category: 'identificacion', detail: 'Imprescindible que no esté caducado en la fecha de firma.' },
      { id: 'v-escritura', label: 'Escritura pública de propiedad (título de adquisición)', who: 'propietario', required: true, category: 'escrituras', detail: 'Compraventa, herencia o donación inscrita en el Registro.' },
      { id: 'v-nota-simple', label: 'Nota simple informativa actualizada (< 30–90 días)', who: 'propietario', required: true, category: 'nota_simple', detail: 'Confirma titularidad, cargas, embargos o afecciones VPO.' },
      { id: 'v-cee', label: 'Certificado de Eficiencia Energética (CEE) registrado', who: 'propietario', required: true, category: 'cee_tecnicos', detail: 'Obligatorio desde la publicación del anuncio (RD 390/2021).' },
      { id: 'v-ibi', label: 'Último recibo del IBI pagado (y últimos 4 si es posible)', who: 'propietario', required: true, category: 'ibi_catastro', detail: 'Incluye la referencia catastral y prueba estar al corriente.' },
      { id: 'v-comunidad', label: 'Certificado de estar al corriente de comunidad y derramas', who: 'propietario', required: true, category: 'comunidad_suministros', detail: 'Firmado por secretario/administrador con V.º B.º del presidente.' },
      { id: 'v-cedula', label: 'Cédula de habitabilidad o Licencia de ocupación vigente', who: 'propietario', required: true, category: 'cee_tecnicos', detail: 'Exigible en CCAA como Cataluña, Baleares, Comunitat Valenciana, etc.' },
      { id: 'v-ite', label: 'ITE / IEE favorable (si el edificio supera antigüedad municipal)', who: 'propietario', required: false, category: 'cee_tecnicos', detail: 'Indispensable comprobar posibles derramas por rehabilitación.' },
      { id: 'v-suministros', label: 'Últimas facturas de luz, agua y gas (con CUPS)', who: 'propietario', required: false, category: 'comunidad_suministros', detail: 'Facilita el cambio de titularidad el día de escritura.' },
      { id: 'v-hipoteca-saldo', label: 'Certificado de saldo pendiente / cancelación registral si hay hipoteca', who: 'propietario', required: false, category: 'hipoteca_banca', detail: 'Necesario si existe carga viva o hipoteca pagada pendiente de cancelar.' },
      { id: 'v-planos', label: 'Plano acotado y estatutos de la comunidad', who: 'propietario', required: false, category: 'cee_tecnicos', detail: 'Aporta transparencia sobre uso de terrazas, cuotas y restricciones.' },
      { id: 'v-encargo', label: 'Nota de encargo de venta firmada (si interviene agencia)', who: 'agencia', required: true, category: 'contratos_arras', detail: 'Obligatoria por escrito antes de anunciar en varias CCAA.' },
    ],
  },
  {
    id: 'compra',
    title: 'Documentación para comprar una vivienda',
    shortTitle: 'Compra',
    subtitle: 'Documentos que debes aportar como comprador y verificaciones obligatorias antes de entregar arras y firmar escritura.',
    templateId: 'solicitud-docs-compra',
    items: [
      { id: 'c-dni', label: 'DNI, NIE / TIE o Pasaporte en vigor de todos los compradores', who: 'comprador', required: true, category: 'identificacion', detail: 'Los extranjeros no residentes requieren NIE para escriturar.' },
      { id: 'c-fondos', label: 'Justificante de medios de pago y origen de fondos (PBC)', who: 'comprador', required: true, category: 'fianza_pagos', detail: 'Copia de transferencias, cheque bancario y extractos (Ley 10/2010).' },
      { id: 'c-nota-simple', label: 'Revisión de Nota Simple actualizada de la finca', who: 'propietario', required: true, category: 'nota_simple', detail: 'No entregues arras sin comprobar cargas, embargos ni VPO.' },
      { id: 'c-valor-ref', label: 'Consulta del Valor de Referencia de Catastro', who: 'comprador', required: true, category: 'ibi_catastro', detail: 'Determina la base mínima de tributación del ITP (Modelo 600).' },
      { id: 'c-arras', label: 'Contrato de arras (preferiblemente penitenciales ex art. 1454 CC)', who: 'comprador', required: true, category: 'contratos_arras', detail: 'Incluir cláusula de financiación si dependes de hipoteca.' },
      { id: 'c-cee', label: 'Etiqueta y PDF oficial del Certificado Energético (CEE)', who: 'propietario', required: true, category: 'cee_tecnicos', detail: 'Se adjunta en escritura pública.' },
      { id: 'c-comunidad', label: 'Certificado de comunidad + consulta de últimas actas', who: 'propietario', required: true, category: 'comunidad_suministros', detail: 'Detecta derramas futuras aprobadas o en presupuesto.' },
      { id: 'c-ibi', label: 'Recibos de IBI e inexistencia de deudas urbanísticas', who: 'propietario', required: true, category: 'ibi_catastro', detail: 'Pactar por escrito si se prorratea el año en curso.' },
      { id: 'c-tasacion', label: 'Tasación homologada ECO (si necesitas hipoteca)', who: 'comprador', required: false, category: 'hipoteca_banca', detail: 'Validez 6 meses; permite conocer la financiación real.' },
      { id: 'c-fein', label: 'FEIN, FiAE y acta notarial previa de transparencia (LCCI)', who: 'banco', required: false, category: 'hipoteca_banca', detail: 'Mínimo 10 días antes de la firma (14 en Cataluña).' },
      { id: 'c-impuestos', label: 'Autoliquidación de ITP (Mod. 600) o IVA+AJD en obra nueva', who: 'comprador', required: true, category: 'impuestos_hacienda', detail: 'Plazo habitual 30 días hábiles desde la escritura.' },
    ],
  },
  {
    id: 'alquiler_vivienda',
    title: 'Documentación para alquiler de vivienda habitual (LAU)',
    shortTitle: 'Alquiler vivienda',
    subtitle: 'Checklist completo para propietario e inquilino conforme a la LAU y la Ley 12/2023 vigente en 2026/2027.',
    templateId: 'solicitud-docs-alquiler-vivienda',
    items: [
      { id: 'av-dni-inq', label: 'DNI, NIE / TIE o Pasaporte en vigor de todos los inquilinos y avalistas', who: 'inquilino', required: true, category: 'identificacion', detail: 'Todos los mayores de edad residentes suelen figurar en el contrato.' },
      { id: 'av-nominas', label: '3 últimas nóminas o justificante de pensión / ingresos estables', who: 'inquilino', required: true, category: 'nominas_solvencia', detail: 'Permite acreditar ratio de esfuerzo recomendado (≤ 35 %).' },
      { id: 'av-contrato-lab', label: 'Contrato de trabajo en vigor / vida laboral actualizada', who: 'inquilino', required: true, category: 'nominas_solvencia', detail: 'Confirma antigüedad y modalidad contractual.' },
      { id: 'av-autonomo', label: 'IRPF y modelos trimestrales 130/303 (si eres autónomo)', who: 'inquilino', required: false, category: 'nominas_solvencia', detail: 'Sustituye a las nóminas para acreditar solvencia neta.' },
      { id: 'av-cert-solv', label: 'Certificado de solvencia / estudio seguro de impago (opcional)', who: 'inquilino', required: false, category: 'nominas_solvencia', detail: 'Acelera la aprobación frente a propietarios particulares.' },
      { id: 'av-prop-tit', label: 'Acreditación de titularidad (Nota simple / Escritura / IBI)', who: 'propietario', required: true, category: 'nota_simple', detail: 'Evita fraudes de falsos propietarios.' },
      { id: 'av-cee', label: 'Certificado de Eficiencia Energética (CEE) registrado', who: 'propietario', required: true, category: 'cee_tecnicos', detail: 'Obligatorio entregar copia junto al contrato.' },
      { id: 'av-cedula', label: 'Cédula de habitabilidad / LPO (si es exigible en la CCAA)', who: 'propietario', required: false, category: 'cee_tecnicos', detail: 'Permite contratar y cambiar titularidad de suministros.' },
      { id: 'av-contrato', label: 'Contrato de alquiler de vivienda habitual 2026/2027 firmado', who: 'propietario', required: true, category: 'contratos_arras', detail: 'Con cláusula IRAV / límite 2 %, fianza 1 mes y sin gastos de agencia al inquilino.' },
      { id: 'av-inventario', label: 'Anexo de inventario y acta de entrega de llaves con contadores', who: 'propietario', required: true, category: 'fianza_pagos', detail: 'Incluye fotos fechadas de muebles, electrodomésticos y contadores.' },
      { id: 'av-fianza', label: 'Justificante de ingreso y depósito autonómico de fianza (1 mes)', who: 'propietario', required: true, category: 'fianza_pagos', detail: 'IVIMA, INCASÒL, AVRA, GVA u organismo correspondiente.' },
      { id: 'av-suministros', label: 'Últimas facturas de agua, luz y gas para cambio de titular', who: 'propietario', required: false, category: 'comunidad_suministros', detail: 'Con números de CUPS y póliza.' },
    ],
  },
  {
    id: 'alquiler_habitacion',
    title: 'Documentación para alquiler de habitación',
    shortTitle: 'Alquiler habitación',
    subtitle: 'Requisitos esenciales para compartir vivienda de forma segura bajo el Código Civil y normas claras de convivencia.',
    templateId: 'solicitud-docs-alquiler-habitacion',
    items: [
      { id: 'ah-dni', label: 'DNI, NIE / TIE o Pasaporte en vigor del arrendatario y propietario', who: 'inquilino', required: true, category: 'identificacion', detail: 'Identificación completa de ambas partes.' },
      { id: 'ah-solvencia', label: 'Justificante de ingresos, contrato, matrícula de estudios o aval familiar', who: 'inquilino', required: true, category: 'nominas_solvencia', detail: 'Adecuado al perfil (estudiante, trabajador desplazado, joven profesional).' },
      { id: 'ah-permiso', label: 'Acreditación de propiedad o permiso escrito de subarriendo (art. 8.2 LAU)', who: 'propietario', required: true, category: 'escrituras', detail: 'Crítico si quien alquila la habitación es otro inquilino.' },
      { id: 'ah-contrato', label: 'Contrato de arrendamiento de habitación con plano y zonas comunes', who: 'propietario', required: true, category: 'contratos_arras', detail: 'Especifica habitación privada, zonas compartidas y reparto de gastos.' },
      { id: 'ah-normas', label: 'Normas de convivencia anexas (limpieza, visitas, ruido, mascotas)', who: 'propietario', required: true, category: 'contratos_arras', detail: 'Firmadas junto al contrato para evitar conflictos.' },
      { id: 'ah-inventario', label: 'Inventario de la habitación y acta de entrega de llaves', who: 'propietario', required: true, category: 'fianza_pagos', detail: 'Cama, escritorio, armario, llave de puerta y copia de portal.' },
      { id: 'ah-fianza', label: 'Recibo de fianza entregada (transferencia con concepto)', who: 'inquilino', required: true, category: 'fianza_pagos', detail: 'Evitar pagos en efectivo sin recibo firmado.' },
      { id: 'ah-suministros', label: 'Copia de facturas de suministros / internet si se prorratean', who: 'propietario', required: false, category: 'comunidad_suministros', detail: 'Aclara importes medios mensuales o cuota fija.' },
    ],
  },
  {
    id: 'hipoteca',
    title: 'Documentación para solicitar una hipoteca',
    shortTitle: 'Hipoteca',
    subtitle: 'Expediente completo que solicitan las entidades bancarias en España (asalariado, autónomo o funcionario) y el inmueble a financiar.',
    templateId: 'solicitud-docs-hipoteca',
    items: [
      { id: 'h-dni', label: 'DNI, NIE / TIE o Pasaporte en vigor de todos los titulares', who: 'solicitante', required: true, category: 'identificacion', detail: 'Incluir régimen matrimonial / capitulaciones si procede.' },
      { id: 'h-vida-lab', label: 'Informe de vida laboral actualizado (Seguridad Social)', who: 'solicitante', required: true, category: 'nominas_solvencia', detail: 'Descargable en el portal Importass.' },
      { id: 'h-nominas', label: '3 últimas nóminas + contrato laboral (o 6 si hay variables)', who: 'solicitante', required: true, category: 'nominas_solvencia', detail: 'Para asalariados y funcionarios (adjuntar certificado de antigüedad).' },
      { id: 'h-irpf', label: 'Última Declaración de la Renta (IRPF) completa (2 años si autónomo)', who: 'solicitante', required: true, category: 'nominas_solvencia', detail: 'PDF oficial con CSV de verificación AEAT.' },
      { id: 'h-autonomo', label: 'Autónomos: Mod. 130/131, Mod. 303, resumen 390 y certificados AEAT/SS', who: 'solicitante', required: false, category: 'nominas_solvencia', detail: 'Acredita solvencia neta del negocio en el año en curso.' },
      { id: 'h-extractos', label: 'Extractos bancarios de los últimos 3–6 meses', who: 'solicitante', required: true, category: 'hipoteca_banca', detail: 'Muestra capacidad de ahorro, gastos recurrentes y ausencia de descubiertos.' },
      { id: 'h-ahorros', label: 'Justificante de ahorros aportados para entrada (20 %) y gastos (~10 %)', who: 'solicitante', required: true, category: 'fianza_pagos', detail: 'Certificado de saldo, fondos o donación familiar.' },
      { id: 'h-deudas', label: 'Recibos de otros préstamos, coches o tarjetas (+ auditoría CIRBE)', who: 'solicitante', required: true, category: 'hipoteca_banca', detail: 'El banco consulta obligatoriamente la CIRBE del Banco de España.' },
      { id: 'h-arras', label: 'Contrato de arras o reserva firmado', who: 'solicitante', required: true, category: 'contratos_arras', detail: 'Con el precio definitivo y plazo límite de escritura.' },
      { id: 'h-nota-simple', label: 'Nota simple actualizada y último recibo de IBI de la vivienda', who: 'propietario', required: true, category: 'nota_simple', detail: 'Confirma cargas y referencia catastral.' },
      { id: 'h-tasacion', label: 'Tasación homologada Orden ECO/805/2003', who: 'banco', required: true, category: 'hipoteca_banca', detail: 'Emitida por sociedad homologada por el Banco de España.' },
      { id: 'h-fein', label: 'Revisión y firma de FEIN, FiAE y acta notarial previa (LCCI)', who: 'banco', required: true, category: 'hipoteca_banca', detail: 'Mínimo 10 días naturales de reflexión antes de la firma.' },
    ],
  },
];

export function suggestDocumentCategory(fileName: string): DocumentCategoryId {
  const name = fileName.toLowerCase();
  if (/escritura|titulo|título|herencia|divisi[oó]n/.test(name)) return 'escrituras';
  if (/nota[ _-]?simple|registro|registral/.test(name)) return 'nota_simple';
  if (/ibi|contribuci[oó]n|catastro|catastral|referencia/.test(name)) return 'ibi_catastro';
  if (/n[oó]mina|nomina|irpf|renta|vida[ _-]?laboral|solvencia|modelo[ _-]?130|modelo[ _-]?303|modelo[ _-]?390|contrato[ _-]?trabajo/.test(name)) {
    return 'nominas_solvencia';
  }
  if (/cee|energ[eé]tic|c[eé]dula|cedula|habitabilidad|lpo|ite\b|iee\b|plano|bolet[ií]n|cie\b/.test(name)) {
    return 'cee_tecnicos';
  }
  if (/comunidad|derrama|acta|estatuto|luz|agua|gas|internet|suministro|cups/.test(name)) {
    return 'comunidad_suministros';
  }
  if (/hipoteca|fein|fiae|tasaci[oó]n|tasacion|cirbe|banco|extracto|pr[eé]stamo/.test(name)) {
    return 'hipoteca_banca';
  }
  if (/dni|nie|tie|pasaporte|poder[ _-]?notarial/.test(name)) return 'identificacion';
  if (/fianza|ivima|incasol|incasòl|avra|llave|recibo|transferencia|cheque|justificante|pago/.test(name)) {
    return 'fianza_pagos';
  }
  if (/itp|ajd|iva|plusval|modelo[ _-]?600|modelo[ _-]?210|modelo[ _-]?211|hacienda|aeat/.test(name)) {
    return 'impuestos_hacienda';
  }
  if (/contrato|arras|encargo|visita|honorario|reserva|opci[oó]n|anexo|inventario|desistimiento/.test(name)) {
    return 'contratos_arras';
  }
  return 'otros';
}

export function computeChecklistProgress(
  group: ChecklistGroupDef,
  checkedIds: Record<string, boolean>
): { completed: number; total: number; requiredDone: number; requiredTotal: number; percent: number } {
  const total = group.items.length;
  const completed = group.items.filter((i) => Boolean(checkedIds[i.id])).length;
  const requiredItems = group.items.filter((i) => i.required);
  const requiredDone = requiredItems.filter((i) => Boolean(checkedIds[i.id])).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return {
    completed,
    total,
    requiredDone,
    requiredTotal: requiredItems.length,
    percent,
  };
}

export function getExpectedCategoriesForOperation(operation: OperationKind): DocumentCategoryId[] {
  switch (operation) {
    case 'venta':
      return ['identificacion', 'escrituras', 'nota_simple', 'ibi_catastro', 'cee_tecnicos', 'comunidad_suministros', 'contratos_arras'];
    case 'compra':
      return ['identificacion', 'nota_simple', 'ibi_catastro', 'contratos_arras', 'fianza_pagos', 'impuestos_hacienda'];
    case 'alquiler_vivienda':
      return ['identificacion', 'nominas_solvencia', 'nota_simple', 'cee_tecnicos', 'contratos_arras', 'fianza_pagos'];
    case 'alquiler_habitacion':
      return ['identificacion', 'nominas_solvencia', 'contratos_arras', 'fianza_pagos'];
    case 'hipoteca':
      return ['identificacion', 'nominas_solvencia', 'hipoteca_banca', 'nota_simple', 'contratos_arras', 'fianza_pagos'];
    case 'gestion_agencia':
      return ['identificacion', 'contratos_arras', 'nota_simple', 'cee_tecnicos'];
    default:
      return ['identificacion', 'contratos_arras'];
  }
}

export function computeExpedienteMissingCategories(
  operation: OperationKind,
  presentCategories: DocumentCategoryId[]
): DocumentCategoryId[] {
  const expected = getExpectedCategoriesForOperation(operation);
  const presentSet = new Set(presentCategories);
  return expected.filter((cat) => !presentSet.has(cat));
}

export function getCategoryMeta(id: DocumentCategoryId) {
  return DOCUMENT_CATEGORIES.find((c) => c.id === id) ?? DOCUMENT_CATEGORIES[DOCUMENT_CATEGORIES.length - 1];
}
