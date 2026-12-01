# Paty Olivares Real Estate — Plataforma inmobiliaria

Sitio público + panel administrativo para **Paty Olivares Real Estate** (Puebla, México).
React 18 · TypeScript · Tailwind CSS · Supabase (Postgres, Auth, Storage, RLS) · Vite.

---

## 1. Configurar Supabase

1. Crea un proyecto en <https://supabase.com> (región recomendada: `us-east-1` o la más cercana).
2. **SQL Editor → New query**, pega y ejecuta **en orden**:
   1. `supabase/migrations/0001_schema.sql` — tablas, triggers, historial y función de registro de prospectos.
   2. `supabase/migrations/0002_security_rls_storage.sql` — Row Level Security y buckets de Storage.
   3. `supabase/migrations/0003_demo_content.sql` — *(opcional)* 6 propiedades de demostración, marcadas como tal.
3. **Authentication → Providers → Email**: desactiva *Allow new users to sign up* (solo tú creas cuentas).
4. **Authentication → Users → Add user**: crea la cuenta de Patricia (correo + contraseña, *Auto Confirm*).
5. Conviértela en administradora (SQL Editor):

   ```sql
   update public.profiles set role = 'admin' where email = 'correo-de-paty@dominio.com';
   ```

6. **Authentication → URL Configuration**: en *Site URL* pon el dominio final y agrega `https://TU-DOMINIO/admin/restablecer` a *Redirect URLs* (recuperación de contraseña).

## 2. Ejecutar en tu PC (PowerShell)

```powershell
cd "C:\Users\nicol\Documents\Mis Proyectos"
# descomprime aquí el zip y entra a la carpeta
cd paty-olivares-real-estate
Copy-Item .env.example .env.local
notepad .env.local      # pega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY (Project Settings → API)
npm install
npm run dev             # http://localhost:5173  ·  panel: http://localhost:5173/admin
```

## 3. Publicar en Vercel (PowerShell)

```powershell
git init; git add .; git commit -m "Paty Olivares Real Estate"
gh repo create Dimagnic/paty-olivares-real-estate --private --source . --push
npx vercel link
npx vercel env add VITE_SUPABASE_URL production
npx vercel env add VITE_SUPABASE_ANON_KEY production
npx vercel env add VITE_SITE_URL production        # ej. https://patyolivaresrealestate.com
npx vercel --prod
```

`vercel.json` ya incluye las reescrituras para rutas SPA. En cada compilación se genera `sitemap.xml` (con las propiedades publicadas reales) y `robots.txt`.

## 4. Antes de lanzar — checklist

- [ ] **Panel → Datos de contacto**: confirma teléfono, WhatsApp y correo. Los valores iniciales se tomaron del diseño de referencia.
- [ ] **Panel → Marca**: sube la fotografía de fondo de la portada (arquitectura real) y la foto de Patricia; escribe su biografía real.
- [ ] Registra las propiedades auténticas y luego **Propiedades → Eliminar contenido demo**.
- [ ] Revisa el aviso de privacidad (plantilla basada en la LFPDPPP) con un asesor legal.
- [ ] Opcional: `VITE_GOOGLE_MAPS_API_KEY` para usar la Maps Embed API oficial.

## Estructura

```
supabase/migrations/   SQL: esquema, RLS + Storage, contenido demo
public/brand/          Logotipos (escritorio, móvil, favicon, redes, Open Graph)
public/demo/           Ilustraciones de demostración (no son fotos reales)
src/lib/               Cliente Supabase, API, tipos, validaciones, WhatsApp
src/components/        Layout, marca, formularios, tarjetas, galería, mapa, UI
src/pages/public/      Inicio, catálogo, ficha, servicios, contacto, aviso…
src/pages/admin/       Dashboard, propiedades, editor, prospectos, solicitudes, marca, contacto
```

## Seguridad

- Visitantes: solo leen propiedades **publicadas y no archivadas**, sus fotos y la configuración pública.
- Los formularios escriben únicamente a través de la función `submit_inquiry` (validación, anti-spam y campo trampa). Los visitantes **no pueden leer** prospectos ni solicitudes.
- Domicilio exacto y datos del propietario viven en `property_private_details`, accesible solo para administradores.
- Un usuario no puede autopromoverse a administrador (trigger `protect_profile_role`).
- Cambios de estado, precio y publicación quedan registrados en `property_history`.
- Storage: lectura pública de imágenes; subir/editar/borrar solo administradores. Máx. 10 MB, JPG/PNG/WEBP/AVIF.
