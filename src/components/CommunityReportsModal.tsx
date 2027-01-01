import { useEffect } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Home,
  PhoneOff,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { PropertyListing } from '../types';
import {
  COMMUNITY_REPORT_REASONS,
  type CommunityReportReason,
  type CommunityReportSummary,
  formatRelativeReportTimeEs,
} from '../lib/communityReports';
import { formatRastreaReference } from '../lib/listingFilters';

interface CommunityReportsModalProps {
  open: boolean;
  listing: PropertyListing | null;
  summary: CommunityReportSummary | null;
  onClose: () => void;
  onSubmitReport: (listing: PropertyListing, reason: CommunityReportReason) => void;
}

const REASON_ICONS: Record<CommunityReportReason, typeof PhoneOff> = {
  no_answer: PhoneOff,
  already_rented: Home,
  unavailable: AlertTriangle,
  rejected: Ban,
};

const REASON_BAR_COLORS: Record<CommunityReportReason, string> = {
  no_answer: 'bg-amber-500',
  already_rented: 'bg-rose-600',
  unavailable: 'bg-orange-500',
  rejected: 'bg-slate-500',
};

const REASON_BTN_CLASSES: Record<CommunityReportReason, string> = {
  no_answer:
    'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100 focus-visible:outline-amber-600',
  already_rented:
    'border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100 focus-visible:outline-rose-600',
  unavailable:
    'border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100 focus-visible:outline-orange-600',
  rejected:
    'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 focus-visible:outline-slate-600',
};

export function CommunityReportsModal({
  open,
  listing,
  summary,
  onClose,
  onSubmitReport,
}: CommunityReportsModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || !listing || !summary) return null;

  const maxCount = Math.max(
    1,
    summary.counts.no_answer,
    summary.counts.already_rented,
    summary.counts.unavailable,
    summary.counts.rejected
  );

  const refCode = formatRastreaReference(listing);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-[#06143d]/65 p-0 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="community-reports-title"
        className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-w-lg sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#4f6278] uppercase">
              <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{refCode} · Últimas 48 h</span>
            </p>
            <h2
              id="community-reports-title"
              className="mt-0.5 font-display text-lg font-extrabold leading-snug text-[#06143d]"
            >
              Estado reportado por la comunidad
            </h2>
            <p className="mt-0.5 text-xs text-[#4f6278]">
              Señales anónimas de usuarios que han intentado contactar este anuncio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar reportes de la comunidad"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#dce3ec] bg-white text-[#4f6278] transition-colors hover:border-[#0f2342] hover:text-[#06143d]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-4 py-4 sm:px-5">
          {/* Status Banner */}
          {summary.statusFlag === 'under_review' && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <div>
                <p className="font-extrabold">En revisión por RastreaPisos</p>
                <p className="mt-0.5 leading-snug">
                  Varios usuarios distintos han avisado de una incidencia. El anuncio está en
                  comprobación para ahorrarte llamadas en vano.
                </p>
              </div>
            </div>
          )}

          {summary.statusFlag === 'warning' && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <div>
                <p className="font-extrabold">Posible incidencia: revisar antes de llamar</p>
                <p className="mt-0.5 leading-snug">
                  Se han acumulado varios avisos en las últimas horas. Conviene confirmar
                  disponibilidad por WhatsApp.
                </p>
              </div>
            </div>
          )}

          {/* Last report meta */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4f6278]">
            <span className="font-bold text-[#0f2342] tabular-nums">
              {summary.totalActive48h === 0
                ? 'Sin reportes en las últimas 48 h'
                : `${summary.totalActive48h} ${
                    summary.totalActive48h === 1 ? 'reporte activo' : 'reportes activos'
                  }`}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Último reporte: {formatRelativeReportTimeEs(summary.lastReportAt)}
              </span>
            </span>
          </div>

          {/* Aggregated Bars */}
          <div className="space-y-2.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5">
            {COMMUNITY_REPORT_REASONS.map((meta) => {
              const count = summary.counts[meta.id];
              const pct = count === 0 ? 0 : Math.max(8, Math.round((count / maxCount) * 100));
              const Icon = REASON_ICONS[meta.id];
              return (
                <div key={meta.id}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f2342]">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#4f6278]" aria-hidden="true" />
                      <span>{meta.label}</span>
                    </span>
                    <span className="font-extrabold text-[#06143d] tabular-nums">
                      {count}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${REASON_BAR_COLORS[meta.id]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick 1-tap report form */}
          <div className="mt-5">
            <h3 className="text-sm font-extrabold text-[#06143d]">
              ¿Qué ha ocurrido al contactar? (1 toque)
            </h3>
            <p className="mt-0.5 text-xs text-[#4f6278]">
              Tu aviso es anónimo (sin nombres ni teléfonos) y ayuda a mantener actualizado
              el listado.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {COMMUNITY_REPORT_REASONS.map((meta) => {
                const alreadyToday = summary.userReportedReasonsToday.includes(meta.id);
                const Icon = REASON_ICONS[meta.id];
                return (
                  <button
                    key={meta.id}
                    type="button"
                    disabled={alreadyToday}
                    onClick={() => onSubmitReport(listing, meta.id)}
                    className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      alreadyToday
                        ? 'cursor-not-allowed border-[#e2e8f0] bg-[#f1f5f9] text-[#64748b]'
                        : REASON_BTN_CLASSES[meta.id]
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-2 text-xs font-extrabold">
                      <span className="inline-flex items-center gap-1.5">
                        {alreadyToday ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
                        ) : (
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>{meta.shortLabel}</span>
                      </span>
                    </span>
                    <span className="mt-0.5 text-[11px] leading-snug opacity-85">
                      {alreadyToday ? 'Ya reportaste este motivo hoy' : meta.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mandatory privacy & single-report note */}
          <p className="mt-4 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-[11px] leading-relaxed text-[#4f6278]">
            Un único reporte no invalida el anuncio; el equipo de RastreaPisos revisa los
            avisos acumulados. Por privacidad (RGPD), nunca mostramos nombres, teléfonos ni
            identificadores de usuarios.
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#0f2342] px-4 text-xs font-bold text-white transition-colors hover:bg-[#163461]"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
