import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { buildLogoParts, LOGO_W, LOGO_H, LOGO_ASPECT } from './logoGeometry'
import { S, ease, range, lerp } from '../state'

const LOGO_URL = `${process.env.PUBLIC_URL || ''}/logo/alphai-logo-2.svg` // the original brand SVG (same file the header uses)

function useLogoParts() {
  const [parts, setParts] = useState(null)
  useEffect(() => {
    let dead = false
    fetch(LOGO_URL).then((r) => r.text()).then((t) => { if (!dead) setParts(buildLogoParts(t)) }).catch(() => {})
    return () => { dead = true }
  }, [])
  useEffect(() => () => { if (parts) parts.forEach((p) => p.geometry.dispose()) }, [parts])
  return parts
}

function materials(compact) {
  const base = { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6, ior: 1.5 }
  if (compact) {
    // no refraction pass on phones/tablets: tinted translucent glass keeps the look at a fraction of the cost
    return {
      word: new THREE.MeshPhysicalMaterial({ ...base, color: '#dfe5f0', metalness: 0.15, transparent: true, opacity: 0.78 }),
      disc: new THREE.MeshPhysicalMaterial({ ...base, color: '#bf2025', metalness: 0.1, transparent: true, opacity: 0.92 }),
      glyph: new THREE.MeshPhysicalMaterial({ ...base, color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.25 }),
    }
  }
  const glass = { ...base, transmission: 1, thickness: 42, dispersion: 7, specularIntensity: 1, attenuationDistance: 400 }
  return {
    word: new THREE.MeshPhysicalMaterial({ ...glass, color: '#eef2fa', attenuationColor: new THREE.Color('#ffffff') }),
    disc: new THREE.MeshPhysicalMaterial({ ...glass, color: '#ff4a50', transmission: 0.9, attenuationColor: new THREE.Color('#bf2025'), attenuationDistance: 70 }),
    glyph: new THREE.MeshPhysicalMaterial({ ...base, color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.3, transmission: 0.15, thickness: 10 }),
  }
}

export default function GlassLogo({ compact }) {
  const parts = useLogoParts()
  const mats = useMemo(() => materials(compact), [compact])
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])

  const group = useRef()
  const dockedAt = useRef(null)
  const { camera, size } = useThree()
  const unit = LOGO_W // normalise geometry (svg units) to world units
  const scaleN = 1 / unit

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const hp = S.cur.hero
    const d = ease(range(hp, 0.02, 0.34))
    const H = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    const W = H * (size.width / size.height)
    const worldPerPx = H / size.height

    // 1) opening: big, floating, centred
    const startW = Math.min(W * (compact ? 0.78 : 0.5), H * 1.3)
    const startX = 0
    const startY = H * 0.03 + Math.sin(t * 0.9) * 0.05

    // 2) dock: measured from the real header logo so the hand-off lands exactly on it
    let endX = -W / 2 + 0.7, endY = H / 2 - 0.3, endW = 0.5
    const el = document.querySelector('.header_new_logo') || document.querySelector('.logo-small')
    if (el) {
      const r = el.getBoundingClientRect()
      if (r.width > 0) {
        endX = (r.left + r.width / 2 - size.width / 2) * worldPerPx
        endY = -(r.top + r.height / 2 - size.height / 2) * worldPerPx
        endW = Math.min(r.width, r.height * LOGO_ASPECT) * worldPerPx
      }
    }

    const intro = ease(range(t, 0.1, 1.6)) // one-time entrance
    const w = lerp(startW, endW, d) * (0.82 + 0.18 * intro)
    const s = w * scaleN // geometry is in svg units; world width = w
    const arc = Math.sin(d * Math.PI)
    g.position.set(lerp(startX, endX, d) + arc * W * 0.04, lerp(startY, endY, d) + arc * H * 0.07, 0)
    g.scale.set(s, s, s * lerp(1, 0.4, d))
    const sway = 1 - d
    g.rotation.set(
      Math.sin(t * 0.55) * 0.14 * sway + arc * 0.18,
      Math.sin(t * 0.42) * 0.42 * sway + arc * 0.95 - (1 - intro) * 0.8,
      Math.sin(t * 0.33) * 0.03 * sway,
    )

    // hand-off to the real header logo (CSS fades the DOM logo in) — continuous, never two logos animating
    const docked = d > 0.985
    if (docked && dockedAt.current === null) dockedAt.current = t
    if (!docked) dockedAt.current = null
    if (S.dockedRef.v !== docked) {
      S.dockedRef.v = docked
      document.body.classList.toggle('h3d-docked', docked)
    }
    g.visible = S.cur.close < 0.28 && !(docked && t - dockedAt.current > 0.3) && intro > 0
  })

  if (!parts) return null
  return (
    <group ref={group}>
      {/* svg is y-down: flip, then centre on the viewBox so scaling/rotation pivot is the logo centre */}
      <group scale={[1, -1, 1]} position={[-LOGO_W / 2, LOGO_H / 2, -14]}>
        {parts.map((p, i) => (
          <mesh key={i} geometry={p.geometry} material={mats[p.kind]} position={[0, 0, p.z]} />
        ))}
      </group>
    </group>
  )
}
