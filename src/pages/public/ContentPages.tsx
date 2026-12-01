import { Link } from 'react-router-dom';
import { ArrowRight, Camera, ClipboardCheck, FileSignature, Handshake, KeyRound, Landmark, LineChart, Mail, MapPin, Phone, Search, ShieldCheck, Users } from 'lucide-react';
import { PageHeader, SectionTitle } from '@/components/layout/PageHeader';
import { LeadForm } from '@/components/forms/LeadForm';
import { OwnerForm } from '@/components/forms/OwnerForm';
import { MapEmbed } from '@/components/property/MapEmbed';
import { LogoSymbol } from '@/components/brand/Logo';
import { ConfigNotice } from '@/components/ui/ConfigNotice';
import { buttonClass } from '@/components/ui/Form';
import { WhatsAppIcon } from '@/components/ui/icons';
import { Seo } from '@/components/ui/Seo';
import { SocialLinks } from '@/components/layout/PublicLayout';
import { useSettings } from '@/hooks/useSettings';
import { isSupabaseConfigured } from '@/lib/supabase';
import { generalWhatsappMessage, waLink, whatsappNumber } from '@/lib/whatsapp';
import { formatDate, onlyDigits } from '@/lib/format';

function Steps({ items }: { items: { icon: React.ElementType; title: string; text: string }[] }) {
  return (
    <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {items.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="relative rounded-3xl bg-white p-7 shadow-card">
          <span className="absolute right-6 top-5 font-display text-5xl font-semibold text-gold-200">{String(i + 1).padStart(2, '0')}</span>
          <Icon className="h-9 w-9 text-gold-600" strokeWidth={1.4} />
          <h3 className="mt-5 font-display text-2xl font-semibold text-navy-900">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-navy-500">{text}</p>
        </li>
      ))}
    </ol>
  );
}

