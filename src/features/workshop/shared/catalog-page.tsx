import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Check, Save } from 'lucide-react'
import { useCatalog } from './demo-store'
import type { CatalogDefinition, CatalogKey } from './catalog-types'
import { buildSearchIndex, filterSearchIndex } from './catalog-selectors'
import {
  ActionButton,
  CreateButton,
  EmptyState,
  Field,
  PageHeading,
  Panel,
  SearchInput,
  StatusBadge,
} from './workshop-ui'

type CatalogPageProps = { module: CatalogKey; definition: CatalogDefinition }
export function CatalogPage({ module, definition }: CatalogPageProps) {
  const { records, feedback, dispatch } = useCatalog()
  const [query, setQuery] = useState('')
  const [requestId, setRequestId] = useState('')
  const result = feedback[module]?.id === requestId ? feedback[module] : undefined
  const error = result?.error ?? ''
  const message =
    result && !error
      ? 'Registro agregado a la demostración. Los cambios se reinician al recargar.'
      : ''
  const form = useRef<HTMLFormElement>(null)
  const searchIndex = useMemo(() => buildSearchIndex(module, records), [module, records])
  const filtered = useMemo(
    () => filterSearchIndex(searchIndex, query),
    [searchIndex, query],
  )
  useEffect(() => {
    if (result && !result.error) form.current?.reset()
  }, [result])
  function focusForm() {
    form.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    form.current
      ?.querySelector<HTMLElement>('input, select, textarea')
      ?.focus({ preventScroll: true })
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const element = event.currentTarget
    const values = Object.fromEntries(
      Array.from(new FormData(element), ([key, value]) => [key, String(value).trim()]),
    )
    const id = crypto.randomUUID()
    setRequestId(id)
    dispatch({ module, values, id, createdAt: new Date().toISOString() })
    setQuery('')
  }
  return (
    <>
      <PageHeading
        title={definition.title}
        action={<CreateButton onClick={focusForm}>{definition.action}</CreateButton>}
      />
      <div className="ws-catalog-layout">
        <Panel title={definition.listTitle} className="ws-catalog-table">
          <SearchInput value={query} onChange={setQuery} />
          {filtered.length ? (
            <div className="ws-table-wrap">
              <table className="ws-data-table" role="table">
                <thead>
                  <tr>
                    {definition.columns.map((column) => (
                      <th key={column} scope="col">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr key={row.id}>
                      {row.cells.map((cell, index) => (
                        <td
                          key={index}
                          data-label={definition.columns[index]}
                          className={index === 0 ? 'ws-accent-cell' : ''}
                        >
                          {cell === 'Activo' ? <StatusBadge status={cell} /> : cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState filtered={Boolean(query)} />
          )}
        </Panel>
        <Panel title={definition.formTitle} className="ws-catalog-form">
          <form ref={form} onSubmit={save} className="ws-form">
            <div className="ws-form-grid">
              {definition.fields.map((field) => (
                <Field key={field.name} field={field} />
              ))}
            </div>
            <p className="ws-form-note">{definition.note}</p>
            <ActionButton type="submit">
              <Save size={16} aria-hidden="true" />
              Guardar registro
            </ActionButton>
            <p className="ws-form-error" role="alert">
              {error}
            </p>
            <p className="ws-feedback" role="status">
              {message && (
                <>
                  <Check size={16} aria-hidden="true" />
                  {message}
                </>
              )}
            </p>
          </form>
        </Panel>
      </div>
    </>
  )
}
