import type { Property, SiteSettings } from './types';
import { SITE_URL } from './supabase';
import { onlyDigits, propertyUrl } from './format';

export const whatsappNumber = (s: SiteSettings | null) => (s?.whatsapp ? onlyDigits(s.whatsapp) : '');

export const waLink = (number: string, message: string) =>
  `https://wa.me/${onlyDigits(number)}?text=${encodeURIComponent(message)}`;

/** Reemplaza {codigo}, {titulo}, {url}, {nombre}, {zona}, {precio} en una plantilla. */
export const fillTemplate = (tpl: string, vars: Record<string, string>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');

export const propertyWhatsappMessage = (s: SiteSettings | null, p: Property, priceLabel: string) => {
  const tpl =
    s?.whatsapp_property_template ||
    'Hola Paty, me interesa la propiedad {codigo} — {titulo} ({url}). ¿Me puedes dar más información?';
  return fillTemplate(tpl, {
    codigo: p.code,
    titulo: p.title,
    url: `${SITE_URL}${propertyUrl(p.slug)}`,
    zona: p.zone,
    precio: priceLabel,
  });
};

export const generalWhatsappMessage = (s: SiteSettings | null) =>
  s?.whatsapp_greeting || 'Hola Paty, me gustaría recibir información.';
