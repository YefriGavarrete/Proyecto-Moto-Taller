import type { ReactNode } from 'react'
import { MotorcycleMark } from './motorcycle-mark'
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion'
import { ClipboardList, Globe2, Package, ShieldCheck, UsersRound } from 'lucide-react'

export function WorkshopLogin({ children }: { children: ReactNode }) {
  const shouldReduceMotion = useReducedMotion()
  return (
    <div className="workshop-shell">
      <img className="workshop-backdrop" src="/images/motorcycle-workshop.webp" alt="" width="1536" height="1024" fetchPriority="high" decoding="async" />
      <header className="site-header page-width">
        <div className="brand" aria-label="Taller Motos, gestión de taller">
          <span className="brand-mark">
            <MotorcycleMark />
          </span>
          <div>
            <span className="brand-name">Taller Motos</span>
            <span className="brand-description">Gestión de taller</span></div>
        </div>
        <div className="staff-label">
          <ShieldCheck size={12} aria-hidden="true" />
          <span>Acceso del personal</span>
        </div>
      </header>
      <main className="login-layout page-width" id="main-content">
        <section className="workshop-intro" aria-labelledby="workshop-title">
          <div>
            <h2 className="intro-title" id="workshop-title">Cada reparación,<br />bajo control.</h2>
            <p className="intro-description">De la recepción a la entrega.<br />Todo lo que tu taller necesita, en un solo lugar.</p>
          </div>
          <div className="intro-footer">
            <p className="intro-caption">Más tiempo para lo que mejor sabes hacer.</p>
            <ul className="feature-list">
              <li><ClipboardList size={15} aria-hidden="true" />Órdenes de trabajo</li>
              <li><Package size={15} aria-hidden="true" />Inventario</li>
              <li><UsersRound size={15} aria-hidden="true" />Clientes y reportes</li>
            </ul>
          </div>
        </section>
        <LazyMotion features={domAnimation}>
          <m.section aria-label="Acceso al sistema" className="glass-panel auth-panel" initial={false} animate={shouldReduceMotion ? undefined : { y: [8, 0], opacity: [.88, 1] }} transition={{ duration: .55, ease: [0.16, 1, 0.3, 1] }}>
          {children}
          </m.section>
        </LazyMotion>

      </main>
      <footer className="site-footer page-width">
        <p>Sistema de gestión de órdenes de trabajo</p>
        <span className="footer-locale">
          <Globe2 size={12} aria-hidden="true" />Español · Honduras</span>
      </footer>
    </div>
  )
}
