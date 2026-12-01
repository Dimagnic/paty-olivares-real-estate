import { Link } from 'react-router-dom';
import { Bath, BedDouble, Car, Heart, MapPin, Ruler } from 'lucide-react';
import { useFavorites } from '@/hooks/useFavorites';
import type { Property } from '@/lib/types';
import { coverOf, formatNumber, formatPrice, propertyUrl } from '@/lib/format';
import { CATEGORIES, PROPERTY_STATUSES, labelOf } from '@/lib/constants';

export function PropertyCard({ p }: { p: Property }) {
  const unavailable = p.status !== 'disponible';
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(p.id);
  return (
    <Link
      to={propertyUrl(p.slug)}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-navy-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-luxe"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-navy-100">
        <img
          src={coverOf(p)}
          alt={p.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-md bg-navy-950/85 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ivory">{p.operation === 'venta' ? 'Venta' : 'Renta'}</span>
          {unavailable && <span className="rounded-md bg-gold-400 px-3 py-1 text-xs font-bold uppercase text-navy-950">{labelOf(PROPERTY_STATUSES, p.status)}</span>}
          {p.is_demo && <span className="rounded-md bg-white/90 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-red-700">Demostración</span>}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle(p.id);
          }}
          aria-pressed={fav}
          aria-label={fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          title={fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/70 text-ivory ring-1 ring-white/30 backdrop-blur transition hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${fav ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
        <p className="absolute bottom-3 left-4 rounded-md bg-navy-950/70 px-3 py-1 font-display text-xl font-semibold text-ivory backdrop-blur-sm">
          {formatPrice(p)}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-navy-600">
          {p.bedrooms != null && <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-gold-600" />{p.bedrooms}</span>}
          {p.bathrooms != null && <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-gold-600" />{formatNumber(p.bathrooms)}</span>}
          {p.parking != null && <span className="flex items-center gap-1.5"><Car className="h-4 w-4 text-gold-600" />{p.parking}</span>}
          {(p.built_area || p.land_area) && (
            <span className="flex items-center gap-1.5"><Ruler className="h-4 w-4 text-gold-600" />{formatNumber(p.built_area ?? p.land_area)} m²</span>
          )}
        </div>
        <h3 className="font-display text-xl font-semibold leading-snug text-navy-900 group-hover:text-gold-700">{p.title}</h3>
        <p className="mt-auto flex items-center justify-between text-sm text-navy-500">
          <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-gold-600" />{p.zone}, {p.city}</span>
          <span className="text-xs uppercase tracking-wider text-navy-400">{labelOf(CATEGORIES, p.category)}</span>
        </p>
      </div>
    </Link>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-card">
      <div className="aspect-[4/3] animate-pulse bg-navy-100" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-2/3 animate-pulse rounded bg-navy-100" />
        <div className="h-6 w-full animate-pulse rounded bg-navy-100" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-navy-100" />
      </div>
    </div>
  );
}
