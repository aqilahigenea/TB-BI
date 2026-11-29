import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LabelList } from 'recharts'
import { AXIS, GRID } from './constants.js'

// Bar vertikal. fmt untuk tooltip, axisFmt untuk label sumbu Y, labelFmt untuk angka di atas batang.
export default function BarKolom({ data, labelKey, valueKey, name, color = '#4e9ad9', fmt = v => v, axisFmt, labelFmt, emptyText = 'Tidak ada data.' }) {
  if (!data.length) return <div className="empty">{emptyText}</div>
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey={labelKey} tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} width={axisFmt ? 84 : 48} tickFormatter={axisFmt} />
          <Tooltip formatter={v => fmt(v)} cursor={{ fill: '#e6f1fa' }} />
          <Bar dataKey={valueKey} name={name} fill={color} radius={[6, 6, 0, 0]} maxBarSize={44}>
            <LabelList dataKey={valueKey} position="top" formatter={labelFmt || (v => v.toLocaleString('id-ID'))} style={{ fill: 'var(--ink)', fontSize: 12, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
