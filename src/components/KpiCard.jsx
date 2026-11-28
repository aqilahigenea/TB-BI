export default function KpiCard({ label, value, note, icon: Icon, tone = 'blue', hero = false }) {
  return (
    <div className={`kpi ${hero ? 'hero' : ''}`}>
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {Icon && <span className={`kpi-icon ${tone !== 'blue' ? tone : ''}`}><Icon size={18} /></span>}
      </div>
      <div className="kpi-value">{value}</div>
      {note && <div className="kpi-note">{note}</div>}
    </div>
  )
}
