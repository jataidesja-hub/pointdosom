import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './store/StoreContext';
import { StoreLayout } from './components/StoreLayout';
import ClientHome from './pages/ClientHome';
import Showcase3D from './pages/Showcase3D';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import DeliveryStatus from './pages/DeliveryStatus';

const PecasCatalogo3D = lazy(() => import('./pages/PecasCatalogo3D'));
const PecaCadastro3D = lazy(() => import('./pages/PecaCadastro3D'));
const PecaEstudio3D = lazy(() => import('./pages/PecaEstudio3D'));

function StudioFallback() {
  return (
    <div className="min-h-screen bg-[#090c12] text-slate-300 flex items-center justify-center text-xs uppercase tracking-widest font-bold">
      Carregando Estúdio 3D...
    </div>
  );
}

function App() {
  return (
    <StoreProvider>
      <StoreLayout>
        <Router>
          <Suspense fallback={<StudioFallback />}>
            <Routes>
              <Route path="/cliente" element={<ClientHome />} />
              <Route path="/demo" element={<Showcase3D />} />
              <Route path="/showcase" element={<Showcase3D />} />
              <Route path="/vitrine" element={<Showcase3D />} />
              <Route path="/pecas-3d" element={<PecasCatalogo3D />} />
              <Route path="/pecas-3d/cadastro" element={<PecaCadastro3D />} />
              <Route path="/pecas-3d/estudio" element={<PecaEstudio3D />} />
              <Route path="/pecas-3d/estudio/:id" element={<PecaEstudio3D />} />
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/entregue/:id" element={<DeliveryStatus />} />
              <Route path="/" element={<Navigate to="/cliente" replace />} />
              <Route path="*" element={<Navigate to="/cliente" replace />} />
            </Routes>
          </Suspense>
        </Router>
      </StoreLayout>
    </StoreProvider>
  );
}

export default App;
