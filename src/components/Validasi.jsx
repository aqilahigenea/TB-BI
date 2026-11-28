import { angka, rp } from '../analytics.js'

const isHitungan = s => /berat|order|unik|item/.test(s)

export default function Validasi({ rows, sumber }) {
  return (
    <>
      <div className="table-wrap static">
        <table>
          <thead><tr>
            <th className="l">Indikator</th><th>Nilai dashboard</th><th>Nilai query</th><th>Status</th>
          </tr></thead>
          <tbody>
            {rows.map(r => {
              const f = isHitungan(r.indikator.toLowerCase()) ? angka : rp
              return (
                <tr key={r.indikator}>
                  <td className="l">{r.indikator}</td>
                  <td>{f(r.dashboard)}</td>
                  <td>{f(r.query)}</td>
                  <td><span className={`pill ${r.status === 'Sesuai' ? 'ok' : 'bad'}`}>{r.status}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="note">Sumber nilai query: {sumber}. Pembandingan berlaku untuk seluruh data, sehingga filter tahun dan layanan harus diatur ke Semua.</p>
    </>
  )
}
