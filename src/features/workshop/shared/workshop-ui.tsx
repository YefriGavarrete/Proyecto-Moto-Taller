import { useId, type ReactNode, type ComponentProps } from 'react'
import { Search, Plus, Inbox, ChevronDown } from 'lucide-react'
import { GlassInput } from '@/components/ui/glass-input'
import { useDemo } from './demo-store'
import type { FieldDefinition } from './catalog-types'

export function PageHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="ws-page-heading"><div><h1 id="page-title">{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}
export function ActionButton({ children, className = '', ...props }: ComponentProps<'button'>) {
  return <button className={`ws-button ${className}`} {...props}>{children}</button>
}
export function CreateButton({ children, ...props }: ComponentProps<'button'>) {
  return <ActionButton {...props}><Plus size={17} aria-hidden="true" />{children}</ActionButton>
}
export function Panel({ title, children, action, className = '' }: { title: string; children: ReactNode; action?: ReactNode; className?: string }) {
  const id = useId()
  return <section className={`ws-panel ${className}`} aria-labelledby={id}><div className="ws-panel-heading"><h2 id={id}>{title}</h2>{action}</div>{children}</section>
}
export function StatusBadge({ status }: { status: string }) {
  return <span className={`ws-badge ${status === 'Lista para entrega' || status === 'Activo' ? 'ws-badge-green' : ''}`}><span aria-hidden="true" />{status}</span>
}
export function SearchInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <label className="ws-search"><Search size={17} aria-hidden="true" /><span className="ws-sr-only">Buscar registros</span><input type="search" placeholder="Buscar por nombre, código o identificación" value={value} onChange={(event) => onChange(event.target.value)} /></label>
}
export function EmptyState({ filtered = false }: { filtered?: boolean }) {
  return <div className="ws-empty" role="status"><Inbox size={28} aria-hidden="true" /><strong>{filtered ? 'No encontramos coincidencias' : 'No hay registros todavía'}</strong><p>{filtered ? 'Prueba con otro nombre o código.' : 'Completa el formulario para agregar el primero.'}</p></div>
}
export function Field({ field, options, value, onChange }: { field: FieldDefinition; options?: string[]; value?: string; onChange?: (value: string) => void }) {
  const id = useId()
  const { records } = useDemo()
  const choices = options ?? field.options ?? (field.source ? records[field.source].map((row) => row.cells[field.source === 'repuestos' || field.source === 'motocicletas' ? 1 : 0]) : undefined)
  const controlled = onChange ? { value: value ?? '', onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => onChange(event.target.value) } : {}
  const required = !field.optional
  return <div className={field.wide ? 'ws-field-wide' : undefined}>
    {choices ? <div className="field-group"><label htmlFor={id} className="field-label">{field.label}</label><div className="ws-select-shell"><select id={id} name={field.name} required={required} defaultValue={onChange ? undefined : ''} {...controlled}><option value="" disabled>{field.placeholder}</option>{[...new Set(choices)].map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></div></div>
      : field.type === 'textarea' ? <div className="field-group"><label htmlFor={id} className="field-label">{field.label}</label><textarea id={id} name={field.name} placeholder={field.placeholder} required={required} rows={4} {...controlled} /></div>
      : <GlassInput name={field.name} label={field.label} placeholder={field.placeholder} type={field.type ?? 'text'} required={required} min={field.type === 'number' && field.name !== 'quantity' ? 0 : undefined} step={field.name === 'price' ? '0.01' : field.type === 'number' ? '1' : undefined} {...controlled} />}
  </div>
}
