import { useState } from 'react'
import { Download } from 'lucide-react'
import { ActionButton, PageHeading, Panel } from '../shared/workshop-ui'
import { money } from '../shared/catalog-types'

// Las cifras mensuales pertenecen al boceto; no se presentan como datos de producción.
const october = { received: 42, closed: 35, parts: 48600, labor: 61400, weeks: [8, 11, 9, 7] }
export function ReportsPage() {
  const [month, setMonth] = useState('2026-10')
  const data = month === '2026-10' ? october : null
  const monthLabel = new Intl.DateTimeFormat('es-HN', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month || '2026-10'}-01T12:00:00Z`))
  function exportReport() {
    if (!data) return
    const content = ['Concepto,Valor', `Mes,${month}`, `Órdenes recibidas,${data.received}`, `Órdenes cerradas,${data.closed}`, `Repuestos (HNL),${data.parts}`, `Mano de obra (HNL),${data.labor}`, `Cargos totales (HNL),${data.parts + data.labor}`].join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `reporte-taller-${month}-demo.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <>
    <PageHeading title="Reporte mensual" action={<ActionButton onClick={exportReport} disabled={!data}><Download size={17} aria-hidden="true" />Exportar</ActionButton>} />
    <Panel title={monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)} className="ws-report-panel" action={<label className="ws-month-filter"><span>Filtrar por mes</span><input type="month" aria-label="Filtrar por mes" value={month} onChange={(event) => event.target.value && setMonth(event.target.value)} /></label>}>
      <p className="ws-muted">Cifras ilustrativas en HNL</p>
      {data ? <><dl className="ws-report-metrics">{[['Órdenes recibidas', String(data.received)], ['Órdenes cerradas', String(data.closed)], ['Repuestos', money(data.parts)], ['Mano de obra', money(data.labor)], ['Cargos totales', money(data.parts + data.labor)]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><div className="ws-report-chart"><h3>Órdenes procesadas por semana</h3><div className="ws-bars" role="img" aria-label={data.weeks.map((value, index) => `Semana ${index + 1}: ${value} órdenes`).join('; ')}>{data.weeks.map((value, index) => <div className="ws-bar-column" key={index}><span>{value}</span><div className="ws-bar" style={{ height: `${value / 11 * 100}%` }} /><small>Semana {index + 1}</small></div>)}</div></div><p className="ws-form-note">El reporte separa repuestos y mano de obra para revisar los cargos.</p></> : <div className="ws-empty" role="status"><strong>No hay cifras de demostración para este mes</strong><p>Selecciona octubre de 2026 para consultar el reporte del canvas.</p></div>}
    </Panel>
  </>
}
