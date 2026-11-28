export default function SectionHead({ eyebrow, title, desc, icon: Icon }) {
  return (
    <div className="section-head">
      {Icon && <span className="sec-icon"><Icon size={18} /></span>}
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
        {desc && <p>{desc}</p>}
      </div>
    </div>
  )
}
