import { CatalogPage } from '../shared/catalog-page'
import { inventoryConfig, buildInventoryCells } from './inventory-config'

export function InventoryPage() {
  return <CatalogPage module="inventario" definition={inventoryConfig} buildCells={buildInventoryCells} />
}
