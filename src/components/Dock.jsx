import { sections, galleries, contactLinks } from '../data'

// Row of buttons for the current country. Gives keyboard and touch users
// the same actions as clicking the 3D landmarks.
export default function Dock({ focus, accent, onOpen, onView }) {
  if (!focus) return null
  let chips = null

  if (sections[focus]) {
    chips = sections[focus].map((item) => (
      <button key={item.id} onClick={() => onOpen({ ...item, accent })}>{item.title}</button>
    ))
  } else if (galleries[focus]?.length) {
    chips = galleries[focus].map((item, i) => (
      <button key={item.id} onClick={() => onView(focus, i)}>{item.title || `Design ${i + 1}`}</button>
    ))
  } else if (focus === 'contact') {
    chips = contactLinks.map((l) => (
      <a
        key={l.id}
        href={l.href}
        {...(l.download ? { download: '' } : l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {l.label}
      </a>
    ))
  }

  if (!chips || chips.length === 0) return null
  return <div className="dock" style={{ '--c': accent }}>{chips}</div>
}
