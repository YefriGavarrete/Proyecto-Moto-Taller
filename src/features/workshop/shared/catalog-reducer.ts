import { createCustomer } from '../customers/customer-operations.ts'
import { createMotorcycle } from '../motorcycles/motorcycle-operations.ts'
import { createPart } from '../parts/part-operations.ts'
import { createSupplier } from '../suppliers/supplier-operations.ts'
import { registerInventoryMovement } from '../inventory/inventory-operations.ts'
import type { CatalogKey } from './catalog-types.ts'
import type { CatalogState, FormValues } from './workshop-model.ts'

export type CatalogAction = {
  module: CatalogKey
  values: FormValues
  id: string
  createdAt: string
}
export type CatalogFeedback = { id: string; error: string }
export type CatalogStore = {
  records: CatalogState
  feedback: Partial<Record<CatalogKey, CatalogFeedback>>
}

function saveRecord(records: CatalogState, action: CatalogAction): CatalogState {
  const { module, values, id, createdAt } = action
  switch (module) {
    case 'clientes':
      return {
        ...records,
        clientes: [createCustomer(records, values, id), ...records.clientes],
      }
    case 'motocicletas':
      return {
        ...records,
        motocicletas: [createMotorcycle(records, values, id), ...records.motocicletas],
      }
    case 'repuestos':
      return {
        ...records,
        repuestos: [createPart(records, values, id), ...records.repuestos],
      }
    case 'proveedores':
      return {
        ...records,
        proveedores: [createSupplier(values, id), ...records.proveedores],
      }
    case 'inventario':
      return registerInventoryMovement(records, values, id, createdAt)
  }
}

export function catalogReducer(state: CatalogStore, action: CatalogAction): CatalogStore {
  try {
    const records = saveRecord(state.records, action)
    return {
      records,
      feedback: { ...state.feedback, [action.module]: { id: action.id, error: '' } },
    }
  } catch (error) {
    return {
      ...state,
      feedback: {
        ...state.feedback,
        [action.module]: {
          id: action.id,
          error:
            error instanceof Error ? error.message : 'No pudimos guardar el registro.',
        },
      },
    }
  }
}
