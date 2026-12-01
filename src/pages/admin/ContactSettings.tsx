import { MapEmbed } from '@/components/property/MapEmbed';
import { Button, Field, Input, Spinner, Textarea } from '@/components/ui/Form';
import { WhatsAppIcon } from '@/components/ui/icons';
import { onlyDigits } from '@/lib/format';
import { isEmail } from '@/lib/validation';
import { fillTemplate, waLink } from '@/lib/whatsapp';
import { AdminTitle, Card } from './AdminLayout';
import { useSettingsForm } from './settingsForm';

const KEYS = [
  'phone', 'whatsapp', 'email', 'public_address', 'office_hours', 'facebook_url', 'instagram_url', 'youtube_url', 'linkedin_url', 'tiktok_url',
  'whatsapp_greeting', 'whatsapp_property_template', 'maps_query',
] as const;

const SOCIAL = [
  { k: 'facebook_url', label: 'Facebook' },
  { k: 'instagram_url', label: 'Instagram' },
  { k: 'youtube_url', label: 'YouTube' },
  { k: 'linkedin_url', label: 'LinkedIn' },
  { k: 'tiktok_url', label: 'TikTok' },
] as const;

export default function ContactSettings() {
  const { values: v, set, save, saving, loading } = useSettingsForm([...KEYS]);
  if (loading) return <Spinner />;

  const validate = (x: typeof v) => {
    if (x.email && !isEmail(x.email)) return 'El correo no es válido.';
    if (x.whatsapp && (onlyDigits(x.whatsapp).length < 12 || onlyDigits(x.whatsapp).length > 15)) return 'WhatsApp: escribe la lada del país + número (ej. 522221234567).';
    for (const s of SOCIAL) if (x[s.k] && !/^https?:\/\//.test(x[s.k])) return `${s.label}: la URL debe iniciar con https://`;
    return null;
  };

  const preview = fillTemplate(v.whatsapp_property_template || '', { codigo: 'PO-0001', titulo: 'Casa con jardín', url: `${window.location.origin}/propiedad/ejemplo`, zona: 'Angelópolis', precio: '$4,500,000 MXN' });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(validate);
      }}
    >
      <AdminTitle title="Datos de contacto" subtitle="Se muestran en el encabezado, pie de página, contacto y botones de WhatsApp." actions={<Button type="submit" loading={saving}>Guardar cambios</Button>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="mb-5 font-display text-2xl font-semibold">Contacto directo</h2>
          <div className="space-y-4">
            <Field label="Teléfono visible" hint="Como quieres que se lea, ej. +52 222 123 4567" htmlFor="ph"><Input id="ph" value={v.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label="Número de WhatsApp Business" hint="Solo dígitos con lada de país: 52 + 10 dígitos." htmlFor="wa">
              <Input id="wa" inputMode="numeric" value={v.whatsapp} onChange={(e) => set('whatsapp', e.target.value.replace(/\D/g, ''))} />
            </Field>
            {v.whatsapp && (
              <a href={waLink(v.whatsapp, 'Prueba desde el panel')} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[#128C7E]">
                <WhatsAppIcon className="h-4 w-4" /> Probar enlace de WhatsApp
              </a>
            )}
            <Field label="Correo electrónico" htmlFor="em"><Input id="em" type="email" value={v.email} onChange={(e) => set('email', e.target.value)} /></Field>
            <Field label="Ubicación pública" hint="Ciudad o zona; no es necesario un domicilio." htmlFor="ad"><Input id="ad" value={v.public_address} onChange={(e) => set('public_address', e.target.value)} /></Field>
            <Field label="Horario de atención" htmlFor="oh"><Input id="oh" value={v.office_hours} onChange={(e) => set('office_hours', e.target.value)} placeholder="Lunes a sábado de 9:00 a 19:00" /></Field>
          </div>
        </Card>
        <Card>
          <h2 className="mb-5 font-display text-2xl font-semibold">Redes sociales</h2>
          <div className="space-y-4">
            {SOCIAL.map((s) => (
              <Field key={s.k} label={s.label} htmlFor={s.k}><Input id={s.k} type="url" value={v[s.k]} onChange={(e) => set(s.k, e.target.value)} placeholder="https://" /></Field>
            ))}
            <p className="text-xs text-navy-400">Las redes vacías no se muestran en el sitio.</p>
          </div>
        </Card>
        <Card>
          <h2 className="mb-5 font-display text-2xl font-semibold">Mensajes automáticos de WhatsApp</h2>
          <div className="space-y-4">
            <Field label="Saludo general" hint="Botón “Escríbeme” y botón flotante." htmlFor="wg"><Textarea id="wg" rows={2} value={v.whatsapp_greeting} onChange={(e) => set('whatsapp_greeting', e.target.value)} /></Field>
            <Field label="Mensaje desde una propiedad" hint="Variables: {codigo} {titulo} {url} {zona} {precio}" htmlFor="wp"><Textarea id="wp" rows={3} value={v.whatsapp_property_template} onChange={(e) => set('whatsapp_property_template', e.target.value)} /></Field>
            <div className="rounded-xl bg-[#e7f8ee] p-4 text-sm text-navy-800"><p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#128C7E]">Vista previa</p>{preview}</div>
          </div>
        </Card>
        <Card>
          <h2 className="mb-5 font-display text-2xl font-semibold">Google Maps</h2>
          <Field label="Ubicación del mapa en Contacto" hint="Zona o dirección comercial pública." htmlFor="mq"><Input id="mq" value={v.maps_query} onChange={(e) => set('maps_query', e.target.value)} /></Field>
          <div className="mt-4"><MapEmbed query={v.maps_query || 'Puebla, México'} className="h-56" /></div>
        </Card>
      </div>
    </form>
  );
}
