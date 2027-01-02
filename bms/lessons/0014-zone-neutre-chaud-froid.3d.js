// The room of lesson 0014 with its front wall taken off, and above its ceiling a ducted four-pipe fan coil cut open. y is up, z comes towards the reader.
// The air goes round: up through the return grille on the right, filter, fan, cold coil, hot coil, down through the diffuser on the left, across the room.
// Parts and places come from public documents: horizontal ducted unit, filter > double-inlet centrifugal fan > coils > discharge, condensate tray under the coils, water connections on one side, a 2-way valve per coil (Trane UniTrane FCD/FED);
// one setpoint in the middle of the dead zone, heating and cooling starting at its two ends, a proportional band of 2 K in heating, and a fan stopped in the dead zone, its factory setting (Siemens RDG2..KN).
// The valves open by `opening` of the lesson's scene file, the function that writes the figures: a drop's speed is the valve's opening, and the plug's lift too.
// Orange is what the controller commands, green what it reads; red is heat, blue is cold, grey is the room's own temperature (in the air and in the water of a shut coil).
// Simplified: hot water comes from the left and cold from the right (four pipes side by side in a building); the hot coil stands after the cold one (some units have it before);
// the colour of the air shows a direction, not a figure; the same 50 % per degree on both valves, as in the lesson; the slider sets the room's temperature, which does not answer to the air.
export const view = { az: 0.17, el: 0.1, size: [8.8, 7.45], target: [0, 0.18, -0.4] }

const FLOOR = -3.1, CEIL = 0.1, CB = 0.4, CT = 1.8, TOP = 3.55 // floor, ceiling, bottom and top of the unit, slab above
const WALL = 4.15, BACK = -1.55, NEAR = 0.45, CUT = 0.02 // the walls, the back wall, the front edge of the floors, the plane where the unit is cut
const HX = -1.72, CX = -0.25, FX = 1.35, FY = 1.02, PY = 2.5 // hot coil, cold coil, axis of the fan, height of the supply pipes
const VX = { hot: -3.05, cold: 2.75 }, R = 0.13, LIFT = 0.17
const AIR = 330, LANES = 22, STEP = 0.05
const T0 = 16, T1 = 29 // the temperatures at both ends of the controller's chart

