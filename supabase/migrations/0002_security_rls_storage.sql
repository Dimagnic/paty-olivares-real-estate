-- =====================================================================
-- Seguridad: Row Level Security + Storage
-- Ejecutar después de 0001_schema.sql
-- =====================================================================

alter table public.profiles                  enable row level security;
alter table public.properties                enable row level security;
alter table public.property_private_details  enable row level security;
alter table public.property_history          enable row level security;
alter table public.property_images           enable row level security;
alter table public.leads                     enable row level security;
alter table public.inquiries                 enable row level security;
alter table public.site_settings             enable row level security;

-- ---------------------------------------------------------------------
-- profiles: cada quien ve su perfil; los administradores ven todos.
-- ---------------------------------------------------------------------
create policy "profiles: leer propio o admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

create policy "profiles: actualizar propio o admin" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- properties: el público solo ve inmuebles publicados y no archivados.
-- ---------------------------------------------------------------------
create policy "properties: lectura pública de publicados" on public.properties
  for select to anon, authenticated
  using ((is_published and status <> 'archivada') or public.is_admin());

create policy "properties: alta admin" on public.properties
  for insert to authenticated with check (public.is_admin());

create policy "properties: edición admin" on public.properties
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "properties: borrado admin" on public.properties
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- Datos privados e historial: exclusivamente administradores.
-- ---------------------------------------------------------------------
create policy "private: solo admin" on public.property_private_details
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "history: lectura admin" on public.property_history
  for select to authenticated using (public.is_admin());
-- (Las inserciones al historial las hace el trigger con security definer.)

-- ---------------------------------------------------------------------
-- property_images: lectura pública solo si el inmueble es visible.
-- ---------------------------------------------------------------------
create policy "images: lectura pública" on public.property_images
  for select to anon, authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.properties p
      where p.id = property_id and p.is_published and p.status <> 'archivada'
    )
  );

create policy "images: gestión admin" on public.property_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- leads e inquiries: el público NO puede leer ni escribir directamente.
-- Solo puede registrar solicitudes vía la función public.submit_inquiry.
-- ---------------------------------------------------------------------
create policy "leads: solo admin" on public.leads
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "inquiries: solo admin" on public.inquiries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- site_settings: lectura pública (solo contiene datos públicos), edición admin.
-- ---------------------------------------------------------------------
create policy "settings: lectura pública" on public.site_settings
  for select to anon, authenticated using (true);

create policy "settings: edición admin" on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Defensa adicional: los visitantes anónimos no tienen privilegios sobre tablas privadas.
revoke all on public.leads, public.inquiries, public.property_private_details, public.property_history from anon;

-- =====================================================================
-- STORAGE
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('property-images', 'property-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('brand-assets',    'brand-assets',    true, 5242880,  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "storage: lectura pública de imágenes" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('property-images', 'brand-assets'));

create policy "storage: subida admin" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('property-images', 'brand-assets') and public.is_admin());

create policy "storage: edición admin" on storage.objects
  for update to authenticated
  using (bucket_id in ('property-images', 'brand-assets') and public.is_admin());

create policy "storage: borrado admin" on storage.objects
  for delete to authenticated
  using (bucket_id in ('property-images', 'brand-assets') and public.is_admin());
