/**
 * Integración de Google Maps. Muestra solo la zona aproximada, nunca el domicilio exacto.
 * Con VITE_GOOGLE_MAPS_API_KEY usa la Maps Embed API oficial; sin llave, el embebido básico.
 */
export function MapEmbed({ query, title = 'Mapa de la zona', className = 'h-72' }: { query: string; title?: string; className?: string }) {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const q = encodeURIComponent(query);
  const src = key
    ? `https://www.google.com/maps/embed/v1/place?key=${key}&q=${q}&zoom=14&language=es`
    : `https://maps.google.com/maps?q=${q}&z=14&hl=es&output=embed`;
  return (
    <div className={`overflow-hidden rounded-2xl bg-navy-100 shadow-card ${className}`}>
      <iframe title={title} src={src} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
    </div>
  );
}
