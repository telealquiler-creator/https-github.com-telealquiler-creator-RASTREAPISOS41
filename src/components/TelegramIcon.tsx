export function TelegramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.94 4.66c.29-1.2-.55-1.7-1.45-1.36L2.96 10.04c-1.19.47-1.17 1.13-.21 1.43l4.49 1.4 10.42-6.57c.49-.3.94-.13.57.2l-8.44 7.62-.31 4.65c.46 0 .66-.21.92-.46l2.2-2.14 4.58 3.38c.84.46 1.45.22 1.66-.78l3-14.11Z" />
    </svg>
  );
}
