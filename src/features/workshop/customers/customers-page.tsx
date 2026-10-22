import { CatalogPage } from '../shared/catalog-page'
import { customerConfig, buildCustomerCells } from './customer-config'

export function CustomersPage() {
  return <CatalogPage module="clientes" definition={customerConfig} buildCells={buildCustomerCells} />
}
