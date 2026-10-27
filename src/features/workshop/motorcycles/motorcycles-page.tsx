import { CatalogPage } from '../shared/catalog-page'
import { motorcycleConfig } from './motorcycle-config'

export function MotorcyclesPage() {
  return <CatalogPage module="motocicletas" definition={motorcycleConfig} />
}
