import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowRight,
  ExternalLink,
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
  DEFAULT_COLLABORATORS,
  deleteCollaboratorInFirestore,
  fetchCollaboratorsFromFirestore,
  getActiveCollaborators,
  loadCollaboratorsLocal,
  mergeCollaboratorsCatalog,
  sanitizeLogoUrl,
  sanitizeWebsiteUrl,
  saveCollaboratorsLocal,
  slugifyCollaboratorId,
  upsertCollaboratorInFirestore,
  type CollaboratorRecord,
} from '../lib/collaborators';

interface CollaboratorsViewProps {
  isAdmin: boolean;
  adminUid?: string;
  onNavigate: (view: AppView) => void;
}

const ACCENT_PRESETS = ['#06143d', '#ff4d36', '#2541ff', '#059669', '#b91c1c', '#ca8a04', '#0284c7'];

function CollaboratorLogoCard({
  item,
}: {
  item: CollaboratorRecord;
}) {
  if (item.logoUrl) {
    return (
      <img
        src={item.logoUrl}
        alt={`Logo de ${item.name}`}
        referrerPolicy="no-referrer"
        className="max-h-14 max-w-full object-contain"
      />
    );
  }

  // Distinct crisp typographic brand marks matching the user's screenshot when no custom image is uploaded
  const id = item.id;
  if (id === 'altages') {
    return (
      <span className="font-display text-xl font-black tracking-wide text-[#0f172a]">
        <span className="text-[#b91c1c]">ALTA</span>GES
      </span>
    );
  }
  if (id === 'garantify') {
    return (
      <span className="font-display text-xl font-black tracking-wider text-[#1f2937]">
        GARANT<span className="text-[#eab308]">IFY</span>
      </span>
    );
  }
  if (id === 'apivirtual') {
    return (
      <span className="font-display text-xl font-extrabold tracking-tight text-[#0284c7]">
        apivirtual<span className="text-sm font-bold text-[#0369a1]">.com</span>
      </span>
    );
  }
  if (id === 'alerter') {
    return (
      <span className="font-display text-xl font-black italic tracking-wide text-[#4f46e5]">
        ALERTER
      </span>
    );
  }
  if (id === 'hipoo') {
    return (
      <span className="font-display text-2xl font-black tracking-tight text-[#0f2342]">
        Hipoo
      </span>
    );
  }
  if (id === 'home-box') {
    return (
      <span className="inline-flex flex-col items-center border-2 border-[#e11d48] px-3 py-1 text-xs leading-tight font-black tracking-widest text-[#0f172a]">
        <span>HOME</span>
        <span>BOX</span>
      </span>
    );
  }
  if (id === 'registradores-de-espana') {
    return (
      <span className="text-center leading-tight">
        <span className="block font-display text-lg font-extrabold text-[#334155]">
          Registradores
        </span>
        <span className="block text-[10px] font-bold tracking-[0.18em] text-[#991b1b] uppercase">
          DE ESPAÑA
        </span>
      </span>
    );
  }
  if (id === 'mudanzas24') {
    return (
      <span className="font-display text-lg font-extrabold tracking-tight text-[#065f46]">
        Mudanzas<span className="text-[#10b981]">24</span>
      </span>
    );
  }
  if (id === 'inventario-del-inmueble') {
    return (
      <span className="text-center font-display text-sm leading-tight font-black text-[#1f2937]">
        Inventario del
        <span className="block text-base font-extrabold text-[#06143d]">Inmueble</span>
      </span>
    );
  }
  if (id === 'habitissimo') {
    return (
      <span className="font-display text-xl font-extrabold tracking-tight text-[#334155]">
        habitissim<span className="text-[#dc2626]">o</span>
      </span>
    );
  }

  return (
    <span
      className="text-center font-display text-lg font-extrabold tracking-tight"
      style={{ color: item.accentHex || '#06143d' }}
    >
      {item.name}
    </span>
  );
}

