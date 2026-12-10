import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { countries, profile, galleries } from './data'
import { hasWebGL, isLight, motion, viewFactor } from './utils/device'
import Menu from './components/Menu'
import InfoPanel from './components/InfoPanel'
import Dock from './components/Dock'
import DesignViewer from './components/DesignViewer'
import Loader from './components/Loader'
import ViewSwitch from './components/ViewSwitch'
import Fallback2D from './components/Fallback2D'

const Scene3D = lazy(() =>
  import('./scenes/Scene3D').catch(() => ({ default: ({ onFail }) => { useEffect(onFail, []); return null } }))
)

export default function App() {
  const webgl = useMemo(hasWebGL, [])
  const [flat, setFlat] = useState(!webgl) // 2D page instead of the 3D world
  const [reduce, setReduce] = useState(motion.reduce) // reduced motion
  const [focus, setFocus] = useState(null) // null = globe overview, else a country id
  const [panel, setPanel] = useState(null) // item shown in the info panel
  const [viewer, setViewer] = useState(null) // { gallery, index } for the design viewer
  const [load, setLoad] = useState({ value: 10, done: false }) // real loading progress
  const [hidden, setHidden] = useState(document.hidden)
  motion.reduce = reduce

  useEffect(() => {
    const onVis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // fly to a country (or back to the globe with null)
  const go = useCallback((id) => {
    document.body.style.cursor = ''
    const home = id === 'home' ? { title: profile.name, subtitle: profile.title, details: [profile.summary], accent: countries[0].color } : null
    setPanel(home)
    setViewer(null)
    setFocus(id)
  }, [])

  const view = useCallback((gallery, index) => setViewer({ gallery, index }), [])

  // Esc: close viewer, then panel, then go back to the globe
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (viewer) setViewer(null)
      else if (panel) setPanel(null)
      else if (focus) go(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [viewer, panel, focus, go])

  if (flat) return <Fallback2D canGo3D={webgl} onGo3D={() => setFlat(false)} />

  const current = countries.find((c) => c.id === focus)
  const aspect = window.innerWidth / window.innerHeight
  const startZ = 7.5 * viewFactor(aspect)

  return (
    <>
      <div className="stage">
        <Suspense fallback={null}>
          <Scene3D
            camera={{ position: [0, startZ * 0.2, startZ], fov: 45 }}
            paused={hidden || !!viewer}
            onProgress={setLoad}
            onFail={() => setFlat(true)}
            world={{ focus, reduce, onSelect: go, onOpen: setPanel, onView: view }}
          />
        </Suspense>
      </div>

      <Loader {...load} />

      <ViewSwitch flat={false} onChange={setFlat} />

      <div className="topbar">
        <Menu focus={focus} onGo={go} />
        <div className="tools">
          <button aria-pressed={reduce} onClick={() => setReduce(!reduce)}><span className="wide">Reduce motion: {reduce ? 'on' : 'off'}</span><span className="narrow">Motion: {reduce ? 'off' : 'on'}</span></button>
        </div>
      </div>

      <div className="sr-only" aria-live="polite">{current ? `${current.label} – ${current.country}` : 'Globe overview'}</div>

      {!focus && (
        <header className="hud">
          <h1>{profile.name.split(' ').map((w) => <span key={w}>{w} </span>)}</h1>
          <p>{profile.title}</p>
          <small>Drag to spin. Click a number or use the menu.</small>
        </header>
      )}

      {focus && <button className="back" onClick={() => go(null)}>← Back<span className="wide"> to globe</span></button>}

      <Dock focus={focus} accent={current?.color} onOpen={setPanel} onView={view} />
      <InfoPanel item={panel} onClose={() => setPanel(null)} />

      {viewer && galleries[viewer.gallery]?.length > 0 && (
        <DesignViewer
          items={galleries[viewer.gallery]}
          index={viewer.index}
          accent={current?.color}
          onIndex={(i) => setViewer({ ...viewer, index: i })}
          onClose={() => setViewer(null)}
        />
      )}
    </>
  )
}
