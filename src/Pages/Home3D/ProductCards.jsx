import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { S } from './state'
import { drawProduct } from './productArt'

// Branded cover art as an <img> for the non-WebGL / tablet / phone layouts (same art the 3D panels use).
function useCoverImages(products, enabled) {
  const [urls, setUrls] = useState(() => products.map(() => null))
  useEffect(() => {
    if (!enabled) return undefined
    let dead = false
    const render = () => {
      if (dead) return
      setUrls(products.map((p, i) => {
        const c = drawProduct(p, i, 'cover', 768, 480, render)
        try { const d = c.toDataURL('image/webp', 0.85); return d && d.length > 100 ? d : null } catch (e) { return null }
      }))
    }
    const t = (document.fonts && document.fonts.ready) ? document.fonts.ready.then(render) : Promise.resolve(render())
    return () => { dead = true; void t }
  }, [products, enabled])
  return urls
}

function ProductCard({ p, i, mode, open, onToggle }) {
  const full = mode === 'full'
  const setHover = (on, e) => {
    if (!full) return
    if (on) {
      S.hover = i
      if (e && e.currentTarget) {
        const r = e.currentTarget.getBoundingClientRect()
        S.hoverUv.u = (e.clientX - r.left) / r.width
        S.hoverUv.v = 1 - (e.clientY - r.top) / r.height
      }
    } else if (S.hover === i) S.hover = -1
  }
  const onMove = (e) => {
    if (!full || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    S.hoverUv.u = (e.clientX - r.left) / r.width
    S.hoverUv.v = 1 - (e.clientY - r.top) / r.height
  }
  return (
    <article
      className={`h3d-card h3d-card--${i + 1}${open ? ' is-open' : ''}`}
      ref={(el) => { S.cards[i] = el }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true, e)}
      onPointerMove={onMove}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(false)}
      onFocus={() => { if (full) { S.hover = i; S.hoverUv.u = 0.5; S.hoverUv.v = 0.5 } }}
      onBlur={(e) => { if (full && !e.currentTarget.contains(e.relatedTarget) && S.hover === i) S.hover = -1 }}
    >
      {!full && (
        <div className="h3d-card__face" style={p.preview && p.preview.image ? { backgroundImage: `url(${p.preview.image})` } : undefined}>
          {p.coverUrl && !(p.preview && p.preview.image) && <img src={p.coverUrl} alt={`${p.name} — ${p.category}`} width="768" height="480" loading="lazy" />}
        </div>
      )}
      <div className="h3d-card__info">
        <p className="h3d-card__cat">{p.category}</p>
        <h3>{p.name}</h3>
        <p className="h3d-card__head">{p.headline}</p>
        {!full && (
          <button type="button" className="h3d-card__toggle" aria-expanded={open} aria-controls={`h3d-more-${p.id}`} onClick={onToggle}>
            {open ? 'Hide details' : 'Show details'}<span aria-hidden="true"> {open ? '–' : '+'}</span>
          </button>
        )}
        <div className="h3d-card__more" id={`h3d-more-${p.id}`}>
          <p>{p.detail}</p>
          <ul className="h3d-tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          <Link to={p.href} className="h3d-card__link" aria-label={`${p.name}: ${p.href === '/contactus' ? 'discuss a product fit' : 'learn more'}`}>
            {p.href === '/contactus' ? 'Explore a product fit' : 'Learn more'} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  )
}

export default function ProductCards({ products, mode }) {
  const [open, setOpen] = useState(-1)
  const urls = useCoverImages(products, mode !== 'full')
  return (
    <div className="h3d-grid" role="list" aria-label="Alphai flagship products">
      {products.map((p, i) => (
        <div role="listitem" className={`h3d-grid__cell h3d-grid__cell--${i + 1}`} key={p.id}>
          <ProductCard p={{ ...p, coverUrl: urls[i] }} i={i} mode={mode} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
        </div>
      ))}
    </div>
  )
}