export const build = ({ THREE, mat, mesh, block }) => {
  const { opening } = window.SCENE.machine
  const group = new THREE.Group(), o = new THREE.Object3D()
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), rnd = (i, k) => (i * k + 0.137) % 1, clamp = (x) => Math.max(0, Math.min(1, x))
  const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
  const steel = mat('#555a63', { metal: 0.7, rough: 0.3 }), dark = mat('#3b3f46', { rough: 0.6 }), brass = mat('#c09a4c', { metal: 0.75, rough: 0.3 }), zinc = mat('#c3c8ce', { metal: 0.5, rough: 0.42 }), copper = mat('#b8764a', { metal: 0.7, rough: 0.35 })
  const white = mat('#eef0f2', { rough: 0.5 }), orange = mat('#f2961d', { rough: 0.4 }), green = mat('#22a065', { rough: 0.4 }), foam = mat('#8b9199', { rough: 1 })
  const glass = mat('#dbe6ee', { rough: 0.08, opacity: 0.26 }); glass.depthWrite = false
  const add = (geometry, material, x = 0, y = 0, z = 0, to = group) => { const m = mesh(geometry, material, x, y, z); to.add(m); return m }
  const slab = (x0, x1, y0, y1, z0, z1, material, to = group, soft = 0.02) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), material, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  const along = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] }
  const rod = (axis, r, len, material, x, y, z = 0, to = group, sides = 36) => { const m = add(new THREE.CylinderGeometry(r, r, len, sides), material, x, y, z, to); m.rotation.set(...along[axis]); return m }
  const many = (geometry, material, count, to = group) => { const m = new THREE.InstancedMesh(geometry, material, count); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; to.add(m); return m }
  const placed = (geometry, material, places, to = group) => { const m = many(geometry, material, places.length, to), at = new THREE.Matrix4(); places.forEach((p, i) => m.setMatrixAt(i, at.makeTranslation(...p))); return m }
  const shape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return s }
  const cast = (pts, deep, material, z, to, bevel = 0.01) => add(new THREE.ExtrudeGeometry(shape(pts), { depth: deep, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 }), material, 0, 0, z, to)
  // straight runs and rounded corners
  const route = (pts, bend = 0.22) => {
    const p = pts.map((q) => V(...q)), path = new THREE.CurvePath(); let from = p[0]
    for (let i = 1; i < p.length - 1; i++) {
      const a0 = p[i].distanceTo(p[i - 1]), b0 = p[i].distanceTo(p[i + 1]), r = Math.min(bend, a0 / 2, b0 / 2), a = p[i].clone().lerp(p[i - 1], r / a0), b = p[i].clone().lerp(p[i + 1], r / b0)
      path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, p[i], b)); from = b
    }
    path.add(new THREE.LineCurve3(from, p[p.length - 1])); return path
  }
  const spline = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal')
  const RED = C('#d9302f'), BLUE = C('#1d5fbf'), CALM = C('#8f9ba5')

  // —— the building: two slabs, two walls, the false ceiling with its grilles
  const stone = mat('#b9bcc2', { rough: 0.9 }), plaster = mat('#d9dbdf', { rough: 0.9 }), paint = mat('#f3ecdf', { rough: 0.9 }), loft = mat('#e3e6ea', { rough: 0.9 }), wood = mat('#d9b98c', { rough: 0.7 })
  slab(-WALL - 0.14, WALL + 0.14, FLOOR - 0.2, FLOOR - 0.05, BACK - 0.12, NEAR, stone); slab(-WALL, WALL, FLOOR - 0.05, FLOOR, BACK, NEAR - 0.02, wood)
  slab(-WALL - 0.14, WALL + 0.14, TOP, TOP + 0.16, BACK - 0.12, NEAR, stone).castShadow = false // the lid too: what is under them stays in the light
  slab(-WALL, WALL, FLOOR, CEIL, BACK - 0.12, BACK, paint); slab(-WALL, WALL, CEIL, TOP, BACK - 0.12, BACK, loft)
  for (const s of [-1, 1]) slab(s > 0 ? WALL : -WALL - 0.14, s > 0 ? WALL + 0.14 : -WALL, FLOOR - 0.05, TOP, BACK - 0.12, s > 0 ? -0.9 : NEAR - 0.02, plaster)
  const D0 = 3.02, D1 = 3.92 // the two openings of the ceiling
  slab(-D0, D0, CEIL, CEIL + 0.09, BACK, NEAR - 0.05, white)
  for (const s of [-1, 1]) {
    slab(Math.min(s * D1, s * WALL), Math.max(s * D1, s * WALL), CEIL, CEIL + 0.09, BACK, NEAR - 0.05, white)
    slab(Math.min(s * D0, s * D1), Math.max(s * D0, s * D1), CEIL, CEIL + 0.09, BACK, -1.3, white)
    const frame = new THREE.Group(); group.add(frame)
    for (const x of [D0 + 0.02, D1 - 0.02]) slab(s * x - 0.035, s * x + 0.035, CEIL - 0.05, CEIL + 0.03, -1.32, 0.12, zinc, frame, 0.01)
    const blade = new THREE.BoxGeometry(0.018, 0.13, 1.36).rotateZ(s < 0 ? -0.45 : 0.45); placed(blade, zinc, Array.from({ length: 6 }, (_, i) => [s * (D0 + 0.15 + i * 0.12), CEIL + 0.02, -0.61]), frame).castShadow = false
  }

  // —— the unit: a casing lined with foam, cut along its length, and a duct down to each grille
  const skin = mat('#aeb5bd', { metal: 0.5, rough: 0.4 }), lining = mat('#dfe3e7', { rough: 0.85 })
  const E = 4.0 // the outer end of the ducts
  slab(-E, E, CT, CT + 0.05, -1.38, CUT, skin).castShadow = false; slab(-E, E, CT - 0.05, CT, -1.36, CUT - 0.01, foam, group, 0.005).castShadow = false
  slab(-D0, D0, CB - 0.05, CB, -1.38, CUT, skin); slab(-D0, D0, CB, CB + 0.05, -1.36, CUT - 0.01, foam, group, 0.005)
  slab(-E, E, CB, CT, -1.4, -1.35, lining)
  for (const s of [-1, 1]) {
    slab(Math.min(s * (E - 0.05), s * E), Math.max(s * (E - 0.05), s * E), CEIL + 0.09, CT, -1.38, CUT, skin)
    slab(Math.min(s * D0, s * (D0 - 0.05)), Math.max(s * D0, s * (D0 - 0.05)), CEIL + 0.09, CB, -1.38, CUT, skin)
    slab(Math.min(s * D0, s * E), Math.max(s * D0, s * E), CEIL + 0.09, CB, -1.4, -1.35, lining)
    for (const x of [1.2, 2.9]) rod('y', 0.022, TOP - CT, steel, s * x, (TOP + CT) / 2, -1.2, group, 10).castShadow = false // hangers
  }
  // the filter: pleats in a frame
  const pleat = [], FIL = 2.5; for (let i = 0; i <= 18; i++) pleat.push([FIL + (i % 2 ? 0.07 : -0.07), CB + 0.1 + i * (CT - CB - 0.2) / 18])
  cast(pleat.concat(pleat.map(([x, y]) => [x + 0.016, y]).reverse()), 1.28, mat('#f6f4ea', { rough: 1 }), -1.33, group, 0)
  for (const y of [CB + 0.05, CT - 0.11]) slab(FIL - 0.11, FIL + 0.12, y, y + 0.06, -1.34, CUT, zinc)

  // the fan: a wheel of short blades, in a scroll that opens towards the outlet, top left. Its front cheek is cut away.
  const from = Math.PI * 0.94, to = Math.PI * 2.5, grow = (a) => 0.5 + 0.16 * (a - from) / (to - from), turnPts = (e) => Array.from({ length: 61 }, (_, i) => { const a = from + (to - from) * i / 60, r = grow(a) + e; return [FX + r * Math.cos(a), FY + r * Math.sin(a)] })
  const inner = turnPts(0), outer = turnPts(0.04), BOARD = 0.56
  cast([...inner, [BOARD, inner[60][1]], [BOARD, outer[60][1]], ...outer.slice().reverse(), [BOARD, outer[0][1] - 0.03], [BOARD, outer[0][1] + 0.01]], 1, zinc, -1.0, group)
  cast([...outer, [BOARD, outer[60][1]], [BOARD, outer[0][1]]], 0.03, zinc, -1.04, group, 0)
  slab(BOARD - 0.04, BOARD, CB + 0.05, outer[0][1], -1.34, CUT, skin); slab(BOARD - 0.04, BOARD, outer[60][1], CT - 0.05, -1.34, CUT, skin)
  const wheel = new THREE.Group(); wheel.position.set(FX, FY, 0); group.add(wheel)
  const curved = []; for (let i = 0; i <= 8; i++) { const r = 0.33 + 0.11 * i / 8, a = 0.5 * Math.pow(i / 8, 2); curved.push([r, a]) } // the tips lean forward, the way it turns
  const blade = new THREE.ExtrudeGeometry(shape([...curved.map(([r, a]) => [r * Math.cos(a), r * Math.sin(a)]), ...curved.slice().reverse().map(([r, a]) => [r * Math.cos(a + 0.018 / r), r * Math.sin(a + 0.018 / r)])]), { depth: 0.9, bevelEnabled: false })
  const blades = many(blade, orange, 32, wheel), m4 = new THREE.Matrix4(); for (let i = 0; i < 32; i++) blades.setMatrixAt(i, m4.makeRotationZ(i * Math.PI / 16).setPosition(0, 0, -0.97))
  add(new THREE.TorusGeometry(0.385, 0.022, 10, 56), orange, 0, 0, -0.06, wheel); rod('z', 0.44, 0.03, orange, 0, 0, -0.96, wheel, 56)
  rod('z', 0.17, 0.55, dark, FX, FY, -0.68); rod('z', 0.035, 0.5, steel, FX, FY, -0.3); for (const a of [0.5, 2.6, 4.7]) { const arm = slab(-0.012, 0.012, 0.03, 0.36, -0.1, -0.07, steel, wheel, 0.005); arm.position.set(0.19 * Math.cos(a), 0.19 * Math.sin(a), -0.1); arm.rotation.z = a - Math.PI / 2 }

  // —— water: pipes of glass and what fills them
  const body = () => { const m = new THREE.MeshStandardMaterial({ roughness: 0.3, transparent: true, opacity: 0.42 }); m.depthWrite = false; return m }
  const pipe = (path, water, r = R) => {
    const n = Math.ceil(path.getLength() * 14), w = add(new THREE.TubeGeometry(path, n, r, 20), water), g = add(new THREE.TubeGeometry(path, n, r + 0.03, 20), glass)
    w.castShadow = w.receiveShadow = g.castShadow = g.receiveShadow = false; w.renderOrder = 1; g.renderOrder = 2
  }
  const way = (curve, wide) => { const n = Math.ceil(curve.getLength() / STEP) + 1, p = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const q = curve.getPointAt(i / (n - 1)); p.set([q.x, q.y, q.z, wide(q)], i * 4) } return { p, n, long: (n - 1) * STEP } }

  // —— one circuit: supply, valve, coil, return. `s` is the side its water comes from.
  const Y = Array.from({ length: 8 }, (_, i) => CB + 0.2 + i * 0.14), FRONT = 0.3 // the coil's tubes; the plane of the pipes
  const circuit = (name, s, x0, rows, down, color, count) => {
    const vx = VX[name], supply = body(), rest = body(), plate = mat('#98a1ab', { metal: 0.35, rough: 0.45 }), fin = mat('#b2b9c1', { metal: 0.35, rough: 0.45 })
    supply.color.copy(color)
    // the coil: fins, two end plates, bends and headers on the side of the connections
    const wide = rows.length * 0.2 + 0.1, H0 = CB + 0.11, H1 = CT - 0.09
    placed(new THREE.BoxGeometry(wide - 0.03, H1 - H0 - 0.03, 0.01), fin, Array.from({ length: 38 }, (_, i) => [x0, (H0 + H1) / 2, -1.3 + i * 0.034]))
    for (const z of [-1.34, CUT - 0.03]) slab(x0 - wide / 2, x0 + wide / 2, H0, H1, z, z + 0.03, plate, group, 0.008)
    const loops = [1, 3, 5].flatMap((k) => rows.map((x) => [x0 + x, (Y[k] + Y[k + 1]) / 2, CUT]))
    const water2 = placed(new THREE.TorusGeometry(0.07, 0.042, 12, 20, Math.PI).rotateZ(-Math.PI / 2).rotateY(-Math.PI / 2), rest, loops); water2.castShadow = false; water2.renderOrder = 1
    const shell = placed(new THREE.TorusGeometry(0.07, 0.056, 12, 20, Math.PI).rotateZ(-Math.PI / 2).rotateY(-Math.PI / 2), glass, loops); shell.castShadow = false; shell.renderOrder = 2
    // supply: from the wall to the valve, then down to the lowest tube
    pipe(new THREE.LineCurve3(V(s * (WALL + 0.02), PY, FRONT), V(vx + s * 0.62, PY, FRONT)), supply)
    const low = route([[vx - s * 0.62, PY, FRONT], [down, PY, FRONT], [down, Y[0], FRONT], [x0 + rows[rows.length - 1] * (s < 0 ? 1 : -1), Y[0], FRONT]]), up = route([[x0, Y[7], FRONT], [x0, TOP, FRONT]])
    pipe(low, rest); pipe(up, rest)
    if (rows.length > 1) pipe(new THREE.LineCurve3(V(x0 + rows[0] - 0.05, Y[7], FRONT), V(x0 + rows[2] + 0.05, Y[7], FRONT)), rest, 0.1)
    for (const x of rows) for (const y of [Y[0], Y[7]]) rod('z', 0.05, FRONT - CUT, copper, x0 + x, y, (FRONT + CUT) / 2, group, 16)

    // the valve: a brass globe body cut open, its seat, the plug that comes down on it, the actuator above
    const valve = new THREE.Group(); valve.position.set(vx, PY, FRONT); valve.scale.x = -s; group.add(valve) // inside, the water goes from left to right
    const deep = 0.36, W = 0.16, t = 0.075
    const under = [[-0.62, -W], [-0.48, -W], [-0.36, -0.33], [0.1, -0.33], [0.3, -0.3], [0.42, -W], [0.62, -W]], over = [[-0.62, W], [-0.42, W], [-0.34, 0.33], [-0.09, 0.33]]
    cast([...under, [0.62, -W - t], [0.46, -W - t], [0.34, -0.3 - t], [0.1, -0.33 - t], [-0.4, -0.33 - t], [-0.52, -W - t], [-0.62, -W - t]], deep, brass, -deep, valve)
    cast([...over, [-0.09, 0.33 + t], [-0.38, 0.33 + t], [-0.48, W + t], [-0.62, W + t]], deep, brass, -deep, valve)
    cast([[0.62, W], [0.44, W], [0.36, 0.33], [0.09, 0.33], [0.09, 0.33 + t], [0.4, 0.33 + t], [0.5, W + t], [0.62, W + t]], deep, brass, -deep, valve)
    cast([[-0.42, W], [-0.3, 0.0], [-0.15, 0.0], [-0.15, -0.07], [-0.34, -0.07], [-0.47, W]], deep, brass, -deep, valve); cast([[0.42, -W], [0.34, -0.07], [0.15, -0.07], [0.15, 0.0], [0.38, 0.0], [0.48, -W]], deep, brass, -deep, valve) // the wall between inlet and outlet, with the seat in it
    cast([[-0.62, -W], [-0.48, -W], [-0.36, -0.33], [0.3, -0.33], [0.42, -W], [0.62, -W], [0.62, W], [0.44, W], [0.36, 0.33], [-0.34, 0.33], [-0.42, W], [-0.62, W]], 0.04, mat('#e9e2d2', { rough: 0.8 }), -deep - 0.04, valve, 0)
    for (const x of [-0.62, 0.62]) rod('x', 0.245, 0.09, brass, x, 0, -0.03, valve, 6)
    const plug = new THREE.Group(); plug.position.z = -0.14; valve.add(plug)
    add(new THREE.LatheGeometry([[0, -0.1], [0.07, -0.09], [0.13, 0], [0.2, 0.005], [0.2, 0.06], [0.06, 0.09], [0.035, 0.1], [0.035, 0.62], [0, 0.62]].map(([a, b]) => new THREE.Vector2(a, b)), 40), orange, 0, 0, 0, plug)
    rod('y', 0.11, 0.1, steel, 0, 0.44, -0.14, valve); slab(-0.34, 0.34, 0.5, 0.97, -0.44, 0.1, orange, valve, 0.06); slab(-0.24, 0.24, 0.57, 0.9, 0.1, 0.12, white, valve, 0.01)
    const mark = slab(-0.2, 0.2, 0, 0.045, 0.12, 0.14, dark, valve, 0.005)

    // the heat meter on the return: its hand turns with what is being paid
    const meter = new THREE.Group(); meter.position.set(x0, 2.98, FRONT + 0.13); group.add(meter)
    rod('z', 0.25, 0.12, brass, 0, 0, 0, meter, 48); rod('z', 0.21, 0.02, white, 0, 0, 0.065, meter, 48)
    const ticks = many(new THREE.BoxGeometry(0.012, 0.04, 0.01), dark, 10, meter); for (let i = 0; i < 10; i++) ticks.setMatrixAt(i, m4.makeRotationZ(i * Math.PI / 5).multiply(new THREE.Matrix4().makeTranslation(0, 0.17, 0.08)))
    const hand = new THREE.Group(); hand.position.z = 0.09; meter.add(hand); slab(-0.018, 0.018, -0.05, 0.16, 0, 0.015, mat(color), hand, 0.004); rod('z', 0.03, 0.03, dark, 0, 0, 0.01, hand, 16)

    for (const g of [valve, meter]) g.traverse((m) => { m.castShadow = false }) // they would fall through the lid, which casts none

    // the ways of the drops: through the seat, down, in and out of the coil's tubes, up
    const ways = rows.map((x) => {
      const inside = [[-0.6, 0, 0], [-0.45, -0.04, 0], [-0.28, -0.2, -0.05], [-0.03, -0.2, -0.1], [0.0, -0.05, -0.12], [0.16, 0.1, 0], [0.3, 0.13, -0.02], [0.45, 0.02, 0], [0.6, 0, 0]].map(([a, b, c]) => [vx - s * a, PY + b, FRONT + c])
      const coil = []; for (let k = 0; k < 8; k++) { const a = [x0 + x, Y[k], CUT + 0.05], b = [x0 + x, Y[k], -0.2]; coil.push(...(k % 2 ? [b, a] : [a, b])) }
      const path = new THREE.CurvePath(); path.add(new THREE.LineCurve3(V(s * WALL, PY, FRONT), V(...inside[0]))); path.add(spline(inside)); path.add(new THREE.LineCurve3(V(...inside[8]), V(vx - s * 0.62, PY, FRONT)))
      path.add(route([[vx - s * 0.62, PY, FRONT], [down, PY, FRONT], [down, Y[0], FRONT], [x0 + x, Y[0], FRONT], ...coil, [x0 + x, Y[7], FRONT], [x0 + 0.001, Y[7], FRONT], [x0, TOP, FRONT]], 0.07))
      return way(path, (q) => (Math.abs(q.x - vx) < 0.5 && q.y > 2 ? 0.045 : q.z < FRONT - 0.02 ? 0.012 : 0.085))
    })
    const drops = many(new THREE.SphereGeometry(0.042, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.25 }), count); drops.castShadow = false
    drops.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3)
    const seat = ways.map((w) => { let j = 0; while (j < w.n && Math.abs(w.p[j * 4] - vx) > 0.03) j++; return j }), end = ways.map((w) => w.n - Math.round((TOP - Y[7]) / STEP)), begin = ways.map((w, i) => { let j = seat[i]; while (w.p[j * 4 + 2] > FRONT - 0.05 || w.p[j * 4 + 1] > 2) j++; return j })
    const list = Array.from({ length: count }, (_, i) => ({ t: rnd(i, 0.7548776662), turn: i * 2.399963, r: Math.sqrt(rnd(i, 0.5698402)), k: i % rows.length }))
    const fresh = C('#fff'), spent = C('#fff'), c = C('#fff'), grey = plate.color.clone(), finGrey = fin.color.clone()
    return (dt, u) => { // u: the valve's opening, 0 to 1
      plug.position.y = LIFT * u; mark.position.y = 0.61 + 0.24 * u; hand.rotation.z -= dt * u * 7
      const on = clamp(u * 12) // a shut coil has taken the temperature of the room
      fresh.copy(CALM).lerp(color, on); spent.copy(CALM).lerp(color, on * 0.55)
      rest.color.copy(fresh).lerp(spent, 0.5); plate.color.copy(grey).lerp(color, on * (0.3 + 0.35 * u)); fin.color.copy(finGrey).lerp(color, on * (0.3 + 0.35 * u))
      list.forEach((d, i) => {
        const w = ways[d.k]; d.t = (d.t + dt * u * 1.5 / w.long) % 1
        const k = d.t * (w.n - 1.001), j = Math.floor(k), f = k - j, a = j * 4, { p } = w, x = p[a] + (p[a + 4] - p[a]) * f, y = p[a + 1] + (p[a + 5] - p[a + 1]) * f, z = p[a + 2] + (p[a + 6] - p[a + 2]) * f
        const tx = p[a + 4] - p[a], ty = p[a + 5] - p[a + 1], l = Math.hypot(tx, ty) || 1, r = p[a + 3] * d.r, side = Math.cos(d.turn) * r
        o.position.set(x - ty / l * side, y + tx / l * side, z + Math.sin(d.turn) * r); o.updateMatrix(); drops.setMatrixAt(i, o.matrix)
        drops.setColorAt(i, c.copy(j < seat[d.k] ? color : fresh).lerp(spent, smooth(begin[d.k], end[d.k], j)))
      })
      drops.instanceMatrix.needsUpdate = drops.instanceColor.needsUpdate = true
    }
  }
  const heating = circuit('hot', -1, HX, [0], -2.2, RED, 70), cooling = circuit('cold', 1, CX, [-0.2, 0, 0.2], 0.36, BLUE, 150)
  // the tray under both coils, with its outlet
  cast([[HX - 0.35, CB + 0.14], [HX - 0.35, CB + 0.05], [CX + 0.55, CB + 0.05], [CX + 0.55, CB + 0.14], [CX + 0.52, CB + 0.14], [CX + 0.52, CB + 0.075], [HX - 0.32, CB + 0.075], [HX - 0.32, CB + 0.14]], 1.3, steel, -1.32, group, 0)

  // —— the controller on the wall: its screen is the lesson's chart, the temperature across, the valves' opening upwards
  const PX = -1.3, PW = 4.1, panel = new THREE.Group(); panel.position.set(PX, -1.42, BACK); group.add(panel)
  const SW = 3.6, SH = 0.86, at = (t) => (t - T0) / (T1 - T0) * SW - SW / 2
  slab(-PW / 2, PW / 2, -0.2, 1.32, 0, 0.16, white, panel, 0.05); slab(-PW / 2 + 0.12, PW / 2 - 0.12, -0.1, 1.22, 0.16, 0.175, mat('#fbfcfd', { rough: 0.9 }), panel, 0.005)
  slab(-SW / 2, SW / 2, -0.02, 0, 0.18, 0.2, dark, panel, 0.004); placed(new THREE.BoxGeometry(0.014, 0.06, 0.01), dark, Array.from({ length: T1 - T0 + 1 }, (_, i) => [at(T0 + i), -0.035, 0.19]), panel)
  const wedge = (color, z) => { // the valve's work, and its edge
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3))
    const skin2 = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }), m = add(g, skin2, 0, 0, z, panel); m.castShadow = m.receiveShadow = false; m.frustumCulled = false
    const ink = mat(color, { rough: 0.5 }), ramp = add(new THREE.BoxGeometry(1, 0.035, 0.03), ink, 0, 0, 0.2, panel), flat = add(new THREE.BoxGeometry(1, 0.035, 0.03), ink, 0, SH, 0.2, panel), post = slab(-0.011, 0.011, 0, SH + 0.1, 0.18, 0.2, ink, panel, 0.003)
    return (zero, full, edge) => { // opens from `zero`, all open at `full`, up to `edge`
      const a = at(Math.max(T0, Math.min(T1, zero))), b = at(Math.max(T0, Math.min(T1, full))), e = at(edge), p = g.attributes.position.array
      const high = SH * clamp(Math.abs(Math.max(T0, Math.min(T1, full)) - zero) / 2)
      p[0] = e; p[1] = 0; p[3] = e; p[4] = high; p[6] = b; p[7] = high; p[9] = a; p[10] = 0; g.attributes.position.needsUpdate = true
      ramp.position.set((a + b) / 2, high / 2, 0.2); ramp.rotation.z = Math.atan2(high, b - a); ramp.scale.x = Math.hypot(high, b - a) + 1e-3
      flat.visible = Math.abs(e - b) > 0.01; flat.position.x = (e + b) / 2; flat.scale.x = Math.abs(e - b) + 1e-3; post.position.x = a
    }
  }
  const heatWedge = wedge('#d9302f', 0.178), coolWedge = wedge('#1d5fbf', 0.181)
  const dot = add(new THREE.SphereGeometry(0.085, 24, 16), green, 0, 0, 0.27, panel), stalk = slab(-0.014, 0.014, 0, 1, 0.2, 0.22, green, panel, 0.003)
  // the room sensor, and the two orders that go up to the actuators
  slab(1.0, 1.28, -0.95, -0.6, BACK, BACK + 0.12, green, group, 0.04); placed(new THREE.BoxGeometry(0.18, 0.018, 0.01), white, [0, 1, 2].map((i) => [1.14, -0.85 + i * 0.07, BACK + 0.125]))
  const wire = (pts, m) => add(new THREE.TubeGeometry(route(pts, 0.12), 60, 0.022, 8), m)
  wire([[1.02, -0.78, BACK + 0.05], [0.7, -0.78, BACK + 0.05]], green)
  for (const [x, n] of [[-2.9, 'hot'], [0.45, 'cold']]) wire([[x, -0.12, BACK + 0.06], [x, 2.05, BACK + 0.06], [VX[n], 2.05, BACK + 0.06], [VX[n], 3.2, BACK + 0.06], [VX[n], 3.2, FRONT - 0.42]], orange)

  // —— the window: what disturbs the room
  const win = new THREE.Group(); win.position.set(2.55, -0.88, BACK); group.add(win)
  const sky = mat('#a9cfea', { rough: 0.9, glow: 0.001 }), sunSkin = mat('#ffcf33', { glow: 0.8 }), cloudSkin = mat('#f4f6f8', { rough: 1 })
  slab(-0.8, 0.8, -0.6, 0.7, 0, 0.02, sky, win, 0.005)
  const disc = rod('z', 0.19, 0.02, sunSkin, 0.3, 0.3, 0.04, win, 40), cloud = new THREE.Group(); win.add(cloud)
  for (const [x, y, r] of [[-0.24, -0.04, 0.15], [0, 0.03, 0.22], [0.24, -0.03, 0.16]]) rod('z', r, 0.02, cloudSkin, x, y, 0.065 + r / 50, cloud, 32)
  for (const [a, b, c, d] of [[-0.86, -0.77, -0.66, 0.76], [0.77, 0.86, -0.66, 0.76], [-0.86, 0.86, 0.67, 0.76], [-0.92, 0.92, -0.7, -0.6], [-0.03, 0.03, -0.6, 0.7]]) slab(a, b, c, d, 0, 0.13, white, win, 0.012)
  const patch = new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0, depthWrite: false }), ray = add(new THREE.ShapeGeometry(shape([[1.6, 0.9], [3.1, 0.9], [2.7, -0.3], [1.2, -0.3]])).rotateX(-Math.PI / 2), patch, 0, FLOOR + 0.012, 0); ray.castShadow = ray.receiveShadow = false

  // —— someone at work
  const desk = new THREE.Group(); group.add(desk)
  const top = mat('#c79f6c', { rough: 0.6 }), DZ = -0.75
  slab(0.35, 1.75, FLOOR + 0.9, FLOOR + 0.97, DZ - 0.45, DZ + 0.45, top, desk); for (const x of [0.43, 1.67]) for (const z of [DZ - 0.38, DZ + 0.32]) slab(x - 0.03, x + 0.03, FLOOR, FLOOR + 0.9, z, z + 0.06, steel, desk, 0.008)
  slab(0.85, 1.25, FLOOR + 0.97, FLOOR + 0.99, DZ - 0.25, DZ + 0.25, zinc, desk, 0.006); const lid = slab(-0.012, 0.012, 0, 0.34, DZ - 0.25, DZ + 0.25, dark, desk, 0.006); lid.position.set(0.84, FLOOR + 1.15, DZ - 0.25); lid.rotation.z = 0.25
  const who = new THREE.Group(); who.position.set(2.05, FLOOR, DZ); group.add(who)
  const cloth = mat('#6f8f86', { rough: 0.85 }), pants = mat('#4b5564', { rough: 0.9 }), flesh = mat('#e5b999', { rough: 0.7 }), hair = mat('#4a3527', { rough: 0.9 })
  const limb = (a, b, r, m) => { const p = V(...a), q = V(...b), l = add(new THREE.CapsuleGeometry(r, p.distanceTo(q), 6, 18), m, 0, 0, 0, who); l.position.copy(p).lerp(q, 0.5); l.quaternion.setFromUnitVectors(V(0, 1, 0), q.sub(p).normalize()) }
  limb([0.02, 0.72, 0], [-0.05, 1.1, 0], 0.17, cloth); limb([-0.05, 1.18, -0.1], [-0.05, 1.18, 0.1], 0.1, cloth); limb([-0.06, 1.28, 0], [-0.08, 1.36, 0], 0.06, flesh)
  const head = add(new THREE.SphereGeometry(0.155, 28, 20), flesh, -0.1, 1.5, 0, who); head.scale.y = 1.15; const cap = add(new THREE.SphereGeometry(0.168, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, -0.075, 1.52, 0, who); cap.rotation.z = -0.5; cap.scale.y = 1.12
  for (const z of [-0.12, 0.12]) { limb([0, 0.62, z], [-0.48, 0.64, z], 0.085, pants); limb([-0.48, 0.62, z], [-0.5, 0.12, z], 0.07, pants); limb([-0.5, 0.06, z], [-0.64, 0.05, z], 0.055, dark); limb([-0.05, 1.16, z * 1.7], [-0.2, 0.93, z * 1.8], 0.055, cloth); limb([-0.2, 0.93, z * 1.8], [-0.6, 1.03, z * 1.1], 0.045, flesh) }
  const chair = new THREE.Group(); chair.position.set(2.05, FLOOR, DZ); group.add(chair)
  slab(-0.28, 0.3, 0.45, 0.53, -0.28, 0.28, dark, chair, 0.03); const backrest = slab(-0.03, 0.03, 0, 0.6, -0.24, 0.24, dark, chair, 0.025); backrest.position.set(0.3, 0.98, -0.24); backrest.rotation.z = -0.1
  rod('y', 0.035, 0.4, steel, 0, 0.27, 0, chair, 16); for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.y = 0.07; g.rotation.y = i * Math.PI * 0.4; chair.add(g); slab(0, 0.3, -0.02, 0.02, -0.025, 0.025, steel, g, 0.006) }

  // —— the air: streaks that go round through the unit and the room, of the colour of what the coils did to them
  const lanes = Array.from({ length: LANES }, (_, i) => {
    const a = rnd(i, 0.6180339887), b = rnd(i, 0.7548776662), h = CB + 0.22 + a * (CT - CB - 0.42), z = -1.1 + 0.95 * b, x = D0 + 0.15 + 0.6 * b, low = FLOOR + 0.2 + 1.0 * a, zr = i % 2 ? -1.35 + 0.15 * b : -0.15 + 0.35 * b
    const turns = Math.PI * (0.7 + 1.1 * rnd(i, 0.5698402)), out = []
    for (let k = 0; k <= 10; k++) { const e = k / 10, ang = Math.PI * 2.5 - turns * (1 - e), r = e < 0.35 ? 0.16 + 0.32 * e / 0.35 : 0.48 + 0.1 * (e - 0.35) / 0.65; out.push([FX + r * Math.cos(ang), FY + r * Math.sin(ang), -0.02 - 0.1 * e]) }
    const curve = spline([[-x, CEIL - 0.1, z], [-x + 0.1, CEIL - 0.9, z], [-x + 0.3 + 0.5 * a, low + 0.25, zr], [-1.4, low, zr], [0.4, low, zr], [2, low + 0.1, zr], [x - 0.3, low + 0.5, zr], [x, CEIL - 0.9, z], [x, CEIL, z], [x, CEIL + 0.5, z], [x - 0.25, h, z], [FIL, h, z], [2.2, FY + (h - FY) * 0.7, z * 0.5], ...out, [0.75, 1.42 + 0.2 * (a - 0.5), z * 0.5 - 0.1], [0.2, h, z], [CX, h, z], [-1, h, z], [HX, h, z], [-2.6, h, z], [-x + 0.15, h - 0.1, z], [-x, CEIL + 0.4, z], [-x, CEIL - 0.1, z]])
    return way(curve, () => 0)
  })
  // where each way meets the coils: the colour changes there
  for (const w of lanes) { const x = (j) => w.p[j * 4], y = (j) => w.p[j * 4 + 1]; w.cold = w.hot = 0; for (let j = Math.round(w.n * 0.45); j < w.n; j++) { if (y(j) > CB && !w.cold && x(j) < CX) w.cold = j; if (y(j) > CB && !w.hot && x(j) < HX) w.hot = j } w.mix = Math.round(w.n * 0.33) }
  const streaks = many(new THREE.CapsuleGeometry(0.02, 0.2, 4, 8), new THREE.MeshStandardMaterial({ roughness: 0.5 }), AIR); streaks.castShadow = streaks.receiveShadow = false
  streaks.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(AIR * 3), 3)
  const puffs = Array.from({ length: AIR }, (_, i) => ({ k: i % LANES, t: rnd(i, 0.6180339887) }))

  const c = C('#fff'), up = V(0, 1, 0), way3 = V(0, 0), AIRGREY = C('#a3afb8'), DAY = C('#8fc4ec'), DULL = C('#c3cbd2'), NIGHT = C('#1d2740'), SUN = C('#ffc81f'), MOON = C('#f2f3ea')
  const shade = (k, out) => out.copy(AIRGREY).lerp(k > 0 ? RED : BLUE, Math.min(1, Math.abs(k))), strong = (u) => clamp(u * 12) * (0.45 + 0.55 * u)
  const tags = { heat: 0, cool: 0, gap: 0, room: 0, wave: 0 }
  let clock = 4.7 // the cloud first: still pictures show one valve at work
  let breeze = null

  return {
    group,
    tags: {
      vHot: [VX.hot - 0.1, TOP + 0.3, 0.3], vCold: [VX.cold, TOP + 0.3, 0.3],
      heatSet: () => [PX + at(tags.heat) + (tags.gap < 0 ? 0.74 : -0.62), 0.0, BACK + 0.2], coolSet: () => [PX + at(tags.cool) + (tags.gap === 0 ? 0 : tags.gap < 0 ? -0.74 : 0.62), tags.gap === 0 && tags.wave > 0.02 ? -1.85 : 0.0, BACK + 0.2],
      room: () => [PX + at(tags.room), -1.85, BACK + 0.3], coilHot: [HX - 1.0, 0.25, 0.3], coilCold: [CX + 0.95, 0.25, 0.3],
      dead: () => [PX + at((tags.heat + tags.cool) / 2), -1.0, BACK + 0.3], airHot: [-3.3, 0.75, 0.3], airOut: [-2.9, -2.6, 0.2], between: [-1.0, 2.1, 0.3], after: [-3.2, 1.3, 0.3], still: [1.35, 2.1, 0.3],
    },
    update: (dt, { room = 22, mid = 22.5, gap = 3, wave = 0, night = 0 }) => {
      clock += dt
      const sway = Math.sin(clock), now = room + wave * sway, heat = mid - gap / 2, cool = mid + gap / 2, h = opening(heat - now) / 100, k = opening(now - cool) / 100
      Object.assign(tags, { heat, cool, gap: Math.abs(gap) < 0.05 ? 0 : gap, room: now, wave })
      heating(dt, h); cooling(dt, k)
      heatWedge(heat, heat - 2, T0); coolWedge(cool, cool + 2, T1)
      dot.position.set(at(now), SH * Math.max(h, k), 0.27); stalk.position.x = at(now); stalk.scale.y = Math.max(0.001, SH * Math.max(h, k)); stalk.position.y = stalk.scale.y / 2

      // the fan stops in the dead zone
      const want = Math.max(h, k) > 0.004 ? 0.5 + 0.5 * Math.max(h, k) : 0
      breeze = breeze === null || dt === 0 ? want : breeze + (want - breeze) * Math.min(1, dt * 3)
      wheel.rotation.z += dt * breeze * 7
      const cold = -strong(k), both = cold + strong(h), thick = smooth(0.02, 0.4, breeze)
      streaks.visible = thick > 0.01
      if (streaks.visible) {
        puffs.forEach((d, i) => {
          const w = lanes[d.k], { p } = w; d.t = (d.t + dt * breeze * 1.9 / w.long) % 1
          const s = d.t * (w.n - 1.001), j = Math.floor(s), f = s - j, a = j * 4
          o.position.set(p[a] + (p[a + 4] - p[a]) * f, p[a + 1] + (p[a + 5] - p[a + 1]) * f, p[a + 2] + (p[a + 6] - p[a + 2]) * f)
          o.quaternion.setFromUnitVectors(up, way3.set(p[a + 4] - p[a], p[a + 5] - p[a + 1], p[a + 6] - p[a + 2]).normalize()); o.scale.setScalar(thick); o.updateMatrix(); streaks.setMatrixAt(i, o.matrix)
          // in the room it takes back the room's temperature little by little
          const tone = j < w.mix ? both * (1 - smooth(0.25, 1, j / w.mix)) : j < w.cold ? 0 : j < w.hot ? cold * smooth(0, 5, j - w.cold) : cold + (both - cold) * smooth(0, 5, j - w.hot)
          streaks.setColorAt(i, shade(tone, c))
        })
        o.quaternion.identity(); o.scale.setScalar(1)
        streaks.instanceMatrix.needsUpdate = streaks.instanceColor.needsUpdate = true
      }

      const shine = (wave > 0.02 ? smooth(-0.6, 0.6, sway) : smooth(20.5, 24, room)) * (1 - night)
      sky.color.copy(DULL).lerp(DAY, shine).lerp(NIGHT, night); sunSkin.color.copy(SUN).lerp(MOON, night); sunSkin.emissive.copy(sunSkin.color)
      cloud.visible = night < 0.5; cloud.position.set(0.3 - 0.62 * shine, 0.26 - 0.34 * shine, 0); patch.opacity = 0.5 * shine
      who.visible = night < 0.5
    },
  }
}
