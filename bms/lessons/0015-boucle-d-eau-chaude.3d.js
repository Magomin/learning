// The heating circuit of lesson 0015 as one continuous loop, in a building cut open: boiler room on the left, two rooms on the right. The water goes clockwise; y is up, z comes towards the reader.
// Parts and places come from public documents: rotary mixing valve, a sector that turns 90° between the boiler's port and the return's (ESBE VRG130, its section and its boiler > valve > pump > radiator diagram; Énergie+ says the same),
// boiler with a round combustion chamber, smoke tubes as second flue and the burner on the door (Viessmann Vitoplex 100), circulator with aligned ports, water drawn in at the eye, motor on a horizontal shaft (Wilo),
// constant flow through the emitters and variable flow through the boiler (Siemens, Hydronics in building systems, mixing circuit).
// The pipes are full: a drop's speed is the flow. In the emitters' circuit it never changes; towards the boiler it is the valve's share, in the bypass the rest. At 0 % the water of the boiler stands still.
// Orange is what the BMS commands, green what it reads; blue, purple, red are 50, 70 and 90 °C.
// Simplified: one circuit straight on the boiler, no expansion vessel, air vent nor shut-off valves; the boiler's return enters low to keep the drawing clear (the Vitoplex has it on top);
// the share is a straight line of the angle; pump and boiler water move at the pipe's speed; the flame follows the heat taken; the return keeps its temperature when the slider moves (a real one follows, later).
export const view = { az: 0.2, el: 0.16, size: [10, 6.8], target: [0, 0.08, -0.3] }

const TOP = 1.5, LOW = -2.3, R = 0.2 // the two lines of pipe and the radius of the water in them
const BX = -2.75, BY = -0.35 // the boiler's connections, its axis
const VX = -1.45, PX = 0.5, SX = 1.5, UX = 2.3, DX = 4.5 // valve, pump, sensor, riser to the rooms, riser back
const ROOMS = [[TOP, 0.55], [-0.72, -1.67]], COLS = Array.from({ length: 6 }, (_, i) => 2.72 + i * 0.29) // radiators: their two headers, their columns
const MAIN = 330, SOURCE = 130, PASS = 52, STEP = 0.04 // drops of each branch; spacing of the samples of a way

