import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { GLOBE_R, surfaceFrame } from '../utils/geo'
import { motion, viewFactor } from '../utils/device'

const GLOBE_DISTANCE = 7.5 // camera distance in globe view
const COUNTRY_DISTANCE = 3.1 // camera distance in a country view
const TILT = THREE.MathUtils.degToRad(38) // how far the camera sits "south" of a country
const GALLERY_DISTANCE = 2.3 // measured from the cards
const GALLERY_TILT = THREE.MathUtils.degToRad(12)
// touch: one finger rotates, two fingers pinch-zoom (and rotate)
const TOUCHES = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }

// Spherical interpolation between two unit vectors (keeps the camera on a smooth arc)
function slerpDir(a, b, k, angle) {
  if (angle < 1e-4) return b.clone()
  const s = Math.sin(angle)
  return a.clone().multiplyScalar(Math.sin((1 - k) * angle) / s).addScaledVector(b, Math.sin(k * angle) / s)
}

// focus = country id, or null for the globe overview
export default function CameraRig({ focus, countries, reduce }) {
  const controls = useRef()
  const camera = useThree((s) => s.camera)
  const get = useThree((s) => s.get)
  const previous = useRef(null)
  const tween = useRef(null)
  const flying = useRef(false)

  useEffect(() => {
    const ctl = controls.current
    if (!ctl || previous.current === focus) return
    previous.current = focus

    const { size } = get()
    const f = viewFactor(size.width / size.height)

    // Where the camera starts and where it must end up
    const fromPos = camera.position.clone()
    const fromLook = ctl.target.clone()
    let toPos
    let toLook
    const fromUp = camera.up.clone()
    let toUp = new THREE.Vector3(0, 1, 0)
    const country = countries.find((c) => c.id === focus)
    if (country) {
      const fr = surfaceFrame(country.lat, country.lon)
      toPos = fr.normal.clone().multiplyScalar(Math.cos(TILT)).addScaledVector(fr.south, Math.sin(TILT)).multiplyScalar(COUNTRY_DISTANCE * f)
      toLook = fr.normal.clone().multiplyScalar(GLOBE_R + 0.15)
      toUp = fr.normal // keeps southern-hemisphere countries upright
      if (['college', 'personal', 'professional'].includes(country.id)) {
        // galleries: aim at the cards and step back so the whole card fits
        toLook = fr.normal.clone().multiplyScalar(GLOBE_R + 0.65)
        toPos = toLook.clone()
          .addScaledVector(fr.south, Math.cos(GALLERY_TILT) * GALLERY_DISTANCE * f)
          .addScaledVector(fr.normal, Math.sin(GALLERY_TILT) * GALLERY_DISTANCE * f)
      }
    } else {
      toPos = fromPos.clone().normalize().multiplyScalar(GLOBE_DISTANCE * f)
      toLook = new THREE.Vector3(0, 0, 0)
    }

    const dirA = fromPos.clone().normalize()
    const dirB = toPos.clone().normalize()
    if (dirA.angleTo(dirB) > 3.1) dirB.add(new THREE.Vector3(0.1, 0.1, 0)).normalize() // avoid exact opposite side
    const angle = dirA.angleTo(dirB)
    const rA = fromPos.length()
    const rB = toPos.length()
    const lift = Math.min(1, angle) // arc height: bigger trips fly higher

    // Free the controls while the camera is flying
    flying.current = true
    ctl.enabled = false
    ctl.autoRotate = false
    ctl.minDistance = 0.5
    ctl.maxDistance = 30

    const p = { k: 0 }
    tween.current?.kill()
    tween.current = gsap.to(p, {
      k: 1,
      duration: motion.reduce ? 0.01 : 1.6 + angle * 0.6, // reduced motion = instant jump
      ease: 'power2.inOut',
      onUpdate: () => {
        const k = p.k
        const dir = slerpDir(dirA, dirB, k, angle)
        const r = THREE.MathUtils.lerp(rA, rB, k) + (motion.reduce ? 0 : Math.sin(Math.PI * k) * lift)
        camera.position.copy(dir).multiplyScalar(r)
        camera.up.lerpVectors(fromUp, toUp, k).normalize()
        ctl.target.lerpVectors(fromLook, toLook, k)
        ctl.update()
      },
      onComplete: () => {
        flying.current = false
        if (!country) {
          // back in globe view: let the visitor drag, zoom and auto-rotate again
          ctl.minDistance = 3.8
          ctl.maxDistance = 16
          ctl.enabled = true
          ctl.autoRotate = !motion.reduce
        }
      },
    })
  }, [focus, countries, camera, get])

  // auto-rotate only in globe view and only when motion is allowed
  useEffect(() => {
    const ctl = controls.current
    if (ctl) ctl.autoRotate = !reduce && !focus && !flying.current
  }, [reduce, focus])

  useEffect(() => () => tween.current?.kill(), [])

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      enableDamping
      autoRotateSpeed={0.6}
      minDistance={3.8}
      maxDistance={16}
      touches={TOUCHES}
    />
  )
}
