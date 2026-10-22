import { type CatalogDefinition, seedRows as rows, money } from '../shared/catalog-types'

export const partConfig: CatalogDefinition = {
    title: 'Catálogo de repuestos', action: 'Nuevo repuesto', listTitle: 'Repuestos registrados', formTitle: 'Registrar repuesto',
    columns: ['Código', 'Repuesto', 'Stock', 'Precio'],
    fields: [
      { name: 'code', label: 'Código', placeholder: 'REP-000' },
      { name: 'name', label: 'Nombre', placeholder: 'Nombre del repuesto' },
      { name: 'price', label: 'Precio', placeholder: 'L 0.00', type: 'number' },
      { name: 'minimum', label: 'Mínimo', placeholder: '0 unidades', type: 'number' },
      { name: 'supplier', label: 'Proveedor', placeholder: 'Seleccionar proveedor', source: 'proveedores', wide: true },
    ], note: 'Los precios aplicados en órdenes quedan guardados.',
    rows: rows([['REP-021', 'Kit de cadena', '04', 'L 1,450'], ['REP-038', 'Filtro de aceite', '18', 'L 190'], ['REP-056', 'Pastillas de freno', '03', 'L 680'], ['REP-072', 'Bujía NGK', '28', 'L 175']]),
}

export const buildPartCells = (values: Record<string, string>): string[] => [values.code.toUpperCase(), values.name, '0', money(Number(values.price))]
