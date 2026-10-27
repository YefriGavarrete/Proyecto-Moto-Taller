import { useId, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useOrders } from '../shared/demo-store'
import { money } from '../shared/catalog-types'
import {
  CreateButton,
  EmptyState,
  PageHeading,
  Panel,
  StatusBadge,
} from '../shared/workshop-ui'
import { statusOptions, type OrderStatus } from './order-data'

const filters = [
  { label: 'Todas', value: '' },
  { label: 'Recibidas', value: 'Recibida' },
  { label: 'Diagnóstico', value: 'Diagnóstico' },
  { label: 'Reparación', value: 'En reparación' },
  { label: 'Listas', value: 'Lista para entrega' },
]
export function OrdersPage() {
  const { orders, setOrders } = useOrders()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const detail = useRef<HTMLElement>(null)
  const statusId = useId()
  const filter = params.get('estado') ?? ''
  const visible = orders.filter((order) => !filter || order.status === filter)
  const selected = visible.find((order) => order.id === params.get('orden')) ?? visible[0]
  function selectOrder(id: string) {
    setParams(
      (current) => {
        current.set('orden', id)
        return current
      },
      { replace: true },
    )
    if (window.matchMedia('(max-width: 900px)').matches)
      detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  function changeStatus(status: OrderStatus) {
    if (!selected) return
    // Solo cambia el estado visual de esta demo; los permisos reales se validarán en el servidor.
    setOrders((current) =>
      current.map((order) => (order.id === selected.id ? { ...order, status } : order)),
    )
    setParams({ orden: selected.id }, { replace: true })
  }
  return (
    <>
      <PageHeading
        title="Órdenes de trabajo"
        action={
          <CreateButton onClick={() => navigate('/ordenes/nueva')}>
            Nueva orden
          </CreateButton>
        }
      />
      <div className="ws-orders-layout">
        <Panel title="Seguimiento de reparaciones" className="ws-order-list">
          <div className="ws-order-filters" aria-label="Filtrar por estado">
            {filters.map((item) => (
              <button
                key={item.label}
                className={filter === item.value ? 'is-selected' : ''}
                aria-pressed={filter === item.value}
                onClick={() => setParams(item.value ? { estado: item.value } : {})}
              >
                {item.label}
              </button>
            ))}
          </div>
          {visible.length ? (
            visible.map((order) => (
              <button
                key={order.id}
                className={`ws-order-row ${selected?.id === order.id ? 'is-selected' : ''}`}
                aria-pressed={selected?.id === order.id}
                onClick={() => selectOrder(order.id)}
              >
                <span className="ws-order-row-top">
                  <strong>{order.id}</strong>
                  <span>{order.motorcycle}</span>
                  <StatusBadge status={order.status} />
                </span>
                <span className="ws-order-row-bottom">
                  <span>
                    Cliente, falla y servicios detallados
                    <ArrowRight size={13} aria-hidden="true" />
                  </span>
                  <strong>{money(order.partCost + order.laborCost)}</strong>
                </span>
              </button>
            ))
          ) : (
            <EmptyState filtered />
          )}
        </Panel>
        {selected && (
          <section
            className="ws-panel ws-order-detail"
            ref={detail}
            aria-label={`Detalle de ${selected.id}`}
          >
            <h2>Orden {selected.id}</h2>
            <p className="ws-order-customer">
              {selected.customer} · {selected.motorcycle} · {selected.plate}
            </p>
            <div className="ws-detail-section">
              <h3>Falla reportada</h3>
              <p>{selected.fault || 'Sin detalle en los datos de demostración.'}</p>
              {selected.services && selected.id !== 'OT-1048' && (
                <>
                  <h3>Servicios solicitados</h3>
                  <p>{selected.services}</p>
                </>
              )}
            </div>
            <div className="ws-status-select">
              <label htmlFor={statusId}>Estado</label>
              <select
                id={statusId}
                value={selected.status}
                onChange={(event) => changeStatus(event.target.value as OrderStatus)}
              >
                {statusOptions.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
            <div className="ws-cost-line">
              <div>
                <h3>Repuestos</h3>
                <p>{selected.part || 'Sin repuestos registrados'}</p>
              </div>
              <strong>{money(selected.partCost)}</strong>
            </div>
            <div className="ws-cost-line">
              <div>
                <h3>Mano de obra</h3>
                <p>{selected.labor || 'Sin detalle registrado'}</p>
              </div>
              <strong>{money(selected.laborCost)}</strong>
            </div>
            <div className="ws-order-total">
              <span>Total</span>
              <strong>{money(selected.partCost + selected.laborCost)}</strong>
            </div>
            <p className="ws-permission-note">
              <LockKeyhole size={15} aria-hidden="true" />
              Costos y cierre: propietario o administrativo
            </p>
          </section>
        )}
      </div>
    </>
  )
}
