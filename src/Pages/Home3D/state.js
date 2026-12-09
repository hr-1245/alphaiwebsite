// Mutable, non-React state shared between DOM (GSAP/ScrollTrigger) and the single R3F scene.
// Scene code reads this inside useFrame, so scrolling never causes React re-renders.
export const S = {
  // target progress per section (0..1) written by ScrollTrigger; `cur` is the damped value the scene uses
  target: { hero: 0, ribbon: 0, grid: 0, servicesIn: 0, services: 0, close: 0 },
  cur: { hero: 0, ribbon: 0, grid: 0, servicesIn: 0, services: 0, close: 0 },
  pointer: { x: 0, y: 0, vx: 0, vy: 0, speed: 0 }, // x/y px, v px/frame (smoothed)
  hover: -1,            // index of hovered/focused project card (-1 none)
  hoverUv: { u: 0.5, v: 0.5 },
  cards: [],            // [{ el }] project DOM cards (grid positions come from the DOM)
  theme: 'dark',
  mode: 'full',         // 'full' | 'compact' | 'static'
  active: false,        // experience in viewport?
  dockedRef: { v: false },
}

const listeners = new Set()
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
export const emit = () => listeners.forEach((fn) => fn())

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const range = (v, a, b) => clamp((v - a) / (b - a))
