import { CatalogPage } from '../shared/catalog-page'
import { customerConfig } from './customer-config'

export function CustomersPage() {
  return <CatalogPage module="clientes" definition={customerConfig} />
}
