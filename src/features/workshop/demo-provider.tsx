import { useState, type ReactNode } from 'react'
import { catalogs } from './catalog-registry'
import { initialOrders } from './orders/order-data'
import { DemoContext, type CatalogState } from './shared/demo-store'

export function DemoProvider({ children }: { children: ReactNode }) {
  // La demo vive en memoria: sus formularios nunca escriben en Supabase.
  const [records, setRecords] = useState<CatalogState>(() => Object.fromEntries(Object.entries(catalogs).map(([key, value]) => [key, value.rows])) as CatalogState)
  const [orders, setOrders] = useState(initialOrders)
  return <DemoContext.Provider value={{ records, setRecords, orders, setOrders }}>{children}</DemoContext.Provider>
}
