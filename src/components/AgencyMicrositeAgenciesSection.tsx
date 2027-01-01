import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Globe,
  Home,
  Phone,
  Search,
  Users,
} from 'lucide-react';
import {
  type AgencyMicrositeConfig,
  type AgencyPartnerAgency,
  type AgencyProperty,
  filterPartnerAgencies,
  formatAgencyPrice,
  getAgentsForPartnerAgency,
  getPropertiesForAgent,
  getPropertiesForPartnerAgency,
  normalizeAgencyPhoneForTel,
} from '../lib/agencyMicrosite';

interface AgencyMicrositeAgenciesSectionProps {
  agency: AgencyMicrositeConfig;
  publicProperties: AgencyProperty[];
  onSelectProperty: (property: AgencyProperty) => void;
  onViewAllProperties: () => void;
  onSelectAgent: (agentId: string) => void;
  onNavigateToAgents: () => void;
}

export function AgencyMicrositeAgenciesSection({
  agency,
  publicProperties,
  onSelectProperty,
  onViewAllProperties,
  onSelectAgent,
  onNavigateToAgents,
}: AgencyMicrositeAgenciesSectionProps) {
  const [query, setQuery] = useState('');
  const [province, setProvince] = useState('');
  const [selectedAgencyId, setSelectedAgencyId] = useState<string | null>(null);

  const visiblePartners = useMemo(
    () => (agency.partnerAgencies || []).filter((pa) => pa.visible),
    [agency.partnerAgencies]
  );

  const allAgents = useMemo(
    () => (agency.agents || []).filter((a) => a.visible),
    [agency.agents]
  );

  const provinces = useMemo(() => {
    const set = new Set<string>();
    for (const pa of visiblePartners) {
      if (pa.province?.trim()) set.add(pa.province.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [visiblePartners]);

  const filteredPartners = useMemo(
    () => filterPartnerAgencies(visiblePartners, query, province),
    [visiblePartners, query, province]
  );

  const selectedPartner: AgencyPartnerAgency | null = useMemo(
    () => (selectedAgencyId ? visiblePartners.find((p) => p.id === selectedAgencyId) || null : null),
    [selectedAgencyId, visiblePartners]
  );

  if (selectedPartner) {
    const partnerAgents = getAgentsForPartnerAgency(allAgents, selectedPartner.id);
    const partnerProps = getPropertiesForPartnerAgency(
      publicProperties,
      agency.agents || [],
      selectedPartner.id
    );
    const tel = normalizeAgencyPhoneForTel(selectedPartner.phone);

    return (
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8" data-testid="microsite-partner-detail">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedAgencyId(null)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3.5 text-xs font-bold text-[#14171D] hover:bg-black/5"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a todas las agencias</span>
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

        {/* Agency header card */}
        <div className="mt-6 flex flex-col items-start gap-5 rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-white">
            {selectedPartner.logoUrl ? (
              <img
                src={selectedPartner.logoUrl}
                alt={selectedPartner.name}
                className="h-full w-full object-contain p-1.5"
              />
            ) : (
              <span className="font-display text-xl font-extrabold" style={{ color: '#A68329' }}>
                {agency.monogram || 'IM'}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-editorial-serif text-3xl font-bold tracking-tight text-[#14171D]">
              {selectedPartner.name}
            </h1>
            <p className="mt-1 text-sm font-bold" style={{ color: '#A68329' }}>
              {[selectedPartner.city, selectedPartner.province].filter(Boolean).join(' · ')}
            </p>
            {selectedPartner.address && (
              <p className="mt-1 text-xs text-[#5F6570]">{selectedPartner.address}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold">
              {tel && (
                <a
                  href={`tel:${tel}`}
                  className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedPartner.phone}</span>
                </a>
              )}
              {selectedPartner.website && (
                <a
                  href={selectedPartner.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0073b7] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Web</span>
                </a>
              )}
              <span className="text-[#475569]">
                {partnerProps.length} inmueble(s) · {partnerAgents.length} agente(s)
              </span>
            </div>
          </div>
        </div>

        {/* Agents belonging to this agency */}
        {partnerAgents.length > 0 && (
          <div className="mt-8">
            <h2 className="font-editorial-serif text-xl font-bold text-[#14171D]">
              Agentes de {selectedPartner.name}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {partnerAgents.map((agent) => {
                const count = getPropertiesForAgent(publicProperties, agent.id).length;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => onSelectAgent(agent.id)}
                    className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white p-4 text-left transition-all hover:border-[#D4AD51] hover:shadow-sm"
                  >
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-[#F6F5F1] text-xs font-bold text-[#14171D]"
                      style={{ borderColor: agency.colors.accent }}
                    >
                      {agent.photoUrl ? (
                        <img src={agent.photoUrl} alt={agent.name} className="h-full w-full object-cover" />
                      ) : (
                        agent.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-[#14171D]">{agent.name}</p>
                      <p className="text-[11px] font-semibold text-[#A68329]">
                        {count} inmueble(s)
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Combined properties of this agency's agents */}
        <div className="mt-8">
          <h2 className="font-editorial-serif text-2xl font-bold text-[#14171D]">
            Inmuebles de {selectedPartner.name} ({partnerProps.length})
          </h2>
          {partnerProps.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-[#F6F5F1]/60 p-8 text-center">
              <p className="text-sm font-semibold text-[#5F6570]">
                Esta agencia todavía no tiene inmuebles publicados sumados entre sus agentes.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {partnerProps.map((prop) => (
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
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8" data-testid="microsite-agencies-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial-serif text-4xl font-bold tracking-tight text-[#14171D] sm:text-5xl">
            Agencias inmobiliarias
          </h1>
          <p className="mt-2 text-sm text-[#5F6570] sm:text-base">
            Busca una agencia por nombre, ciudad o provincia.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNavigateToAgents}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3.5 text-xs font-bold text-[#14171D] hover:bg-black/5"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ver agentes</span>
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

      {/* Filter bar matching reference screenshot */}
      <div className="mt-8 rounded-2xl border border-black/10 bg-[#F6F5F1] p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748b]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar agencia, ciudad o provincia..."
              aria-label="Buscar agencia, ciudad o provincia"
              className="h-11 w-full rounded-xl border border-black/10 bg-white pr-4 pl-10 text-sm text-[#14171D] outline-none focus:border-[#D4AD51]"
            />
          </div>
          <select
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            aria-label="Filtrar por provincia"
            className="h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-sm font-semibold text-[#14171D] outline-none focus:border-[#D4AD51]"
          >
            <option value="">Todas las provincias</option>
            {provinces.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-5 text-xs font-extrabold text-[#14171D]">
        {filteredPartners.length} agencia(s)
      </p>

      {filteredPartners.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#5F6570]">
            No se encontraron agencias con ese filtro.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredPartners.map((pa) => {
            const partnerAgents = getAgentsForPartnerAgency(allAgents, pa.id);
            const partnerPropsCount = getPropertiesForPartnerAgency(
              publicProperties,
              agency.agents || [],
              pa.id
            ).length;
            const tel = normalizeAgencyPhoneForTel(pa.phone);

            return (
              <article
                key={pa.id}
                data-testid={`partner-agency-card-${pa.id}`}
                onClick={() => setSelectedAgencyId(pa.id)}
                className="flex cursor-pointer flex-col rounded-2xl border border-black/10 bg-white p-5 transition-all hover:border-[#D4AD51] hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-white">
                    {pa.logoUrl ? (
                      <img src={pa.logoUrl} alt={pa.name} className="h-full w-full object-contain p-1" />
                    ) : (
                      <span className="font-display text-lg font-extrabold" style={{ color: '#A68329' }}>
                        {agency.monogram || 'IM'}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-editorial-serif text-lg font-bold leading-snug text-[#14171D]">
                      {pa.name}
                    </h2>
                    <p className="mt-0.5 text-xs font-bold" style={{ color: '#A68329' }}>
                      {[pa.city, pa.province].filter(Boolean).join(' · ')}
                    </p>
                    {pa.address && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-[#5F6570]">{pa.address}</p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold">
                      {tel && (
                        <a
                          href={`tel:${tel}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                        >
                          <Phone className="h-3 w-3" aria-hidden="true" />
                          <span>{pa.phone}</span>
                        </a>
                      )}
                      {pa.website && (
                        <a
                          href={pa.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[#0073b7] hover:underline"
                        >
                          <Globe className="h-3 w-3" aria-hidden="true" />
                          <span>Web</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/5 pt-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5F6570]">
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {partnerPropsCount} inmueble(s) · {partnerAgents.length} agente(s)
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedAgencyId(pa.id);
                    }}
                    className="rounded-lg border border-[#D4AD51]/60 bg-[#FAF7EE] px-2.5 py-1 text-[11px] font-extrabold text-[#6B5416] hover:bg-[#f4ecd5]"
                  >
                    Ver inmuebles
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
