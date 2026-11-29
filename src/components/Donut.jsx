import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'
import { COLORS } from './constants.js'
import { rp, rpSingkat } from '../analytics.js'

export default function Donut({ data, emptyText = 'Tidak ada data.' }) {
  if (!data.length) return <div className="empty">{emptyText}</div>
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={56}
            outerRadius={84}
            paddingAngle={2}
            stroke="none"
            labelLine={{ stroke: '#688dac', strokeWidth: 1 }}
            label={({ value, percent }) => `${rpSingkat(value)} (${(percent * 100).toFixed(0)}%)`}
          >
            {data.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <text x="50%" y="42%" textAnchor="middle" dominantBaseline="central" style={{ fill: 'var(--muted)', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em' }}>
            TOTAL
          </text>
          <text x="50%" y="49%" textAnchor="middle" dominantBaseline="central" style={{ fill: 'var(--ink)', fontSize: 17, fontWeight: 800 }}>
            {rpSingkat(total)}
          </text>
          <Tooltip formatter={v => rp(v)} />
          <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 13, color: '#486984' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
