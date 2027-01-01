import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  CONTRACT_TYPE_OPTIONS,
  type TenantContractType,
  evaluateRentInsuranceViability,
} from '../lib/rentInsurance';

interface RentInsuranceViabilityPanelProps {
  monthlyRent: number;
  isSaleListing?: boolean;
  onApplyToMessage?: (summaryLine: string) => void;
  onOpenCertificate?: () => void;
  onOpenProcedures?: () => void;
}

export function RentInsuranceViabilityPanel({
  monthlyRent,
  isSaleListing = false,
  onApplyToMessage,
  onOpenCertificate,
  onOpenProcedures,
}: RentInsuranceViabilityPanelProps) {
  const initialRent = isSaleListing ? 950 : Math.max(200, Math.round(monthlyRent || 850));
  const [rentInput, setRentInput] = useState<number>(initialRent);
  const [netIncome, setNetIncome] = useState<number>(
    Math.max(1200, Math.round((initialRent / 0.31) / 50) * 50)
  );
  const [contractType, setContractType] = useState<TenantContractType>('indefinido');
  const [monthsTenure, setMonthsTenure] = useState<number>(18);
  const [tenantsCount, setTenantsCount] = useState<number>(1);
  const [hasGuarantor, setHasGuarantor] = useState<boolean>(false);
  const [hasNoDebtHistory, setHasNoDebtHistory] = useState<boolean>(true);
  const [appliedToast, setAppliedToast] = useState(false);

  const result = useMemo(
    () =>
      evaluateRentInsuranceViability({
        monthlyRent: rentInput,
        netMonthlyIncome: netIncome,
        contractType,
        monthsTenure,
        tenantsCount,
        hasGuarantor,
        hasNoDebtHistory,
      }),
    [rentInput, netIncome, contractType, monthsTenure, tenantsCount, hasGuarantor, hasNoDebtHistory]
  );

  const statusStyles =
    result.status === 'viable'
      ? {
          card: 'border-[#bbf7d0] bg-[#f0fdf4]',
          badge: 'bg-[#0b7a4b] text-white',
          bar: 'bg-[#0b7a4b]',
          Icon: ShieldCheck,
          iconColor: 'text-[#0b7a4b]',
        }
      : result.status === 'condicionada'
      ? {
          card: 'border-amber-200 bg-amber-50',
          badge: 'bg-amber-600 text-white',
          bar: 'bg-amber-500',
          Icon: AlertCircle,
          iconColor: 'text-amber-700',
        }
      : {
          card: 'border-[#ffcdc6] bg-[#fff5f3]',
          badge: 'bg-[#c93420] text-white',
          bar: 'bg-[#c93420]',
          Icon: ShieldAlert,
          iconColor: 'text-[#c93420]',
        };

  const StatusIcon = statusStyles.Icon;

  const handleApplyToMessage = () => {
    const line = `Por si os da tranquilidad, he comprobado mi viabilidad orientativa para seguro de impago (${result.label}, ratio alquiler/ingresos ${result.effortRatioPct}%, ingresos netos aprox. ${netIncome.toLocaleString('es-ES', { useGrouping: true })} €/mes). Dispongo de documentación lista para revisión.`;
    onApplyToMessage?.(line);
    setAppliedToast(true);
    setTimeout(() => setAppliedToast(false), 3000);
  };

  return (
    <section
      data-testid="rent-insurance-panel"
      className="space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold tracking-wider text-[#0b7a4b] uppercase">
            {isSaleListing
              ? 'Protección si compras para alquilar'
              : 'Para inquilinos y propietarios'}
          </p>
          <h2 className="mt-1 font-display text-xl font-extrabold text-[#06143d]">
            ¿Soy viable para un seguro de impagos?
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#5c6f84]">
            Comprueba al instante si tu perfil cumple el filtro habitual de las aseguradoras
            de alquiler (ratio renta/ingresos, contrato y antigüedad) y calcula la prima
            anual orientativa.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-[#f8fafc] px-2.5 py-1 text-[11px] font-bold text-[#0f2342]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0b7a4b]" aria-hidden="true" />
          <span>Estimación orientativa inmediata</span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Form column */}
        <div className="space-y-3.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 lg:col-span-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-bold text-[#334155]">
                Renta mensual (€/mes)
              </span>
              <input
                type="number"
                min={100}
                step={25}
                value={rentInput}
                onChange={(e) => setRentInput(Math.max(100, Number(e.target.value) || 0))}
                className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 font-mono text-xs font-bold text-[#06143d]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-bold text-[#334155]">
                Ingresos netos totales (€/mes)
              </span>
              <input
                type="number"
                min={300}
                step={50}
                data-testid="insurance-income-input"
                value={netIncome}
                onChange={(e) => setNetIncome(Math.max(100, Number(e.target.value) || 0))}
                className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 font-mono text-xs font-bold text-[#06143d]"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[11px] font-bold text-[#334155]">
              Situación laboral principal
            </span>
            <select
              value={contractType}
              onChange={(e) => setContractType(e.target.value as TenantContractType)}
              className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
            >
              {CONTRACT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} — {opt.hint}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-bold text-[#334155]">
                Antigüedad (meses)
              </span>
              <input
                type="number"
                min={0}
                max={480}
                value={monthsTenure}
                onChange={(e) => setMonthsTenure(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 font-mono text-xs font-bold text-[#06143d]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-bold text-[#334155]">
                Titulares en contrato
              </span>
              <select
                value={tenantsCount}
                onChange={(e) => setTenantsCount(Number(e.target.value) || 1)}
                className="mt-1 h-9 w-full rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
              >
                <option value={1}>1 titular</option>
                <option value={2}>2 titulares</option>
                <option value={3}>3 titulares</option>
                <option value={4}>4 o más titulares</option>
              </select>
            </label>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#06143d]">
              <input
                type="checkbox"
                checked={hasGuarantor}
                onChange={(e) => setHasGuarantor(e.target.checked)}
                className="h-4 w-4 accent-[#0b7a4b]"
              />
              <span>Cuento con avalista o fiador solidario en España</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#06143d]">
              <input
                type="checkbox"
                checked={hasNoDebtHistory}
                onChange={(e) => setHasNoDebtHistory(e.target.checked)}
                className="h-4 w-4 accent-[#0b7a4b]"
              />
              <span>Sin incidencias activas en ASNEF / RAI</span>
            </label>
          </div>
        </div>

        {/* Verdict column */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          <div className={`rounded-xl border p-4 ${statusStyles.card}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusIcon
                  className={`h-5 w-5 shrink-0 ${statusStyles.iconColor}`}
                  aria-hidden="true"
                />
                <span
                  data-testid="insurance-verdict-label"
                  className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold ${statusStyles.badge}`}
                >
                  {result.label}
                </span>
              </div>
              <span className="font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                {result.score}/100
              </span>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/80">
              <div
                className={`h-full rounded-full transition-all ${statusStyles.bar}`}
                style={{ width: `${result.score}%` }}
              />
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-[#1e293b]">
              {result.headline}
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-black/10 pt-3 text-center">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#5c6f84]">
                  Esfuerzo renta
                </p>
                <p className="font-mono text-base font-extrabold text-[#06143d] tabular-nums">
                  {result.effortRatioPct}%
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-[#5c6f84]">
                  Ingresos óptimos
                </p>
                <p className="font-mono text-base font-extrabold text-[#06143d] tabular-nums">
                  {result.recommendedMinIncome.toLocaleString('es-ES', {
                    useGrouping: true,
                  })}{' '}
                  €
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-[#5c6f84]">
                  Seguro est. / año
                </p>
                <p className="font-mono text-xs font-extrabold text-[#06143d] tabular-nums leading-tight sm:text-sm">
                  {result.estimatedAnnualPremiumMin.toLocaleString('es-ES', {
                    useGrouping: true,
                  })}
                  –
                  {result.estimatedAnnualPremiumMax.toLocaleString('es-ES', {
                    useGrouping: true,
                  })}{' '}
                  €
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-white p-3.5 text-xs">
            <p className="font-extrabold text-[#06143d]">
              Documentación que suelen pedir las aseguradoras
            </p>
            <ul className="mt-2 space-y-1 text-[#334155]">
              {result.requiredDocs.slice(0, 5).map((doc) => (
                <li key={doc} className="flex items-start gap-1.5">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b7a4b]"
                    aria-hidden="true"
                  />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
            {result.tips.length > 0 && (
              <p className="mt-2.5 rounded-lg bg-[#f1f5f9] px-2.5 py-2 text-[11px] font-medium text-[#334155]">
                <strong>Consejo:</strong> {result.tips[0]}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {onApplyToMessage && (
              <button
                type="button"
                onClick={handleApplyToMessage}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0b7a4b] px-3 text-xs font-extrabold text-white hover:bg-[#09623d]"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {appliedToast
                    ? 'Añadido al chat'
                    : 'Añadir solvencia a mi mensaje'}
                </span>
              </button>
            )}
            {onOpenCertificate && (
              <button
                type="button"
                onClick={onOpenCertificate}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] hover:border-[#06143d]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#0073b7]" aria-hidden="true" />
                <span>Certificado solvencia</span>
              </button>
            )}
            {onOpenProcedures && (
              <button
                type="button"
                onClick={onOpenProcedures}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-3 text-xs font-bold text-[#06143d] hover:border-[#06143d]"
              >
                <FileCheck2 className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
                <span>Trámites</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-[#64748b]">
        Este análisis orientativo replica los filtros habituales (esfuerzo máximo ~35%-40%,
        estabilidad laboral y solvencia) utilizados por aseguradoras de impago en España. No
        sustituye el estudio ni la póliza final de una entidad aseguradora.
      </p>
    </section>
  );
}
