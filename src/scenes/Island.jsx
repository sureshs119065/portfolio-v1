import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { surfaceFrame } from '../utils/geo'
import { motion } from '../utils/device'

// Small stones drifting around the island
function Rocks() {
  const ref = useRef()
  useFrame((_, dt) => {
    if (!motion.reduce) ref.current.rotation.y += dt * 0.15
  })
  return (
    <group ref={ref}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.26) * 1.3, -0.2 - (i % 3) * 0.08, Math.sin(i * 1.26) * 1.3]} rotation={[i, i, 0]}>
          <dodecahedronGeometry args={[0.045 + (i % 2) * 0.025]} />
          <meshStandardMaterial color="#4a4560" flatShading />
        </mesh>
      ))}
    </group>
  )
}

// A floating island standing on a country. Children are laid out on top of it
// (local x = right, y = up, z = toward the camera).
export default function Island({ country, children }) {
  const frame = useMemo(() => surfaceFrame(country.lat, country.lon), [country])
  const color = useMemo(() => new THREE.Color(country.color).multiplyScalar(0.45), [country])
  const group = useRef()

  // pop in after the camera has arrived (instant with reduced motion)
  useEffect(() => {
    if (motion.reduce) {
      group.current.scale.set(1, 1, 1)
      return
    }
    const t = gsap.fromTo(
      group.current.scale,
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 1, z: 1, duration: 0.9, delay: 1.2, ease: 'back.out(1.5)' }
    )
    return () => t.kill()
  }, [])

  return (
    <group position={frame.position} quaternion={frame.quaternion}>
      <group ref={group} scale={0}>
        {/* layers: top slab, soil, rock underside */}
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[1.12, 1.08, 0.12, 10]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[1.05, 0.9, 0.12, 10]} />
          <meshStandardMaterial color="#5a4034" flatShading />
        </mesh>
        <mesh position={[0, -0.45, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.9, 0.46, 10]} />
          <meshStandardMaterial color="#2b2638" flatShading />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
          <torusGeometry args={[1.11, 0.008, 6, 10]} />
          <meshBasicMaterial color={country.color} toneMapped={false} />
        </mesh>
        <Rocks />
        {children}
      </group>
    </group>
  )
}
