import { ArrowLeft, ArrowRight, Coins, Lock, LogIn, LogOut, Play, Power, Trophy, UserCircle } from 'lucide-react';
import { AppView } from '../types';
import {
  AccountSectionContext,
  AccountSectionItem,
  buildAccountHubGroups,
} from '../lib/accountSections';
import { getRoleBadgeClasses, getRoleDotClass } from '../lib/roleStyles';
import { AccountHubIcon } from './AccountHubIcon';
import { SectionHelpButton } from './SectionHelpButton';

export interface AccountHubViewProps {
  context: AccountSectionContext;
  userInfo?: {
    displayName: string;
    email: string;
    roleLabel: string;
    planLabel: string;
    badgeLabel?: string;
    isPremium: boolean;
  } | null;
  livePremiumLabel?: string | null;
  unlockCredits?: number;
  creditsEnabled?: boolean;
  rasAvailable?: number;
  canToggleAi?: boolean;
  aiActive?: boolean;
  onToggleAllAi?: () => void;
  onNavigate: (view: AppView) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenAccountTour: () => void;
  onOpenAllTours: () => void;
  onBackToSearch: () => void;
  onLogout?: () => void;
}

export function AccountHubView({
  context,
  userInfo,
  livePremiumLabel = null,
  unlockCredits = 0,
  creditsEnabled = false,
  rasAvailable,
  canToggleAi = false,
  aiActive = false,
  onToggleAllAi,
  onNavigate,
  onOpenAuth,
  onOpenAccountTour,
  onOpenAllTours,
  onBackToSearch,
  onLogout,
}: AccountHubViewProps) {
  const groups = buildAccountHubGroups(context);
  const totalSections = groups.reduce((acc, group) => acc + group.items.length, 0);

  const handleOpenItem = (item: AccountSectionItem) => {
    if (item.requiresAuth && !context.isAuthenticated) {
      onOpenAuth('login');
      return;
    }
    onNavigate(item.view);
  };

  return (
    <section
      aria-label="Panel completo de Mi cuenta"
      data-testid="account-hub-view"
      className="mx-auto max-w-6xl space-y-5 pb-10"
    >
      {/* Top hero / account summary */}
      <div
        data-tour="account-hub-hero"
        className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-sm"
      >
        <div aria-hidden="true" className="rp-shimmer-bar h-1 w-full" />
        <div className="bg-[#06143d] px-5 py-5 text-white sm:px-7 sm:py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onBackToSearch}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Volver a Buscar</span>
                </button>
                <span className="inline-flex items-center rounded-md bg-white/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-white/90 tabular-nums">
                  {totalSections} secciones disponibles
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ff4d36] text-white shadow-sm">
                  <UserCircle className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Mi cuenta
                  </h1>
                  <p className="mt-0.5 text-sm text-white/80">
                    {context.isAuthenticated && userInfo
                      ? `Hola, ${userInfo.displayName || userInfo.email}. Accede desde aquí a todas las secciones de RastreaPisos.`
                      : 'Centro de acceso rápido a todas las secciones, guías, listas privadas y herramientas.'}
                  </p>
                </div>
              </div>
            </div>

            <div
              data-tour="account-hub-help"
              className="flex flex-wrap items-center gap-2"
            >
              <SectionHelpButton
                tourId="mi-cuenta"
                label="Ver recorrido Mi cuenta"
                onClick={onOpenAccountTour}
                className="h-9 border-[#7dd3fc] bg-white px-3.5 text-[#06143d] hover:bg-[#eff6ff]"
              />
              <button
                type="button"
                data-testid="account-hub-all-tours-btn"
                onClick={onOpenAllTours}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#0e935b]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Listado de recorridos</span>
              </button>
            </div>
          </div>
        </div>

        {/* Account meta strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-xs sm:px-7">
          {context.isAuthenticated && userInfo ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-semibold text-[#334155]">
                <span className="text-[#64748b]">Cuenta:</span> {userInfo.email}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${getRoleBadgeClasses(
                  userInfo.roleLabel,
                  userInfo.isPremium
                )}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${getRoleDotClass(
                    userInfo.roleLabel,
                    userInfo.isPremium
                  )}`}
                />
                <span>
                  {userInfo.badgeLabel ??
                    (userInfo.planLabel
                      ? `${userInfo.roleLabel} · ${userInfo.planLabel}`
                      : userInfo.roleLabel)}
                </span>
              </span>
              {livePremiumLabel && (
                <span className="font-extrabold text-[#d97706] tabular-nums">
                  {livePremiumLabel}
                </span>
              )}
              {creditsEnabled && !context.isPartnerRestrictedRole && (
                <button
                  type="button"
                  onClick={() => onNavigate('tienda')}
                  className="inline-flex items-center gap-1 rounded-md border border-[#fde68a] bg-[#fffbeb] px-2 py-0.5 font-extrabold text-[#92400e] tabular-nums hover:bg-[#fef3c7]"
                >
                  <Coins className="h-3.5 w-3.5 text-[#d97706]" aria-hidden="true" />
                  <span>
                    {unlockCredits} {unlockCredits === 1 ? 'crédito' : 'créditos'}
                  </span>
                </button>
              )}
              {typeof rasAvailable === 'number' && !context.isPartnerRestrictedRole && (
                <button
                  type="button"
                  onClick={() => onNavigate('que-me-dira')}
                  className="inline-flex items-center gap-1 rounded-md border border-[#fed7aa] bg-[#fff7ed] px-2 py-0.5 font-extrabold text-[#c2410c] tabular-nums hover:bg-[#ffedd5]"
                >
                  <Trophy className="h-3.5 w-3.5 text-[#ea580c]" aria-hidden="true" />
                  <span>{rasAvailable} RAS</span>
                </button>
              )}
              {onLogout && (
                <button
                  type="button"
                  data-testid="account-hub-logout-top-btn"
                  onClick={onLogout}
                  className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-extrabold text-[#b91c1c] transition-colors hover:border-rose-400 hover:bg-rose-100"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#475569]">
                Están abiertas todas las secciones públicas. Inicia sesión para desbloquear tu perfil, alertas, visitas y listas privadas.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#06143d] px-3 text-xs font-bold text-white transition-colors hover:bg-[#102766]"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Entrar</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex h-8 items-center rounded-lg bg-[#ff4d36] px-3 text-xs font-bold text-white transition-colors hover:bg-[#e63e28]"
                >
                  Crear cuenta
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Premium internal AI kill-switch control */}
      {canToggleAi && onToggleAllAi && context.isAuthenticated && userInfo?.isPremium && (
        <div
          data-testid="account-hub-ai-control"
          className={`flex flex-col gap-3 rounded-2xl border p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 ${
            aiActive
              ? 'border-[#fecdd3] bg-[#fff5f5]'
              : 'border-[#cbd5e1] bg-[#f8fafc]'
          }`}
        >
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                aiActive
                  ? 'bg-[#ffe4e6] text-[#be123c]'
                  : 'bg-[#0f2342] text-white'
              }`}
            >
              <Power className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-extrabold text-[#06143d]">
                  Control de Inteligencia Artificial
                </h2>
                <span className="inline-flex items-center rounded-md bg-gradient-to-r from-amber-500 to-orange-500 px-1.5 py-0.5 text-[9.5px] font-extrabold tracking-wide text-white">
                  PREMIUM
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                {aiActive
                  ? 'La IA está activa. Puedes desactivarla desde aquí en cualquier momento para usar solo funciones básicas.'
                  : 'IA desactivada (modo ahorro/mantenimiento activo). Pulsa para reactivar la configuración básica.'}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
            <button
              type="button"
              data-testid="account-hub-ai-kill-switch-btn"
              onClick={onToggleAllAi}
              aria-pressed={!aiActive}
              className={`inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-4 text-xs font-extrabold transition-colors ${
                aiActive
                  ? 'border-[#fda4af] bg-[#be123c] text-white hover:bg-[#9f1239]'
                  : 'border-[#0f2342] bg-[#0f2342] text-white hover:border-[#0b7a4b] hover:bg-[#0b7a4b]'
              }`}
            >
              <Power className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{aiActive ? 'Desactivar IA' : 'Reactivar IA'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Section groups grid */}
      <div className="space-y-6">
        {groups.map((group) => (
          <div
            key={group.id}
            data-tour={`account-hub-${group.id}`}
            className="rounded-2xl border border-[#dce3ec] bg-white p-4 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-[#eef2f6] pb-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#06143d]">
                  {group.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#5c6f84] sm:text-sm">
                  {group.subtitle}
                </p>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#64748b] tabular-nums">
                {group.items.length} {group.items.length === 1 ? 'sección' : 'secciones'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item, idx) => {
                const locked = Boolean(item.requiresAuth && !context.isAuthenticated);
                const showBadge =
                  typeof item.badgeCount === 'number' &&
                  (item.showZeroCount || item.badgeCount > 0);
                return (
                  <button
                    key={`${group.id}-${item.view}`}
                    type="button"
                    data-testid={`account-hub-card-${item.view}`}
                    onClick={() => handleOpenItem(item)}
                    style={{ '--rp-i': idx } as React.CSSProperties}
                    className={`rp-card-cascade rp-hub-card group flex h-full w-full flex-col justify-between rounded-xl border p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2342] ${
                      item.accent === 'rose'
                        ? 'border-rose-200 bg-rose-50/40 hover:border-rose-400 hover:bg-rose-50'
                        : item.accent === 'emerald'
                        ? 'border-emerald-200/80 bg-emerald-50/30 hover:border-emerald-400 hover:bg-emerald-50/70'
                        : 'border-[#e2e8f0] bg-[#fcfdfe] hover:border-[#0073b7]/50 hover:bg-[#f4f9ff]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`rp-hub-icon-pill inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs ${item.iconClass}`}
                      >
                        <AccountHubIcon name={item.icon} className="h-5 w-5" />
                      </span>
                      <div className="flex items-center gap-1.5">
                        {locked && (
                          <span
                            title="Requiere iniciar sesión"
                            className="inline-flex items-center gap-1 rounded-md border border-[#cbd5e1] bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#475569]"
                          >
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>Cuenta</span>
                          </span>
                        )}
                        {showBadge && (
                          <span className="rounded-md bg-[#eef2f6] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#0f2342] tabular-nums">
                            {item.badgeCount}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex-1">
                      <h3 className="text-[14px] font-extrabold leading-snug text-[#06143d] group-hover:text-[#005a91]">
                        {item.label}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5c6f84]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center gap-1 text-[11px] font-extrabold text-[#0073b7]">
                      <span>{locked ? 'Iniciar sesión para entrar' : 'Abrir sección'}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
              {group.id === 'cuenta' && context.isAuthenticated && onLogout && (
                <button
                  type="button"
                  data-testid="account-hub-card-logout"
                  onClick={onLogout}
                  className="group flex h-full w-full flex-col justify-between rounded-xl border border-rose-200 bg-rose-50/40 p-4 text-left transition-all hover:border-rose-400 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dc2626] text-white shadow-xs">
                      <LogOut className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-3 flex-1">
                    <h3 className="text-[14px] font-extrabold leading-snug text-[#991b1b] group-hover:text-[#7f1d1d]">
                      Cerrar sesión
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#7f1d1d]/80">
                      Salir de tu cuenta actual en RastreaPisos de forma segura.
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-[11px] font-extrabold text-[#dc2626]">
                    <span>Salir de mi cuenta</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
