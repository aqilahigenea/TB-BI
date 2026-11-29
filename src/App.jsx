import { useEffect, useMemo, useState } from 'react'
import {
  Wallet, ShoppingBag, Scale, Calculator, Users, Banknote, TrendingUp,
  LineChart, Layers, PieChart, CalendarDays, Trophy, Table2, ShieldCheck, Activity,
  AlertTriangle, Lightbulb,
} from 'lucide-react'
import { loadData } from './dataService.js'
import referensi from './data/referensi.json'
import {
  filterTx, kpi, deretTren, perLayanan, perHari, top10, segmenSummary, kgBins,
  ringkasanTahun, pengeluaranDrill, pengeluaran2025, tabelDetail, insights, anomalies, recommendations, validasi, rp, rpSingkat, angka,
} from './analytics.js'
import Hero from './components/Hero.jsx'
import KpiCard from './components/KpiCard.jsx'
import FilterBar from './components/FilterBar.jsx'
import SectionHead from './components/SectionHead.jsx'
import Panel from './components/Panel.jsx'
import DrillLineChart from './components/DrillLineChart.jsx'
import Donut from './components/Donut.jsx'
import BarKolom from './components/BarKolom.jsx'
import HorizontalBar from './components/HorizontalBar.jsx'
import DrillBar from './components/DrillBar.jsx'
import TabelDetail from './components/TabelDetail.jsx'
import TabelTahunan from './components/TabelTahunan.jsx'
import Validasi from './components/Validasi.jsx'

