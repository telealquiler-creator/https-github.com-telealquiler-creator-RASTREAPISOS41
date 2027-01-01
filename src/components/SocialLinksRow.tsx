export const RASTREAPISOS_SOCIAL_LINKS = [
  {
    id: 'facebook',
    label: 'Facebook',
    href: 'https://www.facebook.com/rastreapisos',
  },
  {
    id: 'x',
    label: 'X',
    href: 'https://x.com/rastreapisos',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    href: 'https://www.youtube.com/@pisoparticular7815',
  },
] as const;

interface SocialLinksRowProps {
  compact?: boolean;
  align?: 'start' | 'center';
}

export function SocialLinksRow({ compact = false, align = 'start' }: SocialLinksRowProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-2.5 ${
        align === 'center' ? 'justify-center' : 'justify-start'
      }`}
    >
      <span className="text-[11px] font-bold tracking-wide text-[#4f6278] uppercase">
        Síguenos:
      </span>
      <div className="flex items-center gap-2">
        {RASTREAPISOS_SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`RastreaPisos en ${item.label}`}
            title={`RastreaPisos en ${item.label}`}
            data-testid={`footer-social-${item.id}`}
            className={`inline-flex items-center justify-center rounded-full border border-[#d6dee8] bg-white text-[#06143d] transition-colors hover:border-[#ff4d36] hover:bg-[#ff4d36] hover:text-white ${
              compact ? 'h-8 w-8' : 'h-9 w-9'
            }`}
          >
            {item.id === 'facebook' && (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-current"
                aria-hidden="true"
              >
                <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.13A22.7 22.7 0 0 0 14.31 4c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32Z" />
              </svg>
            )}
            {item.id === 'x' && (
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 fill-current"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
              </svg>
            )}
            {item.id === 'youtube' && (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-current"
                aria-hidden="true"
              >
                <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.51 3.55 12 3.55 12 3.55s-7.51 0-9.38.51A3.02 3.02 0 0 0 .5 6.2C0 8.08 0 12 0 12s0 3.92.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.87.51 9.38.51 9.38.51s7.51 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.8ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z" />
              </svg>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