function CtaBand({ title, text, to, label }: { title: string; text: string; to: string; label: string }) {
  return (
    <section className="bg-navy-950 py-16 text-ivory">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-4xl font-semibold">{title}</h2>
          <p className="mt-2 text-ivory/70">{text}</p>
        </div>
        <Link to={to} className={buttonClass('gold', 'px-8 py-4')}>{label} <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
export function About() {
  const { settings } = useSettings();
  return (
    <>
      <Seo title="Sobre Paty" description={`Conoce a ${settings?.agent_name || 'Patricia Olivares'}, asesora inmobiliaria en Puebla.`} />
      <PageHeader eyebrow="Sobre Paty" title={settings?.agent_name || 'Patricia Olivares'} subtitle={settings?.slogan} crumbs={[{ label: 'Sobre Paty' }]} />
      <section className="mx-auto grid max-w-7xl items-start gap-12 px-6 py-20 lg:grid-cols-[.8fr_1.2fr]">
        {settings?.agent_photo_url ? (
          <img src={settings.agent_photo_url} alt={settings.agent_name} className="w-full rounded-[2rem] object-cover shadow-luxe" />
        ) : (
          <div className="flex aspect-[4/5] flex-col items-center justify-center gap-4 rounded-[2rem] bg-navy-950 text-center">
            <LogoSymbol className="h-32 w-32" />
            <span className="font-script text-5xl text-ivory">Paty Olivares</span>
          </div>
        )}
        <div className="space-y-6">
          <h2 className="font-display text-4xl font-semibold text-navy-900">Acompañamiento cercano en cada decisión inmobiliaria</h2>
          {settings?.about_text ? (
            <div className="whitespace-pre-line text-lg leading-relaxed text-navy-700">{settings.about_text}</div>
          ) : (
            <p className="text-lg leading-relaxed text-navy-700">
              Paty Olivares Real Estate ofrece asesoría inmobiliaria en Puebla para la compra, venta y renta de casas, departamentos, terrenos, locales comerciales y oficinas, con atención personalizada de principio a fin.
            </p>
          )}
          <ul className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Handshake, t: 'Trato directo y personalizado' },
              { icon: ShieldCheck, t: 'Procesos claros y documentados' },
              { icon: MapPin, t: 'Enfoque en Puebla y zona metropolitana' },
              { icon: Users, t: 'Atención a compradores y propietarios' },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card"><Icon className="h-6 w-6 text-gold-600" /> {t}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/contacto" className={buttonClass('gold')}>Agendar una asesoría</Link>
            <Link to="/propiedades" className={buttonClass('outline')}>Ver propiedades</Link>
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
export function Services() {
  const services = [
    { icon: Search, title: 'Búsqueda de propiedades', text: 'Filtro opciones según tu presupuesto, zona y necesidades para que visites solo lo que vale la pena.', to: '/compra-y-venta' },
    { icon: LineChart, title: 'Comercialización', text: 'Estrategia de precio, fotografía, publicación y atención de prospectos para vender o rentar tu inmueble.', to: '/publica-tu-propiedad' },
    { icon: KeyRound, title: 'Arrendamiento', text: 'Promoción, filtro de inquilinos, contrato y entrega del inmueble.', to: '/arrendamiento' },
    { icon: FileSignature, title: 'Acompañamiento en el cierre', text: 'Coordinación de documentación, negociación y firma con notaría.', to: '/compra-y-venta' },
    { icon: Landmark, title: 'Orientación en crédito', text: 'Te oriento sobre las opciones de financiamiento disponibles para tu compra.', to: '/contacto' },
    { icon: ClipboardCheck, title: 'Opinión de valor', text: 'Análisis del mercado de la zona para estimar un precio competitivo.', to: '/publica-tu-propiedad' },
  ];
  return (
    <>
      <Seo title="Servicios inmobiliarios" description="Compra, venta, arrendamiento y comercialización de inmuebles en Puebla con asesoría personalizada." />
      <PageHeader eyebrow="Servicios" title="Servicios inmobiliarios" subtitle="Soluciones integrales para comprar, vender o rentar en Puebla." crumbs={[{ label: 'Servicios' }]} />
      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-20 md:grid-cols-2 lg:grid-cols-3">
        {services.map(({ icon: Icon, title, text, to }) => (
          <Link key={title} to={to} className="group rounded-3xl bg-white p-8 shadow-card transition hover:-translate-y-1 hover:shadow-luxe">
            <Icon className="h-10 w-10 text-gold-600" strokeWidth={1.3} />
            <h2 className="mt-5 font-display text-2xl font-semibold text-navy-900">{title}</h2>
            <p className="mt-2 text-navy-500">{text}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold-700 group-hover:gap-3">Más información <ArrowRight className="h-4 w-4" /></span>
          </Link>
        ))}
      </section>
      <CtaBand title="¿Tienes un proyecto inmobiliario?" text="Platiquemos sobre lo que necesitas." to="/contacto" label="Contactar" />
    </>
  );
}

/* ------------------------------------------------------------------ */
export function BuySell() {
  return (
    <>
      <Seo title="Compra y venta de propiedades en Puebla" description="Te acompaño en la compra o venta de tu casa, departamento, terreno, local u oficina en Puebla." />
      <PageHeader eyebrow="Servicios" title="Compra y venta" subtitle="Un proceso claro, seguro y acompañado de principio a fin." crumbs={[{ to: '/servicios', label: 'Servicios' }, { label: 'Compra y venta' }]} />
      <section className="mx-auto max-w-7xl px-6 py-20">
        <SectionTitle eyebrow="Si vas a comprar" title="Encuentra la propiedad ideal" />
        <Steps items={[
          { icon: Users, title: 'Perfil de búsqueda', text: 'Definimos presupuesto, zona, tipo de inmueble y forma de pago.' },
          { icon: Search, title: 'Selección', text: 'Te presento opciones verificadas que cumplen con tu perfil.' },
          { icon: Handshake, title: 'Visitas y negociación', text: 'Agendamos recorridos y negociamos las mejores condiciones.' },
          { icon: FileSignature, title: 'Cierre seguro', text: 'Coordinamos documentación, avalúo y firma ante notario.' },
        ]} />
        <div className="mt-20">
          <SectionTitle eyebrow="Si vas a vender" title="Vende con estrategia" />
          <Steps items={[
            { icon: ClipboardCheck, title: 'Valoración', text: 'Analizamos el mercado para definir un precio competitivo.' },
            { icon: Camera, title: 'Presentación', text: 'Preparamos fotografías y una ficha atractiva de tu inmueble.' },
            { icon: LineChart, title: 'Promoción', text: 'Publicamos y atendemos a cada prospecto interesado.' },
            { icon: FileSignature, title: 'Cierre', text: 'Te acompaño en la negociación y la escrituración.' },
          ]} />
        </div>
      </section>
      <CtaBand title="¿Quieres vender tu propiedad?" text="Registra tu inmueble y te contacto para una valoración." to="/publica-tu-propiedad" label="Publicar mi propiedad" />
    </>
  );
}

/* ------------------------------------------------------------------ */
export function Rent() {
  return (
    <>
      <Seo title="Arrendamiento de inmuebles en Puebla" description="Renta de casas, departamentos, locales y oficinas en Puebla. Atención a propietarios e inquilinos." />
      <PageHeader eyebrow="Servicios" title="Arrendamiento" subtitle="Rentar con tranquilidad, tanto para propietarios como para inquilinos." crumbs={[{ to: '/servicios', label: 'Servicios' }, { label: 'Arrendamiento' }]} />
      <section className="mx-auto max-w-7xl px-6 py-20">
        <Steps items={[
          { icon: Camera, title: 'Promoción', text: 'Publicamos el inmueble con fotografías y descripción profesional.' },
          { icon: Users, title: 'Filtro de inquilinos', text: 'Revisamos solicitudes y documentación de los interesados.' },
          { icon: FileSignature, title: 'Contrato', text: 'Elaboración y firma de un contrato de arrendamiento claro.' },
          { icon: KeyRound, title: 'Entrega', text: 'Inventario y entrega formal de llaves.' },
        ]} />
        <div className="mt-14 flex flex-wrap justify-center gap-4">
          <Link to="/propiedades?operation=renta" className={buttonClass('gold')}>Ver propiedades en renta</Link>
          <Link to="/publica-tu-propiedad" className={buttonClass('outline')}>Quiero rentar mi inmueble</Link>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
export function PublishProperty() {
  return (
    <>
      <Seo title="Publica tu propiedad" description="¿Quieres vender o rentar tu inmueble en Puebla? Registra tus datos y recibe una valoración." />
      <PageHeader eyebrow="Propietarios" title="Publica tu propiedad" subtitle="Comparte los datos de tu inmueble. Te contacto para conocerlo y definir la mejor estrategia." crumbs={[{ to: '/servicios', label: 'Servicios' }, { label: 'Publica tu propiedad' }]} />
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[.7fr_1.3fr]">
        <div className="space-y-6">
          <h2 className="font-display text-3xl font-semibold">¿Qué sigue después de enviar el formulario?</h2>
          <ol className="space-y-4 text-navy-600">
            <li><strong className="text-navy-900">1.</strong> Reviso la información y te contacto.</li>
            <li><strong className="text-navy-900">2.</strong> Agendamos una visita para conocer el inmueble.</li>
            <li><strong className="text-navy-900">3.</strong> Te presento una propuesta de precio y comercialización.</li>
            <li><strong className="text-navy-900">4.</strong> Publicamos tu propiedad y atendemos a los interesados.</li>
          </ol>
          <p className="rounded-2xl bg-gold-50 p-4 text-sm text-navy-600">Tu dirección exacta nunca se publica en el sitio: solo se muestra la zona aproximada.</p>
        </div>
        {isSupabaseConfigured ? <OwnerForm /> : <ConfigNotice />}
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
export function Contact() {
  const { settings } = useSettings();
  const wa = whatsappNumber(settings);
  return (
    <>
      <Seo title="Contacto" description="Contacta a Paty Olivares Real Estate en Puebla por WhatsApp, teléfono o correo." />
      <PageHeader eyebrow="Contacto" title="Hablemos de tu próxima propiedad" subtitle="Escríbeme y te responderé a la brevedad." crumbs={[{ label: 'Contacto' }]} />
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <div className="space-y-4 rounded-3xl bg-navy-950 p-8 text-ivory">
            {wa && (
              <a href={waLink(wa, generalWhatsappMessage(settings))} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-gold-300">
                <WhatsAppIcon className="h-6 w-6 text-[#25D366]" /> WhatsApp
              </a>
            )}
            {settings?.phone && <a href={`tel:+${onlyDigits(settings.phone)}`} className="flex items-center gap-3 hover:text-gold-300"><Phone className="h-6 w-6 text-gold-400" /> {settings.phone}</a>}
            {settings?.email && <a href={`mailto:${settings.email}`} className="flex items-center gap-3 break-all hover:text-gold-300"><Mail className="h-6 w-6 shrink-0 text-gold-400" /> {settings.email}</a>}
            <p className="flex items-center gap-3"><MapPin className="h-6 w-6 text-gold-400" /> {settings?.public_address || 'Puebla, México'}</p>
            {settings?.office_hours && <p className="text-sm text-ivory/60">{settings.office_hours}</p>}
            <div className="pt-2 text-ivory/80"><SocialLinks /></div>
          </div>
          <MapEmbed query={settings?.maps_query || 'Puebla, Puebla, México'} title="Ubicación" className="h-64" />
        </div>
        <div className="space-y-10">
          <div className="rounded-3xl bg-white p-6 shadow-card md:p-8">
            <h2 className="mb-5 font-display text-3xl font-semibold">Envíame un mensaje</h2>
            {isSupabaseConfigured ? <LeadForm type="contacto" submitLabel="Enviar mensaje" /> : <ConfigNotice compact />}
          </div>
          <div id="asesoria" className="scroll-mt-28 rounded-3xl bg-white p-6 shadow-card md:p-8">
            <h2 className="mb-1 font-display text-3xl font-semibold">Solicitar asesoría</h2>
            <p className="mb-5 text-sm text-navy-500">Cuéntame qué buscas y te prepararé opciones a tu medida.</p>
            {isSupabaseConfigured ? <LeadForm type="asesoria" withProfile submitLabel="Solicitar asesoría" /> : <ConfigNotice compact />}
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
export function Privacy() {
  const { settings } = useSettings();
  const responsible = settings?.agent_name || 'Patricia Olivares';
  const email = settings?.email || '[correo de contacto]';
  return (
    <>
      <Seo title="Aviso de privacidad" />
      <PageHeader title="Aviso de privacidad" crumbs={[{ label: 'Aviso de privacidad' }]} />
      <article className="prose-lg mx-auto max-w-3xl space-y-6 px-6 py-16 text-navy-700 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:text-navy-900">
        <p>
          <strong>{responsible}</strong>, bajo la marca <strong>{settings?.brand_name || 'Paty Olivares Real Estate'}</strong>, con domicilio en {settings?.public_address || 'Puebla, México'}, es responsable del uso y protección de sus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
        </p>
        <h2>Datos que recabamos</h2>
        <p>Nombre, teléfono, correo electrónico y, en su caso, información sobre el inmueble de su interés o de su propiedad (tipo, zona, superficie y precio esperado), proporcionados a través de los formularios de este sitio o por WhatsApp.</p>
        <h2>Finalidades</h2>
        <p>Atender sus solicitudes de información y asesoría; dar seguimiento a su búsqueda, compra, venta o arrendamiento de inmuebles; contactarle por los medios que nos proporcionó; y, en el caso de propietarios, evaluar la comercialización de su inmueble.</p>
        <h2>Transferencias</h2>
        <p>Sus datos no se venden ni se comparten con terceros, salvo cuando sea necesario para concretar una operación que usted haya solicitado (por ejemplo, notarías o instituciones de crédito) o cuando lo exija la ley.</p>
        <h2>Derechos ARCO</h2>
        <p>Usted puede acceder, rectificar, cancelar u oponerse al tratamiento de sus datos, así como revocar su consentimiento, enviando una solicitud a <a className="font-semibold text-gold-700 underline" href={`mailto:${email}`}>{email}</a>, indicando su nombre, el derecho que desea ejercer y un medio de contacto.</p>
        <h2>Seguridad</h2>
        <p>Los datos se almacenan en una base de datos con acceso restringido exclusivamente al personal autorizado.</p>
        <h2>Cambios al aviso</h2>
        <p>Cualquier modificación a este aviso se publicará en esta misma página.</p>
        <p className="text-sm text-navy-400">Última actualización: {formatDate(settings?.updated_at || new Date().toISOString())}.</p>
      </article>
    </>
  );
}
