import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { rp } from '../analytics.js'
import { AXIS, GRID } from './constants.js'

// Bar horizontal untuk peringkat (Top 10 pelanggan)
export default function HorizontalBar({ data, labelKey, valueKey, color = '#2563eb', tall = false, emptyText = 'Tidak ada data.' }) {
  if (!data.length) return <div className="empty">{emptyText}</div>
  return (
    <div className={`chart ${tall ? 'tall' : ''}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 4, bottom: 0 }}>
          <CartesianGrid {...GRID} vertical stroke="#f1f5f9" horizontal={false} />
          <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} tickFormatter={v => (v / 1e6).toFixed(1) + ' jt'} />
          <YAxis type="category" dataKey={labelKey} width={150} tick={{ ...AXIS, fill: '#334155' }} axisLine={false} tickLine={false} />
          <Tooltip formatter={v => rp(v)} cursor={{ fill: '#f1f5f9' }} />
          <Bar dataKey={valueKey} fill={color} radius={[0, 6, 6, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
