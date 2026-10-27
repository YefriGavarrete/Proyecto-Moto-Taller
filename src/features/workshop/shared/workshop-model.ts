export type Customer = {
  id: string
  name: string
  identity: string
  phone: string
  email: string
  address: string
  lastVisit: string | null
}
export type Motorcycle = {
  id: string
  ownerId: string
  plate: string
  brand: string
  model: string
  year: number
  color: string
}
export type Supplier = {
  id: string
  company: string
  contact: string
  phone: string
  email: string
  notes: string
  status: 'Activo'
}
export type Part = {
  id: string
  code: string
  name: string
  price: number
  minimum: number | null
  supplierId: string | null
  stock: number
}
export type InventoryMovement = {
  id: string
  partId: string
  movement: 'Entrada' | 'Ajuste' | 'Consumo'
  quantity: number
  reason: string
  reference: string
  createdAt: string
}
export type CatalogState = {
  clientes: Customer[]
  motocicletas: Motorcycle[]
  repuestos: Part[]
  proveedores: Supplier[]
  inventario: InventoryMovement[]
}
export type FormValues = Record<string, string>

export function requiredText(values: FormValues, key: string, label: string) {
  const value = values[key]?.trim()
  if (!value) throw new Error(`Completa el campo ${label}.`)
  return value
}

export function optionalText(values: FormValues, key: string) {
  return values[key]?.trim() ?? ''
}

export function emailValue(values: FormValues) {
  const email = optionalText(values, 'email')
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error('Escribe un correo electrónico válido.')
  return email
}

export function integerValue(values: FormValues, key: string, label: string) {
  const value = Number(requiredText(values, key, label))
  if (!Number.isSafeInteger(value))
    throw new Error(`${label} debe ser un número entero válido.`)
  return value
}

// Identidad, placa y código se comparan sin separadores de presentación.
export const identifierKey = (value: string) =>
  value.trim().toUpperCase().replace(/[\s-]/g, '')
