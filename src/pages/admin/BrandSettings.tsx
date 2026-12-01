import { useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { LogoSymbol } from '@/components/brand/Logo';
import { Button, Field, Input, Spinner, Textarea } from '@/components/ui/Form';
import { useToast } from '@/hooks/useToast';
import { uploadToBucket, validateImageFile } from '@/lib/api';
import { BRAND_BUCKET, friendlyError, supabase } from '@/lib/supabase';
import { AdminTitle, Card } from './AdminLayout';
import { useSettingsForm } from './settingsForm';

const KEYS = ['brand_name', 'slogan', 'agent_name', 'hero_title', 'hero_subtitle', 'hero_image_url', 'agent_photo_url', 'about_text', 'seo_description'] as const;

const BRAND_FILES = [
  { file: '/brand/logo-desktop.svg', label: 'Logotipo escritorio (fondo oscuro)', bg: 'bg-navy-950' },
  { file: '/brand/logo-desktop-dark.svg', label: 'Logotipo escritorio (fondo claro)', bg: 'bg-ivory' },
  { file: '/brand/logo-mobile.svg', label: 'Logotipo móvil', bg: 'bg-navy-950' },
  { file: '/brand/favicon.svg', label: 'Favicon / ícono de app', bg: 'bg-ivory-200' },
  { file: '/brand/social-avatar.png', label: 'Avatar para redes (1080×1080)', bg: 'bg-ivory-200' },
  { file: '/brand/og-image.png', label: 'Imagen para compartir (1200×630)', bg: 'bg-ivory-200' },
];

function ImageSetting({ label, hint, url, onChange, folder }: { label: string; hint: string; url: string; onChange: (url: string) => void; folder: string }) {
  const { notify } = useToast();
  const [busy, setBusy] = useState(false);

  const upload = async (file?: File) => {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) return notify(err, 'error');
    setBusy(true);
    try {
      const { url } = await uploadToBucket(BRAND_BUCKET, folder, file);
      onChange(url);
      notify('Imagen cargada. Recuerda guardar los cambios.');
    } catch (e) {
      notify(friendlyError(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    // Si la imagen está en Storage, la borramos para no dejar archivos huérfanos.
    const marker = `/${BRAND_BUCKET}/`;
    if (url.includes(marker)) await supabase.storage.from(BRAND_BUCKET).remove([url.split(marker)[1]]);
    onChange('');
  };

  return (
    <div>
      <p className="text-sm font-semibold text-navy-800">{label}</p>
      <p className="mb-3 text-xs text-navy-400">{hint}</p>
      <div className="flex items-center gap-4">
        <div className="flex h-28 w-40 items-center justify-center overflow-hidden rounded-xl bg-navy-950">
          {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : <LogoSymbol className="h-14 w-14 opacity-60" />}
        </div>
        <div className="flex flex-col gap-2">
          <label className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-navy-200 px-4 py-2 text-sm font-semibold ${busy ? 'opacity-50' : ''}`}>
            <ImagePlus className="h-4 w-4" /> {busy ? 'Subiendo…' : url ? 'Cambiar' : 'Subir imagen'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          {url && <button type="button" onClick={remove} className="inline-flex items-center gap-2 px-4 text-sm text-red-600"><Trash2 className="h-4 w-4" /> Quitar</button>}
        </div>
      </div>
    </div>
  );
}

export default function BrandSettings() {
  const { values: v, set, save, saving, loading } = useSettingsForm([...KEYS]);
  if (loading) return <Spinner />;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save((x) => (!x.brand_name.trim() ? 'El nombre de la marca es obligatorio.' : !x.slogan.trim() ? 'El eslogan es obligatorio.' : null));
      }}
    >
      <AdminTitle title="Configuración de la marca" subtitle="Textos e imágenes principales del sitio." actions={<Button type="submit" loading={saving}>Guardar cambios</Button>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="mb-5 font-display text-2xl font-semibold">Identidad</h2>
          <div className="space-y-4">
            <Field label="Nombre comercial" required htmlFor="bn"><Input id="bn" value={v.brand_name} onChange={(e) => set('brand_name', e.target.value)} /></Field>
            <Field label="Eslogan" required htmlFor="sl"><Input id="sl" value={v.slogan} onChange={(e) => set('slogan', e.target.value)} /></Field>
            <Field label="Nombre de la asesora" htmlFor="an"><Input id="an" value={v.agent_name} onChange={(e) => set('agent_name', e.target.value)} /></Field>
            <Field label="Descripción para buscadores (SEO)" hint={`${v.seo_description?.length ?? 0}/160 caracteres recomendados`} htmlFor="seo">
              <Textarea id="seo" rows={3} value={v.seo_description} onChange={(e) => set('seo_description', e.target.value)} />
            </Field>
          </div>
        </Card>
        <Card>
          <h2 className="mb-5 font-display text-2xl font-semibold">Portada</h2>
          <div className="space-y-4">
            <Field label="Título principal" hint="Usa una coma para resaltar en dorado la segunda parte." htmlFor="ht"><Input id="ht" value={v.hero_title} onChange={(e) => set('hero_title', e.target.value)} /></Field>
            <Field label="Subtítulo" htmlFor="hs"><Textarea id="hs" rows={3} value={v.hero_subtitle} onChange={(e) => set('hero_subtitle', e.target.value)} /></Field>
            <ImageSetting label="Fotografía de fondo" hint="Arquitectura residencial, horizontal, mínimo 1920 px de ancho." url={v.hero_image_url} onChange={(u) => set('hero_image_url', u)} folder="hero" />
            <ImageSetting label="Fotografía de Patricia" hint="Retrato vertical con buena iluminación." url={v.agent_photo_url} onChange={(u) => set('agent_photo_url', u)} folder="agent" />
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <h2 className="mb-5 font-display text-2xl font-semibold">Sobre Paty</h2>
          <Field label="Biografía" hint="Escribe solo información real: trayectoria, enfoque y forma de trabajo." htmlFor="ab">
            <Textarea id="ab" rows={8} value={v.about_text} onChange={(e) => set('about_text', e.target.value)} />
          </Field>
        </Card>
        <Card className="xl:col-span-2">
          <h2 className="mb-1 font-display text-2xl font-semibold">Archivos de identidad gráfica</h2>
          <p className="mb-5 text-sm text-navy-500">Descarga las variantes del logotipo para redes sociales, papelería o anuncios.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_FILES.map((b) => (
              <a key={b.file} href={b.file} download className="group overflow-hidden rounded-xl border border-navy-50">
                <div className={`flex h-32 items-center justify-center p-4 ${b.bg}`}><img src={b.file} alt={b.label} className="max-h-full max-w-full object-contain" /></div>
                <p className="p-3 text-sm font-semibold group-hover:text-gold-700">{b.label} ↓</p>
              </a>
            ))}
          </div>
        </Card>
      </div>
    </form>
  );
}
