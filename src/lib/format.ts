import type { Property } from './types';

const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
const num = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });

export const formatMXN = (value: number | null | undefined) => (value == null ? '—' : mxn.format(value));
export const formatNumber = (value: number | null | undefined) => (value == null ? '—' : num.format(value));

export const formatPrice = (p: Pick<Property, 'price' | 'operation'>) =>
  `${formatMXN(p.price)} MXN${p.operation === 'renta' ? ' /mes' : ''}`;

export const formatDate = (iso: string | null | undefined, withTime = false) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};

export const onlyDigits = (v: string) => v.replace(/\D/g, '');

export const propertyUrl = (slug: string) => `/propiedad/${slug}`;

/** Imagen de portada: primero la portada declarada, luego la primera de la galería. */
export const coverOf = (p: Property) =>
  p.cover_image_url || [...(p.property_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.url || '/demo/casa-moderna.svg';
