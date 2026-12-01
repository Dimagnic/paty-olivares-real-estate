import type { InquiryStatus, InquiryType, LeadStatus, OperationType, PropertyCategory, PropertyStatus } from './types';

export const CATEGORIES: { value: PropertyCategory; label: string; plural: string; path: string }[] = [
  { value: 'casa', label: 'Casa', plural: 'Casas', path: 'casas' },
  { value: 'departamento', label: 'Departamento', plural: 'Departamentos', path: 'departamentos' },
  { value: 'terreno', label: 'Terreno', plural: 'Terrenos', path: 'terrenos' },
  { value: 'local', label: 'Local comercial', plural: 'Locales comerciales', path: 'locales' },
  { value: 'oficina', label: 'Oficina', plural: 'Oficinas', path: 'oficinas' },
];

export const OPERATIONS: { value: OperationType; label: string }[] = [
  { value: 'venta', label: 'Venta' },
  { value: 'renta', label: 'Renta' },
];

export const PROPERTY_STATUSES: { value: PropertyStatus; label: string; tone: string }[] = [
  { value: 'disponible', label: 'Disponible', tone: 'bg-emerald-100 text-emerald-800' },
  { value: 'apartada', label: 'Apartada', tone: 'bg-amber-100 text-amber-800' },
  { value: 'vendida', label: 'Vendida', tone: 'bg-navy-100 text-navy-800' },
  { value: 'rentada', label: 'Rentada', tone: 'bg-sky-100 text-sky-800' },
  { value: 'pausada', label: 'Pausada', tone: 'bg-stone-200 text-stone-700' },
  { value: 'archivada', label: 'Archivada', tone: 'bg-stone-100 text-stone-500' },
];

export const LEAD_STATUSES: { value: LeadStatus; label: string; tone: string }[] = [
  { value: 'nuevo', label: 'Nuevo', tone: 'bg-gold-100 text-gold-800' },
  { value: 'contactado', label: 'Contactado', tone: 'bg-sky-100 text-sky-800' },
  { value: 'en_seguimiento', label: 'En seguimiento', tone: 'bg-violet-100 text-violet-800' },
  { value: 'cerrado', label: 'Cerrado', tone: 'bg-emerald-100 text-emerald-800' },
  { value: 'descartado', label: 'Descartado', tone: 'bg-stone-200 text-stone-600' },
];

export const INQUIRY_TYPES: { value: InquiryType; label: string }[] = [
  { value: 'contacto', label: 'Contacto' },
  { value: 'asesoria', label: 'Solicitud de asesoría' },
  { value: 'publicar_propiedad', label: 'Propietario: publicar inmueble' },
  { value: 'informacion_propiedad', label: 'Información de propiedad' },
  { value: 'whatsapp', label: 'WhatsApp' },
];

export const INQUIRY_STATUSES: { value: InquiryStatus; label: string; tone: string }[] = [
  { value: 'pendiente', label: 'Pendiente', tone: 'bg-gold-100 text-gold-800' },
  { value: 'atendida', label: 'Atendida', tone: 'bg-emerald-100 text-emerald-800' },
  { value: 'archivada', label: 'Archivada', tone: 'bg-stone-200 text-stone-600' },
];

export const AMENITY_SUGGESTIONS = [
  'Jardín', 'Alberca', 'Terraza', 'Roof garden', 'Gimnasio', 'Elevador', 'Seguridad 24/7', 'Caseta de vigilancia',
  'Cocina integral', 'Cuarto de servicio', 'Área de lavado', 'Estudio', 'Bodega', 'Aire acondicionado',
  'Calentador solar', 'Cisterna', 'Mascotas permitidas', 'Amueblado', 'Salón de usos múltiples', 'Áreas verdes',
  'Juegos infantiles', 'Casa club', 'Estacionamiento de visitas', 'Paneles solares',
];

export const labelOf = <T extends string>(list: { value: T; label: string }[], value: T | null | undefined) =>
  list.find((i) => i.value === value)?.label ?? value ?? '';

export const toneOf = <T extends string>(list: { value: T; tone: string }[], value: T) =>
  list.find((i) => i.value === value)?.tone ?? 'bg-stone-100 text-stone-700';
