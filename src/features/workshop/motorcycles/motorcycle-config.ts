import { type CatalogDefinition, seedRows as rows } from '../shared/catalog-types'

export const motorcycleConfig: CatalogDefinition = {
    title: 'Motocicletas', action: 'Nueva moto', listTitle: 'Motocicletas registradas', formTitle: 'Registrar motocicleta',
    columns: ['Placa', 'Modelo', 'Propietario', 'Año'],
    fields: [
      { name: 'owner', label: 'Propietario', placeholder: 'Seleccionar cliente', source: 'clientes' },
      { name: 'plate', label: 'Placa', placeholder: 'HAA 0000' },
      { name: 'brand', label: 'Marca', placeholder: 'Seleccionar', options: ['Honda', 'Yamaha', 'Suzuki', 'Bajaj'] },
      { name: 'model', label: 'Modelo', placeholder: 'Modelo' },
      { name: 'yearColor', label: 'Año y color', placeholder: '2023 · Negro', wide: true },
    ], note: 'Cada moto se vincula a un cliente existente.',
    rows: rows([['HAA 9843', 'Honda CB190R', 'María Rivera', '2023'], ['HAT 1731', 'Yamaha FZ', 'Luis Pineda', '2021'], ['HAM 5128', 'Suzuki GN125', 'Sofía Mejía', '2020'], ['HBE 1102', 'Bajaj Pulsar', 'Carlos Reyes', '2022']]),
}

export const buildMotorcycleCells = (values: Record<string, string>): string[] => [values.plate.toUpperCase(), `${values.brand} ${values.model}`, values.owner, values.yearColor.split(/[ ·,]/)[0]]
