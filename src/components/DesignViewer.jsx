import { useEffect, useRef, useState } from 'react'

import './video.css'

const START = { s: 1, x: 0, y: 0 }

// Full-screen viewer: wheel / pinch zoom, drag to pan, swipe, arrow keys, thumbnails
export default function DesignViewer({ items, index, accent, onIndex, onClose }) {
  const item = items[index]
  const n = items.length
  const [view, setView] = useState(START)
  const closeRef = useRef()
  const stage = useRef()
  const thumbs = useRef()
  const pointers = useRef(new Map())
  const swipe = useRef(null)
  const step = (d) => onIndex((index + d + n) % n)

  const zoom = (factor) =>
    setView((v) => {
      const s = Math.min(6, Math.max(1, v.s * factor))
      return s === 1 ? START : { s, x: (v.x * s) / v.s, y: (v.y * s) / v.s }
    })

  useEffect(() => {
    const last = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current.focus()
    const wheel = (e) => {
      e.preventDefault()
      zoom(Math.exp(-e.deltaY * 0.002))
    }
    const el = stage.current
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', wheel)
      document.body.style.overflow = overflow
      last?.focus?.()
    }
  }, [])

  useEffect(() => {
    setView(START)
    thumbs.current.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [index])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === '+' || e.key === '=') zoom(1.3)
      if (e.key === '-') zoom(1 / 1.3)
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const down = (e) => {
    if (item.video || e.target.closest('button')) return // keep video controls usable
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    swipe.current = pointers.current.size === 1 ? e.clientX : null
  }
  const move = (e) => {
    const map = pointers.current
    const prev = map.get(e.pointerId)
    if (!prev) return
    const other = [...map].find(([id]) => id !== e.pointerId)?.[1]
    const next = { x: e.clientX, y: e.clientY }
    map.set(e.pointerId, next)
    if (other) {
      const before = Math.hypot(prev.x - other.x, prev.y - other.y)
      if (before) zoom(Math.hypot(next.x - other.x, next.y - other.y) / before)
    } else {
      setView((v) => (v.s > 1 ? { ...v, x: v.x + next.x - prev.x, y: v.y + next.y - prev.y } : v))
    }
  }
  const up = (e) => {
    pointers.current.delete(e.pointerId)
    const dx = swipe.current === null ? 0 : e.clientX - swipe.current
    swipe.current = null
    if (view.s === 1 && Math.abs(dx) > 60) step(dx < 0 ? 1 : -1)
  }

  if (!item) return null
  const meta = [item.year, item.role, item.process, item.outcome, item.tools?.join(', ')].filter(Boolean).join('. ')

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={item.title} style={{ '--accent': accent }}>
      <div className="viewer-bar">
        <div>
          <h2>{item.title}</h2>
          <p>{index + 1} of {n}{meta && `. ${meta}`}</p>
        </div>
        <button ref={closeRef} className="viewer-close" onClick={onClose} aria-label="Close">×</button>
      </div>
      <div ref={stage} className="viewer-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onDoubleClick={() => (view.s > 1 ? setView(START) : zoom(2.5))}>
        {item.video ? (
          <video key={item.id} src={item.image} aria-label={item.title} controls autoPlay playsInline />
        ) : (
          <img src={item.image} alt={item.title} draggable="false" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }} />
        )}
        <button className="viewer-nav prev" onClick={() => step(-1)} aria-label="Previous design">‹</button>
        <button className="viewer-nav next" onClick={() => step(1)} aria-label="Next design">›</button>
      </div>
      <div ref={thumbs} className="viewer-thumbs">
        {items.map((d, i) => (
          <button key={d.id} aria-current={i === index} aria-label={d.title} onClick={() => onIndex(i)}>
            {d.video ? <video src={`${d.image}#t=0.1`} muted playsInline preload="metadata" /> : <img src={d.image} alt="" loading="lazy" />}
          </button>
        ))}
      </div>
    </div>
  )
}
