import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { motion } from '../utils/device'
import Island from './Island'
import { Landmark, Building, School, Books, Tower, Gems, M } from './Landmarks'

const SPACING = 0.68

function Shape({ item, c1, c2 }) {
  switch (item.shape) {
    case 'building': return <Building c1={c1} c2={c2} />
    case 'school': return <School c1={c1} c2={c2} />
    case 'books': return <Books c1={c1} c2={c2} />
    case 'tower': return <Tower c1={c1} c2={c2} height={item.height} />
    case 'gems': return <Gems c1={c1} c2={c2} count={item.tags.length} />
    default: return null
  }
}

// Calls update(group, time) each frame unless motion is reduced
function Animated({ update, children, ...props }) {
  const ref = useRef()
  useFrame(({ clock }) => !motion.reduce && update(ref.current, clock.elapsedTime))
  return <group ref={ref} {...props}>{children}</group>
}

const Box = ({ at, size, color, glow = 0 }) => (
  <mesh position={at}>
    <boxGeometry args={size} />
    <M color={color} emissive={color} emissiveIntensity={glow} />
  </mesh>
)

function Campus({ c2 }) {
  return (
    <>
      <Box at={[0, 0.026, 0.3]} size={[1.7, 0.006, 0.12]} color="#cfc8b4" />
      {[-0.68, 0, 0.68].map((x) => <Box key={x} at={[x, 0.027, 0.15]} size={[0.08, 0.006, 0.3]} color="#cfc8b4" />)}
      {[[-0.8, -0.45], [-0.35, -0.55], [0.35, -0.55], [0.8, -0.45], [-0.45, 0.65], [0.5, 0.65]].map(([x, z], i) => (
        <Animated key={i} position={[x, 0.02, z]} update={(g, t) => (g.rotation.z = Math.sin(t * 1.4 + i) * 0.05)}>
          <Box at={[0, 0.05, 0]} size={[0.025, 0.1, 0.025]} color="#6b4a35" />
          <mesh position={[0, 0.17, 0]}>
            <coneGeometry args={[0.09, 0.18, 7]} />
            <M color="#2f8f5b" />
          </mesh>
        </Animated>
      ))}
      {[-0.34, 0.34].map((x) => (
        <group key={x} position={[x, 0.02, 0.42]}>
          <Box at={[0, 0.1, 0]} size={[0.012, 0.2, 0.012]} color="#888fa8" />
          <Box at={[0, 0.21, 0]} size={[0.035, 0.035, 0.035]} color={c2} glow={1.5} />
        </group>
      ))}
    </>
  )
}

// Rail with one node per role and a light travelling along it
function Timeline({ count, c1, c2 }) {
  const half = ((count - 1) * SPACING) / 2
  return (
    <>
      <Box at={[0, 0.035, 0.3]} size={[half * 2 + 0.4, 0.015, 0.025]} color={c2} />
      {Array.from({ length: count }, (_, i) => (
        <Box key={i} at={[i * SPACING - half, 0.05, 0.3]} size={[0.07, 0.04, 0.07]} color={c1} glow={0.8} />
      ))}
      <Animated position={[0, 0.09, 0.3]} update={(g, t) => (g.position.x = ((t * 0.35) % 1) * half * 2 - half)}>
        <mesh>
          <sphereGeometry args={[0.03, 10, 8]} />
          <meshBasicMaterial color={c1} toneMapped={false} />
        </mesh>
      </Animated>
    </>
  )
}

// Large crystals circling above the whole skills island
function Orbit({ c1, c2 }) {
  return (
    <Animated position={[0, 0.75, 0]} update={(g, t) => (g.rotation.y = t * 0.3)}>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[Math.cos((i * Math.PI) / 4) * 1.05, (i % 2) * 0.12, Math.sin((i * Math.PI) / 4) * 1.05]} scale={[1, 1.8, 1]}>
          <octahedronGeometry args={[0.035]} />
          <M color={i % 2 ? c1 : c2} emissive={i % 2 ? c1 : c2} emissiveIntensity={0.7} />
        </mesh>
      ))}
    </Animated>
  )
}

// Education / Experience / Skills: one landmark per item plus themed props
export default function CountryScene({ country, items, onOpen }) {
  const { id, color: c1, color2: c2 } = country
  return (
    <Island country={country}>
      {id === 'education' && <Campus c2={c2} />}
      {id === 'experience' && <Timeline count={items.length} c1={c1} c2={c2} />}
      {id === 'skills' && <Orbit c1={c1} c2={c2} />}
      {items.map((item, i) => (
        <Landmark
          key={item.id}
          index={i}
          glow={c1}
          x={(i - (items.length - 1) / 2) * SPACING}
          label={id === 'experience' && item.period ? `${item.title}, ${item.period}` : item.title}
          labelY={(item.height || 0.45) + 0.28}
          onOpen={() => onOpen({ ...item, accent: c1 })}
          onHover={() => onOpen({ ...item, accent: c1 })}
        >
          <Shape item={item} c1={c1} c2={c2} />
        </Landmark>
      ))}
    </Island>
  )
}
