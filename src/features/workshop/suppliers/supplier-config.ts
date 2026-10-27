import type { CatalogDefinition } from '../shared/catalog-types'

export const supplierConfig: CatalogDefinition = {
  title: 'Proveedores',
  action: 'Nuevo proveedor',
  listTitle: 'Proveedores registrados',
  formTitle: 'Registrar proveedor',
  columns: ['Proveedor', 'Contacto', 'Teléfono', 'Estado'],
  fields: [
    { name: 'company', label: 'Empresa', placeholder: 'Nombre comercial' },
    { name: 'contact', label: 'Contacto', placeholder: 'Persona encargada' },
    { name: 'phone', label: 'Teléfono', placeholder: '+504', type: 'tel' },
    {
      name: 'email',
      label: 'Correo',
      placeholder: 'ventas@empresa.com',
      type: 'email',
      optional: true,
    },
    {
      name: 'notes',
      label: 'Notas',
      placeholder: 'Condiciones de entrega',
      wide: true,
      optional: true,
    },
  ],
  note: 'Solo el personal del taller administra proveedores.',
}
