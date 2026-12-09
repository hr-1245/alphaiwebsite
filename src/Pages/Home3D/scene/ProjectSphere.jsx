import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { createPanelMaterial, createPanelGeometry } from './clothMaterial'
import { S, ease, range } from '../state'

/** Dark closing world: AlphaISolutions products orbiting a slowly rotating sphere. */
export default function ProjectSphere({ assets, compact }) {
  const { camera, size } = useThree()
  const group = useRef()
  const R = 1.35
  const geo = useMemo(() => createPanelGeometry(1, 0.625, 10, 6), [])
  const mats = useMemo(() => assets.map((a) => { const m = createPanelMaterial(a.cover, a.blueprint); m.uniforms.uWind.value = 0.02; m.uniforms.uEdge.value = 0.6; return m }), [assets])
  const meshes = useRef([])
  const shell = useMemo(() => new THREE.IcosahedronGeometry(R, compact ? 2 : 3), [compact])
  const wire = useMemo(() => new THREE.MeshBasicMaterial({ color: '#bf2025', wireframe: true, transparent: true, opacity: 0.28 }), [])
  const core = useMemo(() => new THREE.MeshStandardMaterial({ color: '#07080c', roughness: 0.5, metalness: 0.7 }), [])
  const dotsGeo = useMemo(() => {
    const n = compact ? 160 : 420, pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = R * (1.45 + Math.random() * 0.9), s = Math.sqrt(1 - u * u)
      pos.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); return g
  }, [compact])
  const dotsMat = useMemo(() => new THREE.PointsMaterial({ color: '#ffffff', size: 0.018, transparent: true, opacity: 0.55 }), [])
  const wp = useMemo(() => new THREE.Vector3(), [])

  // panel slots: two tilted rings so every product has depth and a clear order
  const slots = useMemo(() => assets.map((_, i) => {
    const ring = i % 2, n = Math.ceil(assets.length / 2)
    const ang = (Math.floor(i / 2) / n) * Math.PI * 2 + ring * 0.9
    const lat = ring ? -0.35 : 0.3
    const r = R * 1.28
    return new THREE.Vector3(Math.cos(ang) * Math.cos(lat) * r, Math.sin(lat) * r, Math.sin(ang) * Math.cos(lat) * r)
  }), [assets])

  useEffect(() => {
    meshes.current.forEach((m, i) => { if (m) { m.position.copy(slots[i]); m.lookAt(slots[i].clone().multiplyScalar(2)) } })
  }, [slots])
  useEffect(() => () => { [geo, shell, wire, core, dotsGeo, dotsMat].forEach((o) => o.dispose()); mats.forEach((m) => m.dispose()) }, [geo, shell, wire, core, dotsGeo, dotsMat, mats])

  useFrame((state) => {
    const g = group.current
    const t = state.clock.elapsedTime
    const appear = ease(range(S.cur.close, 0.4, 0.62))
    g.visible = appear > 0.01
    if (!g.visible) return
    const H = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    const W = H * (size.width / size.height)
    const k = Math.min(1, (W * 0.34) / R, (H * 0.34) / R) * (compact ? 1.25 : 1.15)
    g.scale.setScalar(Math.max(0.35, k) * appear)
    g.position.set(0, compact ? H * 0.12 : 0.05, 0)
    g.rotation.set(0.22, t * 0.14 + S.cur.close * 2.4, 0.05)   // slow orbit + subtle scroll response
    meshes.current.forEach((m, i) => {
      if (!m) return
      m.getWorldPosition(wp)
      const u = m.material.uniforms
      u.uTime.value = t
      const depth = THREE.MathUtils.clamp((-wp.z / (R * k)) * 0.5 + 0.5, 0, 1) // 1 = far side
      u.uDim.value = depth * 0.7
      u.uOpacity.value = appear * (1 - depth * 0.25)
    })
  })

  return (
    <group ref={group} visible={false}>
      <mesh geometry={shell} material={wire} />
      <mesh scale={0.97}><sphereGeometry args={[R, 48, 32]} /><primitive object={core} attach="material" /></mesh>
      <points geometry={dotsGeo} material={dotsMat} />
      {mats.map((mat, i) => (
        <mesh key={i} ref={(el) => { meshes.current[i] = el }} geometry={geo} material={mat} scale={[0.95, 0.95, 1]} frustumCulled={false} />
      ))}
    </group>
  )
}
