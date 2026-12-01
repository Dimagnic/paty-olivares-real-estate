import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Building2, ExternalLink, Inbox, LayoutDashboard, LogOut, Menu, Palette, Phone, ShieldAlert, Users, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ConfigNotice } from '@/components/ui/ConfigNotice';
import { Button, Spinner } from '@/components/ui/Form';
import { Seo } from '@/components/ui/Seo';
import { useAuth } from '@/hooks/useAuth';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/propiedades', label: 'Propiedades', icon: Building2 },
  { to: '/admin/prospectos', label: 'Prospectos', icon: Users },
  { to: '/admin/solicitudes', label: 'Solicitudes', icon: Inbox, badge: 'pending' as const },
  { to: '/admin/marca', label: 'Marca', icon: Palette },
  { to: '/admin/contacto', label: 'Datos de contacto', icon: Phone },
];

export default function AdminLayout() {
  const { session, isAdmin, loading, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(0);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!isAdmin) return;
    supabase
      .from('inquiries')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pendiente')
      .then(({ count }) => setPending(count ?? 0));
  }, [isAdmin, pathname]);

  if (!isSupabaseConfigured) return <div className="min-h-screen bg-ivory p-10"><ConfigNotice /></div>;
  if (loading) return <Spinner label="Verificando sesión…" />;
  if (!session) return <Navigate to="/admin/login" replace state={{ from: pathname }} />;
  if (!profile) return <Spinner label="Cargando perfil…" />;
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ivory p-6 text-center">
        <ShieldAlert className="h-12 w-12 text-gold-600" />
        <h1 className="font-display text-3xl font-semibold">Tu cuenta no tiene permisos de administrador</h1>
        <p className="max-w-md text-navy-500">Sesión iniciada como {session.user.email}. Solicita a un administrador que te asigne el rol desde Supabase.</p>
        <Button variant="navy" onClick={signOut}>Cerrar sesión</Button>
      </div>
    );
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 p-4" aria-label="Panel">
      {NAV.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-gradient-to-r from-gold-300 to-gold-500 text-navy-950' : 'text-ivory/80 hover:bg-white/5 hover:text-ivory'}`}
        >
          <Icon className="h-5 w-5" /> <span className="flex-1">{label}</span>
          {badge && pending > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">{pending}</span>}
        </NavLink>
      ))}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-ivory/70 hover:bg-white/5"><ExternalLink className="h-5 w-5" /> Ver sitio público</Link>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-ivory/70 hover:bg-white/5"><LogOut className="h-5 w-5" /> Cerrar sesión</button>
        <p className="truncate px-4 pt-2 text-xs text-ivory/40">{profile.email}</p>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f4f1ea]">
      <Seo title="Panel administrativo" noindex />
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-navy-950 lg:flex">
        <div className="border-b border-white/10 p-5"><Logo compact /></div>
        {nav}
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between bg-navy-950 px-4 py-3 lg:hidden">
        <Logo compact />
        <button onClick={() => setOpen(true)} className="p-2 text-ivory" aria-label="Abrir menú"><Menu className="h-6 w-6" /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="flex w-72 flex-col bg-navy-950">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <Logo compact />
              <button onClick={() => setOpen(false)} className="text-ivory" aria-label="Cerrar menú"><X className="h-6 w-6" /></button>
            </div>
            {nav}
          </div>
          <div className="flex-1 bg-navy-950/50" onClick={() => setOpen(false)} />
        </div>
      )}

      <main className="p-4 md:p-8 lg:ml-64">
        <Outlet />
      </main>
    </div>
  );
}

export function AdminTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-4xl font-semibold text-navy-900">{title}</h1>
        {subtitle && <p className="mt-1 text-navy-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Card({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-2xl bg-white p-6 shadow-card ${className}`}>{children}</div>;
}
