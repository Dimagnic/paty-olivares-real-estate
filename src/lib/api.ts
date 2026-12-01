import { supabase, PROPERTY_BUCKET, BRAND_BUCKET } from './supabase';
import type { InquiryType, OperationType, Property, PropertyCategory } from './types';

export const PROPERTY_SELECT = '*, property_images(id, url, alt, sort_order, storage_path, property_id, created_at)';

export interface PropertyFilters {
  q?: string;
  zone?: string;
  category?: PropertyCategory | '';
  operation?: OperationType | '';
  minPrice?: number | null;
  maxPrice?: number | null;
  bedrooms?: number | null;
  sort?: 'recientes' | 'precio_asc' | 'precio_desc';
  ids?: string[] | null;
  page?: number;
  pageSize?: number;
}

/** Consulta pública: RLS garantiza que solo regresen inmuebles publicados. */
export async function fetchPublicProperties(f: PropertyFilters) {
  const pageSize = f.pageSize ?? 12;
  const page = Math.max(1, f.page ?? 1);
  let query = supabase
    .from('properties')
    .select(PROPERTY_SELECT, { count: 'exact' })
    .eq('is_published', true)
    .neq('status', 'archivada');

  if (f.ids) query = query.in('id', f.ids.length ? f.ids : ['00000000-0000-0000-0000-000000000000']);
  if (f.category) query = query.eq('category', f.category);
  if (f.operation) query = query.eq('operation', f.operation);
  if (f.zone) query = query.ilike('zone', `%${f.zone}%`);
  if (f.minPrice) query = query.gte('price', f.minPrice);
  if (f.maxPrice) query = query.lte('price', f.maxPrice);
  if (f.bedrooms) query = query.gte('bedrooms', f.bedrooms);
  if (f.q) {
    const term = f.q.replace(/[%,()]/g, ' ').trim();
    if (term) query = query.or(`title.ilike.%${term}%,zone.ilike.%${term}%,code.ilike.%${term}%,description.ilike.%${term}%`);
  }

  if (f.sort === 'precio_asc') query = query.order('price', { ascending: true });
  else if (f.sort === 'precio_desc') query = query.order('price', { ascending: false });
  else query = query.order('is_demo', { ascending: true }).order('created_at', { ascending: false });

  query = query.range((page - 1) * pageSize, page * pageSize - 1);
  const { data, error, count } = await query;
  if (error) throw error;
  return { items: (data ?? []) as Property[], total: count ?? 0, page, pageSize };
}

export async function fetchFeaturedProperties(limit = 8) {
  const { data, error } = await supabase
    .from('properties')
    .select(PROPERTY_SELECT)
    .eq('is_published', true)
    .eq('is_featured', true)
    .neq('status', 'archivada')
    .order('is_demo', { ascending: true })
    .order('updated_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Property[];
}

export async function fetchPublicZones(): Promise<string[]> {
  const { data, error } = await supabase.from('properties').select('zone').eq('is_published', true).neq('status', 'archivada');
  if (error) throw error;
  return [...new Set((data ?? []).map((r: { zone: string }) => r.zone.trim()))].sort((a, b) => a.localeCompare(b, 'es'));
}

export async function fetchPropertyBySlug(slug: string) {
  const { data, error } = await supabase.from('properties').select(PROPERTY_SELECT).eq('slug', slug).maybeSingle();
  if (error) throw error;
  return data as Property | null;
}

export interface SubmitInquiryInput {
  type: InquiryType;
  full_name: string;
  email?: string;
  phone?: string;
  message?: string;
  property_id?: string | null;
  payload?: Record<string, unknown>;
  website?: string; // honeypot
}

export async function submitInquiry(input: SubmitInquiryInput) {
  const { data, error } = await supabase.rpc('submit_inquiry', {
    p_type: input.type,
    p_full_name: input.full_name.trim(),
    p_email: input.email?.trim() || null,
    p_phone: input.phone?.trim() || null,
    p_message: input.message?.trim() || null,
    p_property_id: input.property_id ?? null,
    p_payload: input.payload ?? {},
    p_website: input.website ?? null,
  });
  if (error) throw error;
  return data as string;
}

/** Redimensiona y convierte a WebP en el navegador para acelerar la carga del sitio. */
export async function optimizeImage(file: File, maxSize = 2000, quality = 0.84): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', quality));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
export const MAX_UPLOAD_MB = 10;

export function validateImageFile(file: File): string | null {
  if (!ALLOWED.includes(file.type)) return `"${file.name}": formato no permitido (usa JPG, PNG, WEBP o AVIF).`;
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return `"${file.name}": supera ${MAX_UPLOAD_MB} MB.`;
  return null;
}

export async function uploadToBucket(bucket: typeof PROPERTY_BUCKET | typeof BRAND_BUCKET, folder: string, file: File) {
  const blob = await optimizeImage(file);
  const ext = blob.type === 'image/webp' ? 'webp' : file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    cacheControl: '31536000',
    contentType: blob.type || file.type,
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { path, url: data.publicUrl };
}
