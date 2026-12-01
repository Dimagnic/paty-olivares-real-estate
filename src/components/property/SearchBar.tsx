import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, DollarSign, Home, MapPin, Search, Tag } from 'lucide-react';
import { CATEGORIES, OPERATIONS } from '@/lib/constants';
import { fetchPublicZones } from '@/lib/api';
import { isSupabaseConfigured } from '@/lib/supabase';

export interface SearchValues {
  category: string;
  operation: string;
  zone: string;
  min: string;
  max: string;
  rooms: string;
}

export const emptySearch: SearchValues = { category: '', operation: '', zone: '', min: '', max: '', rooms: '' };

const PRICE_STEPS = [500000, 1000000, 2000000, 3000000, 5000000, 8000000, 12000000, 20000000];
const RENT_STEPS = [8000, 12000, 18000, 25000, 35000, 50000, 80000];

function Cell({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-3 border-navy-100 px-4 py-3 lg:border-r">
      <span className="text-navy-700">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs font-semibold text-navy-800">{label}</span>
        {children}
      </span>
    </label>
  );
}

const sel = 'w-full cursor-pointer appearance-none bg-transparent text-sm text-navy-500 outline-none';

/** Buscador principal. En la portada navega al catálogo; en el catálogo actualiza la URL. */
export function SearchBar({ initial = emptySearch, onSearch }: { initial?: SearchValues; onSearch?: (v: SearchValues) => void }) {
  const [v, setV] = useState<SearchValues>(initial);
  const [zones, setZones] = useState<string[]>([]);
  const navigate = useNavigate();

  useEffect(() => { setV(initial); }, [initial]);
  useEffect(() => {
    if (isSupabaseConfigured) fetchPublicZones().then(setZones).catch(() => setZones([]));
  }, []);

  const steps = v.operation === 'renta' ? RENT_STEPS : PRICE_STEPS;
  const set = (k: keyof SearchValues) => (e: React.ChangeEvent<HTMLSelectElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (v.min && v.max && Number(v.min) > Number(v.max)) {
      setV((s) => ({ ...s, min: s.max, max: s.min }));
      return;
    }
    if (onSearch) return onSearch(v);
    const qs = new URLSearchParams(Object.entries(v).filter(([, val]) => val) as [string, string][]);
    navigate(`/propiedades${qs.toString() ? `?${qs}` : ''}`);
  };

  const fmt = (n: number) => `$${n.toLocaleString('es-MX')}`;

  return (
    <form onSubmit={submit} className="grid grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-luxe sm:grid-cols-2 lg:flex lg:items-stretch lg:rounded-full lg:pl-4" role="search" aria-label="Buscar propiedades">
      <Cell icon={<Home className="h-6 w-6" />} label="Tipo de propiedad">
        <select className={sel} value={v.category} onChange={set('category')}>
          <option value="">Todos</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.plural}</option>)}
        </select>
      </Cell>
      <Cell icon={<Tag className="h-6 w-6" />} label="Operación">
        <select className={sel} value={v.operation} onChange={(e) => setV((s) => ({ ...s, operation: e.target.value, min: '', max: '' }))}>
          <option value="">Venta o renta</option>
          {OPERATIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Cell>
      <Cell icon={<MapPin className="h-6 w-6" />} label="Ubicación">
        <select className={sel} value={v.zone} onChange={set('zone')}>
          <option value="">Todas las zonas</option>
          {zones.map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
      </Cell>
      <Cell icon={<DollarSign className="h-6 w-6" />} label="Precio desde">
        <select className={sel} value={v.min} onChange={set('min')}>
          <option value="">Sin límite</option>
          {steps.map((n) => <option key={n} value={n}>{fmt(n)}</option>)}
        </select>
      </Cell>
      <Cell icon={<DollarSign className="h-6 w-6" />} label="Precio hasta">
        <select className={sel} value={v.max} onChange={set('max')}>
          <option value="">Sin límite</option>
          {steps.map((n) => <option key={n} value={n}>{fmt(n)}</option>)}
        </select>
      </Cell>
      <Cell icon={<BedDouble className="h-6 w-6" />} label="Habitaciones">
        <select className={sel} value={v.rooms} onChange={set('rooms')}>
          <option value="">Todas</option>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
        </select>
      </Cell>
      <div className="p-2 sm:col-span-2 lg:col-span-1 lg:flex lg:items-center">
        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-8 py-4 font-semibold text-ivory transition hover:bg-navy-800 lg:w-auto">
          <Search className="h-5 w-5" /> Buscar
        </button>
      </div>
    </form>
  );
}
