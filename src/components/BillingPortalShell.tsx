import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowLeft,
  Building,
  CheckCircle2,
  CreditCard,
  FileText,
  History,
  Home,
  Pencil,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  User,
  Wallet,
  X,
} from 'lucide-react';
import type { AppView, UserProfile } from '../types';
import { SectionHelpButton } from './SectionHelpButton';

export type BillingTabId = 'resumen' | 'monedero' | 'historial';

type SavedPaymentMethodType = 'tarjeta' | 'bizum' | 'transferencia';

interface SavedPaymentMethod {
  id: string;
  type: SavedPaymentMethodType;
  label: string;
  lastFour: string;
  isDefault: boolean;
  createdAt: string;
}

interface WalletLocalData {
  methods: SavedPaymentMethod[];
  shippingAddress: string;
}

function getWalletStorageKey(email?: string | null): string {
  const clean = (email || '').trim().toLowerCase() || 'guest';
  return `rastreapisos_wallet_v1:${clean}`;
}

function loadWalletData(email?: string | null): WalletLocalData {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { methods: [], shippingAddress: '' };
    }
    const raw = window.localStorage.getItem(getWalletStorageKey(email));
    if (!raw) return { methods: [], shippingAddress: '' };
    const parsed = JSON.parse(raw);
    return {
      methods: Array.isArray(parsed?.methods) ? parsed.methods : [],
      shippingAddress:
        typeof parsed?.shippingAddress === 'string' ? parsed.shippingAddress : '',
    };
  } catch {
    return { methods: [], shippingAddress: '' };
  }
}

