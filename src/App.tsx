import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { WorkshopLayout } from '@/features/workshop/workshop-layout'
import { DashboardPage } from '@/features/workshop/dashboard/dashboard-page'
import { CustomersPage } from '@/features/workshop/customers/customers-page'
import { MotorcyclesPage } from '@/features/workshop/motorcycles/motorcycles-page'
import { PartsPage } from '@/features/workshop/parts/parts-page'
import { SuppliersPage } from '@/features/workshop/suppliers/suppliers-page'
import { InventoryPage } from '@/features/workshop/inventory/inventory-page'
import { OrdersPage } from '@/features/workshop/orders/orders-page'
import { NewOrderPage } from '@/features/workshop/orders/new-order-page'
import { ReportsPage } from '@/features/workshop/reports/reports-page'

const AuthPage = lazy(() => import('@/features/auth/auth-page').then((module) => ({ default: module.AuthPage })))
export default function App() {
  // Los enlaces de recuperación existentes continúan abriendo el flujo de autenticación.
  const recovery = /(?:type=recovery|access_token=|error_description=)/.test(window.location.hash)
  return <BrowserRouter>
    <Suspense fallback={<p className="ws-route-loading" role="status">Cargando interfaz…</p>}>
      {recovery ? <AuthPage /> : <Routes>
        <Route path="/acceso" element={<AuthPage />} />
        <Route element={<WorkshopLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="clientes" element={<CustomersPage />} />
          <Route path="motocicletas" element={<MotorcyclesPage />} />
          <Route path="repuestos" element={<PartsPage />} />
          <Route path="proveedores" element={<SuppliersPage />} />
          <Route path="inventario" element={<InventoryPage />} />
          <Route path="ordenes" element={<OrdersPage />} />
          <Route path="ordenes/nueva" element={<NewOrderPage />} />
          <Route path="reportes" element={<ReportsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>}
  </Suspense></BrowserRouter>
}
