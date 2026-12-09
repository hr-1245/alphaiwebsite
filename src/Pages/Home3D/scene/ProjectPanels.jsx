import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { createPanelMaterial, createPanelGeometry } from './clothMaterial'
import { S, clamp, lerp, damp, ease, range } from '../state'

// Where each grid panel enters from (fractions of viewport W/H) — different direction per panel
const FLY = [
  [-1.5, 0.35, -1.5, 0.5, -0.9, 0.6], [1.5, 0.45, -0.5, -0.4, 0.8, -0.5], [0.1, 1.5, -2.5, 0.9, 0.2, 0.3],
  [-1.3, -1.3, 0.8, -0.7, -0.6, 0.4], [1.3, -1.2, -1.2, 0.6, 0.5, -0.7],
]

export default function ProjectPanels({ products, assets, compact }) {
  const { camera, size } = useThree()
  const geo = useMemo(() => createPanelGeometry(1, 1, compact ? 16 : 30, compact ? 10 : 20), [compact])
  const mats = useMemo(() => assets.map((a) => createPanelMaterial(a.cover, a.blueprint)), [assets])
  const meshes = useRef([])
  const prev = useRef(products.map(() => new THREE.Vector3()))
  const lastY = useRef(0)
  const vTmp = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => () => { geo.dispose(); mats.forEach((m) => m.dispose()) }, [geo, mats])

  const H = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
  const W = H * (size.width / size.height)
  // S-shaped path: rises from below the viewport, sweeps left→right→left, swings past the camera, exits right & back
  const curve = useMemo(() => {
    const a = W / 2
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.45 * a, -0.95 * H, -2.5), new THREE.Vector3(0.55 * a, -0.42 * H, -1.2),
      new THREE.Vector3(-0.5 * a, -0.02 * H, 0.4), new THREE.Vector3(0.7 * a, 0.2 * H, 2.9),
      new THREE.Vector3(1.25 * a, 0.5 * H, -0.5), new THREE.Vector3(1.75 * a, 0.85 * H, -7),
    ], false, 'centripetal')
  }, [W, H])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const rp = S.cur.ribbon, gp = S.cur.grid
    const sc = window.scrollY, scrollV = clamp((sc - lastY.current) / Math.max(dt, 0.001) / 2400, -1, 1)
    lastY.current = sc
    const worldPerPx = H / size.height
    const pw = Math.min(1.7, W * 0.62), ph = pw / 1.6
    const hov = S.hover
    const closeHide = S.cur.close > 0.28

    meshes.current.forEach((m, i) => {
      if (!m) return
      const u = m.material.uniforms
      const a = assets[i]
      u.uTime.value = t
      if (a.preview && u.uTexB.value !== a.preview) u.uTexB.value = a.preview

      let visible = false, opacity = 1
      if (gp > 0.001 && !compact) {
        // ---- cloth portfolio grid: panels fly in from different directions and settle on the DOM card slots
        const card = S.cards[i]
        if (card) {
          const r = card.getBoundingClientRect()
          const rx = (r.left + r.width / 2 - size.width / 2) * worldPerPx
          const ry = -(r.top + r.height / 2 - size.height / 2) * worldPerPx
          const f = ease(range(gp, 0.02 + i * 0.045, 0.5 + i * 0.045))
          const fl = FLY[i % FLY.length]
          const out = range(S.cur.servicesIn, 0.55, 1)
          m.position.set(lerp(fl[0] * W, rx, f), lerp(fl[1] * H, ry, f), lerp(fl[2] * 2, 0, f) - out * 2.5 + (hov === i ? 0.18 : 0))
          m.rotation.set(fl[3] * (1 - f), fl[4] * (1 - f), fl[5] * (1 - f))
          const sx = r.width * worldPerPx * (hov === i ? 1.035 : 1)
          m.scale.set(sx, sx / 1.6, 1)
          u.uBend.value = 0
          u.uWind.value = lerp(0.16, 0.04, f) + (hov === i ? 0.02 : 0)
          u.uAspect.value.set(1.6, 1)
          opacity = range(f, 0, 0.18) * (1 - out)
          visible = opacity > 0.01

          // hover: cursor-responsive deformation, de-emphasise siblings, swap to preview/detail face
          const isH = hov === i
          u.uPointerForce.value = damp(u.uPointerForce.value, isH ? 1 : 0, 6, dt)
          u.uMix.value = damp(u.uMix.value, isH ? 1 : 0, 7, dt)
          u.uDim.value = damp(u.uDim.value, hov >= 0 && !isH ? 0.55 : 0, 6, dt)
          if (isH) {
            u.uPointer.value.x = damp(u.uPointer.value.x, S.hoverUv.u, 14, dt)
            u.uPointer.value.y = damp(u.uPointer.value.y, S.hoverUv.v, 14, dt)
          }
          u.uVel.value.x = damp(u.uVel.value.x, isH ? clamp(S.pointer.vx * 0.006, -1, 1) : 0, 8, dt)
          u.uVel.value.y = damp(u.uVel.value.y, isH ? clamp(-S.pointer.vy * 0.006, -1, 1) : 0, 8, dt)
          // inertial bending from motion (flight speed + scroll)
          const speed = vTmp.copy(m.position).distanceTo(prev.current[i]) / Math.max(dt, 0.001)
          prev.current[i].copy(m.position)
          u.uInertia.value = damp(u.uInertia.value, clamp(speed * 0.05, 0, 0.9) + scrollV * 0.35, 5, dt)
        }
      } else if (rp > 0.001 && rp < 0.999) {
        // ---- curved ribbon: rise along the S path, pass close to camera, rotate away
        const ti = clamp((rp - i * 0.1) / 0.58)
        if (ti > 0 && ti < 1) {
          const e = ti * ti * (3 - 2 * ti) * 0.35 + ti * 0.65
          curve.getPoint(e, vTmp)
          m.position.copy(vTmp)
          const away = range(e, 0.62, 1)
          m.rotation.set(0.12 * Math.sin(e * 6.0) + away * 0.3, -(vTmp.x / (W / 2)) * 0.3 + away * 1.25, -Math.cos(e * 6.28) * 0.12 + away * 0.5)
          const k = compact ? 0.85 : 1
          m.scale.set(pw * k, ph * k, 1)
          u.uBend.value = 0.9
          u.uWind.value = 0.05 + Math.sin(t + i) * 0.01
          u.uInertia.value = damp(u.uInertia.value, 0.25 + Math.abs(scrollV) * 0.5, 4, dt)
          u.uPointerForce.value = 0; u.uMix.value = 0; u.uDim.value = 0
          opacity = range(ti, 0, 0.1) * (1 - range(ti, 0.9, 1))
          visible = true
        }
      }
      m.visible = visible && !closeHide
      u.uOpacity.value = opacity
    })
  })

  return (
    <group>
      {mats.map((mat, i) => (
        <mesh key={products[i].id} ref={(el) => { meshes.current[i] = el }} geometry={geo} material={mat} visible={false} frustumCulled={false} renderOrder={i} />
      ))}
    </group>
  )
}
