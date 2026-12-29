/** Frente do carro da marca. `lights` é a cor dos faróis. */
export function CarMark({
  lights = 'currentColor',
  className,
}: {
  lights?: string;
  className?: string;
}) {
  return (
    <svg viewBox="8 12 48 42" className={className} aria-hidden>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M21 13h22a4 4 0 0 1 3.8 2.700L51.500 29A7 7 0 0 1 55 35v11h-4v3a4 4 0 0 1-8 0v-3H21v3a4 4 0 0 1-8 0v-3H9V35a7 7 0 0 1 3.500-6l4.700-13.300A4 4 0 0 1 21 13Zm.700 4-3.800 11h28.200l-3.800-11Z"
      />
      <circle cx="18" cy="37" r="4" fill={lights} />
      <circle cx="46" cy="37" r="4" fill={lights} />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <CarMark lights="var(--yellow)" />
      Market
    </span>
  );
}
