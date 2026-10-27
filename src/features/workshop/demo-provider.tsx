import { useMemo, useReducer, useState, type ReactNode } from 'react'
import { initialOrders } from './orders/order-data'
import { CatalogContext, OrdersContext, RecordsContext } from './shared/demo-store'
import { catalogReducer } from './shared/catalog-reducer'
import { createInitialRecords } from './shared/initial-records'

export function DemoProvider({ children }: { children: ReactNode }) {
  // La demo vive en memoria: sus formularios nunca escriben en Supabase.
  const [catalog, dispatch] = useReducer(catalogReducer, undefined, () => ({
    records: createInitialRecords(),
    feedback: {},
  }))
  const [orders, setOrders] = useState(initialOrders)
  const catalogValue = useMemo(() => ({ ...catalog, dispatch }), [catalog])
  const ordersValue = useMemo(() => ({ orders, setOrders }), [orders])
  return (
    <CatalogContext.Provider value={catalogValue}>
      <RecordsContext.Provider value={catalog.records}>
        <OrdersContext.Provider value={ordersValue}>{children}</OrdersContext.Provider>
      </RecordsContext.Provider>
    </CatalogContext.Provider>
  )
}
