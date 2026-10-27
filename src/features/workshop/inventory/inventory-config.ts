import type { CatalogDefinition } from '../shared/catalog-types'

export const inventoryConfig: CatalogDefinition = {
  title: 'Movimientos de inventario',
  action: 'Registrar entrada',
  listTitle: 'Movimientos registrados',
  formTitle: 'Registrar movimiento',
  columns: ['Fecha', 'Repuesto', 'Tipo', 'Cantidad'],
  fields: [
    {
      name: 'part',
      label: 'Repuesto',
      placeholder: 'Seleccionar repuesto',
      source: 'repuestos',
    },
    {
      name: 'movement',
      label: 'Movimiento',
      placeholder: 'Entrada / ajuste',
      options: ['Entrada', 'Ajuste'],
    },
    { name: 'quantity', label: 'Cantidad', placeholder: '0', type: 'number' },
    { name: 'reason', label: 'Motivo', placeholder: 'Escribir justificación' },
    { name: 'reference', label: 'Referencia', placeholder: 'Factura o nota', wide: true },
  ],
  note: 'Los consumos por orden actualizan existencias.',
}
