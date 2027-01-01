import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  Camera,
  ChevronRight,
  Download,
  FileText,
  Globe,
  Heart,
  KeyRound,
  Lock,
  Mail,
  MessageSquare,
  PlayCircle,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import type { AppView } from '../types';
import {
  type NameVisibilityMode,
  type PreferredChatChannel,
  type ProfileExtraPreferences,
  type ProfileTabId,
  type RealEstateProfileRole,
  clearProfileExtras,
  createDefaultProfileExtras,
  joinFullName,
  loadProfileExtras,
  saveProfileExtras,
} from '../lib/profilePreferences';
import { SectionHelpButton } from './SectionHelpButton';

export interface ProfilePrivacyCounts {
  chats?: number;
  favorites?: number;
  savedFilters?: number;
  activeAlerts?: number;
  visits?: number;
  activeProcedures?: number;
  tickets?: number;
}

export interface ProfileTabsShellProps {
  email: string;
  displayName: string;
  onSyncDisplayName: (fullName: string) => void;
  onBackToSearch?: () => void;
  onNavigateView?: (view: AppView) => void;
  onOpenHelp?: () => void;
  onRequestPasswordReset: () => void;
  isSendingReset: boolean;
  onNotify: (msg: string) => void;
  privacyCounts?: ProfilePrivacyCounts;
  hasOwnListingsAccess?: boolean;
  /** Only true for "inmobiliaria" role and Admin ("central" / isAdmin). */
  canViewRealEstateTab?: boolean;
  /** Existing content rendered inside "Opciones de perfil" tab (status card, form, solvency, guides, QMD, admin panels). */
  opcionesExtras: ReactNode;
  /** Optional extra content rendered inside "Configuración inmobiliaria" tab. */
  inmobiliariaExtras?: ReactNode;
  /** Snapshot used when user clicks Exportar mis datos (JSON). */
  exportPayload: Record<string, unknown>;
}

