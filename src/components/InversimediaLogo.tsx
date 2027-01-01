interface InversimediaLogoProps {
  /** Compact mode renders the full logo on a smaller white badge suited for headers and banners. */
  variant?: 'full' | 'badge' | 'icon';
  className?: string;
}

/**
 * Vector recreation of the official INVERSIMEDIA logo (charcoal gray #595959 + orange #FF9400).
 * Always stays legible on dark obsidian surfaces via a crisp white rounded container in `badge` mode.
 */
export function InversimediaLogo({
  variant = 'badge',
  className = '',
}: InversimediaLogoProps) {
  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 88 76"
        role="img"
        aria-label="INVERSIMEDIA"
        className={className || 'h-9 w-auto'}
      >
        <circle cx="15" cy="11" r="8" fill="#FF9400" />
        <rect x="6" y="24" width="18" height="46" rx="4" fill="#595959" />
        <path
          d="M23 70V24h14.5l13 24.5L63.5 24H78v46H64V44L54.2 62h-7.4L37 44v26H23z"
          fill="#FF9400"
        />
      </svg>
    );
  }

  const svg = (
    <svg
      viewBox="0 0 404 76"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="INVERSIMEDIA"
      className={
        variant === 'full'
          ? className || 'block h-9 w-auto shrink-0'
          : 'block h-7 w-auto shrink-0'
      }
    >
      {/* i dot */}
      <circle cx="18" cy="12" r="8" fill="#FF9400" />
      {/* i stem */}
      <rect x="9" y="24" width="17" height="46" rx="4" fill="#595959" />
      {/* M mark */}
      <path
        d="M25 70V24h14.5l13 24.5L65.5 24H80v46H66V44.5L56.2 62.5h-7.4L39 44.5V70H25z"
        fill="#FF9400"
      />
      {/* INVERSIMEDIA wordmark */}
      <text
        x="102"
        y="55"
        fontFamily="Inter, 'Helvetica Neue', Arial, sans-serif"
        fontSize="35"
        fontWeight="800"
        letterSpacing="0.4"
      >
        <tspan fill="#595959">INVERSI</tspan>
        <tspan fill="#FF9400">MEDIA</tspan>
      </text>
    </svg>
  );

  if (variant === 'full') return svg;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg bg-white px-2.5 py-1.5 shadow-xs ${className}`}
    >
      {svg}
    </span>
  );
}