export function CollaboratorsView({
  isAdmin,
  adminUid,
  onNavigate,
}: CollaboratorsViewProps) {
  const [allCollaborators, setAllCollaborators] = useState<CollaboratorRecord[]>(() =>
    loadCollaboratorsLocal()
  );
  const [showAdminPanel, setShowAdminPanel] = useState(isAdmin);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newWebsite, setNewWebsite] = useState('');
  const [newLogoUrl, setNewLogoUrl] = useState('');
  const [newAccent, setNewAccent] = useState('#2541ff');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchCollaboratorsFromFirestore().then((remote) => {
      if (active && remote) {
        setAllCollaborators(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleCollaborators = getActiveCollaborators(allCollaborators);
  const removedDefaults = allCollaborators.filter((c) => c.isDefault && !c.active);

  const handleLogoFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 280;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setNewLogoUrl(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleAddCollaborator = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (trimmed.length < 2) {
      setErrorMsg('Escribe el nombre del colaborador (mínimo 2 caracteres).');
      return;
    }
    setErrorMsg(null);
    setFeedback(null);

    const id = slugifyCollaboratorId(trimmed);
    const nextOrder =
      allCollaborators.reduce((max, c) => Math.max(max, c.order), 0) + 1;
    const record: CollaboratorRecord = {
      id,
      name: trimmed.slice(0, 80),
      category: newCategory.trim().slice(0, 80) || 'Colaborador',
      websiteUrl: sanitizeWebsiteUrl(newWebsite),
      logoUrl: sanitizeLogoUrl(newLogoUrl),
      accentHex: newAccent,
      order: nextOrder,
      active: true,
      isDefault: DEFAULT_COLLABORATORS.some((d) => d.id === id),
    };

    setBusyId(id);
    const nextList = mergeCollaboratorsCatalog([
      ...allCollaborators.filter((c) => c.id !== id),
      record,
    ]);
    setAllCollaborators(nextList);
    saveCollaboratorsLocal(nextList);

    let savedRemote = false;
    if (adminUid) {
      savedRemote = await upsertCollaboratorInFirestore(record, adminUid);
    }

    setBusyId(null);
    setNewName('');
    setNewCategory('');
    setNewWebsite('');
    setNewLogoUrl('');
    setFeedback(
      savedRemote
        ? `Colaborador "${record.name}" añadido y guardado en la base de datos.`
        : `Colaborador "${record.name}" añadido en este navegador.`
    );
  };

  const handleRemoveCollaborator = async (item: CollaboratorRecord) => {
    setErrorMsg(null);
    setFeedback(null);
    setBusyId(item.id);

    const nextList = item.isDefault
      ? allCollaborators.map((c) => (c.id === item.id ? { ...c, active: false } : c))
      : allCollaborators.filter((c) => c.id !== item.id);
    setAllCollaborators(nextList);
    saveCollaboratorsLocal(nextList);

    let synced = false;
    if (adminUid) {
      synced = await deleteCollaboratorInFirestore(item, adminUid);
    }

    setBusyId(null);
    setFeedback(
      synced
        ? `"${item.name}" eliminado de Colaboradores.`
        : `"${item.name}" quitado en este navegador.`
    );
  };

  const handleRestoreDefaults = async () => {
    setErrorMsg(null);
    setFeedback(null);
    setBusyId('__restore__');

    const restored = allCollaborators.map((c) =>
      c.isDefault ? { ...c, active: true } : c
    );
    setAllCollaborators(restored);
    saveCollaboratorsLocal(restored);

    if (adminUid) {
      await Promise.all(
        removedDefaults.map((item) =>
          upsertCollaboratorInFirestore({ ...item, active: true }, adminUid)
        )
      );
    }

    setBusyId(null);
    setFeedback('Se han restaurado los colaboradores iniciales.');
  };

  return (
    <PageMotionWrapper testId="collaborators-view" className="bg-white text-[#06143d]">
      {/* Hero */}
      <section className="border-b border-[#e2e8f0] bg-[#f8fafc]">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 lg:pt-16 lg:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-[#ff4d36]">Colaboradores</p>
              <h1 className="mt-3 text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[1.06] font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
                Colaboradores.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4f6278] sm:text-lg">
                Cuando dos empresas conectan ocurren cosas muy útiles para quien busca
                vivienda: mejor información, más seguridad y servicios integrados en el
                mercado español.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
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
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#06143d] px-5 text-sm font-bold text-white transition-colors hover:bg-[#102566]"
                >
                  <span>¿Qué es RastreaPisos?</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    data-testid="collaborators-toggle-admin-btn"
                    onClick={() => setShowAdminPanel((prev) => !prev)}
                    className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#ff4d36] bg-[#fff1ee] px-5 text-sm font-bold text-[#ff4d36] transition-colors hover:bg-[#ff4d36] hover:text-white"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{showAdminPanel ? 'Ocultar gestión admin' : 'Gestionar colaboradores'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl bg-white p-3">
                <img
                  src="/src/assets/images/rastreapisos_collaborators_hero_1798742008599.jpg"
                  alt="Empresas colaboradoras de RastreaPisos trabajando juntas"
                  referrerPolicy="no-referrer"
                  className="h-auto w-full rounded-xl object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admin management panel */}
      {isAdmin && showAdminPanel && (
        <section
          data-testid="collaborators-admin-panel"
          className="border-b border-[#e2e8f0] bg-[#fff8f6] py-8"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#06143d]">
                  Administración de colaboradores
                </h2>
                <p className="text-xs text-[#4f6278]">
                  Añade nuevos colaboradores o quita cualquiera de los existentes (incluidos los 10 iniciales).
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
              onSubmit={(e) => void handleAddCollaborator(e)}
              className="mt-5 grid gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-3">
                <label className="block text-xs font-bold text-[#334155]" htmlFor="colab-name">
                  Nombre de la empresa *
                </label>
                <input
                  id="colab-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej: Seguros Hogar Plus"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-bold text-[#334155]" htmlFor="colab-category">
                  Sector
                </label>
                <input
                  id="colab-category"
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Ej: Seguros"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="block text-xs font-bold text-[#334155]" htmlFor="colab-web">
                  Web (opcional)
                </label>
                <input
                  id="colab-web"
                  type="text"
                  value={newWebsite}
                  onChange={(e) => setNewWebsite(e.target.value)}
                  placeholder="https://empresa.es"
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-bold text-[#334155]">
                  Logo (URL o archivo)
                </label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newLogoUrl}
                    onChange={(e) => setNewLogoUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-10 min-w-0 flex-1 rounded-lg border border-[#cbd5e1] px-2.5 text-xs text-[#06143d] focus:border-[#2541ff] focus:outline-none"
                  />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-[#334155] hover:border-[#06143d]">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  disabled={busyId !== null}
                  data-testid="collaborators-add-btn"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-bold text-white transition-colors hover:bg-[#e13c26] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Añadir</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-12">
                <span className="text-[11px] font-semibold text-[#64748b]">
                  Color del texto (si no subes logo):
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

      {/* Collaborators grid */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(1.9rem,3.3vw,2.75rem)] leading-tight font-extrabold tracking-tight text-[#06143d] [text-wrap:balance]">
            Conoce a nuestros colaboradores
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4f6278]">
            Empresas y plataformas que confían en RastreaPisos y complementan cada paso
            de tu operación inmobiliaria.
          </p>
        </div>

        {visibleCollaborators.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-10 text-center">
            <p className="text-sm font-semibold text-[#4f6278]">
              No hay colaboradores visibles en este momento.
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleRestoreDefaults()}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#06143d] px-4 text-xs font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Restaurar los 10 iniciales</span>
              </button>
            )}
          </div>
        ) : (
          <div
            data-testid="collaborators-grid"
            className="mt-12 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
          >
            {visibleCollaborators.map((item) => {
              const cardContent = (
                <>
                  <div className="flex h-20 w-full items-center justify-center px-3">
                    <CollaboratorLogoCard item={item} />
                  </div>
                  <p className="mt-2 text-center text-xs text-[#64748b]">
                    {item.category || 'Colaborador'}
                  </p>
                </>
              );

              return (
                <article
                  key={item.id}
                  data-testid={`collaborator-card-${item.id}`}
                  className="group relative flex flex-col items-center justify-between rounded-2xl border border-[#e2e8f0] bg-white px-4 py-6 transition-colors hover:border-[#06143d]"
                >
                  {isAdmin && (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      data-testid={`remove-collaborator-${item.id}`}
                      aria-label={`Quitar ${item.name}`}
                      onClick={() => void handleRemoveCollaborator(item)}
                      className="absolute top-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#fecaca] bg-[#fef2f2] text-[#dc2626] opacity-90 transition-colors hover:bg-[#dc2626] hover:text-white disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  {item.websiteUrl ? (
                    <a
                      href={item.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full flex-col items-center"
                    >
                      {cardContent}
                      <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#2541ff] hover:underline">
                        Visitar web
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </a>
                  ) : (
                    <div className="flex w-full flex-col items-center">
                      {cardContent}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Real Store Tariffs CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#06143d] p-7 text-white sm:flex-row sm:items-center lg:p-9">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#ff7a66] uppercase">
              Tarifas reales de la Tienda · IVA incluido
            </p>
            <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">
              Todos los servicios de búsqueda y solvencia en un solo sitio
            </h3>
            <p className="mt-1.5 text-sm text-[#cbd5e1] tabular-nums">
              Contacto individual {formatEur(STORE_PRODUCTS.single_listing.price)} · Pases de 1 a 60 días ({formatEur(STORE_PRODUCTS.access_1d.price)}–{formatEur(STORE_PRODUCTS.access_60d.price)}) · Certificado Solvente {formatEur(STORE_PRODUCTS.certificado_solvente.price)} · Pre-estudio aseguradora {formatEur(STORE_PRODUCTS.preestudio_aseguradora.price)}.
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
