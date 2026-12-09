import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'

export const LOGO_W = 558.52
export const LOGO_H = 154.15
export const LOGO_ASPECT = LOGO_W / LOGO_H

// The SVG colours its shapes through <style> classes, which SVGLoader ignores.
// Inline the fills (same values as the file's own .cls-1/.cls-2/.cls-3) so we can classify the parts.
const CLASS_FILL = { 'cls-1': '#ffffff', 'cls-2': '#bf2025', 'cls-3': '#2d2d2d' }
const KIND = { '#ffffff': 'glyph', '#bf2025': 'disc', '#2d2d2d': 'word' }

export function buildLogoParts(svgText) {
  const text = svgText.replace(/class="(cls-\d)"/g, (_, c) => `fill="${CLASS_FILL[c]}" stroke="none"`)
  const data = new SVGLoader().parse(text)
  const parts = []
  data.paths.forEach((path) => {
    const kind = KIND[`#${path.color.getHexString()}`] || 'word'
    const shapes = SVGLoader.createShapes(path)
    const depth = kind === 'glyph' ? 16 : 26
    const geometry = new THREE.ExtrudeGeometry(shapes, {
      depth, curveSegments: 14, bevelEnabled: true, bevelThickness: 3.5, bevelSize: 2.5, bevelSegments: 5,
    })
    parts.push({ kind, geometry, z: kind === 'glyph' ? 20 : 0 })
  })
  return parts
}
