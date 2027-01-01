import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  FileSignature,
  FolderOpen,
  Scale,
} from 'lucide-react';
import type { PropertyListing } from '../types';
import type {
  ChecklistOperationId,
  ContractTabId,
  ContractTemplateId,
  DocumentCategoryId,
  ExpedienteRecord,
  ExpedienteStatus,
  OperationKind,
  VaultDocumentMeta,
} from '../lib/contractsTypes';
import {
  CHECKLIST_GROUPS,
  suggestDocumentCategory,
} from '../lib/contractsChecklists';
import { CONTRACT_TEMPLATES, getTemplateMeta } from '../lib/contractsTemplates';
import { GLOSSARY_ENTRIES } from '../lib/contractsGlossary';
import {
  loadContractsWorkspace,
  makeId,
  saveContractsWorkspace,
  type ContractsWorkspaceState,
} from '../lib/contractsStorage';
import { deleteVaultBlob, saveVaultBlob } from '../lib/contractsIdb';
import {
  deleteDocumentFromFirestore,
  deleteExpedienteFromFirestore,
  isTextLikeDocument,
  loadContractsWorkspaceFromFirestore,
  MAX_INLINE_DOC_TEXT_CHARS,
  saveDocumentToFirestore,
  saveExpedienteToFirestore,
  saveUserPreferencesToFirestore,
} from '../lib/userCloudSync';
import { ContractsGeneratorTab } from './ContractsGeneratorTab';
import { ContractsExpedientesTab } from './ContractsExpedientesTab';
import { ContractsChecklistsTab } from './ContractsChecklistsTab';
import { ContractsGlossaryTab } from './ContractsGlossaryTab';
import { ContractsDocumentViewer } from './ContractsDocumentViewer';

interface ContractsViewProps {
  userId: string;
  isCloudUser?: boolean;
  listings: PropertyListing[];
  onBackToAccount: () => void;
  onBackToSearch: () => void;
}

const TABS: Array<{ id: ContractTabId; label: string; icon: typeof FileSignature }> = [
  { id: 'generador', label: 'Generador de contratos', icon: FileSignature },
  { id: 'expedientes', label: 'Expedientes y archivo', icon: FolderOpen },
  { id: 'checklists', label: 'Checklists de documentos', icon: CheckSquare },
  { id: 'glosario', label: 'Glosario inmobiliario', icon: BookOpen },
];

