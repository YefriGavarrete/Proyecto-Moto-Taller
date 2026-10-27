import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { LoaderCircle, LogOut, Menu, X, MapPin, ShieldCheck } from 'lucide-react'
import { MotorcycleMark } from '@/components/ui/motorcycle-mark'
import { useWorkshopAuth } from '@/features/auth/use-workshop-auth'
import { DemoProvider } from './demo-provider'
import './workshop.css'

const navigation = [
  { to: '/', label: 'Inicio' },
  { to: '/ordenes', label: 'Órdenes' },
  { to: '/clientes', label: 'Clientes' },
  { to: '/motocicletas', label: 'Motocicletas', short: 'Motos' },
  { to: '/repuestos', label: 'Repuestos' },
  { to: '/proveedores', label: 'Proveedores' },
  { to: '/inventario', label: 'Inventario' },
  { to: '/reportes', label: 'Reportes' },
]
export function WorkshopLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const { signOut } = useWorkshopAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    if (isSigningOut) return
    setSignOutError('')
    setIsSigningOut(true)
    try {
      await signOut()
      navigate('/acceso', { replace: true })
    } catch (error) {
      setSignOutError(
        error instanceof Error
          ? error.message
          : 'No pudimos cerrar la sesión. Inténtalo de nuevo.',
      )
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <DemoProvider>
      <div className="ws-app">
        <a className="ws-skip-link" href="#workshop-main">
          Saltar al contenido
        </a>
        <header className="ws-header">
          <div className="ws-container ws-header-inner">
            <Link className="ws-brand" to="/" aria-label="Ruta Taller, inicio">
              <span className="ws-brand-mark">
                <MotorcycleMark />
              </span>
              <span>
                <strong>RUTA TALLER</strong>
                <small>Gestión de órdenes</small>
              </span>
            </Link>
            <div className="ws-header-meta">
              <span className="ws-location">
                <MapPin size={14} aria-hidden="true" />
                Taller principal · Tegucigalpa
              </span>
              <span className="ws-admin">
                ADMIN
              </span>
              <button
                type="button"
                className="ws-sign-out"
                onClick={handleSignOut}
                disabled={isSigningOut}
                aria-label={isSigningOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
                aria-busy={isSigningOut}
                title="Cerrar sesión"
              >
                {isSigningOut ? (
                  <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut size={17} aria-hidden="true" />
                )}
                <span className="ws-sign-out-label">
                  {isSigningOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
                </span>
              </button>
            </div>
            <button
              className="ws-menu-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuOpen}
              aria-controls="workshop-navigation"
            >
              {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </header>
        <div className="ws-nav-bar">
          <nav
            className={`ws-container ws-nav ${menuOpen ? 'is-open' : ''}`}
            id="workshop-navigation"
            aria-label="Navegación principal"
          >
            {navigation.map((item, index) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `ws-nav-link ${isActive ? 'is-active' : ''} ${index > 3 ? 'ws-extra-nav' : ''}`
                }
                onClick={() => setMenuOpen(false)}
              >
                <span className={item.short ? 'ws-desktop-name' : undefined}>
                  {item.label}
                </span>
                {item.short && <span className="ws-mobile-name">{item.short}</span>}
              </NavLink>
            ))}
          </nav>
        </div>
        <main id="workshop-main" className="ws-container ws-main" tabIndex={-1}>
          {signOutError && (
            <p className="ws-session-error" role="alert">{signOutError}</p>
          )}
          <Suspense
            fallback={
              <p className="ws-route-loading" role="status">
                Cargando interfaz...
              </p>
            }
          >
            <Outlet />
          </Suspense>
        </main>
        <footer className="ws-container ws-footer">
          <p>Vista de demostración · Datos ilustrativos en HNL · Cambios temporales</p>
          <Link to="/acceso">
            <ShieldCheck size={13} aria-hidden="true" />
            Acceso del personal
          </Link>
        </footer>
      </div>
    </DemoProvider>
  )
}
