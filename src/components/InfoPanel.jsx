export default function InfoPanel({ item, onClose }) {
  if (!item) return null
  return (
    <aside className="panel" key={item.title} style={{ '--accent': item.accent }} role="dialog" aria-label={item.title}>
      <button className="panel-close" onClick={onClose} aria-label="Close panel">×</button>
      {item.period && <p className="panel-period">{item.period}</p>}
      <h2>{item.title}</h2>
      {item.subtitle && <p className="panel-sub">{item.subtitle}</p>}
      {item.place && <p className="panel-place">{item.place}</p>}
      {item.details?.length > 0 && (
        <ul>
          {item.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      {item.tags?.length > 0 && (
        <div className="tags">
          {item.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      )}
    </aside>
  )
}
