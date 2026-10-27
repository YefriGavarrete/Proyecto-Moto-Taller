import {
  identifierKey,
  integerValue,
  requiredText,
  type CatalogState,
  type FormValues,
  type Part,
} from '../shared/workshop-model.ts'

export function createPart(records: CatalogState, values: FormValues, id: string): Part {
  const code = requiredText(values, 'code', 'Código').toUpperCase()
  if (!identifierKey(code)) throw new Error('Escribe un código válido.')
  if (records.repuestos.some((part) => identifierKey(part.code) === identifierKey(code)))
    throw new Error('Ese código de repuesto ya está registrado.')
  const supplierId = requiredText(values, 'supplier', 'Proveedor')
  if (!records.proveedores.some((supplier) => supplier.id === supplierId))
    throw new Error('Selecciona un proveedor existente.')
  const priceText = requiredText(values, 'price', 'Precio')
  const price = Number(priceText)
  if (
    !/^\d+(?:\.\d{1,2})?$/.test(priceText) ||
    !Number.isFinite(price) ||
    !Number.isSafeInteger(Math.round(price * 100))
  ) {
    throw new Error(
      'El precio debe ser positivo o cero y tener como máximo dos decimales.',
    )
  }
  const minimum = integerValue(values, 'minimum', 'Mínimo')
  if (minimum < 0) throw new Error('El mínimo no puede ser negativo.')
  return {
    id,
    code,
    name: requiredText(values, 'name', 'Nombre'),
    price,
    minimum,
    supplierId,
    stock: 0,
  }
}
