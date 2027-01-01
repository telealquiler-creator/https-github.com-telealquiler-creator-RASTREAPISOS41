import type {
  ContractsDraftRecord,
  DocumentCategoryId,
  ExpedienteRecord,
  OperationKind,
  VaultDocumentMeta,
} from './contractsTypes';

export interface ContractsWorkspaceState {
  expedientes: ExpedienteRecord[];
  documents: VaultDocumentMeta[];
  drafts: ContractsDraftRecord[];
  checklistChecked: Record<string, boolean>;
  checklistNotes: Record<string, string>;
}

const STORAGE_PREFIX = 'rp_contracts_workspace_v1_';

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId || 'guest'}`;
}

export function createEmptyContractsWorkspace(): ContractsWorkspaceState {
  return {
    expedientes: [],
    documents: [],
    drafts: [],
    checklistChecked: {},
    checklistNotes: {},
  };
}

export function loadContractsWorkspace(userId: string): ContractsWorkspaceState {
  try {
    if (typeof localStorage === 'undefined') return createEmptyContractsWorkspace();
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return createEmptyContractsWorkspace();
    const parsed = JSON.parse(raw) as Partial<ContractsWorkspaceState>;
    return {
      expedientes: Array.isArray(parsed.expedientes) ? parsed.expedientes : [],
      documents: Array.isArray(parsed.documents) ? parsed.documents : [],
      drafts: Array.isArray(parsed.drafts) ? parsed.drafts : [],
      checklistChecked:
        parsed.checklistChecked && typeof parsed.checklistChecked === 'object'
          ? parsed.checklistChecked
          : {},
      checklistNotes:
        parsed.checklistNotes && typeof parsed.checklistNotes === 'object'
          ? parsed.checklistNotes
          : {},
    };
  } catch {
    return createEmptyContractsWorkspace();
  }
}

export function saveContractsWorkspace(userId: string, state: ContractsWorkspaceState): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(storageKey(userId), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function filterVaultDocuments(
  documents: VaultDocumentMeta[],
  expedientes: ExpedienteRecord[],
  options: {
    query?: string;
    expedienteId?: string;
    category?: DocumentCategoryId | 'all';
    operation?: OperationKind | 'all';
  }
): VaultDocumentMeta[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const expMap = new Map(expedientes.map((e) => [e.id, e]));

  return documents
    .filter((doc) => {
      if (options.expedienteId && options.expedienteId !== 'all' && doc.expedienteId !== options.expedienteId) {
        return false;
      }
      if (options.category && options.category !== 'all' && doc.category !== options.category) {
        return false;
      }
      const exp = expMap.get(doc.expedienteId);
      if (options.operation && options.operation !== 'all' && exp?.operation !== options.operation) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        doc.title,
        doc.fileName,
        doc.notes,
        doc.tags.join(' '),
        doc.category,
        exp?.name ?? '',
        exp?.address ?? '',
        exp?.reference ?? '',
        exp?.clientName ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
