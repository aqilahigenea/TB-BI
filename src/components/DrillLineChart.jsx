import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { LEVEL_NAMA, labelKunci, rp } from '../analytics.js'
import { AXIS, GRID } from './constants.js'

// Tren pendapatan dengan drill-down: klik titik untuk turun ke level berikutnya
export default function DrillLineChart({ data, path, onDrill, onUp, onReset }) {
  const level = path.length
  const jejak = path.map((k, i) => labelKunci(k, i)).join(' / ')
  return (
    <>
      <div className="toolbar">
        <button className="btn" onClick={onUp} disabled={!level}>Naik satu level</button>
        <button className="btn" onClick={onReset} disabled={!level}>Reset</button>
        <span className="crumbs">Level <b>{LEVEL_NAMA[level]}</b>{jejak && ` · ${jejak}`}</span>
      </div>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 8 }} onClick={e => {
            if (e && e.activeTooltipIndex != null && level < 3) onDrill(data[e.activeTooltipIndex].kunci)
          }}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
            <YAxis tick={AXIS} axisLine={false} tickLine={false} width={84} tickFormatter={v => (v / 1e6).toFixed(0) + ' jt'} />
            <Tooltip formatter={v => rp(v)} cursor={{ stroke: '#cbd5e1' }} />
            <Line type="monotone" dataKey="pendapatan" name="Pendapatan" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3, fill: '#2563eb' }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}
