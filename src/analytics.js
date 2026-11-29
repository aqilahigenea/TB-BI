// Fungsi perhitungan KPI, agregasi, dan hierarki waktu (tahun > kuartal > bulan > tanggal)
export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
export const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const LEVEL_NAMA = ['Tahun', 'Kuartal', 'Bulan', 'Tanggal']

export const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID')
export const rpSingkat = n => {
  const abs = Math.abs(n)
  if (abs >= 1e6) return 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt'
  if (abs >= 1e3) return 'Rp ' + (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' rb'
  return rp(n)
}
export const angka = n => Math.round(n).toLocaleString('id-ID')
export const tahunOf = d => Number(d.slice(0, 4))
const kuartalOf = d => 'Q' + (Math.floor((Number(d.slice(5, 7)) - 1) / 3) + 1)
const hariIdx = d => (new Date(d + 'T00:00:00').getDay() + 6) % 7

// Kunci setiap level: 0 tahun, 1 kuartal, 2 bulan (yyyy-mm), 3 tanggal
export function kunci(t, level) {
  if (level === 0) return String(tahunOf(t[0]))
  if (level === 1) return kuartalOf(t[0])
  if (level === 2) return t[0].slice(0, 7)
  return t[0]
}
export function labelKunci(k, level) {
  if (level < 2) return k
  if (level === 2) return BULAN[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(0, 4)
  return k.slice(8, 10) + ' ' + BULAN[Number(k.slice(5, 7)) - 1]
}

export function filterTx(tx, tahun, svc) {
  return tx.filter(t => (tahun === 'all' || tahunOf(t[0]) === tahun) && (svc === 'all' || t[1] === svc))
}

export function kpi(rows) {
  const pend = rows.reduce((s, t) => s + t[4], 0)
  const kg = rows.reduce((s, t) => s + t[3], 0)
  return {
    pend, order: rows.length, kg,
    avg: rows.length ? pend / rows.length : 0,
    pelanggan: new Set(rows.map(t => t[2])).size,
  }
}

// Deret tren untuk level drill saat ini
export function deretTren(rows, path) {
  const level = path.length
  const map = {}
  rows.forEach(t => {
    if (!path.every((k, i) => kunci(t, i) === k)) return
    const k = kunci(t, level)
    map[k] = (map[k] || 0) + t[4]
  })
  return Object.keys(map).sort().map(k => ({ kunci: k, label: labelKunci(k, level), pendapatan: map[k] }))
}

export function perLayanan(rows, svcNames) {
  return svcNames.map((nama, i) => ({ name: nama, value: rows.filter(t => t[1] === i).reduce((s, t) => s + t[4], 0) }))
}

export function perHari(rows) {
  const arr = HARI.map(h => ({ hari: h, order: 0 }))
  rows.forEach(t => { arr[hariIdx(t[0])].order++ })
  return arr
}

export function top10(rows, pel) {
  const map = {}
  rows.forEach(t => { map[t[2]] = (map[t[2]] || 0) + t[4] })
  return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10)
    .map(([i, v]) => ({ nama: pel[i][0], pendapatan: v }))
}

// Pengeluaran hanya tercatat untuk 2025; filter tahun tetap berlaku
export function pengeluaranKategori(exp, tahun) {
  const map = {}
  exp.filter(e => tahun === 'all' || tahunOf(e[0]) === tahun)
    .forEach(e => { map[e[1]] = (map[e[1]] || 0) + e[3] })
  return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([kategori, nominal]) => ({ kategori, nominal }))
}

export function pengeluaran2025(exp) {
  const rows = exp.filter(e => tahunOf(e[0]) === 2025)
  return { total: rows.reduce((s, e) => s + e[3], 0), item: rows.length }
}

export function tabelDetail(rows, pel) {
  const map = {}
  rows.forEach(t => {
    const a = map[t[2]] || (map[t[2]] = { nama: pel[t[2]][0], segmen: pel[t[2]][1], order: 0, kg: 0, pendapatan: 0 })
    a.order++; a.kg += t[3]; a.pendapatan += t[4]
  })
  return Object.values(map)
}

