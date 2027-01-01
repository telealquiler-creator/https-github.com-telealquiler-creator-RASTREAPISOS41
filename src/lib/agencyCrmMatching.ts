import type {
  AgencyBuyerDemand,
  AgencyDocumentCategory,
  AgencyDossierChecklistItem,
  AgencyDossierStage,
  AgencyOperation,
  AgencyProperty,
} from './agencyMicrosite';

export const AGENCY_DOCUMENT_CATEGORIES: ReadonlyArray<AgencyDocumentCategory> = [
  'Nota simple',
  'Certificado energético (CEE)',
  'Cédula habitabilidad',
  'Encargo de venta/alquiler',
  'Contrato de arras',
  'Contrato de alquiler',
  'DNI / Escritura',
  'Plano / Fotos',
  'Recibo IBI / Comunidad',
  'Otro',
];

export const AGENCY_DOSSIER_STAGES: ReadonlyArray<AgencyDossierStage> = [
  'Captación',
  'Documentación',
  'En visitas',
  'Oferta / Arras',
  'Notaría / Firma',
  'Cerrado',
];

export interface CrmMatchReason {
  label: string;
  tone: 'ok' | 'warn' | 'miss';
}

export interface CrmMatchResult {
  property: AgencyProperty;
  buyer: AgencyBuyerDemand;
  score: number;
  reasons: CrmMatchReason[];
}

