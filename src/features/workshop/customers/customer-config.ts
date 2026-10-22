import { type CatalogDefinition, seedRows as rows } from '../shared/catalog-types'

export const customerConfig: CatalogDefinition = {
    title: 'Clientes', action: 'Nuevo cliente', listTitle: 'Clientes registrados', formTitle: 'Registrar cliente',
    columns: ['Cliente', 'Teléfono', 'Motos', 'Última visita'],
    fields: [
      { name: 'name', label: 'Nombre completo', placeholder: 'Nombre del cliente' },
      { name: 'identity', label: 'Identidad', placeholder: '0801-…' },
      { name: 'phone', label: 'Teléfono', placeholder: '+504', type: 'tel' },
      { name: 'email', label: 'Correo', placeholder: 'correo@ejemplo.com', type: 'email', optional: true },
      { name: 'address', label: 'Dirección', placeholder: 'Colonia y referencia', wide: true, optional: true },
    ], note: 'Los datos de contacto facilitan avisos de entrega.',
    rows: rows([['María Rivera', '9988-2041', '2', '18 oct'], ['Luis Pineda', '9821-4370', '1', '16 oct'], ['Sofía Mejía', '9455-1778', '1', '15 oct'], ['Carlos Reyes', '9733-1050', '3', '12 oct']]),
}

export const buildCustomerCells = (values: Record<string, string>): string[] => [values.name, values.phone, '0', '—']
