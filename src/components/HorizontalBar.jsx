import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LabelList } from 'recharts'
import { rp, rpSingkat } from '../analytics.js'
import { AXIS, GRID } from './constants.js'

// Bar horizontal untuk peringkat (Top 10 pelanggan)
export default function HorizontalBar({ data, labelKey, valueKey, color = '#4e9ad9', tall = false, emptyText = 'Tidak ada data.' }) {
  if (!data.length) return <div className="empty">{emptyText}</div>
  return (
    <div className={`chart ${tall ? 'tall' : ''}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 72, left: 4, bottom: 0 }}>
          <CartesianGrid {...GRID} vertical stroke="#dde7ee" horizontal={false} />
          <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} tickFormatter={v => (v / 1e6).toFixed(1) + ' jt'} />
          <YAxis type="category" dataKey={labelKey} width={150} tick={{ ...AXIS, fill: '#486984' }} axisLine={false} tickLine={false} />
          <Tooltip formatter={v => rp(v)} cursor={{ fill: '#e6f1fa' }} />
          <Bar dataKey={valueKey} fill={color} radius={[0, 6, 6, 0]} barSize={18}>
            <LabelList dataKey={valueKey} position="right" formatter={rpSingkat} style={{ fill: 'var(--ink)', fontSize: 11.5, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
