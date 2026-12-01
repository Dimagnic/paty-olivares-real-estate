export type Errors<T> = Partial<Record<keyof T, string>>;

export const isEmail = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim());
export const phoneDigits = (v: string) => v.replace(/\D/g, '').length;

export interface ContactFields {
  full_name: string;
  email: string;
  phone: string;
  message: string;
  privacy: boolean;
}

export function validateContact(v: ContactFields, opts: { requireMessage?: boolean } = {}): Errors<ContactFields> {
  const e: Errors<ContactFields> = {};
  if (v.full_name.trim().length < 2) e.full_name = 'Escribe tu nombre.';
  if (!v.email.trim() && !v.phone.trim()) e.phone = 'Déjanos un teléfono o un correo.';
  if (v.email.trim() && !isEmail(v.email)) e.email = 'Correo no válido.';
  if (v.phone.trim() && (phoneDigits(v.phone) < 10 || phoneDigits(v.phone) > 15)) e.phone = 'El teléfono debe tener 10 dígitos.';
  if (opts.requireMessage && v.message.trim().length < 5) e.message = 'Cuéntanos un poco más.';
  if (v.message.length > 3000) e.message = 'Máximo 3000 caracteres.';
  if (!v.privacy) e.privacy = 'Debes aceptar el aviso de privacidad.';
  return e;
}

export const hasErrors = (e: object) => Object.values(e).some(Boolean);
