import { useId } from 'react';

/** Monograma PO con techo arquitectónico. Original de la marca. */
export function LogoSymbol({ className = 'h-12 w-12', title = 'Paty Olivares Real Estate' }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ead7a9" />
          <stop offset=".5" stopColor="#d2aa5a" />
          <stop offset="1" stopColor="#a97a39" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#g${id})`} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 54 L60 18 L106 54" strokeWidth="5" />
        <path d="M92 40 V26 h8 v20" strokeWidth="4" />
        <path d="M34 106 V48 h20 a17 17 0 0 1 0 34 H34" strokeWidth="6" />
        <circle cx="80" cy="80" r="27" strokeWidth="6" />
      </g>
      <g fill={`url(#g${id})`}>
        <rect x="73" y="73" width="7" height="7" rx="1" />
        <rect x="82" y="73" width="7" height="7" rx="1" />
        <rect x="73" y="82" width="7" height="7" rx="1" />
        <rect x="82" y="82" width="7" height="7" rx="1" />
      </g>
    </svg>
  );
}

/** Logotipo completo: variante escritorio (con eslogan opcional) y compacta para móvil. */
export function Logo({
  tone = 'light',
  compact = false,
  showSlogan = false,
  slogan = 'Tu nueva propiedad, nuestro mayor compromiso',
}: {
  tone?: 'light' | 'dark';
  compact?: boolean;
  showSlogan?: boolean;
  slogan?: string;
}) {
  const nameColor = tone === 'light' ? 'text-ivory' : 'text-navy-900';
  return (
    <span className="flex items-center gap-3">
      <LogoSymbol className={compact ? 'h-11 w-11' : 'h-14 w-14 md:h-16 md:w-16'} />
      <span className={`hidden h-12 w-px bg-gradient-to-b from-gold-200 via-gold-400 to-gold-600 ${compact ? '' : 'sm:block'}`} />
      <span className="flex flex-col leading-none">
        <span className={`font-display font-semibold ${nameColor} ${compact ? 'text-xl' : 'text-2xl md:text-[2rem]'}`}>Paty Olivares</span>
        <span className={`mt-1 font-sans uppercase tracking-[0.42em] text-gold-400 ${compact ? 'text-[0.55rem]' : 'text-[0.62rem] md:text-xs'}`}>
          Real Estate
        </span>
        {showSlogan && (
          <span className={`mt-1.5 hidden font-display italic md:block ${tone === 'light' ? 'text-ivory/80' : 'text-navy-700'} text-sm`}>{slogan}</span>
        )}
      </span>
    </span>
  );
}
