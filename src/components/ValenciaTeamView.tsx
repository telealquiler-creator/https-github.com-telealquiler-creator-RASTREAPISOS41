import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Quote,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { StoreTariffsBand } from './StoreTariffsBand';
import { PageMotionWrapper } from './PageMotionWrapper';
import type { AppView } from '../types';
import valenciaTeamHeroImg from '../assets/images/rastreapisos_valencia_team_hero_1798742162290.jpg';
import avatarResearcher from '../assets/images/team_role_researcher_1798742161843.jpg';
import avatarAdvisor from '../assets/images/team_role_advisor_1798742163141.jpg';
import avatarNegotiator from '../assets/images/team_role_negotiator_1798742163252.jpg';
import avatarCoordinator from '../assets/images/team_role_coordinator_1798742164173.jpg';
import avatarScout from '../assets/images/team_role_scout_1798742184561.jpg';
import avatarVerifier from '../assets/images/team_role_verifier_1798742184243.jpg';
import avatarCloser from '../assets/images/team_role_closer_1798742185152.jpg';
import avatarConcierge from '../assets/images/team_role_concierge_1798742185541.jpg';
import {
  DEFAULT_VALENCIA_TEAM_ROLES,
  VALENCIA_AVATAR_KEYS,
  VALENCIA_AVATAR_LABELS,
  deleteValenciaRoleInFirestore,
  fetchValenciaTeamFromFirestore,
  getActiveValenciaRoles,
  loadValenciaTeamLocal,
  mergeValenciaTeamCatalog,
  sanitizeRolePhotoUrl,
  saveValenciaTeamLocal,
  slugifyValenciaRoleId,
  upsertValenciaRoleInFirestore,
  type ValenciaRoleAvatarKey,
  type ValenciaTeamRoleRecord,
} from '../lib/valenciaTeam';

const AVATAR_ASSET_MAP: Record<ValenciaRoleAvatarKey, string> = {
  researcher: avatarResearcher,
  advisor: avatarAdvisor,
  negotiator: avatarNegotiator,
  coordinator: avatarCoordinator,
  scout: avatarScout,
  verifier: avatarVerifier,
  closer: avatarCloser,
  concierge: avatarConcierge,
};

const VALENCIA_QUOTES = [
  {
    quote:
      'Dormí en mi coche toda la noche, pero Toni me ayudó a encontrar piso. Aconsejo a todos que cojan el servicio MEDIO para encontrar piso en Valencia.',
    author: 'Hangin Bengasi',
    role: 'Inquilino desesperado · Valencia',
  },
  {
    quote:
      'Llevábamos semanas llamando a anuncios ya alquilados en Benimaclet. El equipo de Valencia filtró los particulares reales y cerramos visita en 24 horas.',
    author: 'Carlos y Lucía M.',
    role: 'Pareja en alquiler · Valencia',
  },
  {
    quote:
      'Como propietaria particular no quería tratar con intermediarios pesados. Desde Gran Vía me ayudaron a encontrar inquilinos con toda la documentación en orden.',
    author: 'Amparo V.',
    role: 'Propietaria particular · Eixample',
  },
] as const;

interface ValenciaTeamViewProps {
  isAdmin: boolean;
  adminUid?: string;
  onNavigate: (view: AppView) => void;
}

