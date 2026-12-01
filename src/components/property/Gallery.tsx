import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { PropertyImage } from '@/lib/types';

export function Gallery({ images, title }: { images: Pick<PropertyImage, 'id' | 'url' | 'alt'>[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const count = images.length;

  const go = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, go]);

  if (!count) {
    return <div className="flex aspect-[16/9] items-center justify-center rounded-3xl bg-navy-100 text-navy-400">Fotografías próximamente</div>;
  }

  const current = images[index];
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl bg-navy-100 shadow-card">
        <img src={current.url} alt={current.alt || title} className="aspect-[16/10] w-full object-cover" />
        {count > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2.5 shadow hover:bg-white"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => go(1)} aria-label="Foto siguiente" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2.5 shadow hover:bg-white"><ChevronRight className="h-5 w-5" /></button>
          </>
        )}
        <button onClick={() => setOpen(true)} className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-navy-950/80 px-4 py-2 text-xs font-semibold text-ivory backdrop-blur">
          <Expand className="h-4 w-4" /> {index + 1} / {count}
        </button>
      </div>
      {count > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setIndex(i)}
              aria-label={`Ver foto ${i + 1}`}
              className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl ring-2 transition ${i === index ? 'ring-gold-500' : 'ring-transparent opacity-70 hover:opacity-100'}`}
            >
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/95 p-4" role="dialog" aria-modal="true" aria-label="Galería" onClick={() => setOpen(false)}>
          <button className="absolute right-5 top-5 text-ivory" aria-label="Cerrar galería"><X className="h-8 w-8" /></button>
          <img src={current.url} alt={current.alt || title} className="max-h-[88vh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
          {count > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Anterior" className="absolute left-4 rounded-full bg-white/10 p-3 text-ivory hover:bg-white/20"><ChevronLeft className="h-7 w-7" /></button>
              <button onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Siguiente" className="absolute right-4 rounded-full bg-white/10 p-3 text-ivory hover:bg-white/20"><ChevronRight className="h-7 w-7" /></button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
