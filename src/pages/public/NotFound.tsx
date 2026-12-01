import { Link } from 'react-router-dom';
import { LogoSymbol } from '@/components/brand/Logo';
import { buttonClass } from '@/components/ui/Form';
import { Seo } from '@/components/ui/Seo';

export default function NotFound() {
  return (
    <section className="flex flex-col items-center gap-6 px-6 py-28 text-center">
      <Seo title="Página no encontrada" noindex />
      <LogoSymbol className="h-24 w-24" />
      <h1 className="font-display text-5xl font-semibold">Esta página no existe</h1>
      <p className="max-w-md text-navy-500">Es posible que la propiedad ya no esté publicada o que el enlace haya cambiado.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/propiedades" className={buttonClass('gold')}>Ver propiedades</Link>
        <Link to="/" className={buttonClass('outline')}>Ir al inicio</Link>
      </div>
    </section>
  );
}
