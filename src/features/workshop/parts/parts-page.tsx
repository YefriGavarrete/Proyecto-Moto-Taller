import { CatalogPage } from '../shared/catalog-page'
import { partConfig } from './part-config'

export function PartsPage() {
  return <CatalogPage module="repuestos" definition={partConfig} />
}
