# Home 3D experience

Entry: `src/Pages/Home.js` → `Home3D/Home3D.jsx` (previous homepage preserved in `src/Pages/HomeClassic.js`, unrouted).

- One persistent R3F `<Canvas>` (`scene/Experience.jsx`, lazy-loaded so three.js stays out of the main bundle).
- `state.js` is the bridge: GSAP ScrollTrigger writes per-section progress, the scene damps and reads it in `useFrame`.
- Modes (`useEnv.js`): `full` (desktop, cloth grid + services nodes), `compact` (tablet/phone, no cloth/nodes, DOM cards with tap-to-expand), `static` (no WebGL / reduced motion / low-end / context loss: plain content).
- **Adding real product screenshots:** set `preview: { image: '/projects/<name>.webp' }` on the product in `data.js`. The 3D hover face and the mobile/static cards switch to it automatically. Until then a branded interim cover (marked "Product preview · coming soon") is drawn from the real product name/category/tags.
- Header integration is CSS-only and scoped to `body.h3d` (see end of `home3d.css`).