// ===== Analisis tambahan =====
const pct = (x, tanda = false) => (tanda && x > 0 ? '+' : '') + (x * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%'

export function ringkasanTahun(rows) {
  const map = {}
  rows.forEach(t => {
    const y = tahunOf(t[0])
    const a = map[y] || (map[y] = { tahun: y, order: 0, pend: 0, kg: 0 })
    a.order++; a.pend += t[4]; a.kg += t[3]
  })
  const yrs = Object.values(map).sort((a, b) => a.tahun - b.tahun)
  const parsial = y => y === 2022 || y === 2026
  return yrs.map((r, i) => ({
    ...r,
    avg: r.pend / r.order,
    parsial: parsial(r.tahun),
    growth: i && !parsial(r.tahun) && !parsial(yrs[i - 1].tahun) ? r.pend / yrs[i - 1].pend - 1 : null,
  }))
}

export function kgBins(rows) {
  const bins = [['< 5 kg', 0, 5], ['5–10 kg', 5, 10], ['10–20 kg', 10, 20], ['20–50 kg', 20, 50], ['≥ 50 kg', 50, Infinity]]
  return bins.map(([label, min, max]) => ({ label, order: rows.filter(t => t[3] >= min && t[3] < max).length }))
}

export function segmenSummary(rows, pel) {
  const map = {}
  rows.forEach(t => {
    const s = pel[t[2]][1]
    const a = map[s] || (map[s] = { name: s, value: 0, order: 0 })
    a.value += t[4]; a.order++
  })
  return Object.values(map)
}

export function itemTerbesar(exp, tahun, n = 8) {
  const map = {}
  exp.filter(e => tahun === 'all' || tahunOf(e[0]) === tahun)
    .forEach(e => { map[e[2]] = (map[e[2]] || 0) + e[3] })
  return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, n).map(([nama, nominal]) => ({ nama, nominal }))
}

// Insight otomatis: kalimat dihitung ulang setiap kali filter berubah
export function insights({ rows, semua, tahun, svc, pel, exp }) {
  if (!rows.length) return []
  const out = []
  const k = kpi(rows)
  out.push({
    topik: 'Ringkasan',
    temuan: `Pendapatan ${rp(k.pend)} dari ${angka(k.order)} order. Rata-rata nilai per order ${rp(k.avg)} dengan total ${angka(k.kg)} kg cucian.`,
  })

  if (svc === 'all') {
    const ex = rows.filter(t => t[1] === 1)
    const exOrd = ex.length / rows.length
    const exPend = k.pend ? ex.reduce((s, t) => s + t[4], 0) / k.pend : 0
    out.push({
      topik: 'Layanan Express',
      temuan: `Layanan Express hanya ${pct(exOrd)} dari total order, tetapi menyumbang ${pct(exPend)} pendapatan. Ini menunjukkan nilai per order Express jauh lebih besar.`,
    })
  }

  const hari = [...perHari(rows)].sort((a, b) => b.order - a.order)
  const tersibuk = hari[0], tersepi = hari[hari.length - 1]
  const selisihHari = tersepi.order ? pct(tersibuk.order / tersepi.order - 1) : '0%'
  out.push({
    topik: 'Hari tersibuk',
    temuan: `Hari tersibuk adalah ${tersibuk.hari} (${angka(tersibuk.order)} order) dan paling sepi ${tersepi.hari} (${angka(tersepi.order)} order). Selisih ${selisihHari} menunjukkan beban kerja relatif merata sepanjang minggu.`,
  })

  const wkd = rows.filter(t => hariIdx(t[0]) >= 5).length / rows.length
  out.push({
    topik: 'Akhir pekan',
    temuan: `Akhir pekan (Sabtu dan Minggu) menyumbang ${pct(wkd)} order.`,
  })

  const top = top10(rows, pel)
  const share = k.pend ? top.reduce((s, x) => s + x.pendapatan, 0) / k.pend : 0
  out.push({
    topik: 'Top 10 pelanggan',
    temuan: `Sepuluh pelanggan teratas menyumbang ${pct(share)} pendapatan. ${share < 0.3 ? 'Usaha tidak bergantung pada satu atau dua pelanggan besar.' : 'Ketergantungan pada pelanggan utama cukup tinggi.'}`,
  })

  const ber = segmenSummary(rows, pel).find(s => s.name === 'Berulang')
  if (ber) {
    out.push({
      topik: 'Pelanggan berulang',
      temuan: `Pelanggan berulang menyumbang ${pct(k.pend ? ber.value / k.pend : 0)} pendapatan. Ini menunjukkan basis pelanggan yang loyal.`,
    })
  }

  if (tahun === 'all') {
    const full = ringkasanTahun(semua).filter(y => !y.parsial)
    if (full.length >= 2) {
      const a = full[full.length - 2], b = full[full.length - 1]
      const g = b.pend / a.pend - 1
      out.push({
        topik: 'Pertumbuhan tahunan',
        temuan: `Pendapatan ${b.tahun} sebesar ${rp(b.pend)}, dibanding ${a.tahun} sebesar ${rp(a.pend)} (${pct(g, true)}). ${Math.abs(g) < 0.05 ? 'Perubahan kecil, sehingga pendapatan relatif stabil dari tahun ke tahun.' : g > 0 ? 'Pendapatan tumbuh cukup berarti.' : 'Pendapatan menurun dibanding tahun sebelumnya.'}`,
      })
    }
  }

  const exp25 = pengeluaran2025(exp)
  const pend25 = semua.filter(t => tahunOf(t[0]) === 2025).reduce((s, t) => s + t[4], 0)
  const lainnya = pengeluaranKategori(exp, 2025).find(x => x.kategori === 'Lainnya')
  out.push({
    topik: 'Pengeluaran 2025',
    temuan: `Pengeluaran 2025 tercatat ${rp(exp25.total)} (${exp25.item} item). Kategori Lainnya menyumbang ${pct(lainnya && exp25.total ? lainnya.nominal / exp25.total : 0)} dari belanja ini.`,
  })
  out.push({
    topik: 'Laba-rugi 2025',
    temuan: `Laba-rugi indikatif 2025 (pendapatan dikurangi belanja tercatat) adalah ${rp(pend25 - exp25.total)}. Angka ini kemungkinan terlalu tinggi karena gaji, sewa, dan listrik belum tercatat.`,
  })
  return out
}

