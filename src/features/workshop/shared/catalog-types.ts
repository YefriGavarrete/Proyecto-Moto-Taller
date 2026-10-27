export type CatalogKey =
  | 'clientes'
  | 'motocicletas'
  | 'repuestos'
  | 'proveedores'
  | 'inventario'
export type FieldDefinition = {
  name: string
  label: string
  placeholder: string
  type?: 'email' | 'tel' | 'number' | 'textarea'
  options?: string[]
  source?: 'clientes' | 'motocicletas' | 'repuestos' | 'proveedores'
  optional?: boolean
  wide?: boolean
}
export type CatalogRow = { id: string; cells: string[] }
export type CatalogDefinition = {
  title: string
  action: string
  listTitle: string
  formTitle: string
  columns: string[]
  fields: FieldDefinition[]
  note: string
}
export type SelectOption = { value: string; label: string }
const currencyFormatter = new Intl.NumberFormat('es-HN', { maximumFractionDigits: 2 })
const dateFormatter = new Intl.DateTimeFormat('es-HN', {
  day: 'numeric',
  month: 'short',
  timeZone: 'America/Tegucigalpa',
})
export const money = (value: number) => `L ${currencyFormatter.format(value)}`
export const shortDate = (value: string) => dateFormatter.format(new Date(value))
export const normalizeSearch = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
