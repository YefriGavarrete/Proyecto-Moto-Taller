import { useRef, useState, type FormEvent } from 'react'
import { Check, Save } from 'lucide-react'
import { useDemo } from './demo-store'
import { normalizeSearch, type CatalogDefinition, type CatalogKey } from './catalog-types'
import { ActionButton, CreateButton, EmptyState, Field, PageHeading, Panel, SearchInput, StatusBadge } from './workshop-ui'

type CatalogPageProps = { module: CatalogKey; definition: CatalogDefinition; buildCells: (values: Record<string, string>) => string[] }
export function CatalogPage({ module, definition, buildCells }: CatalogPageProps) {
  const { records, setRecords } = useDemo()
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const filtered = records[module].filter((row) => normalizeSearch(row.cells.join(' ')).includes(normalizeSearch(query)))
  function focusForm() {
    form.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    form.current?.querySelector<HTMLElement>('input, select, textarea')?.focus({ preventScroll: true })
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')
    const element = event.currentTarget
    const values = Object.fromEntries(Array.from(new FormData(element), ([key, value]) => [key, String(value).trim()]))
    if (definition.fields.some((field) => !field.optional && !values[field.name])) {
      setError('Completa los campos requeridos antes de guardar.')
      return
    }
    const cells = buildCells(values)
    const uniqueField = module === 'clientes' ? 'identity' : module === 'motocicletas' ? 'plate' : module === 'repuestos' ? 'code' : null
    if (uniqueField && records[module].some((row) => normalizeSearch(row.cells[0]) === normalizeSearch(cells[0])) && module !== 'clientes') {
      setError('Ese código o placa ya está registrado. Revisa el campo antes de guardar.')
      return
    }
    setRecords((current) => ({ ...current, [module]: [{ id: crypto.randomUUID(), cells }, ...current[module]] }))
    setQuery('')
    element.reset()
    setMessage('Registro agregado a la demostración. Los cambios se reinician al recargar.')
  }
  return <>
    <PageHeading title={definition.title} action={<CreateButton onClick={focusForm}>{definition.action}</CreateButton>} />
    <div className="ws-catalog-layout">
      <Panel title={definition.listTitle} className="ws-catalog-table">
        <SearchInput value={query} onChange={setQuery} />
        {filtered.length ? <div className="ws-table-wrap"><table className="ws-data-table" role="table"><thead><tr>{definition.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{filtered.map((row) => <tr key={row.id}>{row.cells.map((cell, index) => <td key={index} data-label={definition.columns[index]} className={index === 0 ? 'ws-accent-cell' : ''}>{cell === 'Activo' ? <StatusBadge status={cell} /> : cell}</td>)}</tr>)}</tbody></table></div> : <EmptyState filtered={Boolean(query)} />}
      </Panel>
      <Panel title={definition.formTitle} className="ws-catalog-form">
        <form ref={form} onSubmit={save} className="ws-form">
          <div className="ws-form-grid">{definition.fields.map((field) => <Field key={field.name} field={field} />)}</div>
          <p className="ws-form-note">{definition.note}</p>
          <ActionButton type="submit"><Save size={16} aria-hidden="true" />Guardar registro</ActionButton>
          <p className="ws-form-error" role="alert">{error}</p>
          <p className="ws-feedback" role="status">{message && <><Check size={16} aria-hidden="true" />{message}</>}</p>
        </form>
      </Panel>
    </div>
  </>
}
