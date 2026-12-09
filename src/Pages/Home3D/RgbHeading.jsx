import React, { useEffect, useRef } from 'react'
import { S, clamp } from './state'

/** Headline that splits into red/blue channels on fast cursor movement and settles back smoothly. */
export default function RgbHeading({ text, disabled, id }) {
  const root = useRef(null)
  useEffect(() => {
    if (disabled) return undefined
    const el = root.current
    let raf, x = 0, y = 0
    const tick = () => {
      const tx = clamp(S.pointer.vx * 0.55, -22, 22), ty = clamp(S.pointer.vy * 0.3, -10, 10)
      x += (tx - x) * 0.16; y += (ty - y) * 0.16
      const amt = clamp(Math.hypot(x, y) / 14)
      el.style.setProperty('--rx', `${x.toFixed(2)}px`)
      el.style.setProperty('--ry', `${(y * 0.5).toFixed(2)}px`)
      el.style.setProperty('--ra', (amt * 0.85).toFixed(3))
      S.pointer.vx *= 0.9; S.pointer.vy *= 0.9
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [disabled])
  return (
    <h2 className="h3d-rgb" id={id} ref={root} aria-label={text}>
      <span className="h3d-rgb__base" aria-hidden="true">{text}</span>
      <span className="h3d-rgb__r" aria-hidden="true">{text}</span>
      <span className="h3d-rgb__b" aria-hidden="true">{text}</span>
    </h2>
  )
}