const jt = v => (v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' jt'

function temaAwal() {
  const simpan = localStorage.getItem('tema')
  if (simpan) return simpan
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [tahun, setTahun] = useState('all')
  const [svc, setSvc] = useState('all')
  const [path, setPath] = useState([])
  const [pathExp, setPathExp] = useState([])
  const [tema, setTema] = useState(temaAwal)

  useEffect(() => {
    document.documentElement.dataset.theme = tema
    localStorage.setItem('tema', tema)
  }, [tema])

  useEffect(() => { loadData().then(setData).catch(e => setError(e.message)) }, [])

  const atur = (t, s) => { setTahun(t); setSvc(s); setPath([]); setPathExp([]) }

  const h = useMemo(() => {
    if (!data) return null
    const rows = filterTx(data.tx, tahun, svc)
    const rowsSvc = filterTx(data.tx, 'all', svc)
    const exp25 = pengeluaran2025(data.exp)
    const pend25 = data.tx.filter(t => t[0].startsWith('2025')).reduce((s, t) => s + t[4], 0)
    return {
      jumlah: data.tx.length,
      k: kpi(rows),
      tren: deretTren(rows, path),
      layanan: perLayanan(rows, data.svc),
      segmen: segmenSummary(rows, data.pel),
      hari: perHari(rows),
      kg: kgBins(rows),
      tahunan: ringkasanTahun(rowsSvc),
      top: top10(rows, data.pel),
      kategori: pengeluaranDrill(data.exp, tahun, pathExp),
      detail: tabelDetail(rows, data.pel),
      exp25,
      labaRugi: pend25 - exp25.total,
      insight: insights({ rows, semua: data.tx, tahun, svc, pel: data.pel, exp: data.exp }),
      anomali: anomalies({ rows, semua: data.tx, tahun, exp: data.exp }),
      rekomendasi: recommendations({ rows, semua: data.tx, svc, pel: data.pel, exp: data.exp }),
      validasi: validasi(data.tx, data.exp, data.pel, referensi),
    }
  }, [data, tahun, svc, path, pathExp])

  if (error) return <div className="error">Gagal memuat data: {error}</div>
  if (!data || !h) return <div className="error">Memuat data…</div>

  return (
    <>
      <Hero jumlahOrder={h.jumlah} theme={tema} onToggle={() => setTema(t => t === 'dark' ? 'light' : 'dark')} />

      <main className="wrap">
        <FilterBar tahun={tahun} svc={svc} svcNames={data.svc} onTahun={t => atur(t, svc)} onSvc={s => atur(tahun, s)} onReset={() => atur('all', 'all')} />

        <section className="section">
          <SectionHead icon={Activity} eyebrow="01" title="Ringkasan kinerja" desc="Mengikuti filter tahun dan layanan, kecuali pengeluaran 2025 dan laba-rugi yang selalu untuk 2025." />
          <div className="kpis">
            <KpiCard hero icon={Wallet} label="Pendapatan" value={rp(h.k.pend)} note="Total seluruh transaksi pada filter aktif" />
            <KpiCard icon={ShoppingBag} tone="teal" label="Total order" value={angka(h.k.order)} />
            <KpiCard icon={Scale} tone="teal" label="Total berat" value={`${angka(h.k.kg)} kg`} />
            <KpiCard icon={Calculator} tone="amber" label="Rata-rata per order" value={h.k.order ? rp(h.k.avg) : '–'} />
            <KpiCard icon={Users} tone="violet" label="Pelanggan unik" value={angka(h.k.pelanggan)} />
            <KpiCard icon={Banknote} tone="amber" label="Pengeluaran 2025" value={rp(h.exp25.total)} note={`${h.exp25.item} item belanja`} />
            <KpiCard icon={TrendingUp} tone="teal" label="Laba-rugi indikatif 2025" value={rp(h.labaRugi)} note="Belum termasuk gaji, sewa, dan listrik" />
          </div>
        </section>

        <section className="section">
          <SectionHead icon={Layers} eyebrow="02" title="Temuan utama" desc="Kalimat dihitung otomatis dari data dan berubah mengikuti filter Tahun dan Layanan (setara measure DAX di Power BI)." />
          {!h.insight.length ? (
            <div className="empty">Tidak ada transaksi pada filter ini.</div>
          ) : (
            <div className="panel">
              <div className="table-wrap static">
                <table className="temuan-table">
                  <thead>
                    <tr>
                      <th className="l">Topik</th>
                      <th className="l">Temuan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {h.insight.map((item, i) => (
                      <tr key={i}>
                        <td className="l temuan-topik">{item.topik}</td>
                        <td className="l temuan-isi">{item.temuan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {h.anomali.length > 0 && (
            <div className="anomaly-box">
              <div className="anomaly-head">
                <AlertTriangle size={18} />
                <span>Pola, Tren &amp; Anomali Data</span>
              </div>
              <div className="anomaly-grid">
                {h.anomali.map((a, i) => (
                  <div className="anomaly-item" key={i}>
                    <span className="pill">{a.jenis}</span>
                    <b>{a.judul}</b>
                    <p>{a.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="section">
          <SectionHead icon={LineChart} eyebrow="03" title="Tren dan waktu" desc="Pergerakan pendapatan dari tahun ke tahun, sampai ke tanggal." />
          <div className="grid">
            <Panel span icon={LineChart} title="Tren pendapatan" desc="Klik titik pada grafik untuk turun dari tahun ke kuartal, bulan, lalu tanggal.">
              <DrillLineChart
                data={h.tren}
                path={path}
                onDrill={key => setPath(p => p.length < 3 ? [...p, key] : p)}
                onUp={() => setPath(p => p.slice(0, -1))}
                onReset={() => setPath([])}
              />
            </Panel>
            <Panel icon={Banknote} title="Pendapatan per tahun" desc="Tahun 2022 dan 2026 bersifat parsial.">
              <BarKolom data={h.tahunan} labelKey="tahun" valueKey="pend" name="Pendapatan" color="#4e9ad9" fmt={rp} axisFmt={jt} labelFmt={rpSingkat} />
            </Panel>
            <Panel icon={Table2} title="Ringkasan per tahun" desc="Pertumbuhan hanya dihitung untuk tahun penuh.">
              <TabelTahunan rows={h.tahunan} />
            </Panel>
          </div>
        </section>

        <section className="section">
          <SectionHead icon={PieChart} eyebrow="04" title="Layanan dan pelanggan" desc="Komposisi layanan, jenis pelanggan, serta pola hari dan berat cucian." />
          <div className="grid">
            <Panel icon={PieChart} title="Pendapatan per layanan" desc="Kontribusi Cuci Kiloan dan Express terhadap total pendapatan.">
              <Donut data={h.layanan} />
            </Panel>
            <Panel icon={Users} title="Pelanggan berulang dan sekali datang" desc="Kontribusi pendapatan dari masing-masing segmen.">
              <Donut data={h.segmen} emptyText="Tidak ada pelanggan pada filter ini." />
            </Panel>
            <Panel icon={CalendarDays} title="Hari tersibuk" desc="Jumlah order per hari, dari Senin sampai Minggu.">
              <BarKolom data={h.hari} labelKey="hari" valueKey="order" name="Order" color="#42b3b1" />
            </Panel>
            <Panel icon={Scale} title="Distribusi berat cucian" desc="Jumlah order menurut kisaran berat cucian.">
              <BarKolom data={h.kg} labelKey="label" valueKey="order" name="Order" color="#0b3658" />
            </Panel>
          </div>
        </section>

        <section className="section">
          <SectionHead icon={Trophy} eyebrow="05" title="Pelanggan dan pengeluaran" desc="Pelanggan dengan kontribusi terbesar dan struktur belanja operasional." />
          <div className="grid">
            <Panel icon={Trophy} title="Top 10 pelanggan" desc="Sepuluh pelanggan dengan pendapatan tertinggi pada filter aktif.">
              <HorizontalBar data={h.top} labelKey="nama" valueKey="pendapatan" color="#4e9ad9" tall emptyText="Tidak ada transaksi pada filter ini." />
            </Panel>
            <Panel icon={Banknote} title="Pengeluaran per kategori" desc="Klik batang kategori untuk melihat rincian barang. Data hanya tersedia untuk 2025.">
              <DrillBar data={h.kategori} path={pathExp} onDrill={k => setPathExp([k])} onUp={() => setPathExp([])} onReset={() => setPathExp([])} />
            </Panel>
            <Panel span icon={Table2} title="Rincian pelanggan" desc="Klik judul kolom untuk mengurutkan data.">
              <TabelDetail rows={h.detail} />
            </Panel>
          </div>
        </section>

        <section className="section">
          <SectionHead icon={Lightbulb} eyebrow="06" title="Rekomendasi keputusan" desc="Langkah praktis yang diturunkan langsung dari metrik dan pola data pada filter aktif." />
          {!h.rekomendasi.length ? (
            <div className="empty">Tidak ada data untuk menghasilkan rekomendasi pada filter ini.</div>
          ) : (
            <div className="rec-grid">
              {h.rekomendasi.map((r, i) => (
                <article className="rec-card" key={i}>
                  <span className="pill rec-badge">{r.prioritas}</span>
                  <h3>{r.judul}</h3>
                  <p className="rec-meta"><b>Dasar data:</b> {r.dasar}</p>
                  <p className="rec-action"><b>Tindakan:</b> {r.aksi}</p>
                  <p className="rec-impact"><b>Dampak:</b> {r.dampak}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <SectionHead icon={ShieldCheck} eyebrow="07" title="Pengujian data" desc="Perbandingan angka dashboard dengan hasil query SQL pada database." />
          <div className="grid">
            <Panel span icon={ShieldCheck} title="Validasi dashboard terhadap database" desc="Status Sesuai berarti angka pada dashboard sama dengan hasil query.">
              <Validasi rows={h.validasi} sumber={referensi.sumber} />
            </Panel>
          </div>
        </section>

        <footer>
          <span>Dashboard Dunia Laundry · Business Intelligence</span>
          <span>Sumber data: data mart PostgreSQL db_dunia_laundry_bi</span>
        </footer>
      </main>
    </>
  )
}
