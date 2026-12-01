import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { SITE_URL } from '@/lib/supabase';

interface SeoProps {
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

const BRAND = 'Paty Olivares Real Estate';
const DEFAULT_DESC =
  'Compra, venta y renta de casas, departamentos, terrenos, locales y oficinas en Puebla, México. Asesoría inmobiliaria personalizada.';

export function Seo({ title, description = DEFAULT_DESC, image = '/brand/og-image.png', type = 'website', noindex, jsonLd }: SeoProps) {
  const { pathname } = useLocation();
  const fullTitle = title ? `${title} | ${BRAND}` : `${BRAND} | Propiedades en Puebla`;
  const url = `${SITE_URL}${pathname}`;
  const img = image.startsWith('http') ? image : `${SITE_URL}${image}`;
  const desc = description.length > 160 ? `${description.slice(0, 157)}…` : description;
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={img} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={img} />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}
