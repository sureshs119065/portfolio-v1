import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import { GLOBE_R, latLonToVec3, surfaceFrame } from '../utils/geo'
import { isLight, motion } from '../utils/device'

// One country: a small hexagon patch, a pin and a pulsing ring.
function Marker({ country, index, focus, occluder, onSelect }) {
  const frame = useMemo(() => surfaceFrame(country.lat, country.lon), [country])
  const ring = useRef()

  useFrame(({ clock }) => {
    if (!ring.current) return
    if (motion.reduce) {
      ring.current.scale.setScalar(1.3)
      ring.current.material.opacity = 0.5
      return
    }
    const t = (clock.elapsedTime * 0.8) % 1
    ring.current.scale.setScalar(1 + t * 1.6)
    ring.current.material.opacity = 0.7 * (1 - t)
  })

  const select = (e) => {
    e.stopPropagation()
    if (e.delta > 4) return // it was a drag, not a click
    onSelect(country.id)
  }
  const over = () => (document.body.style.cursor = 'pointer')
  const out = () => (document.body.style.cursor = '')

  return (
    <group position={frame.position} quaternion={frame.quaternion}>
      {/* country patch */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.13, 6]} />
        <meshStandardMaterial color={country.color} flatShading />
      </mesh>

      {!focus && (
        <group onClick={select} onPointerOver={over} onPointerOut={out}>
          <mesh ref={ring} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.07, 0.085, 24]} />
            <meshBasicMaterial color={country.color2} transparent depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
            <meshStandardMaterial color={country.color2} />
          </mesh>
          <mesh position={[0, 0.19, 0]}>
            <icosahedronGeometry args={[0.05, 0]} />
            <meshStandardMaterial color={country.color2} emissive={country.color2} emissiveIntensity={0.4} flatShading />
          </mesh>
          {/* number dot: clickable and keyboard focusable, name shows on hover */}
          <Html position={[0, 0.34, 0]} center distanceFactor={6} occlude={[occluder]} zIndexRange={[10, 0]}>
            <button
              className="dot"
              style={{ '--c': country.color }}
              aria-label={`${country.label} – ${country.country}`}
              onClick={() => onSelect(country.id)}
            >
              {index + 1}
              <span className="dot-tip">{country.label}</span>
            </button>
          </Html>
        </group>
      )}
    </group>
  )
}

// Land dots: evenly spread lat/lon points, kept where the mask is dark
function Dots() {
  const mesh = useRef()
  const [points, setPoints] = useState([])

  useEffect(() => {
    const url = '/earth-mask.jpg'
    THREE.DefaultLoadingManager.itemStart(url) // counted by the loader
    const img = new Image()
    img.onload = () => {
      const { width: w, height: h } = img
      const ctx = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d')
      ctx.drawImage(img, 0, 0)
      const px = ctx.getImageData(0, 0, w, h).data
      const total = isLight ? 14000 : 28000
      const list = []
      for (let i = 0; i < total; i++) {
        const lat = THREE.MathUtils.radToDeg(Math.asin(1 - (2 * (i + 0.5)) / total))
        const lon = ((i * 137.50776) % 360) - 180
        const x = Math.floor(((lon + 180) / 360) * w)
        const y = Math.floor(((90 - lat) / 180) * h)
        if (px[(y * w + x) * 4] < 128) list.push(latLonToVec3(lat, lon, GLOBE_R * 1.002))
      }
      setPoints(list)
    }
    img.addEventListener('load', () => THREE.DefaultLoadingManager.itemEnd(url))
    img.addEventListener('error', () => THREE.DefaultLoadingManager.itemEnd(url))
    img.src = url
    return () => (img.onload = null)
  }, [])

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    points.forEach((p, i) => {
      o.position.copy(p)
      o.lookAt(p.x * 2, p.y * 2, p.z * 2)
      o.updateMatrix()
      mesh.current.setMatrixAt(i, o.matrix)
    })
    if (points.length) mesh.current.instanceMatrix.needsUpdate = true
  }, [points])

  if (!points.length) return null
  return (
    <instancedMesh ref={mesh} args={[null, null, points.length]} raycast={() => null}>
      <circleGeometry args={[isLight ? 0.015 : 0.011, 6]} />
      <meshBasicMaterial color={[0.3, 1.1, 1.05]} toneMapped={false} />
    </instancedMesh>
  )
}

function Arc({ from, to }) {
  const line = useRef()
  const points = useMemo(() => {
    const a = latLonToVec3(from.lat, from.lon, 1)
    const b = latLonToVec3(to.lat, to.lon, 1)
    const angle = a.angleTo(b)
    return Array.from({ length: 49 }, (_, i) => {
      const t = i / 48
      return a.clone().lerp(b, t).normalize().multiplyScalar(GLOBE_R * (1.01 + Math.sin(Math.PI * t) * angle * 0.18))
    })
  }, [from, to])
  useFrame((_, dt) => {
    if (!motion.reduce) line.current.material.dashOffset -= dt * 0.35
  })
  return <Line ref={line} points={points} color="#FF5A36" lineWidth={1.5} dashed dashSize={0.25} gapSize={0.12} transparent opacity={0.85} />
}

const ATMOSPHERE = {
  vertexShader: `varying vec3 n; varying vec3 v;
    void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`,
  fragmentShader: `varying vec3 n; varying vec3 v;
    void main() { float f = pow(clamp(-dot(n, v) * 1.9, 0.0, 1.0), 2.5); gl_FragColor = vec4(0.24, 0.85, 0.85, f * 0.8); }`,
}

export default function Globe({ countries, focus, onSelect }) {
  const sphere = useRef()
  const home = countries[0]
  return (
    <group>
      <mesh ref={sphere}>
        <sphereGeometry args={[GLOBE_R * 0.995, 48, 48]} />
        <meshStandardMaterial color="#101b40" roughness={0.9} />
      </mesh>
      <Dots />
      <mesh scale={1.18} raycast={() => null}>
        <sphereGeometry args={[GLOBE_R, 48, 48]} />
        <shaderMaterial args={[ATMOSPHERE]} side={THREE.BackSide} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {!focus && countries.slice(1).map((c) => <Arc key={c.id} from={home} to={c} />)}
      {countries.map((c, i) => (
        <Marker key={c.id} country={c} index={i} focus={focus} occluder={sphere} onSelect={onSelect} />
      ))}
    </group>
  )
}
