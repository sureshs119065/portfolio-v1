// Device + preference helpers (read once at load)
const mq = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches

export const isTouch = mq('(pointer: coarse)')
// lighter mode: touch devices and small screens get fewer polygons, fewer stars, lower pixel ratio
export const isLight = isTouch || (typeof window !== 'undefined' && window.innerWidth < 700)

// shared, mutable flag read by the 3D scenes (set from App)
export const motion = { reduce: mq('(prefers-reduced-motion: reduce)') }

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

// On tall/narrow screens the camera has to sit further back so the scene fits
export function viewFactor(aspect) {
  return aspect >= 1.2 ? 1 : Math.min(1.9, 1.2 / aspect)
}
