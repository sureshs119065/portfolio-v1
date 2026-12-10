import { useState } from 'react'
import DesignViewer from './DesignViewer'
import { profile, sections, galleries, contactLinks } from '../data'
import './fallback2d.css'
import ViewSwitch from './ViewSwitch'

function Designs() {
  const [tab, setTab] = useState('college')
  const [index, setIndex] = useState(null)
  const items = galleries[tab]
  return (
    <section id="designs">
      <h2>Designs</h2>
      <div>
      <div className="tabs" role="tablist" style={{ flexWrap: 'wrap' }}>
        {['college', 'personal', 'professional'].map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {items.length === 0 && <p className="muted">No designs added yet.</p>}
      <div className="masonry">
        {items.map((d, i) => (
          <button key={d.id} onClick={() => setIndex(i)}>
            {d.video ? (
              <video src={`${d.image}#t=0.1`} muted playsInline preload="metadata" />
            ) : (
              <img src={d.image} alt={d.title} loading="lazy" decoding="async" />
            )}
            {d.video ? '▶ ' : ''}{d.title}
          </button>
        ))}
      </div>
      {index !== null && <DesignViewer items={items} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />}
      </div>
    </section>
  )
}

const ids = ['education', 'experience', 'skills', 'designs', 'contact']
const linkProps = (l) => (l.download ? { download: '' } : l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})

const Tags = ({ list }) => list?.length > 0 && <div className="tags">{list.map((t) => <span key={t}>{t}</span>)}</div>

const Timeline = ({ id, title }) => (
  <section id={id}>
    <h2>{title}</h2>
    <ol className="line">
      {sections[id].map((e) => (
        <li key={e.id}>
          <p className="when">{[e.period, e.place].filter(Boolean).join(', ')}</p>
          <h3>{e.title}</h3>
          {e.subtitle && <p className="sub">{e.subtitle}</p>}
          <ul>{e.details.map((d) => <li key={d}>{d}</li>)}</ul>
          <Tags list={e.tags} />
        </li>
      ))}
    </ol>
  </section>
)

// Plain scrolling page with the same content as the 3D world.
// Used when WebGL is missing or the visitor chooses "2D view".
export default function Fallback2D({ canGo3D, onGo3D }) {
  const resume = contactLinks.find((l) => l.id === 'resume')
  return (
    <main className="cv">
      {canGo3D && <ViewSwitch flat onChange={onGo3D} />}
      <nav aria-label="Sections">
        <div>{ids.map((id) => <a key={id} href={`#${id}`}>{id}</a>)}</div>
      </nav>

      <header>
        <h1>{profile.name}</h1>
        <p className="role">{profile.title}</p>
        <p className="summary">{profile.summary}</p>
        <p className="actions">
          {resume && <a className="solid" href={resume.href} download="">Download resume</a>}
          <a href="#designs">View designs</a>
        </p>
      </header>

      <Timeline id="education" title="Education" />
      <Timeline id="experience" title="Experience" />

      <section id="skills">
        <h2>Skills</h2>
        <div className="skills">
          {sections.skills.map((g) => (
            <article key={g.id}>
              <h3>{g.title}</h3>
              <Tags list={g.tags} />
            </article>
          ))}
        </div>
      </section>

      <Designs />

      <section id="contact">
        <h2>Contact</h2>
        <div className="contact">
          {contactLinks.map((l) => (
            <a key={l.id} href={l.href} {...linkProps(l)}>
              <small>{l.label}</small>
              {l.text}
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}
