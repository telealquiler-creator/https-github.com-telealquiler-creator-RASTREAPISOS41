export type ProcedureCategory =
  | 'alquiler'
  | 'compra'
  | 'financiacion'
  | 'documentacion';

export type ProcedureStatus = 'pendiente' | 'en-curso' | 'completado';

export interface ProcedureTemplate {
  id: string;
  title: string;
  category: ProcedureCategory;
  shortDesc: string;
  estimatedTime: string;
  costHint: string;
  steps: string[];
  linkedView?: 'certificado' | 'faq' | 'asesoria-ia';
}

export interface UserProcedureRecord {
  id: string;
  templateId: string | null;
  title: string;
  category: ProcedureCategory;
  status: ProcedureStatus;
  listingRef?: string;
  notes: string;
  steps: Array<{ id: string; label: string; done: boolean }>;
  createdAt: string;
  updatedAt: string;
}

export const PROCEDURE_CATEGORY_LABELS: Record<ProcedureCategory, string> = {
  alquiler: 'Alquiler',
  compra: 'Compra / Venta',
  financiacion: 'Hipoteca y gastos',
  documentacion: 'Documentación',
};

export const PROCEDURE_STATUS_LABELS: Record<ProcedureStatus, string> = {
  pendiente: 'Pendiente',
  'en-curso': 'En curso',
  completado: 'Completado',
};

export const PROCEDURE_TEMPLATES: ReadonlyArray<ProcedureTemplate> = [
  {
    id: 'contrato-arrendamiento',
    title: 'Contrato de arrendamiento y depósito de fianza',
    category: 'alquiler',
    shortDesc:
      'Revisión de cláusulas LAU, firma entre particular e inquilino y depósito obligatorio de fianza.',
    estimatedTime: '1–3 días',
    costHint: 'Fianza legal: 1 mes vivienda / 2 meses otros usos',
    steps: [
      'Verificar identidad y titularidad del propietario (DNI/NIE y recibo IBI o nota simple).',
      'Revisar duración, actualización de renta, gastos de comunidad e IBI en el borrador.',
      'Adjuntar inventario fotográfico del estado de muebles y electrodomésticos.',
      'Comprobar certificado de eficiencia energética del inmueble.',
      'Firmar contrato, pagar fianza por transferencia bancaria y guardar resguardo del organismo autonómico.',
    ],
  },
  {
    id: 'cambio-suministros',
    title: 'Cambio de titularidad de suministros',
    category: 'alquiler',
    shortDesc:
      'Traspaso o alta de luz, agua, gas e internet tras entrar en la vivienda o cerrar la compraventa.',
    estimatedTime: '2–7 días',
    costHint: 'Gratis (salvo derechos de alta si está dado de baja)',
    steps: [
      'Anotar lecturas reales de contador de luz, agua y gas el día de entrega de llaves.',
      'Recopilar código CUPS y última factura de cada suministro.',
      'Solicitar cambio de titularidad a las comercializadoras.',
      'Confirmar domiciliación bancaria y tarifa contratada.',
    ],
  },
  {
    id: 'certificado-solvencia-pack',
    title: 'Dossier y Certificado de Solvencia',
    category: 'alquiler',
    shortDesc:
      'Prepara tu carpeta de documentación lista para destacar frente a otros candidatos.',
    estimatedTime: '15–30 min',
    costHint: 'Gratuito',
    steps: [
      'Generar tu Certificado de Solvencia en RastreaPisos.',
      'Reunir últimas 3 nóminas o declaración de la renta/modelo trimestral.',
      'Preparar contrato laboral o justificante de ingresos estables.',
      'Tener copia de DNI/NIE lista en PDF.',
    ],
    linkedView: 'certificado',
  },
  {
    id: 'nota-simple-registro',
    title: 'Nota simple en el Registro de la Propiedad',
    category: 'documentacion',
    shortDesc:
      'Comprueba quién es el propietario real, si hay cargas, hipotecas, embargos o usufructos.',
    estimatedTime: '24–48 h',
    costHint: '≈ 9–12 € (sede Registradores)',
    steps: [
      'Solicitar referencia catastral o dirección exacta y nombre del titular.',
      'Pedir la nota simple informativa en la web del Colegio de Registradores.',
      'Comprobar titularidad al 100 % y ausencia de cargas o embargos vigentes.',
    ],
  },
  {
    id: 'contrato-arras',
    title: 'Reserva y contrato de arras penitenciales',
    category: 'compra',
    shortDesc:
      'Bloquea la vivienda acordando precio, plazo de escritura y señal antes de ir a notaría.',
    estimatedTime: '2–5 días',
    costHint: 'Señal habitual: 5 %–10 % del precio',
    steps: [
      'Confirmar nota simple libre de cargas y situación al corriente de comunidad e IBI.',
      'Definir importe de arras, fecha límite de escritura y reparto de gastos.',
      'Revisar si procede cláusula condicionada a concesión de hipoteca.',
      'Realizar pago por transferencia bancaria identificable y conservar justificante.',
    ],
  },
  {
    id: 'escritura-itp-registro',
    title: 'Escritura pública, ITP/AJD y Registro',
    category: 'compra',
    shortDesc:
      'Firma en notaría, liquidación de impuestos autonómicos e inscripción de la compraventa.',
    estimatedTime: '15–45 días',
    costHint: 'Varía por CCAA (generalmente 7 %–12 % sobre el precio)',
    steps: [
      'Elegir notaría y entregar borrador con antelación.',
      'Comprobar certificado de eficiencia energética, cédula (si aplica) y certificado de deuda cero de la comunidad.',
      'Firmar escritura de compraventa y entregar copia autorizada.',
      'Liquidar ITP (segunda mano) o IVA + AJD (obra nueva) en plazo de 30 días.',
      'Presentar escritura e impuesto liquidado en el Registro de la Propiedad.',
    ],
  },
  {
    id: 'hipoteca-fein',
    title: 'Solicitud de hipoteca, tasación y FEIN',
    category: 'financiacion',
    shortDesc:
      'Comparación de ofertas bancarias, tasación oficial, acta de transparencia y firma.',
    estimatedTime: '3–6 semanas',
    costHint: 'Tasación ≈ 250–450 €',
    steps: [
      'Calcular cuota máxima recomendada (no superar ~35 % de ingresos netos).',
      'Solicitar al menos 3 propuestas vinculantes (fija, mixta o variable).',
      'Encargar tasación homologada por Banco de España.',
      'Revisar FEIN y FiAE y acudir al acta de transparencia notarial (10 días antes).',
    ],
  },
  {
    id: 'seguro-hogar-impago',
    title: 'Seguro de hogar e inventario de entrega',
    category: 'documentacion',
    shortDesc:
      'Protege continente y contenido o contrata seguro de responsabilidad civil de inquilino.',
    estimatedTime: '1 día',
    costHint: 'Desde ≈ 90–250 €/año según capital',
    steps: [
      'Comparar coberturas de daños por agua, responsabilidad civil y cerrajería.',
      'Revisar franquicias y si el piso requiere seguro de inquilino en el contrato.',
      'Guardar póliza y recibo junto con la copia del contrato.',
    ],
  },
];