export function ContractsView({
  userId,
  isCloudUser = false,
  listings,
  onBackToAccount,
  onBackToSearch,
}: ContractsViewProps) {
  const [activeTab, setActiveTab] = useState<ContractTabId>('generador');
  const [selectedTemplateId, setSelectedTemplateId] =
    useState<ContractTemplateId>('alquiler-vivienda-2026');
  const [workspace, setWorkspace] = useState<ContractsWorkspaceState>(() =>
    loadContractsWorkspace(userId)
  );
  const [viewerDocId, setViewerDocId] = useState<string | null>(null);
  const checklistTimerRef = useRef<number | null>(null);
  const pendingChecklistRef = useRef<{
    checked: Record<string, boolean>;
    notes: Record<string, string>;
  } | null>(null);

  const canSyncCloud = Boolean(isCloudUser && userId && userId !== 'guest' && !userId.startsWith('local:'));

  useEffect(() => {
    const local = loadContractsWorkspace(userId);
    setWorkspace(local);
    if (!canSyncCloud) return;
    let active = true;
    void loadContractsWorkspaceFromFirestore(userId, local)
      .then((cloud) => {
        if (active) setWorkspace(cloud);
      })
      .catch(() => {
        // Keep local cache visible if cloud fetch fails
      });
    return () => {
      active = false;
    };
  }, [userId, canSyncCloud]);

  useEffect(() => {
    return () => {
      if (checklistTimerRef.current !== null) {
        window.clearTimeout(checklistTimerRef.current);
        checklistTimerRef.current = null;
      }
    };
  }, []);

  const scheduleChecklistCloudSync = (
    checked: Record<string, boolean>,
    notes: Record<string, string>
  ) => {
    if (!canSyncCloud) return;
    pendingChecklistRef.current = { checked, notes };
    if (checklistTimerRef.current !== null) {
      window.clearTimeout(checklistTimerRef.current);
    }
    checklistTimerRef.current = window.setTimeout(() => {
      checklistTimerRef.current = null;
      const pending = pendingChecklistRef.current;
      pendingChecklistRef.current = null;
      if (pending) {
        void saveUserPreferencesToFirestore(userId, {
          contractsChecklistChecked: pending.checked,
          contractsChecklistNotes: pending.notes,
        }).catch(() => {});
      }
    }, 1000);
  };

  const commit = (updater: (prev: ContractsWorkspaceState) => ContractsWorkspaceState) => {
    setWorkspace((prev) => {
      const next = updater(prev);
      saveContractsWorkspace(userId, next);
      return next;
    });
  };

  const handleCreateExpediente = (input: {
    name: string;
    operation: OperationKind;
    status: ExpedienteStatus;
    address: string;
    reference: string;
    clientName: string;
    notes: string;
  }): ExpedienteRecord => {
    const now = new Date().toISOString();
    const record: ExpedienteRecord = {
      id: makeId('exp'),
      name: input.name,
      operation: input.operation,
      status: input.status,
      address: input.address,
      reference: input.reference,
      clientName: input.clientName,
      notes: input.notes,
      createdAt: now,
      updatedAt: now,
    };
    commit((prev) => ({
      ...prev,
      expedientes: [record, ...prev.expedientes],
    }));
    if (canSyncCloud) {
      void saveExpedienteToFirestore(userId, record).catch(() => {});
    }
    return record;
  };

  const handleUpdateExpediente = (id: string, patch: Partial<ExpedienteRecord>) => {
    const now = new Date().toISOString();
    let updatedRecord: ExpedienteRecord | null = null;
    commit((prev) => ({
      ...prev,
      expedientes: prev.expedientes.map((ex) => {
        if (ex.id !== id) return ex;
        updatedRecord = { ...ex, ...patch, updatedAt: now };
        return updatedRecord;
      }),
    }));
    if (canSyncCloud && updatedRecord) {
      void saveExpedienteToFirestore(userId, updatedRecord).catch(() => {});
    }
  };

  const handleDeleteExpediente = (id: string) => {
    const docsToDelete = workspace.documents.filter((d) => d.expedienteId === id);
    docsToDelete.forEach((d) => {
      void deleteVaultBlob(d.id);
    });
    commit((prev) => ({
      ...prev,
      expedientes: prev.expedientes.filter((ex) => ex.id !== id),
      documents: prev.documents.filter((d) => d.expedienteId !== id),
    }));
    if (canSyncCloud) {
      void deleteExpedienteFromFirestore(
        userId,
        id,
        docsToDelete.map((d) => d.id)
      ).catch(() => {});
    }
    if (viewerDocId && docsToDelete.some((d) => d.id === viewerDocId)) {
      setViewerDocId(null);
    }
  };

  const handleUploadFiles = async ({
    files,
    expedienteId,
    categoryOverride,
    tags = [],
  }: {
    files: File[];
    expedienteId: string;
    categoryOverride?: DocumentCategoryId | 'auto';
    tags?: string[];
  }) => {
    const now = new Date().toISOString();
    const newMetas: VaultDocumentMeta[] = [];

    for (const file of files) {
      const id = makeId('doc');
      await saveVaultBlob(id, file);
      const category =
        categoryOverride && categoryOverride !== 'auto'
          ? categoryOverride
          : suggestDocumentCategory(file.name);
      const mimeType = file.type || 'application/octet-stream';
      let contentText: string | undefined;
      if (isTextLikeDocument(mimeType, file.name) && file.size <= MAX_INLINE_DOC_TEXT_CHARS) {
        try {
          const text = await file.text();
          if (text.length <= MAX_INLINE_DOC_TEXT_CHARS) {
            contentText = text;
          }
        } catch {
          // leave metadata-only
        }
      }
      newMetas.push({
        id,
        expedienteId,
        title: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
        fileName: file.name,
        category,
        mimeType,
        sizeBytes: file.size,
        tags,
        notes: '',
        source: 'upload',
        ...(contentText !== undefined
          ? { contentText, contentStoredInCloud: true }
          : { contentStoredInCloud: false }),
        createdAt: now,
        updatedAt: now,
      });
    }

    let touchedExp: ExpedienteRecord | null = null;
    commit((prev) => ({
      ...prev,
      documents: [...newMetas, ...prev.documents],
      expedientes: prev.expedientes.map((ex) => {
        if (ex.id !== expedienteId) return ex;
        touchedExp = { ...ex, updatedAt: now };
        return touchedExp;
      }),
    }));
    if (canSyncCloud) {
      for (const meta of newMetas) {
        void saveDocumentToFirestore(userId, meta).catch(() => {});
      }
      if (touchedExp) {
        void saveExpedienteToFirestore(userId, touchedExp).catch(() => {});
      }
    }
  };

  const handleSaveGeneratedToExpediente = async ({
    templateId,
    title,
    expedienteId,
    newExpedienteName,
    htmlContent,
  }: {
    templateId: ContractTemplateId;
    title: string;
    expedienteId: string | '__new__';
    newExpedienteName?: string;
    htmlContent: string;
  }) => {
    const meta = getTemplateMeta(templateId);
    const now = new Date().toISOString();
    let targetId = expedienteId;
    let extraExpediente: ExpedienteRecord | null = null;

    if (targetId === '__new__') {
      targetId = makeId('exp');
      extraExpediente = {
        id: targetId,
        name: newExpedienteName || `${meta.shortTitle} · ${new Date().toLocaleDateString('es-ES')}`,
        operation: meta.suggestedOperation,
        status: 'en_curso',
        address: '',
        reference: '',
        clientName: '',
        notes: 'Expediente creado al guardar documento generado.',
        createdAt: now,
        updatedAt: now,
      };
    }

    const docId = makeId('doc');
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    await saveVaultBlob(docId, blob);

    const canInlineHtml = htmlContent.length <= MAX_INLINE_DOC_TEXT_CHARS;
    const newDoc: VaultDocumentMeta = {
      id: docId,
      expedienteId: targetId,
      title,
      fileName: `${templateId}.html`,
      category: meta.suggestedCategory,
      mimeType: 'text/html',
      sizeBytes: blob.size,
      tags: ['generado', 'rastreapisos'],
      notes: `Base legal: ${meta.legalBasis}`,
      source: 'generado',
      templateId,
      ...(canInlineHtml
        ? { contentText: htmlContent, contentStoredInCloud: true }
        : { contentStoredInCloud: false }),
      createdAt: now,
      updatedAt: now,
    };

    let touchedExp: ExpedienteRecord | null = extraExpediente;
    commit((prev) => ({
      ...prev,
      expedientes: extraExpediente
        ? [extraExpediente, ...prev.expedientes]
        : prev.expedientes.map((ex) => {
            if (ex.id !== targetId) return ex;
            touchedExp = { ...ex, updatedAt: now };
            return touchedExp;
          }),
      documents: [newDoc, ...prev.documents],
    }));
    if (canSyncCloud) {
      if (touchedExp) {
        void saveExpedienteToFirestore(userId, touchedExp).catch(() => {});
      }
      void saveDocumentToFirestore(userId, newDoc).catch(() => {});
    }
  };

  const handleUpdateDocMeta = (
    id: string,
    patch: Partial<Pick<VaultDocumentMeta, 'title' | 'category' | 'expedienteId' | 'notes' | 'tags'>>
  ) => {
    const now = new Date().toISOString();
    let updatedDoc: VaultDocumentMeta | null = null;
    commit((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => {
        if (d.id !== id) return d;
        updatedDoc = { ...d, ...patch, updatedAt: now };
        return updatedDoc;
      }),
    }));
    if (canSyncCloud && updatedDoc) {
      void saveDocumentToFirestore(userId, updatedDoc).catch(() => {});
    }
  };

  const handleDeleteDocument = (id: string) => {
    void deleteVaultBlob(id);
    commit((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== id),
    }));
    if (canSyncCloud) {
      void deleteDocumentFromFirestore(userId, id).catch(() => {});
    }
    if (viewerDocId === id) setViewerDocId(null);
  };

  const handleToggleChecklist = (itemId: string) => {
    commit((prev) => {
      const nextChecked = {
        ...prev.checklistChecked,
        [itemId]: !prev.checklistChecked[itemId],
      };
      scheduleChecklistCloudSync(nextChecked, prev.checklistNotes);
      return {
        ...prev,
        checklistChecked: nextChecked,
      };
    });
  };

  const handleChangeChecklistNote = (itemId: string, note: string) => {
    commit((prev) => {
      const nextNotes = {
        ...prev.checklistNotes,
        [itemId]: note,
      };
      scheduleChecklistCloudSync(prev.checklistChecked, nextNotes);
      return {
        ...prev,
        checklistNotes: nextNotes,
      };
    });
  };

  const handleResetChecklistGroup = (groupId: ChecklistOperationId) => {
    const group = CHECKLIST_GROUPS.find((g) => g.id === groupId);
    if (!group) return;
    commit((prev) => {
      const nextChecked = { ...prev.checklistChecked };
      const nextNotes = { ...prev.checklistNotes };
      for (const item of group.items) {
        delete nextChecked[item.id];
        delete nextNotes[item.id];
      }
      scheduleChecklistCloudSync(nextChecked, nextNotes);
      return {
        ...prev,
        checklistChecked: nextChecked,
        checklistNotes: nextNotes,
      };
    });
  };

  const openGeneratorWith = (templateId: ContractTemplateId) => {
    setSelectedTemplateId(templateId);
    setActiveTab('generador');
  };

  const activeViewerDoc = viewerDocId
    ? workspace.documents.find((d) => d.id === viewerDocId)
    : undefined;

  return (
    <div className="space-y-5 pb-10" data-testid="contratos-view">
      {/* Header banner */}
      <header className="rounded-2xl border border-[#dce3ec] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#4f6278]">
              <button
                type="button"
                onClick={onBackToAccount}
                className="inline-flex items-center gap-1 text-[#0073b7] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mi cuenta</span>
              </button>
              <span aria-hidden="true">/</span>
              <span>Contratos y expedientes</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#06143d] sm:text-3xl">
              Contratos y archivo documental
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-[#4f6278]">
              Generador profesional adaptado a la LAU y Ley de Vivienda (2026/2027), gestión de expedientes con adjuntos y visor, checklists interactivos y glosario jurídico completo.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex h-9 items-center rounded-lg border border-[#d6dee8] bg-white px-3.5 text-xs font-bold text-[#0f2342] hover:bg-[#f4f6f9]"
            >
              Ir al buscador
            </button>
          </div>
        </div>

        {/* Summary metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#eef2f6] pt-4 sm:grid-cols-4">
          <div>
            <p className="text-[11px] font-bold text-[#64748b]">Plantillas legales</p>
            <p className="font-mono text-xl font-extrabold text-[#06143d] tabular-nums">
              {CONTRACT_TEMPLATES.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-[#64748b]">Expedientes</p>
            <p className="font-mono text-xl font-extrabold text-[#06143d] tabular-nums">
              {workspace.expedientes.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-[#64748b]">Documentos archivados</p>
            <p className="font-mono text-xl font-extrabold text-[#0b7a4b] tabular-nums">
              {workspace.documents.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-[#64748b]">Términos en glosario</p>
            <p className="font-mono text-xl font-extrabold text-[#0073b7] tabular-nums">
              {GLOSSARY_ENTRIES.length}
            </p>
          </div>
        </div>

        {/* Tab bar */}
        <nav
          role="tablist"
          aria-label="Secciones de contratos"
          className="mt-5 flex flex-wrap gap-1.5 border-t border-[#eef2f6] pt-4"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                data-testid={`contratos-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg px-4 text-xs font-extrabold transition-colors ${
                  active
                    ? 'bg-[#0f2342] text-white'
                    : 'bg-[#f4f6f9] text-[#4f6278] hover:bg-[#e2e8f0] hover:text-[#0f2342]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Active tab */}
      {activeTab === 'generador' && (
        <ContractsGeneratorTab
          selectedTemplateId={selectedTemplateId}
          onSelectTemplate={setSelectedTemplateId}
          listings={listings}
          expedientes={workspace.expedientes}
          onSaveToExpediente={handleSaveGeneratedToExpediente}
        />
      )}

      {activeTab === 'expedientes' && (
        <ContractsExpedientesTab
          expedientes={workspace.expedientes}
          documents={workspace.documents}
          onCreateExpediente={handleCreateExpediente}
          onUpdateExpediente={handleUpdateExpediente}
          onDeleteExpediente={handleDeleteExpediente}
          onUploadFiles={handleUploadFiles}
          onOpenViewer={(doc) => setViewerDocId(doc.id)}
          onDeleteDocument={handleDeleteDocument}
        />
      )}

      {activeTab === 'checklists' && (
        <ContractsChecklistsTab
          checked={workspace.checklistChecked}
          notes={workspace.checklistNotes}
          onToggleItem={handleToggleChecklist}
          onChangeNote={handleChangeChecklistNote}
          onResetGroup={handleResetChecklistGroup}
          onOpenGenerator={openGeneratorWith}
        />
      )}

      {activeTab === 'glosario' && (
        <ContractsGlossaryTab onOpenGenerator={openGeneratorWith} />
      )}

      {/* Legal disclaimer */}
      <footer className="flex items-start gap-2.5 rounded-xl border border-[#dce3ec] bg-[#f8fafc] px-4 py-3 text-xs text-[#4f6278]">
        <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[#0f2342]" aria-hidden="true" />
        <p className="leading-relaxed">
          Los modelos y explicaciones del glosario tienen carácter informativo y están actualizados conforme al marco general español (LAU, Ley 12/2023, IRAV INE, Código Civil y LCCI). Los expedientes, checklists, contratos generados y archivos de texto pequeños se sincronizan en Firestore con tu cuenta de usuario; los adjuntos binarios grandes (PDF/imágenes) conservan sus metadatos en la nube y el archivo original en tu navegador (IndexedDB). Antes de firmar operaciones complejas o en zonas tensionadas, revisa el documento con un abogado o gestor inmobiliario colegiado.
        </p>
      </footer>

      {activeViewerDoc && (
        <ContractsDocumentViewer
          doc={activeViewerDoc}
          expediente={workspace.expedientes.find(
            (e) => e.id === activeViewerDoc.expedienteId
          )}
          expedientes={workspace.expedientes}
          onClose={() => setViewerDocId(null)}
          onUpdateMeta={handleUpdateDocMeta}
          onDelete={handleDeleteDocument}
        />
      )}
    </div>
  );
}
