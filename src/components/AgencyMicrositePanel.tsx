import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  Copy,
  ExternalLink,
  FilePlus2,
  Globe,
  Home,
  Mail,
  MessageSquare,
  Palette,
  Plus,
  Send,
  ShieldAlert,
  Star,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { AgencyCrmWorkspace } from './AgencyCrmWorkspace';
import { AgencyAgentsManager } from './AgencyAgentsManager';
import {
  AGENCY_COLOR_PRESETS,
  type AgencyBlogPost,
  type AgencyBuyerDemand,
  type AgencyChatMode,
  type AgencyClient,
  type AgencyClientStatus,
  type AgencyClientType,
  type AgencyCustomPage,
  type AgencyMicrositeConfig,
  type AgencyOperation,
  type AgencyProperty,
  type AgencyPropertyStatus,
  type AgencyPropertyType,
  WEEKDAY_SHORT_LABELS,
  buildAgencyMonogram,
  buildMicrositePath,
  cloneAgencyTemplate,
  evaluateChatAvailability,
  formatAgencyPrice,
  normalizeAgencySlug,
} from '../lib/agencyMicrosite';

type PanelTab =
  | 'crm'
  | 'design'
  | 'properties'
  | 'clients'
  | 'buyers'
  | 'blog'
  | 'pages'
  | 'agents'
  | 'chat';

interface AgencyMicrositePanelProps {
  agencies: AgencyMicrositeConfig[];
  isAdmin: boolean;
  onUpdateAgency: (updated: AgencyMicrositeConfig) => void;
  onCreateAgency: (created: AgencyMicrositeConfig) => void;
  onDeleteAgency: (id: string) => void;
  onOpenMicrosite: (slug: string, pageSlug?: string | null) => void;
  onBack: () => void;
}