export function ProfileTabsShell({
  email,
  displayName,
  onSyncDisplayName,
  onBackToSearch,
  onNavigateView,
  onOpenHelp,
  onRequestPasswordReset,
  isSendingReset,
  onNotify,
  privacyCounts,
  hasOwnListingsAccess = false,
  canViewRealEstateTab = false,
  opcionesExtras,
  inmobiliariaExtras,
  exportPayload,
}: ProfileTabsShellProps) {
  const [activeTab, setActiveTab] = useState<ProfileTabId>('opciones');
  const effectiveActiveTab: ProfileTabId =
    activeTab === 'inmobiliaria' && !canViewRealEstateTab ? 'opciones' : activeTab;
  const [extras, setExtras] = useState<ProfileExtraPreferences>(() =>
    loadProfileExtras(email, displayName, email)
  );
  const [confirmClearLocal, setConfirmClearLocal] = useState(false);
  const [browserNotifState, setBrowserNotifState] = useState<
    'unsupported' | 'default' | 'granted' | 'denied'
  >(() => {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') {
      return 'unsupported';
    }
    return Notification.permission;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRequestBrowserNotifications = async () => {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') {
      setBrowserNotifState('unsupported');
      onNotify('Este navegador no admite notificaciones de escritorio.');
      return;
    }
    if (Notification.permission === 'granted') {
      setBrowserNotifState('granted');
      onNotify('Las notificaciones de este navegador ya están activadas.');
      return;
    }
    if (Notification.permission === 'denied') {
      setBrowserNotifState('denied');
      onNotify(
        'Has bloqueado las notificaciones en este navegador. Puedes habilitarlas desde los ajustes del sitio.'
      );
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setBrowserNotifState(result);
      if (result === 'granted') {
        onNotify('Avisos del navegador activados correctamente.');
      } else if (result === 'denied') {
        onNotify('Notificaciones del navegador denegadas.');
      }
    } catch {
      onNotify('No se pudo solicitar permiso de notificaciones en este navegador.');
    }
  };

  const initials = (displayName || email || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleSaveExtras = (next: ProfileExtraPreferences, message: string) => {
    setExtras(next);
    saveProfileExtras(email, next);
    const fullName = joinFullName(next.firstName, next.lastName);
    if (fullName) onSyncDisplayName(fullName);
    onNotify(message);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Selecciona un archivo de imagen válido (JPG, PNG o WebP).');
      return;
    }
    if (file.size > 1_500_000) {
      onNotify('La imagen debe pesar menos de 1,5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const next = { ...extras, avatarDataUrl: reader.result };
        setExtras(next);
        saveProfileExtras(email, next);
        onNotify('Foto de perfil actualizada.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportData = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        ...exportPayload,
        profilePreferences: {
          ...extras,
          avatarDataUrl: extras.avatarDataUrl ? '[imagen-guardada-localmente]' : '',
        },
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rastreapisos-datos-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify('Tus datos se han descargado en formato JSON.');
    } catch {
      onNotify('No se pudo exportar el archivo en este navegador.');
    }
  };

  const handleResetLocalExtras = () => {
    clearProfileExtras(email);
    const defaults = createDefaultProfileExtras(displayName, email);
    setExtras(defaults);
    setConfirmClearLocal(false);
    onNotify('Preferencias locales del perfil restablecidas.');
  };

  const tabs: Array<{
    id: ProfileTabId;
    label: string;
    Icon: typeof User;
  }> = [
    { id: 'opciones', label: 'Opciones de perfil', Icon: User },
    ...(canViewRealEstateTab
      ? [
          {
            id: 'inmobiliaria' as ProfileTabId,
            label: 'Configuración inmobiliaria',
            Icon: Building2,
          },
        ]
      : []),
    { id: 'privacidad', label: 'Privacidad', Icon: Lock },
  ];

  return (
    <div className="space-y-5" data-testid="profile-tabs-shell">
      {/* Breadcrumb & title matching clean Mi perfil layout */}
      <div className="space-y-1.5">
        <nav
          aria-label="Ruta de navegación"
          className="flex flex-wrap items-center gap-1 text-xs font-semibold text-[#64748b]"
        >
          {onBackToSearch && (
            <>
              <button
                type="button"
                onClick={onBackToSearch}
                className="text-[#0b7a4b] hover:underline"
              >
                Inicio
              </button>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
          {onNavigateView ? (
            <button
              type="button"
              onClick={() => onNavigateView('mi-cuenta')}
              className="text-[#0b7a4b] hover:underline"
            >
              Mi cuenta
            </button>
          ) : (
            <span>Mi cuenta</span>
          )}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-bold text-[#06143d]">Perfil</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-extrabold text-[#06143d] sm:text-3xl">
            Mi perfil
          </h1>
          {onOpenHelp && (
            <SectionHelpButton
              tourId="cuenta"
              onClick={onOpenHelp}
              label="Ver recorrido de ayuda para Perfil"
              compact
            />
          )}
        </div>
      </div>

      {/* Tab bar: 3 tabs for Inmobiliaria & Admin, 2 tabs for all other users */}
      <div className="rounded-2xl border border-[#dce3ec] bg-white p-2 shadow-sm">
        <div
          role="tablist"
          aria-label="Secciones de Mi perfil"
          className={`grid grid-cols-1 gap-1.5 ${
            canViewRealEstateTab ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          }`}
        >
          {tabs.map(({ id, label, Icon }) => {
            const active = effectiveActiveTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                data-testid={`profile-tab-${id}`}
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold transition-colors sm:text-sm ${
                  active
                    ? 'bg-[#0b7a4b] text-white shadow-sm'
                    : 'bg-[#f8fafc] text-[#475569] hover:bg-[#eef2f6] hover:text-[#06143d]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OPCIONES DE PERFIL */}
      {effectiveActiveTab === 'opciones' && (
        <div className="space-y-6" data-testid="profile-panel-opciones">
          {/* Card inspired by Detalles del perfil screenshot */}
          <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm sm:p-6">
            <div className="grid gap-6 md:grid-cols-[220px_1fr]">
              {/* Left: Avatar + Immutable email */}
              <div className="flex flex-col items-center gap-3 md:items-start">
                <div className="flex flex-col items-center gap-2.5 sm:flex-row md:flex-col md:items-center">
                  <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-[#e2e8f0] bg-[#eff6ff] text-2xl font-extrabold text-[#06143d]">
                    {extras.avatarDataUrl ? (
                      <img
                        src={extras.avatarDataUrl}
                        alt="Foto de perfil"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{initials || 'RP'}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0b7a4b] bg-white px-3 text-xs font-bold text-[#0b7a4b] hover:bg-[#ecfdf5]"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Subir tu foto</span>
                    </button>
                    {extras.avatarDataUrl && (
                      <button
                        type="button"
                        aria-label="Quitar foto de perfil"
                        onClick={() => {
                          const next = { ...extras, avatarDataUrl: '' };
                          setExtras(next);
                          saveProfileExtras(email, next);
                          onNotify('Foto de perfil eliminada.');
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#fecaca] text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="w-full rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3">
                  <p className="text-[11px] font-bold text-[#64748b]">
                    Correo electrónico de la cuenta
                  </p>
                  <p className="mt-0.5 break-all text-xs font-extrabold text-[#06143d]">
                    {email}
                  </p>
                  <p className="mt-1 text-[10.5px] text-[#64748b]">
                    Este correo electrónico no se puede cambiar.
                  </p>
                </div>
              </div>

              {/* Right: Cuenta de usuario + Contactos */}
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-base font-extrabold text-[#06143d]">
                    Cuenta de usuario
                  </h2>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="profile-first-name"
                        className="mb-1 block text-xs font-bold text-[#0f2342]"
                      >
                        Nombre
                      </label>
                      <input
                        id="profile-first-name"
                        data-testid="profile-first-name-input"
                        type="text"
                        value={extras.firstName}
                        onChange={(e) =>
                          setExtras((prev) => ({ ...prev, firstName: e.target.value }))
                        }
                        placeholder="Tu nombre"
                        className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342] focus:border-[#0b7a4b] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="profile-last-name"
                        className="mb-1 block text-xs font-bold text-[#0f2342]"
                      >
                        Apellidos
                      </label>
                      <input
                        id="profile-last-name"
                        data-testid="profile-last-name-input"
                        type="text"
                        value={extras.lastName}
                        onChange={(e) =>
                          setExtras((prev) => ({ ...prev, lastName: e.target.value }))
                        }
                        placeholder="Tus apellidos"
                        className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342] focus:border-[#0b7a4b] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-base font-extrabold text-[#06143d]">
                    Contactos
                  </h2>
                  <div className="mt-2">
                    <label
                      htmlFor="profile-contact-email"
                      className="mb-1 block text-xs font-bold text-[#0f2342]"
                    >
                      Email de comunicaciones
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
                        aria-hidden="true"
                      />
                      <input
                        id="profile-contact-email"
                        type="email"
                        value={extras.contactEmail}
                        onChange={(e) =>
                          setExtras((prev) => ({ ...prev, contactEmail: e.target.value }))
                        }
                        placeholder={email}
                        className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white pr-3 pl-9 text-sm text-[#0f2342] focus:border-[#0b7a4b] focus:outline-none"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#64748b]">
                      Aquí recibes nuestras comunicaciones y avisos de tu cuenta.
                    </p>
                  </div>
                </div>

                <div className="flex justify-start">
                  <button
                    type="button"
                    data-testid="profile-save-opciones-btn"
                    onClick={() =>
                      handleSaveExtras(extras, 'Opciones de perfil guardadas.')
                    }
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#0e935b]"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Guardar cambios</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {opcionesExtras}
        </div>
      )}

      {/* TAB 2: CONFIGURACIÓN INMOBILIARIA (solo Inmobiliaria y Admin) */}
      {canViewRealEstateTab && effectiveActiveTab === 'inmobiliaria' && (
        <div className="space-y-6" data-testid="profile-panel-inmobiliaria">
          <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0073b7] text-white">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#06143d]">
                    Configuración inmobiliaria y ficha pública
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5c6f84]">
                    Personaliza la ficha pública y preferencias comerciales de tu cuenta de agencia inmobiliaria.
                  </p>
                </div>
              </div>
              <span className="rounded-lg border border-[#bae6fd] bg-[#f0f9ff] px-2.5 py-1 text-[11px] font-extrabold text-[#0369a1]">
                Exclusivo Inmobiliaria y Admin
              </span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Tipo de perfil inmobiliario
                </label>
                <select
                  value={extras.reProfileType}
                  onChange={(e) =>
                    setExtras((prev) => ({
                      ...prev,
                      reProfileType: e.target.value as RealEstateProfileRole,
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342]"
                >
                  <option value="particular-inquilino">Particular · Busco alquiler</option>
                  <option value="comprador">Particular · Busco compra</option>
                  <option value="propietario">Propietario particular</option>
                  <option value="profesional">Inversor / Profesional</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Operación preferida
                </label>
                <select
                  value={extras.preferredOperation}
                  onChange={(e) =>
                    setExtras((prev) => ({
                      ...prev,
                      preferredOperation: e.target.value as 'Alquiler' | 'Venta' | 'Ambas',
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342]"
                >
                  <option value="Alquiler">Alquiler</option>
                  <option value="Venta">Venta</option>
                  <option value="Ambas">Alquiler y Venta</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Nombre público o alias comercial
                </label>
                <input
                  type="text"
                  value={extras.publicAlias}
                  onChange={(e) =>
                    setExtras((prev) => ({ ...prev, publicAlias: e.target.value }))
                  }
                  placeholder="Opcional (ej.: Familia García o alias)"
                  className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Canal preferido de contacto
                </label>
                <select
                  value={extras.preferredChannel}
                  onChange={(e) =>
                    setExtras((prev) => ({
                      ...prev,
                      preferredChannel: e.target.value as PreferredChatChannel,
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342]"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="telegram">Telegram</option>
                  <option value="email">Correo electrónico</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Zonas o barrios de interés
                </label>
                <input
                  type="text"
                  value={extras.targetZones}
                  onChange={(e) =>
                    setExtras((prev) => ({ ...prev, targetZones: e.target.value }))
                  }
                  placeholder="Ej.: Ruzafa, Benimaclet, Patraix, València..."
                  className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Presupuesto mínimo (€)
                </label>
                <input
                  type="number"
                  min={0}
                  value={extras.budgetMin}
                  onChange={(e) =>
                    setExtras((prev) => ({ ...prev, budgetMin: e.target.value }))
                  }
                  placeholder="Ej.: 500"
                  className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Presupuesto máximo (€)
                </label>
                <input
                  type="number"
                  min={0}
                  value={extras.budgetMax}
                  onChange={(e) =>
                    setExtras((prev) => ({ ...prev, budgetMax: e.target.value }))
                  }
                  placeholder="Ej.: 1200"
                  className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Presentación breve para propietarios o interesados
                </label>
                <textarea
                  rows={3}
                  value={extras.publicBio}
                  onChange={(e) =>
                    setExtras((prev) => ({ ...prev, publicBio: e.target.value }))
                  }
                  placeholder="Ej.: Busco alquiler de larga estancia, perfil solvente, sin mascotas ni fumadores..."
                  className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#0f2342]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                  Página web o perfil público (opcional)
                </label>
                <div className="relative">
                  <Globe
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b]"
                    aria-hidden="true"
                  />
                  <input
                    type="url"
                    value={extras.websiteUrl}
                    onChange={(e) =>
                      setExtras((prev) => ({ ...prev, websiteUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="h-10 w-full rounded-lg border border-[#cbd5e1] bg-white pr-3 pl-9 text-sm text-[#0f2342]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                data-testid="profile-save-inmobiliaria-btn"
                onClick={() =>
                  handleSaveExtras(extras, 'Configuración inmobiliaria guardada.')
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0073b7] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#005f97]"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Guardar configuración inmobiliaria</span>
              </button>
            </div>
          </section>

          {inmobiliariaExtras}
        </div>
      )}

      {/* TAB 3: PRIVACIDAD (Gestión de datos + Avisos inmediatos + Comunicaciones y publicidad) */}
      {effectiveActiveTab === 'privacidad' && (() => {
        const chatsCount = privacyCounts?.chats ?? 0;
        const favoritesCount = privacyCounts?.favorites ?? 0;
        const savedFiltersCount = privacyCounts?.savedFilters ?? 0;
        const activeAlertsCount = privacyCounts?.activeAlerts ?? 0;
        const visitsCount = privacyCounts?.visits ?? 0;
        const activeProceduresCount = privacyCounts?.activeProcedures ?? 0;
        const ticketsCount = privacyCounts?.tickets ?? 0;

        const dataSharingItems = [
          {
            key: 'showPhoneToConfirmedContacts' as const,
            title: 'Mostrar teléfono a contactos confirmados',
            desc: 'Permite que los propietarios con los que has agendado visita vean tu teléfono.',
          },
          {
            key: 'showEmailInInquiries' as const,
            title: 'Incluir mi correo en solicitudes enviadas',
            desc: 'Útil si prefieres recibir documentación, presupuestos o contratos por email.',
          },
        ] as const;

        const commItems = [
          {
            key: 'commRealEstateOffers' as const,
            title: 'Ofertas y promociones inmobiliarias',
            desc: 'Información sobre bajadas de precio y oportunidades destacadas de particulares o promotores.',
          },
          {
            key: 'commExternalServices' as const,
            title: 'Información de servicios externos',
            desc: 'Información de empresas con servicios complementarios al alquiler o compra: hipotecas, seguros de impago, tasaciones, suministros, etc.',
          },
          {
            key: 'notifyMarketingEmails' as const,
            title: 'Novedades de nuestras guías y actualidad inmobiliaria',
            desc: 'Consejos prácticos, actualizaciones de la normativa de vivienda y nuevas guías de RastreaPisos.',
            linkLabel: 'Ver blogs y actualidad',
            linkView: 'blogs' as AppView,
          },
          {
            key: 'commPlatformRecommendations' as const,
            title: 'Novedades y recomendaciones RastreaPisos',
            desc: 'Te mantendremos al día de mejoras del buscador y te recomendaremos inmuebles para encontrar piso o habitación antes.',
          },
          {
            key: 'commPersonalizedContent' as const,
            title: 'Ver recomendaciones y contenido basado en mi perfil',
            desc: 'Si mantienes activada esta opción adaptaremos sugerencias y avisos a tu provincia, zonas, presupuesto y operación preferida. Si la desactivas verás contenido genérico.',
          },
          {
            key: 'commPlanAndStoreOffers' as const,
            title: 'Ofertas para tus planes, pases y herramientas',
            desc: 'No te pierdas descuentos en acceso Premium, packs de contactos o mejoras en la Tienda.',
            linkLabel: 'Ir a la Tienda',
            linkView: 'tienda' as AppView,
          },
        ] as const;

        const renderToggleCheckbox = (
          key: keyof ProfileExtraPreferences,
          title: string,
          desc: string,
          extraAction?: { label: string; view: AppView }
        ) => (
          <div
            key={key}
            className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#f8fafc]"
          >
            <input
              id={`privacy-${key}`}
              type="checkbox"
              checked={Boolean(extras[key])}
              onChange={(e) =>
                setExtras((prev) => ({
                  ...prev,
                  [key]: e.target.checked,
                }))
              }
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-[#cbd5e1] accent-[#0b7a4b]"
            />
            <div className="min-w-0 flex-1">
              <label
                htmlFor={`privacy-${key}`}
                className="block cursor-pointer text-xs font-extrabold text-[#06143d] sm:text-sm"
              >
                {title}
              </label>
              <p className="mt-0.5 text-xs leading-relaxed text-[#5c6f84]">
                {desc}
                {extraAction && onNavigateView && (
                  <>
                    {' '}
                    <button
                      type="button"
                      onClick={() => onNavigateView(extraAction.view)}
                      className="font-bold text-[#0b7a4b] hover:underline"
                    >
                      {extraAction.label}
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        );

        return (
          <div className="space-y-6" data-testid="profile-panel-privacidad">
            <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm sm:p-7">
              {/* GESTIÓN DE DATOS */}
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#06143d]">
                    Gestión de datos
                  </h2>
                  <p className="mt-1 text-sm text-[#5c6f84]">
                    Gestiona cómo compartes tu información de contacto en tus interacciones a través de RastreaPisos.
                  </p>
                </div>

                <div className="grid gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <div>
                    <label
                      htmlFor="privacy-name-visibility"
                      className="mb-1.5 block text-xs font-extrabold text-[#06143d]"
                    >
                      Visibilidad de tu nombre en contactos
                    </label>
                    <select
                      id="privacy-name-visibility"
                      value={extras.nameVisibility}
                      onChange={(e) =>
                        setExtras((prev) => ({
                          ...prev,
                          nameVisibility: e.target.value as NameVisibilityMode,
                        }))
                      }
                      className="h-10 w-full max-w-md rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f2342] focus:border-[#0b7a4b] focus:outline-none"
                    >
                      <option value="first-name">Solo mi nombre de pila (recomendado)</option>
                      <option value="full-name">Nombre y apellidos completos</option>
                      <option value="alias">Usar mi alias comercial</option>
                    </select>
                  </div>

                  <div className="divide-y divide-[#e2e8f0] rounded-lg border border-[#e2e8f0] bg-white px-1 py-1">
                    {dataSharingItems.map((item) =>
                      renderToggleCheckbox(item.key, item.title, item.desc)
                    )}
                  </div>
                </div>
              </div>

              <hr className="my-7 border-[#eef2f6]" />

              {/* AVISOS INMEDIATOS */}
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf5] text-xs font-extrabold text-[#0b7a4b] ring-1 ring-[#bbf7d0]">
                        RP
                      </span>
                      <h3 className="font-display text-lg font-extrabold text-[#06143d]">
                        Avisos inmediatos
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={handleRequestBrowserNotifications}
                      data-testid="privacy-browser-notif-btn"
                      className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors ${
                        browserNotifState === 'granted'
                          ? 'border-[#bbf7d0] bg-[#ecfdf5] text-[#0b7a4b]'
                          : browserNotifState === 'denied'
                          ? 'border-[#fecaca] bg-rose-50 text-rose-700'
                          : 'border-[#0b7a4b] bg-white text-[#0b7a4b] hover:bg-[#ecfdf5]'
                      }`}
                    >
                      <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {browserNotifState === 'granted'
                          ? 'Avisos del navegador activos'
                          : browserNotifState === 'denied'
                          ? 'Avisos bloqueados en navegador'
                          : browserNotifState === 'unsupported'
                          ? 'Avisos no disponibles en este navegador'
                          : 'Activar avisos en este navegador'}
                      </span>
                    </button>
                  </div>
                  <p className="text-xs text-[#5c6f84]">
                    Puedes recibir estos avisos por correo electrónico y mediante notificaciones del navegador mientras usas RastreaPisos en web o móvil.
                  </p>
                </div>

                {/* Nuevos mensajes */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[#06143d]">
                    <MessageSquare className="h-4.5 w-4.5 text-[#0b7a4b]" aria-hidden="true" />
                    <h4 className="font-display text-base font-extrabold">
                      Nuevos mensajes y respuestas
                    </h4>
                  </div>
                  {renderToggleCheckbox(
                    'notifyNewMessages',
                    'Avisos de Chats (WhatsApp / Telegram) y respuestas de soporte',
                    `Recibe un aviso inmediato cuando tengas seguimiento pendiente en tus chats o respuestas nuevas en tus tickets de ayuda.${
                      chatsCount > 0 || ticketsCount > 0
                        ? ` Ahora tienes ${chatsCount} ${chatsCount === 1 ? 'chat' : 'chats'} y ${ticketsCount} ${ticketsCount === 1 ? 'ticket' : 'tickets'}.`
                        : ''
                    }`,
                    { label: 'Ir a Chats', view: 'chats' }
                  )}
                </div>

                {/* Anuncios favoritos */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[#06143d]">
                    <Heart className="h-4.5 w-4.5 text-[#0b7a4b]" aria-hidden="true" />
                    <h4 className="font-display text-base font-extrabold">
                      Anuncios favoritos
                    </h4>
                  </div>
                  {renderToggleCheckbox(
                    'notifyFavoriteChanges',
                    'Avisos de cambios en tus anuncios favoritos',
                    `Email inmediato si baja el precio, cambia la disponibilidad o se marca como alquilado alguno de tus favoritos.${
                      favoritesCount > 0
                        ? ` Actualmente tienes ${favoritesCount} ${favoritesCount === 1 ? 'anuncio favorito' : 'anuncios favoritos'}.`
                        : ''
                    }`,
                    { label: 'Ver favoritos', view: 'favoritos' }
                  )}
                </div>

                {/* Búsquedas guardadas */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[#06143d]">
                    <Search className="h-4.5 w-4.5 text-[#0b7a4b]" aria-hidden="true" />
                    <h4 className="font-display text-base font-extrabold">
                      Búsquedas guardadas y alertas
                    </h4>
                  </div>
                  {renderToggleCheckbox(
                    'notifySavedSearches',
                    'Nuevos inmuebles que coinciden con tus filtros y alertas',
                    'Email inmediato cuando aparezcan anuncios de particulares que encajen con tus búsquedas guardadas o alertas activas.'
                  )}
                  <p className="pl-10 text-xs text-[#5c6f84]">
                    Además tienes{' '}
                    <strong className="text-[#06143d]">{savedFiltersCount}</strong>{' '}
                    {savedFiltersCount === 1 ? 'búsqueda guardada' : 'búsquedas guardadas'} y{' '}
                    <strong className="text-[#06143d]">{activeAlertsCount}</strong>{' '}
                    {activeAlertsCount === 1 ? 'alerta activa' : 'alertas activas'}.
                    {onNavigateView && (
                      <>
                        {' '}
                        Entra en{' '}
                        <button
                          type="button"
                          onClick={() => onNavigateView('filtros-preferidos')}
                          className="font-bold text-[#0b7a4b] hover:underline"
                        >
                          tus filtros preferidos
                        </button>{' '}
                        o{' '}
                        <button
                          type="button"
                          onClick={() => onNavigateView('mis-alertas')}
                          className="font-bold text-[#0b7a4b] hover:underline"
                        >
                          mis alertas
                        </button>{' '}
                        para gestionarlos.
                      </>
                    )}
                  </p>
                </div>

                {/* Tus trámites, visitas y anuncios */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[#06143d]">
                    {hasOwnListingsAccess ? (
                      <FileText className="h-4.5 w-4.5 text-[#0b7a4b]" aria-hidden="true" />
                    ) : (
                      <Briefcase className="h-4.5 w-4.5 text-[#0b7a4b]" aria-hidden="true" />
                    )}
                    <h4 className="font-display text-base font-extrabold">
                      {hasOwnListingsAccess
                        ? 'Tus anuncios, trámites y visitas'
                        : 'Tus trámites, visitas y tickets'}
                    </h4>
                  </div>
                  {renderToggleCheckbox(
                    'notifyProceduresAndVisits',
                    hasOwnListingsAccess
                      ? 'Acciones sobre tus anuncios, recordatorios de visitas y pasos de trámites'
                      : 'Recordatorios de visitas agendadas, trámites pendientes y soporte',
                    hasOwnListingsAccess
                      ? 'Siempre te avisaremos por email cuando haya que tomar una acción sobre tus anuncios, verificaciones o trámites en curso.'
                      : 'Te avisaremos por email cuando tengas visitas próximas, pasos pendientes en tus trámites inmobiliarios o actualizaciones en tus tickets.'
                  )}
                  <p className="pl-10 text-xs text-[#5c6f84]">
                    Estado actual:{' '}
                    <strong className="text-[#06143d]">{visitsCount}</strong>{' '}
                    {visitsCount === 1 ? 'visita agendada' : 'visitas agendadas'},{' '}
                    <strong className="text-[#06143d]">{activeProceduresCount}</strong>{' '}
                    {activeProceduresCount === 1 ? 'trámite abierto' : 'trámites abiertos'} y{' '}
                    <strong className="text-[#06143d]">{ticketsCount}</strong>{' '}
                    {ticketsCount === 1 ? 'ticket' : 'tickets'}.
                    {onNavigateView && (
                      <>
                        {' '}
                        <button
                          type="button"
                          onClick={() => onNavigateView('visitas')}
                          className="font-bold text-[#0b7a4b] hover:underline"
                        >
                          Calendario de citas
                        </button>
                        {' · '}
                        <button
                          type="button"
                          onClick={() => onNavigateView('tramites')}
                          className="font-bold text-[#0b7a4b] hover:underline"
                        >
                          Mis trámites
                        </button>
                        {' · '}
                        <button
                          type="button"
                          onClick={() => onNavigateView('tickets')}
                          className="font-bold text-[#0b7a4b] hover:underline"
                        >
                          Soporte
                        </button>
                      </>
                    )}
                  </p>
                </div>

                {/* Resumen general email (opción original preservada) */}
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-1 py-1">
                  {renderToggleCheckbox(
                    'notifyAlertsByEmail',
                    'Avisos operativos de cuenta y alertas por email',
                    'Mantiene habilitados los avisos esenciales de tu cuenta, búsquedas guardadas y tickets en tu correo de comunicaciones.'
                  )}
                </div>
              </div>

              <hr className="my-7 border-[#eef2f6]" />

              {/* MIS COMUNICACIONES Y PUBLICIDAD (lista combinada completa) */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#06143d]">
                    Mis comunicaciones y publicidad
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5c6f84]">
                    Elige qué comunicaciones opcionales y recomendaciones personalizadas deseas recibir en RastreaPisos.
                  </p>
                </div>

                <div className="space-y-1.5">
                  {commItems.map((item) =>
                    renderToggleCheckbox(
                      item.key,
                      item.title,
                      item.desc,
                      'linkView' in item
                        ? { label: item.linkLabel, view: item.linkView }
                        : undefined
                    )
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    data-testid="profile-save-privacidad-btn"
                    onClick={() =>
                      handleSaveExtras(
                        extras,
                        'Preferencias de privacidad y comunicaciones guardadas.'
                      )
                    }
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-6 text-xs font-extrabold text-white transition-colors hover:bg-[#0e935b]"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Guardar cambios</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Seguridad y control de tus datos */}
            <section className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#06143d] text-white">
                  <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#06143d]">
                    Seguridad y control de tus datos
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5c6f84]">
                    Cambia tu contraseña, descarga una copia de tu perfil o restablece tus preferencias locales.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={isSendingReset}
                  onClick={onRequestPasswordReset}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#0f2342] bg-white px-4 text-xs font-bold text-[#0f2342] hover:bg-[#0f2342] hover:text-white disabled:opacity-60"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isSendingReset ? 'Enviando correo...' : 'Modificar clave por correo'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportData}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-4 text-xs font-bold text-[#0073b7] hover:bg-[#dbeafe]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Exportar mis datos (JSON)</span>
                </button>

                {!confirmClearLocal ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearLocal(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#fecaca] bg-white px-4 text-xs font-bold text-rose-700 hover:bg-rose-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Restablecer preferencias locales</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-[#fecaca] bg-rose-50 px-3 py-1.5 text-xs">
                    <span className="font-bold text-rose-800">¿Seguro?</span>
                    <button
                      type="button"
                      onClick={handleResetLocalExtras}
                      className="rounded bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
                    >
                      Sí, restablecer
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearLocal(false)}
                      className="rounded border border-rose-200 bg-white px-2 py-1 font-bold text-rose-700"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Recorrido interactivo de ayuda (equivalente funcional al tutorial de Perfil) */}
            {onOpenHelp && (
              <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0073b7] text-white">
                    <PlayCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-extrabold tracking-wide text-[#0073b7] uppercase">
                      Guía rápida · RastreaPisos
                    </p>
                    <h3 className="font-display text-base font-extrabold text-[#06143d]">
                      ¿Quieres aprender a personalizar tu perfil y privacidad?
                    </h3>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      Abre el recorrido guiado interactivo paso a paso para aprovechar todas las opciones de tu cuenta.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenHelp}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#06143d] px-4 text-xs font-extrabold text-white hover:bg-[#0f2342]"
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Ver recorrido</span>
                </button>
              </section>
            )}
          </div>
        );
      })()}
    </div>
  );
}
