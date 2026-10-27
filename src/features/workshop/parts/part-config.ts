import type { CatalogDefinition } from '../shared/catalog-types'

export const partConfig: CatalogDefinition = {
  title: 'Catálogo de repuestos',
  action: 'Nuevo repuesto',
  listTitle: 'Repuestos registrados',
  formTitle: 'Registrar repuesto',
  columns: ['Código', 'Repuesto', 'Stock', 'Precio'],
  fields: [
    { name: 'code', label: 'Código', placeholder: 'REP-000' },
    { name: 'name', label: 'Nombre', placeholder: 'Nombre del repuesto' },
    { name: 'price', label: 'Precio', placeholder: 'L 0.00', type: 'number' },
    { name: 'minimum', label: 'Mínimo', placeholder: '0 unidades', type: 'number' },
    {
      name: 'supplier',
      label: 'Proveedor',
      placeholder: 'Seleccionar proveedor',
      source: 'proveedores',
      wide: true,
    },
  ],
  note: 'Los precios aplicados en órdenes quedan guardados.',
}
