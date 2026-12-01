import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Eye, Inbox, Plus, Star, Users } from 'lucide-react';
import { Badge, Spinner, buttonClass } from '@/components/ui/Form';
import { CATEGORIES, INQUIRY_TYPES, LEAD_STATUSES, labelOf } from '@/lib/constants';
import { formatDate } from '@/lib/format';
import { friendlyError, supabase } from '@/lib/supabase';
import type { Inquiry, Lead, Property } from '@/lib/types';
import { AdminTitle, Card } from './AdminLayout';

type Row = Pick<Property, 'category' | 'status' | 'is_published' | 'is_featured' | 'is_demo' | 'operation'>;

export default function Dashboard() {
  const [props, setProps] = useState<Row[]>([]);
  const [leads, setLeads] = useState<Pick<Lead, 'status' | 'source' | 'created_at'>[]>([]);
  const [recent, setRecent] = useState<Inquiry[]>([]);
  const [pending, setPending] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [p, l, r, pend] = await Promise.all([
          supabase.from('properties').select('category, status, is_published, is_featured, is_demo, operation'),
          supabase.from('leads').select('status, source, created_at'),
          supabase.from('inquiries').select('*, leads(id, full_name, email, phone), properties(code, title, slug)').order('created_at', { ascending: false }).limit(6),
          supabase.from('inquiries').select('id', { count: 'exact', head: true }).eq('status', 'pendiente'),
        ]);
        for (const res of [p, l, r, pend]) if (res.error) throw res.error;
        setProps((p.data ?? []) as Row[]);
        setLeads((l.data ?? []) as Lead[]);
        setRecent((r.data ?? []) as Inquiry[]);
        setPending(pend.count ?? 0);
      } catch (e) {
        setError(friendlyError(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Spinner />;
  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;

  const real = props.filter((p) => !p.is_demo);
  const published = props.filter((p) => p.is_published && p.status !== 'archivada').length;
  const available = props.filter((p) => p.status === 'disponible').length;
  const closed = props.filter((p) => p.status === 'vendida' || p.status === 'rentada').length;
  const monthAgo = Date.now() - 30 * 864e5;
  const newLeads30 = leads.filter((l) => new Date(l.created_at).getTime() > monthAgo).length;

  const stats = [
    { label: 'Propiedades publicadas', value: published, icon: Eye, to: '/admin/propiedades' },
    { label: 'Disponibles', value: available, icon: Building2, to: '/admin/propiedades' },
    { label: 'Vendidas / rentadas', value: closed, icon: CheckCircle2, to: '/admin/propiedades' },
    { label: 'Destacadas en portada', value: props.filter((p) => p.is_featured).length, icon: Star, to: '/admin/propiedades' },
    { label: 'Prospectos (30 días)', value: newLeads30, icon: Users, to: '/admin/prospectos' },
    { label: 'Solicitudes pendientes', value: pending, icon: Inbox, to: '/admin/solicitudes' },
  ];

  const byCategory = CATEGORIES.map((c) => ({ label: c.plural, value: props.filter((p) => p.category === c.value && p.status !== 'archivada').length }));
  const byLeadStatus = LEAD_STATUSES.map((s) => ({ label: s.label, value: leads.filter((l) => l.status === s.value).length }));
  const max = (arr: { value: number }[]) => Math.max(1, ...arr.map((a) => a.value));

  return (
    <>
      <AdminTitle
        title="Dashboard"
        subtitle={`Resumen al ${formatDate(new Date().toISOString())}`}
        actions={<Link to="/admin/propiedades/nueva" className={buttonClass('gold')}><Plus className="h-4 w-4" /> Nueva propiedad</Link>}
      />

      {real.length === 0 && (
        <Card className="mb-8 border border-gold-300 bg-gold-50">
          <p className="font-semibold text-navy-900">¡Bienvenida, Paty! Aún no registras inmuebles propios.</p>
          <p className="mt-1 text-sm text-navy-600">
            {props.some((p) => p.is_demo)
              ? 'El sitio muestra propiedades de demostración. Cuando registres las tuyas, podrás eliminarlas desde Propiedades → “Eliminar contenido demo”.'
              : 'Registra tu primera propiedad para que aparezca en el catálogo.'}
          </p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-card transition hover:shadow-luxe">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-950 text-gold-300"><Icon className="h-6 w-6" /></span>
            <span>
              <span className="block font-display text-4xl font-semibold leading-none">{value}</span>
              <span className="text-sm text-navy-500">{label}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <Card>
          <h2 className="mb-5 font-display text-2xl font-semibold">Inventario por tipo</h2>
          <ul className="space-y-3">
            {byCategory.map((r) => (
              <li key={r.label}>
                <div className="mb-1 flex justify-between text-sm"><span>{r.label}</span><span className="font-semibold">{r.value}</span></div>
                <div className="h-2 rounded-full bg-navy-50"><div className="h-2 rounded-full bg-gradient-to-r from-gold-300 to-gold-600" style={{ width: `${(r.value / max(byCategory)) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-5 font-display text-2xl font-semibold">Embudo de prospectos</h2>
          <ul className="space-y-3">
            {byLeadStatus.map((r) => (
              <li key={r.label}>
                <div className="mb-1 flex justify-between text-sm"><span>{r.label}</span><span className="font-semibold">{r.value}</span></div>
                <div className="h-2 rounded-full bg-navy-50"><div className="h-2 rounded-full bg-navy-700" style={{ width: `${(r.value / max(byLeadStatus)) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">Últimas solicitudes</h2>
            <Link to="/admin/solicitudes" className="text-sm font-semibold text-gold-700">Ver todas</Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-navy-400">Aún no hay solicitudes.</p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {recent.map((i) => (
                <li key={i.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{i.leads?.full_name ?? 'Sin nombre'}</span>
                    {i.status === 'pendiente' && <Badge className="bg-gold-100 text-gold-800">Pendiente</Badge>}
                  </div>
                  <p className="text-xs text-navy-400">{labelOf(INQUIRY_TYPES, i.type)}{i.properties ? ` · ${i.properties.code}` : ''} · {formatDate(i.created_at, true)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
