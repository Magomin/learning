// The air handling unit of lesson 0006, its side panels off. The air goes from left to right; y is up, z comes towards the reader.
// Parts and places come from public documents: round switch above its two taps on each side of the filter (Siemens QBM81), frost capillary looped over the leaving face of the hot coil (Siemens QAF81),
// copper tubes, aluminium fins, headers and return bends on one side of the unit, sloped drain pan, pleated filter, opposed damper blades (McQuay DM), seven-blade backward-curved wheel on the motor's shaft behind an inlet cone (Greenheck APD).
// Orange is what the BMS commands, green what it reads, blue to red the temperature of the air and of the water.
// Simplified: a short unit (a real one has room to walk between its parts), eight tube rows in height, valves and controller hung under the casing to be seen with the air, fan heat and humidity left out.
// The temperatures come from `air` in the lesson's scene file, the same function that writes the figures.
export const view = { az: 0.34, el: 0.2, size: [9.9, 5.9], target: [0.05, -0.3, -1] }

const TOP = 1.25, BACK = -2.2, FRONT = 0.2, MID = -1.05 // the inside of the casing; the axis of the fan
const HOT = [-1.6, -1.15], COLD = [0.1, 0.8], FILTER = [-3, -2.3], DAMPER = -3.72
const AIR = 300, PATH = 90, FROM = -4.85, TO = 4.75, DUST = 46, DIRT = 260, DROPS = 26, WET = 16

