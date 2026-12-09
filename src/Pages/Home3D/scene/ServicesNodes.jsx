import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { S, ease, range, damp, clamp } from '../state'

// Four capability nodes (AI · Fintech · Consulting · Digital transformation) joined by animated links.
const BASE = [[-0.95, 0.85, 0.2], [0.95, 0.55, -0.2], [-0.8, -0.8, -0.1], [0.9, -0.75, 0.3]]
const PAIRS = [[0, 1], [1, 3], [3, 2], [2, 0], [0, 3], [1, 2]]

export default function ServicesNodes() {
  const { camera, size } = useThree()
  const group = useRef()
  const nodes = useRef([])
  const act = useRef(Array(4).fill(0))
  const linePos = useMemo(() => new Float32Array(PAIRS.length * 6), [])
  const pulsePos = useMemo(() => new Float32Array(PAIRS.length * 3), [])
  const geo = useMemo(() => new THREE.IcosahedronGeometry(0.3, 1), [])
  const edge = useMemo(() => new THREE.EdgesGeometry(geo), [geo])
  const matNode = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#15171d', metalness: 0.6, roughness: 0.25, emissive: '#bf2025', emissiveIntensity: 0, flatShading: true }), [])
  const matEdge = useMemo(() => new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 }), [])
  const lineGeo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(linePos, 3)); return g }, [linePos])
  const pulseGeo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3)); return g }, [pulsePos])
  const matLine = useMemo(() => new THREE.LineBasicMaterial({ color: '#bf2025', transparent: true, opacity: 0.5 }), [])
  const matPulse = useMemo(() => new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, transparent: true, sizeAttenuation: true }), [])
  useEffect(() => () => { [geo, edge, matNode, matEdge, lineGeo, pulseGeo, matLine, matPulse].forEach((o) => o.dispose()) }, [geo, edge, matNode, matEdge, lineGeo, pulseGeo, matLine, matPulse])

  useFrame((state, dt) => {
    const g = group.current
    const t = state.clock.elapsedTime
    const H = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    const W = H * (size.width / size.height)
    const inn = ease(S.cur.servicesIn) * (1 - range(S.cur.close, 0, 0.14))
    g.visible = inn > 0.01
    if (!g.visible) return
    const k = Math.min(1.15, W * 0.16)
    g.position.set(W * 0.24, 0, 0)
    g.scale.setScalar(k * inn)
    g.rotation.set(Math.sin(t * 0.3) * 0.1, t * 0.15 + S.cur.services * 1.2, 0)
    const idx = Math.min(3, Math.floor(S.cur.services * 4))
    BASE.forEach((b, i) => {
      const m = nodes.current[i]
      act.current[i] = damp(act.current[i], i === idx ? 1 : 0, 6, dt)
      const a = act.current[i]
      m.position.set(b[0] + Math.sin(t * 0.7 + i * 1.7) * 0.06, b[1] + Math.cos(t * 0.6 + i) * 0.06, b[2])
      m.scale.setScalar(1 + a * 0.7)
      m.rotation.set(t * 0.3 + i, t * 0.2, 0)
    })
    matNode.emissiveIntensity = 0.0 + clamp(act.current[idx]) * 0.9
    PAIRS.forEach(([p, q], i) => {
      const a = nodes.current[p].position, b = nodes.current[q].position
      linePos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6)
      const f = (t * 0.35 + i / PAIRS.length) % 1
      pulsePos.set([a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f], i * 3)
    })
    lineGeo.attributes.position.needsUpdate = true
    pulseGeo.attributes.position.needsUpdate = true
    matLine.opacity = 0.3 + 0.2 * Math.sin(t * 2) + 0.2
    matPulse.opacity = 0.9
  })

  return (
    <group ref={group} visible={false}>
      {BASE.map((b, i) => (
        <group key={i} ref={(el) => { nodes.current[i] = el }}>
          <mesh geometry={geo} material={matNode} />
          <lineSegments geometry={edge} material={matEdge} scale={1.003} />
        </group>
      ))}
      <lineSegments geometry={lineGeo} material={matLine} frustumCulled={false} />
      <points geometry={pulseGeo} material={matPulse} frustumCulled={false} />
    </group>
  )
}
