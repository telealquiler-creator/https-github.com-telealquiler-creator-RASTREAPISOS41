import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Link2,
  Lock,
  Mail,
  MessageCircle,
  Paperclip,
  Phone,
  Plus,
  Search,
  Shuffle,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  type AgencyBuyerDemand,
  type AgencyDocument,
  type AgencyDocumentCategory,
  type AgencyDossier,
  type AgencyDossierStage,
  type AgencyMicrositeConfig,
  type AgencyOperation,
  type AgencyProperty,
  type AgencyPropertyType,
  formatAgencyPrice,
} from '../lib/agencyMicrosite';
import {
  AGENCY_DOCUMENT_CATEGORIES,
  AGENCY_DOSSIER_STAGES,
  buildDefaultDossierChecklist,
  findMatchesForBuyer,
  findMatchesForProperty,
  formatFileSize,
  generateDossierCode,
} from '../lib/agencyCrmMatching';
import { ScreenshotListingImporter } from './ScreenshotListingImporter';
import type {
  CroppedListingPhoto,
  ExtractedScreenshotPayload,
} from '../lib/screenshotPhotoCrop';

export type CrmSubTab =
  | 'overview'
  | 'properties'
  | 'buyers'
  | 'matches'
  | 'dossiers'
  | 'documents';

interface AgencyCrmWorkspaceProps {
  agency: AgencyMicrositeConfig;
  onUpdateAgency: (updated: AgencyMicrositeConfig) => void;
  onNotify: (msg: string) => void;
}

const PROPERTY_TYPES: AgencyPropertyType[] = [
  'Piso',
  'Ático',
  'Chalet',
  'Estudio',
  'Habitación',
  'Local',
];

const MAX_INLINE_FILE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB safe limit for local state/storage

function toDigits(raw?: string): string {
  return (raw || '').replace(/\D+/g, '');
}

