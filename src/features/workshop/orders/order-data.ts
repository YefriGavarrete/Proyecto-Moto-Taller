export const statusOptions = ['Recibida', 'Diagnóstico', 'En reparación', 'Lista para entrega'] as const
export type OrderStatus = typeof statusOptions[number]
export type WorkOrder = { id: string; customer: string; motorcycle: string; plate: string; status: OrderStatus; fault: string; services: string; mechanic: string; part: string; partCost: number; labor: string; laborCost: number }
export const initialOrders: WorkOrder[] = [
  { id: 'OT-1048', customer: 'María Rivera', motorcycle: 'Honda CB190R', plate: 'HAA 9843', status: 'En reparación', fault: 'Ruido en transmisión y ajuste general', services: 'Ajuste y revisión', mechanic: '', part: 'Kit de cadena', partCost: 1450, labor: 'Ajuste y revisión', laborCost: 2400 },
  { id: 'OT-1047', customer: 'Luis Pineda', motorcycle: 'Yamaha FZ', plate: 'HAT 1731', status: 'Diagnóstico', fault: '', services: '', mechanic: '', part: '', partCost: 0, labor: '', laborCost: 1200 },
  { id: 'OT-1046', customer: 'Sofía Mejía', motorcycle: 'Suzuki GN125', plate: 'HAM 5128', status: 'Lista para entrega', fault: '', services: '', mechanic: '', part: '', partCost: 0, labor: '', laborCost: 2750 },
  { id: 'OT-1045', customer: 'Carlos Reyes', motorcycle: 'Bajaj Pulsar', plate: 'HBE 1102', status: 'Recibida', fault: '', services: '', mechanic: '', part: '', partCost: 0, labor: '', laborCost: 850 },
]
