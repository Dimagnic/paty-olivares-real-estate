import { Database } from 'lucide-react';

/** Aviso cuando faltan las credenciales de Supabase. El sitio no simula datos. */
export function ConfigNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`mx-auto max-w-2xl rounded-2xl border border-gold-300 bg-gold-50 text-navy-800 ${compact ? 'p-4 text-sm' : 'p-8'}`}>
      <div className="flex items-start gap-3">
        <Database className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
        <div className="space-y-2">
          <p className="font-semibold">Conecta la base de datos para mostrar el contenido</p>
          <p className="text-sm text-navy-600">
            Crea el archivo <code className="rounded bg-white px-1">.env.local</code> con <code className="rounded bg-white px-1">VITE_SUPABASE_URL</code> y{' '}
            <code className="rounded bg-white px-1">VITE_SUPABASE_ANON_KEY</code>, ejecuta las migraciones de la carpeta{' '}
            <code className="rounded bg-white px-1">supabase/migrations</code> y reinicia el servidor. Consulta el README.
          </p>
        </div>
      </div>
    </div>
  );
}
