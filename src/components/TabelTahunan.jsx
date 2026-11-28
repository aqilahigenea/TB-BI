import { angka, rp } from '../analytics.js'

export default function TabelTahunan({ rows }) {
  const pct = g => g == null ? '–' : (g > 0 ? '+' : '') + (g * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%'
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>
          <th className="l">Tahun</th><th>Order</th><th>Pendapatan</th><th>Rata-rata order</th><th>Pertumbuhan</th>
        </tr></thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.tahun}>
              <td className="l">{r.tahun}{r.parsial && <span style={{ color: '#64748b' }}> · parsial</span>}</td>
              <td>{angka(r.order)}</td>
              <td>{rp(r.pend)}</td>
              <td>{rp(r.avg)}</td>
              <td>{pct(r.growth)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
