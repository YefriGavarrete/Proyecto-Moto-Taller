import { CatalogPage } from '../shared/catalog-page'
import { supplierConfig } from './supplier-config'

export function SuppliersPage() {
  return <CatalogPage module="proveedores" definition={supplierConfig} />
}
