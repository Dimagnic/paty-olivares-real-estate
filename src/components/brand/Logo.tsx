/** Símbolo de Olivares Inmuebles: cuatro círculos rojo, amarillo y azul. */
export function LogoSymbol({ className = 'h-12 w-12', title = 'Olivares Inmuebles' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 356 346" className={className} role="img" aria-label={title}>
      <circle cx="122" cy="100" r="98" fill="#e8141b" />
      <circle cx="292" cy="128" r="28" fill="#e3db16" />
      <circle cx="62" cy="272" r="58" fill="#e3db16" />
      <circle cx="281" cy="272" r="71" fill="#3a6cc0" />
    </svg>
  );
}

/** Logotipo completo: círculos + "OLIVARES INMUEBLES" (variantes para fondo oscuro y claro). */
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
  const dark = tone === 'dark';
  return (
    <span className="flex items-center gap-3">
      <LogoSymbol className={compact ? 'h-10 w-10' : 'h-12 w-12 md:h-14 md:w-14'} />
      <span className="flex flex-col leading-none" style={{ fontFamily: 'Montserrat, Manrope, sans-serif' }}>
        <span className={`font-semibold tracking-[0.16em] ${dark ? 'text-[#111]' : 'text-ivory'} ${compact ? 'text-lg' : 'text-xl md:text-[1.7rem]'}`}>OLIVARES</span>
        <span className={`mt-1.5 font-medium tracking-[0.52em] ${dark ? 'text-[#3a6cc0]' : 'text-[#7fa6ec]'} ${compact ? 'text-[0.6rem]' : 'text-[0.7rem] md:text-[0.82rem]'}`}>INMUEBLES</span>
        {showSlogan && (
          <span className={`mt-2 hidden font-display italic md:block ${dark ? 'text-navy-700' : 'text-ivory/75'} text-sm tracking-normal`}>{slogan}</span>
        )}
      </span>
    </span>
  );
}
