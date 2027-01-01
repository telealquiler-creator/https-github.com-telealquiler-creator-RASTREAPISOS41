import { useMemo, useState } from 'react';
import { ArrowLeft, Calculator, Info, Landmark } from 'lucide-react';
import {
  calculateMaxAffordablePrice,
  calculateMortgage,
} from '../lib/listingInsights';
import { SectionHelpButton } from './SectionHelpButton';

export interface MortgageCalculatorPanelProps {
  initialPrice?: number;
  title?: string;
  compact?: boolean;
  onOpenProcedures?: () => void;
}

export function MortgageCalculatorPanel({
  initialPrice = 250000,
  title = 'Simulador de hipotecas',
  compact = false,
  onOpenProcedures,
}: MortgageCalculatorPanelProps) {
  const [mode, setMode] = useState<'cuota' | 'capacidad' | 'comparar' | 'estudio'>('cuota');
  const [price, setPrice] = useState<number>(Math.max(20000, Math.round(initialPrice)));
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [years, setYears] = useState<number>(30);
  const [rateType, setRateType] = useState<'fijo' | 'variable'>('fijo');
  const [annualRate, setAnnualRate] = useState<number>(3.0);
  const [isNewBuild, setIsNewBuild] = useState<boolean>(false);

  // Affordability mode inputs
  const [monthlyBudget, setMonthlyBudget] = useState<number>(950);
  const [savings, setSavings] = useState<number>(60000);

  // Scenario comparator inputs
  const [fixedRateCmp, setFixedRateCmp] = useState<number>(2.95);
  const [variableRateCmp, setVariableRateCmp] = useState<number>(2.45);
  const [mixedRateCmp, setMixedRateCmp] = useState<number>(2.15);

  // Financial advisory form inputs
  const [advName, setAdvName] = useState('');
  const [advEmail, setAdvEmail] = useState('');
  const [advPhone, setAdvPhone] = useState('');
  const [advIncome, setAdvIncome] = useState<number>(2800);
  const [advNotes, setAdvNotes] = useState('');
  const [advSubmittedRef, setAdvSubmittedRef] = useState<string | null>(null);
  const [advError, setAdvError] = useState<string | null>(null);

  const result = useMemo(
    () =>
      calculateMortgage({
        price,
        downPaymentPct,
        years,
        annualInterestRate: annualRate,
        isNewBuild,
        rateType,
      }),
    [price, downPaymentPct, years, annualRate, isNewBuild, rateType]
  );

  const affordResult = useMemo(
    () =>
      calculateMaxAffordablePrice({
        monthlyBudget,
        savings,
        years,
        annualInterestRate: annualRate,
        isNewBuild,
      }),
    [monthlyBudget, savings, years, annualRate, isNewBuild]
  );

  const compareScenarios = useMemo(() => {
    const fixed = calculateMortgage({
      price,
      downPaymentPct,
      years,
      annualInterestRate: fixedRateCmp,
      isNewBuild,
      rateType: 'fijo',
    });
    const variable = calculateMortgage({
      price,
      downPaymentPct,
      years,
      annualInterestRate: variableRateCmp,
      isNewBuild,
      rateType: 'variable',
    });
    const variableStress = calculateMortgage({
      price,
      downPaymentPct,
      years,
      annualInterestRate: variableRateCmp + 1.25,
      isNewBuild,
      rateType: 'variable',
    });
    const mixed = calculateMortgage({
      price,
      downPaymentPct,
      years,
      annualInterestRate: mixedRateCmp,
      isNewBuild,
      rateType: 'fijo',
    });
    return { fixed, variable, variableStress, mixed };
  }, [price, downPaymentPct, years, isNewBuild, fixedRateCmp, variableRateCmp, mixedRateCmp]);

  const totalBarBase = Math.max(1, result.totalCost);
  const downPctBar = Math.round((result.downPaymentAmount / totalBarBase) * 1000) / 10;
  const principalPctBar = Math.round((result.loanAmount / totalBarBase) * 1000) / 10;
  const interestPctBar = Math.max(0, 100 - downPctBar - principalPctBar);

  return (
    <section
      id="simulador-hipotecas"
      data-tour="mortgage-simulator"
      className={compact ? 'space-y-4' : 'space-y-5'}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-extrabold text-[#06143d] sm:text-2xl">
          {title}
        </h2>
        <div data-tour="mortgage-modes" className="flex flex-wrap rounded-lg border border-[#cfd6df] bg-white p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('cuota')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'cuota'
                ? 'bg-[#0b7a4b] text-white'
                : 'text-[#475569] hover:text-[#06143d]'
            }`}
          >
            Calcular cuota
          </button>
          <button
            type="button"
            onClick={() => setMode('capacidad')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'capacidad'
                ? 'bg-[#0b7a4b] text-white'
                : 'text-[#475569] hover:text-[#06143d]'
            }`}
          >
            ¿Qué precio puedo pagar?
          </button>
          <button
            type="button"
            onClick={() => setMode('comparar')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'comparar'
                ? 'bg-[#0b7a4b] text-white'
                : 'text-[#475569] hover:text-[#06143d]'
            }`}
          >
            Comparar escenarios
          </button>
          <button
            type="button"
            onClick={() => setMode('estudio')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'estudio'
                ? 'bg-[#0b7a4b] text-white'
                : 'text-[#475569] hover:text-[#06143d]'
            }`}
          >
            Pedir estudio
          </button>
        </div>
      </div>

      {mode === 'cuota' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Controls card */}
          <div data-tour="mortgage-controls" className="space-y-5 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="mortgage-price"
                  className="text-xs font-bold text-[#0f2342]"
                >
                  Precio del inmueble
                </label>
                <div className="flex items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 py-1">
                  <input
                    id="mortgage-price"
                    type="number"
                    min={10000}
                    step={1000}
                    value={price}
                    onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))}
                    className="w-24 text-right font-mono text-sm font-extrabold text-[#06143d] outline-none tabular-nums"
                  />
                  <span className="text-xs font-bold text-[#64748b]">€</span>
                </div>
              </div>
              <input
                type="range"
                min={30000}
                max={1200000}
                step={5000}
                value={Math.min(1200000, Math.max(30000, price))}
                onChange={(e) => setPrice(Number(e.target.value))}
                aria-label="Deslizador precio del inmueble"
                className="mt-2 h-2 w-full cursor-pointer accent-[#0b7a4b]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="mortgage-down"
                  className="text-xs font-bold text-[#0f2342]"
                >
                  Ahorro aportado ({downPaymentPct}%)
                </label>
                <span className="font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                  {result.downPaymentAmount.toLocaleString('es-ES')} €
                </span>
              </div>
              <input
                id="mortgage-down"
                type="range"
                min={0}
                max={80}
                step={1}
                value={downPaymentPct}
                onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-[#0b7a4b]"
              />
              <p className="mt-1.5 rounded-lg bg-[#f0f9ff] px-3 py-1.5 text-[11px] font-medium text-[#0369a1]">
                Orientativo: los bancos suelen solicitar una aportación mínima del 20% más impuestos y gastos de compra.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="mortgage-years"
                  className="text-xs font-bold text-[#0f2342]"
                >
                  Plazo en años
                </label>
                <span className="rounded-lg border border-[#cbd5e1] px-2.5 py-1 font-mono text-sm font-extrabold text-[#06143d] tabular-nums">
                  {years} años
                </span>
              </div>
              <input
                id="mortgage-years"
                type="range"
                min={5}
                max={40}
                step={1}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-[#0b7a4b]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0f2342]">Tipo de interés</span>
                <div className="flex items-center gap-2">
                  {(['fijo', 'variable'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setRateType(t);
                        setAnnualRate(t === 'fijo' ? 3.0 : 2.6);
                      }}
                      className={`h-8 rounded-full border px-3 text-xs font-bold capitalize ${
                        rateType === t
                          ? 'border-[#0b7a4b] bg-[#ecfdf5] text-[#065f46]'
                          : 'border-[#cbd5e1] bg-white text-[#475569]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.1}
                    value={annualRate}
                    onChange={(e) =>
                      setAnnualRate(Math.max(0, Math.min(15, Number(e.target.value) || 0)))
                    }
                    aria-label="Porcentaje de interés anual"
                    className="ml-auto h-8 w-16 rounded-lg border border-[#cbd5e1] px-2 text-right font-mono text-xs font-bold text-[#06143d] tabular-nums"
                  />
                  <span className="text-xs font-bold text-[#64748b]">%</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0f2342]">Estado del inmueble</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsNewBuild(false)}
                    className={`h-8 rounded-full border px-3 text-xs font-bold ${
                      !isNewBuild
                        ? 'border-[#0b7a4b] bg-[#ecfdf5] text-[#065f46]'
                        : 'border-[#cbd5e1] bg-white text-[#475569]'
                    }`}
                  >
                    Segunda mano
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsNewBuild(true)}
                    className={`h-8 rounded-full border px-3 text-xs font-bold ${
                      isNewBuild
                        ? 'border-[#0b7a4b] bg-[#ecfdf5] text-[#065f46]'
                        : 'border-[#cbd5e1] bg-white text-[#475569]'
                    }`}
                  >
                    Obra nueva
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eef2f6] bg-[#f8fafc] px-3.5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#334155]">
                <Info className="h-3.5 w-3.5 text-[#0073b7]" aria-hidden="true" />
                Gastos estimados ({result.estimatedTaxesPct}%):{' '}
                <strong className="font-mono text-[#06143d] tabular-nums">
                  {result.estimatedTaxesAndFees.toLocaleString('es-ES')} €
                </strong>
              </span>
              {onOpenProcedures && (
                <button
                  type="button"
                  onClick={onOpenProcedures}
                  className="font-bold text-[#0073b7] hover:underline"
                >
                  Ver calculadora de trámites
                </button>
              )}
            </div>
          </div>

          {/* Results card */}
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-[#bbf7d0] bg-[#ecfdf5] p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-[#065f46]">Tu cuota mensual</p>
                <p className="font-mono text-3xl font-extrabold text-[#06143d] tabular-nums">
                  {result.monthlyPayment.toLocaleString('es-ES', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  €
                </p>
              </div>
              <div className="mt-3 space-y-1.5 border-t border-[#bbf7d0] pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#065f46]">Importe hipoteca</span>
                  <span className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {result.loanAmount.toLocaleString('es-ES')} €
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#065f46]">Porcentaje financiación</span>
                  <span className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {result.financedPct}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#065f46]">Entrada + gastos estimados</span>
                  <span className="font-mono font-extrabold text-[#06143d] tabular-nums">
                    {result.upfrontNeeded.toLocaleString('es-ES')} €
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs">
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#334155]">Precio del inmueble</span>
                  <span className="font-mono font-bold text-[#06143d] tabular-nums">
                    {result.price.toLocaleString('es-ES')} €
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#334155]">
                    Impuestos y gastos ({result.estimatedTaxesPct}%)
                  </span>
                  <span className="font-mono font-bold text-[#06143d] tabular-nums">
                    {result.estimatedTaxesAndFees.toLocaleString('es-ES')} €
                  </span>
                </div>
              </div>

              {/* Stacked bar breakdown */}
              <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-[#eef2f6]">
                {downPctBar > 0 && (
                  <div
                    style={{ width: `${downPctBar}%` }}
                    className="h-full bg-[#0f766e]"
                    title={`Pago inicial: ${downPctBar}%`}
                  />
                )}
                {principalPctBar > 0 && (
                  <div
                    style={{ width: `${principalPctBar}%` }}
                    className="h-full bg-[#06143d]"
                    title={`Capital hipoteca: ${principalPctBar}%`}
                  />
                )}
                {interestPctBar > 0 && (
                  <div
                    style={{ width: `${interestPctBar}%` }}
                    className="h-full bg-[#f59e0b]"
                    title={`Intereses: ${interestPctBar.toFixed(1)}%`}
                  />
                )}
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#64748b]">
                <span>Pago inicial ({downPctBar}%)</span>
                <span>Hipoteca ({principalPctBar}%)</span>
                <span>Intereses ({interestPctBar.toFixed(1)}%)</span>
              </div>

              <div className="mt-4 space-y-2 border-t border-[#eef2f6] pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#334155]">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#0f766e]" aria-hidden="true" />
                    Pago inicial
                  </span>
                  <span className="font-mono font-bold text-[#06143d] tabular-nums">
                    {result.downPaymentAmount.toLocaleString('es-ES')} €
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#334155]">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#06143d]" aria-hidden="true" />
                    Importe hipoteca
                  </span>
                  <span className="font-mono font-bold text-[#06143d] tabular-nums">
                    {result.loanAmount.toLocaleString('es-ES')} €
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#334155]">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#f59e0b]" aria-hidden="true" />
                    Intereses totales
                  </span>
                  <span className="font-mono font-bold text-[#06143d] tabular-nums">
                    {Math.round(result.totalInterest).toLocaleString('es-ES')} €
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#eef2f6] pt-2 font-extrabold text-[#06143d]">
                  <span>Coste total con hipoteca</span>
                  <span className="font-mono tabular-nums">
                    {Math.round(result.totalCost).toLocaleString('es-ES')} €
                  </span>
                </div>
                <p className="text-[10.5px] text-[#64748b]">
                  Cálculo meramente orientativo. Las condiciones finales dependen de cada entidad bancaria y la comunidad autónoma.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      {mode === 'capacidad' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs lg:col-span-6">
            <label className="block text-xs">
              <span className="font-bold text-[#0f2342]">Cuota mensual máxima (€)</span>
              <input
                type="number"
                min={200}
                step={50}
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono text-sm font-bold text-[#06143d]"
              />
            </label>
            <label className="block text-xs">
              <span className="font-bold text-[#0f2342]">Ahorros disponibles (€)</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={savings}
                onChange={(e) => setSavings(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono text-sm font-bold text-[#06143d]"
              />
            </label>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="block">
                <span className="font-bold text-[#0f2342]">Plazo (años)</span>
                <input
                  type="number"
                  min={5}
                  max={40}
                  value={years}
                  onChange={(e) => setYears(Math.max(5, Math.min(40, Number(e.target.value) || 30)))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono text-sm font-bold text-[#06143d]"
                />
              </label>
              <label className="block">
                <span className="font-bold text-[#0f2342]">Interés anual (%)</span>
                <input
                  type="number"
                  min={0}
                  max={15}
                  step={0.1}
                  value={annualRate}
                  onChange={(e) => setAnnualRate(Math.max(0, Math.min(15, Number(e.target.value) || 0)))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono text-sm font-bold text-[#06143d]"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#bbf7d0] bg-[#ecfdf5] p-6 shadow-xs lg:col-span-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#065f46]">
                Precio orientativo máximo de vivienda
              </p>
              <p className="mt-2 font-mono text-4xl font-extrabold text-[#06143d] tabular-nums">
                {affordResult.maxPropertyPrice.toLocaleString('es-ES')} €
              </p>
              <div className="mt-4 space-y-2 border-t border-[#bbf7d0] pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#065f46]">Financiación máxima estimada</span>
                  <strong className="font-mono text-[#06143d] tabular-nums">
                    {affordResult.maxLoanAmount.toLocaleString('es-ES')} €
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#065f46]">
                    Impuestos y gastos ({affordResult.estimatedTaxesPct}%)
                  </span>
                  <strong className="font-mono text-[#06143d] tabular-nums">
                    {affordResult.estimatedFees.toLocaleString('es-ES')} €
                  </strong>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPrice(Math.max(20000, affordResult.maxPropertyPrice));
                setMode('cuota');
              }}
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0b7a4b] px-4 text-xs font-extrabold text-white hover:bg-[#09623d]"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>Simular cuota con este precio</span>
            </button>
          </div>
        </div>
      )}

      {mode === 'comparar' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                key: 'fija',
                title: 'Hipoteca Fija',
                note: 'Cuota estable durante todo el plazo',
                rate: fixedRateCmp,
                setRate: setFixedRateCmp,
                data: compareScenarios.fixed,
              },
              {
                key: 'variable',
                title: 'Hipoteca Variable',
                note: `Estrés +1,25%: ${compareScenarios.variableStress.monthlyPayment.toLocaleString('es-ES', { maximumFractionDigits: 0 })} €/mes`,
                rate: variableRateCmp,
                setRate: setVariableRateCmp,
                data: compareScenarios.variable,
              },
              {
                key: 'mixta',
                title: 'Hipoteca Mixta',
                note: 'Cuota más baja los primeros 5–10 años',
                rate: mixedRateCmp,
                setRate: setMixedRateCmp,
                data: compareScenarios.mixed,
              },
            ].map((sc) => (
              <div
                key={sc.key}
                className="rounded-2xl border border-[#dce3ec] bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-extrabold text-[#06143d]">
                    {sc.title}
                  </h3>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0.5}
                      max={12}
                      step={0.05}
                      value={sc.rate}
                      aria-label={`Interés anual ${sc.title}`}
                      onChange={(e) => sc.setRate(Math.max(0.5, Number(e.target.value) || 0.5))}
                      className="h-8 w-16 rounded-lg border border-[#cbd5e1] px-2 text-right font-mono text-xs font-bold tabular-nums"
                    />
                    <span className="text-xs font-bold text-[#64748b]">%</span>
                  </div>
                </div>
                <p className="font-mono text-3xl font-extrabold text-[#0b7a4b] tabular-nums">
                  {sc.data.monthlyPayment.toLocaleString('es-ES', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  })}{' '}
                  €<span className="ml-1 font-sans text-xs font-semibold text-[#5c6f84]">/mes</span>
                </p>
                <div className="space-y-1 border-t border-[#e2e8f0] pt-3 text-xs text-[#475569]">
                  <p className="flex justify-between">
                    <span>Intereses totales</span>
                    <strong className="font-mono text-[#06143d] tabular-nums">
                      {Math.round(sc.data.totalInterest).toLocaleString('es-ES')} €
                    </strong>
                  </p>
                  <p className="flex justify-between">
                    <span>Coste total ({years} años)</span>
                    <strong className="font-mono text-[#06143d] tabular-nums">
                      {Math.round(sc.data.totalCost).toLocaleString('es-ES')} €
                    </strong>
                  </p>
                </div>
                <p className="text-[11px] text-[#5c6f84]">{sc.note}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce3ec] bg-[#f8fafc] px-4 py-3 text-xs">
            <span className="text-[#4f6278]">
              Comparativa para un inmueble de{' '}
              <strong className="text-[#06143d] tabular-nums">{price.toLocaleString('es-ES')} €</strong> con{' '}
              <strong className="text-[#06143d] tabular-nums">{downPaymentPct}%</strong> de aportación a{' '}
              <strong className="text-[#06143d] tabular-nums">{years} años</strong>.
            </span>
            <button
              type="button"
              onClick={() => setMode('estudio')}
              className="font-extrabold text-[#0b7a4b] hover:underline"
            >
              Solicitar estudio personalizado
            </button>
          </div>
        </div>
      )}

      {mode === 'estudio' && (
        <div className="rounded-2xl border border-[#dce3ec] bg-white p-6">
          {advSubmittedRef ? (
            <div className="space-y-2 py-6 text-center">
              <p className="font-display text-xl font-extrabold text-[#06143d]">
                Solicitud de estudio recibida ({advSubmittedRef})
              </p>
              <p className="mx-auto max-w-md text-xs text-[#4f6278]">
                Hemos guardado tu consulta para una vivienda de{' '}
                <strong>{price.toLocaleString('es-ES')} €</strong>. Un asesor hipotecario revisará las mejores condiciones fijas, variables y mixtas para tu perfil.
              </p>
              <button
                type="button"
                onClick={() => setAdvSubmittedRef(null)}
                className="mt-2 h-9 rounded-lg border border-[#0f2342] px-4 text-xs font-bold text-[#0f2342]"
              >
                Enviar otra solicitud
              </button>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!advName.trim() || (!advEmail.trim() && !advPhone.trim())) {
                  setAdvError('Indica tu nombre y al menos un correo o teléfono.');
                  return;
                }
                const ref = `HIP-${String(Date.now()).slice(-5)}`;
                try {
                  const prev = JSON.parse(window.localStorage.getItem('rastreapisos_mortgage_leads_v1') || '[]');
                  window.localStorage.setItem(
                    'rastreapisos_mortgage_leads_v1',
                    JSON.stringify([
                      {
                        ref,
                        name: advName.trim(),
                        email: advEmail.trim(),
                        phone: advPhone.trim(),
                        income: advIncome,
                        price,
                        downPaymentPct,
                        years,
                        notes: advNotes.trim(),
                        createdAt: new Date().toISOString(),
                      },
                      ...(Array.isArray(prev) ? prev : []),
                    ])
                  );
                } catch {
                  // Ignore storage errors
                }
                setAdvError(null);
                setAdvSubmittedRef(ref);
              }}
            >
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#06143d]">
                  Solicita tu estudio financiero gratuito
                </h3>
                <p className="text-xs text-[#5c6f84]">
                  Calculamos tu viabilidad bancaria para {price.toLocaleString('es-ES')} € ({downPaymentPct}% entrada, {years} años).
                </p>
              </div>
              {advError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                  {advError}
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Nombre completo</span>
                  <input
                    type="text"
                    required
                    value={advName}
                    onChange={(e) => setAdvName(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Ingresos netos mensuales (€)</span>
                  <input
                    type="number"
                    min={500}
                    step={100}
                    value={advIncome}
                    onChange={(e) => setAdvIncome(Number(e.target.value) || 0)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 font-mono text-sm font-bold tabular-nums"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Correo electrónico</span>
                  <input
                    type="email"
                    value={advEmail}
                    onChange={(e) => setAdvEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-bold text-[#0f2342]">Teléfono / WhatsApp</span>
                  <input
                    type="tel"
                    value={advPhone}
                    onChange={(e) => setAdvPhone(e.target.value)}
                    placeholder="600 000 000"
                    className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm"
                  />
                </label>
              </div>
              <label className="block text-xs">
                <span className="font-bold text-[#0f2342]">Notas adicionales (opcional)</span>
                <textarea
                  rows={2}
                  value={advNotes}
                  onChange={(e) => setAdvNotes(e.target.value)}
                  placeholder="¿Tienes otra hipoteca o compras con pareja?"
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] p-3 text-sm"
                />
              </label>
              <button
                type="submit"
                className="h-11 rounded-xl bg-[#0b7a4b] px-6 text-xs font-extrabold text-white hover:bg-[#09623d]"
              >
                Solicitar estudio hipotecario
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}

export interface MortgageCalculatorViewProps {
  onBackToAccount: () => void;
  onBackToSearch: () => void;
  onOpenProcedures: () => void;
  onOpenHelp: () => void;
}

export function MortgageCalculatorView({
  onBackToAccount,
  onBackToSearch,
  onOpenProcedures,
  onOpenHelp,
}: MortgageCalculatorViewProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10" data-testid="hipoteca-view">
      <div className="overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-sm">
        <div className="bg-[#06143d] px-5 py-5 text-white sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToAccount}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a Mi cuenta</span>
              </button>
              <button
                type="button"
                onClick={onBackToSearch}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
              >
                <span>Ir al buscador</span>
              </button>
            </div>
            <SectionHelpButton
              tourId="hipoteca"
              onClick={onOpenHelp}
              label="Ver recorrido de Calculadora hipotecaria"
              className="border-white/30 bg-white text-[#06143d] hover:bg-[#eff6ff]"
            />
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b7a4b] text-white">
              <Landmark className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                Calculadora hipotecaria
              </h1>
              <p className="mt-0.5 text-sm text-white/80">
                Calcula tu cuota mensual, gastos de compra estimados y qué precio máximo puedes permitirte.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6">
        <MortgageCalculatorPanel
          initialPrice={250000}
          title="Simula tu hipoteca paso a paso"
          onOpenProcedures={onOpenProcedures}
        />
      </div>
    </div>
  );
}
