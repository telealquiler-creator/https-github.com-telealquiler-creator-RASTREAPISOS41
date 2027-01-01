import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowRight,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { STORE_PRODUCTS, formatEur } from '../lib/store';
import { PageMotionWrapper } from './PageMotionWrapper';
import type { AppView } from '../types';
import {
  DEFAULT_TEAM_MEMBERS,
  deleteTeamMemberInFirestore,
  fetchTeamMembersFromFirestore,
  getActiveTeamMembers,
  getMemberInitials,
  loadTeamMembersLocal,
  mergeTeamMembersCatalog,
  sanitizePhotoUrl,
  saveTeamMembersLocal,
  slugifyTeamMemberId,
  upsertTeamMemberInFirestore,
  type TeamMemberRecord,
} from '../lib/teamMembers';

interface TeamViewProps {
  isAdmin: boolean;
  adminUid?: string;
  onNavigate: (view: AppView) => void;
}

const ACCENT_PRESETS = ['#06143d', '#2541ff', '#ff4d36', '#059669', '#0f2342', '#7c3aed'];

export function TeamView({ isAdmin, adminUid, onNavigate }: TeamViewProps) {
  const [allMembers, setAllMembers] = useState<TeamMemberRecord[]>(() =>
    loadTeamMembersLocal()
  );
  const [showAdminPanel, setShowAdminPanel] = useState(isAdmin);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newBio, setNewBio] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newAccent, setNewAccent] = useState('#2541ff');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchTeamMembersFromFirestore().then((remote) => {
      if (active && remote) {
        setAllMembers(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleMembers = getActiveTeamMembers(allMembers);
  const removedDefaults = allMembers.filter((m) => m.isDefault && !m.active);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 280;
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
        setNewPhotoUrl(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleAddMember = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedRole = newRole.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Indica el nombre del miembro del equipo.');
      return;
    }
    if (trimmedRole.length < 2) {
      setErrorMsg('Indica el cargo o función (por ejemplo, CEO, House Finder, Administración).');
      return;
    }
    setErrorMsg(null);
    setFeedback(null);

    const id = slugifyTeamMemberId(trimmedName);
    const nextOrder = allMembers.reduce((max, m) => Math.max(max, m.order), 0) + 1;
    const record: TeamMemberRecord = {
      id,
      name: trimmedName.slice(0, 100),
      role: trimmedRole.toUpperCase().slice(0, 80),
      bio: newBio.trim().slice(0, 300),
      photoUrl: sanitizePhotoUrl(newPhotoUrl),
      accentHex: newAccent,
      order: nextOrder,
      active: true,
      isDefault: DEFAULT_TEAM_MEMBERS.some((d) => d.id === id),
    };

    setBusyId(id);
    const nextList = mergeTeamMembersCatalog([
      ...allMembers.filter((m) => m.id !== id),
      record,
    ]);
    setAllMembers(nextList);
    saveTeamMembersLocal(nextList);

    let savedRemote = false;
    if (adminUid) {
      savedRemote = await upsertTeamMemberInFirestore(record, adminUid);
    }

    setBusyId(null);
    setNewName('');
    setNewRole('');
    setNewBio('');
    setNewPhotoUrl('');
    setFeedback(
      savedRemote
        ? `"${record.name}" añadido al equipo y guardado en la base de datos.`
        : `"${record.name}" añadido en este navegador.`
    );
  };

  const handleRemoveMember = async (member: TeamMemberRecord) => {
    setErrorMsg(null);
    setFeedback(null);
    setBusyId(member.id);

    const nextList = member.isDefault
      ? allMembers.map((m) => (m.id === member.id ? { ...m, active: false } : m))
      : allMembers.filter((m) => m.id !== member.id);
    setAllMembers(nextList);
    saveTeamMembersLocal(nextList);

    let synced = false;
    if (adminUid) {
      synced = await deleteTeamMemberInFirestore(member, adminUid);
    }

    setBusyId(null);
    setFeedback(
      synced
        ? `"${member.name}" eliminado del equipo.`
        : `"${member.name}" quitado en este navegador.`
    );
  };

  const handleRestoreDefaults = async () => {
    setErrorMsg(null);
    setFeedback(null);
    setBusyId('__restore__');

    const restored = allMembers.map((m) =>
      m.isDefault ? { ...m, active: true } : m
    );
    setAllMembers(restored);
    saveTeamMembersLocal(restored);

    if (adminUid) {
      await Promise.all(
        removedDefaults.map((item) =>
          upsertTeamMemberInFirestore({ ...item, active: true }, adminUid)
        )
      );
    }

    setBusyId(null);
    setFeedback('Se han restaurado los miembros iniciales del equipo.');
  };

  return (
    <PageMotionWrapper testId="team-view" className="bg-white text-[#06143d]">
      {/* Header band */}
      <section className="border-b border-[#e2e8f0] bg-[#f4f7fc] py-14 lg:py-20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-4 sm:px-6">
          <div>
            <p className="text-sm font-semibold text-[#ff4d36]">RastreaPisos</p>
            <h1 className="mt-2 text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[1.06] font-extrabold tracking-tight text-[#06143d]">
              Equipo España
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('tienda')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Ir a la Tienda</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('que-es')}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cbd5e1] bg-white px-5 text-sm font-bold text-[#06143d] transition-colors hover:border-[#06143d]"
            >
              <span>¿Qué es RastreaPisos?</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            {isAdmin && (
              <button
                type="button"
                data-testid="team-toggle-admin-btn"
                onClick={() => setShowAdminPanel((prev) => !prev)}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#ff4d36] bg-[#fff1ee] px-5 text-sm font-bold text-[#ff4d36] transition-colors hover:bg-[#ff4d36] hover:text-white"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{showAdminPanel ? 'Ocultar gestión admin' : 'Gestionar equipo'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Admin panel */}
      {isAdmin && showAdminPanel && (
        <section
          data-testid="team-admin-panel"
          className="border-b border-[#e2e8f0] bg-[#fff8f6] py-8"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#06143d]">
                  Administración del equipo
                </h2>
                <p className="text-xs text-[#4f6278]">
                  Añade nuevos miembros o quita cualquiera de los perfiles actuales (incluidos los 4 iniciales).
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
              onSubmit={(e) => void handleAddMember(e)}
              className="mt-5 grid gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-3">
                <label htmlFor="team-name" className="block text-xs font-bold text-[#334155]">
                  Nombre completo *
                </label>
                <input
                  id="team-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej: Laura Gómez"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="team-role" className="block text-xs font-bold text-[#334155]">
                  Cargo *
                </label>
                <input
                  id="team-role"
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Ej: HOUSE FINDER"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="team-bio" className="block text-xs font-bold text-[#334155]">
                  Breve descripción
                </label>
                <input
                  id="team-bio"
                  type="text"
                  value={newBio}
                  onChange={(e) => setNewBio(e.target.value)}
                  placeholder="Especialidad o zona"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-bold text-[#334155]">
                  Foto (URL o archivo)
                </label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-10 min-w-0 flex-1 rounded-lg border border-[#cbd5e1] px-2.5 text-xs text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                  />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-[#334155] hover:border-[#06143d]">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  disabled={busyId !== null}
                  data-testid="team-add-btn"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-bold text-white transition-colors hover:bg-[#e13c26] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Añadir</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-12">
                <span className="text-[11px] font-semibold text-[#64748b]">
                  Color de avatar (si no subes foto):
                </span>
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Elegir color ${hex}`}
                    onClick={() => setNewAccent(hex)}
                    className={`h-5 w-5 rounded-full border-2 transition-transform ${
                      newAccent === hex ? 'scale-110 border-[#06143d]' : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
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

      {/* Team grid */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
            Juntos alcanzamos nuestros objetivos.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4f6278]">
            Gracias a nuestros clientes, el equipo que forma parte de RastreaPisos mejora
            constantemente nuestros servicios en evolución continua.
          </p>
        </div>

        <h3 className="mt-14 text-center text-2xl font-extrabold tracking-tight text-[#06143d]">
          Conoce a nuestro Equipo España
        </h3>

        {visibleMembers.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-10 text-center">
            <p className="text-sm font-semibold text-[#4f6278]">
              No hay miembros visibles en este momento.
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleRestoreDefaults()}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#06143d] px-4 text-xs font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Restaurar los 4 iniciales</span>
              </button>
            )}
          </div>
        ) : (
          <div
            data-testid="team-grid"
            className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {visibleMembers.map((member) => (
              <article
                key={member.id}
                data-testid={`team-card-${member.id}`}
                className="relative flex flex-col items-center rounded-2xl border border-[#e2e8f0] bg-white p-7 text-center transition-colors hover:border-[#06143d]"
              >
                {isAdmin && (
                  <button
                    type="button"
                    disabled={busyId === member.id}
                    data-testid={`remove-team-${member.id}`}
                    aria-label={`Quitar a ${member.name}`}
                    onClick={() => void handleRemoveMember(member)}
                    className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#fecaca] bg-[#fef2f2] text-[#dc2626] opacity-90 transition-colors hover:bg-[#dc2626] hover:text-white disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    referrerPolicy="no-referrer"
                    className="h-28 w-28 rounded-full border-2 border-[#e2e8f0] object-cover"
                  />
                ) : (
                  <div
                    className="flex h-28 w-28 items-center justify-center rounded-full text-2xl font-extrabold text-white"
                    style={{ backgroundColor: member.accentHex || '#06143d' }}
                  >
                    {getMemberInitials(member.name)}
                  </div>
                )}

                <p className="mt-5 text-xs font-bold tracking-[0.12em] text-[#2541ff] uppercase">
                  {member.role}
                </p>
                <h4 className="mt-1.5 text-xl font-extrabold text-[#06143d]">
                  {member.name}
                </h4>
                {member.bio && (
                  <p className="mt-2 text-sm leading-relaxed text-[#4f6278]">
                    {member.bio}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Real Store Tariffs CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#06143d] p-7 text-white sm:flex-row sm:items-center lg:p-9">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#ff7a66] uppercase">
              Tarifas reales · Pago único sin suscripciones
            </p>
            <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">
              Nuestro equipo rastrea particulares por ti
            </h3>
            <p className="mt-1.5 text-sm text-[#cbd5e1] tabular-nums">
              1 anuncio: {formatEur(STORE_PRODUCTS.single_listing.price)} · Pases acceso total: {formatEur(STORE_PRODUCTS.access_1d.price)} (1 d) a {formatEur(STORE_PRODUCTS.access_60d.price)} (60 d) · Gestión de visitas desde {formatEur(STORE_PRODUCTS.visit_per_appointment.price)}/cita.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tienda')}
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#ff4d36] px-5 text-sm font-bold text-white transition-colors hover:bg-[#e13c26]"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>Ver tarifas en la Tienda</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </PageMotionWrapper>
  );
}
