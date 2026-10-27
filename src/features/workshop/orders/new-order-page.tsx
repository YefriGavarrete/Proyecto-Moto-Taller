import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, LockKeyhole, Plus } from 'lucide-react'
import { useOrders, useRecords } from '../shared/demo-store'
import { ActionButton, Field, PageHeading } from '../shared/workshop-ui'
import { createWorkOrder } from './order-operations'

export function NewOrderPage() {
  const records = useRecords()
  const { orders, setOrders } = useOrders()
  const [customer, setCustomer] = useState('')
  const [motorcycle, setMotorcycle] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  // Una orden solo puede recibir una moto vinculada al cliente seleccionado.
  const motorcycles = records.motocicletas.filter((row) => row.ownerId === customer)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = Object.fromEntries(
      Array.from(new FormData(event.currentTarget), ([key, value]) => [
        key,
        String(value).trim(),
      ]),
    )
    setError('')
    try {
      const order = createWorkOrder(records, orders, values)
      setOrders((current) => [order, ...current])
      navigate(`/ordenes?orden=${order.id}`)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No pudimos crear la orden.')
    }
  }
  return (
    <div className="ws-new-order">
      <Link to="/ordenes" className="ws-back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        Órdenes
      </Link>
      <PageHeading
        title="Nueva orden"
        description="Registra el ingreso y la falla reportada."
      />
      <form className="ws-panel ws-new-order-form" onSubmit={submit}>
        <div className="ws-form-grid">
          <Field
            field={{
              name: 'customer',
              label: 'Cliente',
              placeholder: 'Seleccionar cliente',
              source: 'clientes',
            }}
            value={customer}
            onChange={(value) => {
              setCustomer(value)
              setMotorcycle('')
            }}
          />
          <Field
            field={{
              name: 'motorcycle',
              label: 'Motocicleta',
              placeholder: customer
                ? 'Seleccionar motocicleta'
                : 'Primero selecciona un cliente',
            }}
            options={motorcycles.map((row) => ({
              value: row.id,
              label: `${row.brand} ${row.model} · ${row.plate}`,
            }))}
            value={motorcycle}
            onChange={setMotorcycle}
          />
          <Field
            field={{
              name: 'fault',
              label: 'Falla reportada',
              placeholder: 'Describe la falla que comenta el cliente',
              type: 'textarea',
              wide: true,
            }}
          />
          <Field
            field={{
              name: 'services',
              label: 'Servicios solicitados',
              placeholder: 'Describe el trabajo solicitado',
              type: 'textarea',
              wide: true,
            }}
          />
          <Field
            field={{
              name: 'mechanic',
              label: 'Mecánico asignado',
              placeholder: 'Seleccionar personal',
              options: ['Mecánico de turno (demo)'],
              optional: true,
              wide: true,
            }}
          />
        </div>
        <div className="ws-protected-notice">
          <LockKeyhole size={19} aria-hidden="true" />
          <div>
            <h2>Costos y cierre protegidos</h2>
            <p>
              Propietario o administrativo valida cargos, modifica importes y cierra la
              orden.
            </p>
          </div>
        </div>
        <p className="ws-form-error" role="alert">
          {error}
        </p>
        <ActionButton type="submit">
          <Plus size={17} aria-hidden="true" />
          Crear orden de trabajo
        </ActionButton>
        <p className="ws-form-note">
          Demostración · El registro se conserva hasta recargar la página.
        </p>
      </form>
    </div>
  )
}