function normalizeText(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function tokenizeZones(raw: string): string[] {
  return normalizeText(raw)
    .split(/[,;/·]+|\by\b/)
    .map((z) => z.trim())
    .filter((z) => z.length >= 2);
}

/**
 * Pure bidirectional compatibility score (0..100) between an agency property
 * and a buyer/tenant demand, with transparent human-readable reasons.
 */
export function computePropertyBuyerMatch(
  property: AgencyProperty,
  buyer: AgencyBuyerDemand
): CrmMatchResult | null {
  if (property.operation !== buyer.operation) {
    return null;
  }

  let score = 0;
  const reasons: CrmMatchReason[] = [
    { label: `Operación: ${property.operation}`, tone: 'ok' },
  ];

  // 1. Budget (up to 35 pts)
  const maxB = Number(buyer.maxBudget) || 0;
  const minB = Number(buyer.minBudget) || 0;
  if (maxB > 0) {
    if (property.price <= maxB && (minB === 0 || property.price >= minB * 0.85)) {
      score += 35;
      reasons.push({ label: 'Dentro de presupuesto', tone: 'ok' });
    } else if (property.price <= maxB * 1.1) {
      score += 18;
      const pct = Math.round(((property.price - maxB) / maxB) * 100);
      reasons.push({ label: `Precio +${pct}% sobre el máx.`, tone: 'warn' });
    } else if (property.price <= maxB * 1.2) {
      score += 8;
      const pct = Math.round(((property.price - maxB) / maxB) * 100);
      reasons.push({ label: `Precio +${pct}% sobre el máx.`, tone: 'warn' });
    } else {
      reasons.push({ label: 'Por encima del presupuesto', tone: 'miss' });
    }
  } else {
    score += 20;
    reasons.push({ label: 'Presupuesto abierto', tone: 'ok' });
  }

  // 2. Property type (up to 25 pts)
  const residentialGroup = new Set(['Piso', 'Ático', 'Estudio']);
  if (property.propertyType === buyer.propertyType) {
    score += 25;
    reasons.push({ label: `Tipo exacto: ${property.propertyType}`, tone: 'ok' });
  } else if (
    residentialGroup.has(property.propertyType) &&
    residentialGroup.has(buyer.propertyType)
  ) {
    score += 12;
    reasons.push({
      label: `Tipología afín (${property.propertyType})`,
      tone: 'warn',
    });
  } else {
    reasons.push({
      label: `Tipo distinto (${property.propertyType})`,
      tone: 'miss',
    });
  }

  // 3. Zone match (up to 25 pts)
  const wantedZones = tokenizeZones(buyer.zones);
  const propZoneHaystack = normalizeText(
    `${property.neighborhood} ${property.city} ${property.address} ${property.title}`
  );
  if (wantedZones.length === 0) {
    score += 15;
    reasons.push({ label: 'Zona flexible', tone: 'ok' });
  } else {
    const matchedZone = wantedZones.find((z) => propZoneHaystack.includes(z));
    if (matchedZone) {
      score += 25;
      reasons.push({
        label: `Zona coincide (${property.neighborhood || property.city})`,
        tone: 'ok',
      });
    } else if (propZoneHaystack.includes('valencia') && wantedZones.some((z) => z.includes('valencia'))) {
      score += 18;
      reasons.push({ label: `Misma ciudad (${property.city})`, tone: 'ok' });
    } else {
      reasons.push({ label: `Otra zona (${property.neighborhood || property.city})`, tone: 'miss' });
    }
  }

  // 4. Rooms (up to 15 pts)
  const minRooms = Number(buyer.minRooms) || 0;
  if (minRooms <= 0 || property.rooms >= minRooms) {
    score += 15;
    reasons.push({
      label: `${property.rooms} hab. (pide mín. ${minRooms || 1})`,
      tone: 'ok',
    });
  } else if (property.rooms === minRooms - 1) {
    score += 6;
    reasons.push({
      label: `${property.rooms} hab. (1 menos de lo pedido)`,
      tone: 'warn',
    });
  } else {
    reasons.push({
      label: `Menos habitaciones (${property.rooms})`,
      tone: 'miss',
    });
  }

  const finalScore = Math.min(100, Math.max(0, Math.round(score)));
  return {
    property,
    buyer,
    score: finalScore,
    reasons,
  };
}

export function findMatchesForBuyer(
  buyer: AgencyBuyerDemand,
  properties: ReadonlyArray<AgencyProperty>,
  minScore = 35
): CrmMatchResult[] {
  return properties
    .map((property) => computePropertyBuyerMatch(property, buyer))
    .filter((m): m is CrmMatchResult => m !== null && m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

export function findMatchesForProperty(
  property: AgencyProperty,
  buyers: ReadonlyArray<AgencyBuyerDemand>,
  minScore = 35
): CrmMatchResult[] {
  return buyers
    .map((buyer) => computePropertyBuyerMatch(property, buyer))
    .filter((m): m is CrmMatchResult => m !== null && m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

export function buildDefaultDossierChecklist(
  operation: AgencyOperation
): AgencyDossierChecklistItem[] {
  if (operation === 'Alquiler') {
    return [
      { id: 'chk-encargo', label: 'Hoja de encargo firmada con el propietario', done: false },
      { id: 'chk-dni', label: 'DNI/NIE de propietario y copropietario (si aplica)', done: false },
      { id: 'chk-cee', label: 'Certificado energético (CEE) y cédula', done: false },
      { id: 'chk-solvencia', label: 'Estudio de solvencia del inquilino', done: false },
      { id: 'chk-contrato', label: 'Contrato de arrendamiento y fianza', done: false },
      { id: 'chk-llaves', label: 'Entrega de llaves y lectura de contadores', done: false },
    ];
  }
  return [
    { id: 'chk-encargo', label: 'Hoja de encargo firmada con el propietario', done: false },
    { id: 'chk-nota', label: 'Nota simple actualizada del Registro', done: false },
    { id: 'chk-cee', label: 'Certificado energético (CEE) y cédula', done: false },
    { id: 'chk-ibi', label: 'Último recibo IBI y certificado comunidad', done: false },
    { id: 'chk-arras', label: 'Contrato de arras / reserva firmado', done: false },
    { id: 'chk-notaria', label: 'Escritura pública en notaría y cierre', done: false },
  ];
}

export function generateDossierCode(existingCount: number): string {
  const year = new Date().getFullYear();
  return `EXP-${year}-${String(existingCount + 1).padStart(3, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
