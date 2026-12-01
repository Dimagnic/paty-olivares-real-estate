import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Badge, Button, Input, Select, Spinner, buttonClass } from '@/components/ui/Form';
import { useToast } from '@/hooks/useToast';
import { PROPERTY_SELECT } from '@/lib/api';
import { CATEGORIES, OPERATIONS, PROPERTY_STATUSES, labelOf } from '@/lib/constants';
import { coverOf, formatDate, formatPrice } from '@/lib/format';
import { friendlyError, PROPERTY_BUCKET, supabase } from '@/lib/supabase';
import type { Property, PropertyStatus } from '@/lib/types';
import { AdminTitle } from './AdminLayout';

/** Borra un inmueble y sus fotografías de Storage. */
export async function deletePropertyCompletely(p: Property) {
  const paths = (p.property_images ?? []).map((i) => i.storage_path).filter(Boolean) as string[];
  if (paths.length) {
    const { error } = await supabase.storage.from(PROPERTY_BUCKET).remove(paths);
    if (error) throw error;
  }
  const { error } = await supabase.from('properties').delete().eq('id', p.id);
  if (error) throw error;
}

export default function PropertiesAdmin() {
  const { notify } = useToast();
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [toDelete, setToDelete] = useState<Property | null>(null);
  const [deleteDemo, setDeleteDemo] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('properties').select(PROPERTY_SELECT).order('created_at', { ascending: false });
    if (error) setError(friendlyError(error));
    else setItems((data ?? []) as Property[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter(
      (p) =>
        (!status || p.status === status) &&
        (!category || p.category === category) &&
        (!term || [p.title, p.code, p.zone].some((v) => v.toLowerCase().includes(term))),
    );
  }, [items, q, status, category]);

  const patch = async (p: Property, values: Partial<Property>, msg: string) => {
    setBusyId(p.id);
    const { error } = await supabase.from('properties').update(values).eq('id', p.id);
    setBusyId(null);
    if (error) return notify(friendlyError(error), 'error');
    setItems((list) => list.map((x) => (x.id === p.id ? { ...x, ...values } : x)));
    notify(msg);
  };

  const demoCount = items.filter((p) => p.is_demo).length;

  return (
    <>
      <AdminTitle
        title="Propiedades"
        subtitle={`${items.length} inmuebles registrados`}
        actions={
          <>
            {demoCount > 0 && <Button variant="outline" onClick={() => setDeleteDemo(true)}><Trash2 className="h-4 w-4" /> Eliminar contenido demo ({demoCount})</Button>}
            <Link to="/admin/propiedades/nueva" className={buttonClass('gold')}><Plus className="h-4 w-4" /> Nueva propiedad</Link>
          </>
        }
      />

      <div className="mb-6 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <Input placeholder="Buscar por título, código o zona" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Estado">
          <option value="">Todos los estados</option>
          {PROPERTY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Tipo">
          <option value="">Todos los tipos</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.plural}</option>)}
        </Select>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-card">
          <p className="font-display text-2xl">No hay propiedades {items.length ? 'con esos filtros' : 'registradas'}.</p>
          <Link to="/admin/propiedades/nueva" className={buttonClass('gold', 'mt-5')}><Plus className="h-4 w-4" /> Registrar propiedad</Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-navy-950 text-left text-xs uppercase tracking-wider text-ivory/80">
                <tr>
                  <th className="px-4 py-3">Propiedad</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-center">Publicada</th>
                  <th className="px-4 py-3 text-center">Destacada</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50">
                {filtered.map((p) => (
                  <tr key={p.id} className={busyId === p.id ? 'opacity-50' : ''}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={coverOf(p)} alt="" className="h-14 w-20 rounded-lg object-cover" loading="lazy" />
                        <div className="min-w-0">
                          <Link to={`/admin/propiedades/${p.id}`} className="block truncate font-semibold text-navy-900 hover:text-gold-700">{p.title}</Link>
                          <p className="text-xs text-navy-400">
                            {p.code} · {labelOf(CATEGORIES, p.category)} · {labelOf(OPERATIONS, p.operation)} · {p.zone}
                          </p>
                          <p className="text-[0.7rem] text-navy-300">Actualizada {formatDate(p.updated_at)} {p.is_demo && <Badge className="ml-1 bg-red-50 text-red-700">Demo</Badge>}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">{formatPrice(p)}</td>
                    <td className="px-4 py-3">
                      <Select
                        value={p.status}
                        onChange={(e) => patch(p, { status: e.target.value as PropertyStatus }, `Estado actualizado: ${labelOf(PROPERTY_STATUSES, e.target.value as PropertyStatus)}.`)}
                        className="w-40 py-2 text-sm"
                        aria-label={`Estado de ${p.code}`}
                      >
                        {PROPERTY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </Select>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => patch(p, { is_published: !p.is_published }, p.is_published ? 'Propiedad oculta del sitio.' : 'Propiedad publicada.')}
                        className={`rounded-full p-2 ${p.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-400'}`}
                        aria-label={p.is_published ? 'Ocultar del sitio' : 'Publicar'}
                        title={p.is_published ? 'Ocultar del sitio' : 'Publicar'}
                      >
                        {p.is_published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => patch(p, { is_featured: !p.is_featured }, p.is_featured ? 'Quitada de la portada.' : 'Destacada en la portada.')}
                        className={`rounded-full p-2 ${p.is_featured ? 'bg-gold-100 text-gold-700' : 'bg-stone-100 text-stone-400'}`}
                        aria-label={p.is_featured ? 'Quitar de destacadas' : 'Destacar en portada'}
                        title={p.is_featured ? 'Quitar de destacadas' : 'Destacar en portada'}
                      >
                        <Star className={`h-4 w-4 ${p.is_featured ? 'fill-current' : ''}`} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {p.is_published && p.status !== 'archivada' && (
                          <a href={`/propiedad/${p.slug}`} target="_blank" rel="noreferrer" className="rounded-full p-2 text-navy-500 hover:bg-navy-50" title="Ver en el sitio" aria-label="Ver en el sitio"><Eye className="h-4 w-4" /></a>
                        )}
                        <Link to={`/admin/propiedades/${p.id}`} className="rounded-full p-2 text-navy-500 hover:bg-navy-50" title="Editar" aria-label="Editar"><Pencil className="h-4 w-4" /></Link>
                        <button onClick={() => setToDelete(p)} className="rounded-full p-2 text-red-500 hover:bg-red-50" title="Eliminar" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="¿Eliminar propiedad?"
        message={
          <>
            Se eliminará <strong>{toDelete?.code} — {toDelete?.title}</strong>, sus fotografías y su historial. Esta acción no se puede deshacer.
            <br />
            <span className="mt-2 block text-navy-500">Si solo quieres retirarla del sitio, cambia su estado a <em>Archivada</em> o <em>Vendida</em> para conservar el historial.</span>
          </>
        }
        confirmLabel="Eliminar definitivamente"
        requireText={toDelete?.code}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await deletePropertyCompletely(toDelete);
            setItems((l) => l.filter((x) => x.id !== toDelete.id));
            notify('Propiedad eliminada.');
          } catch (e) {
            notify(friendlyError(e), 'error');
          }
        }}
      />

      <ConfirmDialog
        open={deleteDemo}
        title="¿Eliminar el contenido de demostración?"
        message={`Se eliminarán las ${demoCount} propiedades de ejemplo. Tus propiedades reales no se verán afectadas.`}
        confirmLabel="Eliminar demos"
        onClose={() => setDeleteDemo(false)}
        onConfirm={async () => {
          const { error } = await supabase.from('properties').delete().eq('is_demo', true);
          if (error) return notify(friendlyError(error), 'error');
          setItems((l) => l.filter((x) => !x.is_demo));
          notify('Contenido de demostración eliminado.');
        }}
      />
    </>
  );
}
