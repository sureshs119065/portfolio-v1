import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import Island from './Island'
import { motion } from '../utils/device'

const RADIUS = 1.35
const STEP = 0.55 // angle between cards
const NEAR = 3 // cards (and textures) kept on each side of the front
const PLACEHOLDERS = [1, 2, 3].map((i) => ({ id: `ph-${i}`, title: 'Your design here' }))
const COLORS = ['#FF5A36', '#3DDBD9', '#FFD60A', '#FF4D6D']

const REFLECT_VERT = `varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const REFLECT_FRAG = `uniform sampler2D map; varying vec2 u;
void main() { vec4 c = texture2D(map, vec2(u.x, (1.0 - u.y) * 0.3)); gl_FragColor = vec4(c.rgb, 0.35 * u.y * u.y);
#include <colorspace_fragment>
}`

// Loads on mount, frees memory on unmount (images and videos)
function useCardTexture(src, isVideo, playing) {
  const [tex, setTex] = useState(null)
  useEffect(() => {
    if (!src) return
    let alive = true
    let t
    let video
    const ready = (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace
      loaded.anisotropy = 8
      if (alive) setTex(loaded)
    }
    if (isVideo) {
      video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' })
      t = new THREE.VideoTexture(video)
      video.onloadedmetadata = () => (video.currentTime = 0.1) // first frame as poster
      video.onseeked = () => {
        t.needsUpdate = true
        ready(t)
      }
      video.src = src
    } else t = new THREE.TextureLoader().load(src, ready)
    return () => {
      alive = false
      if (video) {
        video.onseeked = null
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
      t.dispose()
    }
  }, [src, isVideo])

  useEffect(() => {
    if (!tex || !isVideo) return
    if (playing) tex.image.play().catch(() => {})
    else tex.image.pause()
  }, [tex, isVideo, playing])
  return tex
}

function Card({ item, i, pos, front, float, onClick }) {
  const g = useRef()
  const frameloop = useThree((s) => s.frameloop) // 'never' while the viewer is open
  const tex = useCardTexture(item.image, item.video, front && !motion.reduce && frameloop !== 'never')
  const ratio = tex ? (tex.image.videoWidth || tex.image.width) / (tex.image.videoHeight || tex.image.height) : 0.75
  const w = Math.min(0.95, 0.8 * ratio)
  const h = w / ratio

  useFrame(({ clock }) => {
    const d = i - pos.current
    const a = d * STEP
    const bob = float && !motion.reduce ? Math.sin(clock.elapsedTime * 1.3 + i * 1.7) * 0.03 : 0
    // side cards move out and back so their frames never cut through the front card
    const side = THREE.MathUtils.clamp(d, -1, 1)
    g.current.position.set(Math.sin(a) * RADIUS + side * 0.25, 0.62 + bob, (Math.cos(a) - 1) * RADIUS + 0.25 - Math.abs(side) * 0.3)
    g.current.rotation.set(-0.3, a * 0.8, float ? Math.sin(i * 2.4) * 0.07 * Math.min(1, Math.abs(d)) : 0)
    g.current.scale.setScalar(Math.max(0.6, 1.15 - Math.abs(d) * 0.25))
    g.current.visible = Math.abs(d) <= NEAR
  })

  return (
    <group ref={g}>
      <group onClick={(e) => { e.stopPropagation(); if (e.delta <= 4) onClick() }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
        {/* champagne rim, black moulding, ivory mat, fine gold line */}
        <mesh position={[0, 0, -0.025]}>
          <boxGeometry args={[w + 0.115, h + 0.115, 0.02]} />
          <meshStandardMaterial color="#D8B873" metalness={0.55} roughness={0.3} emissive="#4a3818" />
        </mesh>
        <mesh position={[0, 0, -0.018]}>
          <boxGeometry args={[w + 0.1, h + 0.1, 0.025]} />
          <meshStandardMaterial color="#12131a" metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, -0.003]}>
          <planeGeometry args={[w + 0.07, h + 0.07]} />
          <meshBasicMaterial color="#F5F1E8" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.0015]}>
          <planeGeometry args={[w + 0.012, h + 0.012]} />
          <meshBasicMaterial color="#B8975A" toneMapped={false} />
        </mesh>
        <mesh>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial key={tex ? 'img' : 'blank'} map={tex} color={tex ? '#fff' : '#1b2447'} toneMapped={false} />
        </mesh>
      </group>
      {tex && (
        <mesh position={[0, -h * 0.65 - 0.07, 0]} raycast={() => null}>
          <planeGeometry args={[w, h * 0.3]} />
          <shaderMaterial uniforms={{ map: { value: tex } }} vertexShader={REFLECT_VERT} fragmentShader={REFLECT_FRAG} transparent depthWrite={false} />
        </mesh>
      )}
      {front && (
        <Html position={[0, h / 2 + 0.11, 0]} center zIndexRange={[10, 0]}>
          <div className="car-title">{item.video ? '▶ ' : ''}{item.title}</div>
        </Html>
      )}
    </group>
  )
}

// College = still, warm museum light. Personal = colourful and floating.
export default function GalleryScene({ country, galleryId, items, onView, onInfo }) {
  const float = galleryId === 'personal'
  const empty = items.length === 0
  const list = empty ? PLACEHOLDERS : items
  const last = list.length - 1
  const [current, setCurrent] = useState(0)
  const target = useRef(0)
  const pos = useRef(0)
  const dom = useThree((s) => s.gl.domElement)

  const go = (value) => {
    target.current = THREE.MathUtils.clamp(value, 0, last)
    setCurrent(Math.round(target.current))
  }

  useEffect(() => {
    let start = null
    const down = (e) => (start = { x: e.clientX, t: target.current })
    const move = (e) => start && go(start.t - (e.clientX - start.x) / 140)
    const up = () => {
      if (start) go(Math.round(target.current))
      start = null
    }
    const key = (e) => {
      if (document.querySelector('.viewer')) return
      if (e.key === 'ArrowRight') go(Math.round(target.current) + 1)
      if (e.key === 'ArrowLeft') go(Math.round(target.current) - 1)
    }
    dom.style.touchAction = 'none'
    dom.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('keydown', key)
    return () => {
      dom.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('keydown', key)
    }
  }, [dom, last])

  useFrame((_, dt) => {
    pos.current = motion.reduce ? target.current : THREE.MathUtils.damp(pos.current, target.current, 8, dt)
  })

  const click = (i) => {
    if (i !== current) return go(i)
    if (!empty) return onView(galleryId, i)
    onInfo({ title: 'Your design here', subtitle: 'Placeholder', details: [`Add images to src/assets/designs/${galleryId}/.`], accent: country.color })
  }

  return (
    <Island country={country}>
      {float ? (
        <>
          {COLORS.map((c, i) => (
            <mesh key={c} position={[(i - 1.5) * 0.5, 1.25 + (i % 2) * 0.15, -0.5]} rotation={[i, i, 0]}>
              <octahedronGeometry args={[0.07]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.6} />
            </mesh>
          ))}
          <pointLight position={[-1, 1, 0.6]} color="#FF4D6D" intensity={2} />
          <pointLight position={[1, 1, 0.6]} color="#3DDBD9" intensity={2} />
        </>
      ) : (
        <pointLight position={[0, 1.5, 0.7]} color="#FFE2B8" intensity={2.5} />
      )}
      {list.map((item, i) =>
        Math.abs(i - current) <= NEAR ? (
          <Card key={item.id} item={item} i={i} pos={pos} front={i === current} float={float} onClick={() => click(i)} />
        ) : null
      )}
      <Html position={[0, 0.62, 0.25]} center zIndexRange={[10, 0]}>
        <div className="car-nav">
          <button aria-label="Previous design" onClick={() => go(current - 1)}>‹</button>
          <button aria-label="Next design" onClick={() => go(current + 1)}>›</button>
        </div>
      </Html>
    </Island>
  )
}