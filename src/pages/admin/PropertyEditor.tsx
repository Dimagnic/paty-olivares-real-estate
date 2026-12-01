import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, History, ImagePlus, Lock, Star, Trash2, Upload, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Button, Field, Input, Select, Spinner, Textarea } from '@/components/ui/Form';
import { useToast } from '@/hooks/useToast';
import { MAX_UPLOAD_MB, PROPERTY_SELECT, uploadToBucket, validateImageFile } from '@/lib/api';
import { AMENITY_SUGGESTIONS, CATEGORIES, OPERATIONS, PROPERTY_STATUSES, labelOf } from '@/lib/constants';
import { formatDate, formatMXN } from '@/lib/format';
import { friendlyError, PROPERTY_BUCKET, supabase } from '@/lib/supabase';
import type { OperationType, Property, PropertyCategory, PropertyHistory, PropertyImage, PropertyPrivateDetails, PropertyStatus } from '@/lib/types';
import { AdminTitle, Card } from './AdminLayout';
import { deletePropertyCompletely } from './PropertiesAdmin';

interface FormState {
  title: string;
  description: string;
  category: PropertyCategory | '';
  operation: OperationType | '';
  price: string;
  maintenance_fee: string;
  zone: string;
  city: string;
  state: string;
  map_query: string;
  land_area: string;
  built_area: string;
  bedrooms: string;
  bathrooms: string;
  parking: string;
  amenities: string[];
  status: PropertyStatus;
  is_published: boolean;
  is_featured: boolean;
}

const emptyForm: FormState = {
  title: '', description: '', category: '', operation: '', price: '', maintenance_fee: '', zone: '', city: 'Puebla', state: 'Puebla',
  map_query: '', land_area: '', built_area: '', bedrooms: '', bathrooms: '', parking: '', amenities: [], status: 'disponible',
  is_published: false, is_featured: false,
};

const emptyPrivate = { exact_address: '', owner_name: '', owner_phone: '', owner_email: '', internal_notes: '' };

const str = (v: number | null | undefined) => (v == null ? '' : String(v));
const numOrNull = (v: string) => (v.trim() === '' ? null : Number(v));

function validate(f: FormState) {
  const e: Partial<Record<keyof FormState, string>> = {};
  if (f.title.trim().length < 5) e.title = 'Mínimo 5 caracteres.';
  if (f.title.length > 140) e.title = 'Máximo 140 caracteres.';
  if (!f.category) e.category = 'Selecciona el tipo.';
  if (!f.operation) e.operation = 'Selecciona la operación.';
  if (!f.price || Number(f.price) <= 0) e.price = 'Indica un precio mayor a 0.';
  if (f.zone.trim().length < 2) e.zone = 'Indica la colonia o zona.';
  for (const k of ['land_area', 'built_area', 'bathrooms', 'maintenance_fee'] as const) if (f[k] && (Number.isNaN(Number(f[k])) || Number(f[k]) < 0)) e[k] = 'Número no válido.';
  for (const k of ['bedrooms', 'parking'] as const) if (f[k] && (!Number.isInteger(Number(f[k])) || Number(f[k]) < 0 || Number(f[k]) > 50)) e[k] = 'Número entero de 0 a 50.';
  if (f.bathrooms && Number(f.bathrooms) > 50) e.bathrooms = 'Máximo 50.';
  if (f.is_published && f.description.trim().length < 20) e.description = 'Para publicar, escribe una descripción de al menos 20 caracteres.';
  return e;
}

