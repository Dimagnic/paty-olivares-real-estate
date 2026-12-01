import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('TU-PROYECTO'));

// Si faltan las variables de entorno, el sitio muestra un aviso de configuración
// en lugar de datos simulados.
export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured ? url! : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? anonKey! : 'placeholder-key',
  { auth: { persistSession: true, autoRefreshToken: true } },
);

export const PROPERTY_BUCKET = 'property-images';
export const BRAND_BUCKET = 'brand-assets';

export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || window.location.origin).replace(/\/$/, '');

/** Convierte errores de Supabase/Postgres en mensajes claros en español. */
export function friendlyError(err: unknown): string {
  if (!err) return 'Ocurrió un error inesperado.';
  const e = err as { message?: string; code?: string; details?: string };
  const msg = e.message ?? String(err);
  if (!isSupabaseConfigured) return 'La base de datos aún no está configurada (variables VITE_SUPABASE_*).';
  if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) return 'Sin conexión. Revisa tu internet e inténtalo de nuevo.';
  if (msg.includes('Invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (msg.includes('Email not confirmed')) return 'Confirma tu correo antes de iniciar sesión.';
  if (e.code === '42501' || msg.includes('row-level security')) return 'No tienes permisos para realizar esta acción.';
  if (e.code === '23505') return 'Ya existe un registro con esos datos.';
  if (e.code === '23514') return 'Algún dato no cumple con el formato requerido.';
  if (msg.includes('Payload too large') || msg.includes('exceeded the maximum')) return 'La imagen supera el tamaño permitido (10 MB).';
  if (msg.includes('mime type')) return 'Formato de imagen no permitido. Usa JPG, PNG, WEBP o AVIF.';
  return msg;
}
