import { type CatalogDefinition, seedRows as rows, shortDate } from '../shared/catalog-types'

export const inventoryConfig: CatalogDefinition = {
    title: 'Movimientos de inventario', action: 'Registrar entrada', listTitle: 'Movimientos registrados', formTitle: 'Registrar movimiento',
    columns: ['Fecha', 'Repuesto', 'Tipo', 'Cantidad'],
    fields: [
      { name: 'part', label: 'Repuesto', placeholder: 'Seleccionar repuesto', source: 'repuestos' },
      { name: 'movement', label: 'Movimiento', placeholder: 'Entrada / ajuste', options: ['Entrada', 'Ajuste'] },
      { name: 'quantity', label: 'Cantidad', placeholder: '0', type: 'number' },
      { name: 'reason', label: 'Motivo', placeholder: 'Escribir justificación' },
      { name: 'reference', label: 'Referencia', placeholder: 'Factura o nota', wide: true },
    ], note: 'Los consumos por orden actualizan existencias.',
    rows: rows([['19 oct', 'Filtro de aceite', 'Entrada', '+12'], ['18 oct', 'Kit de cadena', 'Consumo', '-1'], ['17 oct', 'Pastillas de freno', 'Ajuste', '-2'], ['16 oct', 'Bujía NGK', 'Entrada', '+20']]),
}

export const buildInventoryCells = (values: Record<string, string>): string[] => [shortDate(), values.part, values.movement, `${Number(values.quantity) > 0 ? '+' : ''}${Number(values.quantity)}`]
