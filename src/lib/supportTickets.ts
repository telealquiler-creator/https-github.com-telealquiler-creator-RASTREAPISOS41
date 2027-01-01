import type { SupportMessage } from '../types';

export type TicketStatus = 'abierto' | 'en-revision' | 'resuelto';
export type TicketCategory =
  | 'soporte'
  | 'anuncio'
  | 'facturacion'
  | 'tramites'
  | 'sugerencia';
export type TicketPriority = 'baja' | 'media' | 'alta';

export interface SupportTicketItem {
  id: string;
  code: string;
  subject: string;
  message: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  listingRef?: string;
  createdAt: string;
  updatedAt: string;
  source: 'ticket' | 'contactar';
}

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  soporte: 'Soporte técnico',
  anuncio: 'Anuncio / Propietario',
  facturacion: 'Facturación y pagos',
  tramites: 'Trámites inmobiliarios',
  sugerencia: 'Sugerencia',
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  abierto: 'Abierto',
  'en-revision': 'En revisión',
  resuelto: 'Resuelto',
};

const STORAGE_PREFIX = 'rastreapisos_tickets_v1:';

export function getTicketsStorageKey(userId?: string | null): string {
  return `${STORAGE_PREFIX}${(userId || '').trim() || 'guest'}`;
}

export function loadLocalTickets(userId?: string | null): SupportTicketItem[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(getTicketsStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SupportTicketItem =>
        Boolean(item && typeof item.id === 'string' && typeof item.subject === 'string')
    );
  } catch {
    return [];
  }
}

export function saveLocalTickets(
  userId: string | null | undefined,
  tickets: readonly SupportTicketItem[]
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(getTicketsStorageKey(userId), JSON.stringify(tickets));
  } catch {
    // ignore storage errors
  }
}

export function createSupportTicket(input: {
  subject: string;
  message: string;
  category: TicketCategory;
  priority: TicketPriority;
  listingRef?: string;
  existingCount?: number;
}): SupportTicketItem {
  const now = new Date().toISOString();
  const num = (input.existingCount ?? 0) + 1;
  return {
    id: `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    code: `TK-${String(num).padStart(4, '0')}`,
    subject: input.subject.trim(),
    message: input.message.trim(),
    category: input.category,
    priority: input.priority,
    status: 'abierto',
    listingRef: input.listingRef?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
    source: 'ticket',
  };
}

export function mergeSupportTickets(
  localTickets: readonly SupportTicketItem[],
  supportMessages: readonly SupportMessage[] = []
): SupportTicketItem[] {
  const mappedLegacy: SupportTicketItem[] = supportMessages.map((msg, idx) => ({
    id: `msg-${msg.id}`,
    code: `CT-${String(supportMessages.length - idx).padStart(4, '0')}`,
    subject: msg.subject || 'Consulta desde Contactar',
    message: msg.message || '',
    category: 'soporte',
    priority: 'media',
    status: 'abierto',
    createdAt: msg.createdAt || new Date().toISOString(),
    updatedAt: msg.createdAt || new Date().toISOString(),
    source: 'contactar',
  }));
  const seen = new Set(localTickets.map((t) => `${t.subject}::${t.createdAt}`));
  const merged = [
    ...localTickets,
    ...mappedLegacy.filter((m) => !seen.has(`${m.subject}::${m.createdAt}`)),
  ];
  return merged.sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));
}
