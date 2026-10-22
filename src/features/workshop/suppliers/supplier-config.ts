import { type CatalogDefinition, seedRows as rows } from '../shared/catalog-types'

export const supplierConfig: CatalogDefinition = {
    title: 'Proveedores', action: 'Nuevo proveedor', listTitle: 'Proveedores registrados', formTitle: 'Registrar proveedor',
    columns: ['Proveedor', 'Contacto', 'Teléfono', 'Estado'],
    fields: [
      { name: 'company', label: 'Empresa', placeholder: 'Nombre comercial' },
      { name: 'contact', label: 'Contacto', placeholder: 'Persona encargada' },
      { name: 'phone', label: 'Teléfono', placeholder: '+504', type: 'tel' },
      { name: 'email', label: 'Correo', placeholder: 'ventas@empresa.com', type: 'email', optional: true },
      { name: 'notes', label: 'Notas', placeholder: 'Condiciones de entrega', wide: true, optional: true },
    ], note: 'Solo el personal del taller administra proveedores.',
    rows: rows([['MotoParts HN', 'Ana López', '2231-4500', 'Activo'], ['Repuestos del Centro', 'Raúl Díaz', '9987-1103', 'Activo'], ['Importadora Sur', 'Eva Torres', '9450-2084', 'Activo'], ['Rueda Total', 'José Paz', '2236-8910', 'Activo']]),
}

export const buildSupplierCells = (values: Record<string, string>): string[] => [values.company, values.contact, values.phone, 'Activo']
