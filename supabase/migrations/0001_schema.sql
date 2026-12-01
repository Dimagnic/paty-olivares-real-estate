-- =====================================================================
-- PATY OLIVARES REAL ESTATE — Esquema de base de datos (Supabase/Postgres)
-- Ejecutar completo en: Supabase → SQL Editor → New query → Run
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('admin', 'user');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.property_category as enum ('casa', 'departamento', 'terreno', 'local', 'oficina');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.operation_type as enum ('venta', 'renta');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.property_status as enum ('disponible', 'apartada', 'vendida', 'rentada', 'pausada', 'archivada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lead_status as enum ('nuevo', 'contactado', 'en_seguimiento', 'cerrado', 'descartado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.inquiry_type as enum ('contacto', 'asesoria', 'publicar_propiedad', 'informacion_propiedad', 'whatsapp');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.inquiry_status as enum ('pendiente', 'atendida', 'archivada');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Utilidades
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create or replace function public.slugify(txt text)
returns text language sql immutable as $$
  select trim(both '-' from regexp_replace(translate(lower(coalesce(txt, '')), 'áéíóúüñàèìòùâêîôû', 'aeiouunaeiouaeiou'), '[^a-z0-9]+', '-', 'g'));
$$;

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role public.user_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Crea el perfil automáticamente al registrar un usuario en Auth.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ¿El usuario actual es administrador?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Impide que un usuario se autopromueva a administrador.
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() es nulo en el SQL Editor (service role): ahí sí se permite promover al primer admin.
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'No tienes permiso para cambiar roles.';
  end if;
  return new;
end $$;

create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- properties (datos públicos del inmueble)
-- ---------------------------------------------------------------------
create sequence if not exists public.property_code_seq start 1;

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  code text unique not null default ('PO-' || lpad(nextval('public.property_code_seq')::text, 4, '0')),
  slug text unique,
  title text not null check (char_length(title) between 5 and 140),
  description text not null default '',
  category public.property_category not null,
  operation public.operation_type not null,
  price numeric(14, 2) not null check (price >= 0),
  currency text not null default 'MXN' check (currency = 'MXN'),
  maintenance_fee numeric(12, 2) check (maintenance_fee is null or maintenance_fee >= 0),
  zone text not null,                       -- colonia o zona pública (nunca la dirección exacta)
  city text not null default 'Puebla',
  state text not null default 'Puebla',
  map_query text,                           -- referencia aproximada para el mapa (zona, no domicilio)
  land_area numeric(12, 2) check (land_area is null or land_area >= 0),
  built_area numeric(12, 2) check (built_area is null or built_area >= 0),
  bedrooms smallint check (bedrooms is null or bedrooms between 0 and 50),
  bathrooms numeric(4, 1) check (bathrooms is null or bathrooms between 0 and 50),
  parking smallint check (parking is null or parking between 0 and 50),
  amenities text[] not null default '{}',
  status public.property_status not null default 'disponible',
  is_published boolean not null default false,
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  cover_image_url text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists properties_public_idx on public.properties (is_published, status, category, operation);
create index if not exists properties_featured_idx on public.properties (is_featured) where is_featured;
create index if not exists properties_price_idx on public.properties (price);

create trigger properties_updated_at before update on public.properties
  for each row execute function public.set_updated_at();

create or replace function public.properties_set_slug()
returns trigger language plpgsql as $$
begin
  if new.slug is null or new.slug = '' or (tg_op = 'UPDATE' and new.title is distinct from old.title) then
    new.slug = public.slugify(new.title) || '-' || lower(new.code);
  end if;
  return new;
end $$;

create trigger properties_slug before insert or update on public.properties
  for each row execute function public.properties_set_slug();

-- ---------------------------------------------------------------------
-- Datos privados del inmueble (solo administradores)
-- ---------------------------------------------------------------------
create table if not exists public.property_private_details (
  property_id uuid primary key references public.properties (id) on delete cascade,
  exact_address text,
  owner_name text,
  owner_phone text,
  owner_email text,
  internal_notes text,
  updated_at timestamptz not null default now()
);

create trigger property_private_updated_at before update on public.property_private_details
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Historial (estado, precio y publicación) — nunca se pierde al cambiar
-- ---------------------------------------------------------------------
create table if not exists public.property_history (
  id bigint generated always as identity primary key,
  property_id uuid not null references public.properties (id) on delete cascade,
  change_type text not null check (change_type in ('alta', 'estado', 'precio', 'publicacion')),
  old_value text,
  new_value text,
  changed_by uuid references auth.users (id) on delete set null,
  changed_at timestamptz not null default now()
);

create index if not exists property_history_property_idx on public.property_history (property_id, changed_at desc);

create or replace function public.log_property_changes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.property_history (property_id, change_type, new_value, changed_by)
    values (new.id, 'alta', new.status::text, auth.uid());
    return new;
  end if;
  if new.status is distinct from old.status then
    insert into public.property_history (property_id, change_type, old_value, new_value, changed_by)
    values (new.id, 'estado', old.status::text, new.status::text, auth.uid());
  end if;
  if new.price is distinct from old.price then
    insert into public.property_history (property_id, change_type, old_value, new_value, changed_by)
    values (new.id, 'precio', old.price::text, new.price::text, auth.uid());
  end if;
  if new.is_published is distinct from old.is_published then
    insert into public.property_history (property_id, change_type, old_value, new_value, changed_by)
    values (new.id, 'publicacion', old.is_published::text, new.is_published::text, auth.uid());
  end if;
  return new;
end $$;

create trigger properties_history after insert or update on public.properties
  for each row execute function public.log_property_changes();

-- ---------------------------------------------------------------------
-- property_images
-- ---------------------------------------------------------------------
create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  storage_path text,              -- ruta en Storage (null para imágenes de demostración locales)
  url text not null,
  alt text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists property_images_property_idx on public.property_images (property_id, sort_order);

-- ---------------------------------------------------------------------
-- leads (prospectos)
-- ---------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or char_length(regexp_replace(phone, '\D', '', 'g')) between 10 and 15),
  source public.inquiry_type not null default 'contacto',
  interest text,
  budget numeric(14, 2),
  preferred_zone text,
  status public.lead_status not null default 'nuevo',
  notes text,
  property_id uuid references public.properties (id) on delete set null,
  last_contact_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_contact_required check (email is not null or phone is not null)
);

