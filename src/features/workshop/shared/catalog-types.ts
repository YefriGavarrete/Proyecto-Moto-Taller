export type CatalogKey = 'clientes' | 'motocicletas' | 'repuestos' | 'proveedores' | 'inventario'
export type FieldDefinition = {
  name: string; label: string; placeholder: string; type?: 'email' | 'tel' | 'number' | 'textarea';
  options?: string[]; source?: 'clientes' | 'motocicletas' | 'repuestos' | 'proveedores'; optional?: boolean; wide?: boolean
}
export type CatalogRow = { id: string; cells: string[] }
export type CatalogDefinition = {
  title: string; action: string; listTitle: string; formTitle: string; columns: string[];
  fields: FieldDefinition[]; note: string; rows: CatalogRow[]
}
export const seedRows = (values: string[][]): CatalogRow[] => values.map((cells, index) => ({ id: String(index), cells }))
export const money = (value: number) => `L ${new Intl.NumberFormat('es-HN', { maximumFractionDigits: 2 }).format(value)}`
export const shortDate = () => new Intl.DateTimeFormat('es-HN', { day: 'numeric', month: 'short', timeZone: 'America/Tegucigalpa' }).format(new Date())
export const normalizeSearch = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')
