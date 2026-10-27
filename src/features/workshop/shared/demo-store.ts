import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { WorkOrder } from '../orders/order-data'
import type { CatalogAction, CatalogStore } from './catalog-reducer'
import type { CatalogState } from './workshop-model'

export const CatalogContext = createContext<
  (CatalogStore & { dispatch: Dispatch<CatalogAction> }) | null
>(null)
export const RecordsContext = createContext<CatalogState | null>(null)
export const OrdersContext = createContext<{
  orders: WorkOrder[]
  setOrders: Dispatch<SetStateAction<WorkOrder[]>>
} | null>(null)
export function useCatalog() {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('Workshop screens need DemoProvider')
  return context
}
export function useRecords() {
  const context = useContext(RecordsContext)
  if (!context) throw new Error('Workshop screens need DemoProvider')
  return context
}
export function useOrders() {
  const context = useContext(OrdersContext)
  if (!context) throw new Error('Workshop screens need DemoProvider')
  return context
}
