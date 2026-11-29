import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, LabelList } from 'recharts'
import { LEVEL_NAMA, labelKunci, rp, rpSingkat } from '../analytics.js'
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
          <LineChart data={data} margin={{ top: 28, right: 28, left: 8, bottom: 8 }} onClick={e => {
            if (e && e.activeTooltipIndex != null && level < 3) onDrill(data[e.activeTooltipIndex].kunci)
          }}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
            <YAxis tick={AXIS} axisLine={false} tickLine={false} width={84} tickFormatter={v => (v / 1e6).toFixed(0) + ' jt'} />
            <Tooltip formatter={v => rp(v)} cursor={{ stroke: '#c8d8e4' }} />
            <Line type="monotone" dataKey="pendapatan" name="Pendapatan" stroke="#4e9ad9" strokeWidth={2.5} dot={{ r: 3.5, fill: '#4e9ad9' }} activeDot={{ r: 6 }}>
              {data.length <= 15 && (
                <LabelList dataKey="pendapatan" position="top" offset={10} formatter={rpSingkat} style={{ fill: 'var(--ink)', fontSize: 11.5, fontWeight: 600 }} />
              )}
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}
