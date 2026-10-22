import { CatalogPage } from '../shared/catalog-page'
import { supplierConfig, buildSupplierCells } from './supplier-config'

export function SuppliersPage() {
  return <CatalogPage module="proveedores" definition={supplierConfig} buildCells={buildSupplierCells} />
}
