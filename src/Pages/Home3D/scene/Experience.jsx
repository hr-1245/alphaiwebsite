import React, { useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { S, damp } from '../state'
import { products } from '../data'
import { SceneRoot, BackdropField } from './World'
import GlassLogo from './GlassLogo'
import ProjectPanels from './ProjectPanels'
import ServicesNodes from './ServicesNodes'
import ProjectSphere from './ProjectSphere'
import Shutters from './Shutters'
import { useProductAssets } from './assets'

// Damps raw ScrollTrigger progress into the smoothed values the scene reads (runs before everything else).
function Tick() {
  useFrame((_, dt) => {
    Object.keys(S.cur).forEach((k) => { S.cur[k] = damp(S.cur[k], S.target[k], 7, Math.min(dt, 0.05)) })
    S.pointer.vx *= 0.88; S.pointer.vy *= 0.88
  }, -10)
  return null
}

function Content({ compact }) {
  const assets = useProductAssets(products, compact)
  return (
    <>
      <SceneRoot />
      <Tick />
      <BackdropField count={compact ? 24 : 46} />
      <GlassLogo compact={compact} />
      <ProjectPanels products={products} assets={assets} compact={compact} />
      {!compact && <ServicesNodes />}
      <ProjectSphere assets={assets} compact={compact} />
      <Shutters />
    </>
  )
}

/** The single persistent WebGL renderer for the whole home page. */
export default function Experience({ compact, active, onFail }) {
  const [dpr, setDpr] = useState(compact ? [1, 1.5] : [1, 2])
  useEffect(() => setDpr(compact ? [1, 1.5] : [1, 2]), [compact])
  return (
    <Canvas
      className="h3d-canvas"
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 6], fov: 35, near: 0.1, far: 60 }}
      gl={{ antialias: !compact, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onFail && onFail() })
      }}
      aria-hidden="true"
    >
      <Content compact={compact} />
    </Canvas>
  )
}
