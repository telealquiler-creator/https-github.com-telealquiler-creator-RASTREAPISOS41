import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  BellRing,
  Check,
  Eye,
  EyeOff,
  FileSignature,
  Handshake,
  Loader2,
  X,
} from 'lucide-react';
import { GoogleIcon } from './GoogleIcon';
import { LegalDocumentId } from '../lib/legal';
import { LegalDialog } from './LegalDialog';

export type AuthModalMode = 'login' | 'register';

interface AuthModalProps {
  open: boolean;
  mode: AuthModalMode;
  onModeChange: (mode: AuthModalMode) => void;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onCancelGoogleSignIn: () => void;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (
    displayName: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<void>;
  onResetPassword?: (email: string) => Promise<void>;
  isBusy: boolean;
  errorMessage: string | null;
  onClearError: () => void;
}

export function AuthModal({
  open,
  mode,
  onModeChange,
  onClose,
  onGoogleSignIn,
  onCancelGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResetPassword,
  isBusy,
  errorMessage,
  onClearError,
}: AuthModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedGoogleTerms, setAcceptedGoogleTerms] = useState(false);
  const [acceptedRegisterTerms, setAcceptedRegisterTerms] = useState(false);
  const [termsHighlight, setTermsHighlight] = useState(false);
  const [createHighlight, setCreateHighlight] = useState(false);
  const [localValidation, setLocalValidation] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [openingGoogle, setOpeningGoogle] = useState(false);
  const [legalDialog, setLegalDialog] = useState<LegalDocumentId | null>(null);
  const [fitScale, setFitScale] = useState(1);