function saveWalletData(email: string | null | undefined, data: WalletLocalData): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(getWalletStorageKey(email), JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

const METHOD_TYPE_META: Record<
  SavedPaymentMethodType,
  { label: string; placeholder: string; suffixLabel: string; Icon: typeof CreditCard }
> = {
  tarjeta: {
    label: 'Tarjeta bancaria (preferencia)',
    placeholder: 'Ej.: Tarjeta personal Visa',
    suffixLabel: 'Últimos 4 dígitos (opcional)',
    Icon: CreditCard,
  },
  bizum: {
    label: 'Bizum',
    placeholder: 'Ej.: Bizum principal',
    suffixLabel: 'Últimos 4 dígitos del móvil (opcional)',
    Icon: Smartphone,
  },
  transferencia: {
    label: 'Transferencia bancaria',
    placeholder: 'Ej.: Cuenta bancaria habitual',
    suffixLabel: 'Últimos 4 dígitos del IBAN (opcional)',
    Icon: Building,
  },
};

export interface BillingPortalShellProps {
  profile: UserProfile;
  ownerEmail: string;
  isPartnerRole: boolean;
  totalInvoicesCount: number;
  pendingCount: number;
  paidCount: number;
  pendingTotal: number;
  paidTotal: number;
  premiumDaysBadge?: ReactNode;
  onBackToSearch: () => void;
  onNavigateView?: (view: AppView) => void;
  onOpenHelp?: () => void;
  onNotify: (msg: string) => void;
  pendingCardsSection: ReactNode;
  historySection: ReactNode;
}

export function BillingPortalShell({
  profile,
  ownerEmail,
  isPartnerRole,
  totalInvoicesCount,
  pendingCount,
  paidCount,
  pendingTotal,
  paidTotal,
  premiumDaysBadge,
  onBackToSearch,
  onNavigateView,
  onOpenHelp,
  onNotify,
  pendingCardsSection,
  historySection,
}: BillingPortalShellProps) {
  const [activeTab, setActiveTab] = useState<BillingTabId>('resumen');
  const [wallet, setWallet] = useState<WalletLocalData>(() =>
    loadWalletData(profile.email || ownerEmail)
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [methodType, setMethodType] = useState<SavedPaymentMethodType>('tarjeta');
  const [methodLabel, setMethodLabel] = useState('');
  const [methodLastFour, setMethodLastFour] = useState('');
  const [editingShipping, setEditingShipping] = useState(false);
  const [shippingDraft, setShippingDraft] = useState(wallet.shippingAddress);

  const storageKeyEmail = profile.email || ownerEmail;
  const greetingName = (profile.displayName || '').trim();

  const persistWallet = (next: WalletLocalData) => {
    setWallet(next);
    saveWalletData(storageKeyEmail, next);
  };

  const handleAddMethod = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLastFour = methodLastFour.replace(/\D/g, '').slice(-4);
    const label =
      methodLabel.trim() ||
      (methodType === 'tarjeta'
        ? 'Tarjeta bancaria'
        : methodType === 'bizum'
        ? 'Bizum'
        : 'Transferencia bancaria');
    const newMethod: SavedPaymentMethod = {
      id: `pm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: methodType,
      label,
      lastFour: cleanLastFour,
      isDefault: wallet.methods.length === 0,
      createdAt: new Date().toISOString(),
    };
    persistWallet({
      ...wallet,
      methods: [...wallet.methods, newMethod],
    });
    setMethodLabel('');
    setMethodLastFour('');
    setShowAddForm(false);
    onNotify('Preferencia de método de pago añadida.');
  };

  const handleSetDefault = (id: string) => {
    persistWallet({
      ...wallet,
      methods: wallet.methods.map((m) => ({ ...m, isDefault: m.id === id })),
    });
    onNotify('Método de pago predeterminado actualizado.');
  };

  const handleDeleteMethod = (id: string) => {
    const remaining = wallet.methods.filter((m) => m.id !== id);
    if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    persistWallet({ ...wallet, methods: remaining });
    onNotify('Método de pago eliminado.');
  };

  const handleSaveShipping = () => {
    persistWallet({ ...wallet, shippingAddress: shippingDraft.trim() });
    setEditingShipping(false);
    onNotify('Dirección de envío actualizada.');
  };

  const navItems: Array<{ id: BillingTabId; label: string; Icon: typeof Home }> = [
    { id: 'resumen', label: 'Resumen', Icon: Home },
    { id: 'monedero', label: 'Monedero', Icon: Wallet },
    { id: 'historial', label: 'Historial', Icon: History },
  ];

  const sectionTitle = isPartnerRole ? 'Cobros' : 'Facturación';

  return (
    <div className="space-y-4" data-testid="billing-portal-shell">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          {!isPartnerRole && (
            <button
              type="button"
              onClick={onBackToSearch}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c6f84] hover:text-[#0f2342]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver al listado</span>
            </button>
          )}
          <span className="text-xs font-extrabold text-[#06143d]">{sectionTitle}</span>
          {onOpenHelp && (
            <SectionHelpButton
              tourId="cuenta"
              onClick={onOpenHelp}
              label={`Ver recorrido de ayuda para ${sectionTitle}`}
              compact
            />
          )}
          {premiumDaysBadge}
        </div>
      </div>

      {/* Main Split Portal Layout matching screenshot */}
      <div className="grid overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-sm md:grid-cols-[240px_1fr]">
        {/* Left Emerald Sidebar */}
        <aside className="flex flex-col justify-between bg-[#0b7a4b] p-5 text-white md:min-h-[520px]">
          <div className="space-y-6">
            {/* Brand badge */}
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-[#0b7a4b] shadow-xs">
                RP
              </span>
              <div className="leading-tight">
                <p className="font-display text-sm font-extrabold tracking-tight text-white">
                  RastreaPisos
                </p>
                <p className="text-[11px] font-medium text-emerald-100">
                  {sectionTitle}
                </p>
              </div>
            </div>

            {/* Navigation items */}
            <nav aria-label={`Navegación de ${sectionTitle}`} className="flex gap-1.5 md:flex-col">
              {navItems.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`billing-tab-${id}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setActiveTab(id)}
                    className={`flex flex-1 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-bold transition-colors md:flex-none md:text-sm ${
                      active
                        ? 'bg-white/20 text-white shadow-xs'
                        : 'text-emerald-50/90 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar footer */}
          <div className="mt-6 hidden space-y-3 border-t border-white/20 pt-4 md:block">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/10">
                <User className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
              <span className="truncate text-xs font-semibold text-white">
                {storageKeyEmail}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-emerald-100">
              <span>Pago seguro</span>
              {onNavigateView && (
                <button
                  type="button"
                  onClick={() => onNavigateView('perfil')}
                  className="hover:text-white hover:underline"
                >
                  Privacidad
                </button>
              )}
              {onNavigateView && (
                <button
                  type="button"
                  onClick={() => onNavigateView('tickets')}
                  className="hover:text-white hover:underline"
                >
                  Soporte
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Right Main Content */}
        <div className="p-5 sm:p-8">
          {/* TAB: RESUMEN */}
          {activeTab === 'resumen' && (
            <div className="space-y-6" data-testid="billing-panel-resumen">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#06143d] sm:text-3xl">
                  {greetingName ? `Hola: ${greetingName}` : 'Hola:'}
                </h1>
                <p className="mt-1 text-xs text-[#5c6f84]">
                  {isPartnerRole
                    ? 'Resumen de tus cobros y estado actual de tu cuenta.'
                    : 'Resumen de tus facturas pendientes y actividad de facturación.'}
                </p>
              </div>

              {/* Facturas pendientes header + link */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-base font-extrabold text-[#06143d]">
                    {isPartnerRole ? 'Cobros pendientes' : 'Facturas pendientes'}
                  </h2>
                  <button
                    type="button"
                    data-testid="billing-go-history-link"
                    onClick={() => setActiveTab('historial')}
                    className="text-xs font-bold text-[#0f2342] underline underline-offset-2 hover:text-[#0b7a4b]"
                  >
                    {isPartnerRole ? 'Ver historial de cobros' : 'Ver historial de facturas'}
                  </button>
                </div>

                {pendingCount === 0 ? (
                  <div className="flex items-center gap-4 rounded-xl border border-[#dce3ec] bg-white px-5 py-6">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f1f5f9] text-[#475569]">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#06143d]">
                        Estás al día.
                      </p>
                      <p className="text-xs text-[#64748b]">
                        {isPartnerRole
                          ? 'No hay cobros pendientes.'
                          : 'No hay facturas pendientes.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">{pendingCardsSection}</div>
                )}
              </section>

              {/* Compact summary strip */}
              <section className="grid gap-3 pt-2 sm:grid-cols-3">
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
                    {isPartnerRole ? 'Pendiente de cobro' : 'Pendiente de abonar'}
                  </p>
                  <p className="mt-1 font-display text-xl font-extrabold text-[#b45309] tabular-nums">
                    {pendingTotal.toFixed(2)} €
                  </p>
                </div>
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
                    {isPartnerRole ? 'Total cobrado' : 'Total abonado'}
                  </p>
                  <p className="mt-1 font-display text-xl font-extrabold text-[#0b7a4b] tabular-nums">
                    {paidTotal.toFixed(2)} €
                  </p>
                </div>
                <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <p className="text-[11px] font-bold tracking-wide text-[#64748b] uppercase">
                    {isPartnerRole ? 'Cobros registrados' : 'Facturas emitidas'}
                  </p>
                  <p className="mt-1 font-display text-xl font-extrabold text-[#06143d] tabular-nums">
                    {totalInvoicesCount}
                  </p>
                </div>
              </section>

              {/* Quick actions */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('monedero')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfd6df] bg-white px-3.5 text-xs font-bold text-[#0f2342] hover:bg-[#f8fafc]"
                >
                  <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ir a Monedero</span>
                </button>
                {onNavigateView && (
                  <button
                    type="button"
                    onClick={() => onNavigateView('tienda')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3.5 text-xs font-bold text-white hover:bg-[#0e935b]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ir a la Tienda</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB: MONEDERO */}
          {activeTab === 'monedero' && (
            <div className="space-y-8" data-testid="billing-panel-monedero">
              <h1 className="font-display text-2xl font-extrabold text-[#06143d] sm:text-3xl">
                Monedero
              </h1>

              {/* Métodos de pago */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-base font-extrabold text-[#06143d]">
                    Métodos de pago
                  </h2>
                  <button
                    type="button"
                    data-testid="wallet-add-method-btn"
                    onClick={() => setShowAddForm((prev) => !prev)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#0e935b]"
                  >
                    {showAddForm ? (
                      <>
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cerrar</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Añade un método de pago</span>
                      </>
                    )}
                  </button>
                </div>

                {showAddForm && (
                  <form
                    onSubmit={handleAddMethod}
                    className="space-y-3 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-4"
                  >
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                          Tipo
                        </label>
                        <select
                          value={methodType}
                          onChange={(e) =>
                            setMethodType(e.target.value as SavedPaymentMethodType)
                          }
                          className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs text-[#0f2342]"
                        >
                          <option value="tarjeta">Tarjeta bancaria</option>
                          <option value="bizum">Bizum</option>
                          <option value="transferencia">Transferencia bancaria</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                          Alias identificador
                        </label>
                        <input
                          type="text"
                          value={methodLabel}
                          onChange={(e) => setMethodLabel(e.target.value)}
                          placeholder={METHOD_TYPE_META[methodType].placeholder}
                          className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs text-[#0f2342]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0f2342]">
                          {METHOD_TYPE_META[methodType].suffixLabel}
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={methodLastFour}
                          onChange={(e) =>
                            setMethodLastFour(e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                          placeholder="Ej.: 4242"
                          className="h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs text-[#0f2342]"
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-[#475569]">
                      Por seguridad no solicitamos ni almacenamos números completos de tarjeta ni códigos CVV. El pago real se completa siempre al abonar una factura o pedido.
                    </p>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="h-8 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#475569]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        data-testid="wallet-save-method-btn"
                        className="h-8 rounded-lg bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#0e935b]"
                      >
                        Guardar preferencia
                      </button>
                    </div>
                  </form>
                )}

                {wallet.methods.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc]/60 px-6 py-10 text-center">
                    <p className="text-sm font-extrabold text-[#06143d]">
                      No hay métodos de pago
                    </p>
                    <p className="mt-1 text-xs text-[#64748b]">
                      Añade un método de pago para empezar.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {wallet.methods.map((m) => {
                      const meta = METHOD_TYPE_META[m.type];
                      const Icon = meta.Icon;
                      return (
                        <div
                          key={m.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce3ec] bg-white px-4 py-3"
                        >
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9] text-[#0f2342]">
                              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#06143d] sm:text-sm">
                                <span>{m.label}</span>
                                {m.lastFour && (
                                  <span className="font-mono text-xs text-[#64748b]">
                                    •••• {m.lastFour}
                                  </span>
                                )}
                                {m.isDefault && (
                                  <span className="inline-flex items-center gap-1 rounded bg-[#ecfdf5] px-2 py-0.5 text-[10px] font-bold text-[#0b7a4b]">
                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                    Predeterminado
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#64748b]">{meta.label}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {!m.isDefault && (
                              <button
                                type="button"
                                onClick={() => handleSetDefault(m.id)}
                                className="h-8 rounded-lg border border-[#cfd6df] bg-white px-2.5 text-[11px] font-bold text-[#0f2342] hover:bg-[#f8fafc]"
                              >
                                Usar por defecto
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`Eliminar ${m.label}`}
                              onClick={() => handleDeleteMethod(m.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#fecaca] text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Perfil de facturación */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-base font-extrabold text-[#06143d]">
                    Perfil de facturación
                  </h2>
                  {onNavigateView && (
                    <button
                      type="button"
                      data-testid="wallet-edit-profile-btn"
                      onClick={() => onNavigateView('perfil')}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#f1f5f9] px-3.5 text-xs font-bold text-[#0f2342] hover:bg-[#e2e8f0]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Editar perfil</span>
                    </button>
                  )}
                </div>

                <div className="divide-y divide-[#eef2f6] rounded-xl border border-[#dce3ec] bg-white">
                  <div className="px-4 py-3.5">
                    <p className="text-xs font-extrabold text-[#06143d]">
                      Datos personales
                    </p>
                    <p className="mt-0.5 text-xs text-[#5c6f84]">
                      {profile.displayName ? `${profile.displayName} · ` : ''}
                      {storageKeyEmail}
                      {profile.phone ? ` · ${profile.phone}` : ''}
                    </p>
                  </div>

                  <div className="px-4 py-3.5">
                    <p className="text-xs font-extrabold text-[#06143d]">
                      Dirección de facturación
                    </p>
                    <p className="mt-0.5 text-xs text-[#5c6f84]">
                      {profile.billingAddress?.trim() || 'Sin dirección de facturación'}
                    </p>
                  </div>

                  <div className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-[#06143d]">
                        Dirección de envío
                      </p>
                      {!editingShipping && (
                        <button
                          type="button"
                          onClick={() => {
                            setShippingDraft(wallet.shippingAddress);
                            setEditingShipping(true);
                          }}
                          className="text-[11px] font-bold text-[#0b7a4b] hover:underline"
                        >
                          {wallet.shippingAddress ? 'Cambiar' : 'Añadir'}
                        </button>
                      )}
                    </div>
                    {editingShipping ? (
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={shippingDraft}
                          onChange={(e) => setShippingDraft(e.target.value)}
                          placeholder="Calle, número, código postal y ciudad"
                          className="h-9 flex-1 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs text-[#0f2342]"
                        />
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={handleSaveShipping}
                            className="h-9 rounded-lg bg-[#0b7a4b] px-3 text-xs font-bold text-white"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingShipping(false)}
                            className="h-9 rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-bold text-[#475569]"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-0.5 text-xs text-[#5c6f84]">
                        {wallet.shippingAddress || 'Sin dirección de envío'}
                      </p>
                    )}
                  </div>

                  <div className="px-4 py-3.5">
                    <p className="text-xs font-extrabold text-[#06143d]">
                      ID fiscal
                    </p>
                    <p className="mt-0.5 text-xs text-[#5c6f84]">
                      {profile.taxId?.trim() || 'Sin ID fiscal'}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB: HISTORIAL */}
          {activeTab === 'historial' && (
            <div className="space-y-5" data-testid="billing-panel-historial">
              <div>
                <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-[#06143d] sm:text-3xl">
                  <span>Historial</span>
                  {totalInvoicesCount > 0 && (
                    <span className="rounded bg-[#eef2f6] px-2 py-0.5 font-mono text-sm font-bold text-[#475569] tabular-nums">
                      {totalInvoicesCount}
                    </span>
                  )}
                </h1>
                {totalInvoicesCount > 0 && (
                  <p className="mt-1 text-xs text-[#5c6f84]">
                    {paidCount} {paidCount === 1 ? 'abonada' : 'abonadas'} · {pendingCount}{' '}
                    {pendingCount === 1 ? 'pendiente' : 'pendientes'}
                  </p>
                )}
              </div>

              {totalInvoicesCount === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-[#dce3ec] bg-white px-6 py-10 text-center">
                  <p className="text-sm font-extrabold text-[#06143d]">
                    Aún no hay historial
                  </p>
                  <p className="mt-1 text-xs text-[#64748b]">
                    {isPartnerRole
                      ? 'Tus cobros anteriores y actuales aparecerán aquí.'
                      : 'Tus facturas anteriores y actuales aparecerán aquí.'}
                  </p>
                </div>
              ) : (
                <>
                  {pendingCount > 0 && pendingCardsSection}
                  {historySection}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
