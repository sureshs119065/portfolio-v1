import { useEffect, useState } from 'react'
import { profile } from '../data'

// Loading screen: real progress (3D code, then assets), shown for at least 1.3 s
export default function Loader({ value, done }) {
  const [minDone, setMinDone] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [gone, setGone] = useState(false)
  const ready = (minDone && done) || timedOut
  const pct = Math.round(done ? 100 : value)

  useEffect(() => {
    const a = setTimeout(() => setMinDone(true), 1300)
    const b = setTimeout(() => setTimedOut(true), 15000) // never trap the visitor
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])

  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setGone(true), 600)
    return () => clearTimeout(t)
  }, [ready])

  if (gone) return null
  return (
    <div className={'loader' + (ready ? ' out' : '')}>
      <div className="loader-name">{profile.name}</div>
      <div className="loader-bar" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <i style={{ width: pct + '%' }} />
      </div>
      <p>{pct}%</p>
    </div>
  )
}