export function AgencyCrmWorkspace({
  agency,
  onUpdateAgency,
  onNotify,
}: AgencyCrmWorkspaceProps) {
  const [subTab, setSubTab] = useState<CrmSubTab>('overview');
  const [matchDirection, setMatchDirection] = useState<'by_buyer' | 'by_property'>('by_buyer');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  const [propQuery, setPropQuery] = useState('');
  const [propFilter, setPropFilter] = useState<'all' | 'published' | 'private'>('all');
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [showPropForm, setShowPropForm] = useState(false);
  const [propGalleryPhotos, setPropGalleryPhotos] = useState<string[]>([]);

  const [propForm, setPropForm] = useState({
    reference: '',
    title: '',
    operation: 'Venta' as AgencyOperation,
    propertyType: 'Piso' as AgencyPropertyType,
    price: '',
    city: agency.city || 'València',
    neighborhood: '',
    address: '',
    areaSqm: '85',
    rooms: '3',
    bathrooms: '2',
    published: true,
    cadastralRef: '',
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    ownerIdDoc: '',
    ownerNotes: '',
    coOwnerName: '',
    coOwnerPhone: '',
    coOwnerEmail: '',
    coOwnerSharePct: '',
  });

  const [showBuyerForm, setShowBuyerForm] = useState(false);
  const [buyerForm, setBuyerForm] = useState({
    name: '',
    phone: '',
    email: '',
    operation: 'Venta' as AgencyOperation,
    propertyType: 'Piso' as AgencyPropertyType,
    zones: '',
    minBudget: '',
    maxBudget: '',
    minRooms: '2',
    urgency: 'Alta' as AgencyBuyerDemand['urgency'],
    notes: '',
  });

  const [showDossierForm, setShowDossierForm] = useState(false);
  const [dossierForm, setDossierForm] = useState({
    title: '',
    propertyId: agency.properties[0]?.id || '',
    buyerDemandId: '',
    stage: 'Captación' as AgencyDossierStage,
  });
  const [selectedDossierId, setSelectedDossierId] = useState<string | null>(null);
  const [dossierNoteDraft, setDossierNoteDraft] = useState('');

  const [docCategoryFilter, setDocCategoryFilter] = useState<'Todas' | AgencyDocumentCategory>('Todas');
  const [docQuery, setDocQuery] = useState('');
  const [docForm, setDocForm] = useState({
    title: '',
    category: 'Nota simple' as AgencyDocumentCategory,
    linkedPropertyId: '',
    linkedDossierId: '',
    externalUrl: '',
    notes: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docError, setDocError] = useState<string | null>(null);

  const documents = agency.documents || [];
  const dossiers = agency.dossiers || [];

  const propertyById = useMemo(
    () => new Map(agency.properties.map((p) => [p.id, p])),
    [agency.properties]
  );
  const buyerById = useMemo(
    () => new Map(agency.buyers.map((b) => [b.id, b])),
    [agency.buyers]
  );

  // Aggregate strong matches (>= 60%) for transparent KPI & overview
  const allStrongMatches = useMemo(() => {
    let count = 0;
    for (const buyer of agency.buyers) {
      count += findMatchesForBuyer(buyer, agency.properties, 60).length;
    }
    return count;
  }, [agency.buyers, agency.properties]);

  const privatePendingProps = useMemo(
    () => agency.properties.filter((p) => p.published === false),
    [agency.properties]
  );

  const filteredProperties = useMemo(() => {
    const q = propQuery.trim().toLowerCase();
    return agency.properties.filter((p) => {
      if (propFilter === 'published' && p.published === false) return false;
      if (propFilter === 'private' && p.published !== false) return false;
      if (!q) return true;
      return `${p.reference} ${p.title} ${p.address} ${p.neighborhood} ${p.city} ${p.ownerName || ''} ${p.ownerPhone || ''} ${p.ownerEmail || ''} ${p.coOwnerName || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [agency.properties, propQuery, propFilter]);

  const filteredDocuments = useMemo(() => {
    const q = docQuery.trim().toLowerCase();
    return documents.filter((d) => {
      if (docCategoryFilter !== 'Todas' && d.category !== docCategoryFilter) return false;
      if (!q) return true;
      return `${d.title} ${d.fileName} ${d.category} ${d.notes || ''}`.toLowerCase().includes(q);
    });
  }, [documents, docCategoryFilter, docQuery]);

  const openNewPropertyForm = () => {
    setEditingPropertyId(null);
    setPropGalleryPhotos([]);
    setPropForm({
      reference: `INV-${String(agency.properties.length + 101)}`,
      title: '',
      operation: 'Venta',
      propertyType: 'Piso',
      price: '',
      city: agency.city || 'València',
      neighborhood: '',
      address: '',
      areaSqm: '85',
      rooms: '3',
      bathrooms: '2',
      published: true,
      cadastralRef: '',
      ownerName: '',
      ownerPhone: '',
      ownerEmail: '',
      ownerIdDoc: '',
      ownerNotes: '',
      coOwnerName: '',
      coOwnerPhone: '',
      coOwnerEmail: '',
      coOwnerSharePct: '',
    });
    setShowPropForm(true);
    setSubTab('properties');
  };

  const openEditPropertyForm = (p: AgencyProperty) => {
    setEditingPropertyId(p.id);
    setPropGalleryPhotos(
      p.gallery && p.gallery.length > 0 ? p.gallery : p.imageUrl ? [p.imageUrl] : []
    );
    setPropForm({
      reference: p.reference,
      title: p.title,
      operation: p.operation,
      propertyType: p.propertyType,
      price: String(p.price || ''),
      city: p.city,
      neighborhood: p.neighborhood,
      address: p.address,
      areaSqm: String(p.areaSqm || ''),
      rooms: String(p.rooms || 0),
      bathrooms: String(p.bathrooms || 0),
      published: p.published !== false,
      cadastralRef: p.cadastralRef || '',
      ownerName: p.ownerName || '',
      ownerPhone: p.ownerPhone || '',
      ownerEmail: p.ownerEmail || '',
      ownerIdDoc: p.ownerIdDoc || '',
      ownerNotes: p.ownerNotes || '',
      coOwnerName: p.coOwnerName || '',
      coOwnerPhone: p.coOwnerPhone || '',
      coOwnerEmail: p.coOwnerEmail || '',
      coOwnerSharePct: p.coOwnerSharePct || '',
    });
    setShowPropForm(true);
    setSubTab('properties');
  };

  const handleApplyCrmScreenshot = ({
    data,
    photos,
  }: {
    data: ExtractedScreenshotPayload;
    photos: CroppedListingPhoto[];
  }) => {
    setPropForm((prev) => {
      const fullStreet = [data.street, data.streetNumber].filter(Boolean).join(', ');
      return {
        ...prev,
        title: data.title || prev.title,
        operation:
          data.operation === 'Venta' || data.operation === 'Alquiler'
            ? data.operation
            : prev.operation,
        propertyType:
          data.type && (PROPERTY_TYPES as string[]).includes(data.type)
            ? (data.type as AgencyPropertyType)
            : prev.propertyType,
        price: data.price ? data.price.replace(/[^\d]/g, '') : prev.price,
        city: data.city || prev.city,
        neighborhood: data.neighborhood || prev.neighborhood,
        address: fullStreet || prev.address,
        areaSqm: data.areaSqm ? data.areaSqm.replace(/[^\d]/g, '') : prev.areaSqm,
        rooms: data.rooms ? data.rooms.replace(/[^\d]/g, '') : prev.rooms,
        bathrooms: data.bathrooms ? data.bathrooms.replace(/[^\d]/g, '') : prev.bathrooms,
        ownerName: data.advertiserName || prev.ownerName,
        ownerPhone: data.phoneFull || prev.ownerPhone,
        ownerEmail: data.ownerEmail || prev.ownerEmail,
        ownerNotes: data.description
          ? `${prev.ownerNotes ? `${prev.ownerNotes}\n` : ''}${data.description}`.slice(0, 600)
          : prev.ownerNotes,
      };
    });
    if (photos.length > 0) {
      setPropGalleryPhotos(photos.map((p) => p.dataUrl));
    }
    onNotify(
      photos.length > 0
        ? `Datos y ${photos.length} foto${photos.length === 1 ? '' : 's'} separada${photos.length === 1 ? '' : 's'} extraída${photos.length === 1 ? '' : 's'} de la captura.`
        : 'Datos extraídos de la captura.'
    );
  };

  const handleSaveProperty = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(propForm.price) || 0;
    if (!propForm.address.trim() && !propForm.neighborhood.trim() && !propForm.title.trim()) {
      onNotify('Indica al menos el título, calle o barrio del inmueble.');
      return;
    }

    if (editingPropertyId) {
      const updatedProps = agency.properties.map((p) =>
        p.id === editingPropertyId
          ? {
              ...p,
              reference: propForm.reference.trim() || p.reference,
              title:
                propForm.title.trim() ||
                `${propForm.propertyType} en ${propForm.neighborhood.trim() || propForm.city}`,
              operation: propForm.operation,
              propertyType: propForm.propertyType,
              price: numericPrice || p.price,
              city: propForm.city.trim() || p.city,
              neighborhood: propForm.neighborhood.trim() || p.neighborhood,
              address: propForm.address.trim() || p.address,
              areaSqm: Number(propForm.areaSqm) || p.areaSqm,
              rooms: Number(propForm.rooms) || 0,
              bathrooms: Number(propForm.bathrooms) || 0,
              published: propForm.published,
              imageUrl: propGalleryPhotos[0] || p.imageUrl,
              gallery: propGalleryPhotos.length > 0 ? propGalleryPhotos : p.gallery,
              cadastralRef: propForm.cadastralRef.trim() || undefined,
              ownerName: propForm.ownerName.trim() || undefined,
              ownerPhone: propForm.ownerPhone.trim() || undefined,
              ownerEmail: propForm.ownerEmail.trim() || undefined,
              ownerIdDoc: propForm.ownerIdDoc.trim() || undefined,
              ownerNotes: propForm.ownerNotes.trim() || undefined,
              coOwnerName: propForm.coOwnerName.trim() || undefined,
              coOwnerPhone: propForm.coOwnerPhone.trim() || undefined,
              coOwnerEmail: propForm.coOwnerEmail.trim() || undefined,
              coOwnerSharePct: propForm.coOwnerSharePct.trim() || undefined,
            }
          : p
      );
      onUpdateAgency({ ...agency, properties: updatedProps });
      onNotify('Ficha de inmueble y propietarios actualizada.');
    } else {
      const created: AgencyProperty = {
        id: `prop-crm-${Date.now().toString(36)}`,
        reference: propForm.reference.trim() || `INV-${agency.properties.length + 101}`,
        title:
          propForm.title.trim() ||
          `${propForm.propertyType} en ${propForm.neighborhood.trim() || propForm.city}`,
        operation: propForm.operation,
        propertyType: propForm.propertyType,
        price: numericPrice,
        city: propForm.city.trim() || 'València',
        neighborhood: propForm.neighborhood.trim() || propForm.city.trim() || 'Centro',
        address: propForm.address.trim() || propForm.neighborhood.trim() || 'Pendiente',
        areaSqm: Number(propForm.areaSqm) || 0,
        rooms: Number(propForm.rooms) || 0,
        bathrooms: Number(propForm.bathrooms) || 0,
        floor: 'Consultar',
        description: `${propForm.propertyType} gestionado desde el CRM inmobiliario.`,
        imageUrl:
          propGalleryPhotos[0] ||
          '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
        gallery: propGalleryPhotos.length > 0 ? propGalleryPhotos : undefined,
        features: [],
        lat: agency.officeLat || 39.4699,
        lng: agency.officeLng || -0.3763,
        status: 'disponible',
        featured: false,
        published: propForm.published,
        cadastralRef: propForm.cadastralRef.trim() || undefined,
        ownerName: propForm.ownerName.trim() || undefined,
        ownerPhone: propForm.ownerPhone.trim() || undefined,
        ownerEmail: propForm.ownerEmail.trim() || undefined,
        ownerIdDoc: propForm.ownerIdDoc.trim() || undefined,
        ownerNotes: propForm.ownerNotes.trim() || undefined,
        coOwnerName: propForm.coOwnerName.trim() || undefined,
        coOwnerPhone: propForm.coOwnerPhone.trim() || undefined,
        coOwnerEmail: propForm.coOwnerEmail.trim() || undefined,
        coOwnerSharePct: propForm.coOwnerSharePct.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      onUpdateAgency({ ...agency, properties: [created, ...agency.properties] });
      onNotify('Nuevo inmueble añadido al CRM.');
    }

    setShowPropForm(false);
    setEditingPropertyId(null);
  };

  const handleTogglePublished = (propId: string) => {
    const nextProps = agency.properties.map((p) =>
      p.id === propId ? { ...p, published: p.published === false ? true : false } : p
    );
    onUpdateAgency({ ...agency, properties: nextProps });
    onNotify('Visibilidad pública del inmueble actualizada.');
  };

  const handleSaveBuyer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerForm.name.trim()) return;
    const created: AgencyBuyerDemand = {
      id: `buy-crm-${Date.now().toString(36)}`,
      referenceCode: `DEM-${String(agency.buyers.length + 1).padStart(3, '0')}`,
      name: buyerForm.name.trim(),
      phone: buyerForm.phone.trim(),
      email: buyerForm.email.trim(),
      operation: buyerForm.operation,
      propertyType: buyerForm.propertyType,
      zones: buyerForm.zones.trim() || agency.city || 'València',
      minBudget: Number(buyerForm.minBudget) || 0,
      maxBudget: Number(buyerForm.maxBudget) || 0,
      minRooms: Number(buyerForm.minRooms) || 1,
      urgency: buyerForm.urgency,
      notes: buyerForm.notes.trim(),
      createdAt: new Date().toISOString(),
    };
    onUpdateAgency({ ...agency, buyers: [created, ...agency.buyers] });
    setBuyerForm({
      name: '',
      phone: '',
      email: '',
      operation: 'Venta',
      propertyType: 'Piso',
      zones: '',
      minBudget: '',
      maxBudget: '',
      minRooms: '2',
      urgency: 'Alta',
      notes: '',
    });
    setShowBuyerForm(false);
    onNotify('Comprador / inquilino guardado y cruzado automáticamente.');
  };

  const handleCreateDossierQuick = (propertyId: string, buyerDemandId?: string) => {
    const prop = propertyById.get(propertyId);
    if (!prop) return;
    const buyer = buyerDemandId ? buyerById.get(buyerDemandId) : undefined;
    const now = new Date().toISOString();
    const dossier: AgencyDossier = {
      id: `exp-${Date.now().toString(36)}`,
      code: generateDossierCode(dossiers.length),
      title: buyer
        ? `${prop.reference} · ${prop.neighborhood || prop.city} (${buyer.name})`
        : `${prop.reference} · ${prop.neighborhood || prop.city}`,
      operation: prop.operation,
      propertyId: prop.id,
      buyerDemandId: buyer?.id,
      stage: 'Captación',
      checklist: buildDefaultDossierChecklist(prop.operation),
      notes: [
        {
          id: `note-${Date.now().toString(36)}`,
          text: buyer
            ? `Expediente abierto desde cruce con ${buyer.name}.`
            : `Expediente abierto para la ficha ${prop.reference}.`,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    onUpdateAgency({ ...agency, dossiers: [dossier, ...dossiers] });
    setSelectedDossierId(dossier.id);
    setSubTab('dossiers');
    onNotify(`Expediente ${dossier.code} creado.`);
  };

  const handleCreateDossierForm = (e: React.FormEvent) => {
    e.preventDefault();
    const prop = propertyById.get(dossierForm.propertyId);
    if (!prop) {
      onNotify('Selecciona primero una ficha de inmueble.');
      return;
    }
    const now = new Date().toISOString();
    const dossier: AgencyDossier = {
      id: `exp-${Date.now().toString(36)}`,
      code: generateDossierCode(dossiers.length),
      title:
        dossierForm.title.trim() ||
        `${prop.reference} · ${prop.neighborhood || prop.city}`,
      operation: prop.operation,
      propertyId: prop.id,
      buyerDemandId: dossierForm.buyerDemandId || undefined,
      stage: dossierForm.stage,
      checklist: buildDefaultDossierChecklist(prop.operation),
      notes: [
        {
          id: `note-${Date.now().toString(36)}`,
          text: `Expediente iniciado vinculado a ${prop.reference}.`,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    onUpdateAgency({ ...agency, dossiers: [dossier, ...dossiers] });
    setShowDossierForm(false);
    setSelectedDossierId(dossier.id);
    setDossierForm({
      title: '',
      propertyId: agency.properties[0]?.id || '',
      buyerDemandId: '',
      stage: 'Captación',
    });
    onNotify(`Expediente ${dossier.code} creado.`);
  };

  const handleUpdateDossier = (updated: AgencyDossier) => {
    const next = dossiers.map((d) =>
      d.id === updated.id ? { ...updated, updatedAt: new Date().toISOString() } : d
    );
    onUpdateAgency({ ...agency, dossiers: next });
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocError(null);
    if (!docForm.title.trim() && !selectedFile) {
      setDocError('Añade un título o selecciona un archivo para adjuntar.');
      return;
    }
    if (!selectedFile && !docForm.externalUrl.trim()) {
      setDocError('Adjunta un archivo o indica un enlace externo al documento.');
      return;
    }

    let dataUrl: string | undefined;
    let fileName = selectedFile?.name || 'enlace-externo';
    let mimeType = selectedFile?.type || 'text/uri-list';
    let sizeBytes = selectedFile?.size || 0;

    if (selectedFile) {
      if (selectedFile.size > MAX_INLINE_FILE_BYTES) {
        setDocError(
          'El archivo supera 1,5 MB. Para guardarlo aquí usa un PDF/imagen más ligero o pega su enlace en Google Drive / nube.'
        );
        return;
      }
      dataUrl = await new Promise<string | undefined>((resolve) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(typeof reader.result === 'string' ? reader.result : undefined);
        reader.onerror = () => resolve(undefined);
        reader.readAsDataURL(selectedFile);
      });
    }

    const doc: AgencyDocument = {
      id: `doc-${Date.now().toString(36)}`,
      title: docForm.title.trim() || fileName,
      category: docForm.category,
      fileName,
      mimeType,
      sizeBytes,
      dataUrl,
      externalUrl: docForm.externalUrl.trim() || undefined,
      linkedPropertyId: docForm.linkedPropertyId || undefined,
      linkedDossierId: docForm.linkedDossierId || undefined,
      notes: docForm.notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    onUpdateAgency({ ...agency, documents: [doc, ...documents] });
    setDocForm({
      title: '',
      category: 'Nota simple',
      linkedPropertyId: '',
      linkedDossierId: '',
      externalUrl: '',
      notes: '',
    });
    setSelectedFile(null);
    onNotify('Documento añadido al archivo de la agencia.');
  };

  const activeDossier =
    (selectedDossierId && dossiers.find((d) => d.id === selectedDossierId)) ||
    dossiers[0] ||
    null;

  const subTabs: Array<{ id: CrmSubTab; label: string; icon: typeof Building2; count?: number }> = [
    { id: 'overview', label: 'Resumen', icon: CheckCircle2 },
    { id: 'properties', label: 'Inmuebles y propietarios', icon: Building2, count: agency.properties.length },
    { id: 'buyers', label: 'Compradores e inquilinos', icon: Users, count: agency.buyers.length },
    { id: 'matches', label: 'Cruces', icon: Shuffle, count: allStrongMatches },
    { id: 'dossiers', label: 'Expedientes', icon: FolderOpen, count: dossiers.length },
    { id: 'documents', label: 'Documentos', icon: Paperclip, count: documents.length },
  ];

  return (
    <div data-testid="agency-crm-workspace" className="space-y-5">
      {/* Header banner emphasizing simplicity & transparency */}
      <div className="rounded-2xl border border-[#dce3ec] bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#A68329] uppercase">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CRM inmobiliario · Zona privada del agente</span>
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[#111317]">
              Todo en un sitio, claro y transparente
            </h2>
            <p className="mt-0.5 text-xs text-[#5F6570]">
              Gestiona propietarios y copropietarios en privado, cruza compradores e inquilinos con tu cartera, monta expedientes por inmueble y adjunta documentos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openNewPropertyForm}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111317] px-3 text-xs font-extrabold text-[#D4AD51] hover:bg-black"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Alta inmueble</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowBuyerForm(true);
                setSubTab('buyers');
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#111317] hover:bg-slate-50"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Alta comprador</span>
            </button>
          </div>
        </div>

        {/* Sub-navigation */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#e2e8f0] pt-3">
          {subTabs.map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`crm-subtab-${t.id}`}
                onClick={() => setSubTab(t.id)}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors ${
                  active
                    ? 'border-[#D4AD51] bg-[#FAF7EE] text-[#111317]'
                    : 'border-transparent bg-slate-50 text-[#475569] hover:bg-slate-100'
                }`}
              >
                <t.icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.label}</span>
                {typeof t.count === 'number' && (
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-[#111317] tabular-nums shadow-2xs">
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* SUBTAB 1: OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: 'Inmuebles en cartera', value: agency.properties.length, target: 'properties' as CrmSubTab },
              { label: 'Pendientes de revisar', value: privatePendingProps.length, target: 'properties' as CrmSubTab },
              { label: 'Compradores / inquilinos', value: agency.buyers.length, target: 'buyers' as CrmSubTab },
              { label: 'Cruces fuertes (≥60%)', value: allStrongMatches, target: 'matches' as CrmSubTab },
              { label: 'Expedientes / Docs', value: `${dossiers.length} / ${documents.length}`, target: 'dossiers' as CrmSubTab },
            ].map((kpi) => (
              <button
                key={kpi.label}
                type="button"
                onClick={() => setSubTab(kpi.target)}
                className="rounded-2xl border border-[#dce3ec] bg-white p-4 text-left transition-colors hover:border-[#D4AD51]"
              >
                <p className="font-display text-2xl font-extrabold text-[#111317] tabular-nums">
                  {kpi.value}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#64748b]">{kpi.label}</p>
              </button>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#dce3ec] bg-white p-5">
              <h3 className="text-sm font-extrabold text-[#111317]">
                Acciones rápidas
              </h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={openNewPropertyForm}
                  className="flex items-center gap-2 rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-3 text-left text-xs font-bold text-[#111317] hover:border-[#D4AD51]"
                >
                  <Building2 className="h-4 w-4 text-[#A68329]" />
                  <span>Dar de alta inmueble con propietario</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowBuyerForm(true);
                    setSubTab('buyers');
                  }}
                  className="flex items-center gap-2 rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-3 text-left text-xs font-bold text-[#111317] hover:border-[#D4AD51]"
                >
                  <Users className="h-4 w-4 text-[#A68329]" />
                  <span>Dar de alta comprador o inquilino</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDossierForm(true);
                    setSubTab('dossiers');
                  }}
                  className="flex items-center gap-2 rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-3 text-left text-xs font-bold text-[#111317] hover:border-[#D4AD51]"
                >
                  <FolderOpen className="h-4 w-4 text-[#A68329]" />
                  <span>Abrir expediente vinculado a inmueble</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('documents')}
                  className="flex items-center gap-2 rounded-xl border border-[#dce3ec] bg-[#f8fafc] p-3 text-left text-xs font-bold text-[#111317] hover:border-[#D4AD51]"
                >
                  <Upload className="h-4 w-4 text-[#A68329]" />
                  <span>Adjuntar documento inmobiliario</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#dce3ec] bg-white p-5">
              <h3 className="text-sm font-extrabold text-[#111317]">
                Estado transparente
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#475569]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    {privatePendingProps.length > 0
                      ? `${privatePendingProps.length} inmueble(s) enviados por propietarios esperando tu revisión antes de publicar.`
                      : 'No hay fichas de propietarios pendientes de revisar.'}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    {allStrongMatches > 0
                      ? `Hay ${allStrongMatches} cruce(s) con afinidad ≥ 60% listos para contactar.`
                      : 'Añade compradores o propiedades para empezar a ver cruces automáticos.'}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="h-4 w-4 shrink-0 text-[#A68329]" />
                  <span>
                    Los teléfonos, emails y DNI de propietario y copropietario nunca salen del CRM.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: PROPERTIES & PRIVATE OWNERS */}
      {subTab === 'properties' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={propQuery}
                onChange={(e) => setPropQuery(e.target.value)}
                placeholder="Buscar por ref., calle, barrio o propietario…"
                className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white pr-3 pl-9 text-xs outline-none focus:border-[#111317]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'published', label: 'Publicados' },
                  { id: 'private', label: `Pendientes (${privatePendingProps.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPropFilter(f.id)}
                  className={`h-9 rounded-lg border px-3 text-xs font-bold ${
                    propFilter === f.id
                      ? 'border-[#111317] bg-[#111317] text-white'
                      : 'border-[#cbd5e1] bg-white text-[#475569]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              <button
                type="button"
                onClick={openNewPropertyForm}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#D4AD51] px-3 text-xs font-extrabold text-[#111317]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nuevo inmueble</span>
              </button>
            </div>
          </div>

          {showPropForm && (
            <form
              onSubmit={handleSaveProperty}
              className="space-y-4 rounded-2xl border border-[#D4AD51]/60 bg-[#FAF9F6] p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#111317]">
                  {editingPropertyId ? 'Editar ficha de inmueble y propietarios' : 'Alta de inmueble (con propietario y copropietario)'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowPropForm(false);
                    setEditingPropertyId(null);
                  }}
                  className="text-xs font-bold text-[#64748b] hover:text-[#111317]"
                >
                  Cerrar
                </button>
              </div>

              <ScreenshotListingImporter
                variant="gold"
                title="Pegar captura completa de un anuncio (datos + fotos separadas)"
                description="Pega (Ctrl+V), arrastra o sube una captura completa de Idealista, Fotocasa o cualquier web para rellenar la ficha, los datos de propietario y recortar cada foto por separado."
                onApplyExtracted={handleApplyCrmScreenshot}
              />

              <div className="grid gap-3 sm:grid-cols-4">
                <input
                  value={propForm.reference}
                  onChange={(e) => setPropForm({ ...propForm, reference: e.target.value })}
                  placeholder="Referencia"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-mono"
                />
                <select
                  value={propForm.operation}
                  onChange={(e) =>
                    setPropForm({ ...propForm, operation: e.target.value as AgencyOperation })
                  }
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
                >
                  <option value="Venta">Venta</option>
                  <option value="Alquiler">Alquiler</option>
                </select>
                <select
                  value={propForm.propertyType}
                  onChange={(e) =>
                    setPropForm({
                      ...propForm,
                      propertyType: e.target.value as AgencyPropertyType,
                    })
                  }
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={propForm.price}
                  onChange={(e) => setPropForm({ ...propForm, price: e.target.value })}
                  placeholder="Precio (€)"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
                />
                <input
                  value={propForm.title}
                  onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
                  placeholder="Titular del anuncio"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs sm:col-span-2"
                />
                <input
                  value={propForm.address}
                  onChange={(e) => setPropForm({ ...propForm, address: e.target.value })}
                  placeholder="Calle / dirección"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
                />
                <input
                  value={propForm.neighborhood}
                  onChange={(e) => setPropForm({ ...propForm, neighborhood: e.target.value })}
                  placeholder="Barrio / zona"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
                />
                <input
                  value={propForm.city}
                  onChange={(e) => setPropForm({ ...propForm, city: e.target.value })}
                  placeholder="Ciudad"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
                />
                <input
                  type="number"
                  value={propForm.areaSqm}
                  onChange={(e) => setPropForm({ ...propForm, areaSqm: e.target.value })}
                  placeholder="m²"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
                />
                <input
                  type="number"
                  value={propForm.rooms}
                  onChange={(e) => setPropForm({ ...propForm, rooms: e.target.value })}
                  placeholder="Habitaciones"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
                />
                <input
                  value={propForm.cadastralRef}
                  onChange={(e) => setPropForm({ ...propForm, cadastralRef: e.target.value })}
                  placeholder="Ref. catastral (priv.)"
                  className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 font-mono text-xs"
                />
              </div>

              {/* Private owner & co-owner contact block */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900 uppercase">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Datos privados de propietario y copropietario (no públicos)</span>
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-4">
                  <input
                    value={propForm.ownerName}
                    onChange={(e) => setPropForm({ ...propForm, ownerName: e.target.value })}
                    placeholder="Nombre propietario"
                    className="h-9 rounded-lg border border-amber-200 bg-white px-2.5 text-xs"
                  />
                  <input
                    value={propForm.ownerPhone}
                    onChange={(e) => setPropForm({ ...propForm, ownerPhone: e.target.value })}
                    placeholder="Teléfono propietario"
                    className="h-9 rounded-lg border border-amber-200 bg-white px-2.5 text-xs"
                  />
                  <input
                    type="email"
                    value={propForm.ownerEmail}
                    onChange={(e) => setPropForm({ ...propForm, ownerEmail: e.target.value })}
                    placeholder="Email propietario"
                    className="h-9 rounded-lg border border-amber-200 bg-white px-2.5 text-xs"
                  />
                  <input
                    value={propForm.ownerIdDoc}
                    onChange={(e) => setPropForm({ ...propForm, ownerIdDoc: e.target.value })}
                    placeholder="DNI/NIE propietario"
                    className="h-9 rounded-lg border border-amber-200 bg-white px-2.5 font-mono text-xs"
                  />
                  <input
                    value={propForm.coOwnerName}
                    onChange={(e) => setPropForm({ ...propForm, coOwnerName: e.target.value })}
                    placeholder="Nombre copropietario"
                    className="h-9 rounded-lg border border-amber-200 bg-white px-2.5 text-xs"
                  />
                  <input
                    value={propForm.coOwnerPhone}
                    onChange={(e) => setPropForm({ ...propForm, coOwnerPhone: e.target.value })}
                    placeholder="Teléfono copropietario"
                    className="h-9 rounded-lg border border-amber-200 bg-white px-2.5 text-xs"
                  />
                  <input
                    type="email"
                    value={propForm.coOwnerEmail}
                    onChange={(e) => setPropForm({ ...propForm, coOwnerEmail: e.target.value })}
                    placeholder="Email copropietario"
                    className="h-9 rounded-lg border border-amber-200 bg-white px-2.5 text-xs"
                  />
                  <input
                    value={propForm.coOwnerSharePct}
                    onChange={(e) =>
                      setPropForm({ ...propForm, coOwnerSharePct: e.target.value })
                    }
                    placeholder="% participación"
                    className="h-9 rounded-lg border border-amber-200 bg-white px-2.5 text-xs"
                  />
                </div>
                <input
                  value={propForm.ownerNotes}
                  onChange={(e) => setPropForm({ ...propForm, ownerNotes: e.target.value })}
                  placeholder="Notas privadas sobre el propietario (horario, motivación, condiciones…)"
                  className="mt-3 h-9 w-full rounded-lg border border-amber-200 bg-white px-2.5 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#111317]">
                  <input
                    type="checkbox"
                    checked={propForm.published}
                    onChange={(e) =>
                      setPropForm({ ...propForm, published: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#111317]"
                  />
                  <span>Publicar en la web pública de la agencia</span>
                </label>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#111317] px-5 text-xs font-extrabold text-[#D4AD51]"
                >
                  {editingPropertyId ? 'Guardar cambios' : 'Guardar inmueble'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {filteredProperties.map((p) => {
              const matchesCount = findMatchesForProperty(p, agency.buyers, 35).length;
              const propDocsCount = documents.filter((d) => d.linkedPropertyId === p.id).length;
              const propDossiersCount = dossiers.filter((d) => d.propertyId === p.id).length;
              const isPublished = p.published !== false;
              return (
                <div
                  key={p.id}
                  data-testid="crm-property-card"
                  className="rounded-2xl border border-[#dce3ec] bg-white p-4"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#111317] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                          {p.reference}
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-[#334155]">
                          {p.operation} · {p.propertyType}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                            isPublished
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-amber-50 text-amber-900'
                          }`}
                        >
                          {isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {isPublished ? 'Publicado' : 'Privado / Pendiente'}
                        </span>
                      </div>
                      <h4 className="mt-1.5 font-display text-base font-extrabold text-[#111317]">
                        {p.title}
                      </h4>
                      <p className="text-xs text-[#64748b]">
                        {p.address} · {p.neighborhood}, {p.city} · {p.areaSqm} m² · {p.rooms} hab. ·{' '}
                        <strong className="text-[#111317]">
                          {formatAgencyPrice(p.price, p.operation)}
                        </strong>
                      </p>

                      {/* Private owner & co-owner contact strip */}
                      <div className="mt-2.5 flex flex-wrap gap-3 rounded-xl border border-amber-200/80 bg-amber-50/50 px-3 py-2 text-[11px] text-[#4B4331]">
                        <span>
                          <strong className="text-amber-950">Propietario:</strong>{' '}
                          {p.ownerName || 'Sin indicar'}
                          {p.ownerPhone ? ` · ${p.ownerPhone}` : ''}
                          {p.ownerEmail ? ` · ${p.ownerEmail}` : ''}
                        </span>
                        {(p.coOwnerName || p.coOwnerPhone || p.coOwnerEmail) && (
                          <span>
                            <strong className="text-amber-950">Copropietario:</strong>{' '}
                            {p.coOwnerName || '—'}
                            {p.coOwnerSharePct ? ` (${p.coOwnerSharePct}%)` : ''}
                            {p.coOwnerPhone ? ` · ${p.coOwnerPhone}` : ''}
                            {p.coOwnerEmail ? ` · ${p.coOwnerEmail}` : ''}
                          </span>
                        )}
                        {p.ownerPhone && (
                          <a
                            href={`https://wa.me/${toDigits(p.ownerPhone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                          >
                            <MessageCircle className="h-3 w-3" />
                            WhatsApp
                          </a>
                        )}
                        {p.ownerEmail && (
                          <a
                            href={`mailto:${p.ownerEmail}`}
                            className="inline-flex items-center gap-1 font-bold text-[#1d4ed8] hover:underline"
                          >
                            <Mail className="h-3 w-3" />
                            Email
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 lg:shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditPropertyForm(p)}
                        className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#111317] hover:bg-slate-50"
                      >
                        Editar ficha
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTogglePublished(p.id)}
                        className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#111317] hover:bg-slate-50"
                      >
                        {isPublished ? 'Ocultar' : 'Publicar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMatchDirection('by_property');
                          setSelectedMatchId(p.id);
                          setSubTab('matches');
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-2.5 text-[11px] font-bold text-[#1e40af] hover:bg-[#dbeafe]"
                      >
                        <Shuffle className="h-3 w-3" />
                        <span>Cruces ({matchesCount})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCreateDossierQuick(p.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#111317] px-2.5 text-[11px] font-bold text-[#D4AD51]"
                      >
                        <FolderOpen className="h-3 w-3" />
                        <span>+ Expediente ({propDossiersCount})</span>
                      </button>
                      {propDocsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setSubTab('documents')}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-100 px-2.5 text-[11px] font-bold text-slate-700"
                        >
                          <Paperclip className="h-3 w-3" />
                          <span>{propDocsCount}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 3: BUYERS & TENANTS */}
      {subTab === 'buyers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#64748b]">
              Registra compradores e inquilinos para cruzarlos al instante con tus inmuebles.
            </p>
            <button
              type="button"
              onClick={() => setShowBuyerForm((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111317] px-3 text-xs font-extrabold text-[#D4AD51]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showBuyerForm ? 'Cerrar' : 'Alta comprador / inquilino'}</span>
            </button>
          </div>

          {showBuyerForm && (
            <form
              onSubmit={handleSaveBuyer}
              className="grid gap-3 rounded-2xl border border-[#D4AD51]/60 bg-[#FAF9F6] p-5 sm:grid-cols-3"
            >
              <input
                value={buyerForm.name}
                onChange={(e) => setBuyerForm({ ...buyerForm, name: e.target.value })}
                placeholder="Nombre completo *"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
              />
              <input
                value={buyerForm.phone}
                onChange={(e) => setBuyerForm({ ...buyerForm, phone: e.target.value })}
                placeholder="Teléfono"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
              />
              <input
                type="email"
                value={buyerForm.email}
                onChange={(e) => setBuyerForm({ ...buyerForm, email: e.target.value })}
                placeholder="Email"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
              />
              <select
                value={buyerForm.operation}
                onChange={(e) =>
                  setBuyerForm({ ...buyerForm, operation: e.target.value as AgencyOperation })
                }
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
              >
                <option value="Venta">Busca comprar (Venta)</option>
                <option value="Alquiler">Busca alquilar (Alquiler)</option>
              </select>
              <select
                value={buyerForm.propertyType}
                onChange={(e) =>
                  setBuyerForm({
                    ...buyerForm,
                    propertyType: e.target.value as AgencyPropertyType,
                  })
                }
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                value={buyerForm.zones}
                onChange={(e) => setBuyerForm({ ...buyerForm, zones: e.target.value })}
                placeholder="Zonas (ej.: Ruzafa, Benicalap)"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
              />
              <input
                type="number"
                value={buyerForm.maxBudget}
                onChange={(e) => setBuyerForm({ ...buyerForm, maxBudget: e.target.value })}
                placeholder="Presupuesto máx. (€)"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
              />
              <input
                type="number"
                value={buyerForm.minRooms}
                onChange={(e) => setBuyerForm({ ...buyerForm, minRooms: e.target.value })}
                placeholder="Habitaciones mín."
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
              />
              <select
                value={buyerForm.urgency}
                onChange={(e) =>
                  setBuyerForm({
                    ...buyerForm,
                    urgency: e.target.value as AgencyBuyerDemand['urgency'],
                  })
                }
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
              >
                <option value="Alta">Urgencia Alta</option>
                <option value="Media">Urgencia Media</option>
                <option value="Flexible">Flexible</option>
              </select>
              <input
                value={buyerForm.notes}
                onChange={(e) => setBuyerForm({ ...buyerForm, notes: e.target.value })}
                placeholder="Notas (financiación, mascotas, plazo…)"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs sm:col-span-2"
              />
              <button
                type="submit"
                className="h-9 rounded-lg bg-[#D4AD51] px-4 text-xs font-extrabold text-[#111317]"
              >
                Guardar y buscar cruces
              </button>
            </form>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {agency.buyers.map((b) => {
              const matches = findMatchesForBuyer(b, agency.properties, 35);
              return (
                <div
                  key={b.id}
                  data-testid="crm-buyer-card"
                  className="flex flex-col justify-between rounded-2xl border border-[#dce3ec] bg-white p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-sm font-extrabold text-[#111317]">
                        {b.name}
                      </h4>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-[#334155]">
                        {b.operation === 'Venta' ? 'Comprador' : 'Inquilino'} · {b.urgency}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748b]">
                      Busca <strong>{b.propertyType}</strong> en <strong>{b.zones}</strong> · mín.{' '}
                      {b.minRooms} hab. · hasta{' '}
                      <strong>
                        {b.maxBudget > 0
                          ? formatAgencyPrice(b.maxBudget, b.operation)
                          : 'abierto'}
                      </strong>
                    </p>
                    <p className="mt-1 text-[11px] text-[#475569]">
                      {b.phone || 'Sin tel.'} · {b.email || 'Sin email'}
                    </p>
                    {b.notes && <p className="mt-1 text-[11px] italic text-[#64748b]">{b.notes}</p>}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMatchDirection('by_buyer');
                        setSelectedMatchId(b.id);
                        setSubTab('matches');
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-2.5 text-[11px] font-bold text-[#1e40af]"
                    >
                      <Shuffle className="h-3 w-3" />
                      <span>Ver {matches.length} inmueble{matches.length === 1 ? '' : 's'}</span>
                    </button>
                    {b.phone && (
                      <a
                        href={`tel:${b.phone}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#111317]"
                      >
                        <Phone className="h-3 w-3" />
                        Llamar
                      </a>
                    )}
                    {b.phone && (
                      <a
                        href={`https://wa.me/${toDigits(b.phone)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-[11px] font-bold text-white"
                      >
                        <MessageCircle className="h-3 w-3" />
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 4: BIDIRECTIONAL MATCHES */}
      {subTab === 'matches' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dce3ec] bg-white p-4">
            <div className="inline-flex rounded-xl border border-[#e2e8f0] bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => {
                  setMatchDirection('by_buyer');
                  setSelectedMatchId(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                  matchDirection === 'by_buyer'
                    ? 'bg-[#111317] text-[#D4AD51]'
                    : 'text-[#475569]'
                }`}
              >
                Por comprador / inquilino
              </button>
              <button
                type="button"
                onClick={() => {
                  setMatchDirection('by_property');
                  setSelectedMatchId(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                  matchDirection === 'by_property'
                    ? 'bg-[#111317] text-[#D4AD51]'
                    : 'text-[#475569]'
                }`}
              >
                Por inmueble
              </button>
            </div>

            {matchDirection === 'by_buyer' ? (
              <select
                value={selectedMatchId || ''}
                onChange={(e) => setSelectedMatchId(e.target.value || null)}
                aria-label="Filtrar por comprador o inquilino"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold"
              >
                <option value="">Todos los compradores / inquilinos</option>
                {agency.buyers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.operation})
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={selectedMatchId || ''}
                onChange={(e) => setSelectedMatchId(e.target.value || null)}
                aria-label="Filtrar por inmueble"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold"
              >
                <option value="">Todos los inmuebles</option>
                {agency.properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.reference} · {p.neighborhood || p.city}
                  </option>
                ))}
              </select>
            )}
          </div>

          {matchDirection === 'by_buyer' ? (
            <div className="space-y-4">
              {agency.buyers
                .filter((b) => !selectedMatchId || b.id === selectedMatchId)
                .map((buyer) => {
                  const matches = findMatchesForBuyer(buyer, agency.properties, 35);
                  return (
                    <div
                      key={buyer.id}
                      className="rounded-2xl border border-[#dce3ec] bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div>
                          <h4 className="text-sm font-extrabold text-[#111317]">{buyer.name}</h4>
                          <p className="text-[11px] text-[#64748b]">
                            Busca {buyer.propertyType} en {buyer.operation.toLowerCase()} · {buyer.zones}
                          </p>
                        </div>
                        <span className="rounded-md bg-[#eff6ff] px-2.5 py-1 text-[11px] font-extrabold text-[#1e40af]">
                          {matches.length} coincidencia{matches.length === 1 ? '' : 's'}
                        </span>
                      </div>
                      {matches.length === 0 ? (
                        <p className="pt-3 text-xs text-[#64748b]">
                          Sin propiedades compatibles todavía con estos criterios.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-2">
                          {matches.map((m) => (
                            <div
                              key={m.property.id}
                              data-testid="crm-match-row"
                              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                                      m.score >= 75
                                        ? 'bg-emerald-700 text-white'
                                        : m.score >= 55
                                        ? 'bg-amber-500 text-white'
                                        : 'bg-slate-600 text-white'
                                    }`}
                                  >
                                    {m.score}%
                                  </span>
                                  <span className="text-xs font-extrabold text-[#111317]">
                                    {m.property.reference} · {m.property.title}
                                  </span>
                                  <span className="text-xs font-bold text-[#334155]">
                                    {formatAgencyPrice(m.property.price, m.property.operation)}
                                  </span>
                                </div>
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  {m.reasons.map((r) => (
                                    <span
                                      key={r.label}
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                        r.tone === 'ok'
                                          ? 'bg-emerald-50 text-emerald-800'
                                          : r.tone === 'warn'
                                          ? 'bg-amber-50 text-amber-800'
                                          : 'bg-red-50 text-red-700'
                                      }`}
                                    >
                                      {r.tone === 'ok' ? '✓ ' : r.tone === 'warn' ? '⚠ ' : '✕ '}
                                      {r.label}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCreateDossierQuick(m.property.id, buyer.id)}
                                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#111317] px-3 text-[11px] font-bold text-[#D4AD51]"
                              >
                                <FolderOpen className="h-3 w-3" />
                                <span>Crear expediente</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          ) : (
            <div className="space-y-4">
              {agency.properties
                .filter((p) => !selectedMatchId || p.id === selectedMatchId)
                .map((prop) => {
                  const matches = findMatchesForProperty(prop, agency.buyers, 35);
                  return (
                    <div
                      key={prop.id}
                      className="rounded-2xl border border-[#dce3ec] bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div>
                          <h4 className="text-sm font-extrabold text-[#111317]">
                            {prop.reference} · {prop.title}
                          </h4>
                          <p className="text-[11px] text-[#64748b]">
                            {prop.operation} · {prop.neighborhood}, {prop.city} ·{' '}
                            {formatAgencyPrice(prop.price, prop.operation)}
                          </p>
                        </div>
                        <span className="rounded-md bg-[#eff6ff] px-2.5 py-1 text-[11px] font-extrabold text-[#1e40af]">
                          {matches.length} interesado{matches.length === 1 ? '' : 's'}
                        </span>
                      </div>
                      {matches.length === 0 ? (
                        <p className="pt-3 text-xs text-[#64748b]">
                          Sin compradores o inquilinos compatibles aún.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-2">
                          {matches.map((m) => (
                            <div
                              key={m.buyer.id}
                              data-testid="crm-match-row"
                              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                                      m.score >= 75
                                        ? 'bg-emerald-700 text-white'
                                        : m.score >= 55
                                        ? 'bg-amber-500 text-white'
                                        : 'bg-slate-600 text-white'
                                    }`}
                                  >
                                    {m.score}%
                                  </span>
                                  <span className="text-xs font-extrabold text-[#111317]">
                                    {m.buyer.name}
                                  </span>
                                  <span className="text-[11px] text-[#64748b]">
                                    {m.buyer.phone}
                                  </span>
                                </div>
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  {m.reasons.map((r) => (
                                    <span
                                      key={r.label}
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                        r.tone === 'ok'
                                          ? 'bg-emerald-50 text-emerald-800'
                                          : r.tone === 'warn'
                                          ? 'bg-amber-50 text-amber-800'
                                          : 'bg-red-50 text-red-700'
                                      }`}
                                    >
                                      {r.tone === 'ok' ? '✓ ' : r.tone === 'warn' ? '⚠ ' : '✕ '}
                                      {r.label}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCreateDossierQuick(prop.id, m.buyer.id)}
                                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#111317] px-3 text-[11px] font-bold text-[#D4AD51]"
                              >
                                <FolderOpen className="h-3 w-3" />
                                <span>Crear expediente</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 5: EXPEDIENTES */}
      {subTab === 'dossiers' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#64748b]">
              Monta expedientes claros vinculados a cada ficha de inmueble, con etapas, lista de control, documentos y notas.
            </p>
            <button
              type="button"
              onClick={() => setShowDossierForm((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111317] px-3 text-xs font-extrabold text-[#D4AD51]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showDossierForm ? 'Cerrar' : 'Nuevo expediente'}</span>
            </button>
          </div>

          {showDossierForm && (
            <form
              onSubmit={handleCreateDossierForm}
              className="grid gap-3 rounded-2xl border border-[#D4AD51]/60 bg-[#FAF9F6] p-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              <input
                value={dossierForm.title}
                onChange={(e) => setDossierForm({ ...dossierForm, title: e.target.value })}
                placeholder="Título (opcional)"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs"
              />
              <select
                value={dossierForm.propertyId}
                onChange={(e) => setDossierForm({ ...dossierForm, propertyId: e.target.value })}
                aria-label="Inmueble vinculado"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
              >
                {agency.properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.reference} · {p.neighborhood || p.city}
                  </option>
                ))}
              </select>
              <select
                value={dossierForm.buyerDemandId}
                onChange={(e) =>
                  setDossierForm({ ...dossierForm, buyerDemandId: e.target.value })
                }
                aria-label="Comprador o inquilino opcional"
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
              >
                <option value="">Sin comprador vinculado aún</option>
                {agency.buyers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.operation})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="h-9 rounded-lg bg-[#D4AD51] px-4 text-xs font-extrabold text-[#111317]"
              >
                Crear expediente
              </button>
            </form>
          )}

          {dossiers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-10 text-center">
              <FolderOpen className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-bold text-[#111317]">
                Aún no hay expedientes creados
              </p>
              <p className="mt-1 text-xs text-[#64748b]">
                Pulsa «Nuevo expediente» o crea uno directamente desde cualquier inmueble o cruce.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
              <div className="space-y-2">
                {dossiers.map((d) => {
                  const doneCount = d.checklist.filter((c) => c.done).length;
                  const active = activeDossier?.id === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDossierId(d.id)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-[#111317] bg-[#111317] text-white'
                          : 'border-[#dce3ec] bg-white text-[#111317] hover:border-[#D4AD51]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[10.5px] font-bold ${
                            active ? 'text-[#D4AD51]' : 'text-[#64748b]'
                          }`}
                        >
                          {d.code}
                        </span>
                        <span className="text-[10px] font-bold opacity-80">
                          {doneCount}/{d.checklist.length}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-extrabold">{d.title}</p>
                      <p className="mt-0.5 text-[11px] opacity-75">{d.stage}</p>
                    </button>
                  );
                })}
              </div>

              {activeDossier && (
                <div
                  data-testid="crm-active-dossier"
                  className="space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs font-extrabold text-[#A68329]">
                        {activeDossier.code}
                      </span>
                      <h3 className="text-lg font-extrabold text-[#111317]">
                        {activeDossier.title}
                      </h3>
                      {(() => {
                        const prop = propertyById.get(activeDossier.propertyId);
                        const buyer = activeDossier.buyerDemandId
                          ? buyerById.get(activeDossier.buyerDemandId)
                          : null;
                        return (
                          <p className="mt-0.5 text-xs text-[#64748b]">
                            Inmueble: <strong>{prop ? `${prop.reference} (${prop.address})` : 'No encontrado'}</strong>
                            {prop?.ownerName ? ` · Propietario: ${prop.ownerName}` : ''}
                            {buyer ? ` · Interesado: ${buyer.name}` : ''}
                          </p>
                        );
                      })()}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateAgency({
                          ...agency,
                          dossiers: dossiers.filter((d) => d.id !== activeDossier.id),
                        });
                        setSelectedDossierId(null);
                        onNotify('Expediente eliminado.');
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 px-2.5 text-[11px] font-bold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>

                  {/* Stage selector */}
                  <div>
                    <p className="text-[11px] font-extrabold text-[#64748b] uppercase">
                      Etapa del expediente
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {AGENCY_DOSSIER_STAGES.map((stage) => {
                        const selected = activeDossier.stage === stage;
                        return (
                          <button
                            key={stage}
                            type="button"
                            onClick={() => handleUpdateDossier({ ...activeDossier, stage })}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
                              selected
                                ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                                : 'border-[#e2e8f0] bg-slate-50 text-[#475569] hover:bg-slate-100'
                            }`}
                          >
                            {stage}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Transparent checklist */}
                  <div>
                    <p className="text-[11px] font-extrabold text-[#64748b] uppercase">
                      Lista de control ({activeDossier.checklist.filter((c) => c.done).length}/
                      {activeDossier.checklist.length})
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {activeDossier.checklist.map((item) => (
                        <label
                          key={item.id}
                          className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={item.done}
                            onChange={() =>
                              handleUpdateDossier({
                                ...activeDossier,
                                checklist: activeDossier.checklist.map((c) =>
                                  c.id === item.id ? { ...c, done: !c.done } : c
                                ),
                              })
                            }
                            className="h-4 w-4 accent-[#0b7a4b]"
                          />
                          <span className={item.done ? 'line-through text-slate-400' : 'text-[#111317] font-semibold'}>
                            {item.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Linked documents */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-extrabold text-[#64748b] uppercase">
                        Documentos vinculados
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setDocForm((prev) => ({
                            ...prev,
                            linkedPropertyId: activeDossier.propertyId,
                            linkedDossierId: activeDossier.id,
                          }));
                          setSubTab('documents');
                        }}
                        className="text-[11px] font-bold text-[#A68329] hover:underline"
                      >
                        + Adjuntar documento
                      </button>
                    </div>
                    {(() => {
                      const linked = documents.filter(
                        (doc) =>
                          doc.linkedDossierId === activeDossier.id ||
                          doc.linkedPropertyId === activeDossier.propertyId
                      );
                      if (linked.length === 0) {
                        return (
                          <p className="mt-1.5 text-xs text-[#64748b]">
                            Todavía no hay documentos asociados a este expediente.
                          </p>
                        );
                      }
                      return (
                        <div className="mt-2 space-y-1.5">
                          {linked.map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <FileText className="h-4 w-4 shrink-0 text-[#A68329]" />
                                <span className="truncate font-bold text-[#111317]">
                                  {doc.title}
                                </span>
                                <span className="shrink-0 text-[10px] text-[#64748b]">
                                  {doc.category}
                                </span>
                              </div>
                              {doc.dataUrl ? (
                                <a
                                  href={doc.dataUrl}
                                  download={doc.fileName}
                                  className="inline-flex items-center gap-1 font-bold text-[#1d4ed8]"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>Bajar</span>
                                </a>
                              ) : doc.externalUrl ? (
                                <a
                                  href={doc.externalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-bold text-[#1d4ed8]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                  <span>Abrir</span>
                                </a>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Notes log */}
                  <div>
                    <p className="text-[11px] font-extrabold text-[#64748b] uppercase">
                      Notas e historial
                    </p>
                    <div className="mt-2 flex gap-2">
                      <input
                        value={dossierNoteDraft}
                        onChange={(e) => setDossierNoteDraft(e.target.value)}
                        placeholder="Añadir nota clara del seguimiento…"
                        className="h-9 flex-1 rounded-lg border border-[#cbd5e1] px-3 text-xs outline-none focus:border-[#111317]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!dossierNoteDraft.trim()) return;
                          handleUpdateDossier({
                            ...activeDossier,
                            notes: [
                              {
                                id: `n-${Date.now().toString(36)}`,
                                text: dossierNoteDraft.trim(),
                                createdAt: new Date().toISOString(),
                              },
                              ...activeDossier.notes,
                            ],
                          });
                          setDossierNoteDraft('');
                        }}
                        className="h-9 rounded-lg bg-[#111317] px-3 text-xs font-bold text-[#D4AD51]"
                      >
                        Añadir
                      </button>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {activeDossier.notes.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-[#334155]"
                        >
                          <p>{n.text}</p>
                          <p className="mt-0.5 text-[10px] text-[#94a3b8]">
                            {new Date(n.createdAt).toLocaleString('es-ES')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 6: DOCUMENT VAULT */}
      {subTab === 'documents' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddDocument}
            className="space-y-3 rounded-2xl border border-[#dce3ec] bg-white p-5"
          >
            <h3 className="text-sm font-extrabold text-[#111317]">
              Adjuntar documento inmobiliario
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                value={docForm.title}
                onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                placeholder="Título del documento *"
                className="h-9 rounded-lg border border-[#cbd5e1] px-2.5 text-xs"
              />
              <select
                value={docForm.category}
                onChange={(e) =>
                  setDocForm({
                    ...docForm,
                    category: e.target.value as AgencyDocumentCategory,
                  })
                }
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
              >
                {AGENCY_DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={docForm.linkedPropertyId}
                onChange={(e) =>
                  setDocForm({ ...docForm, linkedPropertyId: e.target.value })
                }
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
              >
                <option value="">General de la agencia</option>
                {agency.properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.reference} · {p.neighborhood || p.city}
                  </option>
                ))}
              </select>
              <select
                value={docForm.linkedDossierId}
                onChange={(e) =>
                  setDocForm({ ...docForm, linkedDossierId: e.target.value })
                }
                className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold"
              >
                <option value="">Sin expediente vinculado</option>
                {dossiers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} · {d.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#94a3b8] bg-slate-50 px-3 text-xs font-semibold text-[#334155] hover:bg-slate-100">
                <Upload className="h-4 w-4 shrink-0 text-[#A68329]" />
                <span className="truncate">
                  {selectedFile
                    ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                    : 'Seleccionar archivo (PDF, imagen, Doc · máx. 1,5 MB)'}
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="url"
                  value={docForm.externalUrl}
                  onChange={(e) => setDocForm({ ...docForm, externalUrl: e.target.value })}
                  placeholder="O pega enlace (Drive, Dropbox, nube…)"
                  className="h-10 w-full rounded-lg border border-[#cbd5e1] pr-3 pl-9 text-xs"
                />
              </div>
            </div>
            {docError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {docError}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111317] px-4 text-xs font-extrabold text-[#D4AD51]"
              >
                <Paperclip className="h-3.5 w-3.5" />
                <span>Guardar documento</span>
              </button>
            </div>
          </form>

          {/* Filter & list */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={docQuery}
              onChange={(e) => setDocQuery(e.target.value)}
              placeholder="Buscar documento…"
              className="h-9 flex-1 min-w-[180px] rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs"
            />
            <select
              value={docCategoryFilter}
              onChange={(e) =>
                setDocCategoryFilter(e.target.value as 'Todas' | AgencyDocumentCategory)
              }
              className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold"
            >
              <option value="Todas">Todas las categorías</option>
              {AGENCY_DOCUMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {filteredDocuments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-8 text-center text-xs text-[#64748b]">
              No hay documentos guardados todavía. Adjunta notas simples, CEE, encargos o contratos aquí.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredDocuments.map((doc) => {
                const linkedProp = doc.linkedPropertyId
                  ? propertyById.get(doc.linkedPropertyId)
                  : null;
                const linkedDos = doc.linkedDossierId
                  ? dossiers.find((d) => d.id === doc.linkedDossierId)
                  : null;
                return (
                  <div
                    key={doc.id}
                    data-testid="crm-document-row"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce3ec] bg-white px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0 text-[#A68329]" />
                        <span className="font-extrabold text-[#111317]">{doc.title}</span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-[#334155]">
                          {doc.category}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#64748b]">
                        {doc.fileName}
                        {doc.sizeBytes > 0 ? ` · ${formatFileSize(doc.sizeBytes)}` : ''}
                        {linkedProp ? ` · Inmueble ${linkedProp.reference}` : ''}
                        {linkedDos ? ` · Expediente ${linkedDos.code}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {doc.dataUrl ? (
                        <a
                          href={doc.dataUrl}
                          download={doc.fileName}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-2.5 font-bold text-[#1e40af]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Descargar</span>
                        </a>
                      ) : doc.externalUrl ? (
                        <a
                          href={doc.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-2.5 font-bold text-[#1e40af]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Abrir</span>
                        </a>
                      ) : null}
                      <button
                        type="button"
                        aria-label={`Eliminar ${doc.title}`}
                        onClick={() => {
                          onUpdateAgency({
                            ...agency,
                            documents: documents.filter((d) => d.id !== doc.id),
                          });
                          onNotify('Documento eliminado.');
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
