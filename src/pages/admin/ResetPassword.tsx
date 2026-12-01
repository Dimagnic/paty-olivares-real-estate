import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { Button, Field, Input } from '@/components/ui/Form';
import { Seo } from '@/components/ui/Seo';
import { useAuth } from '@/hooks/useAuth';
import { friendlyError, supabase } from '@/lib/supabase';

/** Destino del enlace de recuperación enviado por Supabase Auth. */
export default function ResetPassword() {
  const { session, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError('Usa al menos 8 caracteres.');
    if (password !== confirm) return setError('Las contraseñas no coinciden.');
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(friendlyError(error));
    navigate('/admin', { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 p-4">
      <Seo title="Nueva contraseña" noindex />
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <form onSubmit={submit} className="space-y-5 rounded-3xl bg-white p-8 shadow-luxe" noValidate>
          <h1 className="font-display text-3xl font-semibold">Define tu nueva contraseña</h1>
          {!authLoading && !session && <p className="rounded-xl bg-gold-50 p-3 text-sm">El enlace expiró o no es válido. Solicita uno nuevo desde la pantalla de acceso.</p>}
          <Field label="Nueva contraseña" htmlFor="np"><Input id="np" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Field label="Confirmar contraseña" htmlFor="nc"><Input id="nc" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
          <Button type="submit" variant="navy" loading={loading} disabled={!session} className="w-full">Guardar contraseña</Button>
        </form>
      </div>
    </div>
  );
}
