import { useMemo, useState } from 'react'
import { angka, rp } from '../analytics.js'

const KOLOM = [
  { key: 'nama', label: 'Nama pelanggan', text: true },
  { key: 'segmen', label: 'Segmen', text: true },
  { key: 'order', label: 'Total order' },
  { key: 'kg', label: 'Total berat (kg)' },
  { key: 'pendapatan', label: 'Pendapatan' },
]

export default function TabelDetail({ rows }) {
  const [sort, setSort] = useState({ key: 'pendapatan', dir: -1 })
  const data = useMemo(() => [...rows].sort((a, b) => {
    const x = a[sort.key], y = b[sort.key]
    return (typeof x === 'string' ? x.localeCompare(y) : x - y) * sort.dir
  }), [rows, sort])
  const total = data.reduce((s, r) => ({ order: s.order + r.order, kg: s.kg + r.kg, pendapatan: s.pendapatan + r.pendapatan }), { order: 0, kg: 0, pendapatan: 0 })
  const klik = key => setSort(s => ({ key, dir: s.key === key ? -s.dir : -1 }))

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{KOLOM.map(k => (
            <th key={k.key} className={k.text ? 'l' : ''} onClick={() => klik(k.key)}>
              {k.label}{sort.key === k.key ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}
            </th>
          ))}</tr>
        </thead>
        <tbody>
          {data.map(r => (
            <tr key={r.nama}>
              <td className="l">{r.nama}</td>
              <td className="l">{r.segmen}</td>
              <td>{angka(r.order)}</td>
              <td>{angka(r.kg)}</td>
              <td>{rp(r.pendapatan)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="l">Total ({data.length} pelanggan)</td><td></td>
            <td>{angka(total.order)}</td><td>{angka(total.kg)}</td><td>{rp(total.pendapatan)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
