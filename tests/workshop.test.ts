import assert from 'node:assert/strict'
import test from 'node:test'
import { createInitialRecords } from '../src/features/workshop/shared/initial-records.ts'
import {
  catalogReducer,
  type CatalogAction,
  type CatalogStore,
} from '../src/features/workshop/shared/catalog-reducer.ts'
import {
  buildSearchIndex,
  catalogOptions,
  catalogRows,
  filterSearchIndex,
} from '../src/features/workshop/shared/catalog-selectors.ts'
import { createWorkOrder } from '../src/features/workshop/orders/order-operations.ts'
import { initialOrders } from '../src/features/workshop/orders/order-data.ts'

const customerValues = {
  name: 'María Rivera',
  identity: '0801-2000-12345',
  phone: '9999-1111',
  email: 'maria@example.test',
  address: 'Colonia de prueba',
}
const partValues = {
  code: 'REP-999',
  name: 'Filtro de aceite',
  price: '190.25',
  minimum: '5',
  supplier: 'supplier-1',
}
const movementValues = {
  part: 'part-1',
  movement: 'Entrada',
  quantity: '2',
  reason: 'Reposición',
  reference: 'NOTA-1',
}
const motorcycleValues = {
  owner: 'customer-1',
  plate: 'HZZ 1234',
  brand: 'Honda',
  model: 'CB125',
  yearColor: '2023 · Negro mate',
}
const fresh = (): CatalogStore => ({ records: createInitialRecords(), feedback: {} })
const action = (
  module: CatalogAction['module'],
  values: CatalogAction['values'],
  id = 'new-record',
): CatalogAction => ({ module, values, id, createdAt: '2026-10-25T12:00:00Z' })

test('customers retain every field and duplicate names remain independently selectable', () => {
  const state = catalogReducer(fresh(), action('clientes', customerValues))
  assert.equal(state.feedback.clientes?.error, '')
  assert.deepEqual(state.records.clientes[0], {
    ...customerValues,
    id: 'new-record',
    lastVisit: null,
  })
  const options = catalogOptions('clientes', state.records).filter((option) =>
    option.label.startsWith('María Rivera'),
  )
  assert.equal(options.length, 2)
  assert.equal(new Set(options.map((option) => option.value)).size, 2)
  assert.equal(new Set(options.map((option) => option.label)).size, 2)
})

test('duplicate identity is rejected even when separators differ; no data is mutated', () => {
  const first = catalogReducer(fresh(), action('clientes', customerValues))
  const next = catalogReducer(
    first,
    action('clientes', { ...customerValues, identity: '0801200012345' }, 'duplicate'),
  )
  assert.match(next.feedback.clientes?.error ?? '', /identidad ya/)
  assert.strictEqual(next.records, first.records)
})

test('suppliers retain contact fields and notes; names do not serve as foreign keys', () => {
  const values = {
    company: 'MotoParts HN',
    contact: 'Ana López',
    phone: '2222-0000',
    email: 'proveedor@example.test',
    notes: 'Entrega por la mañana',
  }
  const state = catalogReducer(fresh(), action('proveedores', values))
  assert.deepEqual(state.records.proveedores[0], {
    ...values,
    id: 'new-record',
    status: 'Activo',
  })
  const parts = catalogReducer(
    state,
    action('repuestos', { ...partValues, supplier: 'new-record' }, 'new-part'),
  )
  assert.equal(parts.records.repuestos[0].supplierId, 'new-record')
})

test('motorcycles retain color and owner ID; customer counts derive from actual motorcycles', () => {
  const state = catalogReducer(fresh(), action('motocicletas', motorcycleValues))
  assert.equal(state.feedback.motocicletas?.error, '')
  assert.deepEqual(state.records.motocicletas[0], {
    id: 'new-record',
    ownerId: 'customer-1',
    plate: 'HZZ 1234',
    brand: 'Honda',
    model: 'CB125',
    year: 2023,
    color: 'Negro mate',
  })
  assert.equal(
    catalogRows('clientes', state.records).find((row) => row.id === 'customer-1')
      ?.cells[2],
    '2',
  )
})