export const build = ({ THREE, mat, mesh, block }) => {
  const { air } = window.SCENE.machine
  const group = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (i, k) => (i * k + 0.137) % 1
  const C = (c) => new THREE.Color(c)
  const skin = mat('#dfe2e6', { rough: 0.6 }), inner = mat('#eceef0', { rough: 0.8 }), frame = mat('#a9aeb6', { metal: 0.6, rough: 0.35 }), zinc = mat('#c3c8ce', { metal: 0.55, rough: 0.42 })
  const steel = mat('#555a63', { metal: 0.7, rough: 0.3 }), dark = mat('#3b3f46', { rough: 0.6 }), brass = mat('#b8954a', { metal: 0.8, rough: 0.3 })
  const orange = mat('#f2961d', { rough: 0.4 }), green = mat('#22a065', { rough: 0.4 }), white = mat('#f5f6f7', { rough: 0.5 })
  const glass = mat('#cfdae4', { rough: 0.1, opacity: 0.32 }); glass.depthWrite = false
  const add = (geometry, material, x, y, z, to = group) => { const m = mesh(geometry, material, x, y, z); to.add(m); return m }
  // a soft-edged box given by its limits
  const slab = (x0, x1, y0, y1, z0, z1, material, to = group, soft = 0.02) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), material, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  // a pipe or a wire: straight runs and rounded corners
  const route = (pts, bend = 0.12) => {
    const p = pts.map((q) => V(...q)), path = new THREE.CurvePath(); let from = p[0]
    for (let i = 1; i < p.length - 1; i++) {
      const r = Math.min(bend, p[i].distanceTo(p[i - 1]) / 2, p[i].distanceTo(p[i + 1]) / 2), a = p[i].clone().lerp(p[i - 1], r / p[i].distanceTo(p[i - 1])), b = p[i].clone().lerp(p[i + 1], r / p[i].distanceTo(p[i + 1]))
      path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, p[i], b)); from = b
    }
    path.add(new THREE.LineCurve3(from, p[p.length - 1])); return path
  }
  const pipe = (path, r, material, sides = 16, to = group) => add(new THREE.TubeGeometry(path, Math.ceil(path.getLength() * 14), r, sides), material, 0, 0, 0, to)
  const along = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] }
  const rod = (axis, r, len, material, x, y, z, to = group, sides = 32) => { const m = add(new THREE.CylinderGeometry(r, r, len, sides), material, x, y, z, to); m.rotation.set(...along[axis]); return m }
  const many = (geometry, material, places, to = group) => {
    const m = new THREE.InstancedMesh(geometry, material, places.length), o = new THREE.Matrix4()
    places.forEach((p, i) => m.setMatrixAt(i, p.isMatrix4 ? p : o.makeTranslation(...p))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; to.add(m); return m
  }
  const none = (n) => Array.from({ length: n }, () => [0, 0, 0])
  const tinted = (geometry, count, material) => { const m = many(geometry, material, none(count)); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3); m.castShadow = false; return m }

  // —— the casing: a frame of aluminium, insulated panels, three sections
  const [x0, x1] = [-3.4, 3.4]
  slab(x0, x1, -TOP - 0.13, -TOP, BACK - 0.1, FRONT - 0.03, skin); slab(x0, x1, TOP, TOP + 0.13, BACK - 0.1, FRONT - 0.03, skin)
  slab(x0, x1, -TOP, TOP, BACK - 0.1, BACK, inner)
  for (const y of [-TOP - 0.15, TOP + 0.02]) slab(x0, x1, y, y + 0.13, FRONT - 0.09, FRONT, frame)
  for (const x of [x0, -1.98, 1.28, x1 - 0.1]) slab(x, x + 0.1, -TOP - 0.02, TOP + 0.02, FRONT - 0.09, FRONT, frame)
  const hole = (w, h, draw) => { const s = new THREE.Shape(); s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h); s.lineTo(-w, h); s.closePath(); const p = new THREE.Path(); draw(p); s.holes.push(p); return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 48 }).rotateY(Math.PI / 2) }
  const square = (a) => (p) => { p.moveTo(-a, -a); p.lineTo(-a, a); p.lineTo(a, a); p.lineTo(a, -a); p.closePath() }
  const ring = (r) => (p) => p.absarc(0, 0, r, 0, Math.PI * 2, true)
  add(hole(1.15, TOP, square(0.66)), inner, x1 - 0.12, 0, MID)
  for (const x of [-3.1, 3.1]) for (const z of [BACK + 0.05, FRONT - 0.17]) { slab(x - 0.06, x + 0.06, -2.9, -TOP - 0.13, z, z + 0.12, steel); slab(x - 0.14, x + 0.14, -2.94, -2.88, z - 0.06, z + 0.18, steel) }

  // the three doors of step 1
  const doors = new THREE.Group(), doorSkin = mat('#e6e8eb', { rough: 0.5 }), doorSteel = mat('#555a63', { metal: 0.7, rough: 0.3 }); group.add(doors)
  for (const [a, b] of [[x0 + 0.1, -1.98], [-1.88, 1.28], [1.38, x1 - 0.1]]) {
    slab(a + 0.01, b - 0.01, -TOP, TOP, FRONT - 0.06, FRONT + 0.03, doorSkin, doors, 0.03)
    for (const y of [-0.8, 0.8]) { slab(a + 0.03, a + 0.13, y - 0.14, y + 0.14, FRONT + 0.03, FRONT + 0.08, doorSteel, doors); slab(b - 0.3, b - 0.12, y - 0.05, y + 0.05, FRONT + 0.03, FRONT + 0.13, doorSteel, doors) }
  }

  // —— the damper: five blades on their shafts, two neighbours turn in opposite ways
  const [d0, d1] = [DAMPER - 0.3, x0]
  for (const y of [-TOP - 0.1, TOP]) slab(d0, d1, y, y + 0.1, BACK, FRONT - 0.05, frame)
  slab(d0, d1, -TOP, TOP, BACK - 0.06, BACK, frame)
  const wing = new THREE.Shape(); wing.moveTo(-0.25, 0); wing.quadraticCurveTo(0, 0.07, 0.25, 0); wing.quadraticCurveTo(0, -0.07, -0.25, 0)
  const wingShape = new THREE.ExtrudeGeometry(wing, { depth: 2.12, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 14 })
  const seal = new THREE.CylinderGeometry(0.022, 0.022, 2.12, 10).rotateX(Math.PI / 2) // the rubber on both edges of a blade: shut, two neighbours meet on it
  const blades = [-1, -0.5, 0, 0.5, 1].map((y) => { const g = new THREE.Group(); g.position.set(DAMPER, y, BACK + 0.03); add(wingShape, orange, 0, 0, 0, g); many(seal, dark, [[-0.25, 0, 1.06], [0.25, 0, 1.06]], g); rod('z', 0.045, 0.12, steel, 0, 0, 2.18, g); group.add(g); return g })
  const arm = new THREE.Group(); arm.position.set(DAMPER, -1, 0.3); group.add(arm)
  rod('z', 0.05, 0.4, steel, DAMPER, -1, 0.15)
  slab(DAMPER - 0.2, DAMPER + 0.2, -1.62, -0.84, 0.12, 0.36, orange, group, 0.05); rod('z', 0.13, 0.05, white, DAMPER, -1, 0.38); slab(-0.025, 0.025, -0.11, 0.11, 0.1, 0.13, dark, arm, 0.005)

  // —— the pleated filter, its pleats laid across so that they show from the side
  const zig = [], folds = 11, pitch = 2.36 / folds
  for (let i = 0; i <= folds * 2; i++) zig.push([i % 2 ? FILTER[1] - 0.05 : FILTER[0] + 0.07, -1.18 + i * pitch / 2])
  const pleat = new THREE.Shape(zig.map(([x, y]) => new THREE.Vector2(x - 0.02, y)).concat([...zig].reverse().map(([x, y]) => new THREE.Vector2(x + 0.02, y))))
  const paper = mat('#f3ecd8', { rough: 0.9 }); add(new THREE.ExtrudeGeometry(pleat, { depth: 2.1, bevelEnabled: false }), paper, 0, 0, BACK + 0.04)
  for (const y of [-TOP + 0.01, TOP - 0.06]) slab(...FILTER, y, y + 0.05, BACK + 0.03, 0.02, zinc)
  const dusty = mat('#7b6a55', { rough: 1 }), speck = new THREE.SphereGeometry(0.026, 8, 6)
  // where the dust settles: on the entering side of a pleat, most of it where he can see the cut edge
  const caught = Array.from({ length: DIRT }, (_, i) => { const k = Math.floor(rnd(i, 0.7548776) * folds * 2), near = 0.72 * rnd(i, 0.5698402), t = k % 2 ? 1 - near : near, [ax, ay] = zig[k], [bx, by] = zig[k + 1]; return [ax + (bx - ax) * t - 0.045, ay + (by - ay) * t, 0.015 - (i % 3 ? 0.03 : 1.9) * rnd(i, 0.6180339)] })
  const settled = many(speck, dusty, caught), flying = many(speck, dusty, none(DUST))
  const fly = Array.from({ length: DUST }, (_, i) => ({ t: rnd(i, 0.6180339), to: caught[(i * 5 + 1) % DIRT] }))

  // the switch: a round box above its two taps, one on each side of the filter
  const gauge = new THREE.Group(); gauge.position.set(-2.65, 1.98, -0.2); group.add(gauge)
  rod('z', 0.3, 0.2, green, 0, 0, 0, gauge, 48); rod('z', 0.235, 0.03, white, 0, 0, 0.11, gauge, 48); slab(-0.09, 0.09, 0.24, 0.42, -0.08, 0.08, green, gauge); slab(-0.05, 0.05, -0.6, -0.2, -0.12, -0.08, zinc, gauge)
  for (let i = 0; i < 5; i++) { const a = (-60 + i * 30) * Math.PI / 180, tick = slab(-0.008, 0.008, -0.025, 0.025, 0.125, 0.135, dark, gauge, 0.002); tick.rotation.z = a; tick.position.set(-Math.sin(a) * 0.185, Math.cos(a) * 0.185, 0.125) }
  const needle = new THREE.Group(); needle.position.z = 0.13; gauge.add(needle); slab(-0.014, 0.014, -0.05, 0.17, 0, 0.02, dark, needle, 0.004)
  const hose = mat('#8fc9ab', { rough: 0.35 })
  for (const [side, x] of [[-0.1, -3.13], [0.1, -2.12]]) pipe(route([[-2.65 + side, 1.72, -0.2], [-2.65 + side, 1.56, -0.2], [x, 1.56, -0.2], [x, 0.98, -0.2]], 0.1), 0.028, hose, 10)

  // —— a coil: fins, tube rows, return bends, two headers. The water enters on the side where the air leaves.
  const fins = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')
    g.fillStyle = '#d5dade'; g.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(138,112,98,.4)'; g.fillRect(0, i * 32 + 11, 512, 10) } // the tubes behind the fins
    for (let i = 0; i < 64; i++) { g.fillStyle = '#8c939b'; g.fillRect(i * 8, 0, 3, 256); g.fillStyle = '#f2f4f5'; g.fillRect(i * 8 + 3, 0, 2, 256) }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t
  })()
  const finned = new THREE.MeshStandardMaterial({ map: fins, metalness: 0.35, roughness: 0.5 }), plain = mat('#cfd4d9', { metal: 0.4, rough: 0.5 })
  const LEVELS = Array.from({ length: 8 }, (_, i) => -0.98 + i * 0.28)
  const coil = ([a, b], rows) => {
    const g = new THREE.Group(), step = (b - a) / rows, at = (k) => a + step * (k + 0.5), up = (k) => (k % 2 ? 0.07 : -0.07), tubes = mat('#a08474', { metal: 0.55, rough: 0.38 })
    group.add(g)
    g.add(mesh(new THREE.BoxGeometry(b - a, 2.3, 2.02), [finned, finned, plain, plain, plain, plain], (a + b) / 2, 0, -1.14))
    for (const y of [-TOP + 0.01, TOP - 0.09]) slab(a - 0.04, b + 0.04, y, y + 0.08, BACK + 0.02, 0, zinc, g)
    slab(a - 0.02, b + 0.02, -1.18, 1.18, -0.13, -0.09, zinc, g, 0.008)
    const inX = b + 0.16, outX = a - 0.16, z = 0.06
    // the ends of the circuits go to the headers, the other tubes turn back by a bend
    for (const [x, k] of [[inX, rows - 1], [outX, 0]]) {
      rod('y', 0.07, 2.3, tubes, x, -0.1, z, g); add(new THREE.SphereGeometry(0.07, 20, 12), tubes, x, 1.05, z, g); rod('y', 0.022, 0.12, brass, x, 1.15, z, g, 12)
      const stub = new THREE.TubeGeometry(route([[at(k), 0, -0.12], [at(k), 0, z], [x, 0, z]], 0.09), 14, 0.03, 10)
      many(stub, tubes, LEVELS.map((y) => [0, y + up(k), 0]), g)
    }
    if (rows > 2) { // the bend joins the two middle rows
      const dx = at(2) - at(1), dy = up(2) - up(1), bend = new THREE.TorusGeometry(Math.hypot(dx, dy) / 2, 0.03, 10, 20, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.atan2(dy, dx)) // the arch comes forward
      many(bend, tubes, LEVELS.map((y) => [(at(1) + at(2)) / 2, y, -0.1]), g)
    }
    return { inX, outX, tubes }
  }
  const hot = coil(HOT, 2), cold = coil(COLD, 4)

  // under the cold coil: the sloped pan
  const pan = new THREE.Shape(); pan.moveTo(-0.2, 0.1); pan.lineTo(-0.2, 0); pan.lineTo(0.95, -0.05); pan.lineTo(0.95, 0.1); pan.lineTo(0.91, 0.1); pan.lineTo(0.91, -0.01); pan.lineTo(-0.16, 0.035); pan.lineTo(-0.16, 0.1)
  add(new THREE.ExtrudeGeometry(pan, { depth: 2.1, bevelEnabled: false }), frame, 0.2, -TOP + 0.05, BACK + 0.05)

  // —— the water: a two-way valve on each supply, its pointer along the pipe when open, across it when shut
  const LOW = -2.84, VALVE = -2.12, HIGH = -TOP - 0.1
  const circuit = ({ inX, outX }, warm, back) => {
    const z = 0.06, span = HIGH - LOW
    for (const x of [inX, outX]) { rod('y', 0.105, span, glass, x, (LOW + HIGH) / 2, z).castShadow = false; for (const y of [-TOP - 0.19, LOW]) rod('y', 0.13, 0.07, brass, x, y, z) }
    const y = VALVE; add(new THREE.SphereGeometry(0.17, 28, 20), brass, inX, y, z); for (const s of [-1, 1]) rod('y', 0.135, 0.12, brass, inX, y + s * 0.2, z, group, 6)
    rod('z', 0.05, 0.3, steel, inX, y, z + 0.2); slab(inX - 0.27, inX + 0.27, y - 0.21, y + 0.21, 0.28, 0.56, orange, group, 0.05); rod('z', 0.17, 0.04, white, inX, y, 0.58, group, 40)
    const pointer = new THREE.Group(); pointer.position.set(inX, y, 0.6); slab(-0.035, 0.035, -0.15, 0.15, 0, 0.03, dark, pointer, 0.01); group.add(pointer)
    const water = tinted(new THREE.SphereGeometry(0.05, 14, 10), DROPS, new THREE.MeshStandardMaterial({ roughness: 0.25 })), a = C(warm), b = C(back)
    for (let i = 0; i < DROPS; i++) water.setColorAt(i, i % 2 ? b : a)
    const drops = Array.from({ length: DROPS }, (_, i) => ({ t: rnd(i, 0.6180339), a: i * 2.4, r: 0.045 * Math.sqrt(rnd(i, 0.7548776)) }))
    return { pointer, water, drops, inX, outX }
  }
  const hotSide = circuit(hot, '#d9302f', '#b8405f'), coldSide = circuit(cold, '#1d5fbf', '#5a6fc4')

  // —— the frost thermostat: its capillary looped over the leaving face of the hot coil, its box on the roof
  const cx = HOT[1] + 0.09, loops = [[cx, TOP + 0.2, -0.3], [cx, 1.02, -0.3]]
  for (let i = 0; i < 6; i++) { const y = 1.02 - i * 0.37; loops.push([cx, y - 0.1, i % 2 ? -2.05 : -0.16], [cx, y - 0.27, i % 2 ? -2.05 : -0.16]) }
  const feeler = mat('#22a065', { rough: 0.35, glow: 0.15 }); pipe(route(loops, 0.07), 0.03, feeler, 10)
  slab(cx - 0.17, cx + 0.17, TOP + 0.15, TOP + 0.6, -0.42, -0.18, green, group, 0.05); rod('z', 0.1, 0.03, white, cx, TOP + 0.4, -0.165)

  // —— the fan: inlet cone, backward-curved wheel, motor on its springs
  add(hole(1.15, TOP, ring(0.74)), zinc, 1.3, 0, MID)
  const turned = (pts, sides = 64) => new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), sides).rotateZ(-Math.PI / 2) // a profile [radius, x] turned around the x axis
  add(turned([[0.8, 1.34], [0.72, 1.35], [0.6, 1.4], [0.52, 1.5], [0.5, 1.62], [0.53, 1.62], [0.55, 1.5], [0.63, 1.43], [0.74, 1.385], [0.8, 1.38]]), frame, 0, 0, MID)
  const wheel = new THREE.Group(); wheel.position.set(0, 0, MID); group.add(wheel)
  add(turned([[0.56, 1.56], [0.6, 1.62], [0.72, 1.68], [0.95, 1.72], [0.95, 1.745], [0.72, 1.71], [0.58, 1.65], [0.54, 1.57]]), zinc, 0, 0, 0, wheel); rod('x', 0.95, 0.03, zinc, 2.14, 0, 0, wheel, 64); rod('x', 0.16, 0.2, steel, 2.06, 0, 0, wheel)
  const inside = [], outside = []
  for (let i = 0; i <= 12; i++) { const r = 0.5 + 0.44 * i / 12, a = -0.95 * Math.pow(i / 12, 0.85); inside.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a))); outside.unshift(new THREE.Vector2(r * Math.cos(a + 0.03 / r), r * Math.sin(a + 0.03 / r))) }
  // the outer end of a blade trails behind its inner end: the wheel turns from y towards z
  const vane = new THREE.ExtrudeGeometry(new THREE.Shape(inside.concat(outside)), { depth: 0.44, bevelEnabled: false }).applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)))
  many(vane, orange, Array.from({ length: 7 }, (_, i) => new THREE.Matrix4().makeRotationX(i * Math.PI * 2 / 7).setPosition(1.69, 0, 0)), wheel)
  rod('x', 0.33, 0.62, orange, 2.56, 0, MID, group, 48); rod('x', 0.27, 0.12, dark, 2.92, 0, MID, group, 40); rod('x', 0.06, 0.2, steel, 2.2, 0, MID); rod('x', 0.35, 0.05, orange, 2.26, 0, MID, group, 48)
  const ribs = new THREE.Group(); ribs.position.set(2.57, 0, MID); group.add(ribs)
  many(new THREE.BoxGeometry(0.5, 0.05, 0.016).translate(0, 0.345, 0), orange, Array.from({ length: 28 }, (_, i) => new THREE.Matrix4().makeRotationX(i * Math.PI / 14)), ribs)
  slab(2.42, 2.7, 0.3, 0.46, MID - 0.14, MID + 0.14, dark)
  for (const z of [MID - 0.28, MID + 0.28]) { slab(2.32, 2.84, -0.42, -0.26, z - 0.05, z + 0.05, steel); slab(1.55, 3.1, -0.9, -0.8, z - 0.05, z + 0.05, steel); for (const x of [2.42, 2.74]) slab(x - 0.04, x + 0.04, -0.82, -0.4, z - 0.04, z + 0.04, steel) }
  const spring = []; for (let i = 0; i <= 60; i++) spring.push(V(0.07 * Math.cos(i * 0.6), i * 0.3 / 60, 0.07 * Math.sin(i * 0.6)))
  many(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spring), 90, 0.014, 6), steel, [1.7, 2.95].flatMap((x) => [MID - 0.28, MID + 0.28].map((z) => [x, -1.22, z])))

  // —— the supply duct, cut along its front, and the sensor whose stem reaches the middle of the air
  const DUCT = MID + 0.66
  slab(3.4, 3.62, 0.66, 0.74, MID - 0.74, DUCT, dark); slab(3.4, 3.62, -0.74, -0.66, MID - 0.74, DUCT, dark)
  for (const y of [0.66, -0.71]) slab(3.6, 4.75, y, y + 0.05, MID - 0.71, DUCT, zinc)
  slab(3.4, 4.75, -0.66, 0.66, MID - 0.71, MID - 0.66, inner); for (const y of [0.66, -0.78]) slab(3.6, 3.68, y, y + 0.12, MID - 0.78, DUCT + 0.02, frame)
  rod('y', 0.032, 1.05, steel, 4.2, 0.26, MID + 0.25); rod('y', 0.042, 0.24, green, 4.2, -0.22, MID + 0.25, group, 20); rod('y', 0.12, 0.05, zinc, 4.2, 0.735, MID + 0.25); slab(4.03, 4.37, 0.76, 1.04, MID + 0.12, MID + 0.4, green, group, 0.05)

  // —— the controller, its inputs on the right, its outputs on the left
  const box = new THREE.Group(); box.position.set(2.3, -2.12, 0); group.add(box)
  slab(-0.5, 0.5, -0.38, 0.38, -0.3, 0.02, white, box, 0.05); slab(-0.34, 0.34, -0.2, 0.2, 0.02, 0.09, dark, box, 0.02)
  many(block(0.05, 0.05, 0.03, 0.008), orange, [0, 1, 2, 3].map((i) => [-0.25, 0.12 - i * 0.08, 0.085]), box); many(block(0.05, 0.05, 0.03, 0.008), green, [0, 1, 2].map((i) => [0.25, 0.12 - i * 0.08, 0.085]), box)
  const low = (k) => -2.6 - k * 0.07, wz = -0.28, roof = TOP + 0.17
  const wires = [
    { out: 1, pts: [[1.95, -2.24, wz], [1.5, -2.24, wz], [1.5, low(2), wz], [DAMPER, low(2), wz], [DAMPER, -1.6, 0.2]] },
    { out: 1, pts: [[1.95, -2.17, wz], [1.57, -2.17, wz], [1.57, low(1), wz], [hot.inX, low(1), wz], [hot.inX, -2.3, 0.4]] },
    { out: 1, pts: [[1.95, -2.1, wz], [1.64, -2.1, wz], [1.64, low(0), wz], [cold.inX, low(0), wz], [cold.inX, -2.3, 0.4]] },
    { out: 1, pts: [[2.56, -1.78, wz], [2.56, -0.95, wz], [2.56, -0.95, MID], [2.56, -0.35, MID]] },
    { out: 0, pts: [[-2.65, 2.34, -0.2], [-2.65, 2.34, -0.7], [-2.65, roof, -0.7], [3.56, roof, -0.7], [3.56, roof, -0.02], [3.56, -2.2, -0.02], [2.75, -2.2, -0.1]] },
    { out: 0, pts: [[cx, TOP + 0.35, -0.4], [cx, roof, -0.62], [3.63, roof, -0.62], [3.63, roof, 0.03], [3.63, -2.12, 0.03], [2.75, -2.12, -0.05]] },
    { out: 0, pts: [[4.2, 0.9, MID + 0.38], [4.2, 0.9, 0.08], [3.7, 0.9, 0.08], [3.7, -2.04, 0.08], [2.75, -2.04, 0]] },
  ].map(({ out, pts }) => { const path = route(pts, 0.1), q = []; for (let i = 0; i <= 120; i++) q.push(path.getPointAt(i / 120)); pipe(path, 0.021, out ? orange : green, 8); return { out, q, long: path.getLength() } })
  const signals = tinted(new THREE.SphereGeometry(0.055, 14, 10), wires.length * 2, new THREE.MeshStandardMaterial({ roughness: 0.3 })), lamp = [C('#4fce93'), C('#f7b451')]
  wires.forEach((w, n) => { for (const h of [0, 1]) signals.setColorAt(n * 2 + h, lamp[w.out]) })

  // —— the air: each thread of air has its own way, drawn once. It narrows into the cone, leaves the wheel all around, then gathers in the duct.
  const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
  const ways = new Float32Array(AIR * (PATH + 1) * 3), threads = []
  for (let i = 0; i < AIR; i++) {
    const y = (rnd(i, 0.6180339) - 0.5) * 2.2, z = (rnd(i, 0.7548776) - 0.5) * 2.05, turn = Math.atan2(z, y), r = Math.hypot(y / 1.1, z / 1.03) / 1.42
    threads.push({ t: rnd(i, 0.5698402) })
    for (let k = 0; k <= PATH; k++) {
      // the last third goes into the wheel, out around its rim, then along
      const s = k / PATH, x = s < 0.66 ? FROM + (1.85 - FROM) * s / 0.66 : s < 0.72 ? 1.85 + 0.1 * (s - 0.66) / 0.06 : 1.95 + (TO - 1.95) * (s - 0.72) / 0.28
      const into = smooth(0.45, 1.5, x), eye = 0.1 + 0.34 * r, rim = smooth(0.625, 0.72, s), gather = smooth(2.55, 3.5, x)
      const big = (eye + (0.98 + 0.05 * r - eye) * rim) * (1 - gather) + (0.12 + 0.48 * r) * gather, a = turn + 1.1 * rim
      ways.set([x, y * (1 - into) + Math.cos(a) * big * into, MID + z * (1 - into) + Math.sin(a) * big * into], (i * (PATH + 1) + k) * 3)
    }
  }
  const breeze = tinted(new THREE.CapsuleGeometry(0.026, 0.13, 4, 8), AIR, new THREE.MeshStandardMaterial({ roughness: 0.35 }))
  const SCALE = [[-8, C('#123f80')], [5, C('#2b6fd0')], [18, C('#8e44ad')], [30, C('#d9302f')]]
  const tint = (t, out) => { let i = 0; while (i < 2 && t > SCALE[i + 1][0]) i++; const [a, from] = SCALE[i], [b, to] = SCALE[i + 1]; return out.copy(from).lerp(to, Math.max(0, Math.min(1, (t - a) / (b - a)))) }

  // the water the cold coil takes out of a warm air, falling into the pan
  const wet = many(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 1.5, 1), mat('#5b9be6', { rough: 0.15 }), none(WET)), falls = Array.from({ length: WET }, (_, i) => ({ t: rnd(i, 0.6180339), y: 0.9 - 1.7 * rnd(i, 0.7548776), z: -0.05 - 1.6 * rnd(i, 0.5698402) }))

  const o = new THREE.Object3D(), c = new THREE.Color(), p = V(0, 0, 0), q = V(0, 0, 0), up = V(0, 1, 0), red = C('#d9202a'), blue = C('#2b6fd0'), raw = C('#a08474'), clean = C('#f3ecd8'), grimy = C('#a8977c'), now = {}
  let clock = 0, run = -1, gate = 1, hotOpen = 0, dirt = 0.15
  const put = (m, i, x, y, z, size = 1) => { o.position.set(x, y, z); o.quaternion.identity(); o.scale.setScalar(size); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }
  const hide = (m, i) => put(m, i, 0, 0, 0, 0)

  const pour = (side, open, dt) => {
    side.pointer.rotation.z = Math.PI / 2 * (1 - open)
    side.drops.forEach((d, i) => {
      const back = i % 2; d.t = (d.t + dt * 0.55 * open) % 1
      const y = back ? HIGH + (LOW - HIGH) * d.t : LOW + (HIGH - LOW) * d.t
      if (!back && Math.abs(y - VALVE) < 0.27 || open < 0.02 && (back || y > VALVE)) return hide(side.water, i) // inside the brass, or past a shut valve
      put(side.water, i, (back ? side.outX : side.inX) + Math.cos(d.a) * d.r, y, 0.06 + Math.sin(d.a) * d.r)
    })
    side.water.instanceMatrix.needsUpdate = true
  }

  return {
    group,
    tags: {
      in: [-4.6, 1.75, -1], blade: [-4.75, 0.75, 0], motor: [-4.7, -1.95, 0.3], filter: [-2.65, -1.62, 0.2], gauge: [-1.4, 2.3, -0.2], before: [-3.75, 1.62, -0.2], after: [-1.55, 1.58, -0.2],
      hot: [-1.4, -3.1, 0.06], cold: [1.3, -3.1, 0.06], t1: [-0.1, 1.75, -0.3], wheel: [1.45, 1.65, 0], drive: [3, 1.65, 0], probe: [4.3, 1.7, -0.8], brain: [2.3, -3.2, 0], frost: [-0.3, 2.35, -0.3],
    },
    update: (dt, { v = 55, c: chill = 0, out = 5, fan = 70, doors: shut = 0, sweep = 0, foul = 0 }) => {
      const still = dt === 0, near = (from, to, speed) => (still ? to : from + (to - from) * Math.min(1, dt * speed)); clock += dt
      air({ v, c: chill, out }, now)
      // step 2: the damper opens and shuts by itself; step 3: the filter clogs, then is changed
      const wave = sweep > 0.5 && !still ? smooth(-0.55, 0.35, Math.cos(clock * 0.9)) : 1
      gate = near(gate, now.trip ? 0 : wave, 4); hotOpen = near(hotOpen, now.valve / 100, 5)
      if (foul > 0.5 && !still) dirt = dirt > 1.25 ? 0.05 : dirt + dt * 0.11; else dirt = near(dirt, foul > 0.5 ? 0.6 : 0.15, 3)
      const load = Math.min(1, dirt)
      run = run < 0 || still ? (now.trip ? 0 : 1) : near(run, now.trip ? 0 : 1, 1.6)
      const wind = run * fan / 70 * (0.06 + 0.94 * gate) * (1 - 0.45 * Math.max(0, load - 0.15))

      const blown = smooth(0.05, 0.3, wind) // no wind, no thread of air: a stopped unit looks stopped
      doors.visible = shut > 0.02; doors.position.z = (1 - shut) * 1.4
      for (const m of [doorSkin, doorSteel]) { m.transparent = shut < 0.98; m.opacity = shut }
      blades.forEach((b, i) => { b.rotation.z = (i % 2 ? 1 : -1) * (1 - gate) * Math.PI / 2 }); arm.rotation.z = Math.PI / 2 * gate
      wheel.rotation.x += dt * 7 * run * fan / 70
      paper.color.copy(clean).lerp(grimy, load); settled.count = Math.round(DIRT * load)
      needle.rotation.z = 1.05 - 2.1 * load * Math.min(1, run)
      hot.tubes.color.copy(raw).lerp(red, 0.95 * Math.sqrt(hotOpen)); hot.tubes.emissive.copy(red); hot.tubes.emissiveIntensity = 0.3 * hotOpen
      cold.tubes.color.copy(raw).lerp(blue, 0.95 * Math.sqrt(chill / 100)); cold.tubes.emissive.copy(blue); cold.tubes.emissiveIntensity = 0.2 * chill / 100
      pour(hotSide, hotOpen, dt); pour(coldSide, chill / 100, dt)
      feeler.emissiveIntensity = now.trip ? (still ? 0.9 : 0.55 + 0.45 * Math.sin(clock * 7)) : 0.15

      fly.forEach((d, i) => { d.t = (d.t + dt * 0.5 * wind) % 1; put(flying, i, FROM + (d.to[0] - FROM) * d.t, d.to[1], d.to[2], blown) }); flying.instanceMatrix.needsUpdate = true

      threads.forEach((d, i) => {
        d.t = (d.t + dt * 0.14 * wind) % 1
        const k = Math.min(PATH - 1, Math.floor(d.t * PATH)), f = d.t * PATH - k, at = (i * (PATH + 1) + k) * 3
        p.fromArray(ways, at); q.fromArray(ways, at + 3); o.position.copy(p).lerp(q, f); o.quaternion.setFromUnitVectors(up, q.sub(p).normalize())
        const x = o.position.x; o.scale.setScalar(blown * Math.min(1, d.t * 25, (1 - d.t) * 25)); o.updateMatrix(); breeze.setMatrixAt(i, o.matrix)
        breeze.setColorAt(i, tint(x < HOT[1] + 0.03 ? out + (now.t1 - out) * smooth(HOT[0], HOT[1], x) : now.t1 + (now.t2 - now.t1) * smooth(COLD[0], COLD[1], x), c))
      })
      breeze.instanceMatrix.needsUpdate = breeze.instanceColor.needsUpdate = true

      const damp = now.t1 > 16 ? Math.min(1, (now.t1 - now.t2) / 12) : 0
      falls.forEach((d, i) => { d.t = (d.t + dt * 0.8) % 1; if (i / WET >= damp) return hide(wet, i); put(wet, i, COLD[1] + 0.06, d.y + (0.12 - TOP - d.y) * d.t * d.t, d.z) }); wet.instanceMatrix.needsUpdate = true

      // a switch speaks when its contact has changed over, a sensor and an output all the time
      wires.forEach((w, n) => { for (const h of [0, 1]) {
        if (n === 4 && load < 0.8 || n === 5 && !now.trip) { hide(signals, n * 2 + h); continue }
        const s = ((clock * 1.3 / w.long + h / 2 + n * 0.13) % 1) * 119.99, k = Math.floor(s); p.copy(w.q[k]).lerp(w.q[k + 1], s - k); put(signals, n * 2 + h, p.x, p.y, p.z)
      } }); signals.instanceMatrix.needsUpdate = true
    },
  }
}
