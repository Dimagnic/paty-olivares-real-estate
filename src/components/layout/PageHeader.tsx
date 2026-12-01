import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export function PageHeader({ eyebrow, title, subtitle, crumbs = [], children }: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  crumbs?: { to?: string; label: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-ivory">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(38,71,119,.9),transparent_55%)]" />
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-gold-500/20" />
      <div className="relative mx-auto max-w-7xl px-6 pb-14 pt-10 md:pb-20 md:pt-14">
        <nav aria-label="Ruta" className="mb-6 flex flex-wrap items-center gap-1 text-xs text-ivory/60">
          <Link to="/" className="hover:text-gold-300">Inicio</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3" />
              {c.to ? <Link to={c.to} className="hover:text-gold-300">{c.label}</Link> : <span className="text-ivory/85">{c.label}</span>}
            </span>
          ))}
        </nav>
        {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.35em] text-gold-400">{eyebrow}</p>}
        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight md:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-lg text-ivory/75">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionTitle({ eyebrow, title, subtitle, center = true }: { eyebrow?: string; title: string; subtitle?: string; center?: boolean }) {
  return (
    <div className={`mb-10 ${center ? 'text-center' : ''}`}>
      {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.35em] text-gold-600">{eyebrow}</p>}
      <div className={`flex items-center gap-5 ${center ? 'justify-center' : ''}`}>
        {center && <span className="hidden h-px w-24 bg-gradient-to-r from-transparent to-gold-400 md:block" />}
        <h2 className="font-display text-4xl font-semibold text-navy-900 md:text-5xl">{title}</h2>
        {center && <span className="hidden h-px w-24 bg-gradient-to-l from-transparent to-gold-400 md:block" />}
      </div>
      {subtitle && <p className={`mt-3 text-navy-500 ${center ? 'mx-auto max-w-2xl' : 'max-w-2xl'}`}>{subtitle}</p>}
    </div>
  );
}
