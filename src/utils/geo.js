import * as THREE from 'three'

export const GLOBE_R = 2
const UP = new THREE.Vector3(0, 1, 0)

// Latitude / longitude (degrees) -> point on the globe
export function latLonToVec3(lat, lon, r = GLOBE_R) {
  const phi = THREE.MathUtils.degToRad(90 - lat)
  const theta = THREE.MathUtils.degToRad(lon + 180)
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  )
}

// Local frame standing on the globe surface at lat/lon:
// local x = east (screen right), local y = up out of the surface, local z = south.
// Put a <group position={frame.position} quaternion={frame.quaternion}> and
// anything inside is laid out flat on the surface.
export function surfaceFrame(lat, lon) {
  const normal = latLonToVec3(lat, lon, 1).normalize()
  const east = new THREE.Vector3().crossVectors(UP, normal).normalize()
  const south = new THREE.Vector3().crossVectors(east, normal)
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(east, normal, south)
  )
  const position = normal.clone().multiplyScalar(GLOBE_R)
  return { normal, east, south, quaternion, position }
}
