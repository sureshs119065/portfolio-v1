import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GLOBE_R, latLonToVec3 } from '../utils/geo'
import { motion } from '../utils/device'

const WAIT = 1.4 // seconds on the ground
const IDENTITY = new THREE.Quaternion()

// point on the flight from a to b (k: 0 take-off, 1 touchdown)
function pointAt(a, b, k) {
  const turn = new THREE.Quaternion().setFromUnitVectors(a, b)
  const height = 0.06 + Math.sin(Math.PI * k) * (0.15 + 0.22 * a.angleTo(b))
  return a.clone().applyQuaternion(IDENTITY.clone().slerp(turn, k)).multiplyScalar(GLOBE_R + height)
}

const Part = ({ pos, size, color }) => (
  <mesh position={pos}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} />
  </mesh>
)

// Aeroplane that takes off, flies to the next country, lands and repeats
export default function Plane({ countries }) {
  const ref = useRef()
  const trip = useRef({ leg: 0, time: 0 })

  useFrame((_, dt) => {
    const t = trip.current
    const from = countries[t.leg % countries.length]
    const to = countries[(t.leg + 1) % countries.length]
    const a = latLonToVec3(from.lat, from.lon, 1).normalize()
    const b = latLonToVec3(to.lat, to.lon, 1).normalize()
    const duration = 2.5 + a.angleTo(b) * 2.5
    if (!motion.reduce) t.time += Math.min(dt, 0.1) // reduced motion: stays parked
    const k = THREE.MathUtils.smoothstep(Math.min(1, t.time / duration), 0, 1)

    const pos = pointAt(a, b, k)
    const s = Math.min(k, 0.99)
    const forward = pointAt(a, b, s + 0.01).sub(pointAt(a, b, s)).normalize()
    const right = pos.clone().normalize().cross(forward).normalize()
    const up = forward.clone().cross(right)
    ref.current.position.copy(pos)
    ref.current.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, forward))

    if (t.time > duration + WAIT) {
      t.leg += 1
      t.time = 0
    }
  })

  return (
    <group ref={ref}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.03, 0.18, 4, 10]} />
        <meshStandardMaterial color="#F5F1E8" emissive="#F5F1E8" emissiveIntensity={0.3} />
      </mesh>
      <Part pos={[0, 0, 0.01]} size={[0.32, 0.01, 0.06]} color="#FF5A36" />
      <Part pos={[0, 0, -0.1]} size={[0.13, 0.008, 0.035]} color="#FF5A36" />
      <Part pos={[0, 0.04, -0.1]} size={[0.008, 0.07, 0.04]} color="#FF5A36" />
    </group>
  )
}
