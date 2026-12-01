// Genera dist/sitemap.xml y dist/robots.txt al compilar.
// Incluye las propiedades publicadas (no demo) si las variables de Supabase están disponibles.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

function loadEnv() {
  const env = { ...process.env };
  for (const f of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    if (!existsSync(f)) continue;
    for (const line of readFileSync(f, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  return env;
}

const env = loadEnv();
const site = (env.VITE_SITE_URL || 'https://patyolivaresrealestate.com').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

const staticPaths = [
  ['/', '1.0', 'daily'],
  ['/propiedades', '0.9', 'daily'],
  ['/propiedades/casas', '0.8', 'daily'],
  ['/propiedades/departamentos', '0.8', 'daily'],
  ['/propiedades/terrenos', '0.8', 'daily'],
  ['/propiedades/locales', '0.8', 'daily'],
  ['/propiedades/oficinas', '0.8', 'daily'],
  ['/sobre-paty', '0.6', 'monthly'],
  ['/servicios', '0.6', 'monthly'],
  ['/compra-y-venta', '0.6', 'monthly'],
  ['/arrendamiento', '0.6', 'monthly'],
  ['/publica-tu-propiedad', '0.7', 'monthly'],
  ['/contacto', '0.6', 'monthly'],
  ['/aviso-de-privacidad', '0.2', 'yearly'],
];

let properties = [];
if (env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY && !env.VITE_SUPABASE_URL.includes('TU-PROYECTO')) {
  try {
    const res = await fetch(
      `${env.VITE_SUPABASE_URL}/rest/v1/properties?select=slug,updated_at&is_published=eq.true&is_demo=eq.false&status=neq.archivada`,
      { headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}` } },
    );
    if (res.ok) properties = await res.json();
    else console.warn(`[sitemap] Supabase respondió ${res.status}; se omiten propiedades.`);
  } catch (e) {
    console.warn('[sitemap] No se pudieron obtener propiedades:', e.message);
  }
}

const urls = [
  ...staticPaths.map(([p, pr, cf]) => `<url><loc>${site}${p}</loc><lastmod>${today}</lastmod><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`),
  ...properties.map((p) => `<url><loc>${site}/propiedad/${p.slug}</loc><lastmod>${p.updated_at.slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`),
];

if (!existsSync('dist')) process.exit(0);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`[sitemap] ${urls.length} URLs (${properties.length} propiedades).`);
