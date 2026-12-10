import { useEffect, useRef } from 'react'
import { countries } from '../data'

export default function Menu({ focus, onGo }) {
  const nav = useRef()
  // keep the active tab visible in the scrolling bar
  useEffect(() => {
    const el = nav.current.querySelector('.on')
    if (el) nav.current.scrollTo({ left: el.offsetLeft - (nav.current.clientWidth - el.offsetWidth) / 2 })
  }, [focus])

  return (
    <nav ref={nav} className="menu" aria-label="Sections">
      <button className={!focus ? 'on' : ''} onClick={() => onGo(null)}>Globe</button>
      {countries.map((c) => (
        <button
          key={c.id}
          className={focus === c.id ? 'on' : ''}
          style={{ '--c': c.color }}
          onClick={() => onGo(c.id)}
        >
          {c.label.replace(' Gallery', '')}<span className="wide">{c.label.endsWith(' Gallery') ? ' Gallery' : ''}</span>
        </button>
      ))}
    </nav>
  )
}
