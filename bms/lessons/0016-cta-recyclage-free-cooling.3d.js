// The air handling unit of lesson 0016, its side panels off, on two decks: above, the supply air goes from left to right; the room, cut open, on the right; below, the return air goes back from right to left. y is up, z comes towards the reader.
// It is the unit of lesson 0006 (filter, coils, fan, colours) with what this lesson adds at its left end, one of two sections:
// - the mixing section (steps 1 to 7): outside air damper above, exhaust damper below, and between the two decks the recirculation damper, in the partition;
// - a cross-flow plate exchanger standing on its edge (steps 8 and 9): the two airs cross without meeting and each changes deck, so there the outside air enters below. Beside the plates and parallel to them, the by-pass;
//   its blades and those of the exchanger sit on the same shafts at right angles, one actuator for both (Hoval, « Regulating output with the bypass system »: two dampers in opposition, mechanically coupled, one drive, in front of the plates).
// Orange is what the BMS commands, green what it reads, blue to red the temperature of the air.
// Simplified: a short unit; no filter on the return air; eight gaps between plates where a real exchanger has hundreds, 2.5 to 4 mm wide; the blades of the exchanger coupled by a bar where Hoval uses gear wheels; valves and controller on the roof;
// flow proportional to the opening, the two fans always at the same speed; the mixture shown even, when real mixtures stay in layers for a while.
// Every figure comes from `plant` in the lesson's scene file, the same function that writes the words.
export const view = { az: 0.34, el: 0.2, size: [10.3, 5.7], target: [0, 0.3, -0.7] }

const K = 0.66, DECK = 0.875, HALF = 0.825, TOP = 1.7, BACK = -1.5, FRONT = 0.1, MID = -0.7, LEFT = -4.05, MODULE = -0.95, RIGHT = 2.4
const UNIT = -0.85, FILTER = [0.05, 0.6], HOT = [0.98, 1.4], COLD = [2.05, 2.65], INLET = 3 // along the unit, in its own scale
const RC = [-2.92, -1.28], CX = -2.42, D = 1.45, CORE = [BACK, -0.42], GAPS = 8, GAP = (CORE[1] - CORE[0]) / GAPS
const PATH = 200, DROPS = 20