export function anomalies({ rows, semua, tahun, exp }) {
  if (!rows.length) return []
  const items = []

  // Tren tahunan penuh
  if (tahun === 'all') {
    const full = ringkasanTahun(semua).filter(y => !y.parsial)
    if (full.length >= 2) {
      const a = full[full.length - 2], b = full[full.length - 1]
      const g = b.pend / a.pend - 1
      items.push({
        jenis: 'Tren Tahunan',
        judul: `Pertumbuhan ${a.tahun} → ${b.tahun}: ${pct(g, true)}`,
        detail: `Pendapatan tahun penuh ${b.tahun} (${rp(b.pend)}) dibanding ${a.tahun} (${rp(a.pend)}) ${Math.abs(g) < 0.05 ? 'relatif stabil' : g > 0 ? 'mengalami pertumbuhan' : 'mengalami penurunan'}.`,
      })
    }
  }

  // Lonjakan & penurunan bulanan pada filter aktif
  const byMonth = {}
  for (const t of rows) {
    const ym = t[0].slice(0, 7)
    byMonth[ym] = (byMonth[ym] || 0) + t[4]
  }
  const months = Object.entries(byMonth).sort((a, b) => b[1] - a[1])
  if (months.length >= 2) {
    const [maxM, maxV] = months[0]
    const [minM, minV] = months[months.length - 1]
    items.push({
      jenis: 'Pola Bulanan',
      judul: `Puncak di ${labelKunci(maxM, 2)} (${rpSingkat(maxV)})`,
      detail: `Pendapatan bulanan tertinggi terjadi pada ${labelKunci(maxM, 2)} (${rp(maxV)}) dan terendah pada ${labelKunci(minM, 2)} (${rp(minV)}).`,
    })
  }

  // Anomali cakupan data transaksi
  items.push({
    jenis: 'Anomali Cakupan Waktu',
    judul: 'Data 2022 & 2026 bersifat parsial',
    detail: 'Data tahun 2022 hanya mencakup Nov–Des dan tahun 2026 hanya sampai 27 Mar, sehingga tidak dapat dibandingkan langsung sebagai tahun penuh.',
  })

  // Anomali data pengeluaran
  const exp25 = pengeluaran2025(exp)
  items.push({
    jenis: 'Anomali Biaya Operasional',
    judul: 'Pengeluaran hanya tercatat di 2025',
    detail: `Sebanyak ${exp25.item} item pengeluaran (${rp(exp25.total)}) hanya tersedia untuk 2025 dan belum mencakup gaji, sewa, serta listrik.`,
  })

  return items
}

