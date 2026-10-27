import {
  money,
  normalizeSearch,
  shortDate,
  type CatalogKey,
  type CatalogRow,
  type SelectOption,
} from './catalog-types.ts'
import type { CatalogState } from './workshop-model.ts'

export function catalogRows(module: CatalogKey, records: CatalogState): CatalogRow[] {
  switch (module) {
    case 'clientes': {
      const counts = new Map<string, number>()
      for (const motorcycle of records.motocicletas)
        counts.set(motorcycle.ownerId, (counts.get(motorcycle.ownerId) ?? 0) + 1)
      return records.clientes.map((item) => ({
        id: item.id,
        cells: [
          item.name,
          item.phone,
          String(counts.get(item.id) ?? 0),
          item.lastVisit ? shortDate(item.lastVisit) : '—',
        ],
      }))
    }
    case 'motocicletas': {
      const owners = new Map(records.clientes.map((item) => [item.id, item.name]))
      return records.motocicletas.map((item) => ({
        id: item.id,
        cells: [
          item.plate,
          `${item.brand} ${item.model}`,
          owners.get(item.ownerId) ?? 'Sin propietario',
          String(item.year),
        ],
      }))
    }
    case 'repuestos':
      return records.repuestos.map((item) => ({
        id: item.id,
        cells: [
          item.code,
          item.name,
          String(item.stock).padStart(2, '0'),
          money(item.price),
        ],
      }))
    case 'proveedores':
      return records.proveedores.map((item) => ({
        id: item.id,
        cells: [item.company, item.contact, item.phone, item.status],
      }))
    case 'inventario': {
      const parts = new Map(records.repuestos.map((item) => [item.id, item.name]))
      return records.inventario.map((item) => ({
        id: item.id,
        cells: [
          shortDate(item.createdAt),
          parts.get(item.partId) ?? 'Sin repuesto',
          item.movement,
          `${item.quantity > 0 ? '+' : ''}${item.quantity}`,
        ],
      }))
    }
  }
}

function distinguishOptions(options: SelectOption[]): SelectOption[] {
  const counts = new Map<string, number>()
  for (const option of options)
    counts.set(option.label, (counts.get(option.label) ?? 0) + 1)
  const positions = new Map<string, number>()
  return options.map((option) => {
    if (counts.get(option.label) === 1) return option
    const position = (positions.get(option.label) ?? 0) + 1
    positions.set(option.label, position)
    return { ...option, label: `${option.label} · Registro ${position}` }
  })
}

export function catalogOptions(
  source: Exclude<CatalogKey, 'inventario'>,
  records: CatalogState,
): SelectOption[] {
  switch (source) {
    case 'clientes':
      return distinguishOptions(
        records.clientes.map((item) => ({
          value: item.id,
          label: `${item.name} · ${item.identity || item.phone}`,
        })),
      )
    case 'motocicletas':
      return records.motocicletas.map((item) => ({
        value: item.id,
        label: `${item.brand} ${item.model} · ${item.plate}`,
      }))
    case 'repuestos':
      return records.repuestos.map((item) => ({
        value: item.id,
        label: `${item.name} · ${item.code}`,
      }))
    case 'proveedores':
      return distinguishOptions(
        records.proveedores.map((item) => ({
          value: item.id,
          label: `${item.company} · ${item.contact} · ${item.phone}`,
        })),
      )
  }
}

export function buildSearchIndex(module: CatalogKey, records: CatalogState) {
  const entities = new Map(records[module].map((item) => [item.id, item]))
  return catalogRows(module, records).map((row) => ({
    ...row,
    searchText: normalizeSearch(
      [...row.cells, ...Object.values(entities.get(row.id) ?? {})].join(' '),
    ),
  }))
}

export function filterSearchIndex<T extends { searchText: string }>(
  rows: T[],
  query: string,
): T[] {
  const normalized = normalizeSearch(query.trim())
  return rows.filter((row) => row.searchText.includes(normalized))
}
