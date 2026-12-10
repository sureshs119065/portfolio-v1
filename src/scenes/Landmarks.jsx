import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Shadow } from '@react-three/drei'
import * as THREE from 'three'
import { isLight, motion } from '../utils/device'

// Wraps one landmark: staggered rise-in, soft shadow, hover glow, click, name label.
export function Landmark({ x, z = 0, index = 0, glow = '#3DDBD9', label, labelY = 0.6, onOpen, onHover, children }) {
  const timer = useRef()
  const body = useRef()
  const ring = useRef()
  const light = useRef()
  const age = useRef(0)
  const [hover, setHover] = useState(false)
  const [shown, setShown] = useState(motion.reduce)

  useEffect(() => () => {
    clearTimeout(timer.current)
    document.body.style.cursor = ''
  }, [])

  useFrame((_, dt) => {
    age.current += Math.min(dt, 0.1)
    const k = motion.reduce ? 1 : THREE.MathUtils.clamp((age.current - 1.8 - index * 0.2) / 0.7, 0, 1)
    if (k === 1 && !shown) setShown(true)
    const rise = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 // ease out with overshoot
    body.current.visible = k > 0
    body.current.position.y = (rise - 1) * 0.5
    body.current.scale.setScalar(THREE.MathUtils.damp(body.current.scale.x, hover ? 1.12 : 1, 10, dt))
    ring.current.material.opacity = THREE.MathUtils.damp(ring.current.material.opacity, hover ? 0.9 : 0, 10, dt)
    light.current.intensity = THREE.MathUtils.damp(light.current.intensity, hover ? 1.2 : 0, 10, dt)
  })

  return (
    <group
      position={[x, 0.025, z]}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta <= 4) onOpen()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
        document.body.style.cursor = 'pointer'
        clearTimeout(timer.current)
        // short pause so just passing over a building does not open it
        if (onHover && e.pointerType === 'mouse' && !e.buttons) timer.current = setTimeout(onHover, 180)
      }}
      onPointerOut={() => {
        setHover(false)
        clearTimeout(timer.current)
        document.body.style.cursor = ''
      }}
    >
      <Shadow scale={0.65} opacity={0.55} position={[0, 0.006, 0]} />
      <mesh ref={ring} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[0.24, 0.28, 32]} />
        <meshBasicMaterial color={glow} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0.3, 0.3]} color={glow} intensity={0} distance={1.2} />
      <group ref={body}>{children}</group>
      {shown && (
        <Html position={[0, labelY, 0]} center distanceFactor={isLight ? undefined : 2} /* phones: fixed, readable size */ style={{ pointerEvents: 'none' }}>
          <div className="lm-label">{label}</div>
        </Html>
      )}
    </group>
  )
}

export const M = ({ color, ...rest }) => <meshStandardMaterial color={color} flatShading {...rest} />

// Education: college building
export function Building({ c1, c2 }) {
  return (
    <group>
      <mesh position={[0, 0.13, 0]}>
        <boxGeometry args={[0.46, 0.26, 0.3]} />
        <M color={c1} />
      </mesh>
      <group position={[0, 0.34, 0]} scale={[1, 1, 0.65]}>
        <mesh rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.33, 0.16, 4]} />
          <M color={c2} />
        </mesh>
      </group>
      {[-0.14, 0, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.12, 0.17]}>
          <cylinderGeometry args={[0.025, 0.025, 0.24, 8]} />
          <M color={c2} />
        </mesh>
      ))}
    </group>
  )
}

// Education: school with flag
export function School({ c1, c2 }) {
  return (
    <group>
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.36, 0.18, 0.26]} />
        <M color={c1} />
      </mesh>
      <mesh position={[0, 0.195, 0]}>
        <boxGeometry args={[0.42, 0.03, 0.32]} />
        <M color={c2} />
      </mesh>
      <mesh position={[0.14, 0.31, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.22, 6]} />
        <M color={c2} />
      </mesh>
      <mesh position={[0.19, 0.38, 0]}>
        <boxGeometry args={[0.1, 0.06, 0.01]} />
        <M color={c1} />
      </mesh>
    </group>
  )
}

// Education: stack of books + trophy (certifications)
export function Books({ c1, c2 }) {
  return (
    <group>
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[0.4, 0.05, 0.28]} />
        <M color={c1} />
      </mesh>
      <mesh position={[0, 0.075, 0]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.34, 0.05, 0.24]} />
        <M color={c2} />
      </mesh>
      <mesh position={[0, 0.125, 0]} rotation={[0, -0.15, 0]}>
        <boxGeometry args={[0.28, 0.05, 0.2]} />
        <M color={c1} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.015, 0.03, 0.1, 6]} />
        <M color={c2} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.07, 0.03, 0.1, 8]} />
        <M color={c2} emissive={c2} emissiveIntensity={0.25} />
      </mesh>
    </group>
  )
}

// Experience: tower with lit windows
export function Tower({ c1, c2, height = 0.5 }) {
  return (
    <group>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[0.24, height, 0.24]} />
        <M color={c1} />
      </mesh>
      <mesh position={[0, height + 0.02, 0]}>
        <boxGeometry args={[0.3, 0.04, 0.3]} />
        <M color={c2} />
      </mesh>
      {[0.3, 0.55, 0.8].map((f) => (
        <mesh key={f} position={[0, height * f, 0.121]}>
          <boxGeometry args={[0.16, 0.03, 0.005]} />
          <meshStandardMaterial color={c2} emissive={c2} emissiveIntensity={0.9} />
        </mesh>
      ))}
      <mesh position={[0, height + 0.11, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.14, 6]} />
        <M color={c2} />
      </mesh>
    </group>
  )
}

// Skills: floating gem with one small orbiting gem per skill
export function Gems({ c1, c2, count = 5 }) {
  const core = useRef()
  const ring = useRef()
  useFrame(({ clock }, dt) => {
    if (motion.reduce) return
    core.current.rotation.y += dt * 0.8
    core.current.position.y = 0.32 + Math.sin(clock.elapsedTime * 1.5) * 0.02
    ring.current.rotation.y += dt * 0.5
  })
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.12, 0.17, 0.1, 8]} />
        <M color={c2} />
      </mesh>
      <mesh ref={core} position={[0, 0.32, 0]}>
        <octahedronGeometry args={[0.13, 0]} />
        <M color={c1} emissive={c1} emissiveIntensity={0.35} />
      </mesh>
      <group ref={ring} position={[0, 0.32, 0]}>
        {Array.from({ length: count }, (_, i) => {
          const a = (i / count) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.3, Math.sin(a * 2) * 0.05, Math.sin(a) * 0.3]}>
              <octahedronGeometry args={[0.05, 0]} />
              <M color={c2} emissive={c2} emissiveIntensity={0.3} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}
