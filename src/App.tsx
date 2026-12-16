import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ClienteDetallePage } from './pages/ClienteDetallePage';
import { ClientesPage } from './pages/ClientesPage';
import { DeudoresPage } from './pages/DeudoresPage';
import { EmpleadosPage } from './pages/EmpleadosPage';
import { EntregarPedidoPage } from './pages/EntregarPedidoPage';
import { InicioPage } from './pages/InicioPage';
import { InventarioFlujoPage } from './pages/InventarioFlujoPage';
import { InventarioPage } from './pages/InventarioPage';
import { LoginPage } from './pages/LoginPage';
import { NuevaProformaPage } from './pages/NuevaProformaPage';
import { NuevaVentaPage } from './pages/NuevaVentaPage';
import { PagosDetallePage } from './pages/PagosDetallePage';
import { ProformasPage } from './pages/ProformasPage';
import { ReportesPage } from './pages/ReportesPage';
import { SelectorModoPage } from './pages/SelectorModoPage';
import { VentasPage } from './pages/VentasPage';

function ProtectedRoutes() {
  const { isAuthenticated, activeRole } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = activeRole === 'ADMIN';

  return (
    <Routes>
      <Route path="/seleccionar-modo" element={<SelectorModoPage />} />
      <Route element={<AppLayout />}>
        <Route
          path="/"
          element={isAdmin ? <InicioPage /> : <Navigate to="/ventas" replace />}
        />
        <Route path="/ventas" element={<VentasPage />} />
        <Route path="/ventas/entregar/:id" element={<EntregarPedidoPage />} />

        {isAdmin && (
          <>
            <Route path="/pagos/:metodo" element={<PagosDetallePage />} />
            <Route path="/ventas/nueva" element={<NuevaVentaPage />} />
            <Route path="/ventas/editar/:id" element={<NuevaVentaPage />} />
            <Route path="/proformas" element={<ProformasPage />} />
            <Route path="/proformas/nueva" element={<NuevaProformaPage />} />
            <Route path="/proformas/editar/:id" element={<NuevaProformaPage />} />
            <Route path="/deudores" element={<DeudoresPage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/clientes/:id" element={<ClienteDetallePage />} />
            <Route path="/inventario" element={<InventarioPage />} />
            <Route path="/inventario/flujo" element={<InventarioFlujoPage />} />
            <Route path="/reportes" element={<ReportesPage />} />
            <Route path="/empleados" element={<EmpleadosPage />} />
          </>
        )}
      </Route>
      <Route path="*" element={<Navigate to={isAdmin ? '/' : '/ventas'} replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/*" element={<ProtectedRoutes />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
