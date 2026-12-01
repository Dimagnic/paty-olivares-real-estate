import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button, Field, Honeypot, Input, PrivacyCheck, Select, Textarea } from '@/components/ui/Form';
import { WhatsAppIcon } from '@/components/ui/icons';
import { submitInquiry } from '@/lib/api';
import { CATEGORIES, OPERATIONS } from '@/lib/constants';
import { friendlyError } from '@/lib/supabase';
import { hasErrors, validateContact, type ContactFields, type Errors } from '@/lib/validation';
import { useSettings } from '@/hooks/useSettings';
import { waLink, whatsappNumber } from '@/lib/whatsapp';

interface OwnerFields {
  category: string;
  operation: string;
  zone: string;
  expected_price: string;
  land_area: string;
  built_area: string;
  bedrooms: string;
  bathrooms: string;
}

const emptyOwner: OwnerFields = { category: '', operation: '', zone: '', expected_price: '', land_area: '', built_area: '', bedrooms: '', bathrooms: '' };

/** Formulario para propietarios que desean publicar su inmueble. */
export function OwnerForm() {
  const { settings } = useSettings();
  const [c, setC] = useState<ContactFields>({ full_name: '', email: '', phone: '', message: '', privacy: false });
  const [o, setO] = useState<OwnerFields>(emptyOwner);
  const [errors, setErrors] = useState<Errors<ContactFields> & Partial<Record<keyof OwnerFields, string>>>({});
  const [honey, setHoney] = useState('');
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState<string | null>(null);

  const num = (k: keyof OwnerFields) => (e: React.ChangeEvent<HTMLInputElement>) => setO((s) => ({ ...s, [k]: e.target.value.replace(/[^\d.]/g, '') }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const errs: typeof errors = validateContact(c);
    if (!o.category) errs.category = 'Selecciona el tipo de inmueble.';
    if (!o.operation) errs.operation = 'Indica si deseas vender o rentar.';
    if (o.zone.trim().length < 3) errs.zone = 'Indica la colonia o zona.';
    setErrors(errs);
    if (hasErrors(errs)) return;
    setLoading(true);
    try {
      await submitInquiry({
        type: 'publicar_propiedad',
        full_name: c.full_name,
        email: c.email,
        phone: c.phone,
        message: c.message,
        website: honey,
        payload: {
          ...o,
          interest: `Propietario: ${o.operation} de ${o.category}`,
          zone: o.zone,
          expected_price: o.expected_price ? Number(o.expected_price) : null,
        },
      });
      setSent(c.full_name.split(' ')[0]);
      setC({ full_name: '', email: '', phone: '', message: '', privacy: false });
      setO(emptyOwner);
    } catch (err) {
      setServerError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const wa = whatsappNumber(settings);
  if (sent) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-card" role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-gold-500" />
        <h3 className="mt-4 font-display text-3xl font-semibold">¡Gracias, {sent}!</h3>
        <p className="mx-auto mt-2 max-w-md text-navy-600">Recibí los datos de tu inmueble. Te contactaré para agendar una visita de valoración y definir la mejor estrategia de comercialización.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {wa && (
            <a href={waLink(wa, `Hola Paty, soy ${sent}. Acabo de registrar mi propiedad en tu sitio para que la comercialices.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white">
              <WhatsAppIcon /> Continuar por WhatsApp
            </a>
          )}
          <Button variant="outline" onClick={() => setSent(null)}>Registrar otro inmueble</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="relative space-y-6 rounded-3xl bg-white p-6 shadow-card md:p-10">
      <Honeypot value={honey} onChange={setHoney} />
      <fieldset className="space-y-4">
        <legend className="mb-2 font-display text-2xl font-semibold text-navy-900">Tus datos</legend>
        <Field label="Nombre completo" required error={errors.full_name} htmlFor="ow-name">
          <Input id="ow-name" value={c.full_name} onChange={(e) => setC((s) => ({ ...s, full_name: e.target.value }))} invalid={!!errors.full_name} autoComplete="name" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono / WhatsApp" error={errors.phone} htmlFor="ow-phone">
            <Input id="ow-phone" type="tel" value={c.phone} onChange={(e) => setC((s) => ({ ...s, phone: e.target.value }))} invalid={!!errors.phone} autoComplete="tel" />
          </Field>
          <Field label="Correo electrónico" error={errors.email} htmlFor="ow-email">
            <Input id="ow-email" type="email" value={c.email} onChange={(e) => setC((s) => ({ ...s, email: e.target.value }))} invalid={!!errors.email} autoComplete="email" />
          </Field>
        </div>
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="mb-2 font-display text-2xl font-semibold text-navy-900">Tu inmueble</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tipo de inmueble" required error={errors.category} htmlFor="ow-cat">
            <Select id="ow-cat" value={o.category} onChange={(e) => setO((s) => ({ ...s, category: e.target.value }))} invalid={!!errors.category}>
              <option value="">Selecciona…</option>
              {CATEGORIES.map((x) => <option key={x.value} value={x.label}>{x.label}</option>)}
            </Select>
          </Field>
          <Field label="Deseo" required error={errors.operation} htmlFor="ow-op">
            <Select id="ow-op" value={o.operation} onChange={(e) => setO((s) => ({ ...s, operation: e.target.value }))} invalid={!!errors.operation}>
              <option value="">Selecciona…</option>
              {OPERATIONS.map((x) => <option key={x.value} value={x.value === 'venta' ? 'Vender' : 'Rentar'}>{x.value === 'venta' ? 'Vender' : 'Rentar'}</option>)}
            </Select>
          </Field>
          <Field label="Colonia o zona" required error={errors.zone} hint="No es necesario el domicilio exacto." htmlFor="ow-zone">
            <Input id="ow-zone" value={o.zone} onChange={(e) => setO((s) => ({ ...s, zone: e.target.value }))} invalid={!!errors.zone} maxLength={120} />
          </Field>
          <Field label="Precio esperado (MXN)" htmlFor="ow-price">
            <Input id="ow-price" inputMode="numeric" value={o.expected_price} onChange={num('expected_price')} />
          </Field>
          <Field label="Terreno (m²)" htmlFor="ow-land"><Input id="ow-land" inputMode="decimal" value={o.land_area} onChange={num('land_area')} /></Field>
          <Field label="Construcción (m²)" htmlFor="ow-built"><Input id="ow-built" inputMode="decimal" value={o.built_area} onChange={num('built_area')} /></Field>
          <Field label="Recámaras" htmlFor="ow-bed"><Input id="ow-bed" inputMode="numeric" value={o.bedrooms} onChange={num('bedrooms')} /></Field>
          <Field label="Baños" htmlFor="ow-bath"><Input id="ow-bath" inputMode="decimal" value={o.bathrooms} onChange={num('bathrooms')} /></Field>
        </div>
        <Field label="Cuéntame más de tu propiedad" error={errors.message} htmlFor="ow-msg">
          <Textarea id="ow-msg" value={c.message} onChange={(e) => setC((s) => ({ ...s, message: e.target.value }))} maxLength={3000} placeholder="Amenidades, estado de conservación, situación legal, etc." />
        </Field>
      </fieldset>
      <PrivacyCheck checked={c.privacy} onChange={(v) => setC((s) => ({ ...s, privacy: v }))} error={errors.privacy} />
      {serverError && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</p>}
      <Button type="submit" loading={loading}>Enviar datos de mi propiedad</Button>
    </form>
  );
}
