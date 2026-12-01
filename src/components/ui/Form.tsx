import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

const base =
  'w-full rounded-xl border bg-white px-4 py-3 text-[0.95rem] text-navy-900 placeholder:text-navy-300 outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-300/40 disabled:bg-ivory-200';

export function Field({ label, error, hint, children, required, htmlFor }: {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-navy-800">
        {label} {required && <span className="text-gold-600">*</span>}
      </label>
      {children}
      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : hint ? <p className="text-xs text-navy-400">{hint}</p> : null}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  ({ invalid, className = '', ...p }, ref) => (
    <input ref={ref} {...p} aria-invalid={invalid || undefined} className={`${base} ${invalid ? 'border-red-400' : 'border-navy-100'} ${className}`} />
  ),
);
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(
  ({ invalid, className = '', ...p }, ref) => (
    <textarea ref={ref} {...p} aria-invalid={invalid || undefined} className={`${base} min-h-[120px] ${invalid ? 'border-red-400' : 'border-navy-100'} ${className}`} />
  ),
);
Textarea.displayName = 'Textarea';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(
  ({ invalid, className = '', children, ...p }, ref) => (
    <select ref={ref} {...p} aria-invalid={invalid || undefined} className={`${base} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22%23264777%22><path d=%22M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z%22/></svg>')] bg-[length:18px] bg-[right_12px_center] bg-no-repeat pr-10 ${invalid ? 'border-red-400' : 'border-navy-100'} ${className}`}>
      {children}
    </select>
  ),
);
Select.displayName = 'Select';

type Variant = 'gold' | 'navy' | 'outline' | 'ghost' | 'danger' | 'outlineLight';
const variants: Record<Variant, string> = {
  gold: 'bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-navy-950 shadow-[0_10px_30px_-12px_rgba(196,150,74,.8)] hover:brightness-105',
  navy: 'bg-navy-900 text-ivory hover:bg-navy-800',
  outline: 'border border-navy-200 bg-white text-navy-800 hover:border-gold-500 hover:text-navy-950',
  outlineLight: 'border border-gold-300/80 text-ivory hover:bg-white/10',
  ghost: 'text-navy-700 hover:bg-navy-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

export function Button({
  variant = 'gold',
  loading,
  className = '',
  children,
  ...p
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      {...p}
      disabled={p.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export const buttonClass = (variant: Variant = 'gold', extra = '') =>
  `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition ${variants[variant]} ${extra}`;

export function Spinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-navy-400" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-gold-500" /> {label}
    </div>
  );
}

export function Badge({ className = '', children }: { className?: string; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>;
}

/** Casilla de aceptación del aviso de privacidad (requerida por la LFPDPPP). */
export function PrivacyCheck({ checked, onChange, error }: { checked: boolean; onChange: (v: boolean) => void; error?: string }) {
  return (
    <div>
      <label className="flex items-start gap-3 text-sm text-navy-600">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-4 w-4 accent-gold-500" />
        <span>
          Acepto el{' '}
          <a href="/aviso-de-privacidad" target="_blank" rel="noreferrer" className="font-semibold text-gold-700 underline">
            aviso de privacidad
          </a>{' '}
          y autorizo ser contactado(a).
        </span>
      </label>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

/** Campo trampa invisible para bots. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Sitio web
        <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}
