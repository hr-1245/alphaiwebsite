import * as THREE from 'three'
import { BRAND } from './data'

// Temporary branded visual treatment for products without approved screenshots.
// Uses only real product name / category / tags + AlphaISolutions brand colours. No fake UI is drawn.
const FONT = "Poppins, Montserrat, 'Segoe UI', Arial, sans-serif"

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
}

function background(ctx, w, h, i) {
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#16181d'); g.addColorStop(0.55, '#0c0d10'); g.addColorStop(1, '#1d0a0c')
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
  const rg = ctx.createRadialGradient(w * (0.2 + 0.15 * (i % 3)), h * 1.05, 10, w * 0.5, h * 0.9, w * 0.8)
  rg.addColorStop(0, 'rgba(191,32,37,0.55)'); rg.addColorStop(1, 'rgba(191,32,37,0)')
  ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h)
}

/** mode 'cover': name + category + tags.  mode 'blueprint': abstract linework (DOM overlay carries the text). */
export function drawProduct(product, index, mode, w = 1024, h = 640, onLate) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c // 2D canvas blocked: callers fall back to the CSS brand gradient
  const u = w / 1024
  background(ctx, w, h, index)

  // fine grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1
  for (let x = 0; x < w; x += 48 * u) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke() }
  for (let y = 0; y < h; y += 48 * u) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke() }

  if (mode === 'blueprint') {
    ctx.strokeStyle = 'rgba(191,32,37,0.8)'; ctx.lineWidth = 2 * u
    for (let k = 1; k <= 5; k++) { ctx.beginPath(); ctx.arc(w * 0.72, h * 0.5, k * 58 * u, 0, Math.PI * 2); ctx.globalAlpha = 0.9 - k * 0.14; ctx.stroke() }
    ctx.globalAlpha = 1
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.font = `700 ${320 * u}px ${FONT}`; ctx.textBaseline = 'middle'
    ctx.fillText(product.code, w * 0.06, h * 0.52)
    ctx.fillStyle = BRAND.red; ctx.fillRect(w * 0.06, h * 0.9, 120 * u, 6 * u)
    return c
  }

  // cover
  ctx.fillStyle = BRAND.red; rr(ctx, 56 * u, 56 * u, 96 * u, 96 * u, 22 * u); ctx.fill()
  ctx.fillStyle = '#fff'; ctx.font = `700 ${40 * u}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(product.code, 104 * u, 106 * u)
  ctx.textAlign = 'left'
  ctx.fillStyle = 'rgba(255,255,255,0.62)'; ctx.font = `500 ${26 * u}px ${FONT}`; ctx.textBaseline = 'alphabetic'
  ctx.fillText(product.category.toUpperCase(), 56 * u, h - 250 * u)
  ctx.fillStyle = '#fff'; ctx.font = `700 ${86 * u}px ${FONT}`
  ctx.fillText(product.name, 56 * u, h - 160 * u, w - 112 * u)
  // tags
  let x = 56 * u; const y = h - 96 * u
  ctx.font = `500 ${22 * u}px ${FONT}`
  product.tags.slice(0, 4).forEach((t) => {
    const tw = ctx.measureText(t).width + 36 * u
    if (x + tw > w - 56 * u) return
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2 * u
    rr(ctx, x, y, tw, 46 * u, 23 * u); ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText(t, x + 18 * u, y + 31 * u)
    x += tw + 12 * u
  })
  // honest interim marker
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = `500 ${18 * u}px ${FONT}`; ctx.textAlign = 'right'
  ctx.fillText('PRODUCT PREVIEW · COMING SOON', w - 56 * u, 92 * u)
  ctx.textAlign = 'left'

  // real brand logo where we have a usable one
  if (product.logo) {
    const img = new Image()
    img.onload = () => {
      const lw = 260 * u, lh = lw * (img.height / img.width)
      ctx.fillStyle = 'rgba(255,255,255,0.94)'; rr(ctx, w - lw - 96 * u, 130 * u, lw + 40 * u, lh + 40 * u, 18 * u); ctx.fill()
      ctx.drawImage(img, w - lw - 76 * u, 150 * u, lw, lh)
      if (onLate) onLate()
    }
    img.src = product.logo
  }
  return c
}

export function makeTexture(canvas, maxAniso = 4) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = maxAniso
  t.generateMipmaps = true
  t.minFilter = THREE.LinearMipmapLinearFilter
  return t
}

/** Loads an approved preview image when one is supplied (product.preview.image), otherwise null. */
export function loadPreview(product, maxAniso = 4) {
  if (!product.preview || !product.preview.image) return Promise.resolve(null)
  return new Promise((resolve) => {
    new THREE.TextureLoader().load(product.preview.image, (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; resolve(t)
    }, undefined, () => resolve(null))
  })
}
