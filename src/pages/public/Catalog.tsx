import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, SearchX } from 'lucide-react';
import { useFavorites } from '@/hooks/useFavorites';
import { PageHeader } from '@/components/layout/PageHeader';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { SearchBar, type SearchValues } from '@/components/property/SearchBar';
import { ConfigNotice } from '@/components/ui/ConfigNotice';
import { Input, Select } from '@/components/ui/Form';
import { Seo } from '@/components/ui/Seo';
import { fetchPublicProperties, type PropertyFilters } from '@/lib/api';
import { CATEGORIES } from '@/lib/constants';
import { friendlyError, isSupabaseConfigured } from '@/lib/supabase';
import type { OperationType, Property, PropertyCategory } from '@/lib/types';

const PAGE_SIZE = 12;

export default function Catalog() {
  const { categoria } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const pathCategory = CATEGORIES.find((c) => c.path === categoria);

  const values: SearchValues = useMemo(
    () => ({
      category: pathCategory?.value ?? params.get('category') ?? '',
      operation: params.get('operation') ?? '',
      zone: params.get('zone') ?? '',
      min: params.get('min') ?? '',
      max: params.get('max') ?? '',
      rooms: params.get('rooms') ?? '',
    }),
    [params, pathCategory],
  );
  const q = params.get('q') ?? '';
  const sort = (params.get('sort') as PropertyFilters['sort']) || 'recientes';
  const page = Math.max(1, Number(params.get('page') || 1));
  const onlyFavs = params.get('favoritos') === '1';
  const { ids: favIds } = useFavorites();
  const favKey = onlyFavs ? favIds.join(',') : '';

  const [items, setItems] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qInput, setQInput] = useState(q);

  useEffect(() => { setQInput(q); }, [q]);

  useEffect(() => {
    if (!isSupabaseConfigured) return setLoading(false);
    let cancelled = false;
    setLoading(true);
    setError('');
    fetchPublicProperties({
      q,
      zone: values.zone,
      category: values.category as PropertyCategory | '',
      operation: values.operation as OperationType | '',
      minPrice: values.min ? Number(values.min) : null,
      maxPrice: values.max ? Number(values.max) : null,
      bedrooms: values.rooms ? Number(values.rooms) : null,
      sort,
      page,
      pageSize: PAGE_SIZE,
      ids: onlyFavs ? favKey.split(',').filter(Boolean) : null,
    })
      .then((r) => {
        if (cancelled) return;
        setItems(r.items);
        setTotal(r.total);
      })
      .catch((e) => !cancelled && setError(friendlyError(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [values, q, sort, page, onlyFavs, favKey]);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page');
    setParams(next);
  };

  const onSearch = (v: SearchValues) => {
    const next = new URLSearchParams();
    Object.entries({ ...v, q: qInput, sort: sort === 'recientes' ? '' : sort }).forEach(([k, val]) => {
      if (val && !(k === 'category' && pathCategory)) next.set(k, val);
    });
    // Si cambia la categoría, navega a la ruta de categoría correspondiente.
    const cat = CATEGORIES.find((c) => c.value === v.category);
    if (cat && cat.path !== categoria) {
      next.delete('category');
      navigate(`/propiedades/${cat.path}?${next}`);
    } else if (!v.category && pathCategory) navigate(`/propiedades?${next}`);
    else setParams(next);
  };

  const pages = Math.ceil(total / PAGE_SIZE);
  const title = pathCategory ? pathCategory.plural : 'Propiedades';

  return (
    <>
      <Seo title={`${title} en Puebla`} description={`${title} en venta y renta en Puebla, México. Encuentra tu próxima propiedad con Paty Olivares Real Estate.`} />
      <PageHeader eyebrow="Catálogo" title={`${title} en Puebla`} subtitle="Filtra por ubicación, operación, tipo, precio y habitaciones." crumbs={[{ to: pathCategory ? '/propiedades' : undefined, label: 'Propiedades' }, ...(pathCategory ? [{ label: pathCategory.plural }] : [])]} />

      <div className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 md:px-6">
        <SearchBar initial={values} onSearch={onSearch} />
      </div>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update({ q: qInput.trim() });
            }}
            className="flex w-full max-w-md gap-2"
          >
            <Input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Buscar por palabra clave o código (PO-0001)" aria-label="Buscar por palabra clave" />
          </form>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => update({ favoritos: onlyFavs ? '' : '1' })}
              aria-pressed={onlyFavs}
              className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${onlyFavs ? 'border-red-200 bg-red-50 text-red-700' : 'border-navy-100 bg-white text-navy-700 hover:border-gold-400'}`}
            >
              <Heart className={`h-4 w-4 ${onlyFavs ? 'fill-red-500 text-red-500' : ''}`} /> Favoritos ({favIds.length})
            </button>
            <span className="whitespace-nowrap text-sm text-navy-500">{loading ? 'Buscando…' : `${total} resultado${total === 1 ? '' : 's'}`}</span>
            <Select value={sort} onChange={(e) => update({ sort: e.target.value === 'recientes' ? '' : e.target.value })} aria-label="Ordenar" className="w-52 py-2.5">
              <option value="recientes">Más recientes</option>
              <option value="precio_asc">Menor precio</option>
              <option value="precio_desc">Mayor precio</option>
            </Select>
          </div>
        </div>

        {!isSupabaseConfigured ? (
          <ConfigNotice />
        ) : error ? (
          <p className="rounded-xl bg-red-50 p-4 text-center text-red-700">{error}</p>
        ) : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}</div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-white py-20 text-center shadow-card">
            <SearchX className="h-12 w-12 text-gold-500" />
            <p className="font-display text-2xl font-semibold">{onlyFavs ? 'Aún no guardas propiedades favoritas' : 'No encontramos propiedades con esos filtros'}</p>
            <p className="max-w-md text-navy-500">Prueba ampliar el rango de precio o la zona. También puedo buscar por ti: solicita una asesoría.</p>
            <div className="flex gap-3">
              <button onClick={() => navigate('/propiedades')} className="rounded-full border border-navy-200 px-5 py-2.5 text-sm font-semibold">Limpiar filtros</button>
              <button onClick={() => navigate('/contacto#asesoria')} className="rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-ivory">Solicitar asesoría</button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
        )}

        {pages > 1 && (
          <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Paginación">
            <button disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} className="rounded-full border border-navy-200 p-2.5 disabled:opacity-40" aria-label="Página anterior"><ChevronLeft className="h-5 w-5" /></button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => update({ page: String(n) })} aria-current={n === page ? 'page' : undefined} className={`h-10 w-10 rounded-full text-sm font-semibold ${n === page ? 'bg-navy-900 text-ivory' : 'border border-navy-200'}`}>{n}</button>
            ))}
            <button disabled={page >= pages} onClick={() => update({ page: String(page + 1) })} className="rounded-full border border-navy-200 p-2.5 disabled:opacity-40" aria-label="Página siguiente"><ChevronRight className="h-5 w-5" /></button>
          </nav>
        )}
      </section>
    </>
  );
}
