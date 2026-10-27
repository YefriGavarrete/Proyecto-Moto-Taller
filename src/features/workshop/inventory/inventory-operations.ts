import {
  integerValue,
  requiredText,
  type CatalogState,
  type FormValues,
  type InventoryMovement,
} from '../shared/workshop-model.ts'

export function registerInventoryMovement(
  records: CatalogState,
  values: FormValues,
  id: string,
  createdAt: string,
): CatalogState {
  const partId = requiredText(values, 'part', 'Repuesto')
  const part = records.repuestos.find((item) => item.id === partId)
  if (!part) throw new Error('Selecciona un repuesto existente.')
  const movement = requiredText(values, 'movement', 'Movimiento')
  if (movement !== 'Entrada' && movement !== 'Ajuste')
    throw new Error(
      'Selecciona Entrada o Ajuste. Los consumos se registran desde una orden.',
    )
  const quantity = integerValue(values, 'quantity', 'Cantidad')
  if (quantity === 0 || (movement === 'Entrada' && quantity < 0)) {
    throw new Error(
      movement === 'Entrada'
        ? 'Una entrada debe tener una cantidad mayor que cero.'
        : 'El ajuste debe sumar o restar al menos una unidad.',
    )
  }
  const stock = part.stock + quantity
  if (stock < 0)
    throw new Error(`El ajuste supera las existencias disponibles (${part.stock}).`)
  if (!Number.isSafeInteger(stock))
    throw new Error('La cantidad excede el límite de existencias permitido.')
  const entry: InventoryMovement = {
    id,
    partId,
    movement,
    quantity,
    reason: requiredText(values, 'reason', 'Motivo'),
    reference: requiredText(values, 'reference', 'Referencia'),
    createdAt,
  }
  // Una sola actualización del estado: nunca se guarda el movimiento sin su saldo.
  // La versión con datos reales debe ejecutar esta operación en PostgreSQL.
  return {
    ...records,
    repuestos: records.repuestos.map((item) =>
      item.id === partId ? { ...item, stock } : item,
    ),
    inventario: [entry, ...records.inventario],
  }
}
