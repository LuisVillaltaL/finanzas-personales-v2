import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { FinanzasProvider } from './context/FinanzasContext'

// Layouts
import PublicLayout from './layouts/PublicLayout'
import AdminLayout from './layouts/AdminLayout'

// Componentes
import PrivateRoute from './components/PrivateRoute'

// Páginas públicas
import Home from './pages/Home'
import Login from './pages/Login'

// Páginas privadas
import Dashboard from './pages/Dashboard'
import Transacciones from './pages/Transacciones/TransaccionesPage'
import Deudas from './pages/Deudas/Deudas'
import Presupuestos from './pages/Presupuestos/Presupuestos'
import Perfil from './pages/Perfil'
import Reportes from './pages/Reportes'
import GestionCategorias from './components/GestionCategorias/GestionCategorias'

export default function App() {
  return (
    <BrowserRouter>
      <FinanzasProvider>
        <Routes>
          {/* ======== ÁREA PÚBLICA ======== */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <Home />
              </PublicLayout>
            }
          />

          <Route
            path="/login"
            element={
              <PublicLayout>
                <Login />
              </PublicLayout>
            }
          />

          {/* ======== ÁREA PRIVADA (PROTEGIDA) ======== */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <AdminLayout>
                  <Dashboard />
                </AdminLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/transacciones"
            element={
              <PrivateRoute>
                <AdminLayout>
                  <Transacciones />
                </AdminLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/deudas"
            element={
              <PrivateRoute>
                <AdminLayout>
                  <Deudas />
                </AdminLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/presupuestos"
            element={
              <PrivateRoute>
                <AdminLayout>
                  <Presupuestos />
                </AdminLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/perfil"
            element={
              <PrivateRoute>
                <AdminLayout>
                  <Perfil />
                </AdminLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/reportes"
            element={
              <PrivateRoute>
                <AdminLayout>
                  <Reportes />
                </AdminLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/categorias"
            element={
              <PrivateRoute>
                <AdminLayout>
                  <GestionCategorias />
                </AdminLayout>
              </PrivateRoute>
            }
          />
        </Routes>
      </FinanzasProvider>
    </BrowserRouter>
  )
}
