// The actuator of lesson 0011 with its cover off, on a 2-way valve cut open. y is up, he faces the output shaft.
// From left to right: the motor (its front shield off: coils and rotor), three pairs of wheels, the output shaft whose pinion drives the rack on the stem, the board, the controller.
// Sources: the order of the parts, the stem that goes down to open and the bolted foot of the valve are those of the Siemens SAX (CE1P4040en, 4.12.1);
// the rack driven by the pinion of an output shaft, and the potentiometer at the end of that same shaft, are those of patent US 4 759 386.
// Simplified: the SAX itself moves its stem with a central screw, which would hide the turning; three pairs of 12 and 36 teeth reduce by 27, a real train by hundreds or thousands;
// the whole stroke takes 6 s here instead of 120 s; the 50 ms lost by each order are counted as if every position were reached from the shut valve; the drops are as many as the valve is open, in a straight line.
// The green and blue marks around the dial are not parts: they are what the BMS has in mind. Green comes from its order, blue from the measurement, orange is the stem itself.
export const view = { az: -0.2, el: 0.14, size: [7.3, 6.5], target: [0.55, 1.9, 0] }

const M = 0.04, SMALL = 12, BIG = 36, STROKE = 0.7, SWEEP = STROKE / (M * SMALL / 2) // module, teeth, travel of the stem, turn of the output shaft
const FULL = 6 // seconds for the whole stroke: faster, the teeth of the motor would pass the eye's frame rate and seem to turn backwards
const SHAFT = [0.38, 3.52], N = 130, G = 30, B = 20

