export type FastSalePlanId = 'exclusiva' | 'sin-exclusiva';

export interface FastSalePlan {
  id: FastSalePlanId;
  name: string;
  shortName: string;
  feeExVat: number;
  originalFeeExVat?: number;
  badge: string;
  subtitle: string;
  note: string;
  features: string[];
}

export const FAST_SALE_VAT_RATE = 0.21;

export const FAST_SALE_PLANS: Record<FastSalePlanId, FastSalePlan> = {
  exclusiva: {
    id: 'exclusiva',
    name: 'Plan Virtual Exclusiva',
    shortName: 'Con exclusiva',
    feeExVat: 1999,
    badge: 'Más elegido · Tarifa mínima',
    subtitle: 'Todo el equipo, red de agentes y tecnología volcada en vender tu vivienda sin comisión.',
    note: 'Se paga en notaría, el día de la firma, solo si la vivienda se vende.',
    features: [
      'Kit de Lanzamiento completo con textos persuasivos profesionales',
      'Valoración IA de 10 páginas y estudio de comparables reales',
      'Landing exclusiva para tu inmueble y guía de promoción',
      'Cruce directo con cartera de inversores y red de 500+ agentes',
      'Filtro inteligente anti-inmobiliarias (sin llamadas comerciales)',
      'Validación de solvencia de compradores con iProteca',
      'Coordinación online de visitas y negociación de ofertas',
      'Contratos listos, firma electrónica y asesoría legal hasta notaría',
      '0% comisión sobre el precio de venta y sin permanencia',
    ],
  },
  'sin-exclusiva': {
    id: 'sin-exclusiva',
    name: 'Plan Virtual Sin Exclusiva',
    shortName: 'Sin exclusiva',
    feeExVat: 2999,
    originalFeeExVat: 3999,
    badge: 'Máxima libertad · Ahorro de 1.000 €',
    subtitle: 'Puedes trabajar con quien quieras a la vez manteniendo nuestra tarifa fija y 0% comisión.',
    note: 'Puedes vender por tu cuenta o con otras agencias sin penalización.',
    features: [
      'Libertad total: trabaja con quien quieras a la vez',
      'Kit de Lanzamiento completo con textos persuasivos profesionales',
      'Valoración IA de 10 páginas y estudio de comparables reales',
      'Landing exclusiva para tu inmueble y guía de promoción',
      'Cruce directo con cartera de inversores y red de 500+ agentes',
      'Filtro inteligente anti-inmobiliarias (sin llamadas comerciales)',
      'Validación de solvencia de compradores con iProteca',
      'Coordinación online de visitas, contratos y firma electrónica',
      'Asesoría legal hasta la escritura ante notario y 0% comisión',
    ],
  },
};

export const FAST_SALE_TABLE_PRICES = [180000, 250000, 350000, 500000] as const;

export interface FastSaleConcreteExample {
  label: string;
  price: number;
  planId: FastSalePlanId;
  commissionRatePct: number;
  note: string;
}

export const FAST_SALE_CONCRETE_EXAMPLES: FastSaleConcreteExample[] = [
  {
    label: 'Piso de 2 habitaciones',
    price: 180000,
    planId: 'exclusiva',
    commissionRatePct: 5,
    note: 'Plan Virtual exclusiva. Se paga en notaría, el día de la firma.',
  },
  {
    label: 'Piso familiar reformado',
    price: 250000,
    planId: 'exclusiva',
    commissionRatePct: 5,
    note: 'Plan Virtual exclusiva. Sin comisión sobre el precio de venta.',
  },
  {
    label: 'Chalet adosado',
    price: 420000,
    planId: 'sin-exclusiva',
    commissionRatePct: 5,
    note: 'Plan Virtual sin exclusiva. Puedes trabajar con quien quieras a la vez.',
  },
];

export interface FastSaleSavingsResult {
  salePrice: number;
  commissionRatePct: number;
  planId: FastSalePlanId;
  includeVat: boolean;
  agencyFee: number;
  fixedFee: number;
  savings: number;
  savingsPctOfAgencyFee: number;
}

export function calculateFastSaleSavings(params: {
  salePrice: number;
  commissionRatePct: number;
  planId: FastSalePlanId;
  includeVat?: boolean;
}): FastSaleSavingsResult {
  const salePrice = Math.max(0, Math.round(params.salePrice || 0));
  const commissionRatePct = Math.max(0, Math.min(15, params.commissionRatePct || 0));
  const includeVat = Boolean(params.includeVat);
  const vatFactor = includeVat ? 1 + FAST_SALE_VAT_RATE : 1;

  const agencyFeeBase = Math.round((salePrice * commissionRatePct) / 100);
  const fixedFeeBase = FAST_SALE_PLANS[params.planId].feeExVat;

  const agencyFee = Math.round(agencyFeeBase * vatFactor);
  const fixedFee = Math.round(fixedFeeBase * vatFactor);
  const savings = Math.max(0, agencyFee - fixedFee);
  const savingsPctOfAgencyFee =
    agencyFee > 0 ? Math.round((savings / agencyFee) * 100) : 0;

  return {
    salePrice,
    commissionRatePct,
    planId: params.planId,
    includeVat,
    agencyFee,
    fixedFee,
    savings,
    savingsPctOfAgencyFee,
  };
}

export interface FastSaleComparisonRow {
  salePrice: number;
  agency3Pct: number;
  agency5Pct: number;
  exclusiveFee: number;
  nonExclusiveFee: number;
  savingsVs5Exclusive: number;
  savingsVs5NonExclusive: number;
}

export function buildFastSaleComparisonTable(): FastSaleComparisonRow[] {
  return FAST_SALE_TABLE_PRICES.map((salePrice) => {
    const exclusive = calculateFastSaleSavings({
      salePrice,
      commissionRatePct: 5,
      planId: 'exclusiva',
      includeVat: false,
    });
    const nonExclusive = calculateFastSaleSavings({
      salePrice,
      commissionRatePct: 5,
      planId: 'sin-exclusiva',
      includeVat: false,
    });
    return {
      salePrice,
      agency3Pct: Math.round(salePrice * 0.03),
      agency5Pct: Math.round(salePrice * 0.05),
      exclusiveFee: exclusive.fixedFee,
      nonExclusiveFee: nonExclusive.fixedFee,
      savingsVs5Exclusive: exclusive.savings,
      savingsVs5NonExclusive: nonExclusive.savings,
    };
  });
}

export function formatEur(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const grouped = String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${rounded < 0 ? '-' : ''}${grouped} €`;
}