export function recommendations({ rows, semua, svc, pel, exp }) {
  if (!rows.length) return []
  const k = kpi(rows)
  const hari = [...perHari(rows)].sort((a, b) => b.order - a.order)
  const tersepi = hari[hari.length - 1]
  const ber = segmenSummary(rows, pel).find(s => s.name === 'Berulang')
  const berShare = ber && k.pend ? ber.value / k.pend : 0
  const exp25 = pengeluaran2025(exp)
  const lainnya = pengeluaranKategori(exp, 2025).find(x => x.kategori === 'Lainnya')
  const pctLainnya = exp25.total && lainnya ? lainnya.nominal / exp25.total : 0

  const recs = []
  if (svc === 'all') {
    const ex = rows.filter(t => t[1] === 1)
    const exOrd = ex.length / rows.length
    const exPend = k.pend ? ex.reduce((s, t) => s + t[4], 0) / k.pend : 0
    recs.push({
      prioritas: 'Prioritas Tinggi',
      judul: 'Dorong Upselling Layanan Express',
      dasar: `Express hanya ${pct(exOrd)} order, tapi menyumbang ${pct(exPend)} pendapatan.`,
      aksi: 'Tawarkan upgrade paket Express saat penerimaan cucian di kasir atau via WhatsApp untuk pelanggan prioritas.',
      dampak: 'Meningkatkan rata-rata nilai per order tanpa harus menambah kapasitas mesin.',
    })
  }

  recs.push({
    prioritas: 'Operasional',
    judul: `Optimalkan Hari Sepi (${tersepi.hari})`,
    dasar: `${tersepi.hari} mencatat order terendah (${angka(tersepi.order)} order) dibanding hari tersibuk ${hari[0].hari} (${angka(hari[0].order)} order).`,
    aksi: `Jalankan promo khusus hari ${tersepi.hari} (misal diskon 10% atau gratis antar-jemput radius dekat).`,
    dampak: 'Meratakan beban kerja mingguan dan memanfaatkan kapasitas mesin yang menganggur.',
  })

  recs.push({
    prioritas: 'Retensi Pelanggan',
    judul: 'Program Loyalitas Pelanggan Berulang',
    dasar: `Pelanggan berulang berkontribusi ${pct(berShare)} dari total pendapatan (${rp(k.pend)}).`,
    aksi: 'Berikan kartu poin/kupon digital (cuci 10x gratis 1 kg) dan pengingat rutin bagi pelanggan yang sudah 2 minggu tidak kembali.',
    dampak: 'Menjaga kestabilan arus kas bulanan dari pelanggan tetap.',
  })

  recs.push({
    prioritas: 'Tata Kelola Biaya',
    judul: 'Standarisasi Pencatatan Pengeluaran & Biaya Tetap',
    dasar: `Kategori "Lainnya" mencapai ${pct(pctLainnya)} dari belanja 2025 (${rp(exp25.total)}), dan biaya gaji/sewa/listrik belum tercatat.`,
    aksi: 'Tambahkan kategori biaya tetap (listrik, air, sewa, gaji) dan pecah pos "Lainnya" pada pencatatan kas bulanan.',
    dampak: 'Menghasilkan perhitungan laba bersih yang akurat untuk dasar ekspansi usaha.',
  })

  return recs
}

// Pengujian: membandingkan angka dashboard dengan nilai hasil query
export function validasi(tx, exp, pel, ref) {
  const k = kpi(tx)
  const ex = tx.filter(t => t[1] === 1)
  const exp25 = pengeluaran2025(exp)
  const pend25 = tx.filter(t => tahunOf(t[0]) === 2025).reduce((s, t) => s + t[4], 0)
  const top = top10(tx, pel)[0]
  const daftar = [
    ['Pendapatan', k.pend, ref.pendapatan],
    ['Total order', k.order, ref.order],
    ['Total berat (kg)', k.kg, ref.kg],
    ['Pelanggan unik', k.pelanggan, ref.pelanggan],
    ['Pendapatan Express', ex.reduce((s, t) => s + t[4], 0), ref.pendapatan_express],
    ['Order Express', ex.length, ref.order_express],
    ['Pendapatan 2025', pend25, ref.pendapatan_2025],
    ['Pengeluaran 2025', exp25.total, ref.pengeluaran_2025],
    ['Jumlah item pengeluaran 2025', exp25.item, ref.item_2025],
    ['Pendapatan pelanggan teratas', top.pendapatan, ref.top1_pendapatan],
  ]
  return daftar.map(([indikator, dashboard, query]) => ({
    indikator, dashboard, query,
    status: Math.abs(dashboard - query) < 0.5 ? 'Sesuai' : 'Tidak sesuai',
  }))
}

// Drill-down pengeluaran: level 0 = kategori biaya, level 1 = barang dalam kategori terpilih
export function pengeluaranDrill(exp, tahun, path) {
  const kat = path[0]
  const map = {}
  exp.filter(e => (tahun === 'all' || tahunOf(e[0]) === tahun) && (!kat || e[1] === kat))
    .forEach(e => {
      const key = kat ? e[2] : e[1]
      map[key] = (map[key] || 0) + e[3]
    })
  return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([key, nominal]) => ({ key, label: key, nominal }))
}