export default function PropertyEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { notify } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [property, setProperty] = useState<Property | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [priv, setPriv] = useState(emptyPrivate);
  const [images, setImages] = useState<PropertyImage[]>([]);
  const [history, setHistory] = useState<PropertyHistory[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploads, setUploads] = useState<{ name: string; state: 'subiendo' | 'error'; msg?: string }[]>([]);
  const [amenityInput, setAmenityInput] = useState('');
  const [imgToDelete, setImgToDelete] = useState<PropertyImage | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    const [p, pr, h] = await Promise.all([
      supabase.from('properties').select(PROPERTY_SELECT).eq('id', id).maybeSingle(),
      supabase.from('property_private_details').select('*').eq('property_id', id).maybeSingle(),
      supabase.from('property_history').select('*').eq('property_id', id).order('changed_at', { ascending: false }).limit(30),
    ]);
    if (p.error || !p.data) {
      setLoadError(p.error ? friendlyError(p.error) : 'La propiedad no existe.');
      setLoading(false);
      return;
    }
    const d = p.data as Property;
    setProperty(d);
    setForm({
      title: d.title, description: d.description, category: d.category, operation: d.operation, price: str(d.price),
      maintenance_fee: str(d.maintenance_fee), zone: d.zone, city: d.city, state: d.state, map_query: d.map_query ?? '',
      land_area: str(d.land_area), built_area: str(d.built_area), bedrooms: str(d.bedrooms), bathrooms: str(d.bathrooms),
      parking: str(d.parking), amenities: d.amenities ?? [], status: d.status, is_published: d.is_published, is_featured: d.is_featured,
    });
    setImages([...(d.property_images ?? [])].sort((a, b) => a.sort_order - b.sort_order));
    const pd = pr.data as PropertyPrivateDetails | null;
    setPriv({
      exact_address: pd?.exact_address ?? '', owner_name: pd?.owner_name ?? '', owner_phone: pd?.owner_phone ?? '',
      owner_email: pd?.owner_email ?? '', internal_notes: pd?.internal_notes ?? '',
    });
    setHistory((h.data ?? []) as PropertyHistory[]);
    setDirty(false);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
    setDirty(true);
  };
  const onNum = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value.replace(/[^\d.]/g, '') as never);

  const addAmenity = (a: string) => {
    const v = a.trim();
    if (!v || form.amenities.some((x) => x.toLowerCase() === v.toLowerCase())) return;
    set('amenities', [...form.amenities, v]);
    setAmenityInput('');
  };

  const syncCover = async (list: PropertyImage[]) => {
    if (!id) return;
    const cover = list[0]?.url ?? null;
    await supabase.from('properties').update({ cover_image_url: cover }).eq('id', id);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) {
      notify('Revisa los campos marcados.', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      operation: form.operation,
      price: Number(form.price),
      maintenance_fee: numOrNull(form.maintenance_fee),
      zone: form.zone.trim(),
      city: form.city.trim() || 'Puebla',
      state: form.state.trim() || 'Puebla',
      map_query: form.map_query.trim() || null,
      land_area: numOrNull(form.land_area),
      built_area: numOrNull(form.built_area),
      bedrooms: numOrNull(form.bedrooms),
      bathrooms: numOrNull(form.bathrooms),
      parking: numOrNull(form.parking),
      amenities: form.amenities,
      status: form.status,
      is_published: form.is_published,
      is_featured: form.is_featured,
    };
    try {
      let propertyId = id;
      if (isNew) {
        const { data: user } = await supabase.auth.getUser();
        const { data, error } = await supabase.from('properties').insert({ ...payload, created_by: user.user?.id }).select('id').single();
        if (error) throw error;
        propertyId = data.id as string;
      } else {
        const { error } = await supabase.from('properties').update(payload).eq('id', id!);
        if (error) throw error;
      }
      const privPayload = Object.fromEntries(Object.entries(priv).map(([k, v]) => [k, v.trim() || null]));
      const { error: pe } = await supabase.from('property_private_details').upsert({ property_id: propertyId, ...privPayload });
      if (pe) throw pe;

      setDirty(false);
      if (isNew) {
        notify('Propiedad creada. Ahora agrega sus fotografías.');
        navigate(`/admin/propiedades/${propertyId}`, { replace: true });
      } else {
        notify('Cambios guardados.');
        await load();
      }
    } catch (err) {
      notify(friendlyError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length || !id) return;
    const list = Array.from(files);
    const valid: File[] = [];
    for (const f of list) {
      const err = validateImageFile(f);
      if (err) notify(err, 'error');
      else valid.push(f);
    }
    if (!valid.length) return;
    setUploads(valid.map((f) => ({ name: f.name, state: 'subiendo' })));
    let order = images.length ? Math.max(...images.map((i) => i.sort_order)) + 1 : 0;
    const added: PropertyImage[] = [];
    for (const f of valid) {
      try {
        const { path, url } = await uploadToBucket(PROPERTY_BUCKET, id, f);
        const { data, error } = await supabase
          .from('property_images')
          .insert({ property_id: id, storage_path: path, url, alt: form.title, sort_order: order++ })
          .select()
          .single();
        if (error) {
          await supabase.storage.from(PROPERTY_BUCKET).remove([path]);
          throw error;
        }
        added.push(data as PropertyImage);
        setUploads((u) => u.filter((x) => x.name !== f.name));
      } catch (err) {
        setUploads((u) => u.map((x) => (x.name === f.name ? { ...x, state: 'error', msg: friendlyError(err) } : x)));
      }
    }
    if (added.length) {
      const next = [...images, ...added];
      setImages(next);
      await syncCover(next);
      notify(`${added.length} fotografía${added.length > 1 ? 's' : ''} agregada${added.length > 1 ? 's' : ''}.`);
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const move = async (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[index], next[j]] = [next[j], next[index]];
    const reordered = next.map((img, i) => ({ ...img, sort_order: i }));
    setImages(reordered);
    const results = await Promise.all(
      [reordered[index], reordered[j]].map((img) => supabase.from('property_images').update({ sort_order: img.sort_order }).eq('id', img.id)),
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      notify(friendlyError(failed.error), 'error');
      return load();
    }
    await syncCover(reordered);
  };

  const makeCover = async (index: number) => {
    const next = [images[index], ...images.filter((_, i) => i !== index)].map((img, i) => ({ ...img, sort_order: i }));
    setImages(next);
    const results = await Promise.all(next.map((img) => supabase.from('property_images').update({ sort_order: img.sort_order }).eq('id', img.id)));
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      notify(friendlyError(failed.error), 'error');
      return load();
    }
    await syncCover(next);
    notify('Portada actualizada.');
  };

  const removeImage = async (img: PropertyImage) => {
    if (img.storage_path) {
      const { error } = await supabase.storage.from(PROPERTY_BUCKET).remove([img.storage_path]);
      if (error) return notify(friendlyError(error), 'error');
    }
    const { error } = await supabase.from('property_images').delete().eq('id', img.id);
    if (error) return notify(friendlyError(error), 'error');
    const next = images.filter((i) => i.id !== img.id);
    setImages(next);
    await syncCover(next);
    notify('Fotografía eliminada.');
  };

  if (loading) return <Spinner />;
  if (loadError) return <div className="space-y-4"><p className="rounded-xl bg-red-50 p-4 text-red-700">{loadError}</p><Link to="/admin/propiedades" className="text-gold-700">← Volver</Link></div>;

  const historyText = (h: PropertyHistory) => {
    if (h.change_type === 'alta') return 'Alta del inmueble';
    if (h.change_type === 'precio') return `Precio: ${formatMXN(Number(h.old_value))} → ${formatMXN(Number(h.new_value))}`;
    if (h.change_type === 'publicacion') return h.new_value === 'true' ? 'Publicada en el sitio' : 'Retirada del sitio';
    return `Estado: ${labelOf(PROPERTY_STATUSES, h.old_value as PropertyStatus)} → ${labelOf(PROPERTY_STATUSES, h.new_value as PropertyStatus)}`;
  };

  return (
    <form onSubmit={save} noValidate>
      <Link to="/admin/propiedades" className="mb-4 inline-flex items-center gap-2 text-sm text-navy-500 hover:text-gold-700"><ArrowLeft className="h-4 w-4" /> Propiedades</Link>
      <AdminTitle
        title={isNew ? 'Nueva propiedad' : `Editar ${property?.code}`}
        subtitle={isNew ? 'Al guardar podrás subir las fotografías.' : property?.is_demo ? 'Propiedad de demostración' : `Última actualización: ${formatDate(property?.updated_at, true)}`}
        actions={
          <>
            {!isNew && property?.is_published && <a href={`/propiedad/${property.slug}`} target="_blank" rel="noreferrer" className="rounded-full border border-navy-200 px-5 py-3 text-sm font-semibold">Ver en el sitio</a>}
            <Button type="submit" loading={saving}>{isNew ? 'Crear propiedad' : 'Guardar cambios'}</Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="mb-5 font-display text-2xl font-semibold">Información general</h2>
            <div className="space-y-4">
              <Field label="Título" required error={errors.title} htmlFor="t"><Input id="t" value={form.title} onChange={(e) => set('title', e.target.value)} invalid={!!errors.title} maxLength={140} placeholder="Casa con jardín en Lomas de Angelópolis" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Tipo de inmueble" required error={errors.category} htmlFor="cat">
                  <Select id="cat" value={form.category} onChange={(e) => set('category', e.target.value as PropertyCategory)} invalid={!!errors.category}>
                    <option value="">Selecciona…</option>
                    {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </Select>
                </Field>
                <Field label="Operación" required error={errors.operation} htmlFor="op">
                  <Select id="op" value={form.operation} onChange={(e) => set('operation', e.target.value as OperationType)} invalid={!!errors.operation}>
                    <option value="">Selecciona…</option>
                    {OPERATIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
              </div>
              <Field label="Descripción" error={errors.description} htmlFor="d"><Textarea id="d" rows={7} value={form.description} onChange={(e) => set('description', e.target.value)} invalid={!!errors.description} /></Field>
            </div>
          </Card>

          <Card>
            <h2 className="mb-5 font-display text-2xl font-semibold">Precio</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`Precio en MXN${form.operation === 'renta' ? ' (mensual)' : ''}`} required error={errors.price} hint={form.price ? formatMXN(Number(form.price)) : undefined} htmlFor="pr">
                <Input id="pr" inputMode="decimal" value={form.price} onChange={onNum('price')} invalid={!!errors.price} />
              </Field>
              <Field label="Mantenimiento mensual (MXN)" error={errors.maintenance_fee} htmlFor="mf"><Input id="mf" inputMode="decimal" value={form.maintenance_fee} onChange={onNum('maintenance_fee')} /></Field>
            </div>
          </Card>

          <Card>
            <h2 className="mb-5 font-display text-2xl font-semibold">Ubicación pública</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Colonia / zona" required error={errors.zone} htmlFor="z"><Input id="z" value={form.zone} onChange={(e) => set('zone', e.target.value)} invalid={!!errors.zone} /></Field>
              <Field label="Municipio" htmlFor="c"><Input id="c" value={form.city} onChange={(e) => set('city', e.target.value)} /></Field>
              <Field label="Estado" htmlFor="s"><Input id="s" value={form.state} onChange={(e) => set('state', e.target.value)} /></Field>
            </div>
            <div className="mt-4">
              <Field label="Referencia para el mapa" hint="Zona aproximada visible en Google Maps (ej. “Lomas de Angelópolis, Puebla”). Nunca escribas aquí el domicilio exacto." htmlFor="mq">
                <Input id="mq" value={form.map_query} onChange={(e) => set('map_query', e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card>
            <h2 className="mb-5 font-display text-2xl font-semibold">Características</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 2xl:grid-cols-5">
              <Field label="Terreno (m²)" error={errors.land_area} htmlFor="la"><Input id="la" inputMode="decimal" value={form.land_area} onChange={onNum('land_area')} /></Field>
              <Field label="Construcción (m²)" error={errors.built_area} htmlFor="ba"><Input id="ba" inputMode="decimal" value={form.built_area} onChange={onNum('built_area')} /></Field>
              <Field label="Recámaras" error={errors.bedrooms} htmlFor="be"><Input id="be" inputMode="numeric" value={form.bedrooms} onChange={onNum('bedrooms')} /></Field>
              <Field label="Baños" error={errors.bathrooms} hint="Usa .5 para medio baño" htmlFor="bt"><Input id="bt" inputMode="decimal" value={form.bathrooms} onChange={onNum('bathrooms')} /></Field>
              <Field label="Estacionamientos" error={errors.parking} htmlFor="pk"><Input id="pk" inputMode="numeric" value={form.parking} onChange={onNum('parking')} /></Field>
            </div>
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-navy-800">Servicios y amenidades</p>
              <div className="mb-3 flex flex-wrap gap-2">
                {form.amenities.map((a) => (
                  <span key={a} className="flex items-center gap-1 rounded-full bg-navy-900 py-1 pl-3 pr-1 text-xs text-ivory">
                    {a}
                    <button type="button" onClick={() => set('amenities', form.amenities.filter((x) => x !== a))} className="rounded-full p-1 hover:bg-white/10" aria-label={`Quitar ${a}`}><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input value={amenityInput} onChange={(e) => setAmenityInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAmenity(amenityInput); } }} placeholder="Escribe una amenidad y presiona Enter" list="amenities-list" />
                <Button type="button" variant="outline" onClick={() => addAmenity(amenityInput)}>Agregar</Button>
                <datalist id="amenities-list">{AMENITY_SUGGESTIONS.map((a) => <option key={a} value={a} />)}</datalist>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {AMENITY_SUGGESTIONS.filter((a) => !form.amenities.includes(a)).slice(0, 12).map((a) => (
                  <button type="button" key={a} onClick={() => addAmenity(a)} className="rounded-full border border-navy-100 px-3 py-1 text-xs text-navy-600 hover:border-gold-400">+ {a}</button>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="mb-1 font-display text-2xl font-semibold">Fotografías</h2>
            <p className="mb-5 text-sm text-navy-500">JPG, PNG, WEBP o AVIF de hasta {MAX_UPLOAD_MB} MB. Se optimizan automáticamente. La primera es la portada.</p>
            {isNew ? (
              <p className="rounded-xl bg-ivory-200 p-4 text-sm text-navy-600">Guarda la propiedad para habilitar la subida de fotografías.</p>
            ) : (
              <>
                <label
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-navy-100 p-8 text-center hover:border-gold-400"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); void onFiles(e.dataTransfer.files); }}
                >
                  <ImagePlus className="h-10 w-10 text-gold-500" />
                  <span className="font-semibold">Arrastra fotografías o haz clic para seleccionar</span>
                  <span className="text-xs text-navy-400">Puedes elegir varias a la vez</span>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
                </label>
                {uploads.length > 0 && (
                  <ul className="mt-3 space-y-1 text-sm">
                    {uploads.map((u) => (
                      <li key={u.name} className={`flex items-center gap-2 ${u.state === 'error' ? 'text-red-600' : 'text-navy-500'}`}>
                        <Upload className={`h-4 w-4 ${u.state === 'subiendo' ? 'animate-pulse' : ''}`} /> {u.name} — {u.state === 'error' ? u.msg : 'subiendo…'}
                        {u.state === 'error' && <button type="button" onClick={() => setUploads((x) => x.filter((y) => y.name !== u.name))} className="ml-auto"><X className="h-4 w-4" /></button>}
                      </li>
                    ))}
                  </ul>
                )}
                {images.length > 0 && (
                  <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
                    {images.map((img, i) => (
                      <li key={img.id} className="group relative overflow-hidden rounded-xl bg-navy-50">
                        <img src={img.url} alt={img.alt ?? ''} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                        {i === 0 && <span className="absolute left-2 top-2 rounded-md bg-gold-400 px-2 py-0.5 text-[0.65rem] font-bold uppercase text-navy-950">Portada</span>}
                        <div className="absolute inset-x-0 bottom-0 flex justify-between bg-navy-950/80 p-1.5">
                          <div className="flex">
                            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1.5 text-ivory disabled:opacity-30" aria-label="Mover a la izquierda"><ChevronLeft className="h-4 w-4" /></button>
                            <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} className="rounded p-1.5 text-ivory disabled:opacity-30" aria-label="Mover a la derecha"><ChevronRight className="h-4 w-4" /></button>
                          </div>
                          <div className="flex">
                            {i !== 0 && <button type="button" onClick={() => makeCover(i)} className="rounded p-1.5 text-gold-300" title="Usar como portada" aria-label="Usar como portada"><Star className="h-4 w-4" /></button>}
                            <button type="button" onClick={() => setImgToDelete(img)} className="rounded p-1.5 text-red-300" aria-label="Eliminar fotografía"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-5 font-display text-2xl font-semibold">Publicación</h2>
            <div className="space-y-4">
              <Field label="Disponibilidad" htmlFor="st">
                <Select id="st" value={form.status} onChange={(e) => set('status', e.target.value as PropertyStatus)}>
                  {PROPERTY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
              </Field>
              <label className="flex items-center justify-between rounded-xl bg-ivory-200 p-4">
                <span><span className="block font-semibold">Publicada en el sitio</span><span className="text-xs text-navy-500">Visible para los visitantes</span></span>
                <input type="checkbox" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} className="h-5 w-5 accent-gold-500" />
              </label>
              <label className="flex items-center justify-between rounded-xl bg-ivory-200 p-4">
                <span><span className="block font-semibold">Destacar en portada</span><span className="text-xs text-navy-500">Aparece en “Propiedades destacadas”</span></span>
                <input type="checkbox" checked={form.is_featured} onChange={(e) => set('is_featured', e.target.checked)} className="h-5 w-5 accent-gold-500" />
              </label>
              {form.status === 'archivada' && form.is_published && <p className="text-xs text-navy-500">Las propiedades archivadas no se muestran en el sitio aunque estén marcadas como publicadas.</p>}
            </div>
          </Card>

          <Card className="border border-navy-100">
            <h2 className="mb-1 flex items-center gap-2 font-display text-2xl font-semibold"><Lock className="h-5 w-5 text-gold-600" /> Datos privados</h2>
            <p className="mb-5 text-xs text-navy-500">Solo visibles para administradores. Nunca se muestran en el sitio público.</p>
            <div className="space-y-4">
              <Field label="Domicilio exacto" htmlFor="pa"><Input id="pa" value={priv.exact_address} onChange={(e) => { setPriv((p) => ({ ...p, exact_address: e.target.value })); setDirty(true); }} /></Field>
              <Field label="Nombre del propietario" htmlFor="pn"><Input id="pn" value={priv.owner_name} onChange={(e) => { setPriv((p) => ({ ...p, owner_name: e.target.value })); setDirty(true); }} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Teléfono" htmlFor="pp"><Input id="pp" type="tel" value={priv.owner_phone} onChange={(e) => { setPriv((p) => ({ ...p, owner_phone: e.target.value })); setDirty(true); }} /></Field>
                <Field label="Correo" htmlFor="pe"><Input id="pe" type="email" value={priv.owner_email} onChange={(e) => { setPriv((p) => ({ ...p, owner_email: e.target.value })); setDirty(true); }} /></Field>
              </div>
              <Field label="Notas internas" htmlFor="pi"><Textarea id="pi" rows={4} value={priv.internal_notes} onChange={(e) => { setPriv((p) => ({ ...p, internal_notes: e.target.value })); setDirty(true); }} /></Field>
            </div>
          </Card>

          {!isNew && (
            <Card>
              <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-semibold"><History className="h-5 w-5 text-gold-600" /> Historial</h2>
              {history.length === 0 ? (
                <p className="text-sm text-navy-400">Sin movimientos.</p>
              ) : (
                <ol className="space-y-3 border-l-2 border-gold-200 pl-4">
                  {history.map((h) => (
                    <li key={h.id} className="text-sm">
                      <p className="font-medium text-navy-800">{historyText(h)}</p>
                      <p className="text-xs text-navy-400">{formatDate(h.changed_at, true)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}

          {!isNew && (
            <Card className="border border-red-100">
              <h2 className="mb-2 font-display text-xl font-semibold text-red-700">Zona de peligro</h2>
              <p className="mb-4 text-sm text-navy-500">Para conservar el historial, prefiere cambiar el estado a “Archivada”.</p>
              <Button type="button" variant="danger" onClick={() => setConfirmDelete(true)}><Trash2 className="h-4 w-4" /> Eliminar propiedad</Button>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!imgToDelete}
        title="¿Eliminar fotografía?"
        message="La imagen se borrará del almacenamiento y no se podrá recuperar."
        confirmLabel="Eliminar"
        onClose={() => setImgToDelete(null)}
        onConfirm={() => (imgToDelete ? removeImage(imgToDelete) : undefined)}
      />
      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar esta propiedad?"
        message={<>Se eliminará <strong>{property?.code}</strong> con sus fotografías e historial. Esta acción no se puede deshacer.</>}
        confirmLabel="Eliminar definitivamente"
        requireText={property?.code}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          if (!property) return;
          try {
            await deletePropertyCompletely({ ...property, property_images: images });
            setDirty(false);
            notify('Propiedad eliminada.');
            navigate('/admin/propiedades', { replace: true });
          } catch (e) {
            notify(friendlyError(e), 'error');
          }
        }}
      />
    </form>
  );
}
