import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Home,
  Mail,
  MessageCircle,
  Phone,
  Search,
} from 'lucide-react';
import {
  type AgencyAgent,
  type AgencyMicrositeConfig,
  type AgencyProperty,
  filterAgencyAgents,
  formatAgencyPrice,
  getPropertiesForAgent,
  normalizeAgencyPhoneForTel,
  normalizeAgencyWhatsappDigits,
} from '../lib/agencyMicrosite';

interface AgencyMicrositeAgentsSectionProps {
  agency: AgencyMicrositeConfig;
  publicProperties: AgencyProperty[];
  initialSelectedAgentId?: string | null;
  onSelectProperty: (property: AgencyProperty) => void;
  onViewAllProperties: () => void;
  onNavigateToAgencies: () => void;
}

function getInitials(name: string): string {
  const parts = (name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function AgencyMicrositeAgentsSection({
  agency,
  publicProperties,
  initialSelectedAgentId = null,
  onSelectProperty,
  onViewAllProperties,
  onNavigateToAgencies,
}: AgencyMicrositeAgentsSectionProps) {
  const [query, setQuery] = useState('');
  const [agencyFilter, setAgencyFilter] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(initialSelectedAgentId);

  const visibleAgents = useMemo(
    () => (agency.agents || []).filter((a) => a.visible),
    [agency.agents]
  );

  const visiblePartnerAgencies = useMemo(
    () => (agency.partnerAgencies || []).filter((pa) => pa.visible),
    [agency.partnerAgencies]
  );

  const partnerNameMap = useMemo(
    () => new Map(visiblePartnerAgencies.map((pa) => [pa.id, pa.name])),
    [visiblePartnerAgencies]
  );

  const filteredAgents = useMemo(
    () => filterAgencyAgents(visibleAgents, query, agencyFilter, visiblePartnerAgencies),
    [visibleAgents, query, agencyFilter, visiblePartnerAgencies]
  );

  const selectedAgent: AgencyAgent | null = useMemo(
    () => (selectedAgentId ? visibleAgents.find((a) => a.id === selectedAgentId) || null : null),
    [selectedAgentId, visibleAgents]
  );

  const selectedAgentProperties = useMemo(
    () => (selectedAgent ? getPropertiesForAgent(publicProperties, selectedAgent.id) : []),
    [publicProperties, selectedAgent]
  );

  if (selectedAgent) {
    const tel = normalizeAgencyPhoneForTel(selectedAgent.phone);
    const wa = normalizeAgencyWhatsappDigits(selectedAgent.phone);
    const linkedPartnerName = selectedAgent.agencyId
      ? partnerNameMap.get(selectedAgent.agencyId)
      : undefined;

    return (
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8" data-testid="microsite-agent-detail">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedAgentId(null)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3.5 text-xs font-bold text-[#14171D] hover:bg-black/5"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a todos los agentes</span>
          </button>

          <button
            type="button"
            onClick={onViewAllProperties}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/10 bg-[#F6F5F1] px-3.5 text-xs font-bold text-[#14171D] hover:bg-[#ebe8df]"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ver todos los inmuebles ({publicProperties.length})</span>
          </button>
        </div>

        {/* Agent header card */}
        <div className="mt-6 flex flex-col items-center gap-6 rounded-2xl border border-black/10 bg-white p-6 text-center shadow-sm sm:flex-row sm:p-8 sm:text-left">
          <div
            className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-[#F6F5F1]"
            style={{ borderColor: agency.colors.accent }}
          >
            {selectedAgent.photoUrl ? (
              <img
                src={selectedAgent.photoUrl}
                alt={selectedAgent.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-editorial-serif text-3xl font-bold text-[#14171D]">
                {getInitials(selectedAgent.name)}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="font-editorial-serif text-3xl font-bold tracking-tight text-[#14171D]">
              {selectedAgent.name}
            </h1>
            <p className="mt-1 text-sm font-bold" style={{ color: '#A68329' }}>
              {selectedAgent.role || `Agente inmobiliario · ${agency.name}`}
            </p>
            {linkedPartnerName && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6570]">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{linkedPartnerName}</span>
              </p>
            )}
            <p className="mt-2 text-xs font-bold text-[#475569]">
              {selectedAgentProperties.length} inmueble(s) publicados
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              {tel && (
                <a
                  href={`tel:${tel}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#111317] px-3.5 text-xs font-bold text-white hover:bg-[#23262e]"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedAgent.phone}</span>
                </a>
              )}
              {wa && (
                <a
                  href={`https://wa.me/${wa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              )}
              {selectedAgent.email && (
                <a
                  href={`mailto:${selectedAgent.email}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/15 bg-white px-3.5 text-xs font-bold text-[#14171D] hover:bg-slate-50"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedAgent.email}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Agent's properties only */}
        <div className="mt-8">
          <h2 className="font-editorial-serif text-2xl font-bold text-[#14171D]">
            Inmuebles de {selectedAgent.name}
          </h2>
          {selectedAgentProperties.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-[#F6F5F1]/60 p-8 text-center">
              <p className="text-sm font-semibold text-[#5F6570]">
                Este agente todavía no tiene inmuebles publicados asignados.
              </p>
              <button
                type="button"
                onClick={onViewAllProperties}
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold"
                style={{ backgroundColor: agency.colors.accent, color: agency.colors.accentText }}
              >
                <span>Ver todos los inmuebles de {agency.name}</span>
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {selectedAgentProperties.map((prop) => (
                <article
                  key={prop.id}
                  onClick={() => onSelectProperty(prop)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    {prop.imageUrl ? (
                      <img
                        src={prop.imageUrl}
                        alt={prop.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-[#64748b]">
                        Sin fotografía
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 rounded-lg bg-[#111317]/85 px-2.5 py-1 text-[10px] font-bold text-white uppercase">
                      {prop.operation}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="text-lg font-extrabold text-[#14171D]">
                      {formatAgencyPrice(prop.price, prop.operation)}
                    </p>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold text-[#14171D]">
                      {prop.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#5F6570]">
                      {prop.neighborhood} · {prop.city}
                    </p>
                    <p className="mt-2 text-[11px] font-semibold text-[#475569]">
                      {prop.areaSqm} m² · {prop.rooms} hab. · {prop.bathrooms} baño(s)
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8" data-testid="microsite-agents-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial-serif text-4xl font-bold tracking-tight text-[#14171D] sm:text-5xl">
            Nuestros agentes
          </h1>
          <p className="mt-2 text-sm text-[#5F6570] sm:text-base">
            Conoce al equipo y los inmuebles que lleva cada uno.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNavigateToAgencies}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3.5 text-xs font-bold text-[#14171D] hover:bg-black/5"
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ver agencias</span>
          </button>
          <button
            type="button"
            onClick={onViewAllProperties}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#111317] px-3.5 text-xs font-bold text-white hover:bg-[#23262e]"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Todos los inmuebles ({publicProperties.length})</span>
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="mt-8 rounded-2xl border border-black/10 bg-[#F6F5F1] p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748b]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar agente por nombre, cargo, teléfono o agencia…"
              aria-label="Buscar agente"
              className="h-11 w-full rounded-xl border border-black/10 bg-white pr-4 pl-10 text-sm text-[#14171D] outline-none focus:border-[#D4AD51]"
            />
          </div>
          {visiblePartnerAgencies.length > 0 && (
            <select
              value={agencyFilter}
              onChange={(e) => setAgencyFilter(e.target.value)}
              aria-label="Filtrar por agencia"
              className="h-11 rounded-xl border border-black/10 bg-white px-3.5 text-sm font-semibold text-[#14171D] outline-none focus:border-[#D4AD51] sm:w-64"
            >
              <option value="">Todas las agencias</option>
              {visiblePartnerAgencies.map((pa) => (
                <option key={pa.id} value={pa.id}>
                  {pa.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <p className="mt-5 text-xs font-extrabold text-[#14171D]">
        {filteredAgents.length} agente(s)
      </p>

      {filteredAgents.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#5F6570]">
            No se encontraron agentes con ese criterio de búsqueda.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredAgents.map((agent) => {
            const count = getPropertiesForAgent(publicProperties, agent.id).length;
            const partnerName = agent.agencyId ? partnerNameMap.get(agent.agencyId) : undefined;
            return (
              <article
                key={agent.id}
                data-testid={`agent-card-${agent.id}`}
                onClick={() => setSelectedAgentId(agent.id)}
                className="flex cursor-pointer flex-col items-center rounded-2xl border border-black/10 bg-white px-6 py-10 text-center transition-all hover:border-[#D4AD51] hover:shadow-md"
              >
                <div
                  className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 bg-[#F6F5F1]"
                  style={{ borderColor: agency.colors.accent }}
                >
                  {agent.photoUrl ? (
                    <img
                      src={agent.photoUrl}
                      alt={agent.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-editorial-serif text-3xl font-bold text-[#14171D]">
                      {getInitials(agent.name)}
                    </span>
                  )}
                </div>

                <h2 className="mt-5 font-editorial-serif text-2xl font-bold text-[#14171D]">
                  {agent.name}
                </h2>
                <p className="mt-1.5 text-sm font-bold" style={{ color: '#A68329' }}>
                  {agent.role || `Agente inmobiliario · ${agency.name}`}
                </p>
                {partnerName && (
                  <p className="mt-1 text-xs font-medium text-[#64748b]">{partnerName}</p>
                )}

                <p className="mt-2.5 text-sm font-semibold text-[#5F6570]">
                  {count} inmueble(s) publicados
                </p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedAgentId(agent.id);
                  }}
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D4AD51]/60 bg-[#FAF7EE] px-4 text-xs font-extrabold text-[#6B5416] hover:bg-[#f4ecd5]"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ver sus {count} inmueble(s)</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