export function AgencyMicrositePanel({
  agencies,
  isAdmin,
  onUpdateAgency,
  onCreateAgency,
  onDeleteAgency,
  onOpenMicrosite,
  onBack,
}: AgencyMicrositePanelProps) {
  const [selectedId, setSelectedId] = useState<string>(agencies[0]?.id || 'agency-inversimedia');
  const [activeTab, setActiveTab] = useState<PanelTab>('crm');
  const [toast, setToast] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Clone template modal
  const [cloneOpen, setCloneOpen] = useState(false);
  const [cloneName, setCloneName] = useState('');
  const [cloneSlug, setCloneSlug] = useState('');
  const [cloneEmail, setCloneEmail] = useState('');
  const [cloneCity, setCloneCity] = useState('Valencia');
  const [clonePhone, setClonePhone] = useState('');

  // Quick-add form states
  const [propForm, setPropForm] = useState({
    reference: '',
    title: '',
    operation: 'Venta' as AgencyOperation,
    propertyType: 'Piso' as AgencyPropertyType,
    price: '',
    city: 'Valencia',
    neighborhood: '',
    address: '',
    areaSqm: '85',
    rooms: '3',
    bathrooms: '2',
    floor: '3.ª con ascensor',
    features: 'Ascensor, Exterior',
    condition: 'Buen estado' as NonNullable<AgencyProperty['condition']>,
    energyRating: 'D' as NonNullable<AgencyProperty['energyRating']>,
    imageUrl: '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
    description: '',
  });

  const [clientForm, setClientForm] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'Comprador' as AgencyClientType,
    status: 'Nuevo' as AgencyClientStatus,
    notes: '',
  });

  const [buyerForm, setBuyerForm] = useState({
    name: '',
    referenceCode: '',
    phone: '',
    email: '',
    operation: 'Venta' as AgencyOperation,
    propertyType: 'Piso' as AgencyPropertyType,
    zones: '',
    minBudget: '150000',
    maxBudget: '260000',
    minRooms: '2',
    urgency: 'Alta' as AgencyBuyerDemand['urgency'],
    notes: '',
  });

  const [blogForm, setBlogForm] = useState({
    title: '',
    category: 'Mercado',
    excerpt: '',
    readingTime: '4 min',
    coverUrl: '/src/assets/images/barrio_russafa_1798590109417.jpg',
    body: '',
  });

  const [pageForm, setPageForm] = useState({
    navLabel: '',
    slug: '',
    title: '',
    subtitle: '',
    body: '',
  });

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const agency = useMemo(
    () => agencies.find((a) => a.id === selectedId) || agencies[0],
    [agencies, selectedId]
  );

  const chatStatus = useMemo(
    () => evaluateChatAvailability(agency.chatSchedule),
    [agency.chatSchedule]
  );

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const publicUrl = `rastreapisos.com${buildMicrositePath(agency.slug)}`;

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(`https://${publicUrl}`).catch(() => {});
    setCopiedUrl(true);
    notify('URL copiada al portapapeles');
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  const handleCreateFromTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloneName.trim() || !cloneEmail.trim()) return;
    const template = agencies.find((a) => a.isTemplate) || agencies[0];
    const created = cloneAgencyTemplate(template, {
      name: cloneName.trim(),
      slug: cloneSlug.trim() || cloneName.trim(),
      contactEmail: cloneEmail.trim(),
      city: cloneCity.trim() || 'Valencia',
      phone: clonePhone.trim(),
    });
    onCreateAgency(created);
    setSelectedId(created.id);
    setCloneOpen(false);
    setCloneName('');
    setCloneSlug('');
    setCloneEmail('');
    setClonePhone('');
    notify(`Microsite creado: /${created.slug}`);
  };

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propForm.title.trim() || !propForm.price) return;
    const newProp: AgencyProperty = {
      id: `prop-${Date.now().toString(36)}`,
      reference: propForm.reference.trim() || `REF-${String(agency.properties.length + 1).padStart(3, '0')}`,
      title: propForm.title.trim(),
      operation: propForm.operation,
      propertyType: propForm.propertyType,
      price: Number(propForm.price) || 0,
      city: propForm.city.trim() || agency.city,
      neighborhood: propForm.neighborhood.trim() || agency.city,
      address: propForm.address.trim() || propForm.neighborhood.trim() || agency.city,
      areaSqm: Number(propForm.areaSqm) || 80,
      rooms: Number(propForm.rooms) || 2,
      bathrooms: Number(propForm.bathrooms) || 1,
      floor: propForm.floor.trim(),
      description: propForm.description.trim() || propForm.title.trim(),
      imageUrl: propForm.imageUrl.trim() || '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
      features: propForm.features
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      lat: agency.officeLat + (Math.random() - 0.5) * 0.025,
      lng: agency.officeLng + (Math.random() - 0.5) * 0.025,
      status: 'disponible',
      featured: true,
      condition: propForm.condition,
      energyRating: propForm.energyRating,
      hasElevator: propForm.floor.toLowerCase().includes('con ascensor') || propForm.features.toLowerCase().includes('ascensor'),
      createdAt: new Date().toISOString(),
    };
    onUpdateAgency({ ...agency, properties: [newProp, ...agency.properties] });
    setPropForm((p) => ({ ...p, reference: '', title: '', price: '', neighborhood: '', address: '', description: '' }));
    notify('Inmueble añadido al microsite');
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.name.trim()) return;
    const newClient: AgencyClient = {
      id: `cli-${Date.now().toString(36)}`,
      name: clientForm.name.trim(),
      email: clientForm.email.trim(),
      phone: clientForm.phone.trim(),
      type: clientForm.type,
      status: clientForm.status,
      notes: clientForm.notes.trim(),
      createdAt: new Date().toISOString(),
    };
    onUpdateAgency({ ...agency, clients: [newClient, ...agency.clients] });
    setClientForm({ name: '', email: '', phone: '', type: 'Comprador', status: 'Nuevo', notes: '' });
    notify('Cliente guardado');
  };

  const handleAddBuyer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerForm.zones.trim()) return;
    const newBuyer: AgencyBuyerDemand = {
      id: `buy-${Date.now().toString(36)}`,
      referenceCode: buyerForm.referenceCode.trim() || String(Math.floor(100 + Math.random() * 899)),
      name: buyerForm.name.trim() || 'Cliente verificado',
      phone: buyerForm.phone.trim() || agency.phone,
      email: buyerForm.email.trim() || agency.contactEmail,
      operation: buyerForm.operation,
      propertyType: buyerForm.propertyType,
      zones: buyerForm.zones.trim(),
      minBudget: Number(buyerForm.minBudget) || 0,
      maxBudget: Number(buyerForm.maxBudget) || 0,
      minRooms: Number(buyerForm.minRooms) || 1,
      urgency: buyerForm.urgency,
      verified: true,
      imageUrl: '/src/assets/images/news_valuation_interior_1798706920565.jpg',
      notes: buyerForm.notes.trim(),
      createdAt: new Date().toISOString(),
    };
    onUpdateAgency({ ...agency, buyers: [newBuyer, ...agency.buyers] });
    setBuyerForm((b) => ({ ...b, name: '', referenceCode: '', zones: '', notes: '' }));
    notify('Demanda de comprador/inquilino añadida');
  };

  const handleAddBlogPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title.trim()) return;
    const newPost: AgencyBlogPost = {
      id: `blog-${Date.now().toString(36)}`,
      slug: normalizeAgencySlug(blogForm.title),
      title: blogForm.title.trim(),
      excerpt: blogForm.excerpt.trim() || blogForm.body.trim().slice(0, 140),
      category: blogForm.category.trim() || 'Mercado',
      coverUrl: blogForm.coverUrl.trim() || '/src/assets/images/barrio_russafa_1798590109417.jpg',
      readingTime: blogForm.readingTime.trim() || '4 min',
      publishedAt: new Date().toISOString().slice(0, 10),
      published: true,
      body: blogForm.body.trim() || blogForm.excerpt.trim(),
    };
    onUpdateAgency({ ...agency, blogPosts: [newPost, ...agency.blogPosts] });
    setBlogForm({
      title: '',
      category: 'Mercado',
      excerpt: '',
      readingTime: '4 min',
      coverUrl: '/src/assets/images/barrio_russafa_1798590109417.jpg',
      body: '',
    });
    notify('Artículo publicado en el blog');
  };

  const handleAddCustomPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageForm.navLabel.trim() || !pageForm.title.trim()) return;
    const newPage: AgencyCustomPage = {
      id: `page-${Date.now().toString(36)}`,
      slug: normalizeAgencySlug(pageForm.slug || pageForm.navLabel),
      navLabel: pageForm.navLabel.trim(),
      title: pageForm.title.trim(),
      subtitle: pageForm.subtitle.trim(),
      body: pageForm.body.trim(),
      published: true,
      createdAt: new Date().toISOString(),
    };
    onUpdateAgency({ ...agency, customPages: [...agency.customPages, newPage] });
    setPageForm({ navLabel: '', slug: '', title: '', subtitle: '', body: '' });
    notify(`Página /${agency.slug}/${newPage.slug} creada`);
  };

  const toggleDay = (day: number) => {
    const active = agency.chatSchedule.activeDays;
    const next = active.includes(day) ? active.filter((d) => d !== day) : [...active, day];
    onUpdateAgency({
      ...agency,
      chatSchedule: { ...agency.chatSchedule, activeDays: next },
    });
  };

  const handleSendChatReply = (sessionId: string) => {
    const text = (replyDrafts[sessionId] || '').trim();
    if (!text) return;
    const nowIso = new Date().toISOString();
    onUpdateAgency({
      ...agency,
      chatSessions: agency.chatSessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              updatedAt: nowIso,
              messages: [
                ...s.messages,
                { id: `ag-${Date.now().toString(36)}`, sender: 'agency', text, createdAt: nowIso },
              ],
            }
          : s
      ),
    });
    setReplyDrafts((prev) => ({ ...prev, [sessionId]: '' }));
    notify('Respuesta enviada al chat');
  };

  const tabs: Array<{ id: PanelTab; label: string; icon: typeof Palette; badge?: number }> = [
    {
      id: 'crm',
      label: 'CRM inmobiliario',
      icon: Briefcase,
      badge: agency.properties.length + agency.buyers.length,
    },
    { id: 'design', label: 'Diseño y colores', icon: Palette },
    { id: 'properties', label: 'Pisos', icon: Home, badge: agency.properties.length },
    { id: 'clients', label: 'Clientes', icon: Users, badge: agency.clients.length },
    { id: 'buyers', label: 'Compradores', icon: UserCheck, badge: agency.buyers.length },
    { id: 'blog', label: 'Blog', icon: BookOpen, badge: agency.blogPosts.length },
    { id: 'pages', label: 'Páginas', icon: FilePlus2, badge: agency.customPages.length },
    {
      id: 'agents',
      label: 'Agentes y Agencias',
      icon: Building2,
      badge: (agency.agents?.length || 0) + (agency.partnerAgencies?.length || 0),
    },
    {
      id: 'chat',
      label: 'Chat, horario y correo',
      icon: MessageSquare,
      badge: agency.inquiries.filter((i) => !i.read).length + agency.chatSessions.length,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16" data-testid="agency-microsite-panel">
      {/* Header */}
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-[#111317] p-6 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver</span>
            </button>
            <div className="mt-3 flex items-center gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-editorial-serif text-lg font-bold"
                style={{ backgroundColor: agency.colors.accent, color: agency.colors.accentText }}
              >
                {agency.monogram}
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight">
                  Panel de microsite de agencia
                </h1>
                <p className="text-xs text-white/70">
                  Exclusivo para Inmobiliaria y Admin · Plantilla reutilizable para crear nuevas agencias en rastreapisos.com/nombre-inmobiliaria
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={agency.id}
              onChange={(e) => setSelectedId(e.target.value)}
              aria-label="Seleccionar microsite de agencia"
              className="h-10 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white outline-none"
            >
              {agencies.map((a) => (
                <option key={a.id} value={a.id} className="text-[#111317]">
                  {a.name} (/{a.slug}){a.isTemplate ? ' · Plantilla' : ''}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setCloneOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Nueva agencia desde plantilla</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenMicrosite(agency.slug)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-extrabold"
              style={{ backgroundColor: agency.colors.accent, color: agency.colors.accentText }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Ver microsite público</span>
            </button>
          </div>
        </div>

        {/* Public URL bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#D4AD51]" />
            <span className="font-mono font-bold text-white">{publicUrl}</span>
            {agency.isRecommended && (
              <span className="rounded-full bg-[#D4AD51]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#D4AD51]">
                Agencia recomendada
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/60">Destino formularios: {agency.contactEmail}</span>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 px-2.5 font-bold hover:bg-white/10"
            >
              {copiedUrl ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copiedUrl ? 'Copiado' : 'Copiar URL'}</span>
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
          ✓ {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 pb-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-bold transition-colors ${
                active
                  ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                  : 'border-[#dce3ec] bg-white text-[#334155] hover:bg-slate-50'
              }`}
            >
              <tab.icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${active ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB: CRM INMOBILIARIO */}
      {activeTab === 'crm' && (
        <AgencyCrmWorkspace
          agency={agency}
          onUpdateAgency={onUpdateAgency}
          onNotify={notify}
        />
      )}

      {/* TAB: DESIGN & COLORS */}
      {activeTab === 'design' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
              Identidad, URL y contacto
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-xs font-bold text-[#0f2342]">
                Nombre de la agencia
                <input
                  type="text"
                  value={agency.name}
                  onChange={(e) =>
                    onUpdateAgency({
                      ...agency,
                      name: e.target.value,
                      monogram: buildAgencyMonogram(e.target.value),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342]">
                Slug de URL (rastreapisos.com/...)
                <input
                  type="text"
                  value={agency.slug}
                  onChange={(e) =>
                    onUpdateAgency({ ...agency, slug: normalizeAgencySlug(e.target.value) })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342]">
                Email destino formularios
                <input
                  type="email"
                  value={agency.contactEmail}
                  onChange={(e) => onUpdateAgency({ ...agency, contactEmail: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342]">
                Ciudad principal
                <input
                  type="text"
                  value={agency.city}
                  onChange={(e) => onUpdateAgency({ ...agency, city: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342]">
                Teléfono
                <input
                  type="text"
                  value={agency.phone}
                  onChange={(e) => onUpdateAgency({ ...agency, phone: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342]">
                WhatsApp (con 34)
                <input
                  type="text"
                  value={agency.whatsapp}
                  onChange={(e) => onUpdateAgency({ ...agency, whatsapp: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342] sm:col-span-2">
                Dirección de oficina
                <input
                  type="text"
                  value={agency.officeAddress}
                  onChange={(e) => onUpdateAgency({ ...agency, officeAddress: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342] sm:col-span-2">
                Enlace a reseñas de Google (opcional)
                <input
                  type="url"
                  value={agency.googleReviewsUrl || ''}
                  onChange={(e) => onUpdateAgency({ ...agency, googleReviewsUrl: e.target.value })}
                  placeholder="https://g.page/r/..."
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342] sm:col-span-2">
                Texto colaborador hipoteca
                <input
                  type="text"
                  value={agency.mortgagePartnerNote || ''}
                  onChange={(e) => onUpdateAgency({ ...agency, mortgagePartnerNote: e.target.value })}
                  placeholder="Somos colaboradores del Banco Santander y tendrás un trato preferencial."
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#0f2342]">
                  <input
                    type="checkbox"
                    checked={agency.isRecommended}
                    onChange={(e) =>
                      onUpdateAgency({ ...agency, isRecommended: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#D4AD51]"
                  />
                  Mostrar como agencia recomendada en RastreaPisos
                </label>
                {agency.slug !== 'inversimedia' && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteAgency(agency.id);
                      setSelectedId(agencies[0]?.id || 'agency-inversimedia');
                      notify('Microsite eliminado');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Eliminar clon
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
              Colores del microsite
            </h2>
            <div className="space-y-2">
              {AGENCY_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onUpdateAgency({ ...agency, colors: { ...preset.colors } });
                    notify(`Paleta aplicada: ${preset.name}`);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-[#dce3ec] px-3.5 py-2.5 text-left text-xs font-bold text-[#0f2342] hover:bg-slate-50"
                >
                  <span>{preset.name}</span>
                  <span className="flex items-center gap-1">
                    <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: preset.colors.primaryDark }} />
                    <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: preset.colors.accent }} />
                    <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: preset.colors.surfaceAlt }} />
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#e2e8f0] pt-4">
              {([
                ['primaryDark', 'Oscuro principal'],
                ['accent', 'Color acento'],
                ['accentText', 'Texto sobre acento'],
                ['canvas', 'Fondo página'],
                ['surfaceAlt', 'Fondo bloques'],
                ['textDark', 'Texto principal'],
              ] as const).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between gap-2 rounded-lg border border-[#e2e8f0] px-2.5 py-2 text-xs font-semibold text-[#334155]">
                  <span>{label}</span>
                  <input
                    type="color"
                    value={agency.colors[key]}
                    onChange={(e) =>
                      onUpdateAgency({
                        ...agency,
                        colors: { ...agency.colors, [key]: e.target.value },
                      })
                    }
                    className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PROPERTIES */}
      {activeTab === 'properties' && (
        <div className="space-y-6">
          <form onSubmit={handleAddProperty} className="rounded-2xl border border-[#dce3ec] bg-white p-6">
            <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
              Añadir inmueble al microsite
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                value={propForm.reference}
                onChange={(e) => setPropForm({ ...propForm, reference: e.target.value })}
                placeholder="Referencia (ej. IM-2050)"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="text"
                required
                value={propForm.title}
                onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
                placeholder="Título del inmueble *"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm sm:col-span-2"
              />
              <input
                type="number"
                required
                value={propForm.price}
                onChange={(e) => setPropForm({ ...propForm, price: e.target.value })}
                placeholder="Precio (€) *"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <select
                value={propForm.operation}
                onChange={(e) => setPropForm({ ...propForm, operation: e.target.value as AgencyOperation })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                <option value="Venta">Venta</option>
                <option value="Alquiler">Alquiler</option>
              </select>
              <select
                value={propForm.propertyType}
                onChange={(e) => setPropForm({ ...propForm, propertyType: e.target.value as AgencyPropertyType })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                {(['Piso', 'Ático', 'Chalet', 'Estudio', 'Habitación', 'Local'] as const).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                type="text"
                value={propForm.neighborhood}
                onChange={(e) => setPropForm({ ...propForm, neighborhood: e.target.value })}
                placeholder="Barrio (ej. Ruzafa)"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="number"
                value={propForm.areaSqm}
                onChange={(e) => setPropForm({ ...propForm, areaSqm: e.target.value })}
                placeholder="Metros²"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="number"
                value={propForm.rooms}
                onChange={(e) => setPropForm({ ...propForm, rooms: e.target.value })}
                placeholder="Hab."
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="number"
                value={propForm.bathrooms}
                onChange={(e) => setPropForm({ ...propForm, bathrooms: e.target.value })}
                placeholder="Baños"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <select
                value={propForm.condition}
                onChange={(e) => setPropForm({ ...propForm, condition: e.target.value as NonNullable<AgencyProperty['condition']> })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                <option value="Obra nueva">Obra nueva</option>
                <option value="Reformado">Reformado</option>
                <option value="Buen estado">Buen estado</option>
                <option value="A reformar">A reformar</option>
              </select>
              <select
                value={propForm.energyRating}
                onChange={(e) => setPropForm({ ...propForm, energyRating: e.target.value as NonNullable<AgencyProperty['energyRating']> })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                {(['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const).map((r) => (
                  <option key={r} value={r}>Energía {r}</option>
                ))}
              </select>
              <input
                type="text"
                value={propForm.features}
                onChange={(e) => setPropForm({ ...propForm, features: e.target.value })}
                placeholder="Extras separados por comas (Terraza, Ascensor, Garaje)"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm sm:col-span-2"
              />
              <input
                type="text"
                value={propForm.description}
                onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                placeholder="Descripción breve"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm sm:col-span-2"
              />
            </div>
            <button
              type="submit"
              className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-5 text-xs font-extrabold text-[#D4AD51]"
            >
              <Plus className="h-4 w-4" />
              <span>Añadir inmueble</span>
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white">
            <div className="divide-y divide-[#e2e8f0]">
              {agency.properties.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[#0f2342]">
                      <span className="mr-2 font-mono text-xs text-[#64748b]">{p.reference}</span>
                      {p.title}
                    </p>
                    <p className="text-xs text-[#64748b]">
                      {p.operation} · {p.propertyType} · {p.neighborhood}, {p.city} · {p.areaSqm} m² ·{' '}
                      <strong className="text-[#0f2342]">{formatAgencyPrice(p.price, p.operation)}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={p.status}
                      onChange={(e) =>
                        onUpdateAgency({
                          ...agency,
                          properties: agency.properties.map((it) =>
                            it.id === p.id
                              ? { ...it, status: e.target.value as AgencyPropertyStatus }
                              : it
                          ),
                        })
                      }
                      className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs"
                    >
                      <option value="disponible">Disponible</option>
                      <option value="reservado">Reservado</option>
                      <option value="vendido">Vendido</option>
                      <option value="alquilado">Alquilado</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateAgency({
                          ...agency,
                          properties: agency.properties.filter((it) => it.id !== p.id),
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"
                      aria-label="Eliminar inmueble"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CLIENTS */}
      {activeTab === 'clients' && (
        <div className="space-y-6">
          <form onSubmit={handleAddClient} className="rounded-2xl border border-[#dce3ec] bg-white p-6">
            <h2 className="font-display text-lg font-extrabold text-[#0f2342]">Añadir cliente</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={clientForm.name}
                onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                placeholder="Nombre completo *"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="tel"
                value={clientForm.phone}
                onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                placeholder="Teléfono"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="email"
                value={clientForm.email}
                onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                placeholder="Email"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <select
                value={clientForm.type}
                onChange={(e) => setClientForm({ ...clientForm, type: e.target.value as AgencyClientType })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                {(['Comprador', 'Vendedor', 'Inquilino', 'Propietario', 'Inversor'] as const).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <select
                value={clientForm.status}
                onChange={(e) => setClientForm({ ...clientForm, status: e.target.value as AgencyClientStatus })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                {(['Nuevo', 'En seguimiento', 'Visita agendada', 'Cerrado', 'Pausado'] as const).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                type="text"
                value={clientForm.notes}
                onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                placeholder="Notas comerciales"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-5 text-xs font-extrabold text-[#D4AD51]"
            >
              <Plus className="h-4 w-4" />
              <span>Guardar cliente</span>
            </button>
          </form>

          <div className="divide-y divide-[#e2e8f0] overflow-hidden rounded-2xl border border-[#dce3ec] bg-white">
            {agency.clients.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm">
                <div>
                  <p className="font-bold text-[#0f2342]">
                    {c.name}{' '}
                    <span className="ml-1.5 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {c.type} · {c.status}
                    </span>
                  </p>
                  <p className="text-xs text-[#64748b]">
                    {c.phone || '—'} · {c.email || '—'}{c.notes ? ` · ${c.notes}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAgency({ ...agency, clients: agency.clients.filter((it) => it.id !== c.id) })
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: BUYERS */}
      {activeTab === 'buyers' && (
        <div className="space-y-6">
          <form onSubmit={handleAddBuyer} className="rounded-2xl border border-[#dce3ec] bg-white p-6">
            <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
              Añadir comprador o inquilino que busca
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                value={buyerForm.referenceCode}
                onChange={(e) => setBuyerForm({ ...buyerForm, referenceCode: e.target.value })}
                placeholder="Ref (ej. 945)"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <select
                value={buyerForm.operation}
                onChange={(e) => setBuyerForm({ ...buyerForm, operation: e.target.value as AgencyOperation })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                <option value="Venta">Busca comprar</option>
                <option value="Alquiler">Busca alquilar</option>
              </select>
              <select
                value={buyerForm.propertyType}
                onChange={(e) => setBuyerForm({ ...buyerForm, propertyType: e.target.value as AgencyPropertyType })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                {(['Piso', 'Ático', 'Chalet', 'Estudio', 'Habitación', 'Local'] as const).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                type="text"
                required
                value={buyerForm.zones}
                onChange={(e) => setBuyerForm({ ...buyerForm, zones: e.target.value })}
                placeholder="Zonas (ej. Ruzafa, Aiora) *"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="number"
                value={buyerForm.minBudget}
                onChange={(e) => setBuyerForm({ ...buyerForm, minBudget: e.target.value })}
                placeholder="Presup. mín. (€)"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="number"
                value={buyerForm.maxBudget}
                onChange={(e) => setBuyerForm({ ...buyerForm, maxBudget: e.target.value })}
                placeholder="Presup. máx. (€)"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="number"
                value={buyerForm.minRooms}
                onChange={(e) => setBuyerForm({ ...buyerForm, minRooms: e.target.value })}
                placeholder="Hab. mín."
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <select
                value={buyerForm.urgency}
                onChange={(e) => setBuyerForm({ ...buyerForm, urgency: e.target.value as AgencyBuyerDemand['urgency'] })}
                className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm"
              >
                <option value="Alta">Urgencia Alta</option>
                <option value="Media">Urgencia Media</option>
                <option value="Flexible">Flexible</option>
              </select>
              <input
                type="text"
                value={buyerForm.notes}
                onChange={(e) => setBuyerForm({ ...buyerForm, notes: e.target.value })}
                placeholder="Notas visibles en la tarjeta"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm sm:col-span-4"
              />
            </div>
            <button
              type="submit"
              className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-5 text-xs font-extrabold text-[#D4AD51]"
            >
              <Plus className="h-4 w-4" />
              <span>Publicar demanda</span>
            </button>
          </form>

          <div className="divide-y divide-[#e2e8f0] overflow-hidden rounded-2xl border border-[#dce3ec] bg-white">
            {agency.buyers.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs">
                <div>
                  <p className="font-bold text-[#0f2342]">
                    Ref. {b.referenceCode || '—'} · {b.operation === 'Venta' ? 'Compra' : 'Alquiler'} · {b.propertyType} en {b.zones}
                  </p>
                  <p className="text-[#64748b] tabular-nums">
                    {b.minBudget.toLocaleString('es-ES')} – {b.maxBudget.toLocaleString('es-ES')} € · {b.minRooms}+ hab · {b.urgency}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAgency({ ...agency, buyers: agency.buyers.filter((it) => it.id !== b.id) })
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: BLOG */}
      {activeTab === 'blog' && (
        <div className="space-y-6">
          <form onSubmit={handleAddBlogPost} className="space-y-3 rounded-2xl border border-[#dce3ec] bg-white p-6">
            <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
              Crear artículo de blog
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={blogForm.title}
                onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                placeholder="Título del artículo *"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm sm:col-span-2"
              />
              <input
                type="text"
                value={blogForm.category}
                onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                placeholder="Categoría (Mercado, Venta...)"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
            </div>
            <input
              type="text"
              value={blogForm.excerpt}
              onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
              placeholder="Resumen corto para la tarjeta"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
            />
            <textarea
              rows={4}
              value={blogForm.body}
              onChange={(e) => setBlogForm({ ...blogForm, body: e.target.value })}
              placeholder="Contenido completo del artículo..."
              className="w-full rounded-lg border border-[#cbd5e1] p-3 text-sm"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-5 text-xs font-extrabold text-[#D4AD51]"
            >
              <Plus className="h-4 w-4" />
              <span>Publicar artículo</span>
            </button>
          </form>

          <div className="divide-y divide-[#e2e8f0] overflow-hidden rounded-2xl border border-[#dce3ec] bg-white">
            {agency.blogPosts.map((post) => (
              <div key={post.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <div>
                  <p className="font-bold text-[#0f2342]">{post.title}</p>
                  <p className="text-xs text-[#64748b]">
                    {post.category} · {post.publishedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAgency({
                      ...agency,
                      blogPosts: agency.blogPosts.filter((p) => p.id !== post.id),
                    })
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CUSTOM PAGES */}
      {activeTab === 'pages' && (
        <div className="space-y-6">
          <form onSubmit={handleAddCustomPage} className="space-y-3 rounded-2xl border border-[#dce3ec] bg-white p-6">
            <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
              Crear nueva página en el microsite
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={pageForm.navLabel}
                onChange={(e) => setPageForm({ ...pageForm, navLabel: e.target.value })}
                placeholder="Texto en el menú (ej. Equipo) *"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="text"
                value={pageForm.slug}
                onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value })}
                placeholder="Slug URL (ej. equipo)"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 font-mono text-sm"
              />
            </div>
            <input
              type="text"
              required
              value={pageForm.title}
              onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })}
              placeholder="Título principal de la página *"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
            />
            <input
              type="text"
              value={pageForm.subtitle}
              onChange={(e) => setPageForm({ ...pageForm, subtitle: e.target.value })}
              placeholder="Subtítulo opcional"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
            />
            <textarea
              rows={4}
              value={pageForm.body}
              onChange={(e) => setPageForm({ ...pageForm, body: e.target.value })}
              placeholder="Contenido de la página..."
              className="w-full rounded-lg border border-[#cbd5e1] p-3 text-sm"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111317] px-5 text-xs font-extrabold text-[#D4AD51]"
            >
              <Plus className="h-4 w-4" />
              <span>Crear página</span>
            </button>
          </form>

          <div className="divide-y divide-[#e2e8f0] overflow-hidden rounded-2xl border border-[#dce3ec] bg-white">
            {agency.customPages.map((pg) => (
              <div key={pg.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                <div>
                  <p className="font-bold text-[#0f2342]">{pg.navLabel} — {pg.title}</p>
                  <p className="font-mono text-xs text-[#64748b]">
                    rastreapisos.com/{agency.slug}/{pg.slug}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenMicrosite(agency.slug, pg.slug)}
                    className="rounded-lg border border-[#cbd5e1] px-3 py-1.5 text-xs font-bold hover:bg-slate-50"
                  >
                    Abrir
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAgency({
                        ...agency,
                        customPages: agency.customPages.filter((it) => it.id !== pg.id),
                      })
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CHAT, SCHEDULE, INBOX & WHISTLEBLOWER */}
      {activeTab === 'agents' && (
        <AgencyAgentsManager
          agency={agency}
          onUpdateAgency={onUpdateAgency}
          onOpenMicrosite={onOpenMicrosite}
          notify={notify}
        />
      )}

      {activeTab === 'chat' && (
        <div className="space-y-6">
          {/* Schedule config */}
          <div className="rounded-2xl border border-[#dce3ec] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#0f2342]">
                  Chat en directo y horario
                </h2>
                <p className="text-xs text-[#64748b]">
                  Estado actual: <strong className={chatStatus.isOnline ? 'text-emerald-700' : 'text-amber-700'}>{chatStatus.label}</strong> ({chatStatus.scheduleSummary})
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#0f2342]">
                <input
                  type="checkbox"
                  checked={agency.chatSchedule.enabled}
                  onChange={(e) =>
                    onUpdateAgency({
                      ...agency,
                      chatSchedule: { ...agency.chatSchedule, enabled: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#111317]"
                />
                Activar widget de chat
              </label>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="text-xs font-bold text-[#0f2342]">
                Modo
                <select
                  value={agency.chatSchedule.mode}
                  onChange={(e) =>
                    onUpdateAgency({
                      ...agency,
                      chatSchedule: { ...agency.chatSchedule, mode: e.target.value as AgencyChatMode },
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm font-normal"
                >
                  <option value="schedule">Seguir horario configurado</option>
                  <option value="always_on">Forzar en línea ahora</option>
                  <option value="always_off">Forzar fuera de horario</option>
                </select>
              </label>
              <label className="text-xs font-bold text-[#0f2342]">
                Hora inicio
                <input
                  type="time"
                  value={agency.chatSchedule.startTime}
                  onChange={(e) =>
                    onUpdateAgency({
                      ...agency,
                      chatSchedule: { ...agency.chatSchedule, startTime: e.target.value },
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
              <label className="text-xs font-bold text-[#0f2342]">
                Hora fin
                <input
                  type="time"
                  value={agency.chatSchedule.endTime}
                  onChange={(e) =>
                    onUpdateAgency({
                      ...agency,
                      chatSchedule: { ...agency.chatSchedule, endTime: e.target.value },
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm font-normal"
                />
              </label>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {WEEKDAY_SHORT_LABELS.map((d) => {
                const active = agency.chatSchedule.activeDays.includes(d.day);
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => toggleDay(d.day)}
                    className={`h-9 rounded-lg border px-3 text-xs font-bold ${
                      active
                        ? 'border-[#111317] bg-[#111317] text-[#D4AD51]'
                        : 'border-[#cbd5e1] bg-white text-[#64748b]'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live chat sessions */}
          <div className="rounded-2xl border border-[#dce3ec] bg-white p-6">
            <h3 className="font-display text-base font-extrabold text-[#0f2342]">
              Conversaciones del chat en directo ({agency.chatSessions.length})
            </h3>
            {agency.chatSessions.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748b]">No hay conversaciones todavía.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {agency.chatSessions.map((s) => (
                  <div key={s.id} className="rounded-xl border border-[#e2e8f0] p-4">
                    <p className="text-xs font-bold text-[#0f2342]">
                      {s.visitorName} · {s.visitorContact}
                    </p>
                    <div className="mt-2 space-y-1.5 text-xs">
                      {s.messages.map((m) => (
                        <p key={m.id} className={m.sender === 'agency' ? 'text-emerald-800' : 'text-slate-700'}>
                          <strong>{m.sender === 'agency' ? agency.name : s.visitorName}:</strong> {m.text}
                        </p>
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[s.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [s.id]: e.target.value }))
                        }
                        placeholder="Responder al visitante..."
                        className="h-9 flex-1 rounded-lg border border-[#cbd5e1] px-3 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendChatReply(s.id)}
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#111317] px-3.5 text-xs font-bold text-[#D4AD51]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Enviar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Inquiries inbox */}
          <div className="rounded-2xl border border-[#dce3ec] bg-white p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#0f2342]">
              <Mail className="h-4 w-4 text-[#A68329]" />
              Bandeja de formularios → {agency.contactEmail} ({agency.inquiries.length})
            </h3>
            {agency.inquiries.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748b]">No hay consultas registradas todavía.</p>
            ) : (
              <div className="mt-4 divide-y divide-[#e2e8f0]">
                {agency.inquiries.map((inq) => (
                  <div key={inq.id} className="py-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-[#0f2342]">
                        {inq.name} · {inq.subject}
                      </p>
                      <span className="text-[#64748b]">
                        {new Date(inq.createdAt).toLocaleString('es-ES')}
                      </span>
                    </div>
                    <p className="mt-1 text-[#475569]">{inq.message}</p>
                    <p className="mt-1 text-[11px] text-[#64748b]">
                      Tel: {inq.phone || '—'} · Email: {inq.email || '—'} · Destino: {inq.targetEmail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Whistleblower reports */}
          {(agency.whistleblowerReports?.length || 0) > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6">
              <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#0f2342]">
                <ShieldAlert className="h-4 w-4 text-amber-700" />
                Canal de denuncias ({agency.whistleblowerReports?.length})
              </h3>
              <div className="mt-3 divide-y divide-amber-200/70 text-xs">
                {agency.whistleblowerReports?.map((r) => (
                  <div key={r.id} className="py-2.5">
                    <p className="font-bold text-[#0f2342]">
                      <span className="font-mono">{r.code}</span> · {r.factType} ·{' '}
                      <span>{r.anonymous ? 'Anónima' : r.reporterName || 'Identificada'}</span>
                    </p>
                    <p className="mt-1 text-[#475569]">{r.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {(agency.reviews?.length || 0) > 0 && (
            <div className="rounded-2xl border border-[#dce3ec] bg-white p-6">
              <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#0f2342]">
                <Star className="h-4 w-4 text-[#D4AD51]" />
                Reseñas recibidas ({agency.reviews?.length})
              </h3>
              <div className="mt-3 divide-y divide-[#e2e8f0] text-xs">
                {agency.reviews?.map((rev) => (
                  <div key={rev.id} className="py-2">
                    <strong>{rev.authorName}</strong> · {rev.rating}/5 — {rev.comment || 'Sin comentario'}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Clone template modal */}
      {cloneOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setCloneOpen(false)}
        >
          <form
            onSubmit={handleCreateFromTemplate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-[#A68329]" />
              <h3 className="font-display text-lg font-extrabold text-[#0f2342]">
                Nueva agencia desde plantilla
              </h3>
            </div>
            <p className="text-xs text-[#64748b]">
              Se clonará la estructura visual de <strong>INVERSIMEDIA</strong> (inicio, compradores, servicios, valoración, hipoteca, herencias, blog, contacto, reseñas y chat).
            </p>
            <input
              type="text"
              required
              value={cloneName}
              onChange={(e) => {
                setCloneName(e.target.value);
                if (!cloneSlug) setCloneSlug(normalizeAgencySlug(e.target.value));
              }}
              placeholder="Nombre de la inmobiliaria *"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
            />
            <input
              type="text"
              value={cloneSlug}
              onChange={(e) => setCloneSlug(normalizeAgencySlug(e.target.value))}
              placeholder="Slug URL (ej. solmar-inmobiliaria)"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono text-sm"
            />
            <input
              type="email"
              required
              value={cloneEmail}
              onChange={(e) => setCloneEmail(e.target.value)}
              placeholder="Email receptor de formularios *"
              className="h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={cloneCity}
                onChange={(e) => setCloneCity(e.target.value)}
                placeholder="Ciudad"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
              <input
                type="text"
                value={clonePhone}
                onChange={(e) => setClonePhone(e.target.value)}
                placeholder="Teléfono"
                className="h-10 rounded-lg border border-[#cbd5e1] px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCloneOpen(false)}
                className="h-10 rounded-lg border border-[#cbd5e1] px-4 text-xs font-bold text-[#475569]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#111317] px-5 text-xs font-extrabold text-[#D4AD51]"
              >
                Crear microsite
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
