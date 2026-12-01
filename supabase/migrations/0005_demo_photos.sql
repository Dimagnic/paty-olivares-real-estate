-- Fotos de demostración tomadas del diseño aprobado (solo para las propiedades demo).
update public.property_images i set url = replace(i.url, '.svg', '.jpg')
from public.properties p
where p.id = i.property_id and p.is_demo
  and i.url in ('/demo/casa-moderna.svg', '/demo/departamento-terraza.svg', '/demo/casa-jardin.svg', '/demo/terreno.svg');

update public.properties set cover_image_url = replace(cover_image_url, '.svg', '.jpg')
where is_demo
  and cover_image_url in ('/demo/casa-moderna.svg', '/demo/departamento-terraza.svg', '/demo/casa-jardin.svg', '/demo/terreno.svg');
