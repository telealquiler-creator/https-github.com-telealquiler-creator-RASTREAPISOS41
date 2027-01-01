export type ContractTabId = 'generador' | 'expedientes' | 'checklists' | 'glosario';

export type ContractTemplateId =
  | 'alquiler-vivienda-2026'
  | 'encargo-alquiler'
  | 'encargo-venta'
  | 'hoja-visita'
  | 'reconocimiento-honorarios'
  | 'entrega-llaves'
  | 'devolucion-llaves'
  | 'solicitud-docs-venta'
  | 'solicitud-docs-compra'
  | 'solicitud-docs-alquiler-vivienda'
  | 'solicitud-docs-alquiler-habitacion'
  | 'solicitud-docs-hipoteca';

export type ContractTemplateGroup =
  | 'arrendamiento'
  | 'agencia'
  | 'llaves'
  | 'solicitudes';

export type OperationKind =
  | 'venta'
  | 'compra'
  | 'alquiler_vivienda'
  | 'alquiler_habitacion'
  | 'hipoteca'
  | 'gestion_agencia'
  | 'otro';

export type DocumentCategoryId =
  | 'escrituras'
  | 'nota_simple'
  | 'ibi_catastro'
  | 'nominas_solvencia'
  | 'contratos_arras'
  | 'cee_tecnicos'
  | 'comunidad_suministros'
  | 'hipoteca_banca'
  | 'identificacion'
  | 'fianza_pagos'
  | 'impuestos_hacienda'
  | 'otros';

export type ExpedienteStatus =
  | 'en_curso'
  | 'pendiente_docs'
  | 'firma_proxima'
  | 'cerrado';

export type ChecklistOperationId =
  | 'venta'
  | 'compra'
  | 'alquiler_vivienda'
  | 'alquiler_habitacion'
  | 'hipoteca';

export type GlossaryCategoryId =
  | 'registro_propiedad'
  | 'tecnicos_habitabilidad'
  | 'fiscal_comunidad'
  | 'compraventa_mediacion'
  | 'arrendamiento_llaves'
  | 'hipoteca_banca'
  | 'identidad_solvencia';

export type LegalRequirementLevel =
  | 'obligatorio_ley'
  | 'obligatorio_practica'
  | 'recomendado';

export interface ContractFieldOption {
  value: string;
  label: string;
}

export interface ContractFieldDef {
  key: string;
  label: string;
  section: string;
  type: 'text' | 'textarea' | 'date' | 'number' | 'select' | 'checkbox';
  placeholder?: string;
  helper?: string;
  options?: ContractFieldOption[];
  half?: boolean;
  rows?: number;
}

export interface ContractTemplateMeta {
  id: ContractTemplateId;
  title: string;
  shortTitle: string;
  group: ContractTemplateGroup;
  groupLabel: string;
  badge: string;
  legalBasis: string;
  description: string;
  suggestedCategory: DocumentCategoryId;
  suggestedOperation: OperationKind;
  fields: ContractFieldDef[];
}

export interface GeneratedSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface GeneratedDocument {
  templateId: ContractTemplateId;
  title: string;
  subtitle: string;
  legalBasis: string;
  referenceCode: string;
  datePlaceLine: string;
  sections: GeneratedSection[];
  signatures: Array<{ role: string; name: string; idLabel: string }>;
  footerNotice: string;
}

export interface ExpedienteRecord {
  id: string;
  name: string;
  operation: OperationKind;
  status: ExpedienteStatus;
  address: string;
  reference: string;
  clientName: string;
  clientPhone?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface VaultDocumentMeta {
  id: string;
  expedienteId: string;
  title: string;
  fileName: string;
  category: DocumentCategoryId;
  mimeType: string;
  sizeBytes: number;
  tags: string[];
  notes: string;
  source: 'upload' | 'generado';
  templateId?: ContractTemplateId;
  /** Optional inline text content synced to Firestore for generated HTML / small text files. */
  contentText?: string;
  /** True when the document content itself is persisted in Firestore (otherwise only metadata is synced). */
  contentStoredInCloud?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContractsDraftRecord {
  id: string;
  templateId: ContractTemplateId;
  title: string;
  values: Record<string, string>;
  updatedAt: string;
}

export interface ChecklistItemDef {
  id: string;
  label: string;
  who: 'propietario' | 'comprador' | 'inquilino' | 'solicitante' | 'agencia' | 'banco';
  required: boolean;
  category: DocumentCategoryId;
  detail: string;
  tip?: string;
}

export interface ChecklistGroupDef {
  id: ChecklistOperationId;
  title: string;
  shortTitle: string;
  subtitle: string;
  templateId: ContractTemplateId;
  items: ChecklistItemDef[];
}

export interface GlossaryEntry {
  id: string;
  title: string;
  acronym?: string;
  category: GlossaryCategoryId;
  requirement: LegalRequirementLevel;
  operations: ChecklistOperationId[];
  summary: string;
  legalBasis: string;
  issuer: string;
  whoProvides: string;
  validity: string;
  verifyChecklist: string[];
  warning: string;
  relatedTemplateId?: ContractTemplateId;
}
