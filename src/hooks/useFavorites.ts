import { useCallback, useEffect, useState } from 'react';

const KEY = 'po-favoritos';
const EVENT = 'po-favoritos-cambio';

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Favoritos del visitante, guardados en su navegador (no requiere cuenta). */
export function useFavorites() {
  const [ids, setIds] = useState<string[]>(read);

  useEffect(() => {
    const sync = () => setIds(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = useCallback((id: string) => {
    const current = read();
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* almacenamiento no disponible */
    }
    setIds(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { ids, isFavorite: (id: string) => ids.includes(id), toggle };
}
