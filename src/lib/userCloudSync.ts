import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type { FilterState, SavedFilterPreset } from '../types';
import type { PropertyAlert } from './alerts';
import { saveUserAlerts } from './alerts';
import type {
  ContractsDraftRecord,
  DocumentCategoryId,
  ExpedienteRecord,
  ExpedienteStatus,
  OperationKind,
  VaultDocumentMeta,
} from './contractsTypes';
import { saveContractsWorkspace, type ContractsWorkspaceState } from './contractsStorage';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  saveUserProcedures,
  type ProcedureCategory,
  type ProcedureStatus,
  type UserProcedureRecord,
} from './realEstateProcedures';
import {
  saveLocalTickets,
  type SupportTicketItem,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from './supportTickets';
import {
  buildAlertData,
  buildContractDraftData,
  buildDocumentData,
  buildExpedienteData,
  buildProcedureData,
  buildSavedFilterData,
  buildTicketData,
  sanitizeCloudDocId,
  sanitizeCloudFilterState,
  sanitizeCloudNearby,
  sanitizeCloudStringList,
  sanitizeUserPreferences,
  VALID_DOC_CATEGORIES,
  VALID_EXP_OPERATIONS,
  VALID_EXP_STATUSES,
  VALID_PROC_CATEGORIES,
  VALID_PROC_STATUSES,
  VALID_TICKET_CATEGORIES,
  VALID_TICKET_PRIORITIES,
  VALID_TICKET_STATUSES,
  type UserCloudPreferences,
} from './userCloudSyncPayloads';

export {
  diffRecordsById,
  isTextLikeDocument,
  MAX_INLINE_DOC_TEXT_CHARS,
  sanitizeCloudDocId,
  sanitizeUserPreferences,
  type UserCloudPreferences,
} from './userCloudSyncPayloads';

function canSyncUid(userId: string): boolean {
  if (!userId || userId === 'guest' || userId.startsWith('local:')) return false;
  const current = auth.currentUser;
  if (!current || current.uid !== userId) return false;
  return Boolean(current.emailVerified);
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.toLowerCase().includes('quota exceeded');
}

// ─── Saved Filters Firestore CRUD ───────────────────────────────────────────

export async function loadSavedFiltersFromFirestore(
  userId: string,
  fallbackLocal: SavedFilterPreset[] = []
): Promise<SavedFilterPreset[]> {
  if (!canSyncUid(userId)) return fallbackLocal;
  const path = `users/${userId}/savedFilters`;
  try {
    const snap = await getDocs(
      query(collection(db, 'users', userId, 'savedFilters'), limit(200))
    );
    if (snap.empty) {
      if (fallbackLocal.length > 0) {
        const batch = writeBatch(db);
        for (const preset of fallbackLocal.slice(0, 50)) {
          const cleanId = sanitizeCloudDocId(preset.id, 'flt');
          batch.set(doc(db, 'users', userId, 'savedFilters', cleanId), {
            ...buildSavedFilterData(userId, { ...preset, id: cleanId }),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
      return fallbackLocal;
    }
    return snap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: typeof raw.id === 'string' ? raw.id : d.id,
          name: typeof raw.name === 'string' ? raw.name : 'Filtro preferido',
          filters: sanitizeCloudFilterState(raw.filters as Partial<FilterState>),
          selectedOperations: sanitizeCloudStringList(raw.selectedOperations, 10, 40),
          selectedPropertyTypes: sanitizeCloudStringList(raw.selectedPropertyTypes, 20, 40),
          hideNoAnswer: Boolean(raw.hideNoAnswer),
          hideRejected: Boolean(raw.hideRejected),
          nearby: sanitizeCloudNearby(raw.nearby),
          createdAt: typeof raw.createdAtText === 'string' ? raw.createdAtText : '',
          updatedAt: typeof raw.updatedAtText === 'string' ? raw.updatedAtText : '',
        } satisfies SavedFilterPreset;
      })
      .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));
  } catch (err) {
    if (isQuotaError(err)) return fallbackLocal;
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveSavedFilterToFirestore(
  userId: string,
  preset: SavedFilterPreset
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(preset.id, 'flt');
  const path = `users/${userId}/savedFilters/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'savedFilters', cleanId), {
      ...buildSavedFilterData(userId, { ...preset, id: cleanId }),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteSavedFilterFromFirestore(
  userId: string,
  filterId: string
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(filterId, 'flt');
  const path = `users/${userId}/savedFilters/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'savedFilters', cleanId));
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ─── Alerts Firestore CRUD ──────────────────────────────────────────────────

export async function loadAlertsFromFirestore(
  userId: string,
  fallbackLocal: PropertyAlert[] = []
): Promise<PropertyAlert[]> {
  if (!canSyncUid(userId)) return fallbackLocal;
  const path = `users/${userId}/alerts`;
  try {
    const snap = await getDocs(query(collection(db, 'users', userId, 'alerts'), limit(200)));
    if (snap.empty) {
      if (fallbackLocal.length > 0) {
        const batch = writeBatch(db);
        for (const alert of fallbackLocal.slice(0, 50)) {
          const cleanId = sanitizeCloudDocId(alert.id, 'alt');
          batch.set(doc(db, 'users', userId, 'alerts', cleanId), {
            ...buildAlertData(userId, { ...alert, id: cleanId }),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
      return fallbackLocal;
    }
    const cloud = snap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: typeof raw.id === 'string' ? raw.id : d.id,
          name: typeof raw.name === 'string' ? raw.name : 'Alerta de búsqueda',
          email: typeof raw.email === 'string' ? raw.email : '',
          active: raw.active !== false,
          filters: sanitizeCloudFilterState(raw.filters as Partial<FilterState>),
          selectedOperations: sanitizeCloudStringList(raw.selectedOperations, 10, 40),
          selectedPropertyTypes: sanitizeCloudStringList(raw.selectedPropertyTypes, 20, 40),
          createdAt: typeof raw.createdAtText === 'string' ? raw.createdAtText : '',
          updatedAt: typeof raw.updatedAtText === 'string' ? raw.updatedAtText : '',
          lastCheckedAt: typeof raw.lastCheckedAt === 'string' ? raw.lastCheckedAt : null,
          lastMatchCount:
            typeof raw.lastMatchCount === 'number' && Number.isFinite(raw.lastMatchCount)
              ? raw.lastMatchCount
              : undefined,
        } satisfies PropertyAlert;
      })
      .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));
    saveUserAlerts(userId, cloud);
    return cloud;
  } catch (err) {
    if (isQuotaError(err)) return fallbackLocal;
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveAlertToFirestore(
  userId: string,
  alert: PropertyAlert
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(alert.id, 'alt');
  const path = `users/${userId}/alerts/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'alerts', cleanId), {
      ...buildAlertData(userId, { ...alert, id: cleanId }),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteAlertFromFirestore(
  userId: string,
  alertId: string
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(alertId, 'alt');
  const path = `users/${userId}/alerts/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'alerts', cleanId));
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ─── Real Estate Procedures (Trámites) Firestore CRUD ───────────────────────

export async function loadProceduresFromFirestore(
  userId: string,
  fallbackLocal: UserProcedureRecord[] = []
): Promise<UserProcedureRecord[]> {
  if (!canSyncUid(userId)) return fallbackLocal;
  const path = `users/${userId}/procedures`;
  try {
    const snap = await getDocs(
      query(collection(db, 'users', userId, 'procedures'), limit(200))
    );
    if (snap.empty) {
      if (fallbackLocal.length > 0) {
        const batch = writeBatch(db);
        for (const rec of fallbackLocal.slice(0, 50)) {
          const cleanId = sanitizeCloudDocId(rec.id, 'proc');
          batch.set(doc(db, 'users', userId, 'procedures', cleanId), {
            ...buildProcedureData(userId, { ...rec, id: cleanId }),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
      return fallbackLocal;
    }
    const cloud = snap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: typeof raw.id === 'string' ? raw.id : d.id,
          templateId: typeof raw.templateId === 'string' ? raw.templateId : 'custom',
          title: typeof raw.title === 'string' ? raw.title : 'Trámite',
          category: VALID_PROC_CATEGORIES.has(raw.category as ProcedureCategory)
            ? (raw.category as ProcedureCategory)
            : 'alquiler',
          status: VALID_PROC_STATUSES.has(raw.status as ProcedureStatus)
            ? (raw.status as ProcedureStatus)
            : 'en-curso',
          listingRef: typeof raw.listingRef === 'string' ? raw.listingRef : undefined,
          notes: typeof raw.notes === 'string' ? raw.notes : '',
          steps: Array.isArray(raw.steps)
            ? raw.steps.map((s, idx) => {
                const step = s as { id?: unknown; label?: unknown; done?: unknown };
                return {
                  id: typeof step.id === 'string' ? step.id : `s-${idx}`,
                  label: typeof step.label === 'string' ? step.label : 'Paso',
                  done: Boolean(step.done),
                };
              })
            : [],
          createdAt: typeof raw.createdAtText === 'string' ? raw.createdAtText : '',
          updatedAt: typeof raw.updatedAtText === 'string' ? raw.updatedAtText : '',
        } satisfies UserProcedureRecord;
      })
      .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));
    saveUserProcedures(userId, cloud);
    return cloud;
  } catch (err) {
    if (isQuotaError(err)) return fallbackLocal;
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveProcedureToFirestore(
  userId: string,
  record: UserProcedureRecord
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(record.id, 'proc');
  const path = `users/${userId}/procedures/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'procedures', cleanId), {
      ...buildProcedureData(userId, { ...record, id: cleanId }),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteProcedureFromFirestore(
  userId: string,
  procedureId: string
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(procedureId, 'proc');
  const path = `users/${userId}/procedures/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'procedures', cleanId));
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ─── Support Tickets Firestore CRUD ─────────────────────────────────────────

export async function loadTicketsFromFirestore(
  userId: string,
  fallbackLocal: SupportTicketItem[] = []
): Promise<SupportTicketItem[]> {
  if (!canSyncUid(userId)) return fallbackLocal;
  const path = `users/${userId}/tickets`;
  try {
    const snap = await getDocs(
      query(collection(db, 'users', userId, 'tickets'), limit(200))
    );
    if (snap.empty) {
      if (fallbackLocal.length > 0) {
        const batch = writeBatch(db);
        for (const tkt of fallbackLocal.slice(0, 50)) {
          const cleanId = sanitizeCloudDocId(tkt.id, 'tkt');
          batch.set(doc(db, 'users', userId, 'tickets', cleanId), {
            ...buildTicketData(userId, { ...tkt, id: cleanId }),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
      return fallbackLocal;
    }
    const cloud = snap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: typeof raw.id === 'string' ? raw.id : d.id,
          code: typeof raw.code === 'string' ? raw.code : 'TK-0001',
          subject: typeof raw.subject === 'string' ? raw.subject : 'Consulta',
          message: typeof raw.message === 'string' ? raw.message : '',
          category: VALID_TICKET_CATEGORIES.has(raw.category as TicketCategory)
            ? (raw.category as TicketCategory)
            : 'soporte',
          priority: VALID_TICKET_PRIORITIES.has(raw.priority as TicketPriority)
            ? (raw.priority as TicketPriority)
            : 'media',
          status: VALID_TICKET_STATUSES.has(raw.status as TicketStatus)
            ? (raw.status as TicketStatus)
            : 'abierto',
          listingRef: typeof raw.listingRef === 'string' ? raw.listingRef : undefined,
          source: raw.source === 'contactar' ? 'contactar' : 'ticket',
          createdAt: typeof raw.createdAtText === 'string' ? raw.createdAtText : '',
          updatedAt: typeof raw.updatedAtText === 'string' ? raw.updatedAtText : '',
        } satisfies SupportTicketItem;
      })
      .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));
    saveLocalTickets(userId, cloud);
    return cloud;
  } catch (err) {
    if (isQuotaError(err)) return fallbackLocal;
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveTicketToFirestore(
  userId: string,
  ticket: SupportTicketItem
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(ticket.id, 'tkt');
  const path = `users/${userId}/tickets/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'tickets', cleanId), {
      ...buildTicketData(userId, { ...ticket, id: cleanId }),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteTicketFromFirestore(
  userId: string,
  ticketId: string
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(ticketId, 'tkt');
  const path = `users/${userId}/tickets/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'tickets', cleanId));
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ─── User Preferences (Onboarding + Contracts Checklists) ───────────────────

export async function loadUserPreferencesFromFirestore(
  userId: string,
  fallbackLocal?: Partial<UserCloudPreferences>
): Promise<UserCloudPreferences> {
  const cleanFallback = sanitizeUserPreferences(fallbackLocal);
  if (!canSyncUid(userId)) return cleanFallback;
  const path = `users/${userId}/state/preferences`;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'state', 'preferences'));
    if (!snap.exists()) {
      return cleanFallback;
    }
    return sanitizeUserPreferences(snap.data());
  } catch (err) {
    if (isQuotaError(err)) return cleanFallback;
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveUserPreferencesToFirestore(
  userId: string,
  patch: Partial<UserCloudPreferences>
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const path = `users/${userId}/state/preferences`;
  try {
    const ref = doc(db, 'users', userId, 'state', 'preferences');
    const existingSnap = await getDoc(ref);
    const current = existingSnap.exists()
      ? sanitizeUserPreferences(existingSnap.data())
      : sanitizeUserPreferences({});
    const merged: UserCloudPreferences = {
      premiumOnboardingSeen:
        typeof patch.premiumOnboardingSeen === 'boolean'
          ? patch.premiumOnboardingSeen
          : current.premiumOnboardingSeen,
      contractsChecklistChecked:
        patch.contractsChecklistChecked !== undefined
          ? sanitizeUserPreferences({
              contractsChecklistChecked: patch.contractsChecklistChecked,
            }).contractsChecklistChecked
          : current.contractsChecklistChecked,
      contractsChecklistNotes:
        patch.contractsChecklistNotes !== undefined
          ? sanitizeUserPreferences({
              contractsChecklistNotes: patch.contractsChecklistNotes,
            }).contractsChecklistNotes
          : current.contractsChecklistNotes,
    };
    await setDoc(ref, {
      ownerId: userId,
      ...merged,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ─── Contracts Workspace (Expedientes, Documents, Drafts, Checklists) ───────

export async function loadContractsWorkspaceFromFirestore(
  userId: string,
  fallbackLocal: ContractsWorkspaceState
): Promise<ContractsWorkspaceState> {
  if (!canSyncUid(userId)) return fallbackLocal;
  const basePath = `users/${userId}`;
  try {
    const [expSnap, docSnap, draftSnap, prefSnap] = await Promise.all([
      getDocs(query(collection(db, 'users', userId, 'expedientes'), limit(200))),
      getDocs(query(collection(db, 'users', userId, 'documents'), limit(300))),
      getDocs(query(collection(db, 'users', userId, 'contractDrafts'), limit(100))),
      getDoc(doc(db, 'users', userId, 'state', 'preferences')),
    ]);

    const hasCloudAny =
      !expSnap.empty || !docSnap.empty || !draftSnap.empty || prefSnap.exists();
    const hasLocalAny =
      fallbackLocal.expedientes.length > 0 ||
      fallbackLocal.documents.length > 0 ||
      fallbackLocal.drafts.length > 0 ||
      Object.keys(fallbackLocal.checklistChecked).length > 0 ||
      Object.keys(fallbackLocal.checklistNotes).length > 0;

    if (!hasCloudAny && hasLocalAny) {
      const batch = writeBatch(db);
      for (const exp of fallbackLocal.expedientes.slice(0, 40)) {
        const id = sanitizeCloudDocId(exp.id, 'exp');
        batch.set(doc(db, 'users', userId, 'expedientes', id), {
          ...buildExpedienteData(userId, { ...exp, id }),
          updatedAt: serverTimestamp(),
        });
      }
      for (const d of fallbackLocal.documents.slice(0, 40)) {
        const id = sanitizeCloudDocId(d.id, 'doc');
        batch.set(doc(db, 'users', userId, 'documents', id), {
          ...buildDocumentData(userId, { ...d, id }),
          updatedAt: serverTimestamp(),
        });
      }
      for (const dr of fallbackLocal.drafts.slice(0, 20)) {
        const id = sanitizeCloudDocId(dr.id, 'drf');
        batch.set(doc(db, 'users', userId, 'contractDrafts', id), {
          ...buildContractDraftData(userId, { ...dr, id }),
          updatedAt: serverTimestamp(),
        });
      }
      const prefs = sanitizeUserPreferences({
        contractsChecklistChecked: fallbackLocal.checklistChecked,
        contractsChecklistNotes: fallbackLocal.checklistNotes,
      });
      batch.set(doc(db, 'users', userId, 'state', 'preferences'), {
        ownerId: userId,
        ...prefs,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return fallbackLocal;
    }

    const expedientes: ExpedienteRecord[] = expSnap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: typeof raw.id === 'string' ? raw.id : d.id,
          name: typeof raw.name === 'string' ? raw.name : 'Expediente',
          operation: VALID_EXP_OPERATIONS.has(raw.operation as OperationKind)
            ? (raw.operation as OperationKind)
            : 'alquiler_vivienda',
          status: VALID_EXP_STATUSES.has(raw.status as ExpedienteStatus)
            ? (raw.status as ExpedienteStatus)
            : 'en_curso',
          address: typeof raw.address === 'string' ? raw.address : '',
          reference: typeof raw.reference === 'string' ? raw.reference : '',
          clientName: typeof raw.clientName === 'string' ? raw.clientName : '',
          clientPhone: typeof raw.clientPhone === 'string' ? raw.clientPhone : undefined,
          notes: typeof raw.notes === 'string' ? raw.notes : '',
          createdAt: typeof raw.createdAtText === 'string' ? raw.createdAtText : '',
          updatedAt: typeof raw.updatedAtText === 'string' ? raw.updatedAtText : '',
        } satisfies ExpedienteRecord;
      })
      .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));

    const documents: VaultDocumentMeta[] = docSnap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: typeof raw.id === 'string' ? raw.id : d.id,
          expedienteId: typeof raw.expedienteId === 'string' ? raw.expedienteId : '',
          title: typeof raw.title === 'string' ? raw.title : 'Documento',
          fileName: typeof raw.fileName === 'string' ? raw.fileName : 'documento',
          category: VALID_DOC_CATEGORIES.has(raw.category as DocumentCategoryId)
            ? (raw.category as DocumentCategoryId)
            : 'otros',
          mimeType:
            typeof raw.mimeType === 'string' ? raw.mimeType : 'application/octet-stream',
          sizeBytes: typeof raw.sizeBytes === 'number' ? raw.sizeBytes : 0,
          tags: sanitizeCloudStringList(raw.tags, 20, 40),
          notes: typeof raw.notes === 'string' ? raw.notes : '',
          source: raw.source === 'generado' ? 'generado' : 'upload',
          templateId:
            typeof raw.templateId === 'string'
              ? (raw.templateId as VaultDocumentMeta['templateId'])
              : undefined,
          contentText: typeof raw.contentText === 'string' ? raw.contentText : undefined,
          contentStoredInCloud: Boolean(raw.contentStoredInCloud),
          createdAt: typeof raw.createdAtText === 'string' ? raw.createdAtText : '',
          updatedAt: typeof raw.updatedAtText === 'string' ? raw.updatedAtText : '',
        } satisfies VaultDocumentMeta;
      })
      .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));

    const drafts: ContractsDraftRecord[] = draftSnap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const vals: Record<string, string> = {};
        if (raw.values && typeof raw.values === 'object') {
          for (const [k, v] of Object.entries(raw.values as Record<string, unknown>)) {
            if (typeof v === 'string') vals[k] = v;
          }
        }
        return {
          id: typeof raw.id === 'string' ? raw.id : d.id,
          templateId: (typeof raw.templateId === 'string'
            ? raw.templateId
            : 'alquiler-vivienda-2026') as ContractsDraftRecord['templateId'],
          title: typeof raw.title === 'string' ? raw.title : 'Borrador',
          values: vals,
          updatedAt: typeof raw.updatedAtText === 'string' ? raw.updatedAtText : '',
        } satisfies ContractsDraftRecord;
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    const prefs = prefSnap.exists()
      ? sanitizeUserPreferences(prefSnap.data())
      : sanitizeUserPreferences({});

    const merged: ContractsWorkspaceState = {
      expedientes,
      documents,
      drafts,
      checklistChecked: prefs.contractsChecklistChecked,
      checklistNotes: prefs.contractsChecklistNotes,
    };
    saveContractsWorkspace(userId, merged);
    return merged;
  } catch (err) {
    if (isQuotaError(err)) return fallbackLocal;
    handleFirestoreError(err, OperationType.LIST, `${basePath}/documents`);
  }
}

