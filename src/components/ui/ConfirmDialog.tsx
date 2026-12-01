import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Form';

interface Props {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  /** Si se define, el usuario debe escribir este texto para confirmar. */
  requireText?: string;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirmar', danger = true, requireText, onConfirm, onClose }: Props) {
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setTyped('');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;
  const blocked = requireText ? typed.trim() !== requireText : false;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm" onClick={() => !busy && onClose()}>
      <div
        ref={ref}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-luxe outline-none animate-fadeUp"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${danger ? 'bg-red-50 text-red-600' : 'bg-gold-50 text-gold-700'}`}>
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="space-y-2">
            <h2 id="confirm-title" className="font-display text-2xl font-semibold text-navy-900">{title}</h2>
            <div className="text-sm text-navy-600">{message}</div>
          </div>
        </div>
        {requireText && (
          <div className="mt-4">
            <label className="text-xs font-semibold text-navy-600">
              Escribe <span className="font-mono text-red-600">{requireText}</span> para confirmar
            </label>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} className="mt-1 w-full rounded-lg border border-navy-100 px-3 py-2 text-sm" />
          </div>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={busy}>Cancelar</Button>
          <Button
            variant={danger ? 'danger' : 'navy'}
            loading={busy}
            disabled={blocked}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                onClose();
              } finally {
                setBusy(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
