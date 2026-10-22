import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, LockKeyhole, Plus } from 'lucide-react'
import { useDemo } from '../shared/demo-store'
import { ActionButton, Field, PageHeading } from '../shared/workshop-ui'
import type { WorkOrder } from './order-data'

export function NewOrderPage() {
  const { records, orders, setOrders } = useDemo()
  const [customer, setCustomer] = useState('')
  const [motorcycle, setMotorcycle] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  // Una orden solo puede recibir una moto vinculada al cliente seleccionado.
  const motorcycles = records.motocicletas.filter((row) => row.cells[2] === customer)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setError('')
    const fault = String(values.get('fault') ?? '').trim()
    const services = String(values.get('services') ?? '').trim()
    if (!fault || !services) {
      setError('Describe la falla y los servicios solicitados antes de crear la orden.')
      return
    }
    const selected = motorcycles.find((row) => `${row.cells[1]} · ${row.cells[0]}` === motorcycle)
    if (!selected) return
    const id = `OT-${Math.max(...orders.map((order) => Number(order.id.slice(3)))) + 1}`
    const order: WorkOrder = { id, customer, motorcycle: selected.cells[1], plate: selected.cells[0], status: 'Recibida', fault, services, mechanic: String(values.get('mechanic') ?? ''), part: '', partCost: 0, labor: '', laborCost: 0 }
    setOrders((current) => [order, ...current])
    navigate(`/ordenes?orden=${id}`)
  }
  return <div className="ws-new-order"><Link to="/ordenes" className="ws-back-link"><ArrowLeft size={16} aria-hidden="true" />Órdenes</Link><PageHeading title="Nueva orden" description="Registra el ingreso y la falla reportada." />
    <form className="ws-panel ws-new-order-form" onSubmit={submit}><div className="ws-form-grid">
      <Field field={{ name: 'customer', label: 'Cliente', placeholder: 'Seleccionar cliente', source: 'clientes' }} value={customer} onChange={(value) => { setCustomer(value); setMotorcycle('') }} />
      <Field field={{ name: 'motorcycle', label: 'Motocicleta', placeholder: customer ? 'Seleccionar motocicleta' : 'Primero selecciona un cliente' }} options={motorcycles.map((row) => `${row.cells[1]} · ${row.cells[0]}`)} value={motorcycle} onChange={setMotorcycle} />
      <Field field={{ name: 'fault', label: 'Falla reportada', placeholder: 'Describe la falla que comenta el cliente', type: 'textarea', wide: true }} />
      <Field field={{ name: 'services', label: 'Servicios solicitados', placeholder: 'Describe el trabajo solicitado', type: 'textarea', wide: true }} />
      <Field field={{ name: 'mechanic', label: 'Mecánico asignado', placeholder: 'Seleccionar personal', options: ['Mecánico de turno (demo)'], optional: true, wide: true }} />
    </div><div className="ws-protected-notice"><LockKeyhole size={19} aria-hidden="true" /><div><h2>Costos y cierre protegidos</h2><p>Propietario o administrativo valida cargos, modifica importes y cierra la orden.</p></div></div>
    <p className="ws-form-error" role="alert">{error}</p><ActionButton type="submit"><Plus size={17} aria-hidden="true" />Crear orden de trabajo</ActionButton><p className="ws-form-note">Demostración · El registro se conserva hasta recargar la página.</p></form>
  </div>
}
