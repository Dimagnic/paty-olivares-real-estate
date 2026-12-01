import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bath, BedDouble, Car, Check, Copy, Hash, Info, LandPlot, MapPin, Ruler, Share2 } from 'lucide-react';
import { Gallery } from '@/components/property/Gallery';
import { MapEmbed } from '@/components/property/MapEmbed';
import { LeadForm } from '@/components/forms/LeadForm';
import { ConfigNotice } from '@/components/ui/ConfigNotice';
import { Spinner, buttonClass } from '@/components/ui/Form';
import { WhatsAppIcon } from '@/components/ui/icons';
import { Seo } from '@/components/ui/Seo';
import { useSettings } from '@/hooks/useSettings';
import { useToast } from '@/hooks/useToast';
import { fetchPropertyBySlug } from '@/lib/api';
import { CATEGORIES, OPERATIONS, PROPERTY_STATUSES, labelOf } from '@/lib/constants';
import { coverOf, formatMXN, formatNumber, formatPrice } from '@/lib/format';
import { friendlyError, isSupabaseConfigured, SITE_URL } from '@/lib/supabase';
import type { Property } from '@/lib/types';
import { propertyWhatsappMessage, waLink, whatsappNumber } from '@/lib/whatsapp';
import NotFound from './NotFound';

