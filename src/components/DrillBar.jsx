import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { rp } from '../analytics.js'
import { AXIS, GRID } from './constants.js'

// Bar horizontal dengan drill-down: klik batang kategori untuk melihat barangnya
export default function DrillBar({ data, path, onDrill, onUp, onReset, color = '#0b3658' }) {
  const level = path.length
  return (
    <>
      <div className="toolbar">
        <button className="btn" onClick={onUp} disabled={!level}>Naik satu level</button>
        <button className="btn" onClick={onReset} disabled={!level}>Reset</button>
        <span className="crumbs">Level <b>{level ? 'Barang' : 'Kategori biaya'}</b>{level ? ` · ${path[0]}` : ''}</span>
      </div>
      {!data.length ? <div className="empty">Tidak ada pengeluaran pada tahun ini.</div> : (
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 4, bottom: 0 }} onClick={e => {
              if (e && e.activeTooltipIndex != null && level === 0) onDrill(data[e.activeTooltipIndex].key)
            }}>
              <CartesianGrid {...GRID} vertical stroke="#dde7ee" horizontal={false} />
              <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} tickFormatter={v => (v / 1e6).toFixed(1) + ' jt'} />
              <YAxis type="category" dataKey="label" width={150} tick={{ ...AXIS, fill: '#486984' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => rp(v)} cursor={{ fill: '#e6f1fa' }} />
              <Bar dataKey="nominal" fill={color} radius={[0, 6, 6, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </>
  )
}
