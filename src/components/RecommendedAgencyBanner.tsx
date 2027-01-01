import {
  ArrowUpRight,
  Award,
  Compass,
  KeyRound,
  Landmark,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import type { AgencyMicrositeConfig } from '../lib/agencyMicrosite';
import {
  AGENCY_AD_VARIANTS,
  formatAgencyAdText,
  type AgencyAdCreativeVariant,
  type AgencyAdIconKey,
} from '../lib/agencyAds';
import { InversimediaLogo } from './InversimediaLogo';

interface RecommendedAgencyBannerProps {
  agency: AgencyMicrositeConfig;
  variant?: AgencyAdCreativeVariant;
  onOpenMicrosite: (slug: string) => void;
  onDismiss: () => void;
  showDismissButton?: boolean;
}

function VariantIcon({ icon, color }: { icon: AgencyAdIconKey; color: string }) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  const style = { color };
  switch (icon) {
    case 'award':
      return <Award className={cls} style={style} aria-hidden="true" />;
    case 'star':
      return <Star className={cls} style={style} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={cls} style={style} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={cls} style={style} aria-hidden="true" />;
    case 'trending':
      return <TrendingUp className={cls} style={style} aria-hidden="true" />;
    case 'key':
      return <KeyRound className={cls} style={style} aria-hidden="true" />;
    case 'landmark':
      return <Landmark className={cls} style={style} aria-hidden="true" />;
    case 'compass':
      return <Compass className={cls} style={style} aria-hidden="true" />;
  }
}

export function RecommendedAgencyBanner({
  agency,
  variant,
  onOpenMicrosite,
  onDismiss,
  showDismissButton = true,
}: RecommendedAgencyBannerProps) {
  const isInversimedia = agency.slug.toLowerCase() === 'inversimedia';
  const activeVariant = variant || AGENCY_AD_VARIANTS[0];
  const isLight = activeVariant.theme === 'light';

  const headline = formatAgencyAdText(activeVariant.headlineTemplate, agency);
  const subline = formatAgencyAdText(activeVariant.sublineTemplate, agency);
  const ctaLabel = formatAgencyAdText(activeVariant.ctaTemplate, agency);

  return (
    <aside
      data-testid="recommended-agency-banner"
      data-ad-variant={activeVariant.id}
      aria-label={`Agencia recomendada: ${agency.name} — ${headline}`}
      className="my-2 overflow-hidden rounded-xl border transition-colors"
      style={{
        backgroundColor: activeVariant.surfaceBg,
        borderColor: activeVariant.borderColor,
      }}
    >
      <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5 sm:items-center">
          {isInversimedia ? (
            <InversimediaLogo
              variant="badge"
              className="shrink-0 px-3 py-2"
            />
          ) : (
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg font-editorial-serif text-base font-bold tracking-wide"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
              aria-hidden="true"
            >
              {agency.monogram}
            </div>
          )}
          <div className="min-w-0">
            <p
              className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide uppercase"
              style={{ color: activeVariant.eyebrowColor }}
            >
              <VariantIcon icon={activeVariant.icon} color={activeVariant.eyebrowColor} />
              <span>
                {activeVariant.badge} · {agency.city}
              </span>
            </p>
            <p
              className={`mt-0.5 font-display text-sm font-extrabold sm:text-[15px] ${
                isLight ? 'text-[#06143d]' : 'text-white'
              }`}
            >
              {headline}
            </p>
            <p
              className={`mt-0.5 text-xs leading-snug ${
                isLight ? 'text-[#475569]' : 'text-white/75'
              }`}
            >
              {subline}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
          <button
            type="button"
            data-testid="recommended-agency-cta"
            onClick={() => onOpenMicrosite(agency.slug)}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-extrabold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: activeVariant.accentColor,
              color: activeVariant.accentTextColor,
            }}
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          {showDismissButton && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Ocultar aviso de agencia recomendada"
              title="Ocultar"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                isLight
                  ? 'text-[#64748b] hover:bg-black/5 hover:text-[#06143d]'
                  : 'text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
