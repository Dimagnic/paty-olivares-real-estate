import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, Handshake, Home as HomeIcon, KeyRound, LandPlot, MapPin, ShieldCheck, Store, UserRound } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import { fetchFeaturedProperties } from '@/lib/api';
import { isSupabaseConfigured, friendlyError } from '@/lib/supabase';
import type { Property } from '@/lib/types';
import { CATEGORIES } from '@/lib/constants';
import { PropertyCard, PropertyCardSkeleton } from '@/components/property/PropertyCard';
import { SearchBar } from '@/components/property/SearchBar';
import { SectionTitle } from '@/components/layout/PageHeader';
import { LeadForm } from '@/components/forms/LeadForm';
import { ConfigNotice } from '@/components/ui/ConfigNotice';
import { Seo } from '@/components/ui/Seo';
import { buttonClass } from '@/components/ui/Form';
import { SITE_URL } from '@/lib/supabase';

const PILLARS = [
  { icon: Handshake, label: 'Asesoría personalizada' },
  { icon: ShieldCheck, label: 'Compra segura' },
  { icon: HomeIcon, label: 'Venta eficiente' },
  { icon: KeyRound, label: 'Renta confiable' },
  { icon: MapPin, label: 'Ubicación estratégica' },
];

const CAT_ICONS = { casa: HomeIcon, departamento: Building2, terreno: LandPlot, local: Store, oficina: Briefcase } as const;

// Funde los bordes inferior e izquierdo del retrato con la escena (sirve para PNG sin fondo o fotos rectangulares).
const AGENT_MASK: React.CSSProperties = {
  WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 22%), linear-gradient(to right, transparent 0%, #000 22%)',
  WebkitMaskComposite: 'source-in',
  maskImage: 'linear-gradient(to top, transparent 0%, #000 22%), linear-gradient(to right, transparent 0%, #000 22%)',
  maskComposite: 'intersect',
};

// Desvanece los bordes de la foto de la casa para integrarla al cielo del hero.
const HOUSE_MASK: React.CSSProperties = {
  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 22%, #000 78%, transparent 100%), linear-gradient(to top, transparent 0%, #000 25%)',
  WebkitMaskComposite: 'source-in',
  maskImage: 'linear-gradient(to right, transparent 0%, #000 22%, #000 78%, transparent 100%), linear-gradient(to top, transparent 0%, #000 25%)',
  maskComposite: 'intersect',
};

