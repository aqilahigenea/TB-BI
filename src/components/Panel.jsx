// Kartu konten dengan ikon, judul, dan penjelasan singkat
export default function Panel({ title, desc, icon: Icon, span, children }) {
  return (
    <section className={`panel ${span ? 'span-2' : ''}`}>
      <div className="panel-head">
        {Icon && <span className="p-icon"><Icon size={16} /></span>}
        <div>
          <h3 className="panel-title">{title}</h3>
          {desc && <p className="panel-desc">{desc}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}
