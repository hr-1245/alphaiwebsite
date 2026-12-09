import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { S, damp, range } from '../state'

const BG = { dark: new THREE.Color('#0a0b10'), light: new THREE.Color('#eceff4'), close: new THREE.Color('#04050a') }
const tmp = new THREE.Color()

/** Scene background, environment intensity, pointer tracking — everything that follows theme + scroll. */
export function SceneRoot() {
  const { scene, gl } = useThree()
  const mix = useRef(S.theme === 'light' ? 1 : 0)
  useEffect(() => { scene.background = new THREE.Color(BG.dark); return () => { scene.background = null } }, [scene])

  useFrame((_, dt) => {
    mix.current = damp(mix.current, S.theme === 'light' ? 1 : 0, 5, dt)
    const dark = range(S.cur.close, 0.22, 0.4) // dark environment arrives behind the closing shutters
    tmp.copy(BG.dark).lerp(BG.light, mix.current).lerp(BG.close, dark)
    scene.background.copy(tmp)
    scene.environmentIntensity = THREE.MathUtils.lerp(1.0, 0.85, mix.current) * THREE.MathUtils.lerp(1, 0.7, dark)
    gl.toneMappingExposure = THREE.MathUtils.lerp(1.0, 1.05, mix.current)
  })

  // procedural studio lighting (no HDR download): soft boxes the glass logo reflects and refracts
  return (
    <Environment resolution={256} frames={1} environmentIntensity={1}>
      <Lightformer form="rect" intensity={6} position={[0, 5, -6]} scale={[14, 2.2, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={3.5} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#ffd9dc" />
      <Lightformer form="rect" intensity={3.5} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#cfe0ff" />
      <Lightformer form="ring" intensity={4} position={[0, -4, 3]} scale={5} color="#bf2025" />
      <Lightformer form="circle" intensity={2} position={[0, 0, 8]} scale={4} color="#ffffff" />
    </Environment>
  )
}

/** Thin emissive bars far behind the logo: gives the glass something to refract so the dispersion reads as a rainbow edge. */
export function BackdropField({ count = 46 }) {
  const ref = useRef()
  const data = useMemo(() => {
    const r = (a, b) => a + Math.random() * (b - a)
    return Array.from({ length: count }, () => ({
      x: r(-9, 9), y: r(-5, 5), z: r(-7, -3), s: r(0.4, 2.8), speed: r(0.05, 0.25), rot: r(-0.5, 0.5),
      c: Math.random() < 0.22 ? 0 : 1,
    }))
  }, [count])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const col = useMemo(() => new THREE.Color(), [])
  const mat = useRef()

  useEffect(() => {
    const m = ref.current
    data.forEach((d, i) => { m.setColorAt(i, col.set(d.c ? '#ffffff' : '#bf2025')) })
    m.instanceColor.needsUpdate = true
  }, [data, col])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const m = ref.current
    const hide = S.cur.close > 0.3 || S.cur.ribbon > 0.12
    m.visible = !hide
    if (hide) return
    data.forEach((d, i) => {
      dummy.position.set(d.x + Math.sin(t * d.speed + i) * 0.6, d.y + Math.cos(t * d.speed * 0.8 + i) * 0.4, d.z)
      dummy.rotation.set(0, 0, d.rot)
      dummy.scale.set(0.05, d.s, 1)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    if (mat.current) mat.current.color.set(S.theme === 'light' ? '#4a4f5c' : '#cfd3dc') // opaque on purpose: only opaque objects are refracted by the glass logo
  })

  return (
    <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial ref={mat} toneMapped={false} />
    </instancedMesh>
  )
}
