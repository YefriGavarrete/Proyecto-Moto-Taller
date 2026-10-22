import { CatalogPage } from '../shared/catalog-page'
import { partConfig, buildPartCells } from './part-config'

export function PartsPage() {
  return <CatalogPage module="repuestos" definition={partConfig} buildCells={buildPartCells} />
}
