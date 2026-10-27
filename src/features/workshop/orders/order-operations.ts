import {
  requiredText,
  optionalText,
  type CatalogState,
  type FormValues,
} from '../shared/workshop-model.ts'
import type { WorkOrder } from './order-data.ts'

export function createWorkOrder(
  records: CatalogState,
  orders: WorkOrder[],
  values: FormValues,
): WorkOrder {
  const customerId = requiredText(values, 'customer', 'Cliente')
  const motorcycleId = requiredText(values, 'motorcycle', 'Motocicleta')
  const customer = records.clientes.find((item) => item.id === customerId)
  const motorcycle = records.motocicletas.find((item) => item.id === motorcycleId)
  if (!customer || !motorcycle || motorcycle.ownerId !== customerId)
    throw new Error('Selecciona una motocicleta que pertenezca al cliente elegido.')
  const number =
    orders.reduce((max, order) => Math.max(max, Number(order.id.slice(3)) || 0), 1048) + 1
  return {
    id: `OT-${number}`,
    customerId,
    motorcycleId,
    customer: customer.name,
    motorcycle: `${motorcycle.brand} ${motorcycle.model}`,
    plate: motorcycle.plate,
    status: 'Recibida',
    fault: requiredText(values, 'fault', 'Falla reportada'),
    services: requiredText(values, 'services', 'Servicios solicitados'),
    mechanic: optionalText(values, 'mechanic'),
    part: '',
    partCost: 0,
    labor: '',
    laborCost: 0,
  }
}