test('motorcycles reject nonexistent owners, repeated plates and incomplete year/color', () => {
  for (const overrides of [
    { owner: 'missing' },
    { plate: 'haa-9843' },
    { yearColor: '2023' },
    { yearColor: '2023 ·' },
  ]) {
    const before = fresh()
    const after = catalogReducer(
      before,
      action('motocicletas', { ...motorcycleValues, ...overrides }),
    )
    assert.ok(after.feedback.motocicletas?.error)
    assert.strictEqual(after.records, before.records)
  }
})

test('parts retain numeric price, minimum and supplier; stock begins at zero', () => {
  const state = catalogReducer(fresh(), action('repuestos', partValues))
  assert.deepEqual(state.records.repuestos[0], {
    id: 'new-record',
    code: 'REP-999',
    name: 'Filtro de aceite',
    price: 190.25,
    minimum: 5,
    supplierId: 'supplier-1',
    stock: 0,
  })
  const matching = catalogOptions('repuestos', state.records).filter((option) =>
    option.label.startsWith('Filtro de aceite'),
  )
  assert.equal(matching.length, 2)
  assert.equal(new Set(matching.map((option) => option.value)).size, 2)
})

test('parts reject duplicate codes, invalid suppliers, invalid prices and minimums', () => {
  for (const overrides of [
    { code: 'rep021' },
    { supplier: 'missing' },
    { price: '-1' },
    { price: 'NaN' },
    { price: 'Infinity' },
    { price: '1.001' },
    { minimum: '-1' },
    { minimum: '1.5' },
  ]) {
    const before = fresh()
    const after = catalogReducer(
      before,
      action('repuestos', { ...partValues, ...overrides }),
    )
    assert.ok(after.feedback.repuestos?.error, JSON.stringify(overrides))
    assert.strictEqual(after.records, before.records)
  }
})

test('inventory entry updates stock and preserves the complete movement in one operation', () => {
  const before = fresh()
  const after = catalogReducer(before, action('inventario', movementValues))
  assert.equal(before.records.repuestos[0].stock, 4)
  assert.equal(after.records.repuestos[0].stock, 6)
  assert.deepEqual(after.records.inventario[0], {
    id: 'new-record',
    partId: 'part-1',
    movement: 'Entrada',
    quantity: 2,
    reason: 'Reposición',
    reference: 'NOTA-1',
    createdAt: '2026-10-25T12:00:00Z',
  })
  assert.strictEqual(after.records.clientes, before.records.clientes)
})

test('inventory rejects zero, fractional or negative entries, missing reasons and invalid references', () => {
  for (const overrides of [
    { quantity: '0' },
    { quantity: '-5' },
    { quantity: '1.5' },
    { quantity: 'NaN' },
    { quantity: 'Infinity' },
    { quantity: '' },
    { reason: ' ' },
    { reference: '' },
    { part: 'missing' },
    { movement: 'Consumo' },
  ]) {
    const before = fresh()
    const after = catalogReducer(
      before,
      action('inventario', { ...movementValues, ...overrides }),
    )
    assert.ok(after.feedback.inventario?.error, JSON.stringify(overrides))
    assert.strictEqual(after.records, before.records)
  }
})

test('adjustments can increase stock or reach zero but never make stock negative', () => {
  let state = fresh()
  state = catalogReducer(
    state,
    action(
      'inventario',
      { ...movementValues, movement: 'Ajuste', quantity: '3' },
      'plus',
    ),
  )
  assert.equal(state.records.repuestos[0].stock, 7)
  state = catalogReducer(
    state,
    action(
      'inventario',
      { ...movementValues, movement: 'Ajuste', quantity: '-7' },
      'zero',
    ),
  )
  assert.equal(state.records.repuestos[0].stock, 0)
  const rejected = catalogReducer(
    state,
    action(
      'inventario',
      { ...movementValues, movement: 'Ajuste', quantity: '-1' },
      'negative',
    ),
  )
  assert.strictEqual(rejected.records, state.records)
  assert.match(rejected.feedback.inventario?.error ?? '', /existencias/)
})

