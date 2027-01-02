// The scene of scene.js, in volume: the same nodes, links, flows and steps, drawn with three.js behind the text of the SVG.
// It opens on the exact view of the flat drawing (an isometric view is a real camera), so a label laid out there is laid out here.
// A lesson asks for nothing: scene.js loads this file on a lesson page when the browser can draw in 3D, and keeps its flat drawing otherwise.
// A lesson may add a machine of its own (a valve cut open): see `machine` in bms/lessons/0010-vannes-2-et-3-voies.js.
import * as THREE from './three.js'

const K = 44 * Math.sqrt(1.5) // screen points of the flat drawing in one unit of space
const V = (x, y, z = 0) => new THREE.Vector3(y, x, z) // the flat drawing's x and y are mirrored
const HOME = { az: Math.PI / 4, el: Math.asin(1 / Math.sqrt(3)) }
const RIGHT = new THREE.Vector3(-1, 1, 0).normalize(), UP = new THREE.Vector3(-1, -1, 2).normalize(), FRONT = new THREE.Vector3(1, 1, 1).normalize()
const STATE = { on: '#9cc2f5', hot: '#ff9d8f', ok: '#8fdba3' }
const TONES = { metal: ['#c9ccd1', 0.75, 0.32], dark: ['#3d4046', 0.2, 0.5], lite: ['#ffffff', 0, 0.6], led: ['#35c46a', 0, 0.4, 0.9], flame: ['#ff9a2e', 0, 0.5, 1] }
// A pale fill made for a line drawing looks washed out under a light: the same hue, stronger.
const rich = (css) => { const c = new THREE.Color(css), h = c.getHSL({}); return h.s < 0.05 ? c.multiplyScalar(0.84) : c.setHSL(h.h, h.s * 0.82, Math.max(0.3, h.l - 0.1)) }

export const kit = {
  THREE,
  mat: (color, { metal = 0, rough = 0.55, glow = 0, opacity = 1 } = {}) => new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough, emissive: glow ? color : '#000', emissiveIntensity: glow, opacity, transparent: opacity < 1 }),
  mesh: (geometry, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m },
  // a box with soft edges, standing on z = 0, its depth along z
  block: (w, h, d, soft = 0.03) => {
    const b = Math.min(soft, w / 3, h / 3, d / 3), s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }).translate(0, 0, b)
  },
  tube: (points, r, sides = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, false, 'centripetal'), Math.max(2, points.length * 4), r, sides, false),
}
const { mat, mesh, block } = kit

