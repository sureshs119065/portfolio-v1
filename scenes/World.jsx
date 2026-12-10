import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { countries, sections, galleries } from '../data'
import { isLight } from '../utils/device'
import Globe from './Globe'
import Plane from './Plane'
import CameraRig from './CameraRig'
import CountryScene from './CountryScene'
import GalleryScene from './GalleryScene'
import ContactScene from './ContactScene'

// A light that always sits at the camera so every country is lit
function Headlight() {
  const light = useRef()
  useFrame(({ camera }) => light.current.position.copy(camera.position))
  return <directionalLight ref={light} intensity={1.4} />
}

export default function World({ focus, reduce, onSelect, onOpen, onView }) {
  const country = countries.find((c) => c.id === focus)
  let scene = null
  if (country) {
    if (sections[focus]) scene = <CountryScene key={focus} country={country} items={sections[focus]} onOpen={onOpen} />
    else if (galleries[focus]) scene = <GalleryScene key={focus} country={country} galleryId={focus} items={galleries[focus]} onView={onView} onInfo={onOpen} />
    else if (focus === 'contact') scene = <ContactScene key={focus} country={country} />
  }

  return (
    <>
      <color attach="background" args={['#0B1020']} />
      <ambientLight intensity={0.55} />
      <Headlight />
      <Stars radius={60} depth={30} count={isLight ? 400 : 1500} factor={3} fade />
      <Stars radius={30} depth={10} count={isLight ? 100 : 350} factor={1.6} saturation={0} fade speed={reduce ? 0 : 0.6} />
      <Globe countries={countries} focus={focus} onSelect={onSelect} />
      {!focus && <Plane countries={countries} />}
      {scene}
      <CameraRig focus={focus} countries={countries} reduce={reduce} />
      {/* off on mobile, and in galleries so design colours stay true */}
      {!isLight && !galleries[focus] && (
        <EffectComposer>
          <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.55} luminanceSmoothing={0.3} />
        </EffectComposer>
      )}
    </>
  )
}
