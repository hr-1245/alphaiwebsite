import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { S, clamp, ease, range } from '../state'

const N = 12 // twelve shutter panels

/** Twelve metal shutters close over the portfolio, then retract to reveal the dark 3D world. */
export default function Shutters() {
  const { camera, size } = useThree()
  const refs = useRef([])
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1), [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0a0c11', metalness: 0.75, roughness: 0.32, envMapIntensity: 0.9 }), [])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])

  useFrame(() => {
    const c = S.cur.close
    const z = 3.4
    const H = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - z)
    const W = H * (size.width / size.height)
    const close = range(c, 0.03, 0.3), open = range(c, 0.34, 0.56)
    refs.current.forEach((m, i) => {
      if (!m) return
      const fi = ease(clamp((close - (i / (N - 1)) * 0.45) / 0.55))
      const go = ease(clamp((open - ((N - 1 - i) / (N - 1)) * 0.45) / 0.55))
      const f = fi * (1 - go)
      m.visible = f > 0.002
      if (!m.visible) return
      const w = W / N + 0.01, h = H * 1.04 * f, dir = i % 2 ? -1 : 1 // alternate: even from top, odd from bottom
      m.scale.set(w, h, 1)
      m.position.set(-W / 2 + w / 2 + (i * W) / N - (i * 0.01) / N, dir * (H * 0.52 - h / 2), z)
    })
  })

  return (
    <group>
      {Array.from({ length: N }).map((_, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el }} geometry={geo} material={mat} visible={false} frustumCulled={false} renderOrder={50} />
      ))}
    </group>
  )
}