export default function PropertyDetail() {
  const { slug = '' } = useParams();
  const { settings } = useSettings();
  const { notify } = useToast();
  const [p, setP] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return setLoading(false);
    setLoading(true);
    fetchPropertyBySlug(slug)
      .then(setP)
      .catch((e) => setError(friendlyError(e)))
      .finally(() => setLoading(false));
  }, [slug]);

  if (!isSupabaseConfigured) return <div className="px-6 py-20"><ConfigNotice /></div>;
  if (loading) return <Spinner label="Cargando propiedad…" />;
  if (error) return <p className="mx-auto max-w-xl px-6 py-20 text-center text-red-600">{error}</p>;
  if (!p) return <NotFound />;

  const images = [...(p.property_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const priceLabel = formatPrice(p);
  const wa = whatsappNumber(settings);
  const waHref = wa ? waLink(wa, propertyWhatsappMessage(settings, p, priceLabel)) : null;
  const url = `${SITE_URL}/propiedad/${p.slug}`;
  const available = p.status === 'disponible';

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: p.title, text: `${p.title} — ${priceLabel}`, url });
      else {
        await navigator.clipboard.writeText(url);
        notify('Enlace copiado al portapapeles.');
      }
    } catch {
      /* el usuario canceló */
    }
  };

  const specs = [
    { icon: BedDouble, label: 'Recámaras', value: p.bedrooms },
    { icon: Bath, label: 'Baños', value: p.bathrooms != null ? formatNumber(p.bathrooms) : null },
    { icon: Car, label: 'Estacionamientos', value: p.parking },
    { icon: Ruler, label: 'Construcción', value: p.built_area ? `${formatNumber(p.built_area)} m²` : null },
    { icon: LandPlot, label: 'Terreno', value: p.land_area ? `${formatNumber(p.land_area)} m²` : null },
  ].filter((s) => s.value != null && s.value !== '');

  return (
    <>
      <Seo
        title={`${p.title} — ${p.zone}`}
        description={`${labelOf(CATEGORIES, p.category)} en ${p.operation} en ${p.zone}, ${p.city}. ${priceLabel}. ${p.description}`}
        image={coverOf(p)}
        type="article"
        noindex={p.is_demo}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'RealEstateListing',
          name: p.title,
          description: p.description,
          url,
          image: images.map((i) => (i.url.startsWith('http') ? i.url : `${SITE_URL}${i.url}`)),
          offers: { '@type': 'Offer', price: p.price, priceCurrency: 'MXN', availability: available ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut' },
          address: { '@type': 'PostalAddress', addressLocality: p.city, addressRegion: p.state, addressCountry: 'MX' },
        }}
      />

      {p.is_demo && (
        <div className="bg-red-50 text-red-800">
          <p className="mx-auto flex max-w-7xl items-center gap-2 px-6 py-3 text-sm"><Info className="h-4 w-4 shrink-0" /> <span>Esta es una <strong>propiedad de demostración</strong>: la información e imágenes son ilustrativas y no corresponden a un inmueble real.</span></p>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-6 pb-28 pt-10 lg:pb-10">
        <nav className="mb-6 text-xs text-navy-400" aria-label="Ruta">
          <Link to="/" className="hover:text-gold-700">Inicio</Link> /{' '}
          <Link to="/propiedades" className="hover:text-gold-700">Propiedades</Link> /{' '}
          <Link to={`/propiedades/${CATEGORIES.find((c) => c.value === p.category)?.path}`} className="hover:text-gold-700">{labelOf(CATEGORIES, p.category)}</Link> /{' '}
          <span className="text-navy-600">{p.code}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-10">
            <Gallery images={images} title={p.title} />

            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-navy-900 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ivory">{labelOf(OPERATIONS, p.operation)}</span>
                <span className="rounded-md bg-gold-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-800">{labelOf(CATEGORIES, p.category)}</span>
                <span className={`rounded-md px-3 py-1 text-xs font-bold uppercase ${PROPERTY_STATUSES.find((s) => s.value === p.status)?.tone}`}>{labelOf(PROPERTY_STATUSES, p.status)}</span>
                <span className="flex items-center gap-1 rounded-md bg-ivory-300 px-3 py-1 text-xs font-semibold text-navy-700"><Hash className="h-3 w-3" />{p.code}</span>
              </div>
              <h1 className="font-display text-4xl font-semibold leading-tight text-navy-900 md:text-5xl">{p.title}</h1>
              <p className="flex items-center gap-2 text-navy-500"><MapPin className="h-5 w-5 text-gold-600" /> {p.zone}, {p.city}, {p.state}</p>
            </header>

            {specs.length > 0 && (
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {specs.map(({ icon: Icon, label, value }) => (
                  <li key={label} className="rounded-2xl bg-white p-4 text-center shadow-card">
                    <Icon className="mx-auto h-6 w-6 text-gold-600" strokeWidth={1.5} />
                    <p className="mt-2 font-display text-2xl font-semibold">{value}</p>
                    <p className="break-words text-[0.65rem] uppercase tracking-wide text-navy-400">{label}</p>
                  </li>
                ))}
              </ul>
            )}

            <section>
              <h2 className="mb-4 font-display text-3xl font-semibold">Descripción</h2>
              <div className="whitespace-pre-line leading-relaxed text-navy-700">{p.description || 'Descripción próximamente.'}</div>
            </section>

            {p.amenities.length > 0 && (
              <section>
                <h2 className="mb-4 font-display text-3xl font-semibold">Servicios y amenidades</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {p.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-3 text-navy-700"><Check className="h-5 w-5 text-gold-600" />{a}</li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h2 className="mb-2 font-display text-3xl font-semibold">Ubicación</h2>
              <p className="mb-4 text-sm text-navy-500">Por seguridad del propietario se muestra la zona aproximada. La ubicación exacta se comparte al agendar una visita.</p>
              <MapEmbed query={p.map_query || `${p.zone}, ${p.city}, ${p.state}, México`} title={`Zona de ${p.title}`} />
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-3xl bg-navy-950 p-7 text-ivory shadow-luxe">
              <p className="text-xs uppercase tracking-[0.3em] text-gold-400">Precio</p>
              <p className="mt-1 font-display text-4xl font-semibold">{formatMXN(p.price)} <span className="text-lg text-ivory/70">MXN{p.operation === 'renta' ? ' /mes' : ''}</span></p>
              {p.maintenance_fee ? <p className="mt-1 text-sm text-ivory/60">Mantenimiento: {formatMXN(p.maintenance_fee)} /mes</p> : null}
              <div className="mt-6 space-y-3">
                {waHref ? (
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 font-semibold text-white transition hover:brightness-105">
                    <WhatsAppIcon /> Preguntar por WhatsApp
                  </a>
                ) : (
                  <a href="#info" className={buttonClass('gold', 'w-full')}>Solicitar información</a>
                )}
                <button onClick={share} className="flex w-full items-center justify-center gap-2 rounded-full border border-gold-400/50 px-6 py-3 text-sm font-semibold text-ivory hover:bg-white/5">
                  {typeof navigator !== 'undefined' && 'share' in navigator ? <Share2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Compartir propiedad
                </button>
              </div>
            </div>
            <div id="info" className="scroll-mt-28 rounded-3xl bg-white p-6 shadow-card">
              <h2 className="mb-4 font-display text-2xl font-semibold">Solicitar información</h2>
              <LeadForm type="informacion_propiedad" property={p} submitLabel="Enviar solicitud" />
            </div>
          </aside>
        </div>
      </div>

      {/* Barra fija en móvil */}
      {waHref && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-navy-100 bg-white/95 p-3 backdrop-blur lg:hidden">
          <div className="flex-1">
            <p className="text-[0.65rem] uppercase tracking-wider text-navy-400">{p.code}</p>
            <p className="font-display text-xl font-semibold leading-tight">{priceLabel}</p>
          </div>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-white">
            <WhatsAppIcon /> WhatsApp
          </a>
        </div>
      )}
    </>
  );
}