create index if not exists leads_status_idx on public.leads (status, created_at desc);
create index if not exists leads_email_idx on public.leads (lower(email));
create index if not exists leads_phone_idx on public.leads (phone);

create trigger leads_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- inquiries (solicitudes)
-- ---------------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id) on delete set null,
  property_id uuid references public.properties (id) on delete set null,
  type public.inquiry_type not null,
  message text,
  payload jsonb not null default '{}'::jsonb,
  status public.inquiry_status not null default 'pendiente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inquiries_status_idx on public.inquiries (status, created_at desc);

create trigger inquiries_updated_at before update on public.inquiries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- site_settings (fila única id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  brand_name text not null default 'Paty Olivares Real Estate',
  slogan text not null default 'Tu nueva propiedad, nuestro mayor compromiso',
  agent_name text not null default 'Patricia Olivares',
  phone text,
  whatsapp text,                 -- solo dígitos con lada país, ej. 522221234567
  email text,
  public_address text default 'Puebla, México',
  office_hours text,
  facebook_url text,
  instagram_url text,
  youtube_url text,
  linkedin_url text,
  tiktok_url text,
  hero_title text default 'Tu nueva propiedad, nuestro mayor compromiso',
  hero_subtitle text default 'Encuentra, compra o renta la propiedad ideal en Puebla con acompañamiento profesional en cada paso.',
  hero_image_url text,
  agent_photo_url text,
  about_text text,
  whatsapp_greeting text default 'Hola Paty, me gustaría recibir información.',
  whatsapp_property_template text default 'Hola Paty, me interesa la propiedad {codigo} — {titulo} ({url}). ¿Me puedes dar más información?',
  maps_query text default 'Puebla, Puebla, México',
  seo_description text default 'Compra, venta y renta de casas, departamentos, terrenos, locales y oficinas en Puebla, México.',
  updated_at timestamptz not null default now()
);

