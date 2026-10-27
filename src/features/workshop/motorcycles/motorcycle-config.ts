import type { CatalogDefinition } from '../shared/catalog-types'

export const motorcycleConfig: CatalogDefinition = {
  title: 'Motocicletas',
  action: 'Nueva moto',
  listTitle: 'Motocicletas registradas',
  formTitle: 'Registrar motocicleta',
  columns: ['Placa', 'Modelo', 'Propietario', 'Año'],
  fields: [
    {
      name: 'owner',
      label: 'Propietario',
      placeholder: 'Seleccionar cliente',
      source: 'clientes',
    },
    { name: 'plate', label: 'Placa', placeholder: 'HAA 0000' },
    {
      name: 'brand',
      label: 'Marca',
      placeholder: 'Seleccionar',
      options: ['Honda', 'Yamaha', 'Suzuki', 'Bajaj'],
    },
    { name: 'model', label: 'Modelo', placeholder: 'Modelo' },
    { name: 'yearColor', label: 'Año y color', placeholder: '2023 · Negro', wide: true },
  ],
  note: 'Cada moto se vincula a un cliente existente.',
}
