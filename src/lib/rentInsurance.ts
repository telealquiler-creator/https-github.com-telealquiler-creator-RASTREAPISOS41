import type { PropertyListing } from '../types';

export type TenantContractType =
  | 'indefinido'
  | 'funcionario'
  | 'autonomo'
  | 'temporal'
  | 'pensionista'
  | 'estudiante';

export interface RentInsuranceInput {
  monthlyRent: number;
  netMonthlyIncome: number;
  contractType: TenantContractType;
  monthsTenure: number;
  tenantsCount: number;
  hasGuarantor: boolean;
  hasNoDebtHistory: boolean;
}

export type RentInsuranceStatus = 'viable' | 'condicionada' | 'refuerzo';

export interface RentInsuranceResult {
  status: RentInsuranceStatus;
  label: string;
  headline: string;
  score: number;
  effortRatioPct: number;
  recommendedMinIncome: number;
  estimatedAnnualPremiumMin: number;
  estimatedAnnualPremiumMax: number;
  estimatedMonthlyEquivalent: number;
  requiredDocs: string[];
  tips: string[];
}

export const CONTRACT_TYPE_OPTIONS: ReadonlyArray<{
  value: TenantContractType;
  label: string;
  hint: string;
  scoreBonus: number;
}> = [
  {
    value: 'funcionario',
    label: 'Funcionario / Empleado público',
    hint: 'Máxima estabilidad para aseguradoras',
    scoreBonus: 26,
  },
  {
    value: 'indefinido',
    label: 'Contrato indefinido',
    hint: 'Estándar más aceptado (> 6-12 meses)',
    scoreBonus: 22,
  },
  {
    value: 'pensionista',
    label: 'Pensionista',
    hint: 'Ingresos regulares acreditados',
    scoreBonus: 20,
  },
  {
    value: 'autonomo',
    label: 'Autónomo / Empresa',
    hint: 'Se evalúa renta anual y trimestres',
    scoreBonus: 14,
  },
  {
    value: 'temporal',
    label: 'Contrato temporal',
    hint: 'Suele requerir antigüedad o avalista',
    scoreBonus: 8,
  },
  {
    value: 'estudiante',
    label: 'Estudiante',
    hint: 'Habitualmente requiere fiador solidario',
    scoreBonus: 4,
  },
];

function getRequiredDocs(contractType: TenantContractType, hasGuarantor: boolean): string[] {
  const base = ['DNI / NIE en vigor de los titulares', 'Contrato de alquiler o propuesta'];
  switch (contractType) {
    case 'funcionario':
      base.push('2 últimas nóminas', 'Nombramiento o certificado de servicios');
      break;
    case 'indefinido':
      base.push('3 últimas nóminas', 'Contrato indefinido', 'Vida laboral actualizada');
      break;
    case 'pensionista':
      base.push('Certificado anual de pensión de la Seguridad Social', 'Últimos recibos bancarios');
      break;
    case 'autonomo':
      base.push(
        'Última declaración de la renta (IRPF)',
        'Modelos 130/303 de los 2 últimos trimestres',
        'Recibos de cuota de autónomos'
      );
      break;
    case 'temporal':
      base.push('3 últimas nóminas', 'Contrato temporal vigente', 'Vida laboral (últimos 2 años)');
      break;
    case 'estudiante':
      base.push('Matrícula o carta de admisión universitaria', 'Justificante de ingresos o beca');
      break;
  }
  if (hasGuarantor) {
    base.push('DNI/NIE y nóminas o renta del avalista/fiador solidario');
  }
  return base;
}

