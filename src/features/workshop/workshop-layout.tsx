import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { Menu, X, MapPin, ShieldCheck } from 'lucide-react'
import { MotorcycleMark } from '@/components/ui/motorcycle-mark'
import { DemoProvider } from './demo-provider'
import './workshop.css'

const navigation = [
  { to: '/', label: 'Inicio' }, { to: '/ordenes', label: 'Órdenes' }, { to: '/clientes', label: 'Clientes' },
  { to: '/motocicletas', label: 'Motocicletas', short: 'Motos' }, { to: '/repuestos', label: 'Repuestos' },
  { to: '/proveedores', label: 'Proveedores' }, { to: '/inventario', label: 'Inventario' }, { to: '/reportes', label: 'Reportes' },
]
export function WorkshopLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  return <DemoProvider><div className="ws-app">
    <a className="ws-skip-link" href="#workshop-main">Saltar al contenido</a>
    <header className="ws-header"><div className="ws-container ws-header-inner">
      <Link className="ws-brand" to="/" aria-label="Ruta Taller, inicio"><span className="ws-brand-mark"><MotorcycleMark /></span><span><strong>RUTA TALLER</strong><small>Gestión de órdenes</small></span></Link>
      <div className="ws-header-meta"><span className="ws-location"><MapPin size={14} aria-hidden="true" />Taller principal · Tegucigalpa</span><span className="ws-admin">ADMIN <span>· Demo</span></span></div>
      <button className="ws-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="workshop-navigation">{menuOpen ? <X size={23} /> : <Menu size={23} />}</button>
    </div></header>
    <div className="ws-nav-bar"><nav className={`ws-container ws-nav ${menuOpen ? 'is-open' : ''}`} id="workshop-navigation" aria-label="Navegación principal">{navigation.map((item, index) => <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `ws-nav-link ${isActive ? 'is-active' : ''} ${index > 3 ? 'ws-extra-nav' : ''}`} onClick={() => setMenuOpen(false)}><span className={item.short ? 'ws-desktop-name' : undefined}>{item.label}</span>{item.short && <span className="ws-mobile-name">{item.short}</span>}</NavLink>)}</nav></div>
    <main id="workshop-main" className="ws-container ws-main" tabIndex={-1}><Outlet /></main>
    <footer className="ws-container ws-footer"><p>Vista de demostración · Datos ilustrativos en HNL · Cambios temporales</p><Link to="/acceso"><ShieldCheck size={13} aria-hidden="true" />Acceso del personal</Link></footer>
  </div></DemoProvider>
}
