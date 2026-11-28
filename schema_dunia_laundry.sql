DROP TABLE IF EXISTS fact_transaksi;
DROP TABLE IF EXISTS fact_pengeluaran;
DROP TABLE IF EXISTS dim_waktu;
DROP TABLE IF EXISTS dim_pelanggan;
DROP TABLE IF EXISTS dim_layanan;
DROP TABLE IF EXISTS dim_item_pengeluaran;

CREATE TABLE dim_waktu (
    waktu_id SERIAL PRIMARY KEY,
    tanggal DATE UNIQUE NOT NULL,
    hari VARCHAR(15) NOT NULL,
    urutan_hari INTEGER NOT NULL,
    bulan INTEGER NOT NULL,
    nama_bulan VARCHAR(20) NOT NULL,
    kuartal VARCHAR(5) NOT NULL,
    tahun INTEGER NOT NULL,
    is_weekend BOOLEAN NOT NULL
);

CREATE TABLE dim_pelanggan (
    pelanggan_id SERIAL PRIMARY KEY,
    nama_pelanggan VARCHAR(100) UNIQUE NOT NULL,
    segmen_pelanggan VARCHAR(20) NOT NULL
);

CREATE TABLE dim_layanan (
    layanan_id SERIAL PRIMARY KEY,
    nama_layanan VARCHAR(50) UNIQUE NOT NULL,
    harga_per_kg INTEGER NOT NULL
);

CREATE TABLE dim_item_pengeluaran (
    item_id SERIAL PRIMARY KEY,
    nama_barang VARCHAR(150) NOT NULL,
    satuan VARCHAR(50) NOT NULL,
    kategori_biaya VARCHAR(50) NOT NULL,
    UNIQUE (nama_barang, satuan)
);

CREATE TABLE fact_transaksi (
    transaksi_id SERIAL PRIMARY KEY,
    waktu_id INTEGER NOT NULL REFERENCES dim_waktu(waktu_id),
    pelanggan_id INTEGER NOT NULL REFERENCES dim_pelanggan(pelanggan_id),
    layanan_id INTEGER NOT NULL REFERENCES dim_layanan(layanan_id),
    jumlah_kg NUMERIC(10, 2) NOT NULL,
    total NUMERIC(12, 2) NOT NULL
);

CREATE TABLE fact_pengeluaran (
    pengeluaran_id SERIAL PRIMARY KEY,
    waktu_id INTEGER NOT NULL REFERENCES dim_waktu(waktu_id),
    item_id INTEGER NOT NULL REFERENCES dim_item_pengeluaran(item_id),
    jumlah NUMERIC(10, 2),
    nominal_pengeluaran NUMERIC(12, 2) NOT NULL
);