  const errorRef = useRef<HTMLDivElement>(null);
  const termsRef = useRef<HTMLLabelElement>(null);
  const modalCardRef = useRef<HTMLDivElement>(null);
  const modalInnerRef = useRef<HTMLDivElement>(null);
  const createSectionRef = useRef<HTMLDivElement>(null);
  const createButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setLocalValidation(null);
    setResetSuccess(null);
    setIsSendingReset(false);
    setTermsHighlight(false);
    setCreateHighlight(false);
    setOpeningGoogle(false);
    setShowPassword(false);
  }, [mode, open]);

  useEffect(() => {
    if (!createHighlight) return;
    const t = window.setTimeout(() => setCreateHighlight(false), 1800);
    return () => window.clearTimeout(t);
  }, [createHighlight]);

  const shownError = localValidation || errorMessage;

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open || legalDialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, legalDialog, onClose]);

  const hasPasswordBar = mode === 'register' && password.length > 0;
  const isGoogleBusyForFit = isBusy && openingGoogle;

  useLayoutEffect(() => {
    if (!open) return;

    const computeScale = () => {
      const inner = modalInnerRef.current;
      if (!inner) return;
      const vv = typeof window !== 'undefined' ? window.visualViewport : null;
      const vw = vv?.width ?? window.innerWidth;
      const vh = vv?.height ?? window.innerHeight;
      const pad = vh < 560 || vw < 420 ? 12 : 20;
      const availW = Math.max(220, vw - pad);
      const availH = Math.max(220, vh - pad);

      // Measure unscaled natural dimensions (inner content + 6px bar + 2px border)
      const naturalH = Math.max(
        inner.scrollHeight + 8,
        modalCardRef.current ? modalCardRef.current.scrollHeight : 0
      );
      const naturalW = inner.offsetWidth + 2;
      if (naturalH <= 0 || naturalW <= 0) return;

      const scaleY = availH / naturalH;
      const scaleX = availW / naturalW;
      const raw = Math.min(1, scaleY, scaleX);
      const next = Math.max(0.35, Math.floor(raw * 1000) / 1000);
      setFitScale((prev) => (Math.abs(prev - next) < 0.005 ? prev : next));
    };

    computeScale();
    const raf = window.requestAnimationFrame(computeScale);
    const t = window.setTimeout(computeScale, 80);

    window.addEventListener('resize', computeScale);
    window.addEventListener('orientationchange', computeScale);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', computeScale);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && modalInnerRef.current) {
      observer = new ResizeObserver(computeScale);
      observer.observe(modalInnerRef.current);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener('resize', computeScale);
      window.removeEventListener('orientationchange', computeScale);
      vv?.removeEventListener('resize', computeScale);
      observer?.disconnect();
    };
  }, [open, mode, shownError, resetSuccess, isGoogleBusyForFit, hasPasswordBar]);

  if (!open) return null;

  const handleAnchorToCreate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setCreateHighlight(true);
    window.setTimeout(() => createButtonRef.current?.focus({ preventScroll: true }), 120);
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalValidation(null);
    setTermsHighlight(false);
    await onEmailSignIn(email, password);
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalValidation(null);
    if (!acceptedRegisterTerms) {
      setTermsHighlight(true);
      setLocalValidation(
        'Primero marca la casilla "Acepto la privacidad y las condiciones" para crear tu cuenta.'
      );
      return;
    }
    setTermsHighlight(false);
    await onEmailSignUp(name, email, phone, password);
  };

  const handleGoogleClick = async () => {
    setLocalValidation(null);
    onClearError();
    setTermsHighlight(false);
    setAcceptedGoogleTerms(true);
    setAcceptedRegisterTerms(true);
    setOpeningGoogle(true);
    try {
      await onGoogleSignIn();
    } finally {
      setOpeningGoogle(false);
    }
  };

  const isGoogleBusy = isBusy && openingGoogle;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordScore =
    password.length === 0
      ? 0
      : password.length < 6
      ? 1
      : password.length < 10
      ? 2
      : 3;

  const renderPumWord = (text: string) => (
    <span className="relative inline-block pl-1 pr-0.5">
      <span aria-hidden="true" className="rp-pum-ring" />
      <span
        aria-hidden="true"
        className="rp-auth-spark -top-1 left-2"
        style={{ ['--tx' as string]: '-18px', ['--ty' as string]: '-16px' }}
      />
      <span
        aria-hidden="true"
        className="rp-auth-spark top-0 right-1 bg-[#fbbf24]"
        style={{ ['--tx' as string]: '20px', ['--ty' as string]: '-14px' }}
      />
      <span
        aria-hidden="true"
        className="rp-auth-spark right-4 -bottom-1 bg-[#ff4d36]"
        style={{ ['--tx' as string]: '14px', ['--ty' as string]: '12px' }}
      />
      <span className="rp-pum-word">{text}</span>
      <span
        aria-hidden="true"
        className="rp-underline-draw absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-[#ff4d36] via-[#ff7a00] to-[#fbbf24]"
      />
    </span>
  );

  return (
    <>
      <div
        className="rp-auth-backdrop fixed inset-0 z-[130] flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#06143d]/55 p-1.5 backdrop-blur-[4px] sm:p-2.5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-heading"
        onClick={onClose}
      >
        <div
          className="flex items-center justify-center transition-transform duration-150 ease-out"
          style={{
            transform: fitScale < 0.999 ? `scale(${fitScale})` : undefined,
            transformOrigin: 'center center',
          }}
        >
          <div
            ref={modalCardRef}
            className="rp-auth-pop relative w-[min(580px,calc(100%-8px))] max-w-[580px] overflow-hidden rounded-2xl border border-[#ffd8c7] bg-white shadow-[0_32px_80px_-20px_rgba(6,20,61,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top animated energy ribbon */}
            <div
              aria-hidden="true"
              className="rp-auth-energy-bar pointer-events-none relative z-20 h-1.5 w-full"
            />

            {/* Soft ambient warm orange/blue depth orbs */}
            <div
              aria-hidden="true"
              className="rp-auth-orb pointer-events-none absolute -top-20 -right-16 h-52 w-52 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,122,0,0.22) 0%, rgba(255,122,0,0) 70%)',
              }}
            />
            <div
              aria-hidden="true"
              className="rp-auth-orb rp-auth-orb-alt pointer-events-none absolute -bottom-24 -left-16 h-52 w-52 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(28,126,214,0.18) 0%, rgba(28,126,214,0) 70%)',
              }}
            />

            <div ref={modalInnerRef} className="relative z-10 p-3.5 sm:px-6 sm:py-4">
          {/* Top row: Official Logo + Close button */}
          <div className="mb-2.5 flex items-center justify-between gap-4">
            <img
              src="/assets/aistudio/image_99db041c.png"
              alt="RastreaPisos"
              className="h-7 w-auto object-contain sm:h-8"
            />
            <button
              type="button"
              data-testid="auth-modal-close-btn"
              onClick={(e) => {
                e.stopPropagation();
                setLegalDialog(null);
                onClearError();
                onClose();
              }}
              aria-label="Cerrar"
              className="group pointer-events-auto relative z-30 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#e2e8f0] bg-white text-[#0f2342] transition-colors duration-150 hover:border-[#ff5a1f] hover:bg-[#fff4ee] hover:text-[#ff5a1f]"
            >
              <X className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:rotate-90" />
            </button>
          </div>

          {/* Animated sliding mode switcher */}
          <div
            role="tablist"
            aria-label="Cambiar entre entrar y crear cuenta"
            className="relative mb-3 grid grid-cols-2 rounded-xl bg-[#f1f5f9] p-1"
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] shadow-[0_6px_18px_-6px_rgba(255,77,54,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                mode === 'register' ? 'translate-x-full' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              role="tab"
              data-testid="auth-tab-login"
              aria-selected={mode === 'login'}
              onClick={() => {
                onClearError();
                onModeChange('login');
              }}
              className={`relative z-10 h-8 rounded-lg text-xs font-extrabold transition-colors duration-200 sm:text-sm ${
                mode === 'login'
                  ? 'text-white'
                  : 'text-[#475569] hover:text-[#06143d]'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              data-testid="auth-tab-register"
              aria-selected={mode === 'register'}
              onClick={() => {
                onClearError();
                onModeChange('register');
              }}
              className={`relative z-10 h-8 rounded-lg text-xs font-extrabold transition-colors duration-200 sm:text-sm ${
                mode === 'register'
                  ? 'text-white'
                  : 'text-[#475569] hover:text-[#06143d]'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {mode === 'login' ? (
            <div key="auth-login-pane" className="rp-auth-tab-pane space-y-2.5">
            {/* Heading + quick anchor jump to "Crear cuenta" */}
            <div>
              <h2
                id="auth-modal-heading"
                className="font-display text-xl font-extrabold leading-tight tracking-tight text-[#06143d] sm:text-[23px]"
              >
                Entra en {renderPumWord('RASTREA PISOS')}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748b]">
                <span>Correo y contraseña. Sin registro por WhatsApp.</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <a
                  href="#crear-cuenta"
                  onClick={handleAnchorToCreate}
                  className="inline-flex items-center gap-1 font-bold text-[#ff5a1f] underline-offset-2 hover:underline"
                >
                  <span>¿Primera vez? Ir a crear cuenta</span>
                  <ArrowDown className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Login form */}
            <form onSubmit={handleLoginSubmit} className="space-y-2">
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                <div>
                  <label
                    htmlFor="rp-login-email"
                    className="mb-0.5 block text-xs font-semibold text-[#0f2342]"
                  >
                    Tu correo preferido
                  </label>
                  <div className="relative">
                    <input
                      id="rp-login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@correo.com"
                      className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white pl-3 pr-9 text-sm text-[#0f2342] placeholder:text-[#9aa7b6] focus:outline-none"
                    />
                    {isEmailValid && (
                      <span
                        aria-hidden="true"
                        className="rp-pop-check absolute top-1/2 right-2.5 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-500 text-white"
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rp-login-password"
                    className="mb-0.5 block text-xs font-semibold text-[#0f2342]"
                  >
                    Contraseña
                  </label>
                  <div className="relative">
                    <input
                      id="rp-login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Tu contraseña"
                      className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white pl-3 pr-10 text-sm text-[#0f2342] placeholder:text-[#9aa7b6] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                      title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                      className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#64748b] transition-colors hover:text-[#ff5a1f]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <button
                  type="submit"
                  disabled={isBusy}
                  className="rp-cta-shine rp-tactile-btn h-9 rounded-lg bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] px-5 text-sm font-extrabold text-white shadow-[0_8px_20px_-8px_rgba(255,90,31,0.65)] disabled:opacity-60"
                >
                  {isBusy && !openingGoogle ? 'Entrando...' : 'Iniciar sesión'}
                </button>
                {onResetPassword && (
                  <button
                    type="button"
                    disabled={isBusy || isSendingReset}
                    onClick={() => {
                      const cleanEmail = email.trim();
                      setResetSuccess(null);
                      setLocalValidation(null);
                      onClearError();
                      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
                        setLocalValidation(
                          'Escribe primero tu correo arriba para enviarte el enlace de cambio de clave.'
                        );
                        return;
                      }
                      setIsSendingReset(true);
                      void onResetPassword(cleanEmail)
                        .then(() => {
                          setResetSuccess(
                            `Te hemos enviado un correo a ${cleanEmail} para restaurar tu clave. Revisa también Spam.`
                          );
                        })
                        .catch((err) => {
                          setLocalValidation(
                            err instanceof Error && err.message
                              ? err.message
                              : 'No se pudo enviar el correo para restaurar la clave.'
                          );
                        })
                        .finally(() => {
                          setIsSendingReset(false);
                        });
                    }}
                    className="text-xs font-bold text-[#0f2342] underline underline-offset-2 transition-colors hover:text-[#ff4d36] disabled:opacity-60"
                  >
                    {isSendingReset
                      ? 'Enviando correo...'
                      : '¿Has olvidado tu clave? Restablecer por correo'}
                  </button>
                )}
              </div>
              {resetSuccess && (
                <div
                  role="status"
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-emerald-800"
                >
                  {resetSuccess}
                </div>
              )}
            </form>

            {/* Google quick sign-in */}
            <div className="space-y-1.5 border-t border-[#e6ecf2] pt-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleGoogleClick()}
                  disabled={isBusy}
                  className="rp-tactile-btn inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cfd6df] bg-white px-3.5 text-sm font-semibold text-[#0f2342] shadow-xs hover:border-[#06143d]/40 hover:bg-[#f8fafc] disabled:opacity-60"
                >
                  {isGoogleBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#0f2342]" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>
                    {isGoogleBusy
                      ? 'Abriendo Google...'
                      : 'Continuar con Google'}
                  </span>
                </button>
                <span className="text-xs text-[#64748b]">
                  Acceso directo con tu cuenta de Google.
                </span>
              </div>

              <p className="text-[10.5px] leading-snug text-[#64748b]">
                Al continuar con Google aceptas las{' '}
                <button
                  type="button"
                  onClick={() => setLegalDialog('condiciones')}
                  className="font-semibold text-[#ff4d36] hover:underline"
                >
                  condiciones legales
                </button>
                , la{' '}
                <button
                  type="button"
                  onClick={() => setLegalDialog('privacidad')}
                  className="font-semibold text-[#ff4d36] hover:underline"
                >
                  política de privacidad
                </button>
                , la{' '}
                <button
                  type="button"
                  onClick={() => setLegalDialog('cookies')}
                  className="font-semibold text-[#ff4d36] hover:underline"
                >
                  política de cookies
                </button>{' '}
                y la{' '}
                <button
                  type="button"
                  onClick={() => setLegalDialog('devoluciones')}
                  className="font-semibold text-[#ff4d36] hover:underline"
                >
                  política de devoluciones
                </button>
                .
              </p>

              {isGoogleBusy && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                  <p>
                    Completa el acceso en la ventana de Google. Si aparece{' '}
                    <strong>Error 403: access_denied</strong>, la app sigue en
                    modo Pruebas en Google Cloud: añade tu correo como usuario
                    de prueba o publica la app, o entra ahora con correo y
                    contraseña.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOpeningGoogle(false);
                      onCancelGoogleSignIn();
                    }}
                    className="mt-1.5 font-bold text-[#b45309] underline underline-offset-2 hover:text-[#78350f]"
                  >
                    Cancelar espera y reintentar
                  </button>
                </div>
              )}
            </div>

            {shownError && (
              <div
                ref={errorRef}
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-red-700"
              >
                {shownError}
              </div>
            )}

            {/* Anchored "#crear-cuenta" block always visible and crystal clear */}
            <div
              id="crear-cuenta"
              ref={createSectionRef}
              className={`scroll-mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 transition-all duration-200 ${
                createHighlight
                  ? 'rp-create-highlight border-[#ff5a1f] bg-[#fff4ee] ring-2 ring-[#ff5a1f]/40'
                  : 'border-[#ffe0d3] bg-gradient-to-br from-[#fff8f5] to-[#f8fafc]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-extrabold leading-tight tracking-tight text-[#06143d] sm:text-lg">
                  ¿No tienes <span className="rp-orange-word">cuenta</span>? ¡Créala y entra!
                </p>
                <p className="mt-0.5 text-[11px] text-[#5c6f84]">
                  Guarda tus listas privadas en menos de un minuto.
                </p>
              </div>
              <button
                ref={createButtonRef}
                type="button"
                onClick={() => {
                  onClearError();
                  onModeChange('register');
                }}
                className="rp-tactile-btn h-9 shrink-0 whitespace-nowrap rounded-lg border-2 border-[#06143d] bg-white px-4 text-xs font-bold text-[#06143d] hover:border-[#ff5a1f] hover:bg-[#ff5a1f] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4d36] sm:text-sm"
              >
                Crear una cuenta
              </button>
            </div>
          </div>
        ) : (
          <div key="auth-register-pane" className="rp-auth-tab-pane space-y-2.5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="auth-modal-heading"
                  className="font-display text-xl font-extrabold leading-tight tracking-tight text-[#06143d] sm:text-[23px]"
                >
                  Crea tu {renderPumWord('cuenta')}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    onClearError();
                    onModeChange('login');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5c6f84] transition-colors hover:text-[#ff5a1f]"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span>Volver a entrar</span>
                </button>
              </div>
              <p className="mt-0.5 text-xs text-[#64748b]">
                Correo y contraseña. Sin registro por WhatsApp.
              </p>

              {/* Staggered welcome perks */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-[#f1f5f9] pt-1.5 text-[11px] font-semibold text-[#334155]">
                <span
                  className="rp-auth-perk inline-flex items-center gap-1"
                  style={{ ['--rp-i' as string]: 0 }}
                >
                  <BellRing className="h-3 w-3 text-[#ff5a1f]" aria-hidden="true" />
                  <span>Alertas al instante</span>
                </span>
                <span
                  className="rp-auth-perk inline-flex items-center gap-1"
                  style={{ ['--rp-i' as string]: 1 }}
                >
                  <Handshake className="h-3 w-3 text-[#1c7ed6]" aria-hidden="true" />
                  <span>Directo al propietario</span>
                </span>
                <span
                  className="rp-auth-perk inline-flex items-center gap-1"
                  style={{ ['--rp-i' as string]: 2 }}
                >
                  <FileSignature className="h-3 w-3 text-[#0b7a4b]" aria-hidden="true" />
                  <span>Contratos 2026/27</span>
                </span>
              </div>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-2">
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                <div>
                  <label
                    htmlFor="rp-reg-name"
                    className="mb-0.5 block text-xs font-semibold text-[#0f2342]"
                  >
                    Nombre
                  </label>
                  <input
                    id="rp-reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-3 text-sm text-[#0f2342] placeholder:text-[#9aa7b6] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rp-reg-phone"
                    className="mb-0.5 block text-xs font-semibold text-[#0f2342]"
                  >
                    Teléfono
                  </label>
                  <input
                    id="rp-reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="600 000 000"
                    className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-3 text-sm text-[#0f2342] placeholder:text-[#9aa7b6] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rp-reg-email"
                    className="mb-0.5 block text-xs font-semibold text-[#0f2342]"
                  >
                    Tu correo preferido
                  </label>
                  <div className="relative">
                    <input
                      id="rp-reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@correo.com"
                      className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white pl-3 pr-9 text-sm text-[#0f2342] placeholder:text-[#9aa7b6] focus:outline-none"
                    />
                    {isEmailValid && (
                      <span
                        aria-hidden="true"
                        className="rp-pop-check absolute top-1/2 right-2.5 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-500 text-white"
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rp-reg-password"
                    className="mb-0.5 block text-xs font-semibold text-[#0f2342]"
                  >
                    Contraseña
                  </label>
                  <div className="relative">
                    <input
                      id="rp-reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="rp-auth-input h-9 w-full rounded-lg border border-[#d6dee8] bg-white pl-3 pr-10 text-sm text-[#0f2342] placeholder:text-[#9aa7b6] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                      title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                      className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#64748b] transition-colors hover:text-[#ff5a1f]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {password.length > 0 && (
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#e2e8f0]">
                        <div
                          className={`h-full transition-all duration-300 ${
                            passwordScore === 1
                              ? 'w-1/3 bg-[#ff5a1f]'
                              : passwordScore === 2
                              ? 'w-2/3 bg-amber-500'
                              : 'w-full bg-emerald-500'
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[10.5px] font-bold ${
                          passwordScore === 1
                            ? 'text-[#ff5a1f]'
                            : passwordScore === 2
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                        }`}
                      >
                        {passwordScore === 1
                          ? 'Corta'
                          : passwordScore === 2
                          ? 'Correcta'
                          : 'Fuerte'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <label
                ref={termsRef}
                className={`-ml-1 flex cursor-pointer items-start gap-2 rounded-lg p-1 text-[11px] leading-snug text-[#0f2342] transition-colors ${
                  termsHighlight
                    ? 'bg-red-50 ring-2 ring-[#ff4d36]'
                    : 'hover:bg-[#f8fafc]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={acceptedRegisterTerms}
                  onChange={(e) => {
                    setAcceptedRegisterTerms(e.target.checked);
                    if (e.target.checked) {
                      setTermsHighlight(false);
                      setLocalValidation(null);
                    }
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#b8c4d4] accent-[#ff4d36]"
                />
                <span>
                  Acepto las{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setLegalDialog('condiciones');
                    }}
                    className="font-semibold text-[#ff4d36] hover:underline"
                  >
                    condiciones legales
                  </button>
                  , la{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setLegalDialog('privacidad');
                    }}
                    className="font-semibold text-[#ff4d36] hover:underline"
                  >
                    política de privacidad
                  </button>
                  , la{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setLegalDialog('cookies');
                    }}
                    className="font-semibold text-[#ff4d36] hover:underline"
                  >
                    política de cookies
                  </button>{' '}
                  y la{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setLegalDialog('devoluciones');
                    }}
                    className="font-semibold text-[#ff4d36] hover:underline"
                  >
                    política de devoluciones
                  </button>
                  .
                </span>
              </label>

              <div className="space-y-1.5 border-t border-[#e6ecf2] pt-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="rp-cta-shine rp-tactile-btn h-9 rounded-lg bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] px-5 text-sm font-extrabold text-white shadow-[0_8px_20px_-8px_rgba(255,90,31,0.65)] disabled:opacity-60"
                  >
                    {isBusy && !openingGoogle
                      ? 'Creando...'
                      : 'Crear cuenta y probar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleGoogleClick()}
                    disabled={isBusy}
                    className="rp-tactile-btn inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#cfd6df] bg-white px-3.5 text-sm font-semibold text-[#0f2342] shadow-xs hover:border-[#06143d]/40 hover:bg-[#f8fafc] disabled:opacity-60"
                  >
                    {isGoogleBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#0f2342]" />
                    ) : (
                      <GoogleIcon />
                    )}
                    <span>
                      {isGoogleBusy
                        ? 'Abriendo Google...'
                        : 'Crear cuenta con Google'}
                    </span>
                  </button>
                </div>
                <p className="text-[10.5px] leading-snug text-[#64748b]">
                  Al continuar con Google aceptas la{' '}
                  <button
                    type="button"
                    onClick={() => setLegalDialog('privacidad')}
                    className="font-semibold text-[#ff4d36] hover:underline"
                  >
                    privacidad
                  </button>{' '}
                  y{' '}
                  <button
                    type="button"
                    onClick={() => setLegalDialog('condiciones')}
                    className="font-semibold text-[#ff4d36] hover:underline"
                  >
                    condiciones
                  </button>
                  .
                </p>

                {isGoogleBusy && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                    <p>
                      Completa el acceso en la ventana de Google. Si aparece{' '}
                      <strong>Error 403: access_denied</strong>, la app sigue en
                      modo Pruebas en Google Cloud: añade tu correo como usuario
                      de prueba o publica la app, o regístrate ahora con correo
                      y contraseña arriba.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setOpeningGoogle(false);
                        onCancelGoogleSignIn();
                      }}
                      className="mt-1.5 font-bold text-[#b45309] underline underline-offset-2 hover:text-[#78350f]"
                    >
                      Cancelar espera y reintentar
                    </button>
                  </div>
                )}
              </div>

              {shownError && (
                <div
                  ref={errorRef}
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-red-700"
                >
                  {shownError}
                </div>
              )}
            </form>
          </div>
        )}

            </div>
          </div>
        </div>
      </div>

      <LegalDialog
        documentId={legalDialog}
        onClose={() => setLegalDialog(null)}
      />
    </>
  );
}
