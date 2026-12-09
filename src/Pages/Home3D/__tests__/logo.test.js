/** @jest-environment jsdom */
import fs from 'fs'
import * as THREE from 'three'
import { buildLogoParts, LOGO_W, LOGO_H } from '../scene/logoGeometry'
test('real logo SVG becomes classified, correctly-sized extruded geometry', () => {
  const parts = buildLogoParts(fs.readFileSync('public/logo/alphai-logo-2.svg', 'utf8'))
  const kinds = parts.reduce((a, p) => ({ ...a, [p.kind]: (a[p.kind] || 0) + 1 }), {})
  console.log('parts', parts.length, JSON.stringify(kinds))
  const box = new THREE.Box3()
  parts.forEach((p) => { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox) })
  const s = box.getSize(new THREE.Vector3()); console.log('bbox', s.x.toFixed(1), s.y.toFixed(1), s.z.toFixed(1))
  expect(kinds).toEqual({ word: 5, disc: 1, glyph: 2 })
  expect(Math.abs(s.x - LOGO_W)).toBeLessThan(12); expect(Math.abs(s.y - LOGO_H)).toBeLessThan(12)
  parts.forEach((p) => expect(p.geometry.attributes.position.count).toBeGreaterThan(100))
})