// The pen of scene.js's models (box, rod, disc, face, line), drawing solids instead of polygons.
const pen = (group, s, turn, tone) => {
  const k = (p) => V(...(turn ? [p[1], p[0], p[2]] : p)).multiplyScalar(s), swap = (axis) => (turn ? { x: 'y', y: 'x', z: 'z' }[axis] : axis)
  const add = (geometry, material) => { const m = mesh(geometry, material); group.add(m); return m }
  const named = (cls) => tone((cls.match(/metal|dark|lite|led|flame/) || [''])[0])
  const bar = (a, b, r, material) => {
    const m = add(new THREE.CylinderGeometry(r, r, a.distanceTo(b), r > 0.05 ? 40 : 8), material)
    m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    return m
  }
  let sheets = 0 // a face drawn later lies over the one before
  const axes = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, along = (c, axis, len) => c.map((v, i) => v + axes[axis][i] * len)
  return {
    box: (c, w, d, h, t = '') => { if (turn) [w, d] = [d, w]; add(block(d * s, w * s, h * s, 0.035 * s), tone(t)).position.copy(k(c)) },
    rod: (c, axis, len, r, t = '') => { bar(k(c), k(along(c, axis, len)), r * s, tone(t)) },
    disc: (c, axis, r, cls) => { bar(k(along(c, axis, -0.02)), k(along(c, axis, 0.035)), r * s, named(cls)) },
    face: (cls, pts) => {
      const p = pts.map(k), n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize()
      if (n.dot(FRONT) < 0) n.negate()
      const out = 0.014 + 0.006 * sheets++, g = new THREE.BufferGeometry().setFromPoints(p.map((q) => q.addScaledVector(n, out)))
      g.setIndex(p.slice(2).flatMap((_, i) => [0, i + 1, i + 2])); g.computeVertexNormals()
      const m = named(cls).clone(); m.side = THREE.DoubleSide; add(g, m).castShadow = false
    },
    line: (pts) => { const p = pts.map(k); p.slice(1).forEach((b, i) => bar(p[i], b, 0.022 * s, tone('dark'))) },
  }
}
const PEOPLE = [[-0.5, -0.5], [0.1, -0.5], [-0.5, 0.1], [0.5, -0.1], [0, 0.1], [-0.2, 0.55], [0.5, 0.5]], CROWD = ['#c9dcf4', '#f6e3a6', '#cfe8cf', '#f4c4bb', '#ffffff']
const person = (group, x, y, z, s, material) => {
  group.add(mesh(new THREE.CapsuleGeometry(0.15 * s, 0.26 * s, 6, 20).rotateX(Math.PI / 2), material, y, x, z + 0.29 * s), mesh(new THREE.SphereGeometry(0.15 * s, 24, 16), material, y, x, z + 0.76 * s))
}
const SOLIDS = {
  box: (p, s, g, t, H) => p.box([0, 0, 0], 1.3, 1.3, H.box), cell: (p, s, g, t, H) => p.box([0, 0, 0], 1, 1, H.cell), slab: (p, s, g, t, H) => p.box([0, 0, 0], 1.7, 1.7, H.slab),
  cylinder: (p, s, g, t, H) => p.rod([0, 0, 0], 'z', H.cylinder, 0.55),
  crowd: (p, s, g) => { p.box([0, 0, 0], 1.7, 1.7, 0.12); PEOPLE.forEach(([x, y], n) => person(g, x * s, y * s, 0.12, 0.62, mat(rich(CROWD[n % 5])))) },
  person: (p, s, g, t) => person(g, 0, 0, 0, s, t('')),
  cloud: (p, s, g, t) => [[-0.34, 0.34, 0.45, 0.3], [0, 0, 0.62, 0.4], [0.34, -0.34, 0.45, 0.3], [0.12, 0.12, 0.34, 0.33]].forEach(([x, y, z, r]) => g.add(mesh(new THREE.SphereGeometry(r * s, 32, 20), t(''), y * s, x * s, z * s))),
  neuron: (p, s, g, t) => g.add(mesh(new THREE.SphereGeometry(21 / K * s, 40, 28), t(''), 0, 0, 21 / 44 * s)),
}

// A line of data goes straight from point to point: a smooth curve would round a frame's corners and overshoot the values.
class Polyline extends THREE.Curve {
  constructor(points) { super(); this.p = points.filter((q, i) => !i || q.distanceTo(points[i - 1]) > 1e-4) }
  getPointAt(t, out = new THREE.Vector3()) { const n = this.p.length - 1, i = Math.min(n - 1, Math.floor(t * n + 1e-6)); return out.copy(this.p[i]).lerp(this.p[i + 1], t * n - i) }
  getTangentAt(t, out = new THREE.Vector3()) {
    const { p } = this, i = Math.round(t * (p.length - 1)), a = p[i].clone().sub(p[Math.max(0, i - 1)]).normalize(), b = p[Math.min(p.length - 1, i + 1)].clone().sub(p[i]).normalize()
    return out.copy(a).add(b).lengthSq() > 1e-6 ? out.normalize() : out.copy(a)
  }
}

