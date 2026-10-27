import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { RouteErrorBoundary } from '@/components/ui/route-error-boundary'

const WorkshopLayout = lazy(() =>
  import('@/features/workshop/workshop-layout').then((module) => ({
    default: module.WorkshopLayout,
  })),
)
const DashboardPage = lazy(() =>
  import('@/features/workshop/dashboard/dashboard-page').then((module) => ({
    default: module.DashboardPage,
  })),
)
const CustomersPage = lazy(() =>
  import('@/features/workshop/customers/customers-page').then((module) => ({
    default: module.CustomersPage,
  })),
)
const MotorcyclesPage = lazy(() =>
  import('@/features/workshop/motorcycles/motorcycles-page').then((module) => ({
    default: module.MotorcyclesPage,
  })),
)
const PartsPage = lazy(() =>
  import('@/features/workshop/parts/parts-page').then((module) => ({
    default: module.PartsPage,
  })),
)
const SuppliersPage = lazy(() =>
  import('@/features/workshop/suppliers/suppliers-page').then((module) => ({
    default: module.SuppliersPage,
  })),
)
const InventoryPage = lazy(() =>
  import('@/features/workshop/inventory/inventory-page').then((module) => ({
    default: module.InventoryPage,
  })),
)
const OrdersPage = lazy(() =>
  import('@/features/workshop/orders/orders-page').then((module) => ({
    default: module.OrdersPage,
  })),
)
const NewOrderPage = lazy(() =>
  import('@/features/workshop/orders/new-order-page').then((module) => ({
    default: module.NewOrderPage,
  })),
)
const ReportsPage = lazy(() =>
  import('@/features/workshop/reports/reports-page').then((module) => ({
    default: module.ReportsPage,
  })),
)

const AuthPage = lazy(() =>
  import('@/features/auth/auth-page').then((module) => ({ default: module.AuthPage })),
)
export default function App() {
  // Los enlaces de recuperación existentes continúan abriendo el flujo de autenticación.
  const recovery = /(?:type=recovery|access_token=|error_description=)/.test(
    window.location.hash,
  )
  return (
    <BrowserRouter>
      <RouteErrorBoundary>
        <Suspense
          fallback={
            <p className="ws-route-loading" role="status">
              Cargando interfaz…
            </p>
          }
        >
          {recovery ? (
            <AuthPage />
          ) : (
            <Routes>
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
            </Routes>
          )}
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  )
}