export const build = ({ THREE, mat, mesh, block, tube }) => {
  const group = new THREE.Group(), add = (...m) => { group.add(...m); return m[0] }
  const iron = mat('#b9bdc4', { metal: 0.25, rough: 0.55 }), inside = mat('#dfe2e6', { rough: 0.8 }), edge = mat('#8d929b', { metal: 0.45, rough: 0.4 }), steel = mat('#4b4f57', { metal: 0.8, rough: 0.25 })
  const shell = mat('#d6dade', { rough: 0.6 }), floor = mat('#8f969f', { rough: 0.9 }), wheelSkin = mat('#a3aab3', { metal: 0.55, rough: 0.38 }), bronze = mat('#a87a35', { metal: 0.85, rough: 0.3 }), copper = mat('#b5622f', { metal: 0.8, rough: 0.35 })
  const orange = mat('#e8641f', { rough: 0.35, metal: 0.1 }), dark = mat('#2b2f35', { rough: 0.45 }), board = mat('#3b4650', { rough: 0.6 }), white = mat('#ffffff', { rough: 0.5 }), red = mat('#c4242a', { rough: 0.4, glow: 0.25 })
  const green = mat('#2e7d32', { rough: 0.35, glow: 0.35 }), blue = mat('#1d5fbf', { rough: 0.35, glow: 0.35 })
  const flatOn = (geometry, skin, x, y, z) => { const m = add(mesh(geometry, skin, x, y, z)); m.castShadow = false; return m }
  const rodZ = (r, from, to, skin, x = 0, y = 0, sides = 28) => mesh(new THREE.CylinderGeometry(r, r, to - from, sides).rotateX(Math.PI / 2), skin, x, y, (from + to) / 2)
  const plate = (shape, depth, soft = 0.008) => new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * soft, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, soft)
  // [command, ...coordinates]
  const draw = (ops) => { const s = new THREE.Shape(); for (const [op, ...a] of ops) s[{ M: 'moveTo', L: 'lineTo', Q: 'quadraticCurveTo', C: 'bezierCurveTo' }[op]](...a); return s }
  const round = (x0, y0, x1, y1, r, s = new THREE.Shape()) => { s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0); return s }

  // —— the valve, cut along its axis: in on the left, over the web, down through the seat, out on the right
  const LEFT = [['M', -2.2, -0.46], ['L', -1.25, -0.46], ['Q', -0.8, -0.48, -0.78, -0.78], ['L', -0.78, -1.05], ['L', -0.56, -1.05], ['L', -0.56, 0.08], ['Q', -0.56, 0.2, -0.46, 0.2], ['L', -0.34, 0.2], ['L', -0.34, 0.34], ['L', -0.62, 0.34], ['C', -1.05, 0.34, -0.9, -0.32, -1.45, -0.32], ['L', -2.2, -0.32]]
  const RIGHT = [['M', 0.78, -1.05], ['L', 0.78, -0.78], ['Q', 0.8, -0.48, 1.25, -0.46], ['L', 2.2, -0.46], ['L', 2.2, -0.32], ['L', 1.1, -0.32], ['Q', 0.56, -0.34, 0.56, -0.75], ['L', 0.56, -1.05]]
  const TOP = [['M', 2.2, 0.46], ['L', 1.25, 0.46], ['Q', 0.86, 0.48, 0.86, 0.8], ['L', 0.86, 1.08], ['L', -0.75, 1.08], ['C', -1.4, 1.08, -1.25, 0.46, -1.65, 0.46], ['L', -2.2, 0.46], ['L', -2.2, 0.32], ['L', -1.6, 0.32], ['C', -1.1, 0.32, -1.25, 0.92, -0.65, 0.92],
    ['L', 0.48, 0.92], ['Q', 0.64, 0.92, 0.64, 0.78], ['L', 0.64, 0.46], ['Q', 0.64, 0.34, 0.52, 0.34], ['L', 0.34, 0.34], ['L', 0.34, 0.2], ['L', 0.52, 0.2], ['Q', 0.7, 0.22, 0.9, 0.32], ['L', 2.2, 0.32]]
  const BACK = [['M', -2.2, -0.46], ['L', -1.25, -0.46], ['Q', -0.8, -0.48, -0.78, -0.78], ['L', -0.78, -1.05], ['L', 0.78, -1.05], ['L', 0.78, -0.78], ['Q', 0.8, -0.48, 1.25, -0.46], ['L', 2.2, -0.46], ['L', 2.2, 0.46], ['L', 1.25, 0.46], ['Q', 0.86, 0.48, 0.86, 0.8], ['L', 0.86, 1.08], ['L', -0.75, 1.08], ['C', -1.4, 1.08, -1.25, 0.46, -1.65, 0.46], ['L', -2.2, 0.46]]
  for (const wall of [LEFT, RIGHT, TOP]) add(mesh(plate(draw(wall), 0.56, 0.012), iron, 0, 0, -0.56))
  add(mesh(new THREE.ExtrudeGeometry(draw(BACK), { depth: 0.1, bevelEnabled: false, curveSegments: 20 }), inside, 0, 0, -0.66))
  const half = (out, hole, h) => { const s = new THREE.Shape(); s.absarc(0, 0, out, Math.PI, 2 * Math.PI); s.absarc(0, 0, hole, 2 * Math.PI, Math.PI, true); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 36 }) }
  const port = (x, y, across, along, pipe) => {
    const g = new THREE.Group()
    g.add(mesh(half(0.74, pipe ? 0.32 : 0.001, 0.13), edge))
    if (pipe) g.add(mesh(half(0.74, 0.32, 0.13), iron, 0, 0, 0.15), mesh(half(0.45, 0.35, 0.36), shell, 0, 0, 0.28))
    for (const a of [200, 250, 290, 340]) { const t = a * Math.PI / 180; g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, pipe ? 0.42 : 0.24, 6).rotateX(Math.PI / 2), steel, 0.6 * Math.cos(t), 0.6 * Math.sin(t), pipe ? 0.14 : 0.07)) }
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...across), new THREE.Vector3(0, 0, 1), new THREE.Vector3(...along)))
    g.position.set(x, y, 0); add(g)
  }
  port(-2.2, 0, [0, -1, 0], [-1, 0, 0], true); port(2.2, 0, [0, 1, 0], [1, 0, 0], true); port(0, -1.05, [1, 0, 0], [0, -1, 0], false)
  add(mesh(new THREE.TorusGeometry(0.345, 0.04, 14, 40, Math.PI).rotateX(-Math.PI / 2), bronze, 0, 0.27, 0))
  const glandSkin = mat('#8d929b', { metal: 0.45, rough: 0.4 }) // the packing of the stem: it is what seizes at the last step
  add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.1, 6), glandSkin, 0, 1.13, 0))

  // —— the yoke and the housing, its cover off
  for (const x of [-0.66, 0.66]) add(mesh(block(0.16, 1.0, 0.34, 0.03), edge, x, 1.56, -0.42))
  const frame = round(-2.52, 2.03, 2.74, 4.95, 0.24); frame.holes.push(round(-2.4, 2.15, 2.62, 4.83, 0.16, new THREE.Path()))
  add(mesh(plate(frame, 1.75, 0.02), shell, 0, 0, -1.5)).castShadow = false // open in front: its own shadow would hide the wheels
  flatOn(plate(round(-2.44, 2.11, 2.66, 4.87, 0.18), 0.08), floor, 0, 0, -1.52)
  for (const [x, y] of [[-2.27, 2.28], [2.49, 2.28], [-2.27, 4.7], [2.49, 4.7]]) add(rodZ(0.12, -1.44, 0.2, shell, x, y), rodZ(0.05, 0.19, 0.205, dark, x, y))
  add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 28), steel, 0, 2.06, 0))

  // —— the train. A tooth is centred on angle 0 of each wheel; `follow` gives the turn that puts a gap of one wheel on the tooth of the other.
  const gear = (teeth, depth, hole, windows = 0) => {
    const s = new THREE.Shape(), p = 2 * Math.PI / teeth, R = M * teeth / 2
    for (let k = 0; k < teeth; k++) for (const [r, a] of [[R - 1.15 * M, -0.33], [R, -0.235], [R + 0.9 * M, -0.12], [R + 0.9 * M, 0.12], [R, 0.235], [R - 1.15 * M, 0.33]]) s[k || a > -0.33 ? 'lineTo' : 'moveTo'](r * Math.cos((k + a) * p), r * Math.sin((k + a) * p))
    for (let k = 0; k < windows; k++) { const h = new THREE.Path(), a = k * 2 * Math.PI / windows; h.absarc(0.42 * Math.cos(a), 0.42 * Math.sin(a), 0.14, 0, 2 * Math.PI, true); s.holes.push(h) }
    return plate(s, depth, 0.006)
  }
  const polar = ([x, y], deg, far) => [x + far * Math.cos(deg * Math.PI / 180), y + far * Math.sin(deg * Math.PI / 180)]
  const APART = M * (SMALL + BIG) / 2, WAY = [155, 195, -97] // from the output shaft back to the motor
  const second = polar(SHAFT, WAY[0], APART), third = polar(second, WAY[1], APART), motor = polar(third, WAY[2], APART)
  const big = gear(BIG, 0.13, 0.05, 5), small = gear(SMALL, 0.17), spot = new THREE.CylinderGeometry(0.035, 0.035, 0.02, 14).rotateX(Math.PI / 2)
  const arbor = ([x, y], wheelAt, pinionAt, from, to) => {
    const g = new THREE.Group(); g.position.set(x, y, 0)
    g.add(rodZ(0.05, from, to, steel))
    if (wheelAt !== null) g.add(mesh(big, wheelSkin, 0, 0, wheelAt), rodZ(0.17, wheelAt - 0.02, wheelAt + 0.16, edge))
    if (pinionAt !== null) g.add(mesh(small, bronze, 0, 0, pinionAt), mesh(spot, dark, 0.12, 0, pinionAt + 0.17))
    return add(g)
  }
  const out = arbor(SHAFT, -0.3, -0.09, -0.8, 0.27), two = arbor(second, -0.49, -0.32, -0.8, -0.1), one = arbor(third, -0.68, -0.51, -0.8, -0.29), pinion = arbor(motor, null, -0.7, -1.3, -0.5)
  const gap = (turn, teeth, deg) => (deg * Math.PI / 180 - turn) / (2 * Math.PI / teeth) // where the line between two centres falls, in teeth
  const follow = (turn, teeth, mine, deg) => { const p = 2 * Math.PI / mine; return deg * Math.PI / 180 + Math.PI - p * (0.5 - gap(turn, teeth, deg)) }
  // the plate that carries the three shafts, and its posts
  flatOn(plate(round(-1.85, 3.3, 0.75, 4.15, 0.2), 0.07), edge, 0, 0, -0.82)
  for (const [x, y] of [[-1.7, 4.0], [0.6, 3.45], [0.6, 4.0]]) add(rodZ(0.06, -1.44, -0.8, edge, x, y))
  // the motor without its front shield: can, six coils around the rotor
  const can = new THREE.Shape(); can.absarc(0, 0, 0.57, 0, 2 * Math.PI); const bore = new THREE.Path(); bore.absarc(0, 0, 0.51, 0, 2 * Math.PI, true); can.holes.push(bore)
  add(mesh(plate(can, 0.72, 0.012), edge, ...motor, -1.44), rodZ(0.5, -1.44, -1.3, steel, ...motor, 40))
  for (let k = 0; k < 6; k++) { const a = (k + 0.5) * Math.PI / 3, c = mesh(block(0.19, 0.28, 0.5, 0.07), copper, motor[0] + 0.385 * Math.cos(a), motor[1] + 0.385 * Math.sin(a), -1.26); c.rotation.z = a; add(c) }
  pinion.add(rodZ(0.25, -1.28, -0.84, dark))

  // —— the stem: rack, rod, coupling, plug in one piece. It goes down to open.
  const stem = add(new THREE.Group()), pitch = Math.PI * M, rackX = SHAFT[0] - M * SMALL / 2, rack = []
  const first = SHAFT[1] - pitch * (0.5 - gap(-SWEEP / 2, SMALL, 180) % 1) // the height of a rack tooth when the valve is shut
  rack.push(['M', -0.12, first - 2.5 * pitch], ['L', rackX - 1.15 * M, first - 2.5 * pitch])
  for (let k = -2; k <= 7; k++) for (const [dx, dy] of [[-1.15 * M, -0.36], [0, -0.235], [0.9 * M, -0.13], [0.9 * M, 0.13], [0, 0.235], [-1.15 * M, 0.36]]) rack.push(['L', rackX + dx, first + (k + dy) * pitch])
  rack.push(['L', rackX - 1.15 * M, first + 7.5 * pitch], ['L', -0.12, first + 7.5 * pitch])
  const plug = [[0, -0.16], [0.35, -0.16], [0.42, -0.1], [0.42, 0.14], [0.39, 0.19], [0.3, 0.2], [0.25, 0.3], [0, 0.3]].map((p) => new THREE.Vector2(...p))
  stem.add(mesh(plate(draw(rack), 0.18, 0.006), orange, 0, 0, -0.09), mesh(new THREE.CylinderGeometry(0.075, 0.075, first - 2.4 * pitch - 0.2, 24), steel, 0, (first - 2.4 * pitch + 0.2) / 2, 0),
    mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.11, 32), orange, 0, 1.93, 0), mesh(new THREE.LatheGeometry(plug, 56), orange))
  add(mesh(block(0.12, 0.5, 0.24, 0.02), steel, -0.19, SHAFT[1], -0.12)) // the guide behind the rack

  // —— the dial around the output shaft: the needle is the stem's, the marks are the BMS's
  const at = (share) => (share - 0.5) * SWEEP, sector = (r0, r1, a0, a1) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1); s.absarc(0, 0, r0, a1, a0, true); return s }
  const dial = add(new THREE.Group()); dial.position.set(...SHAFT, 0)
  dial.add(mesh(plate(sector(0.84, 1.08, at(-0.03), at(1.03)), 0.05), white, 0, 0, 0.06))
  for (const s of [0.02, 0.5, 0.98]) dial.add(rodZ(0.04, -0.75, 0.06, edge, 1.02 * Math.cos(at(s)), 1.02 * Math.sin(at(s))))
  for (let k = 0; k <= 10; k++) { const t = mesh(block(k % 5 ? 0.06 : 0.11, 0.016, 0.01, 0.002), dark, 0, 0, 0.11), r = k % 5 ? 1.04 : 1.015; t.position.set(r * Math.cos(at(k / 10)), r * Math.sin(at(k / 10)), 0.108); t.rotation.z = at(k / 10); dial.add(t) }
  const track = mesh(plate(sector(0.86, 0.92, at(-0.01), at(1.01)), 0.02, 0.003), dark, 0, 0, 0.105); dial.add(track) // the potentiometer's track, under the tip of the needle
  const hand = new THREE.Group(); hand.add(mesh(plate(draw([['M', 0, -0.06], ['L', 0.8, -0.028], ['L', 0.9, 0], ['L', 0.8, 0.028], ['L', 0, 0.06]]), 0.04), orange, 0, 0, 0.17), rodZ(0.11, 0.15, 0.25, orange), rodZ(0.022, 0.12, 0.2, bronze, 0.87, 0)); dial.add(hand)
  const mark = (skin) => { const g = new THREE.Group(); g.add(mesh(plate(draw([['M', 1.1, 0], ['L', 1.3, -0.09], ['L', 1.3, 0.09]]), 0.07), skin, 0, 0, 0.08)); dial.add(g); return g }
  const asked = mark(green), measured = mark(blue)
  const STEPS = 84, lag = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.038, 0.02), red, STEPS); lag.frustumCulled = false; dial.add(lag) // the gap between the two
  const words = (text, w, h, x, y, z, color = '#2b2f35') => {
    const c = document.createElement('canvas'); c.height = 96; c.width = Math.round(96 * w / h); const g = c.getContext('2d'); g.font = '500 76px Geist, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, c.width / 2, 50)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })).translateX(x).translateY(y).translateZ(z)
  }

  // —— the board, its terminals, the controller and the wires between them
  const ROW = [4.15, 3.5, 2.85] // the heights of the three wires: Y1 or the 0-10 V, Y2, U
  add(mesh(block(0.74, 2.2, 0.05, 0.01), board, 2.12, 3.45, -0.6))
  for (const [x, y] of [[1.84, 2.45], [2.4, 2.45], [1.84, 4.45], [2.4, 4.45]]) add(rodZ(0.04, -1.44, -0.6, edge, x, y), rodZ(0.05, -0.56, -0.53, edge, x, y, 6))
  add(mesh(block(0.3, 0.3, 0.07, 0.01), dark, 1.98, 3.2, -0.55))
  const legs = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.02, 0.02), wheelSkin, 12)), m4 = new THREE.Matrix4()
  for (let i = 0; i < 12; i++) legs.setMatrixAt(i, m4.makeTranslation(1.98 + (i % 2 ? 0.17 : -0.17), 3.08 + Math.floor(i / 2) * 0.048, -0.53))
  for (const y of [3.72, 4.02]) add(rodZ(0.12, -0.55, -0.25, wheelSkin, 1.94, y), rodZ(0.123, -0.55, -0.31, dark, 1.94, y))
  const controller = add(new THREE.Group())
  controller.add(mesh(block(0.84, 2.5, 0.7, 0.05), shell, 3.72, 3.5, -0.75), mesh(block(0.3, 1.9, 0.12, 0.02), dark, 3.48, 3.55, -0.08), words('Controlador', 0.78, 0.145, 3.72, 2.42, -0.04), ...[3.86, 3.94, 4.02].map((x) => mesh(block(0.03, 0.5, 0.02, 0.004), dark, x, 3.15, -0.06)))
  const lamps = ROW.map((y, i) => {
    const skin = mat('#9aa1a9', { rough: 0.3 }), g = new THREE.Group()
    g.add(mesh(block(0.24, 0.3, 0.2, 0.02), dark, 2.36, y, -0.55), rodZ(0.06, -0.36, -0.33, wheelSkin, 2.36, y, 20), rodZ(0.07, 0.03, 0.06, wheelSkin, 3.48, y, 20), mesh(new THREE.SphereGeometry(0.055, 20, 14), skin, 2.15, y, -0.5), mesh(new THREE.SphereGeometry(0.06, 20, 14), skin, 3.48, y + 0.2, 0.05), rodZ(0.001, 0, 0.01, dark))
    const sleeve = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 24).rotateZ(Math.PI / 2), edge, 2.72, y, -0.3); g.add(sleeve); add(g)
    return { skin, color: new THREE.Color(i === 2 ? '#1d5fbf' : '#35c46a'), g }
  })
  const off = new THREE.Color('#9aa1a9'), black = new THREE.Color('#000000')
  const light = (l, on) => { l.skin.color.copy(on ? l.color : off); l.skin.emissive.copy(on ? l.color : black); l.skin.emissiveIntensity = 0.8 }
  const P = (list) => list.map((p) => new THREE.Vector3(...p))
  const lead = (points, skin, r = 0.032) => { const t = points.map((p) => p.clone()), g = mesh(tube(t, r), skin); add(g); return { mesh: g, path: new THREE.CatmullRomCurve3(t, false, 'centripetal') } }
  const grey = mat('#6f757e', { rough: 0.5 })
  const wires = ROW.map((y) => lead(P([[3.48, y, 0.04], [3.28, y, 0.06], [2.95, y, -0.25], [2.72, y, -0.3], [2.36, y, -0.34]]), grey))
  const toMotor = lead(P([[1.8, 2.62, -0.52], [1.45, 2.34, -0.42], [0.7, 2.26, -0.3], [-0.5, 2.26, -0.3], [-1.0, 2.34, -0.5], [-1.34, 2.5, -0.74]]), grey)
  const fromTrack = lead(P([[0.62, 2.6, 0.02], [0.95, 2.42, 0.04], [1.5, 2.5, -0.15], [1.82, 2.8, -0.48], [1.98, 3.06, -0.5]]), grey)

  // what runs: the order in green, the measurement in blue, the water in pale blue
  const beads = (skin, n, r) => { const b = add(new THREE.InstancedMesh(new THREE.SphereGeometry(r, 16, 12), skin, n)); b.frustumCulled = false; b.castShadow = false; return b }
  const orders = beads(green, G, 0.062), readings = beads(blue, B, 0.062), water = beads(mat('#6bb7c4', { rough: 0.25 }), N, 0.055)
  const stream = new THREE.CatmullRomCurve3(P([[-2.8, 0, 0], [-2.2, 0, 0], [-1.65, 0, 0], [-1.15, 0.5, 0], [-0.65, 0.64, 0], [-0.2, 0.6, 0], [0.16, 0.42, 0], [0.24, 0.24, 0], [0.42, 0.11, 0], [0.75, 0.02, 0], [1.3, 0, 0], [2.2, 0, 0], [2.8, 0, 0]]), false, 'centripetal')
  const drops = Array.from({ length: N }, (_, i) => ({ rank: (i * 0.61803398875 + 0.001) % 1, t: (i * 0.7548776662) % 1, side: Math.cos(i * 2.399963) * Math.sqrt((i * 0.569840291) % 1), deep: Math.abs(Math.sin(i * 2.399963)) }))
  const p = new THREE.Vector3(), m = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0)
  // n beads from `from` along a path; hidden when the wire carries nothing
  const run = (set, from, n, path, on, t) => { for (let i = 0; i < n; i++) { if (on) { path.getPointAt((i / n + t) % 1, p); m.makeTranslation(p.x, p.y, p.z) } set.setMatrixAt(from + i, on ? m : none) } }

  let count = null, clock = 0, real = 0, believed = 0
  const mid = new THREE.Vector3()
  return {
    group,
    tags: {
      motor: [-2.95, 2.7, 0], wheels: [-1.0, 5.05, 0], board: [2.2, 5.05, 0], stem: () => mid.set(-1.7, 1.93 - STROKE * real, 0), plug: [-1.25, -0.85, 0], gland: [1.35, 1.4, 0], track: [1.5, 1.8, 0],
      bms: [1.1, 5.05, 0], w1: [3.95, ROW[0], 0], w2: [3.95, ROW[1], 0], w3: [3.95, ROW[2], 0],
    },
    // want: the position the BMS asks for. mode: 0 no wire, 1 three points, 2 three points and what the BMS counts, 3 0-10 V, 4 0-10 V and the feedback U. cut: 1 when the order comes as short orders of `ms`. jam: the stem is seized at 20 %.
    update: (dt, { want = 50, mode = 0, cut = 0, ms = 900, jam = 0 }) => {
      const stuck = jam > 0.5, goal = stuck ? 20 : want, way = count === null ? 0 : goal - count, most = dt * 100 / FULL
      count = count === null || !dt || stuck || Math.abs(way) <= most ? goal : count + Math.sign(way) * most // constant speed, like the motor
      const moving = stuck || !dt || Math.abs(way) < 0.25 ? 0 : Math.sign(way)
      clock += dt
      real = count / 100 * (1 - cut * 50 / ms)
      const three = mode > 0.5 && mode < 2.5, volts = mode > 2.5, feedback = mode > 3.5
      believed = feedback ? real : volts ? want / 100 : count / 100

      // the output shaft turns with the stem, then each shaft back to the motor by its teeth
      stem.position.y = -STROKE * real
      hand.rotation.z = out.rotation.z = at(real)
      two.rotation.z = follow(out.rotation.z, BIG, SMALL, WAY[0]); one.rotation.z = follow(two.rotation.z, BIG, SMALL, WAY[1]); pinion.rotation.z = follow(one.rotation.z, BIG, SMALL, WAY[2])

      asked.visible = mode > 1.5; asked.rotation.z = at(volts ? want / 100 : believed)
      measured.visible = feedback; measured.rotation.z = at(real)
      const top = volts ? want / 100 : believed
      for (let i = 0; i < STEPS; i++) {
        const s = (i + 0.5) / STEPS, a = at(s), seen = asked.visible && top - real > 0.012 && s > real && s < top
        lag.setMatrixAt(i, seen ? m.makeRotationZ(a).setPosition(1.0 * Math.cos(a), 1.0 * Math.sin(a), 0.125) : none)
      }
      track.visible = fromTrack.mesh.visible = volts

      controller.visible = mode > 0.5
      lamps.forEach((l, i) => { const used = i === 0 ? mode > 0.5 : i === 1 ? three : feedback; l.g.visible = wires[i].mesh.visible = used })
      const beat = cut < 0.5 || clock * 6 % 1 < 0.6 // short orders: the terminal blinks
      const y1 = three && moving > 0 && beat, y2 = three && moving < 0 && beat, t = clock * 0.55
      light(lamps[0], y1 || volts); light(lamps[1], y2); light(lamps[2], feedback)
      run(orders, 0, 6, wires[0].path, y1 || volts, t); run(orders, 6, 6, wires[1].path, y2, t); run(orders, 12, 18, toMotor.path, mode > 0.5 && moving && beat, t * 0.5)
      run(readings, 0, 10, fromTrack.path, volts, t * 0.8); run(readings, 10, 6, wires[2].path, feedback, 1e3 - t); run(readings, 16, 4, wires[2].path, false, 0)
      glandSkin.color.set(stuck ? '#c4242a' : '#8d929b')

      drops.forEach((d, i) => {
        d.t = (d.t + dt * 0.16) % 1
        if (d.rank >= real || real < 0.005) return water.setMatrixAt(i, none)
        stream.getPointAt(d.t, p)
        const spread = 0.04 + 0.2 * Math.min(1, Math.abs(d.t - 0.57) / 0.14), side = d.side * spread
        if (Math.abs(p.x) > 1.2 || p.y > 0.5) p.y += side; else p.x += side
        water.setMatrixAt(i, m.makeTranslation(p.x, p.y, 0.02 - d.deep * spread * 1.3))
      })
      lag.instanceMatrix.needsUpdate = orders.instanceMatrix.needsUpdate = readings.instanceMatrix.needsUpdate = water.instanceMatrix.needsUpdate = true
    },
  }
}