/** Firma caligráfica dorada "Paty Olivares · Real Estate". */
function Signature({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  const lg = size === 'lg';
  return (
    <div className="relative -rotate-6 text-right">
      <span className={`block font-script leading-none text-ivory drop-shadow-[0_2px_10px_rgba(5,13,26,.8)] ${lg ? 'text-6xl' : 'text-4xl'}`}>Paty Olivares</span>
      <span className={`mr-2 block font-sans uppercase tracking-[0.35em] text-gold-300 ${lg ? 'text-sm' : 'text-[0.6rem]'}`}>Asesora inmobiliaria</span>
      <svg viewBox="0 0 220 24" className={`ml-auto mt-1 ${lg ? 'w-52' : 'w-32'}`} aria-hidden="true">
        <defs>
          <linearGradient id="swoosh" x1="0" x2="1">
            <stop offset="0" stopColor="#ead7a9" stopOpacity="0" />
            <stop offset=".35" stopColor="#d2aa5a" />
            <stop offset="1" stopColor="#a97a39" />
          </linearGradient>
        </defs>
        <path d="M2 20 C 70 6, 150 2, 218 6 C 150 8, 80 14, 2 20 Z" fill="url(#swoosh)" />
      </svg>
    </div>
  );
}

export default function Home() {
  const { settings } = useSettings();
  const [featured, setFeatured] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    fetchFeaturedProperties()
      .then(setFeatured)
      .catch((e) => setError(friendlyError(e)))
      .finally(() => setLoading(false));
  }, []);

  const heroTitle = settings?.hero_title || 'Tu nueva propiedad, nuestro mayor compromiso';
  const [first, ...rest] = heroTitle.split(',');
  // Imágenes por defecto (tomadas del diseño aprobado); se reemplazan desde Panel → Marca.
  const heroImage = settings?.hero_image_url || '/demo/hero-casa.webp';
  const agentPhoto = settings?.agent_photo_url || '/brand/paty-olivares.webp';
  const agentName = settings?.agent_name || 'Patricia Olivares';

  return (
    <>
      <Seo
        description={settings?.seo_description ?? undefined}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'RealEstateAgent',
          name: settings?.brand_name || 'Olivares Inmuebles',
          slogan: settings?.slogan,
          url: SITE_URL,
          logo: `${SITE_URL}/brand/icon-512.png`,
          telephone: settings?.phone ?? undefined,
          email: settings?.email ?? undefined,
          areaServed: 'Puebla, México',
          address: { '@type': 'PostalAddress', addressLocality: 'Puebla', addressRegion: 'Puebla', addressCountry: 'MX' },
        }}
      />

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_60%_0%,#1b3a6b_0%,#0b1d3a_45%,#050d1a_100%)] text-ivory">
        {/* Móvil: la casa de fondo completo con velo */}
        <img src={heroImage} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-center lg:hidden" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-navy-950/75 lg:hidden" />
        {/* Escritorio: la casa completa al centro, fundida con el cielo nocturno */}
        <img
          src={heroImage}
          alt=""
          aria-hidden="true"
          className="absolute left-[34%] top-0 -z-20 hidden h-full w-auto max-w-none animate-slowZoom object-cover lg:block"
          style={HOUSE_MASK}
          fetchPriority="high"
        />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-6 pb-36 pt-12 md:pt-16 lg:min-h-[640px] lg:pb-44">
          <div className="relative z-10 animate-fadeUp lg:max-w-[52%]">
            <h1 className="font-display text-5xl font-bold leading-[0.98] drop-shadow-[0_4px_24px_rgba(5,13,26,.6)] md:text-7xl">
              {first}
              {rest.length > 0 && ','}
              {rest.length > 0 && <span className="block bg-gradient-to-r from-gold-200 via-gold-400 to-gold-500 bg-clip-text text-transparent">{rest.join(',').trim()}</span>}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ivory/90 drop-shadow md:text-xl">{settings?.hero_subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/propiedades" className={buttonClass('gold', 'px-7 py-4 text-base')}>
                <HomeIcon className="h-5 w-5" /> Explorar propiedades <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#asesoria" className={buttonClass('outlineLight', 'bg-navy-950/40 px-7 py-4 text-base backdrop-blur')}>
                <UserRound className="h-5 w-5" /> Solicitar asesoría
              </a>
            </div>

            {/* Móvil: retrato circular + firma */}
            <div className="mt-8 flex items-center gap-4 lg:hidden">
              <img src={agentPhoto} alt={agentName} className="h-20 w-20 rounded-full bg-navy-800 object-cover object-top ring-2 ring-gold-400" />
              <Signature size="sm" />
            </div>
          </div>

          {/* Escritorio: Paty recortada a la derecha, fundida con la escena */}
          <div className="pointer-events-none absolute bottom-0 right-0 hidden h-full w-[38%] lg:block">
            <img
              src={agentPhoto}
              alt={agentName}
              className="absolute bottom-0 right-0 h-[96%] w-full object-contain object-right-bottom drop-shadow-[0_20px_40px_rgba(5,13,26,.55)]"
              style={AGENT_MASK}
            />
            <div className="absolute bottom-40 right-2"><Signature /></div>
          </div>
        </div>
      </section>

      {/* BUSCADOR */}
      <section className="relative z-10 mx-auto -mt-24 max-w-7xl px-4 md:px-6">
        <SearchBar />
      </section>

      {/* PILARES */}
      <section className="bg-navy-950 pb-10 pt-32 text-ivory -mt-20">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 sm:grid-cols-3 lg:grid-cols-6 lg:items-center">
          {PILLARS.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-2 text-center lg:border-r lg:border-gold-500/40">
              <Icon className="h-9 w-9 text-gold-400" strokeWidth={1.4} />
              <span className="text-sm">{label}</span>
            </div>
          ))}
          <p className="col-span-2 text-center font-script text-4xl text-ivory sm:col-span-3 lg:col-span-1 lg:-rotate-6">Hagamos realidad tus sueños</p>
        </div>
      </section>

      {/* DESTACADAS */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <SectionTitle eyebrow="Selección exclusiva" title="Propiedades destacadas" />
        {!isSupabaseConfigured ? (
          <ConfigNotice />
        ) : error ? (
          <p className="text-center text-red-600">{error}</p>
        ) : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <PropertyCardSkeleton key={i} />)}</div>
        ) : featured.length === 0 ? (
          <p className="text-center text-navy-500">Muy pronto encontrarás aquí las propiedades destacadas.</p>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{featured.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
            {featured.some((p) => p.is_demo) && (
              <p className="mt-6 text-center text-xs text-navy-400">Las propiedades marcadas como “Demostración” son ejemplos ilustrativos y no representan inmuebles reales.</p>
            )}
          </>
        )}
        <div className="mt-10 text-center">
          <Link to="/propiedades" className={buttonClass('outline')}>Ver todas las propiedades <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section className="bg-ivory-200 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <SectionTitle eyebrow="Catálogo" title="¿Qué estás buscando?" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {CATEGORIES.map((c) => {
              const Icon = CAT_ICONS[c.value];
              return (
                <Link key={c.value} to={`/propiedades/${c.path}`} className="group flex flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-card transition hover:-translate-y-1 hover:bg-navy-950 hover:text-ivory">
                  <Icon className="h-10 w-10 text-gold-600 group-hover:text-gold-400" strokeWidth={1.3} />
                  <span className="font-display text-xl font-semibold">{c.plural}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SERVICIOS + PROPIETARIOS */}
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-20 lg:grid-cols-3">
        {[
          { title: 'Compra y venta', text: 'Te acompaño desde la búsqueda o valoración hasta la firma ante notario.', to: '/compra-y-venta' },
          { title: 'Arrendamiento', text: 'Encuentra inquilinos confiables o el espacio ideal para vivir o trabajar.', to: '/arrendamiento' },
          { title: 'Publica tu propiedad', text: '¿Quieres vender o rentar? Registra tu inmueble y diseñemos una estrategia.', to: '/publica-tu-propiedad' },
        ].map((s) => (
          <Link key={s.to} to={s.to} className="group rounded-3xl border border-navy-100 bg-white p-8 transition hover:border-gold-400 hover:shadow-luxe">
            <span className="mb-6 block h-1 w-12 bg-gradient-to-r from-gold-300 to-gold-600" />
            <h3 className="font-display text-3xl font-semibold text-navy-900">{s.title}</h3>
            <p className="mt-3 text-navy-500">{s.text}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-700 group-hover:gap-3">Conocer más <ArrowRight className="h-4 w-4" /></span>
          </Link>
        ))}
      </section>

      {/* ASESORÍA */}
      <section id="asesoria" className="scroll-mt-24 bg-navy-950 py-20 text-ivory">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.35em] text-gold-400">Asesoría sin costo</p>
            <h2 className="font-display text-4xl font-semibold md:text-5xl">Cuéntame qué propiedad buscas</h2>
            <p className="mt-4 max-w-lg text-ivory/75">Comparte tu perfil de búsqueda y te enviaré opciones que realmente se ajusten a tu presupuesto, zona y estilo de vida.</p>
            <Link to="/sobre-paty" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-gold-300 hover:gap-3">Conoce a Paty <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="rounded-3xl bg-white p-6 text-navy-900 md:p-8">
            {isSupabaseConfigured ? <LeadForm type="asesoria" withProfile submitLabel="Solicitar asesoría" /> : <ConfigNotice compact />}
          </div>
        </div>
      </section>
    </>
  );
}
