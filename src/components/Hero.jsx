import { Moon, Sun } from 'lucide-react'
import { angka } from '../analytics.js'

export default function Hero({ jumlahOrder, theme, onToggle }) {
  return (
    <header className="masthead">
      <div className="hero-in">
        <div className="hero-brand">
          <div className="logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 26V16M12 26V9M19 26V13M26 26V5" />
              <path d="M4 12l7-4 6 3 9-6" />
            </svg>
          </div>
          <div>
            <h1>Dunia Laundry <span>Analytics</span></h1>
            <p>Dashboard analisis transaksi, pelanggan, dan pengeluaran UMKM laundry di Padang. Semua angka dihitung dari data mart PostgreSQL.</p>
          </div>
        </div>
        <div className="hero-side">
          <div className="hero-stat">Data aktif<b>{angka(jumlahOrder)} transaksi</b>1 Nov 2022 – 27 Mar 2026</div>
          <button className="icon-btn" onClick={onToggle} aria-label="Ganti tema">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  )
}
