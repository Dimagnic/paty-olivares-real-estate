import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Button, Field, Input } from '@/components/ui/Form';
import { ConfigNotice } from '@/components/ui/ConfigNotice';
import { Seo } from '@/components/ui/Seo';
import { useAuth } from '@/hooks/useAuth';
import { friendlyError, isSupabaseConfigured, supabase } from '@/lib/supabase';
import { isEmail } from '@/lib/validation';

export default function Login() {
  const { session, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (session) return <Navigate to={(location.state as { from?: string })?.from || '/admin'} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!isEmail(email)) return setError('Escribe un correo válido.');
    setLoading(true);
    try {
      if (mode === 'login') {
        if (password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
        await signIn(email, password);
        navigate('/admin', { replace: true });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin/restablecer` });
        if (error) throw error;
        setInfo('Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.');
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 bg-[radial-gradient(circle_at_70%_20%,#18335c,transparent_60%)] p-4">
      <Seo title="Acceso administrativo" noindex />
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="rounded-3xl bg-white p-8 shadow-luxe">
          {!isSupabaseConfigured ? (
            <ConfigNotice compact />
          ) : (
            <form onSubmit={submit} className="space-y-5" noValidate>
              <h1 className="font-display text-3xl font-semibold">{mode === 'login' ? 'Panel administrativo' : 'Recuperar contraseña'}</h1>
              <Field label="Correo electrónico" htmlFor="email">
                <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </Field>
              {mode === 'login' && (
                <Field label="Contraseña" htmlFor="password">
                  <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </Field>
              )}
              {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
              {info && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{info}</p>}
              <Button type="submit" variant="navy" loading={loading} className="w-full">{mode === 'login' ? 'Iniciar sesión' : 'Enviar enlace'}</Button>
              <button type="button" onClick={() => { setMode(mode === 'login' ? 'reset' : 'login'); setError(''); setInfo(''); }} className="w-full text-center text-sm font-semibold text-gold-700 hover:underline">
                {mode === 'login' ? '¿Olvidaste tu contraseña?' : 'Volver a iniciar sesión'}
              </button>
            </form>
          )}
        </div>
        <Link to="/" className="mt-6 flex items-center justify-center gap-2 text-sm text-ivory/60 hover:text-gold-300"><ArrowLeft className="h-4 w-4" /> Volver al sitio</Link>
      </div>
    </div>
  );
}
