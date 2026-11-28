import { ChevronDown, RotateCcw } from 'lucide-react'

// Dropdown filter: tahun dan layanan
function Dropdown({ label, value, onChange, children }) {
  return (
    <label className="field">
      <span className="chip-label">{label}</span>
      <span className="select-wrap">
        <select value={value} onChange={e => onChange(e.target.value)}>{children}</select>
        <ChevronDown size={16} className="select-icon" />
      </span>
    </label>
  )
}

export default function FilterBar({ tahun, svc, svcNames, onTahun, onSvc, onReset }) {
  const aktif = tahun !== 'all' || svc !== 'all'
  return (
    <div className="filters">
      <Dropdown label="Tahun" value={tahun} onChange={v => onTahun(v === 'all' ? 'all' : Number(v))}>
        <option value="all">Semua tahun</option>
        {[2022, 2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
      </Dropdown>
      <Dropdown label="Layanan" value={svc} onChange={v => onSvc(v === 'all' ? 'all' : Number(v))}>
        <option value="all">Semua layanan</option>
        {svcNames.map((s, i) => <option key={s} value={i}>{s}</option>)}
      </Dropdown>
      <button className="btn-reset" onClick={onReset} disabled={!aktif}>
        <RotateCcw size={14} /> Atur ulang
      </button>
    </div>
  )
}
