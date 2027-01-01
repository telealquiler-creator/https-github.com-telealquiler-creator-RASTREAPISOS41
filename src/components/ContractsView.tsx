import { useEffect, useState } from 'react';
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
import { ContractsGeneratorTab } from './ContractsGeneratorTab';
import { ContractsExpedientesTab } from './ContractsExpedientesTab';
import { ContractsChecklistsTab } from './ContractsChecklistsTab';
import { ContractsGlossaryTab } from './ContractsGlossaryTab';
import { ContractsDocumentViewer } from './ContractsDocumentViewer';

interface ContractsViewProps {
  userId: string;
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

  useEffect(() => {
    setWorkspace(loadContractsWorkspace(userId));
  }, [userId]);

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
    return record;
  };

  const handleUpdateExpediente = (id: string, patch: Partial<ExpedienteRecord>) => {
    const now = new Date().toISOString();
    commit((prev) => ({
      ...prev,
      expedientes: prev.expedientes.map((ex) =>
        ex.id === id ? { ...ex, ...patch, updatedAt: now } : ex
      ),
    }));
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
      newMetas.push({
        id,
        expedienteId,
        title: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
        fileName: file.name,
        category,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        tags,
        notes: '',
        source: 'upload',
        createdAt: now,
        updatedAt: now,
      });
    }

    commit((prev) => ({
      ...prev,
      documents: [...newMetas, ...prev.documents],
      expedientes: prev.expedientes.map((ex) =>
        ex.id === expedienteId ? { ...ex, updatedAt: now } : ex
      ),
    }));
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
      createdAt: now,
      updatedAt: now,
    };

    commit((prev) => ({
      ...prev,
      expedientes: extraExpediente
        ? [extraExpediente, ...prev.expedientes]
        : prev.expedientes.map((ex) =>
            ex.id === targetId ? { ...ex, updatedAt: now } : ex
          ),
      documents: [newDoc, ...prev.documents],
    }));
  };

  const handleUpdateDocMeta = (
    id: string,
    patch: Partial<Pick<VaultDocumentMeta, 'title' | 'category' | 'expedienteId' | 'notes' | 'tags'>>
  ) => {
    const now = new Date().toISOString();
    commit((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === id ? { ...d, ...patch, updatedAt: now } : d
      ),
    }));
  };

  const handleDeleteDocument = (id: string) => {
    void deleteVaultBlob(id);
    commit((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== id),
    }));
    if (viewerDocId === id) setViewerDocId(null);
  };

  const handleToggleChecklist = (itemId: string) => {
    commit((prev) => ({
      ...prev,
      checklistChecked: {
        ...prev.checklistChecked,
        [itemId]: !prev.checklistChecked[itemId],
      },
    }));
  };

  const handleChangeChecklistNote = (itemId: string, note: string) => {
    commit((prev) => ({
      ...prev,
      checklistNotes: {
        ...prev.checklistNotes,
        [itemId]: note,
      },
    }));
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
          Los modelos y explicaciones del glosario tienen carácter informativo y están actualizados conforme al marco general español (LAU, Ley 12/2023, IRAV INE, Código Civil y LCCI). Los archivos adjuntados a expedientes se almacenan de forma privada en tu navegador (IndexedDB). Antes de firmar operaciones complejas o en zonas tensionadas, revisa el documento con un abogado o gestor inmobiliario colegiado.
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
