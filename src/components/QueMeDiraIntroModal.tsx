import { useEffect } from 'react';
import {
  CheckCircle2,
  Coins,
  EyeOff,
  Lock,
  Save,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { extractFirstName } from '../lib/whatsappTemplates';

interface QueMeDiraIntroModalProps {
  open: boolean;
  mode: 'rules' | 'promo';
  availableRas: number;
  planLabel: string;
  userDisplayName?: string;
  onConfirmActivate: () => void;
  onClose: () => void;
  onNeverShowAgain: () => void;
  onOpenFullGame?: () => void;
}

export function QueMeDiraIntroModal({
  open,
  mode,
  availableRas,
  planLabel,
  userDisplayName = '',
  onConfirmActivate,
  onClose,
  onNeverShowAgain,
  onOpenFullGame,
}: QueMeDiraIntroModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const rawFirst = extractFirstName(userDisplayName);
  const firstName =
    rawFirst && !rawFirst.includes('@')
      ? rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1)
      : '';

  return (
    <div
      className="rp-auth-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-[#06143d]/60 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qmd-intro-title"
      data-testid="qmd-intro-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rp-auth-pop relative max-h-[90vh] w-full max-w-lg overflow-hidden overflow-y-auto rounded-2xl border border-[#fde68a] bg-white shadow-2xl">
        <div
          aria-hidden="true"
          className="rp-auth-energy-bar sticky top-0 z-20 h-1.5 w-full"
        />
        {/* Top banner */}
        <div className="relative bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fde68a]/60 px-6 pt-6 pb-5 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/80 bg-white/90 text-[#78350f] transition-all duration-200 hover:rotate-90 hover:border-[#ff5a1f] hover:bg-white hover:text-[#ff5a1f]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#d97706] px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wide text-white uppercase">
            <Trophy className="h-3 w-3" aria-hidden="true" />
            <span>Juego ¿QUÉ ME DIRÁ?</span>
          </div>

          {firstName && (
            <p
              data-testid="qmd-intro-firstname"
              className="mb-1 font-display text-lg font-extrabold tracking-tight text-[#06143d]"
            >
              <span className="relative inline-block px-0.5">
                <span className="rp-pum-word">{firstName}</span>
                <span
                  aria-hidden="true"
                  className="rp-underline-draw absolute -bottom-0.5 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-[#ff4d36] via-[#ff7a00] to-[#fbbf24]"
                />
              </span>
              ,
            </p>
          )}

          <h2
            id="qmd-intro-title"
            className="font-display text-2xl font-extrabold tracking-tight text-[#06143d]"
          >
            {firstName ? '¿quieres divertirte?' : '¿Quieres divertirte?'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#78350f]">
            Hemos pensado en ti para que contactar con los propietarios no te resulte
            tan monótono y aburrido. Mientras buscas piso, habitación, garaje o local,
            intenta{' '}
            <strong className="font-extrabold text-[#06143d]">
              predecir qué te responderá cada propietario
            </strong>{' '}
            apostando con <strong className="font-extrabold text-[#b45309]">RAS</strong>,
            la moneda oficial de RASTREAPISOS.
          </p>

          <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white/95 px-3 py-1.5 text-xs font-extrabold text-[#92400e] shadow-xs">
            <Coins className="h-4 w-4 text-[#d97706]" aria-hidden="true" />
            <span>
              Tienes {availableRas.toLocaleString('es-ES')} RAS disponibles
            </span>
            <span className="font-semibold text-[#64748b]">· {planLabel}</span>
          </div>
        </div>

        {/* Rules body */}
        <div className="space-y-4 px-6 py-5">
          <div>
            <h3 className="text-xs font-extrabold tracking-wide text-[#0f2342] uppercase">
              ¿En qué consiste y cuáles son las reglas?
            </h3>
            <ul className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-[#334155]">
              <li className="flex items-start gap-2.5">
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#06143d]">Predice el futuro:</strong>{' '}
                  antes de escribir, elige las preguntas que quieras (si responde,
                  si se puede visitar, fianza, mascotas, edad admitida, etc.) y marca{' '}
                  <strong>SÍ</strong> o <strong>NO</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Coins
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#06143d]">Tú decides cuántos RAS apuestas:</strong>{' '}
                  cada pregunta tiene su celda para indicar los RAS que quieres jugar
                  y se descuentan al instante de tu saldo.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Save
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0073b7]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#06143d]">Plantilla para el resto:</strong>{' '}
                  puedes guardar tu apuesta del primer anuncio para aplicarla
                  automáticamente a futuros anuncios y modificarla cuando quieras.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#475569]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#06143d]">Apuestas bloqueadas y justas:</strong>{' '}
                  cuando confirmas una apuesta en un anuncio queda bloqueada, aunque
                  puedes editar tu apuesta general para los próximos.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7a4b]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#06143d]">Rellena el cuestionario y gana:</strong>{' '}
                  cuando te responda el propietario, marca lo que dijo realmente. Si
                  aciertas, <strong className="text-[#0b7a4b]">doblas los RAS apostados</strong>{' '}
                  en esa pregunta.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Trophy
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5a1f]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#06143d]">¡Nuevo! Modo 2 Jugadores y chistes:</strong>{' '}
                  compite con un compañer@ para ver quién acierta más y disfruta de
                  humor inmobiliario dinámico en las estadísticas.
                </span>
              </li>
            </ul>
          </div>

          <p className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2.5 text-[11.5px] font-medium text-[#475569]">
            Si dices que <strong className="text-[#06143d]">SÍ</strong>, la opción
            de apostar aparecerá activada en todos los anuncios y
            podrás <strong className="text-[#06143d]">desactivarla cuando quieras</strong>.
          </p>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2f6] bg-[#f8fafc] px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            {mode === 'promo' && (
              <button
                type="button"
                data-testid="qmd-never-show-btn"
                onClick={onNeverShowAgain}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#64748b] transition-colors hover:text-[#0f2342] hover:underline"
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>No lo mostrar más</span>
              </button>
            )}
            {mode === 'promo' && onOpenFullGame && (
              <button
                type="button"
                onClick={onOpenFullGame}
                className="text-[11.5px] font-bold text-[#0073b7] hover:underline"
              >
                Ver panel del juego
              </button>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-bold text-[#475569] transition-colors hover:bg-[#f1f5f9]"
            >
              Ahora no
            </button>
            <button
              type="button"
              data-testid="qmd-confirm-activate-btn"
              onClick={onConfirmActivate}
              className="rp-cta-shine rp-tactile-btn inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff4d36] to-[#ff7a00] px-4 text-xs font-extrabold text-white shadow-[0_6px_16px_-6px_rgba(255,90,31,0.65)]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>¡Sí, activar juego!</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
