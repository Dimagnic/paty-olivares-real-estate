-- =====================================================================
-- CONTENIDO DE DEMOSTRACIÓN (opcional)
-- Inmuebles ficticios, marcados con is_demo = true. Se muestran con la
-- etiqueta "Demostración" en el sitio. NO son propiedades reales.
-- Para eliminarlos: Panel → Propiedades → "Eliminar contenido demo",
-- o bien:  delete from public.properties where is_demo;
-- =====================================================================

with demo(title, description, category, operation, price, zone, land, built, bed, bath, park, amenities, img, featured) as (
  values
  ('Casa moderna de demostración', 'Inmueble ficticio para mostrar cómo se verá una ficha de casa. Sustitúyelo por una propiedad real desde el panel.', 'casa'::public.property_category, 'venta'::public.operation_type, 4850000, 'Lomas de Angelópolis', 220, 280, 3, 3.5, 2, array['Jardín', 'Cocina integral', 'Seguridad 24/7', 'Área de lavado'], '/demo/casa-moderna.svg', true),
  ('Departamento con terraza (demo)', 'Ejemplo de departamento para visualizar el catálogo. Información no real.', 'departamento', 'venta', 2750000, 'Angelópolis', null, 115, 2, 2, 1, array['Terraza', 'Elevador', 'Gimnasio', 'Roof garden'], '/demo/departamento-terraza.svg', true),
  ('Casa en renta con jardín (demo)', 'Ejemplo de casa en arrendamiento. Contenido de demostración.', 'casa', 'renta', 18000, 'San Andrés Cholula', 200, 190, 3, 2, 2, array['Jardín', 'Mascotas permitidas', 'Cuarto de servicio'], '/demo/casa-jardin.svg', true),
  ('Terreno residencial (demo)', 'Ejemplo de terreno. Superficie y precio ficticios.', 'terreno', 'venta', 1950000, 'Zavaleta', 600, null, null, null, null, array['Uso de suelo habitacional', 'Servicios a pie de lote'], '/demo/terreno.svg', true),
  ('Local comercial sobre avenida (demo)', 'Ejemplo de local comercial. Información no real.', 'local', 'renta', 32000, 'La Paz', null, 140, null, 1, 3, array['Frente a avenida', 'Cortina eléctrica', 'Baño'], '/demo/local-comercial.svg', false),
  ('Oficina corporativa (demo)', 'Ejemplo de oficina en torre. Contenido de demostración.', 'oficina', 'renta', 26000, 'Atlixcáyotl', null, 95, null, 2, 2, array['Recepción', 'Sala de juntas', 'Estacionamiento techado'], '/demo/oficina.svg', false)
),
ins as (
  insert into public.properties (title, description, category, operation, price, zone, map_query, land_area, built_area, bedrooms, bathrooms, parking, amenities, is_published, is_featured, is_demo, cover_image_url)
  select title, description, category, operation, price, zone, zone || ', Puebla, México', land, built, bed, bath, park, amenities, true, featured, true, img
  from demo
  returning id, cover_image_url, title
)
insert into public.property_images (property_id, url, alt, sort_order)
select id, cover_image_url, title || ' — imagen de demostración', 0 from ins;