export const build = ({ THREE, mat, mesh, block }) => {
  const group = new THREE.Group(), loop = new THREE.Group(); group.add(loop)
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), rnd = (i, k) => (i * k + 0.137) % 1
  const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
  const steel = mat('#555a63', { metal: 0.7, rough: 0.3 }), dark = mat('#3b3f46', { rough: 0.6 }), brass = mat('#c09a4c', { metal: 0.75, rough: 0.3 }), iron = mat('#aeb3bb', { metal: 0.4, rough: 0.45 })
  const white = mat('#eef0f2', { rough: 0.5 }), wool = mat('#e9d9a6', { rough: 1 }), sheet = mat('#cfd4da', { metal: 0.3, rough: 0.5 })
  const orange = mat('#f2961d', { rough: 0.4 }), green = mat('#22a065', { rough: 0.4 })
  const glass = mat('#dbe6ee', { rough: 0.08, opacity: 0.26 }); glass.depthWrite = false
  const add = (geometry, material, x = 0, y = 0, z = 0, to = loop) => { const m = mesh(geometry, material, x, y, z); to.add(m); return m }
  const slab = (x0, x1, y0, y1, z0, z1, material, to = loop, soft = 0.02) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), material, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  const along = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] }
  const rod = (axis, r, len, material, x, y, z = 0, to = loop, sides = 36) => { const m = add(new THREE.CylinderGeometry(r, r, len, sides), material, x, y, z, to); m.rotation.set(...along[axis]); return m }
  const many = (geometry, material, count, to = loop) => { const m = new THREE.InstancedMesh(geometry, material, count); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; to.add(m); return m }
  // straight runs and rounded corners
  const route = (pts, bend = 0.3) => {
    const p = pts.map((q) => V(...q)), path = new THREE.CurvePath(); let from = p[0]
    for (let i = 1; i < p.length - 1; i++) {
      const a0 = p[i].distanceTo(p[i - 1]), b0 = p[i].distanceTo(p[i + 1]), r = Math.min(bend, a0 / 2, b0 / 2), a = p[i].clone().lerp(p[i - 1], r / a0), b = p[i].clone().lerp(p[i + 1], r / b0)
      path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, p[i], b)); from = b
    }
    path.add(new THREE.LineCurve3(from, p[p.length - 1])); return path
  }

  // —— the temperatures' colours
  const SCALE = [[20, C('#123f80')], [50, C('#1d5fbf')], [70, C('#8e44ad')], [90, C('#d9302f')]]
  const tint = (t, out) => { let i = 0; while (i < 2 && t > SCALE[i + 1][0]) i++; const [a, x] = SCALE[i], [b, y] = SCALE[i + 1]; return out.copy(x).lerp(y, Math.max(0, Math.min(1, (t - a) / (b - a)))) }

  // —— a pipe of glass and the water that fills it
  const body = () => { const m = new THREE.MeshStandardMaterial({ roughness: 0.3, transparent: true, opacity: 0.34 }); m.depthWrite = false; return m }
  const wet = { hot: body(), mix: body(), back: body(), by: body() }
  const pipe = (pts, water, r = R, to = loop, bend = 0.3) => {
    const path = route(pts, bend), n = Math.ceil(path.getLength() * 12)
    const w = add(new THREE.TubeGeometry(path, n, r, 24), water, 0, 0, 0, to), g = add(new THREE.TubeGeometry(path, n, r + 0.045, 24), glass, 0, 0, 0, to)
    w.castShadow = w.receiveShadow = g.castShadow = g.receiveShadow = false; w.renderOrder = 1; g.renderOrder = 2
  }
  const ring = (axis, x, y, z = 0, r = R + 0.09, material = brass, to = loop) => rod(axis, r, 0.1, material, x, y, z, to)
  const tee = (x, y) => { add(new THREE.SphereGeometry(R + 0.06, 32, 20), glass, x, y); }

  // —— the building: floors, walls and a roof, two rooms with their windows
  const house = new THREE.Group(); group.add(house)
  const stone = mat('#d3d5d9', { rough: 0.9 }), cut = mat('#b9bcc2', { rough: 0.9 }), wood = mat('#d9b98c', { rough: 0.7 }), paint = mat('#f0e6d6', { rough: 0.9 }), pane = mat('#a9cfea', { rough: 0.2 })
  const BACK = -1.55, NEAR = 0.45
  slab(-4.95, 4.85, -2.9, -2.72, BACK - 0.1, NEAR, cut, house); slab(1.82, 1.96, -2.72, 2.75, BACK - 0.1, NEAR - 0.1, stone, house)
  slab(1.96, 4.85, -2.72, 2.75, BACK - 0.1, BACK, paint, house); slab(-4.95, 1.82, -2.72, 2.75, BACK - 0.1, BACK, mat('#e6e8eb', { rough: 0.9 }), house)
  slab(1.82, 5, 2.75, 2.9, BACK - 0.1, NEAR - 0.1, cut, house); slab(4.85, 5, -2.9, 2.75, BACK - 0.1, -0.75, stone, house)
  for (const y of [-2.0, 0.22]) { slab(1.96, 4.85, y - 0.12, y, BACK, NEAR - 0.1, cut, house); slab(1.96, 4.85, y, y + 0.05, BACK, NEAR - 0.12, wood, house) }
  for (const y of [1.72, -0.5]) { slab(2.75, 4.15, y, y + 0.62, BACK, BACK + 0.06, white, house); for (const x of [2.82, 3.48]) slab(x, x + 0.6, y + 0.07, y + 0.55, BACK + 0.02, BACK + 0.08, pane, house, 0.01) }

  // —— the boiler: its front half taken off. Jacket, wool and steel shell; the chamber with its flame; the smoke tubes above; water all around.
  const B0 = -4.25, B1 = -2.35, boiler = new THREE.Group(); boiler.position.set(0, BY, 0); group.add(boiler)
  // the back half of a tube lying along x
  const half = (out, hole, len) => { const s = new THREE.Shape(); s.absarc(0, 0, out, Math.PI / 2, Math.PI * 1.5); if (hole) s.absarc(0, 0, hole, Math.PI * 1.5, Math.PI / 2, true); return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 48 }).applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0))).translate(len, 0, 0) }
  add(half(1.22, 1.18, B1 - B0), white, B0, 0, 0, boiler); add(half(1.18, 1.07, B1 - B0 - 0.02), wool, B0 + 0.01, 0, 0, boiler); add(half(1.07, 1.0, B1 - B0), steel, B0, 0, 0, boiler)
  add(half(1.06, 0, 0.07), iron, B0, 0, 0, boiler); add(half(1.06, 0, 0.07), iron, B1 - 0.07, 0, 0, boiler)
  const CY = -0.26, soot = mat('#6d625c', { rough: 0.75 }) // the chamber's axis
  add(half(0.5, 0.45, 1.5), soot, B0 + 0.05, CY, 0, boiler); add(half(0.5, 0, 0.05), soot, B0 + 1.52, CY, 0, boiler)
  const tubes = many(new THREE.CylinderGeometry(0.075, 0.075, B1 - B0 - 0.05, 20).rotateZ(Math.PI / 2), soot, 9, boiler), o = new THREE.Object3D()
  ;[[0.42, -0.1], [0.42, -0.34], [0.36, -0.56], [0.64, -0.08], [0.64, -0.3], [0.58, -0.52], [0.14, -0.68], [-0.1, -0.74], [0.4, -0.76]].forEach(([y, z], i) => { o.position.set((B0 + B1) / 2, y, z); o.updateMatrix(); tubes.setMatrixAt(i, o.matrix) })
  // door and burner on the left, smoke box and chimney on the right
  rod('x', 1.1, 0.13, sheet, B0 - 0.07, 0, 0, boiler, 64); rod('x', 0.3, 0.1, steel, B0 - 0.18, CY, 0, boiler); slab(B0 - 0.68, B0 - 0.2, CY - 0.27, CY + 0.25, -0.28, 0.28, mat('#5d7d99', { rough: 0.45 }), boiler, 0.07); rod('z', 0.19, 0.1, dark, B0 - 0.44, CY, 0.3, boiler)
  rod('x', 0.13, 0.34, steel, B0 + 0.14, CY, -0.02, boiler)
  rod('x', 0.9, 0.16, sheet, B1 + 0.08, 0, -0.12, boiler, 64)
  const chimney = route([[B1 + 0.1, 0.25, -0.75], [B1 + 0.4, 0.25, -0.75], [B1 + 0.4, 3.1, -0.75]], 0.25); add(new THREE.TubeGeometry(chimney, 40, 0.2, 28), sheet, 0, 0, 0, boiler)
  for (const x of [B0 + 0.3, B1 - 0.3]) slab(x - 0.09, x + 0.09, -2.37, -1.12, -0.7, 0.05, steel, boiler)
  for (const y of [-1.2, 1.2]) rod('y', R + 0.1, 0.14, iron, BX, y, 0, boiler)
  const flame = new THREE.Group(); flame.position.set(B0 + 0.3, CY, -0.05); boiler.add(flame)
  const tongue = (r, len) => new THREE.LatheGeometry([[0, 0], [0.55, 0.06], [0.95, 0.25], [1, 0.42], [0.7, 0.68], [0.3, 0.88], [0, 1]].map(([a, b]) => new THREE.Vector2(a * r, b * len)), 28).rotateZ(-Math.PI / 2)
  const outer = mat('#ff8a2a', { glow: 0.9, opacity: 0.72 }), core = mat('#ffe27a', { glow: 1 })
  add(tongue(0.28, 1.1), outer, 0, 0, 0, flame).castShadow = false; add(tongue(0.15, 0.66), core, 0.02, 0, 0.1, flame).castShadow = false

  // its water, cut flush with the shell: cooler below, hotter above
  const X0 = B0 + 0.07, X1 = B1 - 0.07, cutWater = new THREE.BufferGeometry(), rows = []
  for (const [x0, x1, y0, y1] of [[X0, X1, -1, CY - 0.5], [B0 + 1.57, X1, CY - 0.5, CY + 0.5], [X0, X1, CY + 0.5, 1]]) for (const q of [[x0, y0], [x1, y0], [x1, y1], [x0, y0], [x1, y1], [x0, y1]]) rows.push(...q, 0.005)
  cutWater.setAttribute('position', new THREE.Float32BufferAttribute(rows, 3)); cutWater.setAttribute('color', new THREE.Float32BufferAttribute(rows.map(() => 1), 3)); cutWater.computeVertexNormals()
  const bathSkin = new THREE.MeshStandardMaterial({ roughness: 0.3, transparent: true, opacity: 0.36, vertexColors: true, side: THREE.DoubleSide }); bathSkin.depthWrite = false
  const bath = add(cutWater, bathSkin, 0, 0, 0, boiler); bath.castShadow = bath.receiveShadow = false; bath.renderOrder = 3

  // —— the pipes, each in the colour of its water
  pipe([[BX, BY + 1.25, 0], [BX, TOP, 0], [VX - 0.5, TOP, 0]], wet.hot)
  pipe([[VX + 0.5, TOP, 0], [PX - 0.68, TOP, 0]], wet.mix); pipe([[PX + 0.68, TOP, 0], [UX, TOP, 0]], wet.mix, R, loop)
  pipe([[DX, LOW + 0.3, 0], [DX, LOW, 0], [BX, LOW, 0], [BX, BY - 1.25, 0]], wet.back); pipe([[VX, LOW, 0], [VX, TOP - 0.5, 0]], wet.by)
  for (const x of [VX - 0.5, VX + 0.5, PX - 0.66, PX + 0.66]) ring('x', x, TOP); ring('y', VX, TOP - 0.5); ring('y', BX, BY + 1.33); ring('y', BX, BY - 1.33); tee(VX, LOW)
  for (const x of [-0.5, 1.2]) { slab(x - 0.07, x + 0.07, -2.72, LOW - 0.2, -0.16, 0.16, steel); slab(x - 0.12, x + 0.12, LOW - 0.3, LOW - 0.17, -0.2, 0.2, steel) }

  // —— the radiators: two headers and six columns, of glass too
  const rads = new THREE.Group(); group.add(rads)
  const r2 = 0.15, warm = body(), cool = body(), fade = new THREE.MeshStandardMaterial({ roughness: 0.3, transparent: true, opacity: 0.55, vertexColors: true }); fade.depthWrite = false
  pipe([[UX, TOP, 0], [UX, ROOMS[1][0], 0], [COLS[0], ROOMS[1][0], 0]], wet.mix, r2); pipe([[UX, TOP, 0], [COLS[0], TOP, 0]], wet.mix, r2)
  pipe([[COLS[5], ROOMS[0][1], 0], [DX, ROOMS[0][1], 0], [DX, LOW + 0.3, 0]], wet.back, r2); pipe([[COLS[5], ROOMS[1][1], 0], [DX, ROOMS[1][1], 0]], wet.back, r2)
  const column = new THREE.CylinderGeometry(0.105, 0.105, 1, 20, 8), n = column.attributes.position.count; column.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3))
  const columns = many(column, fade, 12, rads), shells = many(new THREE.CylinderGeometry(0.13, 0.13, 1, 20), glass, 12, rads)
  columns.castShadow = shells.castShadow = false; columns.renderOrder = 1; shells.renderOrder = 2
  ROOMS.forEach(([y1, y0], k) => {
    COLS.forEach((x, i) => { o.position.set(x, (y0 + y1) / 2, 0); o.scale.set(1, y1 - y0 - 0.1, 1); o.updateMatrix(); columns.setMatrixAt(k * 6 + i, o.matrix); shells.setMatrixAt(k * 6 + i, o.matrix) }); o.scale.setScalar(1)
    for (const [y, m] of [[y1, warm], [y0, cool]]) { pipe([[COLS[0] - 0.02, y, 0], [COLS[5] + 0.05, y, 0]], m, r2, rads); }
    ring('x', COLS[0] - 0.17, y1, 0, 0.21, white, rads); ring('x', COLS[5] + 0.17, y0, 0, 0.21, white, rads)
    rod('x', 0.2, 0.06, white, COLS[5] + 0.2, y1, 0, rads); rod('x', 0.2, 0.06, white, COLS[0] - 0.2, y0, 0, rads)
    for (const x of [COLS[1] - 0.14, COLS[4] + 0.14]) slab(x - 0.04, x + 0.04, y0 - 0.23, y0 - 0.1, -0.12, 0.12, white, rads)
  })

  // —— the valve: a brass body cut open, and the sector that covers one inlet or the other. Its actuator turns the same shaft from behind.
  const valve = new THREE.Group(); valve.position.set(VX, TOP, 0); loop.add(valve)
  const shape = new THREE.Shape(), W = 0.5, P = 0.29, K = Math.sqrt(W * W - P * P) // the chamber's radius, half a port, where the port meets the chamber
  shape.absarc(0, 0, 0.62, 0, Math.PI * 2)
  const hollow = new THREE.Path(); hollow.absarc(0, 0, W, 0, Math.PI * 2, true); shape.holes.push(hollow)
  const arc = (r, r0, a, b, deep) => { const s = new THREE.Shape(); s.absarc(0, 0, r, a, b); s.absarc(0, 0, r0, b, a, true); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 30 }) }
  const port = Math.asin(P / W)
  for (const [a, b] of [[port, Math.PI - port], [Math.PI + port, Math.PI * 1.5 - port], [Math.PI * 1.5 + port, Math.PI * 2 - port]]) add(arc(0.62, W, a, b, 0.6), brass, 0, 0, -0.36, valve)
  rod('z', 0.62, 0.08, brass, 0, 0, -0.38, valve, 64); rod('z', W, 0.02, white, 0, 0, -0.33, valve, 64)
  for (const turn of [0, Math.PI, -Math.PI / 2]) { const g = new THREE.Group(); g.rotation.z = turn; for (const s of [-1, 1]) slab(K - 0.02, 0.66, s > 0 ? P - 0.01 : -P - 0.07, s > 0 ? P + 0.07 : -P + 0.01, -0.34, 0.24, brass, g, 0.015); valve.add(g) }
  const sector = new THREE.Group(); valve.add(sector)
  add(arc(0.485, 0.39, -port - 0.06, port + 0.06, 0.54), orange, 0, 0, -0.32, sector); add(block(0.34, 0.09, 0.06, 0.015), orange, 0.2, 0, -0.32, sector); rod('z', 0.075, 0.9, orange, 0, 0, -0.06 - 0.3, sector); rod('z', 0.045, 0.02, steel, 0, 0, 0.1, sector)
  rod('z', 0.16, 0.24, steel, 0, 0, -0.52, valve); slab(-0.42, 0.42, -0.36, 1.02, -1.2, -0.62, orange, valve, 0.07); slab(-0.3, 0.3, 0.52, 0.86, -0.62, -0.58, white, valve, 0.02)
  const needle = new THREE.Group(); needle.position.set(0, 0.56, -0.57); valve.add(needle); slab(-0.018, 0.018, 0, 0.25, 0, 0.02, dark, needle, 0.005)

  // —— the pump: its front cover off. The water comes in at the eye, the wheel throws it into the volute; the motor is behind.
  const pump = new THREE.Group(); pump.position.set(PX, TOP, 0); loop.add(pump)
  // round the wheel, wider and wider in the way of the rotation, from the tongue to the throat at the bottom, then out to the right
  const scroll = (grow) => { const q = []; for (let i = 0; i <= 60; i++) { const a = 0.28 + i / 60 * (Math.PI * 1.5 - 0.28), r = 0.49 + 0.14 * i / 60 + grow; q.push([r * Math.cos(a), r * Math.sin(a)]) } return q }
  const outline = (path, grow) => { scroll(grow).forEach(([x, y], i) => path[i ? 'lineTo' : 'moveTo'](x, y)); path.quadraticCurveTo(0.42, -0.63 - grow, 0.66, -0.2 - grow); path.lineTo(0.66, 0.2 + grow); path.closePath() }
  const casing = new THREE.Shape(), room = new THREE.Path(), rear = new THREE.Shape(); outline(casing, 0.08); outline(room, 0); outline(rear, 0.08); casing.holes.push(room)
  add(new THREE.ExtrudeGeometry(casing, { depth: 0.34, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), iron, 0, 0, -0.24, pump); add(new THREE.ExtrudeGeometry(rear, { depth: 0.05, bevelEnabled: false }), iron, 0, 0, -0.28, pump)
  const wheel = new THREE.Group(); pump.add(wheel); rod('z', 0.43, 0.04, orange, 0, 0, -0.18, wheel, 56); rod('z', 0.07, 0.2, orange, 0, 0, -0.1, wheel)
  const inner = [], outerEdge = []
  for (let i = 0; i <= 12; i++) { const r = 0.13 + 0.29 * i / 12, a = -1.1 * Math.pow(i / 12, 0.85); inner.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a))); outerEdge.unshift(new THREE.Vector2(r * Math.cos(a + 0.032 / r), r * Math.sin(a + 0.032 / r))) }
  const vane = new THREE.ExtrudeGeometry(new THREE.Shape(inner.concat(outerEdge)), { depth: 0.2, bevelEnabled: false }), vanes = many(vane, orange, 6, wheel), m4 = new THREE.Matrix4()
  for (let i = 0; i < 6; i++) vanes.setMatrixAt(i, m4.makeRotationZ(i * Math.PI / 3).setPosition(0, 0, -0.17)) // the outer end trails behind: the wheel turns anticlockwise
  // the suction bend, of glass: the water reaches the eye from the front
  pipe([[-0.66, 0, 0], [-0.5, 0, 0.3], [0, 0, 0.3], [0, 0, 0.1]], wet.mix, 0.12, pump, 0.16)
  rod('z', 0.42, 0.62, orange, 0, 0, -0.64, pump, 48); rod('z', 0.36, 0.1, dark, 0, 0, -0.99, pump, 48); slab(-0.2, 0.2, 0.34, 0.66, -0.86, -0.5, dark, pump, 0.04)

  // —— the sensor, its stem in the middle of the water, and the controller that reads it and commands the valve and the pump
  rod('y', 0.035, 0.62, steel, SX, TOP + 0.18); rod('y', 0.05, 0.24, green, SX, TOP - 0.03); rod('y', 0.11, 0.1, brass, SX, TOP + 0.29); slab(SX - 0.19, SX + 0.19, TOP + 0.44, TOP + 0.76, -0.16, 0.16, green, loop, 0.05)
  const brain = new THREE.Group(); brain.position.set(0.3, -0.55, -0.5); loop.add(brain)
  slab(-0.55, 0.55, -0.4, 0.4, -0.16, 0.12, white, brain, 0.05); slab(-0.38, 0.38, -0.16, 0.22, 0.12, 0.17, dark, brain, 0.02)
  for (const [x, m] of [[-0.3, orange], [-0.08, orange], [0.35, green]]) slab(x - 0.05, x + 0.05, 0.28, 0.35, 0.11, 0.16, m, brain, 0.01)
  const wz = -0.44
  const wires = [
    { out: 1, pts: [[0, -0.16, wz], [0, 0.3, wz], [VX + 0.12, 0.3, -0.9], [VX + 0.12, TOP - 0.34, -0.9]] },
    { out: 1, pts: [[0.22, -0.16, wz], [0.22, 0.45, wz], [PX, 0.45, -0.75], [PX, TOP - 0.38, -0.75]] },
    { out: 0, pts: [[SX, TOP + 0.6, -0.14], [SX, TOP + 0.6, -0.4], [SX, 0.1, -0.4], [0.65, 0.1, wz], [0.65, -0.16, wz]] },
  ].map(({ out, pts }) => { const path = route(pts, 0.15), q = path.getSpacedPoints ? Array.from({ length: 81 }, (_, i) => path.getPointAt(i / 80)) : []; add(new THREE.TubeGeometry(path, 60, 0.026, 8), out ? orange : green); return { out, q, long: path.getLength() } })
  const signals = many(new THREE.SphereGeometry(0.065, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.3 }), 6); signals.castShadow = false
  wires.forEach((w, k) => { for (const h of [0, 1]) signals.setColorAt(k * 2 + h, C(w.out ? '#f7b451' : '#4fce93')) })

  // —— the ways of the water. A way is a row of samples [x, y, z, half-width], at equal distances.
  const way = (legs) => { // each leg: a curve and the half-width of the stream along it
    const out = []
    legs.forEach(([curve, w]) => { const k = Math.max(1, Math.round(curve.getLength() / STEP)); for (let i = 0; i < k; i++) { const p = curve.getPointAt(i / k); out.push(p.x, p.y, p.z, w) } })
    // the width changes little by little
    const n = out.length / 4, soft = new Float32Array(out); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 5); j <= Math.min(n - 1, i + 5); j++) { s += out[j * 4 + 3]; c++ } soft[i * 4 + 3] = s / c }
    return { p: soft, n, long: (n - 1) * STEP }
  }
  const spline = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal')
  const throughPump = (lag) => { // along the suction bend into the eye, out through the wheel, round the volute and out at the throat
    const pts = [[-0.72, 0, 0], [-0.5, 0, 0.22], [-0.25, 0, 0.3], [-0.06, 0, 0.27]], from = -Math.PI / 2 - Math.PI * 1.55 + lag
    for (let i = 0; i <= 16; i++) { const k = i / 16, a = from + (-Math.PI / 2 - from) * k; const r = Math.min(0.1 + 0.9 * k, 0.5 + 0.06 * k); pts.push([r * Math.cos(a), r * Math.sin(a), 0.06 - 0.1 * k]) }
    pts.push([0.3, -0.45, 0], [0.52, -0.16, 0], [0.74, 0, 0]); return spline(pts.map(([x, y, z]) => [PX + x, TOP + y, z]))
  }
  const wide = 0.14, slim = 0.075, main = []
  for (const from of [0, 1]) for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) {
    const lag = ((i * 5 + k * 3) % 6) * 0.55
    const [y1, y0] = ROOMS[k], x = COLS[i]
    const start = from ? spline([[VX + 0.07, TOP - 0.5, 0], [VX + 0.12, TOP - 0.3, 0], [VX + 0.3, TOP - 0.07, 0], [VX + 0.55, TOP, 0]]) : spline([[VX - 0.5, TOP + 0.06, 0], [VX - 0.25, TOP + 0.14, 0], [VX + 0.15, TOP + 0.09, 0], [VX + 0.55, TOP, 0]])
    const go = k ? route([[PX + 0.74, TOP, 0], [UX, TOP, 0], [UX, y1, 0], [x, y1, 0], [x, (y0 + y1) / 2, 0]], 0.15) : route([[PX + 0.74, TOP, 0], [x, TOP, 0], [x, (y0 + y1) / 2, 0]], 0.1)
    const back = route([[x, (y0 + y1) / 2, 0], [x, y0, 0], [DX, y0, 0], [DX, LOW, 0], [VX, LOW, 0]], 0.12)
    main.push({ k, i, ...way([[start, 0.1], [new THREE.LineCurve3(V(VX + 0.55, TOP), V(PX - 0.72, TOP)), wide], [throughPump(lag), 0.06], [go, 0.085], [back, 0.085]]) })
  }
  // where a way leaves the pump, and where its column starts and ends: the colour changes there
  for (const w of main) { const y = (j) => w.p[j * 4 + 1], x = (j) => w.p[j * 4]; w.mixed = 0; w.in = w.out = 0; for (let j = 0; j < w.n; j++) { if (!w.mixed && x(j) > PX - 0.2) w.mixed = j; if (!w.in && Math.abs(x(j) - COLS[w.i]) < 0.02 && y(j) < ROOMS[w.k][0] - 0.1) w.in = j; if (w.in && !w.out && y(j) < ROOMS[w.k][1] + 0.1) w.out = j } }
  // the boiler: low along the chamber, up behind it, along the top between the smoke tubes, and out
  const source = Array.from({ length: 8 }, (_, i) => {
    const x = -2.5 - i * 0.22, deep = i % 2 ? 0.62 : 0.86
    return way([[route([[VX, LOW, 0], [BX, LOW, 0], [BX, BY - 0.98, 0]], 0.2), wide], [spline([[BX, BY - 0.98, 0], [(BX + x) / 2, BY - 0.9, -0.06], [x, BY - 0.72, -0.35 * deep], [x - 0.02, BY - 0.1, -deep], [x, BY + 0.5, -0.5 * deep - 0.1], [(BX + x) / 2, BY + 0.84, -0.1], [BX, BY + 0.98, 0]]), 0.07], [route([[BX, BY + 0.98, 0], [BX, TOP, 0], [VX - 0.54, TOP, 0]], 0.25), wide]])
  })
  const pass = [way([[new THREE.LineCurve3(V(VX, LOW), V(VX, TOP - 0.54)), wide]])]
  const heatFrom = source.map((w) => { let a = 0, b = 0; for (let j = 0; j < w.n; j++) { const y = w.p[j * 4 + 1]; if (!a && y > BY - 0.9) a = j; if (!b && y > BY + 0.75) b = j } return [a, b] })

  const bead = new THREE.SphereGeometry(0.052, 14, 10), skin = () => new THREE.MeshStandardMaterial({ roughness: 0.25 })
  const stream = (count, ways, pick) => { const m = many(bead, skin(), count); m.castShadow = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3); return { m, ways, drops: Array.from({ length: count }, (_, i) => ({ t: rnd(i, 0.7548776662), rank: rnd(i, 0.6180339887), turn: i * 2.399963, r: Math.sqrt(rnd(i, 0.5698402)), pick: pick(i) })) } }
  const mainS = stream(MAIN, main, (i) => i * 7 % 12), sourceS = stream(SOURCE, source, (i) => i % 8), passS = stream(PASS, pass, () => 0)

  // one drop to follow all the way round: it takes the boiler or the bypass in the valve's share
  const guide = new THREE.Group(), guideSkin = new THREE.MeshStandardMaterial({ roughness: 0.25 }); add(new THREE.SphereGeometry(0.13, 24, 16), guideSkin, 0, 0, 0, guide).castShadow = false; loop.add(guide)
  const halo = add(new THREE.TorusGeometry(0.17, 0.032, 12, 36), mat('#ffd21f', { glow: 0.5, rough: 0.4 }), 0, 0, 0, guide); halo.castShadow = false
  const follow = { leg: 2, s: 0, pick: 2, due: 0 }

  // the heat that leaves the radiators
  const curl = new THREE.TubeGeometry(spline([[0, -0.16, 0], [0.04, -0.08, 0], [0, 0, 0], [-0.04, 0.08, 0], [0, 0.16, 0]]), 20, 0.014, 6), HEAT = 36, heatSkin = mat('#e8705a', { rough: 0.6, glow: 0.35 }), heat = many(curl, heatSkin, HEAT); heat.castShadow = heat.receiveShadow = false

  const c = C('#fff'), cHot = C('#fff'), cMix = C('#fff'), cBack = C('#fff'), cIn = C('#fff'), p = V(0, 0), q = V(0, 0), still = C('#123f80')
  const sample = (w, s, out) => { const k = Math.max(0, Math.min(w.n - 1.001, s / STEP)), j = Math.floor(k), f = k - j, a = j * 4; out.set(w.p[a] + (w.p[a + 4] - w.p[a]) * f, w.p[a + 1] + (w.p[a + 5] - w.p[a + 1]) * f, w.p[a + 2] + (w.p[a + 6] - w.p[a + 2]) * f); return j }
  const put = (m, i, w, s, d, squeeze) => {
    const j = sample(w, s, p), a = Math.min(w.n - 2, j) * 4, tx = w.p[a + 4] - w.p[a], ty = w.p[a + 5] - w.p[a + 1], l = Math.hypot(tx, ty) || 1, r = w.p[a + 3] * d.r, side = Math.cos(d.turn) * r
    o.position.set(p.x - ty / l * side, p.y + tx / l * side, p.z + Math.sin(d.turn) * r); if (squeeze) squeeze(o.position); o.updateMatrix(); m.setMatrixAt(i, o.matrix); return j
  }
  let clock = 0, share = 1
  // a half-covered port lets the water through on its open side only
  const byLeft = (v) => { if (v.y < TOP - 0.4) return; const k = smooth(VX - 0.95, VX - 0.52, v.x), lo = P * (1 - 2 * share), y = v.y - TOP; v.y = TOP + y + ((lo + (y + P) / (2 * P) * (P - lo)) - y) * k * 0.9 }
  const byBottom = (v) => { const k = smooth(TOP - 0.95, TOP - 0.52, v.y), lo = P * (2 * share - 1), x = v.x - VX; v.x = VX + x + ((lo + (x + P) / (2 * P) * (P - lo)) - x) * k * 0.9 }
  const colour = (w, j, rank, out) => { // along the emitters' circuit: its own colour, the mixture, then cooler and cooler in the column
    if (j < w.mixed) return out.copy(rank < share ? cHot : cBack).lerp(cMix, smooth(0.35, 1, j / w.mixed))
    return out.copy(cIn).lerp(cBack, Math.max(0, Math.min(1, (j - w.in) / (w.out - w.in))))
  }

  return {
    group,
    tags: {
      boiler: [-3.4, 1.35, 0], rooms: [3.5, 3.12, 0], supply: [-0.15, 2.82, 0], back: [1.3, -2.72, 0.3], drop: () => { const { x, y } = guide.position, l = Math.hypot(0.4 - x, -0.5 - y) || 1; return [x + (0.4 - x) / l * 0.75, y + (-0.5 - y) / l * 0.5, 0.3] },
      wheel: [PX - 0.8, TOP - 0.62, 0], eye: [PX - 0.95, TOP + 0.5, 0], motor: [PX + 0.1, TOP + 1.02, 0], pump: [PX, 2.7, 0],
      fromBoiler: [VX - 1.15, TOP + 0.55, 0], fromReturn: [VX + 0.98, TOP - 1.3, 0], mixed: [VX + 1.0, TOP + 0.62, 0], sector: [VX - 0.75, TOP - 0.72, 0], 
      sensor: [SX, 2.9, 0], brain: [0.3, -1.15, -0.3], valve: [VX - 0.2, 3.05, 0], still: [-3.4, 1.35, 0],
    },
    update: (dt, { a = 100, back = 70, run = 1, pipes = 1, follow: seen = 0 }) => {
      clock += dt; share = a / 100
      const mixT = share * 90 + (1 - share) * back, v = run * 0.95
      tint(90, cHot); tint(mixT, cMix); tint(back, cBack); cIn.copy(cMix).lerp(still, 1 - run) // no flow: what is in the radiators has gone cold
      if (run < 0.98) cBack.lerp(still, 1 - run)
      loop.visible = pipes > 0.5
      wet.hot.color.copy(cHot); wet.mix.color.copy(cMix).lerp(cIn, 1 - run); wet.back.color.copy(cBack); wet.by.color.copy(cBack); warm.color.copy(cIn); cool.color.copy(cBack)
      const wc = cutWater.attributes.color, wp = cutWater.attributes.position; for (let i = 0; i < wp.count; i++) { c.copy(cBack).lerp(cHot, smooth(-0.9, 0.5, wp.getY(i))); wc.setXYZ(i, c.r, c.g, c.b) } wc.needsUpdate = true
      const col = column.attributes.color, pos = column.attributes.position; for (let i = 0; i < n; i++) { c.copy(cBack).lerp(cIn, pos.getY(i) + 0.5); col.setXYZ(i, c.r, c.g, c.b) } col.needsUpdate = true

      sector.rotation.z = Math.PI * (1 + share / 2); needle.rotation.z = Math.PI / 2 * (0.5 - share)
      wheel.rotation.z += dt * 5 * run
      const fire = run * share * (90 - back) / 20 * 0.5, big = fire < 0.02 ? 0 : 0.6 + 0.4 * Math.min(1, fire) // half the way at 50 %: as much heat as at 100 % with a return at 70
      flame.visible = big > 0; flame.scale.set(big * (1 + 0.05 * Math.sin(clock * 17)), big * (1 + 0.04 * Math.sin(clock * 23)), big)

      const { drops } = mainS
      drops.forEach((d, i) => {
        const w = main[d.pick + (d.rank < share ? 0 : 12)]; d.t = (d.t + dt * v / w.long) % 1
        const j = put(mainS.m, i, w, d.t * w.long, d)
        mainS.m.setColorAt(i, colour(w, j, d.rank, c))
      })
      sourceS.drops.forEach((d, i) => {
        const w = source[d.pick], [h0, h1] = heatFrom[d.pick]; d.t = (d.t + dt * v * share / w.long) % 1
        const j = put(sourceS.m, i, w, d.t * w.long, d, byLeft); sourceS.m.setColorAt(i, c.copy(cBack).lerp(cHot, smooth(h0, h1, j)))
      })
      passS.drops.forEach((d, i) => { d.t = (d.t + dt * v * (1 - share) / pass[0].long) % 1; put(passS.m, i, pass[0], d.t * pass[0].long, d, byBottom); passS.m.setColorAt(i, cBack) })
      for (const s of [mainS, sourceS, passS]) s.m.instanceMatrix.needsUpdate = s.m.instanceColor.needsUpdate = true

      guide.visible = seen > 0.5
      if (guide.visible) {
        const w = follow.leg === 2 ? main[follow.pick] : follow.leg === 1 ? pass[0] : source[2]; follow.s += dt * v * (follow.leg === 2 ? 1 : follow.leg === 1 ? 1 - share : share)
        const j = sample(w, follow.s, guide.position)
        if (follow.leg === 2) colour(w, j, follow.pick < 12 ? -1 : 2, guideSkin.color); else guideSkin.color.copy(cBack).lerp(cHot, follow.leg ? 0 : smooth(...heatFrom[2], j))
        if (follow.s >= w.long - 0.01) { // at the tee it goes to the boiler as often as the valve is open
          follow.s = 0
          if (follow.leg === 2) { follow.due += share; if (follow.due > 0.999) { follow.due -= 1; follow.leg = 0 } else follow.leg = 1 } else { follow.pick = (follow.leg ? 12 : 0) + (follow.pick * 5 + 7) % 12; follow.leg = 2 }
        }
      }

      const warmth = Math.max(0, ((mixT + back) / 2 - 30) / 50) * run
      for (let i = 0; i < HEAT; i++) {
        const k = i % 2, t = (rnd(i, 0.6180339) + clock * 0.28) % 1, on = Math.max(0, Math.min(1, warmth * HEAT - i)) * pipes
        o.position.set(COLS[0] + (i * 0.41) % 1.45, ROOMS[k][0] + 0.22 + t * 0.75, -0.05 - 0.3 * rnd(i, 0.7548)); o.scale.setScalar(on * Math.sin(Math.PI * t) * 1.15 + 1e-4); o.updateMatrix(); heat.setMatrixAt(i, o.matrix)
      }
      o.scale.setScalar(1); heat.instanceMatrix.needsUpdate = true

      wires.forEach((w, k) => { for (const h of [0, 1]) { const s = ((clock * 1.1 / w.long + h / 2) % 1) * 79.99, j = Math.floor(s); o.position.copy(w.q[j]).lerp(w.q[j + 1], s - j); o.updateMatrix(); signals.setMatrixAt(k * 2 + h, o.matrix) } }); signals.instanceMatrix.needsUpdate = true
    },
  }
}
