import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from '@/components/layout/PublicLayout';
import { Spinner } from '@/components/ui/Form';
import Home from '@/pages/public/Home';
import Catalog from '@/pages/public/Catalog';
import PropertyDetail from '@/pages/public/PropertyDetail';
import NotFound from '@/pages/public/NotFound';
import { About, BuySell, Contact, Privacy, PublishProperty, Rent, Services } from '@/pages/public/ContentPages';

// El panel se carga bajo demanda para que el sitio público sea ligero.
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const Login = lazy(() => import('@/pages/admin/Login'));
const ResetPassword = lazy(() => import('@/pages/admin/ResetPassword'));
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'));
const PropertiesAdmin = lazy(() => import('@/pages/admin/PropertiesAdmin'));
const PropertyEditor = lazy(() => import('@/pages/admin/PropertyEditor'));
const LeadsAdmin = lazy(() => import('@/pages/admin/LeadsAdmin'));
const InquiriesAdmin = lazy(() => import('@/pages/admin/InquiriesAdmin'));
const BrandSettings = lazy(() => import('@/pages/admin/BrandSettings'));
const ContactSettings = lazy(() => import('@/pages/admin/ContactSettings'));

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="propiedades" element={<Catalog />} />
          <Route path="propiedades/:categoria" element={<Catalog />} />
          <Route path="propiedad/:slug" element={<PropertyDetail />} />
          <Route path="sobre-paty" element={<About />} />
          <Route path="servicios" element={<Services />} />
          <Route path="compra-y-venta" element={<BuySell />} />
          <Route path="arrendamiento" element={<Rent />} />
          <Route path="publica-tu-propiedad" element={<PublishProperty />} />
          <Route path="contacto" element={<Contact />} />
          <Route path="aviso-de-privacidad" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="admin/login" element={<Login />} />
        <Route path="admin/restablecer" element={<ResetPassword />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="propiedades" element={<PropertiesAdmin />} />
          <Route path="propiedades/nueva" element={<PropertyEditor />} />
          <Route path="propiedades/:id" element={<PropertyEditor />} />
          <Route path="prospectos" element={<LeadsAdmin />} />
          <Route path="solicitudes" element={<InquiriesAdmin />} />
          <Route path="marca" element={<BrandSettings />} />
          <Route path="contacto" element={<ContactSettings />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
