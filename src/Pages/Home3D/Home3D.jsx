import React, { Suspense, useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import HelmetSco from '../HelmetSco'
import { backgroundUrl, localBusinessJsonLd, getWebPageJsonLd } from './seo'
import { products, services } from './data'
import { S, lerp } from './state'
import { useTheme, useMode } from './useEnv'
import ProductCards from './ProductCards'
import ContentSections from './ContentSections'
import RgbHeading from './RgbHeading'
import './home3d.css'

gsap.registerPlugin(ScrollTrigger)
const Experience = React.lazy(() => import('./scene/Experience')) // three.js is code-split out of the main bundle

const split = (text) => text.split(' ').map((w, wi, arr) => (
  <React.Fragment key={wi}>
    <span className="w">{[...w].map((c, i) => <span className="ch" key={i}>{c}</span>)}</span>{wi < arr.length - 1 ? ' ' : ''}
  </React.Fragment>
))

function ThemeToggle({ theme, setTheme }) {
  const light = theme === 'light'
  return (
    <button type="button" className="h3d-theme" onClick={() => setTheme(light ? 'dark' : 'light')} aria-pressed={light} aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'}>
      {light
        ? <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
        : <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor" /><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></g></svg>}
    </button>
  )
}

export default function Home3D() {
  const [theme, setTheme] = useTheme()
  const { mode, reduced } = useMode()
  const [failed, setFailed] = useState(false)
  const eff = failed ? 'static' : mode
  const isStatic = eff === 'static'
  const compact = eff === 'compact'
  const [active, setActive] = useState(true)
  const [svc, setSvc] = useState(0)
  const root = useRef(null)
  const refs = { hero: useRef(), ribbon: useRef(), grid: useRef(), services: useRef(), close: useRef(), exp: useRef() }

  // page-scoped body classes (header overrides in home3d.css only apply while this page is mounted)
  useEffect(() => {
    document.body.classList.add('h3d')
    return () => { ['h3d', 'h3d-docked', 'h3d-static'].forEach((c) => document.body.classList.remove(c)); S.dockedRef.v = false; S.hover = -1; S.cards = [] }
  }, [])
  useEffect(() => {
    document.body.classList.toggle('h3d-static', isStatic)
    if (isStatic) document.body.classList.add('h3d-docked')
    else document.body.classList.remove('h3d-docked')
    S.dockedRef.v = isStatic
    S.mode = eff
  }, [isStatic, eff])

  // cursor position + velocity (drives cloth deformation and the RGB headline)
  useEffect(() => {
    let lx = null, ly = null
    const on = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      const dx = lx === null ? 0 : e.clientX - lx, dy = ly === null ? 0 : e.clientY - ly
      lx = e.clientX; ly = e.clientY
      S.pointer.x = e.clientX; S.pointer.y = e.clientY
      S.pointer.vx = lerp(S.pointer.vx, dx, 0.6); S.pointer.vy = lerp(S.pointer.vy, dy, 0.6)
      S.pointer.speed = Math.hypot(S.pointer.vx, S.pointer.vy)
    }
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)
  }, [])

  // ---- scroll choreography: ScrollTrigger writes section progress; the scene damps + reads it every frame
  useLayoutEffect(() => {
    if (isStatic) { Object.keys(S.target).forEach((k) => { S.target[k] = 0 }); return undefined }
    const ctx = gsap.context(() => {
      const prog = (key, el, start, end) => ScrollTrigger.create({
        trigger: el, start, end, onUpdate: (self) => { S.target[key] = self.progress }, onRefresh: (self) => { S.target[key] = self.progress },
      })
      prog('hero', refs.hero.current, 'top top', 'bottom bottom')
      prog('ribbon', refs.ribbon.current, 'top bottom', 'bottom bottom')
      prog('grid', refs.grid.current, 'top bottom', 'bottom bottom')
      prog('servicesIn', refs.services.current, 'top bottom', 'top top')
      ScrollTrigger.create({
        trigger: refs.services.current, start: 'top top', end: 'bottom bottom',
        onUpdate: (self) => { S.target.services = self.progress; setSvc(Math.min(services.length - 1, Math.floor(self.progress * services.length))) },
      })
      prog('close', refs.close.current, 'top bottom', 'bottom bottom')
      ScrollTrigger.create({ trigger: refs.exp.current, start: 'top bottom', end: 'bottom top', onToggle: (self) => setActive(self.isActive) })

      // Hero typography: lines enter from opposite edges, characters stagger in with depth, all scrubbed to scroll
      const tl = gsap.timeline({ scrollTrigger: { trigger: refs.hero.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 }, defaults: { ease: 'none' } })
      tl.to('.h3d-intro-tag', { opacity: 0, y: -24, duration: 0.07 }, 0.03)
        .fromTo('.h3d-ln1', { x: '-110vw', opacity: 0 }, { x: 0, opacity: 1, ease: 'power3.out', duration: 0.3 }, 0.17)
        .fromTo('.h3d-ln2', { x: '110vw', opacity: 0 }, { x: 0, opacity: 1, ease: 'power3.out', duration: 0.3 }, 0.21)
        .fromTo('.h3d-ln1 .ch', { rotateY: -70, yPercent: 35 }, { rotateY: 0, yPercent: 0, stagger: 0.012, duration: 0.2, ease: 'power2.out' }, 0.19)
        .fromTo('.h3d-ln2 .ch', { rotateY: 70, yPercent: -35 }, { rotateY: 0, yPercent: 0, stagger: 0.012, duration: 0.2, ease: 'power2.out' }, 0.23)
        .fromTo('.h3d-hero__sub > *', { y: 36, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.1, ease: 'power2.out' }, 0.44)
        .to('.h3d-hero__copy', { autoAlpha: 0, y: -90, scale: 0.97, duration: 0.15, ease: 'power2.in' }, 0.85)

      gsap.timeline({ scrollTrigger: { trigger: refs.ribbon.current, start: 'top 30%', end: 'bottom bottom', scrub: 0.5 }, defaults: { ease: 'none' } })
        .fromTo('.h3d-rib-head', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.03)
        .to('.h3d-rib-head', { autoAlpha: 0, y: -40, duration: 0.1 }, 0.9)

      gsap.timeline({ scrollTrigger: { trigger: refs.close.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 }, defaults: { ease: 'none' } })
        .fromTo('.h3d-close__copy', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' }, 0.5)
    }, root)
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => { window.removeEventListener('load', refresh); ctx.revert() }
  }, [isStatic, compact, refs.close, refs.exp, refs.grid, refs.hero, refs.ribbon, refs.services])

  const goService = useCallback((i) => {
    const el = refs.services.current
    if (!el || isStatic || compact) { const t = document.getElementById(`h3d-svc-${i}`); if (t) t.scrollIntoView({ block: 'center' }); return }
    const total = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.offsetTop + ((i + 0.5) / services.length) * total, behavior: reduced ? 'auto' : 'smooth' })
  }, [isStatic, compact, reduced, refs.services])

  const flat = isStatic || compact // services stack normally; no pinned scenes for these
  return (
    <div className={`h3d h3d--${eff}`} data-theme={theme} ref={root}>
      <HelmetSco
        title="Alphai Solutions | Leading IT Services and IT solutions company"
        description="Alphai specializes in IT services, offering expert consulting, managed IT support, and advanced cloud computing for business growth"
        imag={backgroundUrl}
        jsonLd={getWebPageJsonLd()}
      />
      <script type="application/ld+json">{JSON.stringify(localBusinessJsonLd)}</script>

      {!isStatic && (
        <div className={`h3d-canvas-wrap${active ? '' : ' is-hidden'}`} aria-hidden="true">
          <Suspense fallback={null}>
            <Experience compact={compact} active={active} onFail={() => setFailed(true)} />
          </Suspense>
        </div>
      )}

      <main className="h3d-exp" ref={refs.exp}>
        {/* 01 + 02 — glass logo intro, then typography hero */}
        <section className="h3d-pin h3d-hero" id="top" ref={refs.hero} aria-labelledby="h3d-h1">
          <div className="h3d-sticky">
            <p className="h3d-intro-tag">AI, Fintech &amp; Digital Transformation.</p>
            <div className="h3d-hero__copy">
              <h1 id="h3d-h1" aria-label="Build what’s next. With intelligence.">
                <span className="h3d-ln h3d-ln1" aria-hidden="true">{split('Build what’s next.')}</span>
                <span className="h3d-ln h3d-ln2" aria-hidden="true">With <mark>{split('intelligence.')}</mark></span>
              </h1>
              <div className="h3d-hero__sub">
                <p className="h3d-lead">Tailored tech solutions infused with AI. We design and deliver intelligent platforms, digital financial services and transformation programs for ambitious organizations.</p>
                <div className="h3d-actions">
                  <Link className="h3d-btn h3d-btn--solid" to="/contactus">Start a conversation <span aria-hidden="true">→</span></Link>
                  <a className="h3d-btn" href="#products">Explore our work</a>
                  <a className="h3d-btn" href="#solutions">Explore our solutions</a>
                </div>
                <p className="h3d-loc">Oman · Pakistan · Global delivery</p>
              </div>
            </div>
            <a className="h3d-scroll" href="#products" aria-label="Scroll to our products"><span aria-hidden="true" /></a>
          </div>
        </section>

        {/* 03 — curved 3D project ribbon */}
        <section className="h3d-pin h3d-ribbon" id="products" ref={refs.ribbon} aria-labelledby="h3d-rib-h">
          <div className="h3d-sticky">
            <div className="h3d-rib-head">
              <p className="h3d-eyebrow">Flagship products</p>
              <h2 id="h3d-rib-h">Built by Alphai.<br />Ready to adapt.</h2>
              <p>Configurable platforms accelerating delivery without forcing every client into the same model.</p>
            </div>
          </div>
        </section>

        {/* 04 — interactive cloth portfolio grid */}
        <section className="h3d-pin h3d-gridsec" id="work" ref={refs.grid} aria-labelledby="h3d-grid-h">
          <div className="h3d-sticky">
            <div className="h3d-gridbox">
              <h2 id="h3d-grid-h" className="h3d-grid-title"><span className="h3d-eyebrow">Our work</span> Our products</h2>
              <ProductCards products={products} mode={eff} />
              <p className="h3d-hint" aria-hidden="true">{compact || isStatic ? 'Tap a product for details' : 'Hover or focus a product to preview'}</p>
            </div>
          </div>
        </section>

        {/* 05 — services */}
        <section className="h3d-pin h3d-services" id="solutions" ref={refs.services} aria-labelledby="h3d-svc-h">
          <div className="h3d-sticky">
            <div className="h3d-svc">
              <div className="h3d-svc__head">
                <p className="h3d-eyebrow">What we do</p>
                <h2 id="h3d-svc-h">One partner across strategy, technology and scale.</h2>
                <p>Advisory thinking and product delivery in one team—so the people shaping the business case stay close to the people building the solution.</p>
              </div>
              {!flat && (
                <ol className="h3d-svc__nav" aria-label="Services">
                  {services.map((s, i) => (
                    <li key={s.no}><button type="button" className={i === svc ? 'is-active' : ''} aria-current={i === svc ? 'true' : undefined} onClick={() => goService(i)}><span>{s.no}</span>{s.label}</button></li>
                  ))}
                </ol>
              )}
              <div className="h3d-svc__stage">
                {services.map((s, i) => (
                  <article id={`h3d-svc-${i}`} key={s.no} className={`h3d-svc__item${flat || i === svc ? ' is-active' : ''}`}>
                    <div className="h3d-svc__meta"><span>{s.no}</span><span>{s.label}</span></div>
                    <h3>{s.title}</h3>
                    <p>{s.copy}</p>
                    <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
                    <Link to={s.href} tabIndex={flat || i === svc ? 0 : -1}>Learn more about {s.label.toLowerCase()} <span aria-hidden="true">→</span></Link>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 06 — dark closing: shutters, project sphere, RGB headline */}
        <section className="h3d-pin h3d-close" id="h3d-close" ref={refs.close} aria-labelledby="h3d-close-h">
          <div className="h3d-sticky">
            <div className="h3d-close__copy">
              <RgbHeading id="h3d-close-h" text="Let’s build what’s next." disabled={isStatic || reduced} />
              <Link className="h3d-btn h3d-btn--solid h3d-btn--lg" to="/contactus">Start a conversation <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>
      </main>

      <ContentSections reduced={reduced} />
      <ThemeToggle theme={theme} setTheme={setTheme} />
    </div>
  )
}