export const build = ({ THREE, mat, mesh, block }) => {
  const { plant } = window.SCENE.machine
  const group = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), rnd = (i, k) => (i * k + 0.137) % 1, hash = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
  const skin = mat('#dfe2e6', { rough: 0.6 }), inner = mat('#eceef0', { rough: 0.8 }), frame = mat('#a9aeb6', { metal: 0.6, rough: 0.35 }), zinc = mat('#c3c8ce', { metal: 0.55, rough: 0.42 })
  const steel = mat('#555a63', { metal: 0.7, rough: 0.3 }), dark = mat('#3b3f46', { rough: 0.6 }), brass = mat('#b8954a', { metal: 0.8, rough: 0.3 })
  const orange = mat('#f2961d', { rough: 0.4 }), green = mat('#22a065', { rough: 0.4 }), white = mat('#f5f6f7', { rough: 0.5 })
  const glass = mat('#cfdae4', { rough: 0.1, opacity: 0.32 }); glass.depthWrite = false
  const add = (geometry, material, x, y, z, to = group) => { const m = mesh(geometry, material, x, y, z); to.add(m); return m }
  // a soft-edged box given by its limits
  const slab = (x0, x1, y0, y1, z0, z1, material, to = group, soft = 0.02) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), material, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  const part = (to = group, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g }
  // a pipe or a wire: straight runs and rounded corners
  const route = (pts, bend = 0.1) => {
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
  const tinted = (geometry, count, material) => { const m = many(geometry, material, Array.from({ length: count }, () => [0, 0, 0])); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3); m.castShadow = false; return m }

  // —— the ground, the casing: a frame of aluminium, insulated panels, two decks
  slab(-4.75, 4.95, -2.06, -1.98, BACK - 0.3, FRONT + 0.45, mat('#e9eaec', { rough: 0.9 }))
  for (const z of [BACK, FRONT - 0.14]) slab(LEFT, RIGHT, -1.98, -1.8, z, z + 0.1, steel)
  for (const y of [-TOP - 0.1, TOP]) slab(LEFT, RIGHT, y, y + 0.1, BACK - 0.08, FRONT - 0.02, skin)
  slab(LEFT, RIGHT, -TOP, TOP, BACK - 0.08, BACK, inner)
  slab(MODULE, RIGHT, -0.05, 0.05, BACK, FRONT - 0.04, skin)
  for (const y of [-TOP - 0.11, TOP + 0.01]) slab(LEFT, RIGHT, y, y + 0.1, FRONT - 0.07, FRONT, frame)
  slab(MODULE, RIGHT, -0.055, 0.055, FRONT - 0.07, FRONT, frame)
  for (const x of [LEFT, MODULE - 0.035, RIGHT - 0.07]) slab(x, x + 0.07, -TOP - 0.02, TOP + 0.02, FRONT - 0.07, FRONT, frame)
  const hole = (w, h, draw) => { const s = new THREE.Shape(); s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h); s.lineTo(-w, h); s.closePath(); const p = new THREE.Path(); draw(p); s.holes.push(p); return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 48 }).rotateY(Math.PI / 2) }
  const box = (a, b) => (p) => { p.moveTo(-a, -b); p.lineTo(-a, b); p.lineTo(a, b); p.lineTo(a, -b); p.closePath() }

  // —— a damper blade: a thin wing on its shaft, a rubber on both edges
  const wing = (chord, depth) => {
    const s = new THREE.Shape(), a = chord / 2; s.moveTo(-a, 0); s.quadraticCurveTo(0, chord * 0.15, a, 0); s.quadraticCurveTo(0, -chord * 0.15, -a, 0)
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 14 })
  }
  const blade = (shape, chord, z, depth, to) => { const g = part(to, 0, 0, z); add(shape, orange, 0, 0, 0, g); many(new THREE.CylinderGeometry(0.015, 0.015, depth, 8).rotateX(Math.PI / 2), dark, [[-chord / 2, 0, depth / 2], [chord / 2, 0, depth / 2]], g); return g }
  const actuator = (x, y, w, h, shaft, to = group) => { // its box on the shaft of a blade, its pointer lies as the blade lies
    slab(x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0.14, 0.32, orange, to, 0.04); rod('z', 0.11, 0.03, white, x, shaft, 0.33, to, 36); rod('z', 0.035, 0.2, steel, x, shaft, 0.06, to, 16)
    const g = part(to, x, shaft, 0.35); slab(-0.09, 0.09, -0.02, 0.02, 0, 0.02, dark, g, 0.006); return g
  }
  const CHORD = HALF / 2, wide = wing(CHORD, 1.5), gate = (y) => { // four blades; two neighbours turn in opposite ways
    const x = LEFT - 0.16, out = { blades: [-0.75, -0.25, 0.25, 0.75].map((k) => { const g = part(group, x, y + k * HALF); blade(wide, CHORD, BACK + 0.03, 1.5, g); return g }) }
    for (const e of [-HALF - 0.05, HALF - 0.02]) slab(x - 0.16, LEFT, y + e, y + e + 0.07, BACK - 0.04, FRONT - 0.02, frame)
    slab(x - 0.16, LEFT, y - HALF, y + HALF, BACK - 0.06, BACK, frame)
    out.arm = actuator(x, y - 0.35 * HALF, 0.26, 0.46, y - 0.25 * HALF); return out
  }
  const high = gate(DECK), low = gate(-DECK)
  // blade by blade: shut, they stand in a line across the air; open, they lie along it
  const swing = (g, open) => { g.blades.forEach((b, i) => { b.rotation.z = (i % 2 ? 1 : -1) * (1 - open) * Math.PI / 2 }); g.arm.rotation.z = (1 - open) * Math.PI / 2 }

  // —— the mixing section: the recirculation damper lies in the partition
  const mixing = part(), plate = part(mixing), third = part(mixing), rcW = (RC[1] - RC[0]) / 4
  slab(LEFT, RC[0], -0.05, 0.05, BACK, FRONT - 0.04, skin, mixing); slab(RC[1], MODULE, -0.05, 0.05, BACK, FRONT - 0.04, skin, mixing)
  for (const [a, b] of [[LEFT + 0.07, RC[0]], [RC[1], MODULE]]) slab(a, b, -0.055, 0.055, FRONT - 0.07, FRONT, frame, mixing)
  slab(RC[0], RC[1], -0.05, 0.05, BACK, FRONT - 0.04, skin, plate); slab(RC[0], RC[1], -0.055, 0.055, FRONT - 0.07, FRONT, frame, plate)
  for (const x of [RC[0], RC[1]]) slab(x - 0.035, x + 0.035, -0.12, 0.12, BACK, FRONT, frame, third)
  const lids = [0, 1, 2, 3].map((i) => { const g = part(third, RC[0] + (i + 0.5) * rcW, 0); blade(wing(rcW, 1.5), rcW, BACK + 0.03, 1.5, g); rod('z', 0.028, 0.1, steel, 0, 0, FRONT - 0.02, g, 12); return g })
  const rcArm = actuator(RC[1] - rcW / 2, -0.12, 0.26, 0.46, 0, third)

  // —— the plate exchanger on its edge. Plates parallel to the screen, one air in every other gap; a closed gap has its edge folded.
  const recup = part(), heart = part(recup, CX, 0), S2 = Math.SQRT1_2, side = D * Math.SQRT2
  slab(LEFT, CX - D, -0.05, 0.05, BACK, FRONT - 0.04, skin, recup); for (const e of [-1, 1]) slab(CX - 0.05, CX + 0.05, e > 0 ? D : -TOP, e > 0 ? TOP : -D, BACK, FRONT - 0.02, zinc, recup)
  const alu = mat('#c9d0d6', { metal: 0.5, rough: 0.38 }), thin = mat('#c9d6e0', { metal: 0.2, rough: 0.2, opacity: 0.22 }); thin.depthWrite = false
  const turned = part(heart); turned.rotation.z = Math.PI / 4 // in here the plates are upright squares: outside air goes along x, return air along y
  const sheet = new THREE.BoxGeometry(side, side, 0.012), zOf = (g) => CORE[1] - g * GAP
  for (let g = 0; g <= GAPS; g++) add(sheet, g < 3 ? thin : alu, 0, 0, zOf(g), turned).castShadow = g > 2
  const folds = new THREE.BoxGeometry(0.02, side, GAP * 0.94), lie = new THREE.Matrix4().makeRotationZ(Math.PI / 2)
  many(folds, alu, Array.from({ length: GAPS * 2 }, (_, i) => { const g = i >> 1, e = (i % 2 ? 1 : -1) * side / 2, z = zOf(g + 0.5); return g % 2 ? new THREE.Matrix4().makeTranslation(0, e, z).multiply(lie) : new THREE.Matrix4().makeTranslation(e, 0, z) }), turned)
  const ribs = [] // the embossing that keeps two plates apart, on the first plate that hides the others
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) ribs.push([i * 0.21, j * 0.21, zOf(3) + 0.012])
  many(new THREE.SphereGeometry(0.03, 12, 8).scale(1, 1, 0.5), alu, ribs, turned)
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) slab(x * side / 2 - 0.045, x * side / 2 + 0.045, y * side / 2 - 0.045, y * side / 2 + 0.045, BACK, FRONT - 0.01, frame, turned, 0.012)
  // the by-pass: the channel between the last plate and the door, shut to the return air by a strip above and a strip below
  for (const e of [-1, 1]) slab(-side / 2, side / 2, e * side / 2 - 0.012, e * side / 2 + 0.012, CORE[1], FRONT - 0.03, zinc, turned, 0.004)
  const SLATS = 6, slat = side / SLATS, longWing = wing(slat * 0.97, 1.02), shortWing = wing(slat * 0.97, 0.42), inX = -side / 2 - 0.19
  const slats = Array.from({ length: SLATS }, (_, i) => { const g = part(turned, inX, (i + 0.5) * slat - side / 2, 0); blade(longWing, slat, BACK + 0.03, 1.02, g); blade(shortWing, slat, CORE[1] + 0.03, 0.42, g).rotation.z = Math.PI / 2; rod('z', 0.026, 0.14, steel, 0, 0, FRONT + 0.02, g, 12); slab(-0.02, 0.02, -0.02, 0.13, FRONT + 0.04, FRONT + 0.07, steel, g, 0.006); return g })
  const link = part(turned); slab(inX - 0.018, inX + 0.018, slat / 2 - side / 2 - 0.04, side / 2 - slat / 2 + 0.04, FRONT + 0.07, FRONT + 0.1, orange, link, 0.006)

  // —— the unit of lesson 0006, in its own scale: filter, coils, fan
  const unit = part(group, UNIT, DECK, -0.04); unit.scale.setScalar(K)
  const zig = [], pleats = 11, pitch = 2.36 / pleats
  for (let i = 0; i <= pleats * 2; i++) zig.push([i % 2 ? FILTER[1] - 0.05 : FILTER[0] + 0.05, -1.18 + i * pitch / 2])
  const pleat = new THREE.Shape(zig.map(([x, y]) => new THREE.Vector2(x - 0.02, y)).concat([...zig].reverse().map(([x, y]) => new THREE.Vector2(x + 0.02, y))))
  add(new THREE.ExtrudeGeometry(pleat, { depth: 2.1, bevelEnabled: false }), mat('#f3ecd8', { rough: 0.9 }), 0, 0, -2.16, unit)
  for (const y of [-1.24, 1.19]) slab(...FILTER, y, y + 0.05, -2.17, 0.02, zinc, unit)
  const fins = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')
    g.fillStyle = '#d5dade'; g.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(138,112,98,.4)'; g.fillRect(0, i * 32 + 11, 512, 10) } // the tubes behind the fins
    for (let i = 0; i < 64; i++) { g.fillStyle = '#8c939b'; g.fillRect(i * 8, 0, 3, 256); g.fillStyle = '#f2f4f5'; g.fillRect(i * 8 + 3, 0, 2, 256) }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t
  })()
  const finned = new THREE.MeshStandardMaterial({ map: fins, metalness: 0.35, roughness: 0.5 }), plain = mat('#cfd4d9', { metal: 0.4, rough: 0.5 })
  const LEVELS = Array.from({ length: 8 }, (_, i) => -0.98 + i * 0.28), ROOF = 1.42, END = 2.5, VALVE = 1.98
  const coil = ([a, b], rows, warm, back) => {
    const g = part(unit), step = (b - a) / rows, at = (k) => a + step * (k + 0.5), up = (k) => (k % 2 ? 0.07 : -0.07), tubes = mat('#a08474', { metal: 0.55, rough: 0.38 }), z = 0.02
    g.add(mesh(new THREE.BoxGeometry(b - a, 2.3, 2.02), [finned, finned, plain, plain, plain, plain], (a + b) / 2, 0, -1.14))
    for (const y of [-1.24, 1.16]) slab(a - 0.04, b + 0.04, y, y + 0.08, -2.18, 0, zinc, g)
    slab(a - 0.02, b + 0.02, -1.18, 1.18, -0.13, -0.09, zinc, g, 0.008)
    const inX = b + 0.16, outX = a - 0.16
    for (const [x, k] of [[inX, rows - 1], [outX, 0]]) { // a header, its tubes, and its pipe through the roof
      rod('y', 0.07, 2.5, tubes, x, 0.13, z, g); add(new THREE.SphereGeometry(0.07, 20, 12), tubes, x, -1.12, z, g)
      many(new THREE.TubeGeometry(route([[at(k), 0, -0.12], [at(k), 0, z], [x, 0, z]], 0.09), 14, 0.03, 10), tubes, LEVELS.map((y) => [0, y + up(k), 0]), g)
      rod('y', 0.1, END - ROOF, glass, x, (ROOF + END) / 2, z, g).castShadow = false; for (const y of [ROOF, END]) rod('y', 0.125, 0.07, brass, x, y, z, g)
    }
    if (rows > 2) { const dx = at(2) - at(1), dy = up(2) - up(1); many(new THREE.TorusGeometry(Math.hypot(dx, dy) / 2, 0.03, 10, 20, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.atan2(dy, dx)), tubes, LEVELS.map((y) => [(at(1) + at(2)) / 2, y, -0.1]), g) }
    add(new THREE.SphereGeometry(0.16, 28, 20), brass, inX, VALVE, z, g); for (const s of [-1, 1]) rod('y', 0.13, 0.12, brass, inX, VALVE + s * 0.19, z, g, 6)
    rod('z', 0.05, 0.3, steel, inX, VALVE, z + 0.2, g); slab(inX - 0.23, inX + 0.23, VALVE - 0.21, VALVE + 0.21, 0.26, 0.52, orange, g, 0.05); rod('z', 0.16, 0.04, white, inX, VALVE, 0.54, g, 40)
    const pointer = part(g, inX, VALVE, 0.56); slab(-0.035, 0.035, -0.14, 0.14, 0, 0.03, dark, pointer, 0.01)
    const water = tinted(new THREE.SphereGeometry(0.05, 14, 10), DROPS, new THREE.MeshStandardMaterial({ roughness: 0.25 })); g.add(water)
    for (let i = 0; i < DROPS; i++) water.setColorAt(i, C(i % 2 ? back : warm))
    return { inX, outX, tubes, pointer, water, z, drops: Array.from({ length: DROPS }, (_, i) => ({ t: rnd(i, 0.6180339), a: i * 2.4, r: 0.045 * Math.sqrt(rnd(i, 0.7548776)) })) }
  }
  const hotCoil = coil(HOT, 2, '#d9302f', '#b8405f'), coldCoil = coil(COLD, 4, '#1d5fbf', '#5a6fc4')

  // a fan: inlet cone, backward-curved wheel on the motor's shaft. It draws from x = 0 and sits on the axis.
  const spun = (pts) => new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), 64).rotateZ(-Math.PI / 2) // a profile [radius, x] turned around the x axis
  const inside = [], outside = []
  for (let i = 0; i <= 12; i++) { const r = 0.5 + 0.44 * i / 12, a = -0.95 * Math.pow(i / 12, 0.85); inside.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a))); outside.unshift(new THREE.Vector2(r * Math.cos(a + 0.03 / r), r * Math.sin(a + 0.03 / r))) }
  const vane = new THREE.ExtrudeGeometry(new THREE.Shape(inside.concat(outside)), { depth: 0.44, bevelEnabled: false }).applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)))
  const fan = (x, y, flip) => {
    const g = part(group, x, y, MID); g.scale.setScalar(K); if (flip) g.rotation.y = Math.PI
    add(hole(1.14, 1.25, (p) => p.absarc(0, 0, 0.74, 0, Math.PI * 2, true)), zinc, 0, 0, 0, g)
    add(spun([[0.8, 0.04], [0.72, 0.05], [0.6, 0.1], [0.52, 0.2], [0.5, 0.32], [0.53, 0.32], [0.55, 0.2], [0.63, 0.13], [0.74, 0.085], [0.8, 0.08]]), frame, 0, 0, 0, g)
    const w = part(g)
    add(spun([[0.56, 0.26], [0.6, 0.32], [0.72, 0.38], [0.95, 0.42], [0.95, 0.445], [0.72, 0.41], [0.58, 0.35], [0.54, 0.27]]), zinc, 0, 0, 0, w); rod('x', 0.95, 0.03, zinc, 0.84, 0, 0, w, 64); rod('x', 0.16, 0.2, steel, 0.76, 0, 0, w)
    many(vane, orange, Array.from({ length: 7 }, (_, i) => new THREE.Matrix4().makeRotationX(i * Math.PI * 2 / 7).setPosition(0.39, 0, 0)), w)
    rod('x', 0.33, 0.5, orange, 1.2, 0, 0, g, 48); rod('x', 0.27, 0.1, dark, 1.5, 0, 0, g, 40); rod('x', 0.06, 0.2, steel, 0.9, 0, 0, g)
    many(new THREE.BoxGeometry(0.42, 0.05, 0.016).translate(0, 0.345, 0), orange, Array.from({ length: 28 }, (_, i) => new THREE.Matrix4().makeRotationX(i * Math.PI / 14).setPosition(1.21, 0, 0)), g)
    for (const z of [-0.28, 0.28]) { slab(1, 1.45, -0.42, -0.28, z - 0.05, z + 0.05, steel, g); slab(0.3, 1.6, -1.2, -1.08, z - 0.05, z + 0.05, steel, g); for (const a of [1.08, 1.36]) slab(a - 0.04, a + 0.04, -1.1, -0.4, z - 0.04, z + 0.04, steel, g) }
    return w
  }
  const FAN = UNIT + K * INLET, BACKFAN = 2.06, wheels = [fan(FAN, DECK), fan(BACKFAN, -DECK, true)]
  add(hole(0.78, HALF, box(0.6, 0.42)), inner, RIGHT - 0.08, DECK, MID); add(hole(0.78, HALF, box(0.6, 0.42)), inner, RIGHT - 0.08, -DECK, MID)

  // —— the room, cut open: two grilles in its wall, a window, three people
  const room = part(), wall = mat('#f1efe9', { rough: 0.9 }), floor = mat('#cdbfa8', { rough: 0.8 }), END_X = 4.85
  slab(2.46, END_X, -1.98, -TOP, BACK - 0.1, FRONT + 0.02, floor, room); slab(2.46, END_X, TOP, TOP + 0.12, BACK - 0.1, FRONT, wall, room); slab(2.46, END_X, -TOP, TOP, BACK - 0.1, BACK, wall, room); slab(END_X - 0.05, END_X - 0.02, -TOP, TOP, BACK, FRONT - 0.06, glass, room, 0.004).castShadow = false; for (const z of [BACK, FRONT - 0.07]) slab(END_X - 0.07, END_X, -TOP, TOP, z, z + 0.07, frame, room)
  for (const y of [DECK, -DECK]) { add(hole(0.79, y > 0 ? TOP - DECK : DECK, box(0.6, 0.42)), wall, 2.46, y, MID, room); many(block(0.03, 0.02, 1.2, 0.004), dark, Array.from({ length: 6 }, (_, i) => [2.53, y - 0.35 + i * 0.14, MID - 0.6]), room) }
  slab(3.25, 4.35, -0.1, 1.1, BACK, BACK + 0.04, white, room); slab(3.31, 4.29, -0.04, 1.04, BACK + 0.03, BACK + 0.05, mat('#bcd3e8', { rough: 0.2 }), room, 0.004); slab(3.78, 3.82, -0.04, 1.04, BACK + 0.03, BACK + 0.07, white, room, 0.004)
  for (const [x, z, h, c] of [[3.2, -1.05, 1.12, '#7f8fa6'], [3.85, -0.6, 1.2, '#9aa3ae'], [4.42, -1.0, 1.05, '#8a8f99']]) {
    const m = mat(c, { rough: 0.7 }), r = 0.17
    add(new THREE.CapsuleGeometry(r, h - 4.1 * r, 6, 24), m, x, -TOP + (h - 2.1 * r) / 2, z, room); add(new THREE.SphereGeometry(r * 0.92, 28, 18), m, x, -TOP + h - r * 0.92, z, room)
  }

  // —— what the BMS reads: outside, mixture (a capillary across the whole section, an average), return
  const roof = TOP + 0.12, feel = [[MODULE + 0.06, roof, -0.3], [MODULE + 0.06, 1.55, -0.3]]
  for (let i = 0; i < 5; i++) { const y = 1.55 - i * 0.29; feel.push([MODULE + 0.06, y - 0.06, i % 2 ? -1.4 : -0.05], [MODULE + 0.06, y - 0.23, i % 2 ? -1.4 : -0.05]) }
  pipe(route(feel, 0.05), 0.019, mat('#22a065', { rough: 0.35, glow: 0.15 }), 10)
  slab(MODULE - 0.06, MODULE + 0.2, roof, roof + 0.26, -0.42, -0.2, green, group, 0.04)
  slab(-4.72, -4.5, 1.86, 2.16, MID - 0.1, MID + 0.1, green, group, 0.04); rod('y', 0.028, 0.3, steel, -4.61, 1.74, MID, group, 14); rod('y', 0.036, 0.12, green, -4.61, 1.6, MID, group, 14); slab(-4.55, LEFT - 0.05, 1.93, 1.99, MID - 0.03, MID + 0.03, steel); slab(LEFT - 0.12, LEFT - 0.05, 1.75, 1.99, MID - 0.03, MID + 0.03, steel)
  slab(2.16, 2.34, -1.58, -1.3, 0.08, 0.26, green, group, 0.04); rod('z', 0.026, 0.8, green, 2.25, -1.44, -0.3, group, 14)

  // —— the controller on the roof, its wires: one order for the three dampers
  const brain = part(group, -2.3, 2.16, -0.55)
  slab(-0.46, 0.46, -0.34, 0.34, -0.2, 0.08, white, brain, 0.05); slab(-0.32, 0.32, -0.18, 0.18, 0.08, 0.14, dark, brain, 0.02)
  many(block(0.05, 0.05, 0.03, 0.008), orange, [0, 1, 2].map((i) => [-0.22 + i * 0.1, -0.09, 0.135]), brain); many(block(0.05, 0.05, 0.03, 0.008), green, [0, 1, 2].map((i) => [0.02 + i * 0.1, 0.09, 0.135]), brain)
  const wy = TOP + 0.13, LX = LEFT - 0.34, wires = [
    { out: 1, pts: [[-2.6, 1.9, -0.45], [-2.6, wy, -0.2], [-2.6, wy, 0.05], [LX + 0.05, wy, 0.05], [LX + 0.05, DECK - 0.3, 0.2], [LEFT - 0.25, DECK - 0.3, 0.2]] },
    { out: 1, pts: [[-2.5, 1.9, -0.45], [-2.5, wy, -0.2], [-2.5, wy, 0.1], [LX - 0.03, wy, 0.1], [LX - 0.03, -DECK - 0.3, 0.2], [LEFT - 0.25, -DECK - 0.3, 0.2]] },
    { out: 1, pts: [[-2.4, 1.9, -0.45], [-2.4, wy, -0.2], [-2.4, wy, 0.05], [MODULE, wy, 0.05], [MODULE, wy - 0.1, 0.14], [MODULE, -0.22, 0.14], [RC[1] - 0.1, -0.22, 0.22]] },
    { out: 1, pts: [[-1.9, 2.1, -0.5], [-1.5, 2.1, -0.5], [-1.5, wy, -0.5], [-1.5, wy, -0.12], [UNIT + K * hotCoil.inX, wy, -0.12], [UNIT + K * hotCoil.inX, DECK + K * 1.8, 0.2]] },
    { out: 1, pts: [[-1.9, 2.04, -0.5], [-1.57, 2.04, -0.5], [-1.57, wy, -0.5], [-1.57, wy, -0.19], [UNIT + K * coldCoil.inX, wy, -0.19], [UNIT + K * coldCoil.inX, DECK + K * 1.8, 0.2]] },
    { out: 0, pts: [[-4.52, 2.05, MID], [-3.9, 2.05, MID], [-3.9, wy, MID], [-3, wy, MID], [-3, 2.2, MID + 0.05], [-2.7, 2.2, MID + 0.05]] },
    { out: 0, pts: [[MODULE, roof + 0.13, -0.35], [MODULE - 0.3, roof + 0.13, -0.5], [-1.7, 2.3, -0.5], [-1.9, 2.3, -0.5]] },
    { out: 0, pts: [[2.25, -1.35, 0.2], [2.25, -0.9, 0.2], [2.38, -0.9, 0.14], [2.38, wy, 0.1], [2.38, wy, -1], [-1.35, wy, -1], [-1.35, 2.38, -0.9], [-1.9, 2.38, -0.5]] },
  ].map(({ out, pts }) => { const path = route(pts, 0.08), q = []; for (let i = 0; i <= 120; i++) q.push(path.getPointAt(i / 120)); return { out, q, long: path.getLength(), tube: pipe(path, 0.016, out ? orange : green, 8) } })
  const signals = tinted(new THREE.SphereGeometry(0.04, 14, 10), wires.length * 2, new THREE.MeshStandardMaterial({ roughness: 0.3 }))
  wires.forEach((w, n) => { for (const h of [0, 1]) signals.setColorAt(n * 2 + h, C(w.out ? '#f7b451' : '#4fce93')) })

  // —— the air. A way is a list of sections: [x, y, heading (half-turns), half-height, half-depth, middle z, empty centre, station, in the outside gaps, in the return gaps].
  // The station says how far its temperature has gone: 0 as it came, 1 out of the exchanger, 2 mixed, 3 after the hot coil, 4 after the cold one, 5 the room, 6 after the exchanger on its way out.
  const Zc = (CORE[0] + CORE[1]) / 2, at = (x) => UNIT + K * x, F = BACKFAN
  const sec = (x, y, d, h = 0.74, st = 2, o = {}) => [x, y, d, h, o.hz ?? 0.7, o.z ?? MID, o.ring ?? 0, st, o.a ?? 0, o.b ?? 0]
  const SUPPLY = [sec(MODULE, DECK, 0), sec(at(HOT[0]), DECK, 0), sec(at(HOT[1]), DECK, 0, 0.74, 3), sec(at(COLD[0]), DECK, 0, 0.74, 3), sec(at(COLD[1]), DECK, 0, 0.7, 4), sec(FAN + 0.1, DECK, 0, 0.3, 4, { hz: 0.3 }), sec(FAN + 0.3, DECK, 0, 0.3, 4, { hz: 0.3, ring: 0.3 }), sec(FAN + 0.48, DECK, 0, 0.72, 4, { hz: 0.68, ring: 0.88 }), sec(FAN + 0.95, DECK, 0, 0.7, 4, { hz: 0.68, ring: 0.6 }), sec(RIGHT, DECK, 0, 0.36, 4, { hz: 0.52 }), sec(2.75, DECK, 0, 0.36, 4, { hz: 0.55 }),
    sec(3.5, 0.95, -0.04, 0.4, 4.2), sec(3.9, 0.74, -0.22, 0.4, 4.5), sec(4.02, 0.1, -0.5, 0.36, 4.75)]
  const RETURN = [sec(4, -0.55, -0.8, 0.5, 5), sec(3.4, -0.85, -1, 0.5, 5), sec(2.75, -DECK, -1, 0.36, 5, { hz: 0.55 }), sec(RIGHT, -DECK, -1, 0.36, 5, { hz: 0.5 }), sec(F - 0.06, -DECK, -1, 0.3, 5, { hz: 0.3 }), sec(F - 0.28, -DECK, -1, 0.3, 5, { hz: 0.3, ring: 0.3 }), sec(F - 0.46, -DECK, -1, 0.72, 5, { hz: 0.68, ring: 0.88 }), sec(F - 1, -DECK, -1, 0.7, 5, { hz: 0.68, ring: 0.6 }), sec(0.2, -DECK, -1, 0.72, 5), sec(MODULE, -DECK, -1, 0.72, 5)]
  const core = { hz: 0.5, z: Zc, a: 1 }, back = { hz: 0.5, z: Zc, b: 1 }, by = { hz: 0.17, z: -0.18 }, q4 = D / 2, face = 0.94
  const cross = (o, st) => [sec(-5.35, -DECK, 0, 0.72, 0), sec(LEFT - 0.1, -DECK, 0, 0.74, 0), sec(-3.6, -0.86, 0.08, 0.72, 0, { ...o, a: 0 }), sec(CX - q4, -q4, 0.25, face, 0, o), sec(CX + q4, q4, 0.25, face, st, o), sec(-1.35, DECK, 0.04, 0.72, st, { ...o, a: 0 })]
  const leave = [sec(-1.35, -DECK, -1.04, 0.72, 5, { ...back, b: 0 }), sec(CX + q4, -q4, -1.25, face, 5, back), sec(CX - q4, q4, -1.25, face, 6, back), sec(-3.6, 0.86, -1.08, 0.72, 6, { ...back, b: 0 }), sec(LEFT - 0.1, DECK, -1, 0.74, 6), sec(-5.35, DECK, -1, 0.72, 6)]
  const rx = (RC[0] + RC[1]) / 2
  const WAYS = [
    // from outside, through the room, out
    { n: 520, pts: [sec(-5.35, DECK, 0, 0.72, 0), sec(LEFT - 0.1, DECK, 0, 0.74, 0), sec(-3.2, DECK + 0.05, 0, 0.7, 0), sec(rx - 0.1, 1.12, 0, 0.5, 0.1), ...SUPPLY, ...RETURN, sec(-2.6, -DECK, -1, 0.72, 5), sec(LEFT - 0.1, -DECK, -1, 0.74, 5), sec(-5.35, -DECK, -1, 0.72, 5)] },
    // round and round: room, recirculation damper, room
    { n: 340, pts: [...RETURN, sec(-1.5, -0.78, -1.12, 0.68, 5), sec(rx + 0.08, -0.3, -1.42, 0.68, 5), sec(rx, 0.05, -1.5, 0.7, 5), sec(rx + 0.15, 0.4, -1.65, 0.62, 5), sec(-1.4, 0.78, -1.92, 0.7, 5.5), ...SUPPLY.map((s) => [s[0], s[1], s[2] - 2, ...s.slice(3)])] },
    { n: 520, pts: [...cross(core, 1), ...SUPPLY, ...RETURN, ...leave] },
    { n: 520, pts: [...cross(by, 0), ...SUPPLY, ...RETURN, ...leave] },
  ]
  WAYS[1].pts = WAYS[1].pts.map((p, i) => { const s = [...p]; if (i < RETURN.length + 4) s[7] = 0; else if (i === RETURN.length + 4) s[7] = 0.6; return s })
  const catmull = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
  const breeze = WAYS.map(({ n, pts }) => {
    const fine = [], dist = [0], legs = pts.length - 1
    for (let i = 0; i <= legs * 24; i++) {
      const k = Math.min(legs - 1, Math.floor(i / 24)), t = i / 24 - k, p = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(legs, k + 2)]]
      fine.push(pts[k].map((_, c) => (c < 3 ? catmull(p[0][c], p[1][c], p[2][c], p[3][c], t) : p[1][c] + (p[2][c] - p[1][c]) * t))) // the width and the rest in straight lines: no overshoot through a wall
      if (i) dist.push(dist[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]))
    }
    const long = dist[dist.length - 1], cuts = []
    for (let k = 0, i = 0; k <= PATH; k++) { const d = long * k / PATH; while (i < dist.length - 2 && dist[i + 1] < d) i++; const t = (d - dist[i]) / Math.max(1e-6, dist[i + 1] - dist[i]); cuts.push(fine[i].map((v, c) => v + (fine[i + 1][c] - v) * t)) }
    const spots = new Float32Array(n * (PATH + 1) * 3)
    for (let i = 0; i < n; i++) {
      const r = Math.sqrt(rnd(i, 0.7548776)), w = i * 2.399963, sq = 1 / Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w))), a = r * Math.cos(w), b = r * Math.sin(w), pick = Math.floor(4 * Math.pow(hash(i, 5), 2.2)) // most threads in the gaps he can see into
      cuts.forEach(([x, y, d, h, hz, z, ring, , inA, inB], k) => {
        const full = 1 + (sq - 1) * 0.85 * (1 - ring) * Math.min(1, h / 0.5), m = (ring + (1 - ring) * r) / Math.max(r, 1e-3) * full, u = a * m * h, t = d * Math.PI
        let zz = z + b * m * hz; zz += (zOf(pick * 2 + 1.5) - zz) * inA; zz += (zOf(pick * 2 + 0.5) - zz) * inB
        spots.set([x - Math.sin(t) * u, y + Math.cos(t) * u, zz], (i * (PATH + 1) + k) * 3)
      })
    }
    return { n, long, spots, stations: cuts.map((c) => c[7]), mesh: tinted(new THREE.CapsuleGeometry(0.023, 0.11, 4, 8), n, new THREE.MeshStandardMaterial({ roughness: 0.35 })), threads: Array.from({ length: n }, (_, i) => ({ t: hash(i, 1), rank: hash(i, 3), size: 0 })) }
  })
  const SCALE = [[-8, C('#123f80')], [5, C('#1f6fe0')], [12, C('#4565dc')], [17.5, C('#8e44ad')], [24, C('#d63c6c')], [31, C('#dc2a1c')]]
  const tint = (t, out) => { let i = 0; while (i < 4 && t > SCALE[i + 1][0]) i++; const [a, from] = SCALE[i], [b, to] = SCALE[i + 1]; return out.copy(from).lerp(to, Math.max(0, Math.min(1, (t - a) / (b - a)))) }

  const o = new THREE.Object3D(), c = new THREE.Color(), p = V(0, 0, 0), q = V(0, 0, 0), up = V(0, 1, 0), red = C('#d9202a'), blue = C('#2b6fd0'), raw = C('#a08474'), now = {}, temps = [0, 0, 0, 0, 0, 0, 0], shares = [0, 0, 0, 0]
  let clock = 0, share = -1, pass = 0, heat = 0, chill = 0, plates = false
  const put = (m, i, x, y, z, size = 1) => { o.position.set(x, y, z); o.quaternion.identity(); o.scale.setScalar(size); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }
  const pour = (coil, open, dt) => {
    coil.pointer.rotation.z = Math.PI / 2 * (1 - open)
    coil.drops.forEach((d, i) => {
      const leaving = i % 2; d.t = (d.t + dt * 0.55 * open) % 1
      const y = leaving ? ROOF + (END - ROOF) * d.t : END + (ROOF - END) * d.t
      if (!leaving && Math.abs(y - VALVE) < 0.26 || open < 0.02 && (leaving || y < VALVE)) return put(coil.water, i, 0, 0, 0, 0) // inside the brass, or past a shut valve
      put(coil.water, i, (leaving ? coil.outX : coil.inX) + Math.cos(d.a) * d.r, y, coil.z + Math.sin(d.a) * d.r)
    })
    coil.water.instanceMatrix.needsUpdate = true
  }
  const glow = (coil, color, v) => { coil.tubes.color.copy(raw).lerp(color, 0.95 * Math.sqrt(v)); coil.tubes.emissive.copy(color); coil.tubes.emissiveIntensity = 0.3 * v }

  return {
    group,
    tags: {
      ext: () => [-4.95, plates ? -2.35 : 2.55, 0], rej: () => [-4.5, plates ? 2.65 : -2.4, 0], oa: [-4.3, 2.75, 0], rc: [-1.75, -3.1, 0], ex: [-4.2, -2.4, 0], by: [-1.6, -3.1, 0],
      mix: [-0.6, 3.5, 0], bat: [1.75, 2.85, 0], ret: [1.6, -2.4, 0],
    },
    update: (dt, params) => {
      const near = (from, to, speed) => (dt === 0 || from < 0 ? to : from + (to - from) * Math.min(1, dt * speed)); clock += dt
      plant(params, now); plates = params.hx > 0.5
      share = near(share, now.share, 3); pass = near(pass, now.by, 3); heat = near(heat, now.heat, 4); chill = near(chill, now.cold, 4)
      mixing.visible = !plates; recup.visible = plates; const three = params.third > 0.5; plate.visible = !three; third.visible = wires[2].tube.visible = three && !plates
      swing(high, share); swing(low, share)
      lids.forEach((b, i) => { b.rotation.z = (i % 2 ? 1 : -1) * (1 - share) * Math.PI / 2 }); rcArm.rotation.z = (1 - share) * Math.PI / 2
      // the exchanger's blades lie along the air when the by-pass is shut, and the by-pass's across it
      const a = pass * Math.PI / 2; slats.forEach((s) => { s.rotation.z = a }); link.position.set(-Math.sin(a) * 0.11, Math.cos(a) * 0.11, 0)
      for (const w of wheels) w.rotation.x += dt * 7
      glow(hotCoil, red, heat); glow(coldCoil, blue, chill); pour(hotCoil, heat, dt); pour(coldCoil, chill, dt)

      shares[0] = plates ? 0 : share; shares[1] = plates ? 0 : 1 - share; shares[2] = plates ? 1 - pass : 0; shares[3] = plates ? pass : 0
      breeze.forEach((w, n) => {
        w.mesh.visible = shares[n] > 0.001; if (!w.mesh.visible) { for (const d of w.threads) d.size = 0; return }
        temps[0] = n === 1 ? now.ret : params.out; temps[1] = n === 2 ? now.core : temps[0]; temps[2] = now.mix; temps[3] = now.hot; temps[4] = now.sup; temps[5] = now.ret; temps[6] = now.exh
        w.threads.forEach((d, i) => {
          d.t = (d.t + dt * 1.15 / w.long) % 1; d.size = near(d.size, d.rank < shares[n] ? 1 : 0, 6)
          const k = Math.min(PATH - 1, Math.floor(d.t * PATH)), f = d.t * PATH - k, at = (i * (PATH + 1) + k) * 3
          p.fromArray(w.spots, at); q.fromArray(w.spots, at + 3); o.position.copy(p).lerp(q, f); o.quaternion.setFromUnitVectors(up, q.sub(p).normalize())
          o.scale.setScalar(d.size * Math.min(1, d.t * 40, (1 - d.t) * 40)); o.updateMatrix(); w.mesh.setMatrixAt(i, o.matrix)
          const s = w.stations[k] + (w.stations[k + 1] - w.stations[k]) * f, z = Math.min(5, Math.floor(s)); w.mesh.setColorAt(i, tint(temps[z] + (temps[z + 1] - temps[z]) * (s - z), c))
        })
        w.mesh.instanceMatrix.needsUpdate = w.mesh.instanceColor.needsUpdate = true
      })

      wires.forEach((w, n) => { for (const h of [0, 1]) {
        if (!w.tube.visible) { put(signals, n * 2 + h, 0, 0, 0, 0); continue }
        const s = ((clock * 1.1 / w.long + h / 2 + n * 0.13) % 1) * 119.99, k = Math.floor(s); p.copy(w.q[k]).lerp(w.q[k + 1], s - k); put(signals, n * 2 + h, p.x, p.y, p.z)
      } }); signals.instanceMatrix.needsUpdate = true
    },
  }
}
