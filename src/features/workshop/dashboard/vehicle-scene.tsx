import { useSyncExternalStore } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const mediaQuery = '(max-width: 600px)'
function subscribe(callback: () => void) {
  const media = window.matchMedia(mediaQuery)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}
const getSnapshot = () => window.matchMedia(mediaQuery).matches
const getServerSnapshot = () => false
const transition = { x: { duration: 2, times: [0, 0.5, 1], ease: 'easeInOut' as const, repeat: Infinity } }

export function VehicleScene() {
  const mobile = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const reducedMotion = useReducedMotion()
  // Ambos vehículos comparten el ciclo de 2 s del canvas; el recorrido es menor en móvil.
  const vehicles = mobile
    ? [{ name: 'motorcycle', source: 'motorcycle-mobile', distance: 12, width: 154.98, height: 75.6 }, { name: 'delivery', source: 'delivery-vehicle-mobile', distance: -8, width: 77, height: 39.9 }]
    : [{ name: 'motorcycle', source: 'motorcycle', distance: 22, width: 226.32, height: 110.4 }, { name: 'delivery', source: 'delivery-vehicle', distance: -14, width: 103.4, height: 53.58 }]
  return <section className="ws-panel ws-route-scene" aria-label="Recorrido de recepción a entrega">
    <h2>Cada reparación, en ruta</h2><p className="ws-scene-description"><span className="ws-desktop-name">Del ingreso de la moto hasta la entrega, sin perder el detalle.</span><span className="ws-mobile-name">Del ingreso hasta la entrega.</span></p>
    <div className="ws-vehicle-stage" aria-hidden="true"><div className="ws-speed-lines"><i /><i /></div>{vehicles.map((vehicle) => <motion.div key={vehicle.source} className={`ws-vehicle ws-${vehicle.name}`} initial={{ x: 0 }} animate={reducedMotion ? { x: 0 } : { x: [0, vehicle.distance, 0] }} transition={transition}><img src={`/images/figma/${vehicle.source}.svg`} alt="" width={vehicle.width} height={vehicle.height} /></motion.div>)}</div>
    <div className="ws-road" aria-hidden="true">{[0, 1, 2, 3, 4].map((marker) => <i key={marker} />)}</div><div className="ws-route-labels"><span>Recepción</span><span>Entrega</span></div>
  </section>
}
