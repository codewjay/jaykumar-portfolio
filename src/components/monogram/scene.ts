import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { JK_J, JK_K, JK_VIEWBOX } from './glyphs'

export type SceneOptions = { reducedMotion: boolean; coarse: boolean; onReady: () => void }

const WHITE = new THREE.Color('#ffffff')
const PALE = new THREE.Color('#9db2ff')

const vertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const body = /* glsl */ `
  uniform vec3 uA;
  uniform vec3 uB;
  uniform float uTime;
  uniform float uSize;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 v = normalize(vView);
    float g = (vPos.x * 0.7 - vPos.y * 0.45) / uSize + 0.5;
    g += 0.08 * sin(uTime * 0.6 + vPos.y / uSize * 6.0);
    vec3 base = mix(uA, uB, smoothstep(0.18, 0.86, g));
    float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.4);
    vec3 l1 = normalize(vec3(-0.5, 0.7, 0.8));
    vec3 l2 = normalize(vec3(0.8, -0.3, 0.5));
    float diff = max(dot(n, l1), 0.0) * 0.6 + max(dot(n, l2), 0.0) * 0.25;
    float spec = pow(max(dot(reflect(-l1, n), v), 0.0), 48.0);
    vec3 col = base * (0.66 + diff * 0.42) + vec3(1.0) * fres * 0.45 + vec3(1.0) * spec * 0.55;
    col = mix(col, vec3(0.1, 0.2, 0.78), (1.0 - diff) * 0.2);
    gl_FragColor = vec4(col, 1.0);
  }
`

const halo = /* glsl */ `
  uniform vec3 uA;
  uniform vec3 uB;
  uniform float uSize;
  uniform float uStrength;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    float g = (vPos.x * 0.7 - vPos.y * 0.45) / uSize + 0.5;
    vec3 base = mix(uA, uB, smoothstep(0.18, 0.86, g));
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 3.0);
    gl_FragColor = vec4(base * rim * uStrength, rim * uStrength);
  }
`

/** ExtrudeGeometry is built in SVG space (y down); mirror it and restore the triangle winding. */
function mirrorY(geo: THREE.BufferGeometry) {
  geo.scale(1, -1, 1)
  const pos = geo.getAttribute('position') as THREE.BufferAttribute
  const nor = geo.getAttribute('normal') as THREE.BufferAttribute
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute | undefined
  for (let i = 0; i < pos.count; i += 3) {
    for (const attr of [pos, nor, uv]) {
      if (!attr) continue
      const s = attr.itemSize
      for (let k = 0; k < s; k++) {
        const a = attr.array[(i + 1) * s + k]
        attr.array[(i + 1) * s + k] = attr.array[(i + 2) * s + k]
        attr.array[(i + 2) * s + k] = a
      }
      attr.needsUpdate = true
    }
  }
}

function buildGeometry() {
  const [, , w, h] = JK_VIEWBOX
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><path d="${JK_J}"/><path d="${JK_K}"/></svg>`
  const data = new SVGLoader().parse(svg)
  const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p))
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 70,
    bevelEnabled: true,
    bevelThickness: 16,
    bevelSize: 7,
    bevelSegments: 8,
    curveSegments: 28,
  })
  geo.translate(-w / 2, -h / 2, -35)
  mirrorY(geo)
  geo.computeBoundingSphere()
  return { geo, size: Math.max(w, h) }
}

/** Mounts the monogram into `host`. Returns a disposer. */
export function mountMonogram(host: HTMLElement, opts: SceneOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.coarse ? 1.4 : 1.8))
  renderer.setClearColor(0x000000, 0)
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 10, 8000)
  camera.position.set(0, 0, 2700)

  const { geo, size } = buildGeometry()
  const uniforms = { uA: { value: WHITE }, uB: { value: PALE }, uTime: { value: 0 }, uSize: { value: size } }
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: body, uniforms, side: THREE.DoubleSide }))
  const glow = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: halo,
      uniforms: { ...uniforms, uStrength: { value: 0.6 } },
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  glow.scale.setScalar(1.06)
  const group = new THREE.Group()
  group.add(glow, mesh)
  group.rotation.set(0.05, -0.32, 0.04)
  scene.add(group)

  // Pointer → target tilt; scroll → turn away and recede.
  const target = { x: 0, y: 0 }
  const current = { x: 0, y: 0 }
  let scrollP = 0
  const onPointer = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth - 0.5) * 2
    target.y = (e.clientY / window.innerHeight - 0.5) * 2
    wake()
  }
  const onScroll = () => {
    const r = host.getBoundingClientRect()
    scrollP = Math.min(1, Math.max(0, -r.top / Math.max(r.height, 1)))
    wake()
  }

  const resize = () => {
    const { width, height } = host.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Keep the glyphs inside the box whatever its shape.
    const fit = width / height < 0.9 ? 1.25 : 1
    camera.position.z = 2700 * fit
    camera.updateProjectionMatrix()
    render()
  }

  const clock = new THREE.Clock()
  let frame = 0
  let visible = true
  let readySent = false
  const render = () => {
    renderer.render(scene, camera)
    if (!readySent) {
      readySent = true
      opts.onReady()
    }
  }
  const tick = () => {
    frame = 0
    const t = clock.getElapsedTime()
    uniforms.uTime.value = t
    const k = 0.06
    current.x += (target.x - current.x) * k
    current.y += (target.y - current.y) * k
    group.rotation.y = -0.32 + current.x * 0.38 + Math.sin(t * 0.35) * 0.08 + scrollP * 1.1
    group.rotation.x = 0.05 + current.y * 0.22 + Math.cos(t * 0.3) * 0.04 - scrollP * 0.25
    group.position.y = Math.sin(t * 0.8) * 14 + scrollP * 220
    group.position.z = -scrollP * 900
    render()
    if (visible) frame = requestAnimationFrame(tick)
  }
  function wake() {
    if (!opts.reducedMotion && visible && !frame) frame = requestAnimationFrame(tick)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting && document.visibilityState === 'visible'
    if (visible) wake()
  })
  io.observe(host)
  const onVis = () => {
    visible = document.visibilityState === 'visible'
    if (visible) wake()
  }
  document.addEventListener('visibilitychange', onVis)

  if (opts.reducedMotion) {
    render()
  } else {
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    wake()
  }

  return () => {
    cancelAnimationFrame(frame)
    ro.disconnect()
    io.disconnect()
    document.removeEventListener('visibilitychange', onVis)
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('scroll', onScroll)
    geo.dispose()
    ;(mesh.material as THREE.Material).dispose()
    ;(glow.material as THREE.Material).dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
