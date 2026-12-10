import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import { isLight } from '../utils/device'
import World from './World'

// Lazy-loaded entry for everything that needs three.js
export default function Scene3D({ camera, paused, onProgress, world }) {
  const { active, loaded, total } = useProgress()

  useEffect(() => {
    onProgress({ value: total ? 60 + (40 * loaded) / total : 60, done: total > 0 && !active })
  }, [active, loaded, total, onProgress])

  return (
    <Canvas
      camera={camera}
      frameloop={paused ? 'never' : 'always'}
      dpr={isLight ? [1, 1.5] : [1, 2]}
      gl={{ antialias: !isLight }}
    >
      <World {...world} />
    </Canvas>
  )
}