test('queued movements validate against the latest stock, not the form snapshot', () => {
  const first = catalogReducer(
    fresh(),
    action(
      'inventario',
      { ...movementValues, movement: 'Ajuste', quantity: '-3' },
      'first',
    ),
  )
  const second = catalogReducer(
    first,
    action(
      'inventario',
      { ...movementValues, movement: 'Ajuste', quantity: '-3' },
      'second',
    ),
  )
  assert.equal(second.records.repuestos[0].stock, 1)
  assert.strictEqual(second.records, first.records)
  assert.equal(second.records.inventario.filter((item) => item.id === 'second').length, 0)
})

test('stock rejects unsafe integer overflow', () => {
  const before = fresh()
  const after = catalogReducer(
    before,
    action('inventario', {
      ...movementValues,
      quantity: String(Number.MAX_SAFE_INTEGER),
    }),
  )
  assert.strictEqual(after.records, before.records)
  assert.ok(after.feedback.inventario?.error)
})

test('order ownership checks use IDs even for customers with identical names', () => {
  const state = catalogReducer(fresh(), action('clientes', customerValues))
  const values = {
    customer: 'new-record',
    motorcycle: 'motorcycle-1',
    fault: 'Ruido',
    services: 'Revisar',
    mechanic: '',
  }
  assert.throws(() => createWorkOrder(state.records, initialOrders, values), /pertenezca/)
  const order = createWorkOrder(state.records, initialOrders, {
    ...values,
    customer: 'customer-1',
  })
  assert.equal(order.customerId, 'customer-1')
  assert.equal(order.motorcycleId, 'motorcycle-1')
  assert.equal(order.status, 'Recibida')
  assert.equal(order.id, 'OT-1049')
  assert.equal(order.partCost + order.laborCost, 0)
})

test('orders reject missing faults/services and get a usable ID with an empty list', () => {
  const values = {
    customer: 'customer-1',
    motorcycle: 'motorcycle-1',
    fault: 'Ruido',
    services: 'Revisión',
    mechanic: 'Mecánico de turno (demo)',
  }
  for (const field of ['fault', 'services'])
    assert.throws(() =>
      createWorkOrder(createInitialRecords(), [], { ...values, [field]: ' ' }),
    )
  assert.equal(createWorkOrder(createInitialRecords(), [], values).id, 'OT-1049')
})

test('search finds retained identity, email and color and ignores accents and case', () => {
  let state = catalogReducer(fresh(), action('clientes', customerValues))
  const index = buildSearchIndex('clientes', state.records)
  assert.equal(filterSearchIndex(index, '0801-2000-12345')[0].id, 'new-record')
  assert.equal(filterSearchIndex(index, 'MARIA@EXAMPLE.TEST')[0].id, 'new-record')
  assert.equal(filterSearchIndex(index, '  maria  ').length, 2)
  state = catalogReducer(
    state,
    action('motocicletas', motorcycleValues, 'new-motorcycle'),
  )
  assert.equal(
    filterSearchIndex(buildSearchIndex('motocicletas', state.records), 'negro mate')[0]
      .id,
    'new-motorcycle',
  )
})

test('search indexes reflect a new movement and its current stock after rebuilding', () => {
  const before = fresh()
  const oldIndex = buildSearchIndex('repuestos', before.records)
  const after = catalogReducer(before, action('inventario', movementValues))
  assert.equal(oldIndex.find((row) => row.id === 'part-1')?.cells[2], '04')
  assert.equal(
    buildSearchIndex('repuestos', after.records).find((row) => row.id === 'part-1')
      ?.cells[2],
    '06',
  )
  assert.equal(
    filterSearchIndex(buildSearchIndex('inventario', after.records), 'reposicion')[0].id,
    'new-record',
  )
})