// What a flat kind draws (bars, curves, arrows, cells) lifted off its board. The words stay the SVG's, glued on the board.
const relief = (source, group, paint) => {
  const at = (x, y, out = 0) => RIGHT.clone().multiplyScalar(x / K).addScaledVector(UP, -y / K).addScaledVector(FRONT, out)
  const n = (el, name) => Number(el.getAttribute(name)) || 0, turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(RIGHT, UP, FRONT))
  const slab = (x, y, w, h, deep, color, out = 0) => { const m = mesh(block(Math.max(w, 1) / K, Math.max(h, 1) / K, deep, 0.025), paint(color)); m.quaternion.copy(turn); m.position.copy(at(x + w / 2, y + h / 2, out)); group.add(m); return m }
  const list = (el) => el.getAttribute('points').trim().split(/[\s,]+/).map(Number).reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(v) : a.push([v]), a), [])
  const stroke = (pts, color, dash) => {
    const w = pts.map(([x, y]) => at(x, y, 0.09))
    if (!dash) {
      const { p } = new Polyline(w), skin = paint(color), pipe = (q) => q.length > 1 && group.add(mesh(new THREE.TubeGeometry(new Polyline(q), q.length - 1, 0.028, 10), skin))
      let from = 0 // cut at each sharp corner, where one tube would pinch
      for (let i = 1; i < p.length - 1; i++) if (p[i].clone().sub(p[i - 1]).angleTo(p[i + 1].clone().sub(p[i])) > 0.35) { pipe(p.slice(from, i + 1)); group.add(mesh(new THREE.SphereGeometry(0.028, 10, 8), skin, ...p[i])); from = i }
      pipe(p.slice(from)); return
    }
    for (let i = 1, run = 0; i < w.length; i++) {
      const far = w[i - 1].distanceTo(w[i])
      for (let d = -run; d < far; d += 0.2) { const a = Math.max(0, d), b = Math.min(far, d + 0.11); if (b > a) group.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(w[i - 1].clone().lerp(w[i], a / far), w[i - 1].clone().lerp(w[i], b / far)), 1, 0.018, 6), paint(color))) }
      run = (run + far) % 0.2
    }
  }
  return {
    slab,
    draw: (el) => {
      const cls = el.getAttribute('class') || '', color = el.style.fill && el.style.fill !== 'none' ? el.style.fill : el.style.stroke
      const box = (() => { const id = (el.getAttribute('clip-path') || '').match(/#([^)]+)/); const r = id && document.getElementById(id[1])?.firstChild; return r && [n(r, 'x'), n(r, 'y'), n(r, 'x') + n(r, 'width'), n(r, 'y') + n(r, 'height')] })()
      const inside = ([x, y]) => !box || (x >= box[0] - 1 && x <= box[2] + 1 && y >= box[1] - 1 && y <= box[3] + 1)
      if (cls === 'c-bar') slab(n(el, 'x'), n(el, 'y'), n(el, 'width'), n(el, 'height'), 0.32, rich(color))
      else if (cls === 'c-cell') slab(n(el, 'x'), n(el, 'y'), n(el, 'width'), n(el, 'height'), 0.16, color)
      else if (cls === 'c-dot') group.add(mesh(new THREE.SphereGeometry(n(el, 'r') / K, 24, 16), paint(color)).translateOnAxis(at(n(el, 'cx'), n(el, 'cy'), 0.1).normalize(), at(n(el, 'cx'), n(el, 'cy'), 0.1).length()))
      else if (cls === 'c-head') { const p = list(el).map(([x, y]) => at(x, y, 0.09)), c = p[1].clone().lerp(p[2], 0.5), m = mesh(new THREE.ConeGeometry(0.1, p[0].distanceTo(c), 20), paint(color)); m.position.copy(c).lerp(p[0], 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p[0].clone().sub(c).normalize()); group.add(m) }
      else if (cls.startsWith('c-line')) {
        const pts = el.tagName === 'line' ? [[n(el, 'x1'), n(el, 'y1')], [n(el, 'x2'), n(el, 'y2')]] : list(el), dash = cls.includes('dash')
        if (el.tagName === 'line' && !pts.every(inside)) return false // leaves its frame: the flat drawing cuts it, a tube would not
        let run = []
        for (const p of pts) { if (inside(p)) run.push(p); else { if (run.length > 1) stroke(run, color, dash); run = [] } }
        if (run.length > 1) stroke(run, color, dash)
      } else return false
      return true
    },
  }
}

const sky = (renderer) => {
  // soft boxes of light, so that metal has something to reflect
  const room = new THREE.Scene(), glow = (w, h, x, y, z, power) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m) }
  room.background = new THREE.Color(0.62, 0.63, 0.65)
  glow(6, 6, 0, 0, 8, 3.2); glow(3, 7, 7, -3, 3, 2.2); glow(3, 7, -5, 7, 3, 1.6); glow(8, 2, 6, 6, 1, 1)
  const made = new THREE.PMREMGenerator(renderer), map = made.fromScene(room, 0.05).texture
  made.dispose(); return map
}
const lit = (renderer, env, from, reach) => {
  const world = new THREE.Scene(), key = new THREE.DirectionalLight('#ffffff', 1.55)
  world.environment = env; world.environmentIntensity = 0.72
  key.position.copy(from); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.normalBias = 0.03
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 5 })
  world.add(key, key.target); return { world, key }
}