export async function saveExpedienteToFirestore(
  userId: string,
  exp: ExpedienteRecord
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(exp.id, 'exp');
  const path = `users/${userId}/expedientes/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'expedientes', cleanId), {
      ...buildExpedienteData(userId, { ...exp, id: cleanId }),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteExpedienteFromFirestore(
  userId: string,
  expedienteId: string,
  documentIds: string[] = []
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(expedienteId, 'exp');
  const path = `users/${userId}/expedientes/${cleanId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'users', userId, 'expedientes', cleanId));
    for (const docId of documentIds.slice(0, 100)) {
      batch.delete(doc(db, 'users', userId, 'documents', sanitizeCloudDocId(docId, 'doc')));
    }
    await batch.commit();
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveDocumentToFirestore(
  userId: string,
  docMeta: VaultDocumentMeta
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(docMeta.id, 'doc');
  const path = `users/${userId}/documents/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'documents', cleanId), {
      ...buildDocumentData(userId, { ...docMeta, id: cleanId }),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteDocumentFromFirestore(
  userId: string,
  docId: string
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(docId, 'doc');
  const path = `users/${userId}/documents/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'documents', cleanId));
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveContractDraftToFirestore(
  userId: string,
  draft: ContractsDraftRecord
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(draft.id, 'drf');
  const path = `users/${userId}/contractDrafts/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'contractDrafts', cleanId), {
      ...buildContractDraftData(userId, { ...draft, id: cleanId }),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteContractDraftFromFirestore(
  userId: string,
  draftId: string
): Promise<void> {
  if (!canSyncUid(userId)) return;
  const cleanId = sanitizeCloudDocId(draftId, 'drf');
  const path = `users/${userId}/contractDrafts/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'contractDrafts', cleanId));
  } catch (err) {
    if (isQuotaError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
