import { Link, useNavigate } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useOrders } from '../shared/demo-store'
import { money } from '../shared/catalog-types'
import { CreateButton, PageHeading, Panel, StatusBadge } from '../shared/workshop-ui'
import { VehicleScene } from './vehicle-scene'

export function DashboardPage() {
  const { orders } = useOrders()
  const navigate = useNavigate()
  // El resumen del canvas incluye órdenes ilustrativas que no están en el listado reciente.
  const stages = [
    {
      name: 'Recibidas',
      count: 3 + orders.filter((order) => order.status === 'Recibida').length,
      filter: 'Recibida',
      color: 'amber',
    },
    {
      name: 'Diagnóstico',
      count: 5 + orders.filter((order) => order.status === 'Diagnóstico').length,
      filter: 'Diagnóstico',
      color: 'neutral',
    },
    {
      name: 'En reparación',
      count: 4 + orders.filter((order) => order.status === 'En reparación').length,
      filter: 'En reparación',
      color: 'neutral',
    },
    {
      name: 'Listas',
      count: 2 + orders.filter((order) => order.status === 'Lista para entrega').length,
      filter: 'Lista para entrega',
      color: 'green',
    },
  ]
  const date = new Intl.DateTimeFormat('es-HN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'America/Tegucigalpa',
  }).format(new Date())
  return (
    <>
      <PageHeading
        title="Centro de operaciones"
        description={`${date.charAt(0).toUpperCase() + date.slice(1)} · Vista general del taller`}
        action={
          <CreateButton onClick={() => navigate('/ordenes/nueva')}>
            Nueva orden
          </CreateButton>
        }
      />
      <div className="ws-dashboard-top">
        <VehicleScene />
        <Panel title="Estado del taller" className="ws-workshop-status">
          <p className="ws-muted ws-status-description">
            {stages.reduce((sum, stage) => sum + stage.count, 0)} órdenes activas en este
            momento
          </p>
          <div className="ws-stages">
            {stages.map((stage) => (
              <Link
                key={stage.name}
                className={`ws-stage ws-dot-${stage.color}`}
                to={`/ordenes?estado=${encodeURIComponent(stage.filter)}`}
              >
                <span>
                  <i aria-hidden="true" />
                  {stage.name}
                </span>
                <strong>{String(stage.count).padStart(2, '0')}</strong>
              </Link>
            ))}
          </div>
        </Panel>
      </div>
      <div className="ws-dashboard-bottom">
        <Panel
          title="Órdenes recientes"
          action={
            <Link className="ws-text-link" to="/ordenes">
              Ver todas
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          <div className="ws-table-wrap">
            <table className="ws-data-table ws-recent-orders" role="table">
              <thead>
                <tr>
                  <th scope="col">Orden</th>
                  <th scope="col">Cliente / moto</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 4).map((order) => (
                  <tr key={order.id}>
                    <td data-label="Orden">
                      <Link className="ws-text-link" to={`/ordenes?orden=${order.id}`}>
                        {order.id}
                      </Link>
                    </td>
                    <td data-label="Cliente / moto">
                      {order.customer}
                      <span className="ws-moto-separator"> · </span>
                      <span className="ws-table-motorcycle">{order.motorcycle}</span>
                    </td>
                    <td data-label="Estado">
                      <StatusBadge status={order.status} />
                    </td>
                    <td data-label="Total">{money(order.partCost + order.laborCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Prioridades de hoy" className="ws-priorities">
          <Link to="/repuestos">
            <span className="ws-priority-dot ws-red" />
            <div>
              <h3>3 repuestos bajo mínimo</h3>
              <p>Revisar inventario antes de asignar.</p>
            </div>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/ordenes?estado=Lista%20para%20entrega">
            <span className="ws-priority-dot ws-green" />
            <div>
              <h3>{stages[3].count} motos listas para entrega</h3>
              <p>Confirmar con clientes.</p>
            </div>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/ordenes">
            <span className="ws-priority-dot ws-amber" />
            <div>
              <h3>2 órdenes esperan autorización</h3>
              <p>Revisión de costos y cierre.</p>
            </div>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </Panel>
      </div>
    </>
  )
}
