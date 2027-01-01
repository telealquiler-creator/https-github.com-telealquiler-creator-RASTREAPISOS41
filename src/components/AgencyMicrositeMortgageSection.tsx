import { useMemo, useState } from 'react';
import { Check, Handshake, Home, MapPin, MessageCircle } from 'lucide-react';
import {
  type AgencyMicrositeConfig,
  calculateAgencyMortgage,
} from '../lib/agencyMicrosite';

interface AgencyMicrositeMortgageSectionProps {
  agency: AgencyMicrositeConfig;
  onContactWithMortgage: (message: string, subject: string) => void;
}

export function AgencyMicrositeMortgageSection({
  agency,
  onContactWithMortgage,
}: AgencyMicrositeMortgageSectionProps) {
  const [priceStr, setPriceStr] = useState('180000');
  const [savingsStr, setSavingsStr] = useState('50000');
  const [years, setYears] = useState(30);
  const [interestRate, setInterestRate] = useState(3.0);
  const [isNewBuild, setIsNewBuild] = useState(false);

  const numericPrice = Math.max(0, Number(priceStr.replace(/[^\d]/g, '')) || 0);
  const numericSavings = Math.max(0, Number(savingsStr.replace(/[^\d]/g, '')) || 0);

  const calc = useMemo(
    () =>
      calculateAgencyMortgage({
        price: numericPrice,
        savings: numericSavings,
        years,
        interestRatePct: interestRate,
        isNewBuild,
      }),
    [numericPrice, numericSavings, years, interestRate, isNewBuild]
  );

  const fmtEur = (n: number) => `${Math.round(n).toLocaleString('es-ES')} €`;
  const partnerNote =
    agency.mortgagePartnerNote ||
    'Somos colaboradores del Banco Santander y tendrás un trato preferencial.';
  const cleanWhatsapp = agency.whatsapp.replace(/\D+/g, '');

  const handleHelpClick = () => {
    const summary = `Hola, he calculado mi hipoteca en vuestra web (${isNewBuild ? 'Obra nueva' : 'Segunda mano'}): precio ${fmtEur(numericPrice)}, ahorros ${fmtEur(numericSavings)}, plazo ${years} años, interés ${interestRate.toFixed(2).replace('.', ',')}%. Cuota orientativa: ${fmtEur(calc.monthlyPayment)}/mes. ¿Me ayudáis a conseguirla?`;
    onContactWithMortgage(summary, `Estudio hipoteca · ${fmtEur(numericPrice)}`);
  };

  return (
    <section
      data-testid="microsite-mortgage-page"
      className="min-h-[82vh] px-5 py-12 text-white sm:px-8 sm:py-14"
      style={{ backgroundColor: '#07090C' }}
    >
      <div className="mx-auto max-w-md sm:max-w-[520px]">
        <h1 className="font-editorial-serif text-3xl font-bold tracking-tight sm:text-[38px]">
          Calcula tu{' '}
          <span style={{ color: agency.colors.accent }}>hipoteca</span>
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-white/75">
          Mete el precio del piso que quieres comprar y mira al momento cuánto pagarías al mes.{' '}
          <strong className="text-white">Y nosotros te ayudamos a conseguirla.</strong>
        </p>

        {/* Price input */}
        <div className="mt-7 space-y-5">
          <div>
            <label htmlFor="ms-mortgage-price" className="block text-xs font-bold text-white">
              Precio del piso
            </label>
            <div className="mt-1.5 flex h-12 items-center rounded-xl bg-white px-4 text-[#111317]">
              <input
                id="ms-mortgage-price"
                type="text"
                inputMode="numeric"
                value={numericPrice ? numericPrice.toLocaleString('es-ES') : ''}
                onChange={(e) => setPriceStr(e.target.value)}
                className="w-full bg-transparent text-base font-bold tabular-nums outline-none"
              />
              <span className="ml-2 text-sm font-bold text-[#5F6570]">€</span>
            </div>
          </div>

          <div>
            <label htmlFor="ms-mortgage-savings" className="block text-xs font-bold text-white">
              Lo que tienes ahorrado
            </label>
            <div className="mt-1.5 flex h-12 items-center rounded-xl bg-white px-4 text-[#111317]">
              <input
                id="ms-mortgage-savings"
                type="text"
                inputMode="numeric"
                value={numericSavings ? numericSavings.toLocaleString('es-ES') : ''}
                onChange={(e) => setSavingsStr(e.target.value)}
                className="w-full bg-transparent text-base font-bold tabular-nums outline-none"
              />
              <span className="ml-2 text-sm font-bold text-[#5F6570]">€</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold">
              <label htmlFor="ms-mortgage-years" className="text-white">
                Años para pagarla
              </label>
              <span className="tabular-nums" style={{ color: agency.colors.accent }}>
                {years} años
              </span>
            </div>
            <input
              id="ms-mortgage-years"
              type="range"
              min={5}
              max={40}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20"
              style={{ accentColor: agency.colors.accent }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold">
              <label htmlFor="ms-mortgage-rate" className="text-white">
                Interés del banco
              </label>
              <span className="tabular-nums" style={{ color: agency.colors.accent }}>
                {interestRate.toFixed(2).replace('.', ',')} %
              </span>
            </div>
            <input
              id="ms-mortgage-rate"
              type="range"
              min={1}
              max={7}
              step={0.05}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20"
              style={{ accentColor: agency.colors.accent }}
            />
          </div>

          <div>
            <p className="text-xs font-bold text-white">Tipo de vivienda</p>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsNewBuild(false)}
                className="h-10 rounded-full border text-xs font-extrabold transition-colors"
                style={{
                  borderColor: !isNewBuild ? agency.colors.accent : 'rgba(255,255,255,0.2)',
                  backgroundColor: !isNewBuild ? 'rgba(212,173,81,0.12)' : 'rgba(255,255,255,0.03)',
                  color: '#FFFFFF',
                }}
              >
                Segunda mano
              </button>
              <button
                type="button"
                onClick={() => setIsNewBuild(true)}
                className="h-10 rounded-full border text-xs font-extrabold transition-colors"
                style={{
                  borderColor: isNewBuild ? agency.colors.accent : 'rgba(255,255,255,0.2)',
                  backgroundColor: isNewBuild ? 'rgba(212,173,81,0.12)' : 'rgba(255,255,255,0.03)',
                  color: '#FFFFFF',
                }}
              >
                Obra nueva
              </button>
            </div>
          </div>
        </div>

        {/* Result Card */}
        <div
          className="mt-7 rounded-2xl border p-5 sm:p-6"
          style={{
            borderColor: 'rgba(212, 173, 81, 0.55)',
            background:
              'linear-gradient(180deg, rgba(212,173,81,0.09) 0%, rgba(17,19,23,0.95) 100%)',
          }}
        >
          <p className="text-center text-[11px] font-bold tracking-[0.14em] text-white/65 uppercase">
            Tu cuota al mes
          </p>
          <p
            data-testid="microsite-mortgage-monthly"
            className="mt-1.5 text-center font-editorial-serif text-4xl font-bold tabular-nums sm:text-5xl"
            style={{ color: agency.colors.accent }}
          >
            {numericPrice > 0 ? calc.monthlyPayment.toLocaleString('es-ES') : '—'}{' '}
            <span className="text-2xl sm:text-3xl">€</span>
            <span className="font-sans text-sm font-semibold text-white/75">/mes</span>
          </p>

          <dl className="mt-5 divide-y divide-white/10 text-xs sm:text-[13px]">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-white/75">Hipoteca que pedirías</dt>
              <dd className="font-bold text-white tabular-nums">{fmtEur(calc.loanAmount)}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-white/75">Lo que pones tú del piso</dt>
              <dd className="font-bold text-white tabular-nums">
                {fmtEur(calc.downPaymentForProperty)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-white/75">{calc.costsLabel}</dt>
              <dd className="font-bold text-white tabular-nums">{fmtEur(calc.purchaseCosts)}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-white/75">Ahorro mínimo que necesitas</dt>
              <dd
                className="font-bold tabular-nums"
                style={{ color: agency.colors.accent }}
              >
                {fmtEur(calc.minSavingsRecommended)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-white/75">Ingresos netos recomendados</dt>
              <dd className="font-bold text-white tabular-nums">
                {fmtEur(calc.recommendedNetIncome)}/mes
              </dd>
            </div>
          </dl>

          {calc.insufficientSavings && numericPrice > 0 && (
            <p className="mt-3 rounded-lg bg-amber-500/15 px-3 py-2 text-[11px] font-medium text-amber-200">
              Con los ahorros actuales necesitarías una financiación superior al 80 % habitual. Te orientamos sobre alternativas.
            </p>
          )}

          <p className="mt-4 text-[11px] leading-relaxed text-white/50">
            Cálculo orientativo. Los bancos suelen financiar hasta el 80 % del precio y piden que la cuota no pase del 35 % de tus ingresos. Los gastos son aproximados (impuestos de Comunidad Valenciana, notaría, registro, gestoría y tasación).
          </p>
        </div>

        {/* Partner box */}
        <div
          className="mt-5 rounded-2xl border bg-white px-5 py-4 text-center text-[#111317]"
          style={{ borderColor: agency.colors.accent }}
        >
          <p className="flex items-center justify-center gap-1.5 font-editorial-serif text-base font-bold">
            <Handshake className="h-4 w-4 text-[#B58B2E]" aria-hidden="true" />
            <span>Nosotros te ayudamos a conseguirla</span>
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
            {partnerNote}
          </p>
        </div>

        {/* WhatsApp CTA */}
        <button
          type="button"
          onClick={handleHelpClick}
          className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#22A94F] text-sm font-extrabold text-white transition-colors hover:bg-[#1b9243]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Quiero que me ayudéis con la hipoteca</span>
        </button>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[11px] text-white/60">
          <span className="inline-flex items-center gap-1">
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Inmobiliaria en {agency.city}
          </span>
          <a
            href={`https://wa.me/${cleanWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-white"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {agency.officeAddress.split('·')[0].trim()}
          </a>
          <span className="inline-flex items-center gap-1">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Sin compromiso
          </span>
        </div>
      </div>
    </section>
  );
}