// ctx is scene.js's own drawing: its elements, and where a node stands at a step.
export const start = (ctx) => {
  const { root, stage, picture, cfg, ids, kind, size, place, nodeEl, labelEl, links, parts } = ctx
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const canvas = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  canvas.className = 'scene-3d'; canvas.setAttribute('aria-hidden', 'true')
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const env = sky(renderer), flat = (id) => Boolean(ctx.flat[kind(id)])
  const spots = ids.flatMap((id) => [cfg.nodes[id].at, ...cfg.steps.map((s) => s.at?.[id]).filter(Boolean)].map((p) => V(...p)))
  const middle = new THREE.Box3().setFromPoints(spots).getCenter(new THREE.Vector3()), reach = Math.max(4, ...spots.map((p) => p.distanceTo(middle))) + 4
  const { world, key } = lit(renderer, env, middle.clone().add(new THREE.Vector3(0.9, 0.15, 1.9).multiplyScalar(reach)), reach)
  key.target.position.copy(middle)
  const camera = new THREE.OrthographicCamera(); camera.up.set(0, 0, 1)
  const solidOnes = ids.some((id) => !flat(id))
  if (solidOnes) { // boards float at their own depths: on a floor their shadows would lie far from them
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(reach * 6, reach * 6), new THREE.ShadowMaterial({ opacity: 0.14 }))
    ground.receiveShadow = true; ground.position.copy(middle).setZ(-0.01); world.add(ground)
  }

  const bodies = {}
  ids.forEach((id) => {
    const node = cfg.nodes[id], k = kind(id), s = size(id), group = new THREE.Group(), inner = new THREE.Group(), cache = {}
    group.add(inner); world.add(group)
    const fill = rich(ctx.colors[node.color] || node.color || '#ffffff')
    const tone = (t) => (cache[t] ||= t ? mat(TONES[t][0], { metal: TONES[t][1], rough: TONES[t][2], glow: TONES[t][3] }) : mat(fill, { rough: 0.5 }))
    const paints = {}, paint = (c) => { const name = String(c.getHexString ? c.getHexString() : c); return (paints[name] ||= mat(c, { rough: 0.5 })) }
    const body = bodies[id] = { group, inner, cache, fill, at: V(...node.at), size: 0, half: flat(id) ? ctx.flat[k](node)[0] * s / 2 / K : 0 }
    if (flat(id)) {
      const r = relief(nodeEl[id], inner, paint), [w, h] = ctx.flat[k](node).map((v) => v * s)
      if (k === 'token') { const m = r.slab(-w / 2, -h, w, h, 0.26, fill, -0.26); m.material = tone(''); }
      if (k === 'matrix') r.slab(-w / 2 - 4, -h - 8, w + 8, h + 16, 0.16, '#ffffff', -0.17)
      if (k === 'chart') r.slab(-w / 2 - 12, -h - 12, w + 24, h + 24, 0.12, '#ffffff', -0.13)
      const before = [...inner.children]
      // the step's own marks are drawn again at each step
      body.redraw = () => {
        inner.children.filter((c) => !before.includes(c)).forEach((c) => { c.geometry.dispose(); inner.remove(c) })
        nodeEl[id].querySelectorAll('.c-bar, .c-cell, .c-dot, .c-head, .c-line').forEach((el) => el.classList.toggle('lifted', r.draw(el)))
        if (solidOnes) inner.children.forEach((c) => { c.castShadow = false }) // a board stands in the air: its shadow on the floor says nothing
      }
    } else {
      const p = pen(inner, s, node.turn, tone)
      if (node.dims) pen(inner, 1, false, tone).box([0, 0, 0], ...node.dims)
      else if (SOLIDS[k]) SOLIDS[k](p, s, inner, tone, ctx.height)
      else ctx.models[k](p)
    }
  })

  // A link is a pipe on the floor, or in the plane of the boards when one of its ends is a board.
  const up = new THREE.Vector3(0, 1, 0)
  const lift = (x, y, id) => RIGHT.clone().multiplyScalar(x / K).addScaledVector(UP, -y / K).addScaledVector(FRONT, V(...cfg.nodes[id].at).dot(FRONT))
  const pipes = links.map(({ a, b, el, tag }) => {
    const v = (name) => Number(el.getAttribute(name)), board = [a, b].some((id) => flat(id) || kind(id) === 'neuron')
    const floor = (x, y) => { const u = x / (44 * Math.cos(Math.PI / 6)), w = y / 22; return V((u + w) / 2, (w - u) / 2, 0.09) }
    const A = board ? lift(v('x1'), v('y1'), a) : floor(v('x1'), v('y1')), B = board ? lift(v('x2'), v('y2'), b) : floor(v('x2'), v('y2'))
    const group = new THREE.Group(), skin = mat('#7d828a', { metal: 0.35, rough: 0.4 }), way = B.clone().sub(A).normalize(), thin = board ? 0.026 : 0.05, head = board ? 0.2 : 0.26
    const long = Math.max(0.01, A.distanceTo(B) - head), rod = mesh(new THREE.CylinderGeometry(thin, thin, long, 14), skin), cone = mesh(new THREE.ConeGeometry(thin * 2.6, head, 20), skin)
    rod.position.copy(A).addScaledVector(way, long / 2); cone.position.copy(B).addScaledVector(way, -head / 2)
    rod.quaternion.setFromUnitVectors(up, way); cone.quaternion.copy(rod.quaternion)
    if (board) rod.castShadow = cone.castShadow = false // in the air too
    group.add(rod, cone)
    if (el.hasAttribute('marker-start')) { const c2 = mesh(cone.geometry, skin); c2.position.copy(A).addScaledVector(way, head / 2); c2.quaternion.setFromUnitVectors(up, way.clone().negate()); group.add(c2) }
    world.add(group)
    return { el, tag, group, skin, A, B, thin, home: [(v('x1') + v('x2')) / 2, (v('y1') + v('y2')) / 2] }
  })

  let beads = []
  const beadShape = new THREE.SphereGeometry(0.115, 20, 14)
  const flow = (step) => {
    beads.forEach((b) => world.remove(b.mesh)); beads = []
    ctx.flows(step).forEach((f) => {
      const stops = f.path.map((id) => { const [x, y] = ctx.centre(id, step), board = flat(id) || kind(id) === 'neuron'; return board ? lift(x, y, id).addScaledVector(FRONT, 0.16) : V(...place(id, step)).setZ(0.14) })
      const color = ctx.legend[f.kind] || '#1d5fbf', skin = mat(color, { rough: 0.3, glow: 0.35 })
      const count = still ? 1 : 3 * (stops.length - 1)
      for (let n = 0; n < count; n++) { const m = mesh(beadShape, skin); world.add(m); beads.push({ mesh: m, stops, t: still ? 0.5 : n / count * (stops.length - 1) }) }
    })
  }

  // —— a machine: a lesson's own model, in its own space (y up), shown instead of the nodes on the steps that ask for it
  let machine = null, tags = []
  const own = ctx.machine && lit(renderer, env, new THREE.Vector3(5, 9, 9), 8), eye = new THREE.OrthographicCamera()
  const overlay = document.createElement('div'); overlay.className = 'scene-tags'
  if (ctx.machine) {
    const made = ctx.machine.build(kit)
    own.world.add(made.group)
    machine = { ...made, view: ctx.machine.view, params: {}, now: {} }
    tags = Object.entries(made.tags || {}).map(([name, at]) => { const el = document.createElement('span'); overlay.append(el); return { el, name, at } })
  }

  // —— the view
  const turn = { az: still ? 0 : -0.5, el: 0, toAz: 0, toEl: 0 }
  const limit = solidOnes ? Math.PI : 0.9
  let held = null
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button, input')) return; held = [e.clientX, e.clientY, turn.toAz, turn.toEl]; stage.classList.add('held') })
  addEventListener('pointermove', (e) => {
    if (!held) return
    const wide = onMachine() ? Math.PI : limit
    turn.toAz = Math.max(-wide, Math.min(wide, held[2] - (e.clientX - held[0]) * 0.008))
    if (e.pointerType === 'mouse') turn.toEl = Math.max(-0.5, Math.min(0.75, held[3] + (e.clientY - held[1]) * 0.006)) // a finger that goes up or down scrolls the page
    wake()
  })
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { held = null; stage.classList.remove('held') })
  const home = () => { turn.toAz = turn.toEl = 0; wake() }
  stage.addEventListener('dblclick', home)

  let step = cfg.steps[0], clock = 0, asleep = true, seen = true, first = true
  const onMachine = () => machine && step.machine
  const r = new THREE.Vector3(), u = new THREE.Vector3(), f = new THREE.Vector3(), q = new THREE.Vector3()
  const facing = new THREE.Matrix4(), spin = new THREE.Quaternion(), rest = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(RIGHT, UP, FRONT)).invert()
  const ease = (from, to, dt, speed = 7) => (still || Math.abs(to - from) < 1e-4 ? to : from + (to - from) * Math.min(1, dt * speed))

  const frame = (ms) => {
    if (asleep) return
    const dt = Math.max(0, Math.min(0.05, (ms - clock) / 1000)); clock = ms
    const { width, height } = picture.getBoundingClientRect()
    if (!seen || !width || !root.classList.contains('is-3d')) { asleep = true; return }
    const ratio = Math.min(devicePixelRatio || 1, 2)
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) { renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); canvas.style.width = `${width}px`; canvas.style.height = `${height}px` }
    turn.az = ease(turn.az, turn.toAz, dt, held ? 20 : 4); turn.el = ease(turn.el, turn.toEl, dt, held ? 20 : 4)
    let busy = Math.abs(turn.az - turn.toAz) + Math.abs(turn.el - turn.toEl) > 1e-3 || Boolean(held)

    if (onMachine()) {
      const look = machine.view, az = look.az + turn.az, el = Math.max(-0.2, Math.min(1.4, look.el + turn.el)), zoom = step.machine.zoom || 1, [w, h] = look.size
      const scale = Math.min(width / w, height / h) * zoom, target = new THREE.Vector3(...(step.machine.target || look.target))
      Object.assign(eye, { left: -width / 2 / scale, right: width / 2 / scale, top: height / 2 / scale, bottom: -height / 2 / scale, near: 0.1, far: 80 })
      eye.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(30).add(target); eye.lookAt(target); eye.updateProjectionMatrix()
      for (const name in machine.params) { const to = machine.params[name]; machine.now[name] = ease(machine.now[name] ?? to, to, dt, 5) }
      machine.update(still ? 0 : dt, machine.now)
      renderer.render(own.world, eye)
      tags.forEach(({ el, name, at }) => {
        const text = step.machine.tags?.[name]
        el.hidden = !text; if (!text) return
        el.textContent = text
        const p = new THREE.Vector3(...(typeof at === 'function' ? at() : at)).project(eye), half = el.offsetWidth / 2 + 4
        el.style.transform = `translate(${Math.max(half, Math.min(width - half, (p.x + 1) / 2 * width))}px,${Math.max(14, Math.min(height - 14, (1 - p.y) / 2 * height))}px) translate(-50%,-50%)`
      })
      busy ||= !still
    } else {
      const view = picture.viewBox.baseVal, full = Math.min(width / view.width, height / view.height) * K, cx = (view.x + view.width / 2) / K, cy = -(view.y + view.height / 2) / K
      if (solidOnes) { // around the vertical of the floor
        const az = HOME.az + turn.az, el = Math.max(0.08, Math.min(1.45, HOME.el + turn.el))
        f.set(Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)); r.set(-Math.sin(az), Math.cos(az), 0); u.crossVectors(f, r)
      } else { // boards only: around the vertical of the boards, so the words stay level
        const el = Math.max(-0.5, Math.min(0.6, turn.el))
        r.copy(RIGHT).multiplyScalar(Math.cos(turn.az)).addScaledVector(FRONT, -Math.sin(turn.az))
        f.copy(FRONT).multiplyScalar(Math.cos(turn.az)).addScaledVector(RIGHT, Math.sin(turn.az)).multiplyScalar(Math.cos(el)).addScaledVector(UP, Math.sin(el)); u.crossVectors(f, r)
      }
      facing.makeBasis(r, u, f); spin.setFromRotationMatrix(facing).multiply(rest)
      // the flat drawing's frame, turned around the middle of the scene
      const mx = middle.dot(RIGHT), my = middle.dot(UP), focus = middle.clone().addScaledVector(r, cx - mx).addScaledVector(u, cy - my)
      // turned, a long scene would leave the frame: seen from a little further
      const away = Math.min(1, ...ids.filter((id) => bodies[id].size > 0.5).map((id) => {
        const dx = Math.abs(q.copy(bodies[id].at).sub(middle).dot(r) + mx - cx) + Math.max(1.1, bodies[id].half + 0.4), dy = Math.abs(q.copy(bodies[id].at).sub(middle).dot(u) + my - cy) + 1.5
        return Math.min((view.width / 2 / K) / dx, (view.height / 2 / K) / dy)
      }))
      const near = 1 + (Math.max(0.5, away) - 1) * Math.min(1, (Math.abs(turn.az) + Math.abs(turn.el)) * 4), scale = full * near
      Object.assign(camera, { left: -width / 2 / scale, right: width / 2 / scale, top: height / 2 / scale, bottom: -height / 2 / scale, near: 0.1, far: reach * 12 })
      camera.position.copy(focus).addScaledVector(f, reach * 5); camera.up.copy(u); camera.lookAt(focus); camera.updateProjectionMatrix()
      const flatX = (p) => ((q.copy(p).sub(middle).dot(r) + mx - cx) * near + cx) * K, flatY = (p) => -((q.copy(p).sub(middle).dot(u) + my - cy) * near + cy) * K
      const shown = new Set(step.show || ids)
      ids.forEach((id) => {
        const b = bodies[id], to = V(...place(id, step)), want = shown.has(id) ? 1 : 0
        b.at.lerp(to, first || still ? 1 : Math.min(1, dt * 7)); b.size = first ? want : ease(b.size, want, dt, 9)
        busy ||= b.at.distanceTo(to) > 0.01 || Math.abs(b.size - want) > 0.01
        b.group.position.copy(b.at); b.group.visible = b.size > 0.02; b.group.scale.setScalar(flat(id) ? 1 : Math.max(0.02, b.size))
        if (flat(id)) b.group.visible = b.size > 0.5
        const x = flatX(b.at), y = flatY(b.at)
        labelEl[id].style.transform = `translate(${x}px,${y}px)`
        if (flat(id) && solidOnes) b.group.quaternion.copy(spin) // among solids a board always faces him
        nodeEl[id].style.transform = flat(id) ? (solidOnes ? `matrix(${near},0,0,${near},${x},${y})` : `matrix(${RIGHT.dot(r) * near},${-RIGHT.dot(u) * near},${-UP.dot(r) * near},${UP.dot(u) * near},${x},${y})`) : `translate(${x}px,${y}px)`
      })
      pipes.forEach((p) => {
        const gone = p.el.classList.contains('gone'), m = p.A.clone().lerp(p.B, 0.5), lit2 = p.el.classList.contains('lit')
        p.group.visible = !gone; p.skin.color.set(lit2 ? '#1d5fbf' : '#7d828a')
        p.tag.style.transform = `translate(${flatX(m) - p.home[0]}px,${flatY(m) - p.home[1]}px)`
      })
      beads.forEach((b) => {
        const legs = b.stops.length - 1
        b.t = (b.t + (still ? 0 : dt / 1.2)) % legs
        const leg = Math.min(legs - 1, Math.floor(b.t)); b.mesh.position.copy(b.stops[leg]).lerp(b.stops[leg + 1], b.t - leg)
      })
      busy ||= beads.length > 0 && !still
      renderer.render(world, camera); first = false
    }
    if (busy) requestAnimationFrame(frame); else asleep = true
  }
  const wake = () => { if (asleep && !document.hidden) { asleep = false; clock = performance.now(); requestAnimationFrame(frame) } }

  const go = (next) => {
    step = next
    const shown = new Set(step.show || ids)
    ids.forEach((id) => {
      const b = bodies[id], state = step.state?.[id]
      if (b.redraw) b.redraw()
      if (b.cache['']) b.cache[''].color.copy(STATE[state] ? new THREE.Color(STATE[state]) : b.fill)
      Object.values(b.cache).forEach((m) => { m.transparent = state === 'off'; m.opacity = state === 'off' ? 0.3 : 1 })
    })
    flow(step)
    root.classList.toggle('on-machine', Boolean(onMachine()))
    if (onMachine()) set({ ...cfg.machine.start, ...step.machine.set })
    turn.toAz = turn.toEl = 0 // each step is read from the front
    wake()
  }
  const set = (params) => { Object.assign(machine.params, params); wake() }

  picture.before(canvas, overlay); root.classList.add('is-3d')
  new IntersectionObserver((entries) => { seen = entries.at(-1).isIntersecting; if (seen) wake() }).observe(stage)
  new ResizeObserver(wake).observe(picture)
  document.addEventListener('visibilitychange', () => { if (document.hidden) asleep = true; else wake() })
  canvas.addEventListener('webglcontextlost', () => ctx.failed())
  return { go, set, home, turnTo: (az, el = 0) => { turn.toAz = az; turn.toEl = el; wake() } }
}