export const CCAA_ITP_RATES: ReadonlyArray<{ code: string; label: string; itpPct: number }> = [
  { code: 'madrid', label: 'Madrid (6 %)', itpPct: 6 },
  { code: 'andalucia', label: 'Andalucía (7 %)', itpPct: 7 },
  { code: 'canarias', label: 'Canarias (6,5 %)', itpPct: 6.5 },
  { code: 'pais-vasco', label: 'País Vasco (4 %)', itpPct: 4 },
  { code: 'navarra', label: 'Navarra (6 %)', itpPct: 6 },
  { code: 'cataluna', label: 'Cataluña (10 %)', itpPct: 10 },
  { code: 'valencia', label: 'C. Valenciana (10 %)', itpPct: 10 },
  { code: 'galicia', label: 'Galicia (8 %)', itpPct: 8 },
  { code: 'castilla-leon', label: 'Castilla y León (8 %)', itpPct: 8 },
  { code: 'castilla-mancha', label: 'Castilla-La Mancha (9 %)', itpPct: 9 },
  { code: 'aragon', label: 'Aragón (8 %)', itpPct: 8 },
  { code: 'murcia', label: 'Murcia (8 %)', itpPct: 8 },
  { code: 'baleares', label: 'Baleares (8 %)', itpPct: 8 },
  { code: 'asturias', label: 'Asturias (8 %)', itpPct: 8 },
  { code: 'extremadura', label: 'Extremadura (8 %)', itpPct: 8 },
  { code: 'cantabria', label: 'Cantabria (10 %)', itpPct: 10 },
  { code: 'rioja', label: 'La Rioja (7 %)', itpPct: 7 },
];

