import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, Facebook, Instagram, Linkedin, Lock, Mail, MapPin, Menu, Phone, X, Youtube } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { TikTokIcon, WhatsAppIcon } from '@/components/ui/icons';
import { useSettings } from '@/hooks/useSettings';
import { CATEGORIES } from '@/lib/constants';
import { generalWhatsappMessage, waLink, whatsappNumber } from '@/lib/whatsapp';
import { onlyDigits } from '@/lib/format';

const SERVICES = [
  { to: '/servicios', label: 'Servicios inmobiliarios' },
  { to: '/compra-y-venta', label: 'Compra y venta' },
  { to: '/arrendamiento', label: 'Arrendamiento' },
  { to: '/publica-tu-propiedad', label: 'Publica tu propiedad' },
];

function Dropdown({ label, items }: { label: string; items: { to: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        className="flex items-center gap-1 rounded-full px-4 py-2 text-[0.95rem] font-medium text-ivory/90 hover:text-gold-300"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {label} <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 pt-2">
          <div className="min-w-[230px] overflow-hidden rounded-2xl border border-gold-500/20 bg-navy-900/95 p-2 shadow-luxe backdrop-blur">
            {items.map((i) => (
              <Link key={i.to} to={i.to} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-2.5 text-sm text-ivory/85 hover:bg-white/5 hover:text-gold-300">
                {i.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SocialLinks({ className = 'h-5 w-5' }: { className?: string }) {
  const { settings: s } = useSettings();
  const links = [
    { href: s?.facebook_url, icon: <Facebook className={className} />, label: 'Facebook' },
    { href: s?.instagram_url, icon: <Instagram className={className} />, label: 'Instagram' },
    { href: s?.youtube_url, icon: <Youtube className={className} />, label: 'YouTube' },
    { href: s?.linkedin_url, icon: <Linkedin className={className} />, label: 'LinkedIn' },
    { href: s?.tiktok_url, icon: <TikTokIcon className={className} />, label: 'TikTok' },
  ].filter((l) => l.href);
  if (!links.length) return null;
  return (
    <div className="flex items-center gap-3">
      {links.map((l) => (
        <a key={l.label} href={l.href!} target="_blank" rel="noopener noreferrer" aria-label={l.label} className="transition hover:text-gold-300">
          {l.icon}
        </a>
      ))}
    </div>
  );
}

function Header() {
  const { settings } = useSettings();
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const wa = whatsappNumber(settings);

  useEffect(() => { setMobile(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-[0.95rem] font-medium transition ${isActive ? 'bg-gradient-to-r from-gold-300 to-gold-500 text-navy-950' : 'text-ivory/90 hover:text-gold-300'}`;

  const propertyItems = [{ to: '/propiedades', label: 'Todas las propiedades' }, ...CATEGORIES.map((c) => ({ to: `/propiedades/${c.path}`, label: c.plural }))];

  return (
    <>
      {/* Barra superior */}
      <div className="hidden border-b border-gold-500/30 bg-navy-950 text-ivory/90 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2.5 text-sm">
          <div className="flex items-center gap-7">
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-gold-400" /> {settings?.public_address || 'Puebla, México'}</span>
            {settings?.phone && (
              <a href={`tel:+${onlyDigits(settings.phone)}`} className="flex items-center gap-2 hover:text-gold-300"><Phone className="h-4 w-4 text-gold-400" /> {settings.phone}</a>
            )}
            {wa && (
              <a href={waLink(wa, generalWhatsappMessage(settings))} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-gold-300">
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Contáctame por WhatsApp
              </a>
            )}
          </div>
          <SocialLinks className="h-4 w-4" />
        </div>
      </div>

      <header className={`sticky top-0 z-40 transition-all ${scrolled ? 'bg-navy-950/95 shadow-luxe backdrop-blur' : 'bg-navy-950'}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <Link to="/" aria-label="Inicio — Paty Olivares Real Estate" className="shrink-0">
            <span className="hidden lg:block"><Logo showSlogan={!scrolled} slogan={settings?.slogan} /></span>
            <span className="lg:hidden"><Logo compact /></span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
            <NavLink to="/" end className={navCls}>Inicio</NavLink>
            <Dropdown label="Propiedades" items={propertyItems} />
            <Dropdown label="Servicios" items={SERVICES} />
            <NavLink to="/sobre-paty" className={navCls}>Sobre Paty</NavLink>
            <NavLink to="/contacto" className={navCls}>Contacto</NavLink>
          </nav>

          <div className="flex items-center gap-2">
            {wa ? (
              <a
                href={waLink(wa, generalWhatsappMessage(settings))}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-2 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-5 py-3 text-sm font-bold text-navy-950 shadow-[0_10px_30px_-12px_rgba(196,150,74,.8)] sm:inline-flex"
              >
                <WhatsAppIcon /> Escríbeme
              </a>
            ) : (
              <Link to="/contacto" className="hidden rounded-full bg-gradient-to-r from-gold-300 to-gold-500 px-5 py-3 text-sm font-bold text-navy-950 sm:inline-flex">Escríbeme</Link>
            )}
            <button className="rounded-full p-2.5 text-ivory lg:hidden" onClick={() => setMobile((m) => !m)} aria-label={mobile ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={mobile}>
              {mobile ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobile && (
          <nav className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-gold-500/20 bg-navy-950 px-4 pb-6 lg:hidden" aria-label="Menú móvil">
            {[{ to: '/', label: 'Inicio' }, ...propertyItems, ...SERVICES, { to: '/sobre-paty', label: 'Sobre Paty' }, { to: '/contacto', label: 'Contacto' }].map((i) => (
              <NavLink key={i.to} to={i.to} end className={({ isActive }) => `block border-b border-white/5 px-2 py-3.5 text-base ${isActive ? 'text-gold-300' : 'text-ivory/90'}`}>
                {i.label}
              </NavLink>
            ))}
            {wa && (
              <a href={waLink(wa, generalWhatsappMessage(settings))} target="_blank" rel="noopener noreferrer" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 py-3.5 font-bold text-navy-950">
                <WhatsAppIcon /> Escríbeme por WhatsApp
              </a>
            )}
          </nav>
        )}
      </header>
    </>
  );
}

function Footer() {
  const { settings } = useSettings();
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-950 text-ivory/80">
      <div className="h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
      {/* Franja de contacto */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-6 py-7 text-ivory lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-10">
            <span className="flex items-center gap-3"><MapPin className="h-6 w-6 text-gold-400" /> {settings?.public_address || 'Puebla, México'}</span>
            {settings?.phone && (
              <a href={`tel:+${onlyDigits(settings.phone)}`} className="flex items-center gap-3 hover:text-gold-300"><Phone className="h-6 w-6 text-gold-400" /> {settings.phone}</a>
            )}
            {settings?.email && (
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 break-all hover:text-gold-300"><Mail className="h-6 w-6 shrink-0 text-gold-400" /> {settings.email}</a>
            )}
          </div>
          <div className="flex items-center gap-4 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-6 py-3 font-semibold text-navy-950 [&_a:hover]:text-navy-600">
            Sígueme en redes
            <SocialLinks className="h-5 w-5" />
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">
        <div className="space-y-4">
          <Logo compact />
          <p className="font-display text-lg italic text-gold-200">{settings?.slogan || 'Tu nueva propiedad, nuestro mayor compromiso'}</p>
          <SocialLinks />
        </div>
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-gold-400">Propiedades</h3>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.value}><Link to={`/propiedades/${c.path}`} className="hover:text-gold-300">{c.plural}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-gold-400">Servicios</h3>
          <ul className="space-y-2 text-sm">
            {SERVICES.map((s) => (
              <li key={s.to}><Link to={s.to} className="hover:text-gold-300">{s.label}</Link></li>
            ))}
            <li><Link to="/sobre-paty" className="hover:text-gold-300">Sobre Paty</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-5 text-xs text-ivory/50 md:flex-row">
          <p>© {year} {settings?.brand_name || 'Paty Olivares Real Estate'}. Todos los derechos reservados.</p>
          <CeroBadge />
          <div className="flex gap-5">
            <Link to="/aviso-de-privacidad" className="hover:text-gold-300">Aviso de privacidad</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function WhatsAppFloat() {
  const { settings } = useSettings();
  const wa = whatsappNumber(settings);
  const { pathname } = useLocation();
  if (!wa || pathname.startsWith('/propiedad/')) return null; // la ficha tiene su propio botón con mensaje del inmueble
  return (
    <a
      href={waLink(wa, generalWhatsappMessage(settings))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex flex-col items-center gap-1"
    >
      <span className="flex rounded-full bg-[#25D366] p-4 text-white shadow-luxe transition group-hover:scale-105">
        <WhatsAppIcon className="h-7 w-7" />
      </span>
      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy-900 shadow-card">¡Contáctame!</span>
    </a>
  );
}

/** Cápsula de crédito del desarrollador (Cero+), con los colores originales del logo. */
function CeroBadge() {
  return (
    <a
      href="https://cero-new-generation-e19z.vercel.app/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Diseñado por Cero+"
      className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] py-1.5 pl-4 pr-3 text-[0.7rem] text-ivory/60 transition hover:border-red-500/60 hover:bg-white/10"
    >
      Diseñado por
      <svg viewBox="0 0 102 40" className="h-6 w-auto" aria-hidden="true">
        <text x="0" y="31" fontFamily="Manrope, 'Helvetica Neue', Arial, sans-serif" fontSize="34" fontWeight="700" letterSpacing="-1.5" fill="#ffffff">Cer</text>
        <circle cx="84" cy="19" r="13" fill="none" stroke="#e30613" strokeWidth="5.5" />
        <rect x="81.7" y="12" width="4.6" height="14" rx="0.5" fill="#9ca3af" />
        <rect x="77" y="16.7" width="14" height="4.6" rx="0.5" fill="#9ca3af" />
        <path d="M68 35 L74.5 26.5 L72 25.5 L77.5 22.5 L76.5 28.5 L74.6 27.2 L70.4 36.4 Z" fill="#ffffff" stroke="#050d1a" strokeWidth="1.4" paintOrder="stroke" />
      </svg>
    </a>
  );
}

function AdminFloat() {
  const { pathname } = useLocation();
  const raised = pathname.startsWith('/propiedad/'); // en móvil la ficha tiene una barra fija abajo
  return (
    <Link
      to="/admin"
      aria-label="Panel administrativo"
      title="Panel administrativo"
      className={`fixed left-5 z-40 flex items-center gap-2 rounded-full border border-gold-400/40 bg-navy-950/90 px-4 py-3 text-sm font-semibold text-gold-300 shadow-luxe backdrop-blur transition hover:scale-105 hover:bg-navy-900 ${raised ? 'bottom-24 lg:bottom-5' : 'bottom-5'}`}
    >
      <Lock className="h-5 w-5" />
      <span className="hidden sm:inline">Panel</span>
    </Link>
  );
}

export default function PublicLayout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-gold-300 focus:p-3">Saltar al contenido</a>
      <Header />
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
      <AdminFloat />
    </div>
  );
}
