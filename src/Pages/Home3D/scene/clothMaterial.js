import * as THREE from 'three'

// One lightweight shader for every project panel (ribbon, cloth grid, sphere).
// Cloth is faked in the vertex shader (pinned-top wind ripples + inertial bow + cursor dent) — no CPU physics.
const vertex = /* glsl */ `
uniform float uTime, uWind, uInertia, uBend, uPointerForce;
uniform vec2 uPointer, uVel, uAspect;
varying vec2 vUv;
varying vec3 vView;
void main() {
  vUv = uv;
  vec3 p = position;
  float free = 1.0 - uv.y * 0.55;                         // top edge is "pinned", bottom swings freely
  float w = sin(p.x * 3.1 + uTime * 1.5 + p.y * 1.9) * 0.5 + sin(p.y * 4.3 - uTime * 1.25 + p.x * 2.2) * 0.5;
  p.z += w * uWind * free;
  p.z += uInertia * sin(uv.x * 3.14159) * (0.35 + (1.0 - uv.y)) * 0.55;        // inertial bow
  p.x += uInertia * 0.05 * (uv.y - 0.5);
  p.z += uBend * p.x * p.x;                                // static curvature for the ribbon
  vec2 d = (uv - uPointer) * uAspect;
  float bump = exp(-dot(d, d) * 14.0);
  p.z += bump * uPointerForce * 0.34;                      // cursor dent / billow
  p.xy += uVel * bump * 0.16;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vView = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`

const fragment = /* glsl */ `
uniform sampler2D uTexA, uTexB;
uniform float uMix, uOpacity, uDim, uEdge;
varying vec2 vUv;
varying vec3 vView;
void main() {
  vec3 col = mix(texture2D(uTexA, vUv).rgb, texture2D(uTexB, vUv).rgb, uMix);
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  float facing = abs(dot(n, normalize(vec3(0.0, 0.0, 1.0))));
  float light = 0.62 + 0.38 * facing;
  float spec = pow(max(dot(n, normalize(vec3(0.35, 0.5, 0.8))), 0.0), 18.0) * 0.12;
  col = col * light + spec;
  col = mix(col, col * 0.28, uDim);                        // de-emphasise siblings on hover
  if (!gl_FrontFacing) col *= 0.45;
  vec2 q = abs(vUv - 0.5) - 0.5 + vec2(0.035);
  float dist = length(max(q, 0.0)) - 0.035;
  float a = 1.0 - smoothstep(-0.002, 0.004, dist);
  float rim = smoothstep(0.012, 0.0, -dist) * uEdge;
  col += vec3(0.75, 0.13, 0.15) * rim * 0.55;
  gl_FragColor = vec4(col, a * uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export function createPanelMaterial(texA, texB) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 }, uWind: { value: 0.04 }, uInertia: { value: 0 }, uBend: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) }, uVel: { value: new THREE.Vector2() },
      uPointerForce: { value: 0 }, uAspect: { value: new THREE.Vector2(1.6, 1) },
      uTexA: { value: texA }, uTexB: { value: texB || texA },
      uMix: { value: 0 }, uOpacity: { value: 1 }, uDim: { value: 0 }, uEdge: { value: 1 },
    },
  })
}

export function createPanelGeometry(w = 1.6, h = 1.0, segX = 28, segY = 18) {
  return new THREE.PlaneGeometry(w, h, segX, segY)
}
