import { customerConfig } from './customers/customer-config'
import { motorcycleConfig } from './motorcycles/motorcycle-config'
import { partConfig } from './parts/part-config'
import { supplierConfig } from './suppliers/supplier-config'
import { inventoryConfig } from './inventory/inventory-config'

export const catalogs = {
  clientes: customerConfig,
  motocicletas: motorcycleConfig,
  repuestos: partConfig,
  proveedores: supplierConfig,
  inventario: inventoryConfig,
}
