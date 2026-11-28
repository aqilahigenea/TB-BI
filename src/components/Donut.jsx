import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'
import { COLORS } from './constants.js'
import { rp } from '../analytics.js'

export default function Donut({ data, emptyText = 'Tidak ada data.' }) {
  if (!data.length) return <div className="empty">{emptyText}</div>
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={96} paddingAngle={2} stroke="none">
            {data.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={v => rp(v)} />
          <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 13, color: '#334155' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
