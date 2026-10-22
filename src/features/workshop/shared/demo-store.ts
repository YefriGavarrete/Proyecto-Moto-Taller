import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { CatalogKey, CatalogRow } from './catalog-types'
import type { WorkOrder } from '../orders/order-data'

export type CatalogState = Record<CatalogKey, CatalogRow[]>
export type DemoContextValue = { records: CatalogState; setRecords: Dispatch<SetStateAction<CatalogState>>; orders: WorkOrder[]; setOrders: Dispatch<SetStateAction<WorkOrder[]>> }
export const DemoContext = createContext<DemoContextValue | null>(null)
export function useDemo() {
  const context = useContext(DemoContext)
  if (!context) throw new Error('Workshop screens need DemoProvider')
  return context
}