export function evaluateRentInsuranceViability(
  input: RentInsuranceInput
): RentInsuranceResult {
  const rent = Math.max(50, Number(input.monthlyRent) || 0);
  const income = Math.max(1, Number(input.netMonthlyIncome) || 1);
  const tenure = Math.max(0, Number(input.monthsTenure) || 0);
  const effortRatioPct = Math.round((rent / income) * 1000) / 10;
  const recommendedMinIncome = Math.ceil(rent / 0.35 / 50) * 50;

  let score = 0;

  // 1. Effort ratio (up to 48 pts)
  if (effortRatioPct <= 30) score += 48;
  else if (effortRatioPct <= 35) score += 42;
  else if (effortRatioPct <= 40) score += 30;
  else if (effortRatioPct <= 45) score += 16;
  else score += 4;

  // 2. Contract type (up to 26 pts)
  const contractMeta =
    CONTRACT_TYPE_OPTIONS.find((opt) => opt.value === input.contractType) ??
    CONTRACT_TYPE_OPTIONS[1];
  score += contractMeta.scoreBonus;

  // 3. Tenure (up to 12 pts)
  if (input.contractType === 'funcionario' || input.contractType === 'pensionista') {
    score += 12;
  } else if (tenure >= 24) {
    score += 12;
  } else if (tenure >= 12) {
    score += 9;
  } else if (tenure >= 6) {
    score += 5;
  }

  // 4. Multiple co-tenants mild buffer (+4 pts)
  if (input.tenantsCount >= 2 && effortRatioPct <= 40) {
    score += 4;
  }

  // 5. Guarantor (+14 pts)
  if (input.hasGuarantor) {
    score += 14;
  }

  // 6. Clean credit history
  if (!input.hasNoDebtHistory) {
    score -= 35;
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));

  let status: RentInsuranceStatus;
  let label: string;
  let headline: string;

  if (!input.hasNoDebtHistory) {
    status = 'refuerzo';
    label = 'Requiere regularización previa';
    headline =
      'Con incidencias activas en ficheros de morosidad (ASNEF/RAI), las aseguradoras suelen rechazar la póliza salvo avalista o cancelación previa.';
  } else if (finalScore >= 72 && effortRatioPct <= 38) {
    status = 'viable';
    label = 'Alta viabilidad';
    headline =
      'Tu perfil encaja con los criterios estándar de las aseguradoras de impago en España.';
  } else if (finalScore >= 52 || (input.hasGuarantor && effortRatioPct <= 48)) {
    status = 'condicionada';
    label = 'Viabilidad media (con condiciones)';
    headline =
      'Podría aprobarse con documentación adicional, segundo titular o fiador solidario.';
  } else {
    status = 'refuerzo';
    label = 'Requiere refuerzo o aval';
    headline =
      'El esfuerzo respecto a tus ingresos o el tipo de contrato supera el filtro habitual sin avalista.';
  }

  const annualRent = rent * 12;
  const estimatedAnnualPremiumMin = Math.round(annualRent * 0.03);
  const estimatedAnnualPremiumMax = Math.round(annualRent * 0.045);
  const estimatedMonthlyEquivalent = Math.round(
    ((estimatedAnnualPremiumMin + estimatedAnnualPremiumMax) / 2) / 12
  );

  const tips: string[] = [];
  if (effortRatioPct > 35) {
    tips.push(
      `Para situarte en el umbral óptimo (≤ 35%), conviene acreditar ingresos netos desde ${recommendedMinIncome.toLocaleString('es-ES', { useGrouping: true })} €/mes o sumar otro titular.`
    );
  }
  if (!input.hasGuarantor && status !== 'viable') {
    tips.push(
      'Añadir un avalista o fiador solidario con nómina estable mejora sustancialmente la probabilidad de aprobación.'
    );
  }
  if (tenure < 12 && input.contractType !== 'funcionario' && input.contractType !== 'pensionista') {
    tips.push(
      'Adjunta tu vida laboral completa para demostrar continuidad aunque tu contrato actual tenga menos de 12 meses.'
    );
  }
  if (tips.length === 0) {
    tips.push(
      'Prepara tus 3 últimas nóminas y vida laboral antes de la visita para destacar frente a otros candidatos.'
    );
  }

  return {
    status,
    label,
    headline,
    score: finalScore,
    effortRatioPct,
    recommendedMinIncome,
    estimatedAnnualPremiumMin,
    estimatedAnnualPremiumMax,
    estimatedMonthlyEquivalent,
    requiredDocs: getRequiredDocs(input.contractType, input.hasGuarantor),
    tips,
  };
}

export function buildListingDetailUrl(listing: Pick<PropertyListing, 'id' | 'reference'>): string {
  const ref = `RP-${listing.reference}`;
  const qs = new URLSearchParams({
    view: 'ficha-anuncio',
    id: listing.id,
    ref,
  }).toString();
  if (typeof window === 'undefined') {
    return `/?${qs}`;
  }
  return `${window.location.origin}${window.location.pathname}?${qs}`;
}
