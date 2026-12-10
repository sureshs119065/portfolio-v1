import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { motion } from '../utils/device'
import Island from './Island'
import { Landmark, M } from './Landmarks'
import { contactLinks } from '../data'
import { openLink } from '../utils/links'

// One little pad per contact link; the emblem on top tells them apart.
function Pad({ id, c1, c2 }) {
  return (
    <group position={[0, 0.03, 0]}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.06, 8]} />
        <M color={c2} />
      </mesh>
      {id === 'email' && (
        <group position={[0, 0.17, 0]}>
          <mesh>
            <boxGeometry args={[0.26, 0.17, 0.04]} />
            <M color={c1} />
          </mesh>
          <mesh position={[0, 0.03, 0.025]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.1, 0.1, 0.01]} />
            <M color={c2} />
          </mesh>
        </group>
      )}
      {id === 'linkedin' && (
        <mesh position={[0, 0.17, 0]} rotation={[0, 0.5, 0]}>
          <boxGeometry args={[0.17, 0.17, 0.17]} />
          <M color={c1} />
        </mesh>
      )}
      {id === 'resume' && (
        <group position={[0, 0.18, 0]}>
          <mesh>
            <boxGeometry args={[0.16, 0.22, 0.02]} />
            <M color={c1} />
          </mesh>
          {[0.05, 0, -0.05].map((y) => (
            <mesh key={y} position={[0, y, 0.012]}>
              <boxGeometry args={[0.1, 0.012, 0.004]} />
              <M color={c2} />
            </mesh>
          ))}
        </group>
      )}
      {id === 'whatsapp' && (
        <group position={[0, 0.17, 0]}>
          <mesh>
            <sphereGeometry args={[0.1, 10, 8]} />
            <M color={c1} />
          </mesh>
          <mesh position={[-0.07, -0.09, 0]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.04, 0.07, 4]} />
            <M color={c1} />
          </mesh>
        </group>
      )}
    </group>
  )
}

// Paper plane circling above the runway
function PaperPlane({ color }) {
  const ref = useRef()
  const shape = useMemo(() => {
    const nose = [0.16, 0, 0], tail = [-0.1, 0, 0], left = [-0.12, 0.03, -0.11], right = [-0.12, 0.03, 0.11], keel = [-0.1, -0.05, 0]
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([nose, left, tail, nose, tail, right, nose, tail, keel].flat(), 3))
    g.computeVertexNormals()
    return g
  }, [])
  useFrame(({ clock }) => {
    const t = motion.reduce ? 1.2 : clock.elapsedTime * 0.7
    ref.current.position.set(Math.cos(t) * 0.85, 0.8 + Math.sin(t * 2) * 0.08, Math.sin(t) * 0.45)
    ref.current.rotation.set(0.25, Math.atan2(-0.45 * Math.cos(t), -0.85 * Math.sin(t)), 0)
  })
  return (
    <mesh ref={ref} geometry={shape} raycast={() => null}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} side={THREE.DoubleSide} flatShading />
    </mesh>
  )
}

// Centre dashes and blinking edge lights
function RunwayLights({ color }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    ref.current.children.forEach((m, i) => {
      m.material.opacity = motion.reduce ? 1 : 0.35 + 0.65 * Math.max(0, Math.sin(clock.elapsedTime * 3 - (i >> 1) * 0.7))
    })
  })
  return (
    <>
      <group ref={ref}>
        {Array.from({ length: 20 }, (_, i) => (
          <mesh key={i} position={[((i >> 1) - 4.5) * 0.2, 0.045, i % 2 ? 0.32 : -0.22]}>
            <sphereGeometry args={[0.015, 8, 6]} />
            <meshBasicMaterial color={color} transparent toneMapped={false} />
          </mesh>
        ))}
      </group>
      {[-0.6, -0.2, 0.2, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.033, 0.22]}>
          <boxGeometry args={[0.18, 0.004, 0.02]} />
          <meshBasicMaterial color="#F5F1E8" />
        </mesh>
      ))}
    </>
  )
}

export default function ContactScene({ country }) {
  const n = contactLinks.length
  return (
    <Island country={country}>
      {/* runway */}
      <mesh position={[0, 0.02, 0.05]}>
        <boxGeometry args={[1.9, 0.02, 0.5]} />
        <meshStandardMaterial color="#10182e" flatShading />
      </mesh>
      <RunwayLights color={country.color2} />
      <PaperPlane color="#F5F1E8" />
      {contactLinks.map((l, i) => (
        <Landmark key={l.id} index={i} glow={country.color} z={-0.05} x={(i - (n - 1) / 2) * 0.5} label={l.label} labelY={0.5} onOpen={() => openLink(l)}>
          <Pad id={l.id} c1={country.color} c2={country.color2} />
        </Landmark>
      ))}
    </Island>
  )
}
