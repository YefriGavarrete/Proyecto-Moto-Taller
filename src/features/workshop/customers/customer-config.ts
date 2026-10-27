import type { CatalogDefinition } from '../shared/catalog-types'

export const customerConfig: CatalogDefinition = {
  title: 'Clientes',
  action: 'Nuevo cliente',
  listTitle: 'Clientes registrados',
  formTitle: 'Registrar cliente',
  columns: ['Cliente', 'Teléfono', 'Motos', 'Última visita'],
  fields: [
    { name: 'name', label: 'Nombre completo', placeholder: 'Nombre del cliente' },
    { name: 'identity', label: 'Identidad', placeholder: '0801-…' },
    { name: 'phone', label: 'Teléfono', placeholder: '+504', type: 'tel' },
    {
      name: 'email',
      label: 'Correo',
      placeholder: 'correoejemplo@gmail.com',
      type: 'email',
      optional: true,
    },
    {
      name: 'address',
      label: 'Dirección',
      placeholder: 'Colonia y referencia',
      wide: true,
      optional: true,
    },
  ],
  note: 'Los datos de contacto facilitan avisos de entrega.',
}