export function ValenciaTeamView({
  isAdmin,
  adminUid,
  onNavigate,
}: ValenciaTeamViewProps) {
  const [allRoles, setAllRoles] = useState<ValenciaTeamRoleRecord[]>(() =>
    loadValenciaTeamLocal()
  );
  const [showAdminPanel, setShowAdminPanel] = useState(isAdmin);
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('');
  const [newAvatarKey, setNewAvatarKey] = useState<ValenciaRoleAvatarKey>('researcher');
  const [newCustomPhotoUrl, setNewCustomPhotoUrl] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    let active = true;
    void fetchValenciaTeamFromFirestore().then((remote) => {
      if (active && remote) {
        setAllRoles(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleRoles = getActiveValenciaRoles(allRoles);
  const removedDefaults = allRoles.filter((r) => r.isDefault && !r.active);
  const currentQuote = VALENCIA_QUOTES[quoteIdx % VALENCIA_QUOTES.length];

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 320;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
        const sw = size / scale;
        const sh = size / scale;
        const sx = (img.naturalWidth - sw) / 2;
        const sy = (img.naturalHeight - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
        setNewCustomPhotoUrl(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleAddRole = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = newRoleTitle.trim();
    if (trimmedTitle.length < 2) {
      setErrorMsg('Indica el nombre del puesto (por ejemplo, Verificador de pisos).');
      return;
    }
    setErrorMsg(null);
    setFeedback(null);

    const id = slugifyValenciaRoleId(trimmedTitle);
    const nextOrder = allRoles.reduce((max, r) => Math.max(max, r.order), 0) + 1;
    const record: ValenciaTeamRoleRecord = {
      id,
      roleTitle: trimmedTitle.slice(0, 80),
      memberName: (newMemberName.trim() || 'Equipo Internacional').slice(0, 100),
      specialty: newSpecialty.trim().slice(0, 180),
      avatarKey: newAvatarKey,
      customPhotoUrl: sanitizeRolePhotoUrl(newCustomPhotoUrl),
      order: nextOrder,
      active: true,
      isDefault: DEFAULT_VALENCIA_TEAM_ROLES.some((d) => d.id === id),
    };

    setBusyId(id);
    const nextList = mergeValenciaTeamCatalog([
      ...allRoles.filter((r) => r.id !== id),
      record,
    ]);
    setAllRoles(nextList);
    saveValenciaTeamLocal(nextList);

    let savedRemote = false;
    if (adminUid) {
      savedRemote = await upsertValenciaRoleInFirestore(record, adminUid);
    }

    setBusyId(null);
    setNewRoleTitle('');
    setNewMemberName('');
    setNewSpecialty('');
    setNewCustomPhotoUrl('');
    setFeedback(
      savedRemote
        ? `"${record.roleTitle}" añadido al equipo de Valencia y guardado en la base de datos.`
        : `"${record.roleTitle}" añadido en este navegador.`
    );
  };

  const handleRemoveRole = async (role: ValenciaTeamRoleRecord) => {
    setErrorMsg(null);
    setFeedback(null);
    setBusyId(role.id);

    const nextList = role.isDefault
      ? allRoles.map((r) => (r.id === role.id ? { ...r, active: false } : r))
      : allRoles.filter((r) => r.id !== role.id);
    setAllRoles(nextList);
    saveValenciaTeamLocal(nextList);

    let synced = false;
    if (adminUid) {
      synced = await deleteValenciaRoleInFirestore(role, adminUid);
    }

    setBusyId(null);
    setFeedback(
      synced
        ? `"${role.roleTitle}" eliminado del equipo de Valencia.`
        : `"${role.roleTitle}" quitado en este navegador.`
    );
  };

  const handleRestoreDefaults = async () => {
    setErrorMsg(null);
    setFeedback(null);
    setBusyId('__restore__');

    const restored = allRoles.map((r) => (r.isDefault ? { ...r, active: true } : r));
    setAllRoles(restored);
    saveValenciaTeamLocal(restored);

    if (adminUid) {
      await Promise.all(
        removedDefaults.map((item) =>
          upsertValenciaRoleInFirestore({ ...item, active: true }, adminUid)
        )
      );
    }

    setBusyId(null);
    setFeedback('Se han restaurado los 8 puestos iniciales de Valencia.');
  };

  return (
    <PageMotionWrapper testId="valencia-team-view" className="bg-white text-[#06143d]">
      {/* Hero section */}
      <section className="border-b border-[#e2e8f0] bg-gradient-to-b from-white via-white to-[#f3f6fd] py-14 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-[#ff4d36]">Equipo Internacional</p>
            <h1 className="mt-2 text-[clamp(2.3rem,4.4vw,3.75rem)] leading-[1.06] font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
              Juntos alcanzamos nuestros objetivos.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4f6278]">
              Gracias a nuestros clientes, el equipo internacional que forma parte de RastreaPisos
              mejora constantemente nuestros servicios estando en constante evolución y crecimiento.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('tienda')}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span>Ver tarifas en la Tienda</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('equipo')}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-5 text-sm font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
              >
                <span>Ver Equipo España</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              {isAdmin && (
                <button
                  type="button"
                  data-testid="valencia-team-toggle-admin-btn"
                  onClick={() => setShowAdminPanel((prev) => !prev)}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#ff4d36] bg-[#fff1ee] px-5 text-sm font-bold text-[#ff4d36] transition-colors hover:bg-[#ff4d36] hover:text-white"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{showAdminPanel ? 'Ocultar gestión admin' : 'Gestionar puestos'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <img
              src={valenciaTeamHeroImg}
              alt="Equipo Internacional de profesionales House Finder"
              className="mx-auto w-full max-w-lg rounded-2xl object-contain"
            />
          </div>
        </div>
      </section>

      {/* Admin panel for adding/removing role avatar illustrations */}
      {isAdmin && showAdminPanel && (
        <section
          data-testid="valencia-team-admin-panel"
          className="border-b border-[#e2e8f0] bg-[#fff8f6] py-8"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#06143d]">
                  Gestión de puestos e ilustraciones (Equipo Internacional)
                </h2>
                <p className="text-xs text-[#4f6278]">
                  Añade nuevos puestos eligiendo una de las ilustraciones de rol o subiendo una imagen propia. También puedes quitar cualquiera de las tarjetas actuales.
                </p>
              </div>
              {removedDefaults.length > 0 && (
                <button
                  type="button"
                  disabled={busyId === '__restore__'}
                  onClick={() => void handleRestoreDefaults()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3.5 text-xs font-bold text-[#06143d] hover:border-[#06143d] disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restaurar iniciales ({removedDefaults.length})</span>
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => void handleAddRole(e)}
              className="mt-5 grid gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-3">
                <label
                  htmlFor="valencia-role-title"
                  className="block text-xs font-bold text-[#334155]"
                >
                  Puesto o rol *
                </label>
                <input
                  id="valencia-role-title"
                  type="text"
                  value={newRoleTitle}
                  onChange={(e) => setNewRoleTitle(e.target.value)}
                  placeholder="Ej: House Finder Centro"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="valencia-role-member"
                  className="block text-xs font-bold text-[#334155]"
                >
                  Nombre (opcional)
                </label>
                <input
                  id="valencia-role-member"
                  type="text"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Ej: Equipo Internacional"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="valencia-role-specialty"
                  className="block text-xs font-bold text-[#334155]"
                >
                  Especialidad o zona
                </label>
                <input
                  id="valencia-role-specialty"
                  type="text"
                  value={newSpecialty}
                  onChange={(e) => setNewSpecialty(e.target.value)}
                  placeholder="Ej: Ruzafa, Eixample y Ciutat Vella"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-bold text-[#334155]">
                  Subir imagen propia
                </label>
                <label className="mt-1 flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-3 text-xs font-bold text-[#334155] hover:border-[#06143d]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="truncate">
                    {newCustomPhotoUrl ? 'Imagen lista' : 'Elegir archivo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  disabled={busyId !== null}
                  data-testid="valencia-role-add-btn"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-bold text-white transition-colors hover:bg-[#e13c26] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Añadir puesto</span>
                </button>
              </div>

              {/* Preset role illustration picker */}
              <div className="sm:col-span-2 lg:col-span-12">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#334155]">
                    Elige una ilustración de puesto (si no subes archivo):
                  </span>
                  {newCustomPhotoUrl && (
                    <button
                      type="button"
                      onClick={() => setNewCustomPhotoUrl('')}
                      className="text-xs font-semibold text-[#dc2626] hover:underline"
                    >
                      Quitar imagen subida
                    </button>
                  )}
                </div>
                <div className="mt-2.5 grid grid-cols-4 gap-2.5 sm:grid-cols-8">
                  {VALENCIA_AVATAR_KEYS.map((key) => {
                    const selected = !newCustomPhotoUrl && newAvatarKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-label={`Elegir ilustración ${VALENCIA_AVATAR_LABELS[key]}`}
                        onClick={() => {
                          setNewCustomPhotoUrl('');
                          setNewAvatarKey(key);
                        }}
                        className={`overflow-hidden rounded-xl border-2 bg-[#f3f5fc] p-1 transition-all ${
                          selected
                            ? 'border-[#ff4d36] ring-2 ring-[#ff4d36]/25'
                            : 'border-transparent hover:border-[#2541ff]'
                        }`}
                      >
                        <img
                          src={AVATAR_ASSET_MAP[key]}
                          alt={VALENCIA_AVATAR_LABELS[key]}
                          className="aspect-square w-full rounded-lg object-cover"
                        />
                        <span className="mt-1 block truncate text-[10px] font-bold text-[#334155]">
                          {VALENCIA_AVATAR_LABELS[key].split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>

            {errorMsg && (
              <p role="alert" className="mt-3 text-xs font-semibold text-[#dc2626]">
                {errorMsg}
              </p>
            )}
            {feedback && (
              <p className="mt-3 text-xs font-semibold text-[#0b7a4b]">{feedback}</p>
            )}
          </div>
        </section>
      )}

      {/* Primary illustrated role grid */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-22">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-[clamp(2rem,3.6vw,3rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
            Conoce a nuestro <span className="text-[#ff4d36]">Equipo Internacional.</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4f6278]">
            Profesionales del House Finder enfocados en encontrar viviendas para las personas que
            lo necesitan, siempre atentos a cada detalle.
          </p>
        </div>

        {visibleRoles.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-10 text-center">
            <p className="text-sm font-semibold text-[#4f6278]">
              No hay puestos visibles en este momento.
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleRestoreDefaults()}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#06143d] px-4 text-xs font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Restaurar los 8 puestos iniciales</span>
              </button>
            )}
          </div>
        ) : (
          <div
            data-testid="valencia-team-grid"
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {visibleRoles.map((role) => {
              const imgSrc = role.customPhotoUrl || AVATAR_ASSET_MAP[role.avatarKey];
              return (
                <article
                  key={role.id}
                  data-testid={`valencia-role-card-${role.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e6ebf5] bg-[#f3f5fc] transition-colors hover:border-[#2541ff]"
                >
                  {isAdmin && (
                    <button
                      type="button"
                      disabled={busyId === role.id}
                      data-testid={`remove-valencia-role-${role.id}`}
                      aria-label={`Quitar puesto ${role.roleTitle}`}
                      onClick={() => void handleRemoveRole(role)}
                      className="absolute top-3 right-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#fecaca] bg-white/95 text-[#dc2626] transition-colors hover:bg-[#dc2626] hover:text-white disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <div className="aspect-square w-full overflow-hidden bg-[#f3f5fc]">
                    <img
                      src={imgSrc}
                      alt={`${role.roleTitle} — ${role.memberName || 'Valencia'}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col bg-white p-4 text-center">
                    <h3 className="text-sm font-extrabold text-[#06143d]">{role.roleTitle}</h3>
                    {role.memberName && (
                      <p className="mt-0.5 text-xs font-semibold text-[#2541ff]">
                        {role.memberName}
                      </p>
                    )}
                    {role.specialty && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4f6278]">
                        {role.specialty}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Vibrant cobalt showcase band inspired by the second screenshot */}
      {visibleRoles.length > 0 && (
        <section className="bg-[#334ae0] py-16 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Cada especialidad cubriendo cada búsqueda de principio a fin
              </h2>
              <p className="mt-2 text-sm text-[#dbe3ff]">
                Desde el rastreo temprano hasta la coordinación de visitas y la atención al cliente.
              </p>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-4">
              {visibleRoles.slice(0, 8).map((role) => {
                const imgSrc = role.customPhotoUrl || AVATAR_ASSET_MAP[role.avatarKey];
                return (
                  <div key={`cobalt-${role.id}`} className="flex flex-col items-center text-center">
                    <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-white/25 bg-[#f3f5fc] shadow-lg sm:h-32 sm:w-32">
                      <img
                        src={imgSrc}
                        alt={role.roleTitle}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-3 text-sm font-bold text-white">{role.roleTitle}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Testimonial carousel */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-22">
        <div className="relative flex flex-col items-center text-center">
          <Quote className="h-12 w-12 text-[#06143d]/85" aria-hidden="true" />
          <div className="mt-6 flex w-full items-center justify-between gap-4">
            <button
              type="button"
              aria-label="Testimonio anterior"
              onClick={() =>
                setQuoteIdx((prev) => (prev - 1 + VALENCIA_QUOTES.length) % VALENCIA_QUOTES.length)
              }
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e2e8f0] text-[#ff4d36] transition-colors hover:border-[#ff4d36] hover:bg-[#fff1ee]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <blockquote className="max-w-2xl text-base leading-relaxed text-[#4f6278] sm:text-lg">
              {currentQuote.quote}
            </blockquote>
            <button
              type="button"
              aria-label="Siguiente testimonio"
              onClick={() => setQuoteIdx((prev) => (prev + 1) % VALENCIA_QUOTES.length)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e2e8f0] text-[#2541ff] transition-colors hover:border-[#2541ff] hover:bg-[#eef2ff]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-6 text-lg font-extrabold text-[#06143d]">{currentQuote.author}</p>
          <p className="text-xs font-medium text-[#64748b]">{currentQuote.role}</p>

          <div className="mt-5 flex items-center gap-2">
            {VALENCIA_QUOTES.map((q, i) => (
              <button
                key={q.author}
                type="button"
                aria-label={`Ver testimonio de ${q.author}`}
                onClick={() => setQuoteIdx(i)}
                className={`h-2 rounded-full transition-all ${
                  i === quoteIdx ? 'w-6 bg-[#ff4d36]' : 'w-2 bg-[#cbd5e1] hover:bg-[#94a3b8]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Real Store Tariffs */}
      <StoreTariffsBand
        onNavigate={onNavigate}
        compact
        title="Tarifas reales para buscar piso en España y a nivel internacional"
        subtitle="Contrata un desbloqueo individual, un pase de acceso total o deja que nuestro equipo gestione tus visitas con propietarios particulares."
      />
    </PageMotionWrapper>
  );
}
