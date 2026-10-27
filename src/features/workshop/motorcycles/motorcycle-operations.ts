import {
  identifierKey,
  requiredText,
  type CatalogState,
  type FormValues,
  type Motorcycle,
} from '../shared/workshop-model.ts'

export function createMotorcycle(
  records: CatalogState,
  values: FormValues,
  id: string,
): Motorcycle {
  const ownerId = requiredText(values, 'owner', 'Propietario')
  if (!records.clientes.some((customer) => customer.id === ownerId))
    throw new Error('Selecciona un propietario existente.')
  const plate = requiredText(values, 'plate', 'Placa').toUpperCase()
  if (!identifierKey(plate)) throw new Error('Escribe una placa válida.')
  if (
    records.motocicletas.some(
      (motorcycle) => identifierKey(motorcycle.plate) === identifierKey(plate),
    )
  )
    throw new Error('Esa placa ya está registrada.')
  // Se conserva el campo combinado del diseño, pero ambos datos tienen su propio valor.
  const yearColor = requiredText(values, 'yearColor', 'Año y color').match(
    /^(\d{4})[\s·,]+(.+)$/,
  )
  const color = yearColor?.[2].replace(/^[\s·,]+/, '').trim()
  if (!yearColor || !color || Number(yearColor[1]) === 0)
    throw new Error('Escribe el año y el color, por ejemplo: 2023 · Negro.')
  return {
    id,
    ownerId,
    plate,
    brand: requiredText(values, 'brand', 'Marca'),
    model: requiredText(values, 'model', 'Modelo'),
    year: Number(yearColor[1]),
    color,
  }
}
