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
import type { InquiryType, Property } from '@/lib/types';

interface Props {
  type: Exclude<InquiryType, 'publicar_propiedad'>;
  property?: Pick<Property, 'id' | 'code' | 'title'> | null;
  submitLabel?: string;
  /** Muestra campos de perfil de búsqueda (asesoría). */
  withProfile?: boolean;
  dark?: boolean;
}

const firstName = (n: string) => n.trim().split(/\s+/)[0] ?? '';

export function LeadForm({ type, property, submitLabel = 'Enviar', withProfile = false, dark = false }: Props) {
  const { settings } = useSettings();
  const [v, setV] = useState<ContactFields>({ full_name: '', email: '', phone: '', message: '', privacy: false });
  const [profile, setProfile] = useState({ operation: '', category: '', zone: '', budget: '' });
  const [errors, setErrors] = useState<Errors<ContactFields>>({});
  const [honey, setHoney] = useState('');
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [sentName, setSentName] = useState<string | null>(null);

  const set = (k: keyof ContactFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const errs = validateContact(v, { requireMessage: type === 'contacto' });
    if (withProfile && profile.budget && Number.isNaN(Number(profile.budget))) errs.message = 'El presupuesto debe ser un número.';
    setErrors(errs);
    if (hasErrors(errs)) return;
    setLoading(true);
    try {
      const interest = withProfile
        ? [profile.operation && `Operación: ${profile.operation}`, profile.category && `Tipo: ${profile.category}`].filter(Boolean).join(' · ')
        : property ? `Propiedad ${property.code}` : '';
      await submitInquiry({
        type,
        full_name: v.full_name,
        email: v.email,
        phone: v.phone,
        message: v.message,
        property_id: property?.id ?? null,
        website: honey,
        payload: {
          interest,
          zone: profile.zone,
          budget: profile.budget ? Number(profile.budget) : '',
          ...(withProfile ? { operation: profile.operation, category: profile.category } : {}),
          ...(property ? { property_code: property.code, property_title: property.title } : {}),
          page: window.location.pathname,
        },
      });
      setSentName(v.full_name);
      setV({ full_name: '', email: '', phone: '', message: '', privacy: false });
    } catch (err) {
      setServerError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const wa = whatsappNumber(settings);

  if (sentName) {
    const name = firstName(sentName);
    const followUp = property
      ? `Hola Paty, soy ${name}. Acabo de enviarte una solicitud por la propiedad ${property.code} — ${property.title}.`
      : type === 'asesoria'
        ? `Hola Paty, soy ${name}. Acabo de solicitar una asesoría en tu sitio web.`
        : `Hola Paty, soy ${name}. Te acabo de escribir desde tu sitio web.`;
    return (
      <div className={`rounded-2xl p-8 text-center ${dark ? 'bg-white/5 text-ivory' : 'bg-white shadow-card'}`} role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-gold-500" />
        <h3 className="mt-4 font-display text-3xl font-semibold">¡Gracias, {name}!</h3>
        <p className={`mx-auto mt-2 max-w-md ${dark ? 'text-ivory/80' : 'text-navy-600'}`}>
          {property
            ? `Recibí tu interés en la propiedad ${property.code}. Te contactaré muy pronto con toda la información.`
            : type === 'asesoria'
              ? 'Tu solicitud de asesoría quedó registrada. Me pondré en contacto contigo para agendar una llamada.'
              : 'Tu mensaje quedó registrado. Te responderé a la brevedad.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {wa && (
            <a href={waLink(wa, followUp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white">
              <WhatsAppIcon /> Continuar por WhatsApp
            </a>
          )}
          <Button variant={dark ? 'outlineLight' : 'outline'} onClick={() => setSentName(null)}>Enviar otro mensaje</Button>
        </div>
      </div>
    );
  }

  const fid = (k: string) => `${type}-${k}`;
  return (
    <form onSubmit={submit} noValidate className={`relative space-y-4 ${dark ? '[&_label]:text-ivory' : ''}`}>
      <Honeypot value={honey} onChange={setHoney} />
      <Field label="Nombre completo" required error={errors.full_name} htmlFor={fid('name')}>
        <Input id={fid('name')} value={v.full_name} onChange={set('full_name')} invalid={!!errors.full_name} autoComplete="name" maxLength={120} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Teléfono / WhatsApp" error={errors.phone} htmlFor={fid('phone')}>
          <Input id={fid('phone')} type="tel" inputMode="tel" value={v.phone} onChange={set('phone')} invalid={!!errors.phone} autoComplete="tel" placeholder="222 000 0000" />
        </Field>
        <Field label="Correo electrónico" error={errors.email} htmlFor={fid('email')}>
          <Input id={fid('email')} type="email" value={v.email} onChange={set('email')} invalid={!!errors.email} autoComplete="email" />
        </Field>
      </div>
      {withProfile && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="¿Qué buscas?" htmlFor={fid('op')}>
            <Select id={fid('op')} value={profile.operation} onChange={(e) => setProfile((p) => ({ ...p, operation: e.target.value }))}>
              <option value="">Comprar o rentar</option>
              {OPERATIONS.map((o) => <option key={o.value} value={o.label}>{o.value === 'venta' ? 'Comprar' : 'Rentar'}</option>)}
              <option value="Vender">Vender mi propiedad</option>
              <option value="Invertir">Invertir</option>
            </Select>
          </Field>
          <Field label="Tipo de inmueble" htmlFor={fid('cat')}>
            <Select id={fid('cat')} value={profile.category} onChange={(e) => setProfile((p) => ({ ...p, category: e.target.value }))}>
              <option value="">Cualquiera</option>
              {CATEGORIES.map((c) => <option key={c.value} value={c.label}>{c.label}</option>)}
            </Select>
          </Field>
          <Field label="Zona de interés" htmlFor={fid('zone')}>
            <Input id={fid('zone')} value={profile.zone} onChange={(e) => setProfile((p) => ({ ...p, zone: e.target.value }))} placeholder="Ej. Angelópolis, Cholula" maxLength={120} />
          </Field>
          <Field label="Presupuesto aproximado (MXN)" htmlFor={fid('budget')}>
            <Input id={fid('budget')} inputMode="numeric" value={profile.budget} onChange={(e) => setProfile((p) => ({ ...p, budget: e.target.value.replace(/[^\d]/g, '') }))} placeholder="3000000" />
          </Field>
        </div>
      )}
      <Field label={type === 'contacto' ? 'Mensaje' : 'Comentarios'} required={type === 'contacto'} error={errors.message} htmlFor={fid('msg')}>
        <Textarea
          id={fid('msg')}
          value={v.message}
          onChange={set('message')}
          invalid={!!errors.message}
          maxLength={3000}
          placeholder={property ? `Me interesa la propiedad ${property.code}. ¿Sigue disponible?` : '¿En qué te puedo ayudar?'}
        />
      </Field>
      <PrivacyCheck checked={v.privacy} onChange={(c) => setV((s) => ({ ...s, privacy: c }))} error={errors.privacy} />
      {serverError && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</p>}
      <Button type="submit" loading={loading} className="w-full sm:w-auto">{submitLabel}</Button>
    </form>
  );
}
