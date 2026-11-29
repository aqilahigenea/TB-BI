import { Moon, Sun } from 'lucide-react'
import { angka } from '../analytics.js'
import logo from '../assets/logo.jpg'

export default function Hero({ jumlahOrder, theme, onToggle }) {
  return (
    <header className="masthead">
      <div className="hero-in">
        <div className="hero-brand">
          <div className="logo">
            <img src={logo} alt="Logo Dunia Laundry" />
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