export function calculateRentalMoveInEstimate(input: {
  monthlyRent: number;
  depositMonths?: number;
  additionalGuaranteeMonths?: number;
}) {
  const rent = Math.max(0, Number.isFinite(input.monthlyRent) ? input.monthlyRent : 0);
  const depositMonths = Math.max(0, input.depositMonths ?? 1);
  const extraMonths = Math.max(0, input.additionalGuaranteeMonths ?? 0);
  const firstMonth = rent;
  const legalDeposit = rent * depositMonths;
  const extraGuarantee = rent * extraMonths;
  return {
    firstMonth,
    legalDeposit,
    extraGuarantee,
    totalMoveIn: firstMonth + legalDeposit + extraGuarantee,
  };
}

export function calculatePurchaseCostsEstimate(input: {
  price: number;
  itpPct: number;
  isNewBuild?: boolean;
}) {
  const price = Math.max(0, Number.isFinite(input.price) ? input.price : 0);
  const taxRate = input.isNewBuild ? 10 : Math.max(0, input.itpPct);
  const mainTax = Math.round((price * taxRate) / 100);
  const ajdTax = input.isNewBuild ? Math.round(price * 0.012) : 0;
  const notaryEstimate = price > 0 ? Math.round(Math.min(1800, Math.max(600, price * 0.0045))) : 0;
  const registryEstimate = price > 0 ? Math.round(Math.min(1100, Math.max(350, price * 0.0025))) : 0;
  const agencyGestoriaEstimate = price > 0 ? 350 : 0;
  const totalTaxesAndFees =
    mainTax + ajdTax + notaryEstimate + registryEstimate + agencyGestoriaEstimate;
  return {
    mainTax,
    ajdTax,
    notaryEstimate,
    registryEstimate,
    agencyGestoriaEstimate,
    totalTaxesAndFees,
    totalNeeded: price + totalTaxesAndFees,
  };
}

const STORAGE_PREFIX = 'rastreapisos_tramites_v1:';

export function getProceduresStorageKey(userId?: string | null): string {
  return `${STORAGE_PREFIX}${(userId || '').trim() || 'guest'}`;
}

export function loadUserProcedures(userId?: string | null): UserProcedureRecord[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(getProceduresStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is UserProcedureRecord =>
        Boolean(item && typeof item.id === 'string' && typeof item.title === 'string' && Array.isArray(item.steps))
    );
  } catch {
    return [];
  }
}

export function saveUserProcedures(
  userId: string | null | undefined,
  records: readonly UserProcedureRecord[]
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(getProceduresStorageKey(userId), JSON.stringify(records));
  } catch {
    // ignore storage errors
  }
}

export function createProcedureFromTemplate(
  template: ProcedureTemplate,
  listingRef?: string
): UserProcedureRecord {
  const now = new Date().toISOString();
  return {
    id: `proc-${template.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    templateId: template.id,
    title: template.title,
    category: template.category,
    status: 'en-curso',
    listingRef: listingRef?.trim() || undefined,
    notes: '',
    steps: template.steps.map((label, idx) => ({
      id: `s-${idx}-${Date.now()}`,
      label,
      done: false,
    })),
    createdAt: now,
    updatedAt: now,
  };
}

export function createCustomProcedure(input: {
  title: string;
  category: ProcedureCategory;
  listingRef?: string;
  notes?: string;
}): UserProcedureRecord {
  const now = new Date().toISOString();
  return {
    id: `proc-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    templateId: null,
    title: input.title.trim(),
    category: input.category,
    status: 'pendiente',
    listingRef: input.listingRef?.trim() || undefined,
    notes: (input.notes || '').trim(),
    steps: [
      { id: `s-0-${Date.now()}`, label: 'Preparar documentación necesaria', done: false },
      { id: `s-1-${Date.now()}`, label: 'Realizar gestión o presentación', done: false },
      { id: `s-2-${Date.now()}`, label: 'Guardar justificante / confirmación', done: false },
    ],
    createdAt: now,
    updatedAt: now,
  };
}
