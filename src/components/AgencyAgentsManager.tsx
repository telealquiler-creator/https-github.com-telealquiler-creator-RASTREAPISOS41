import { useRef, useState } from 'react';
import {
  Building2,
  Camera,
  Globe,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AgencyAgent,
  AgencyMicrositeConfig,
  AgencyPartnerAgency,
} from '../lib/agencyMicrosite';
import {
  getAgentsForPartnerAgency,
  getPropertiesForAgent,
  getPropertiesForPartnerAgency,
} from '../lib/agencyMicrosite';
import { compressScreenshotFile } from '../lib/verifications';

interface AgencyAgentsManagerProps {
  agency: AgencyMicrositeConfig;
  onUpdateAgency: (updated: AgencyMicrositeConfig) => void;
  onOpenMicrosite: (slug: string, pageSlug?: string | null) => void;
  notify: (msg: string) => void;
}

export function AgencyAgentsManager({
  agency,
  onUpdateAgency,
  onOpenMicrosite,
  notify,
}: AgencyAgentsManagerProps) {
  const agents = agency.agents || [];
  const partners = agency.partnerAgencies || [];
  const showAgents = agency.showAgentsSection !== false;
  const showPartners = agency.showPartnerAgenciesSection !== false;

  const [agentDrafts, setAgentDrafts] = useState<Record<string, AgencyAgent>>({});
  const [partnerDrafts, setPartnerDrafts] = useState<Record<string, AgencyPartnerAgency>>({});
  const [newAgent, setNewAgent] = useState<Omit<AgencyAgent, 'id' | 'createdAt'>>({
    name: '',
    role: `Agente inmobiliario · ${agency.name}`,
    phone: '',
    email: '',
    photoUrl: '',
    agencyId: '',
    visible: true,
  });
  const [newPartner, setNewPartner] = useState<Omit<AgencyPartnerAgency, 'id' | 'createdAt'>>({
    name: '',
    city: agency.city || 'Valencia',
    province: 'Valencia',
    address: '',
    phone: '',
    email: agency.contactEmail || '',
    website: '',
    logoUrl: '',
    visible: true,
  });
  const [expandedAgentPropsId, setExpandedAgentPropsId] = useState<string | null>(null);

  const newAgentPhotoRef = useRef<HTMLInputElement | null>(null);
  const newPartnerLogoRef = useRef<HTMLInputElement | null>(null);

  const getAgentDraft = (agent: AgencyAgent): AgencyAgent => agentDrafts[agent.id] || agent;
  const getPartnerDraft = (pa: AgencyPartnerAgency): AgencyPartnerAgency => partnerDrafts[pa.id] || pa;

  const patchAgentDraft = (agent: AgencyAgent, patch: Partial<AgencyAgent>) => {
    setAgentDrafts((prev) => ({
      ...prev,
      [agent.id]: { ...(prev[agent.id] || agent), ...patch },
    }));
  };

  const patchPartnerDraft = (pa: AgencyPartnerAgency, patch: Partial<AgencyPartnerAgency>) => {
    setPartnerDrafts((prev) => ({
      ...prev,
      [pa.id]: { ...(prev[pa.id] || pa), ...patch },
    }));
  };

  const handleSaveAgent = (agent: AgencyAgent) => {
    const draft = getAgentDraft(agent);
    if (!draft.name.trim()) {
      notify('El nombre del agente no puede estar vacío.');
      return;
    }
    onUpdateAgency({
      ...agency,
      agents: agents.map((a) => (a.id === agent.id ? { ...draft, name: draft.name.trim() } : a)),
    });
    setAgentDrafts((prev) => {
      const next = { ...prev };
      delete next[agent.id];
      return next;
    });
    notify(`Agente «${draft.name.trim()}» guardado`);
  };

  const handleCreateAgent = () => {
    if (!newAgent.name.trim()) {
      notify('Escribe el nombre del nuevo agente.');
      return;
    }
    const created: AgencyAgent = {
      ...newAgent,
      id: `agent-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      name: newAgent.name.trim(),
      role: newAgent.role.trim() || `Agente inmobiliario · ${agency.name}`,
      createdAt: new Date().toISOString(),
    };
    onUpdateAgency({
      ...agency,
      agents: [...agents, created],
    });
    setNewAgent({
      name: '',
      role: `Agente inmobiliario · ${agency.name}`,
      phone: '',
      email: '',
      photoUrl: '',
      agencyId: '',
      visible: true,
    });
    notify(`Agente «${created.name}» añadido`);
  };

  const handleDeleteAgent = (id: string) => {
    onUpdateAgency({
      ...agency,
      agents: agents.filter((a) => a.id !== id),
      properties: agency.properties.map((p) =>
        p.assignedAgentId === id ? { ...p, assignedAgentId: undefined } : p
      ),
    });
    notify('Agente eliminado');
  };

  const handleTogglePropertyForAgent = (agentId: string, propertyId: string) => {
    const targetAgent = agents.find((a) => a.id === agentId);
    onUpdateAgency({
      ...agency,
      properties: agency.properties.map((p) => {
        if (p.id !== propertyId) return p;
        const alreadyAssigned = p.assignedAgentId === agentId;
        return {
          ...p,
          assignedAgentId: alreadyAssigned ? undefined : agentId,
          assignedAgencyId: alreadyAssigned
            ? p.assignedAgencyId
            : targetAgent?.agencyId || p.assignedAgencyId,
        };
      }),
    });
  };

  const handleSavePartner = (pa: AgencyPartnerAgency) => {
    const draft = getPartnerDraft(pa);
    if (!draft.name.trim()) {
      notify('El nombre de la agencia no puede estar vacío.');
      return;
    }
    onUpdateAgency({
      ...agency,
      partnerAgencies: partners.map((x) =>
        x.id === pa.id ? { ...draft, name: draft.name.trim() } : x
      ),
    });
    setPartnerDrafts((prev) => {
      const next = { ...prev };
      delete next[pa.id];
      return next;
    });
    notify(`Agencia «${draft.name.trim()}» guardada`);
  };

  const handleCreatePartner = () => {
    if (!newPartner.name.trim()) {
      notify('Escribe el nombre de la nueva agencia.');
      return;
    }
    const created: AgencyPartnerAgency = {
      ...newPartner,
      id: `partner-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      name: newPartner.name.trim(),
      createdAt: new Date().toISOString(),
    };
    onUpdateAgency({
      ...agency,
      partnerAgencies: [...partners, created],
    });
    setNewPartner({
      name: '',
      city: agency.city || 'Valencia',
      province: 'Valencia',
      address: '',
      phone: '',
      email: agency.contactEmail || '',
      website: '',
      logoUrl: '',
      visible: true,
    });
    notify(`Agencia «${created.name}» añadida`);
  };

  const handleDeletePartner = (id: string) => {
    onUpdateAgency({
      ...agency,
      partnerAgencies: partners.filter((p) => p.id !== id),
      agents: agents.map((a) => (a.agencyId === id ? { ...a, agencyId: undefined } : a)),
      properties: agency.properties.map((p) =>
        p.assignedAgencyId === id ? { ...p, assignedAgencyId: undefined } : p
      ),
    });
    notify('Agencia eliminada');
  };

  const readCompressedImage = async (file: File): Promise<string> => {
    const res = await compressScreenshotFile(file);
    return res.dataUrl;
  };

  return (
    <div className="space-y-6 rounded-2xl border border-[#D4AD51]/60 bg-white p-5 sm:p-6" data-testid="agency-agents-manager">
      {/* Header matching NEXUS PRO screenshot */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-[#A68329]" aria-hidden="true" />
          <h2 className="font-display text-lg font-extrabold tracking-tight text-[#111317] uppercase">
            Agentes y Agencias en la web
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenMicrosite(agency.slug, 'agentes')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D4AD51]/60 bg-[#FAF7EE] px-3.5 text-xs font-extrabold text-[#111317] hover:bg-[#f4ecd5]"
          >
            <Globe className="h-3.5 w-3.5 text-[#0073b7]" aria-hidden="true" />
            <span>VER AGENTES</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenMicrosite(agency.slug, 'agencias')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D4AD51]/60 bg-[#FAF7EE] px-3.5 text-xs font-extrabold text-[#111317] hover:bg-[#f4ecd5]"
          >
            <Globe className="h-3.5 w-3.5 text-[#0073b7]" aria-hidden="true" />
            <span>VER AGENCIAS</span>
          </button>
        </div>
      </div>

      {/* SECCIÓN AGENTES */}
      <div className="rounded-2xl border border-[#D4AD51]/50 bg-[#fffdf7] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#111317] uppercase">
              <Users className="h-4 w-4 text-[#4338ca]" aria-hidden="true" />
              <span>Sección Agentes</span>
            </h3>
            <p className="mt-1 text-xs text-[#64748b]">
              Cada agente aparece con su foto y solo los inmuebles que tiene asignados. En el microsite se mostrará su contador y un enlace a sus pisos.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#14171D]">
            <span>En la web:</span>
            <button
              type="button"
              onClick={() => onUpdateAgency({ ...agency, showAgentsSection: true })}
              className={`rounded-lg border px-3 py-1.5 text-[11px] font-extrabold transition-colors ${
                showAgents
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              VISIBLE
            </button>
            <button
              type="button"
              onClick={() => onUpdateAgency({ ...agency, showAgentsSection: false })}
              className={`rounded-lg border px-3 py-1.5 text-[11px] font-extrabold transition-colors ${
                !showAgents
                  ? 'border-rose-600 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              OCULTAR
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {agents.map((agent) => {
            const draft = getAgentDraft(agent);
            const propCount = getPropertiesForAgent(agency.properties, agent.id).length;
            const expanded = expandedAgentPropsId === agent.id;

            return (
              <div
                key={agent.id}
                className="rounded-xl border border-black/10 bg-white p-3"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D4AD51] bg-[#F6F5F1] text-xs font-bold text-[#14171D]">
                    {draft.photoUrl ? (
                      <img src={draft.photoUrl} alt={draft.name} className="h-full w-full object-cover" />
                    ) : (
                      (draft.name || 'AG').slice(0, 2).toUpperCase()
                    )}
                  </div>

                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => patchAgentDraft(agent, { name: e.target.value })}
                    placeholder="Nombre"
                    aria-label={`Nombre de ${agent.name}`}
                    className="h-9 min-w-[160px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs font-semibold text-[#111317] outline-none focus:border-[#D4AD51]"
                  />
                  <input
                    type="text"
                    value={draft.role}
                    onChange={(e) => patchAgentDraft(agent, { role: e.target.value })}
                    placeholder="Cargo (ej. Agente inmobiliario)"
                    className="h-9 min-w-[150px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none focus:border-[#D4AD51]"
                  />
                  <input
                    type="text"
                    value={draft.phone}
                    onChange={(e) => patchAgentDraft(agent, { phone: e.target.value })}
                    placeholder="Teléfono"
                    className="h-9 w-32 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none focus:border-[#D4AD51]"
                  />
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => patchAgentDraft(agent, { email: e.target.value })}
                    placeholder="Email"
                    className="h-9 min-w-[150px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none focus:border-[#D4AD51]"
                  />
                  <select
                    value={draft.agencyId || ''}
                    onChange={(e) => patchAgentDraft(agent, { agencyId: e.target.value || undefined })}
                    aria-label="Agencia asignada"
                    className="h-9 rounded-lg border border-black/15 bg-white px-2 text-xs font-semibold text-[#111317] outline-none"
                  >
                    <option value="">Sin agencia</option>
                    {partners.map((pa) => (
                      <option key={pa.id} value={pa.id}>
                        {pa.name}
                      </option>
                    ))}
                  </select>

                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14171D]">
                    <input
                      type="checkbox"
                      checked={draft.visible}
                      onChange={(e) => patchAgentDraft(agent, { visible: e.target.checked })}
                      className="h-4 w-4 accent-[#A68329]"
                    />
                    Visible
                  </label>

                  <button
                    type="button"
                    onClick={() => setExpandedAgentPropsId(expanded ? null : agent.id)}
                    className="inline-flex h-9 items-center rounded-lg border border-black/15 bg-[#F6F5F1] px-2.5 text-xs font-bold text-[#14171D] hover:bg-[#ebe8df]"
                  >
                    {propCount} piso(s)
                  </button>

                  <label className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-black/15 bg-white px-2.5 text-xs font-bold text-[#14171D] hover:bg-slate-50">
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>FOTO</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (!f) return;
                        try {
                          const dataUrl = await readCompressedImage(f);
                          patchAgentDraft(agent, { photoUrl: dataUrl });
                        } catch {
                          notify('No se pudo cargar la foto del agente.');
                        }
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handleSaveAgent(agent)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-extrabold text-white hover:bg-emerald-700"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GUARDAR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteAgent(agent.id)}
                    aria-label={`Eliminar agente ${agent.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {expanded && (
                  <div className="mt-3 rounded-lg border border-black/10 bg-[#F6F5F1] p-3">
                    <p className="text-[11px] font-extrabold text-[#14171D]">
                      Selecciona los inmuebles asignados a {agent.name}:
                    </p>
                    {agency.properties.length === 0 ? (
                      <p className="mt-1 text-xs text-[#64748b]">No hay inmuebles dados de alta todavía.</p>
                    ) : (
                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                        {agency.properties.map((p) => {
                          const checked = p.assignedAgentId === agent.id;
                          return (
                            <label
                              key={p.id}
                              className="flex cursor-pointer items-center gap-2 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleTogglePropertyForAgent(agent.id, p.id)}
                                className="h-3.5 w-3.5 accent-[#A68329]"
                              />
                              <span className="truncate font-semibold text-[#14171D]">
                                {p.reference} · {p.title}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* New agent creation row */}
          <div className="rounded-xl border border-dashed border-[#D4AD51]/80 bg-white p-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-dashed border-black/20 bg-slate-50 text-[10px] font-bold text-[#64748b]">
                {newAgent.photoUrl ? (
                  <img src={newAgent.photoUrl} alt="Nuevo agente" className="h-full w-full object-cover" />
                ) : (
                  'NUEVO'
                )}
              </div>
              <input
                type="text"
                value={newAgent.name}
                onChange={(e) => setNewAgent((p) => ({ ...p, name: e.target.value }))}
                placeholder="Nombre del nuevo agente"
                data-testid="new-agent-name"
                className="h-9 min-w-[160px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none focus:border-[#D4AD51]"
              />
              <input
                type="text"
                value={newAgent.role}
                onChange={(e) => setNewAgent((p) => ({ ...p, role: e.target.value }))}
                placeholder="Qué hace (ej. Agente inmobiliario)"
                className="h-9 min-w-[150px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none focus:border-[#D4AD51]"
              />
              <input
                type="text"
                value={newAgent.phone}
                onChange={(e) => setNewAgent((p) => ({ ...p, phone: e.target.value }))}
                placeholder="Teléfono"
                className="h-9 w-32 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none focus:border-[#D4AD51]"
              />
              <input
                type="email"
                value={newAgent.email}
                onChange={(e) => setNewAgent((p) => ({ ...p, email: e.target.value }))}
                placeholder="Email"
                className="h-9 min-w-[150px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none focus:border-[#D4AD51]"
              />
              <select
                value={newAgent.agencyId || ''}
                onChange={(e) => setNewAgent((p) => ({ ...p, agencyId: e.target.value || '' }))}
                className="h-9 rounded-lg border border-black/15 bg-white px-2 text-xs font-semibold text-[#111317]"
              >
                <option value="">Sin agencia</option>
                {partners.map((pa) => (
                  <option key={pa.id} value={pa.id}>
                    {pa.name}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14171D]">
                <input
                  type="checkbox"
                  checked={newAgent.visible}
                  onChange={(e) => setNewAgent((p) => ({ ...p, visible: e.target.checked }))}
                  className="h-4 w-4 accent-[#A68329]"
                />
                Visible
              </label>
              <input
                ref={newAgentPhotoRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (!f) return;
                  try {
                    const dataUrl = await readCompressedImage(f);
                    setNewAgent((p) => ({ ...p, photoUrl: dataUrl }));
                  } catch {
                    notify('No se pudo cargar la foto.');
                  }
                }}
              />
              <button
                type="button"
                onClick={() => newAgentPhotoRef.current?.click()}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-black/15 bg-white px-2.5 text-xs font-bold text-[#14171D] hover:bg-slate-50"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>FOTO</span>
              </button>
              <button
                type="button"
                data-testid="new-agent-save-btn"
                onClick={handleCreateAgent}
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-extrabold text-white hover:bg-emerald-700"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GUARDAR</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN AGENCIAS */}
      <div className="rounded-2xl border border-[#D4AD51]/50 bg-[#fffdf7] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#111317] uppercase">
              <Building2 className="h-4 w-4 text-[#A68329]" aria-hidden="true" />
              <span>Sección Agencias</span>
            </h3>
            <p className="mt-1 text-xs text-[#64748b]">
              Cada agencia muestra la suma automática de los inmuebles de todos los agentes asignados a ella.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#14171D]">
            <span>En la web:</span>
            <button
              type="button"
              onClick={() => onUpdateAgency({ ...agency, showPartnerAgenciesSection: true })}
              className={`rounded-lg border px-3 py-1.5 text-[11px] font-extrabold transition-colors ${
                showPartners
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              VISIBLE
            </button>
            <button
              type="button"
              onClick={() => onUpdateAgency({ ...agency, showPartnerAgenciesSection: false })}
              className={`rounded-lg border px-3 py-1.5 text-[11px] font-extrabold transition-colors ${
                !showPartners
                  ? 'border-rose-600 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              OCULTAR
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {partners.map((pa) => {
            const draft = getPartnerDraft(pa);
            const paAgentsCount = getAgentsForPartnerAgency(agents, pa.id).length;
            const paPropsCount = getPropertiesForPartnerAgency(agency.properties, agents, pa.id).length;

            return (
              <div
                key={pa.id}
                className="flex flex-wrap items-center gap-2.5 rounded-xl border border-black/10 bg-white p-3"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-white text-[10px] font-extrabold text-[#A68329]">
                  {draft.logoUrl ? (
                    <img src={draft.logoUrl} alt={draft.name} className="h-full w-full object-contain p-1" />
                  ) : (
                    agency.monogram || 'IM'
                  )}
                </div>

                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => patchPartnerDraft(pa, { name: e.target.value })}
                  placeholder="Nombre de la agencia"
                  className="h-9 min-w-[160px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs font-semibold text-[#111317] outline-none focus:border-[#D4AD51]"
                />
                <input
                  type="text"
                  value={draft.city}
                  onChange={(e) => patchPartnerDraft(pa, { city: e.target.value })}
                  placeholder="Ciudad"
                  className="h-9 w-28 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none"
                />
                <input
                  type="text"
                  value={draft.province}
                  onChange={(e) => patchPartnerDraft(pa, { province: e.target.value })}
                  placeholder="Provincia"
                  className="h-9 w-28 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none"
                />
                <input
                  type="text"
                  value={draft.address}
                  onChange={(e) => patchPartnerDraft(pa, { address: e.target.value })}
                  placeholder="Dirección"
                  className="h-9 min-w-[160px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none"
                />
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => patchPartnerDraft(pa, { phone: e.target.value })}
                  placeholder="Teléfono"
                  className="h-9 w-28 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none"
                />
                <input
                  type="url"
                  value={draft.website || ''}
                  onChange={(e) => patchPartnerDraft(pa, { website: e.target.value })}
                  placeholder="Web (https://...)"
                  className="h-9 min-w-[130px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none"
                />

                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14171D]">
                  <input
                    type="checkbox"
                    checked={draft.visible}
                    onChange={(e) => patchPartnerDraft(pa, { visible: e.target.checked })}
                    className="h-4 w-4 accent-[#A68329]"
                  />
                  Visible
                </label>

                <span className="rounded-lg bg-[#F6F5F1] px-2.5 py-1.5 text-[11px] font-bold text-[#475569]">
                  {paPropsCount} piso(s) · {paAgentsCount} ag.
                </span>

                <label className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-black/15 bg-white px-2.5 text-xs font-bold text-[#14171D] hover:bg-slate-50">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>LOGO</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f) return;
                      try {
                        const dataUrl = await readCompressedImage(f);
                        patchPartnerDraft(pa, { logoUrl: dataUrl });
                      } catch {
                        notify('No se pudo cargar el logo.');
                      }
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleSavePartner(pa)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-extrabold text-white hover:bg-emerald-700"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>GUARDAR</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeletePartner(pa.id)}
                  aria-label={`Eliminar agencia ${pa.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}

          {/* New partner agency creation row */}
          <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-dashed border-[#D4AD51]/80 bg-white p-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-black/20 bg-slate-50 text-[10px] font-bold text-[#64748b]">
              {newPartner.logoUrl ? (
                <img src={newPartner.logoUrl} alt="Nuevo logo" className="h-full w-full object-contain p-1" />
              ) : (
                'NUEVA'
              )}
            </div>
            <input
              type="text"
              value={newPartner.name}
              onChange={(e) => setNewPartner((p) => ({ ...p, name: e.target.value }))}
              placeholder="Nombre de la nueva agencia"
              data-testid="new-partner-name"
              className="h-9 min-w-[160px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317] outline-none focus:border-[#D4AD51]"
            />
            <input
              type="text"
              value={newPartner.city}
              onChange={(e) => setNewPartner((p) => ({ ...p, city: e.target.value }))}
              placeholder="Ciudad"
              className="h-9 w-28 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317]"
            />
            <input
              type="text"
              value={newPartner.province}
              onChange={(e) => setNewPartner((p) => ({ ...p, province: e.target.value }))}
              placeholder="Provincia"
              className="h-9 w-28 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317]"
            />
            <input
              type="text"
              value={newPartner.address}
              onChange={(e) => setNewPartner((p) => ({ ...p, address: e.target.value }))}
              placeholder="Dirección"
              className="h-9 min-w-[160px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317]"
            />
            <input
              type="text"
              value={newPartner.phone}
              onChange={(e) => setNewPartner((p) => ({ ...p, phone: e.target.value }))}
              placeholder="Teléfono"
              className="h-9 w-28 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317]"
            />
            <input
              type="url"
              value={newPartner.website || ''}
              onChange={(e) => setNewPartner((p) => ({ ...p, website: e.target.value }))}
              placeholder="Web (https://...)"
              className="h-9 min-w-[130px] flex-1 rounded-lg border border-black/15 px-2.5 text-xs text-[#111317]"
            />
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14171D]">
              <input
                type="checkbox"
                checked={newPartner.visible}
                onChange={(e) => setNewPartner((p) => ({ ...p, visible: e.target.checked }))}
                className="h-4 w-4 accent-[#A68329]"
              />
              Visible
            </label>
            <input
              ref={newPartnerLogoRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                try {
                  const dataUrl = await readCompressedImage(f);
                  setNewPartner((p) => ({ ...p, logoUrl: dataUrl }));
                } catch {
                  notify('No se pudo cargar el logo.');
                }
              }}
            />
            <button
              type="button"
              onClick={() => newPartnerLogoRef.current?.click()}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-black/15 bg-white px-2.5 text-xs font-bold text-[#14171D] hover:bg-slate-50"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LOGO</span>
            </button>
            <button
              type="button"
              data-testid="new-partner-save-btn"
              onClick={handleCreatePartner}
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GUARDAR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
