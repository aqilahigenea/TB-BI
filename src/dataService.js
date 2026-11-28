import { supabase } from './supabaseClient.js'
import localData from './data/dataset.json'

// Mengambil semua baris dari Supabase secara bertahap (limit default 1000 per permintaan)
async function fetchAll(query) {
  const rows = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query().range(from, from + 999)
    if (error) throw error
    rows.push(...data)
    if (data.length < 1000) break
  }
  return rows
}

// Bentuk data sama dengan dataset.json:
// tx: [tanggal, indexLayanan, indexPelanggan, kg, total], exp: [tanggal, kategori, nama, nominal]
export async function loadData() {
  if (!supabase) return localData

  const pelRows = await fetchAll(() => supabase.from('dim_pelanggan').select('pelanggan_id, nama_pelanggan, segmen_pelanggan').order('pelanggan_id'))
  const svcRows = await fetchAll(() => supabase.from('dim_layanan').select('layanan_id, nama_layanan').order('layanan_id'))
  const txRows = await fetchAll(() => supabase.from('fact_transaksi').select('total, jumlah_kg, pelanggan_id, layanan_id, dim_waktu(tanggal)').order('transaksi_id'))
  const expRows = await fetchAll(() => supabase.from('fact_pengeluaran').select('nominal_pengeluaran, dim_waktu(tanggal), dim_item_pengeluaran(nama_barang, kategori_biaya)').order('pengeluaran_id'))

  const pelIdx = Object.fromEntries(pelRows.map((p, i) => [p.pelanggan_id, i]))
  const svcIdx = Object.fromEntries(svcRows.map((s, i) => [s.layanan_id, i]))

  return {
    svc: svcRows.map(s => s.nama_layanan),
    pel: pelRows.map(p => [p.nama_pelanggan, p.segmen_pelanggan]),
    tx: txRows.map(t => [t.dim_waktu.tanggal, svcIdx[t.layanan_id], pelIdx[t.pelanggan_id], Number(t.jumlah_kg), Number(t.total)]),
    exp: expRows.map(e => [e.dim_waktu.tanggal, e.dim_item_pengeluaran.kategori_biaya, e.dim_item_pengeluaran.nama_barang, Number(e.nominal_pengeluaran)]),
  }
}
