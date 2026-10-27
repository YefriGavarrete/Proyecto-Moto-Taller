import { CatalogPage } from '../shared/catalog-page'
import { inventoryConfig } from './inventory-config'

export function InventoryPage() {
  return <CatalogPage module="inventario" definition={inventoryConfig} />
}