create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Datos de contacto tomados del diseño de referencia. CONFÍRMALOS o cámbialos
-- desde Panel → Datos de contacto antes de publicar el sitio.
insert into public.site_settings (id, phone, whatsapp, email)
values (1, '+52 222 564 7798', '522225647798', 'paty@patyolivaresrealestate.com')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Registro público de prospectos y solicitudes (única vía de escritura anónima)
-- ---------------------------------------------------------------------
create or replace function public.submit_inquiry(
  p_type public.inquiry_type,
  p_full_name text,
  p_email text default null,
  p_phone text default null,
  p_message text default null,
  p_property_id uuid default null,
  p_payload jsonb default '{}'::jsonb,
  p_website text default null           -- honeypot: debe llegar vacío
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_email text := nullif(lower(trim(p_email)), '');
  v_phone text := nullif(regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g'), '');
  v_name text := trim(coalesce(p_full_name, ''));
  v_lead_id uuid;
  v_inquiry_id uuid;
  v_recent int;
begin
  if coalesce(p_website, '') <> '' then
    raise exception 'Solicitud rechazada.';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 120 then
    raise exception 'Escribe tu nombre completo.';
  end if;
  if v_email is null and v_phone is null then
    raise exception 'Necesitamos un correo o teléfono para contactarte.';
  end if;
  if v_email is not null and v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'El correo electrónico no es válido.';
  end if;
  if v_phone is not null and char_length(regexp_replace(v_phone, '\D', '', 'g')) not between 10 and 15 then
    raise exception 'El teléfono debe tener al menos 10 dígitos.';
  end if;
  if char_length(coalesce(p_message, '')) > 3000 then
    raise exception 'El mensaje es demasiado largo.';
  end if;
  if p_property_id is not null and not exists (
    select 1 from public.properties where id = p_property_id and is_published
  ) then
    p_property_id := null;
  end if;

  -- Límite básico anti-spam: máximo 5 solicitudes por contacto cada 10 minutos.
  select count(*) into v_recent
  from public.inquiries i join public.leads l on l.id = i.lead_id
  where i.created_at > now() - interval '10 minutes'
    and ((v_email is not null and lower(l.email) = v_email) or (v_phone is not null and l.phone = v_phone));
  if v_recent >= 5 then
    raise exception 'Recibimos varias solicitudes tuyas. Te contactaremos pronto.';
  end if;

  -- Reutiliza el prospecto si ya existe (mismo correo o teléfono).
  select id into v_lead_id from public.leads
  where (v_email is not null and lower(email) = v_email) or (v_phone is not null and phone = v_phone)
  order by created_at desc limit 1;

  if v_lead_id is null then
    insert into public.leads (full_name, email, phone, source, property_id, interest, budget, preferred_zone)
    values (
      v_name, v_email, v_phone, p_type, p_property_id,
      nullif(p_payload ->> 'interest', ''),
      nullif(p_payload ->> 'budget', '')::numeric,
      nullif(p_payload ->> 'zone', '')
    ) returning id into v_lead_id;
  else
    update public.leads set
      full_name = v_name,
      email = coalesce(v_email, email),
      phone = coalesce(v_phone, phone),
      property_id = coalesce(p_property_id, property_id),
      status = case when status in ('cerrado', 'descartado') then 'nuevo' else status end
    where id = v_lead_id;
  end if;

  insert into public.inquiries (lead_id, property_id, type, message, payload)
  values (v_lead_id, p_property_id, p_type, nullif(trim(p_message), ''), coalesce(p_payload, '{}'::jsonb))
  returning id into v_inquiry_id;

  return v_inquiry_id;
end $$;

revoke all on function public.submit_inquiry from public;
grant execute on function public.submit_inquiry to anon, authenticated;
