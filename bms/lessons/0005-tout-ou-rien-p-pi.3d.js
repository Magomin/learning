// A heated room cut open above the paper of its recorder: the same minute in both. y is up, z comes towards the reader.
// Parts after public sheets: radiator valve of the angle type with its insert, stem gland and reset spring (Siemens VDN/VEN, N2105), 0-10 V actuator screwed on top, whose stem comes out to close and goes in to open (Siemens SSA61, N4893);
// the two traces on one time base, temperature with its setpoint above, controller output below, are the trend of Kuphaldt, 29.3 to 29.6.
// The room is computed, not drawn by hand: run() of the lesson's .js. The valve acts at once; the radiator's heat comes 6 min later and stays 8 min after it closes; the room loses in proportion to what it is above 15 °C.
// The arrows at the window and above the radiator share one scale: as long as they differ the temperature moves, and when they match it stops.
// Violet on the way from blue (18 °C and less) to red (22 °C and more) is the air and the line; orange is what the controller opens by its P part (or all, in on/off), green by its I part.
// Simplified: valve and actuator drawn about four times too big for the room; the water runs as fast as the valve is open; the radiator's share of heat is the valve's opening; the air turns in one loop.
export const view = { az: 0.24, el: 0.15, size: [8.8, 8.15], target: [0.06, 0.06, 0] }

const END = 240, X0 = -3.2, X1 = 3.95, PACE = 30 // minutes on the paper, its two ends, minutes per second when a step plays
const yT = (t) => -2.02 + (t - 17.5) * 0.37, yU = (u) => -3.42 + u * 0.0098, xT = (m) => X0 + (X1 - X0) * m / END
const FLOOR = 0.3, FRONT = 0.9, BACK = -1.5, LEFT = -3.1, RIGHT = 4.05, CEIL = 3.75
const MOTES = 230, DROPS = 80

export const build = ({ THREE, mat, mesh, block }) => {
  const { run, blank } = window.SCENE.machine, data = blank(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const group = new THREE.Group(), V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c)
  const add = (g, m, x = 0, y = 0, z = 0, to = group) => { const o = mesh(g, m, x, y, z); to.add(o); return o }
  const slab = (x0, x1, y0, y1, z0, z1, m, to = group, soft = 0.015) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), m, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  const rod = (axis, r, len, m, x, y, z, to = group, sides = 28) => { const g = new THREE.CylinderGeometry(r, r, len, sides); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return add(g, m, x, y, z, to) }
  const many = (g, m, n, to = group) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; to.add(o); return o }
  const wire = (m, r, ...pts) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), 50, r, 12), m)
  const printed = (w, h, k, paint) => { // a drawing glued on a part, k pixels per unit
    const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); paint(g)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9 })); m.receiveShadow = true; group.add(m); return m
  }
  const steel = mat('#565b64', { metal: 0.7, rough: 0.3 }), alu = mat('#b9bec6', { metal: 0.6, rough: 0.35 }), dark = mat('#33363c', { rough: 0.5 }), nickel = mat('#a9aeb6', { metal: 0.55, rough: 0.35 }), hollow = mat('#70757e', { metal: 0.3, rough: 0.6 })
  const white = mat('#eef0f2', { rough: 0.45 }), cut = mat('#a7abb2', { rough: 0.9 }), paint = mat('#f0ece4', { rough: 0.95 }), wood = mat('#d3b083', { rough: 0.7 }), orange = mat('#e8641f', { rough: 0.35, metal: 0.1 })
  const glass = mat('#bcd8ea', { rough: 0.05, opacity: 0.32 }); glass.depthWrite = false

  // —— the colour of a temperature
  const BLUE = C('#2563c9'), MID = C('#8e44ad'), RED = C('#dc2f2a')
  const tint = (t, out) => { const k = Math.max(0, Math.min(1, (t - 18) / 4)); return k < 0.5 ? out.copy(BLUE).lerp(MID, k * 2) : out.copy(MID).lerp(RED, k * 2 - 1) }

  // —— the room: floor, back wall, left wall cut through its window
  slab(LEFT - 0.25, RIGHT + 0.16, 0.06, FLOOR - 0.07, BACK - 0.16, FRONT, cut); slab(LEFT, RIGHT, FLOOR - 0.07, FLOOR, BACK, FRONT, wood)
  slab(LEFT - 0.25, RIGHT + 0.16, FLOOR - 0.07, CEIL, BACK - 0.16, BACK, paint); slab(RIGHT, RIGHT + 0.16, FLOOR - 0.07, CEIL, BACK, FRONT - 0.9, cut)
  slab(LEFT, RIGHT, FLOOR, FLOOR + 0.13, BACK, BACK + 0.04, white)
  const SILL = 1.35, HEAD = 3.1, JAMB = -1.0
  slab(LEFT - 0.25, LEFT, FLOOR - 0.07, SILL, BACK, FRONT, cut); slab(LEFT - 0.25, LEFT, HEAD, CEIL, BACK, FRONT, cut); slab(LEFT - 0.25, LEFT, SILL, HEAD, BACK, JAMB, cut)
  slab(LEFT - 0.3, LEFT + 0.12, SILL, SILL + 0.06, JAMB, FRONT + 0.02, white)
  for (const [y0, y1] of [[SILL + 0.06, SILL + 0.17], [HEAD - 0.11, HEAD]]) slab(LEFT - 0.17, LEFT - 0.05, y0, y1, JAMB, FRONT, white)
  slab(LEFT - 0.17, LEFT - 0.05, SILL + 0.06, HEAD, JAMB, JAMB + 0.11, white)
  for (const x of [-0.14, -0.08]) { const p = add(new THREE.BoxGeometry(0.014, HEAD - SILL - 0.28, FRONT - JAMB - 0.11), glass, LEFT + x, (SILL + HEAD) / 2 + 0.03, (FRONT + JAMB + 0.11) / 2); p.castShadow = false }

  // —— the radiator: two panels with their water channels, fins between, a grille on top
  const RL = -2.55, RR = -0.42, RB = 0.62, RT = 1.5, RZ = -1.2, warm = mat('#eef0f2', { rough: 0.4 })
  for (const z of [RZ - 0.14, RZ + 0.1]) slab(RL, RR, RB, RT, z, z + 0.05, warm, group, 0.02)
  const ribs = many(new THREE.CapsuleGeometry(0.036, RT - RB - 0.26, 4, 12).scale(1, 1, 0.6), warm, 19)
  for (let i = 0; i < 19; i++) ribs.setMatrixAt(i, new THREE.Matrix4().makeTranslation(RL + 0.13 + i * (RR - RL - 0.26) / 18, (RB + RT) / 2, RZ + 0.155))
  for (const y of [RB + 0.07, RT - 0.07]) rod('x', 0.05, RR - RL - 0.1, warm, (RL + RR) / 2, y, RZ + 0.14)
  for (const x of [RL, RR - 0.03]) slab(x, x + 0.03, RB, RT + 0.02, RZ - 0.14, RZ + 0.15, warm)
  const bars = many(new THREE.BoxGeometry(0.022, 0.022, 0.24), warm, 40); for (let i = 0; i < 40; i++) bars.setMatrixAt(i, new THREE.Matrix4().makeTranslation(RL + 0.05 + i * (RR - RL - 0.1) / 39, RT + 0.005, RZ))
  const fins = many(new THREE.BoxGeometry(0.008, RT - RB - 0.1, 0.18), alu, 40); for (let i = 0; i < 40; i++) fins.setMatrixAt(i, new THREE.Matrix4().makeTranslation(RL + 0.05 + i * (RR - RL - 0.1) / 39, (RB + RT) / 2, RZ))
  for (const x of [RL + 0.3, RR - 0.3]) slab(x - 0.03, x + 0.03, RB - 0.12, RB + 0.1, BACK, RZ - 0.1, steel)

  // —— the valve cut along its axis: water from the floor, through the seat, to the radiator on the left; the stem from above
  const VX = 0.42, VY = RT - 0.16, S = 1.22, valve = new THREE.Group(); valve.position.set(VX, VY, RZ + 0.24); valve.scale.setScalar(S); group.add(valve)
  const shape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return s }
  const WALLS = [[[-0.33, -0.86], [-0.2, -0.86], [-0.2, -0.3], [-0.12, -0.23], [-0.12, -0.1], [-0.17, -0.1], [-0.2, -0.13], [-0.69, -0.13], [-0.69, -0.25], [-0.42, -0.25], [-0.33, -0.34]],
    [[0.2, -0.86], [0.33, -0.86], [0.33, 0.52], [0.24, 0.6], [0.05, 0.6], [0.05, 0.36], [0.2, 0.33], [0.2, -0.1], [0.12, -0.1], [0.12, -0.23], [0.2, -0.3]],
    [[-0.69, 0.13], [-0.2, 0.13], [-0.2, 0.33], [-0.05, 0.36], [-0.05, 0.6], [-0.24, 0.6], [-0.33, 0.52], [-0.33, 0.34], [-0.42, 0.25], [-0.69, 0.25]]]
  for (const w of WALLS) add(new THREE.ExtrudeGeometry(shape(w), { depth: 0.3, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), nickel, 0, 0, -0.3, valve)
  add(new THREE.ExtrudeGeometry(shape([[-0.33, -0.86], [0.33, -0.86], [0.33, 0.6], [-0.33, 0.6], [-0.33, 0.25], [-0.69, 0.25], [-0.69, -0.25], [-0.33, -0.25]]), { depth: 0.05, bevelEnabled: false }), hollow, 0, 0, -0.34, valve)
  for (const [axis, x, y] of [['y', 0, -0.9], ['x', -0.73, 0]]) rod(axis, 0.3, 0.12, steel, x, y, -0.14, valve, 6)
  rod('y', 0.17, 0.3, nickel, 0, -1.0, -0.14, valve)
  const stem = new THREE.Group(); stem.position.z = -0.1; valve.add(stem)
  rod('y', 0.17, 0.085, orange, 0, 0, 0, stem, 40); rod('y', 0.1, 0.05, orange, 0, 0.06, 0, stem); rod('y', 0.034, 0.9, steel, 0, 0.5, 0, stem)
  const coil = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 8; coil.push(V(0.095 * Math.cos(a), i / 60, 0.095 * Math.sin(a))) }
  const spring = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 160, 0.014, 8), alu, 0, 0, -0.1, valve)
  // the actuator, its coupling nut and the window where the position shows
  const head = new THREE.Group(); head.position.set(0, 0.6, -0.14); valve.add(head)
  rod('y', 0.27, 0.16, steel, 0, 0.1, 0, head, 12)
  add(block(0.72, 0.84, 0.56, 0.09), white, 0, 0.6, -0.28, head); add(block(0.17, 0.6, 0.02, 0.005), dark, 0.13, 0.6, 0.275, head)
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(i % 2 ? 0.07 : 0.12, 0.014, 0.01), dark, -0.05, 0.36 + i * 0.12, 0.285, head)
  const mark = add(block(0.15, 0.06, 0.03, 0.01), orange, 0.13, 0.36, 0.285, head)
  // the return, from the foot of the radiator to the floor
  wire(nickel, 0.06, [RR, RB + 0.1, RZ], [RR + 0.14, RB + 0.1, RZ], [RR + 0.2, RB + 0.04, RZ], [RR + 0.2, FLOOR, RZ]); rod('x', 0.09, 0.08, steel, RR + 0.05, RB + 0.1, RZ, group, 6)

  // —— sensor, controller and their wires
  slab(3.0, 3.34, 2.0, 2.44, BACK, BACK + 0.12, white, group, 0.04); for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.2, 0.018, 0.01), dark, 3.17, 2.09 + i * 0.06, BACK + 0.122)
  slab(1.5, 2.25, 1.55, 2.4, BACK, BACK + 0.2, white, group, 0.04); slab(1.58, 2.17, 2.02, 2.32, BACK + 0.19, BACK + 0.22, dark, group, 0.01)
  for (const [x, m] of [[1.68, orange], [2.05, alu]]) slab(x - 0.07, x + 0.07, 1.6, 1.7, BACK + 0.18, BACK + 0.24, m, group, 0.01)
  wire(orange, 0.022, [1.68, 1.62, BACK + 0.2], [1.66, 1.4, BACK + 0.22], [1.45, 1.3, BACK + 0.25], [1.25, 1.55, BACK + 0.3], [1.15, 2.1, RZ + 0.05], [VX + 0.43, VY + 1.1, RZ + 0.05])
  wire(alu, 0.022, [2.05, 1.62, BACK + 0.2], [2.07, 1.42, BACK + 0.16], [2.35, 1.34, BACK + 0.06], [2.75, 1.5, BACK + 0.04], [2.9, 2.05, BACK + 0.04], [3.03, 2.2, BACK + 0.06])
  const face = printed(0.56, 0.27, 300, (g) => { g.fillStyle = '#9fe3b4'; g.font = '500 0.11px Geist, sans-serif'; g.textAlign = 'center'; g.fillText('CONTROL', 0.28, 0.17) }); face.position.set(1.875, 2.17, BACK + 0.225)

  const cloth = mat('#8f98a3', { rough: 0.9 })
  slab(2.55, 3.65, 0.42, 0.72, -1.15, -0.2, cloth, group, 0.07); slab(2.55, 3.65, 0.6, 1.38, -1.3, -1.02, cloth, group, 0.09)
  for (const x of [2.45, 3.55]) slab(x, x + 0.22, 0.42, 0.96, -1.25, -0.2, cloth, group, 0.07)
  for (const x of [2.55, 3.65]) for (const z of [-1.15, -0.32]) rod('y', 0.035, 0.14, dark, x, 0.36, z)

  // —— the recorder, turned to the reader so that a level temperature is a level line: bed, paper, a carriage that advances with time and its two pens
  const desk = new THREE.Group(); desk.rotation.y = view.az; group.add(desk)
  slab(-4.12, 4.2, -3.78, -0.1, 0.5, 0.8, mat('#494d55', { rough: 0.5 }), desk, 0.06)
  const paper = printed(X1 - X0 + 0.62, 3.5, 150, (g) => {
    const px = (m) => 0.62 + (X1 - X0) * m / END - 0.06, py = (y) => -0.19 - y
    g.fillStyle = '#fbfbf9'; g.fillRect(0, 0, 9, 4); g.lineWidth = 0.012
    for (let m = 0; m <= END; m += 30) { g.strokeStyle = m % 60 ? '#e6e6e2' : '#cfd0cc'; for (const [a, b] of [[yT(22.4), yT(17.5)], [yU(100), yU(0)]]) { g.beginPath(); g.moveTo(px(m), py(a)); g.lineTo(px(m), py(b)); g.stroke() } }
    g.font = '400 0.24px Geist, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'
    const row = (y, text) => { g.strokeStyle = '#d9dad6'; g.beginPath(); g.moveTo(px(0), py(y)); g.lineTo(px(END), py(y)); g.stroke(); g.fillStyle = '#3c3f45'; g.fillText(text, px(0) - 0.07, py(y)) }
    for (let t = 18; t <= 22; t++) row(yT(t), t); for (const u of [0, 100]) row(yU(u), u)
    g.font = '400 0.19px Geist, sans-serif'; g.textAlign = 'center'; for (let h = 1; h < 4; h++) g.fillText(`${h} h`, px(h * 60), py(-3.56))
  })
  desk.add(paper); paper.receiveShadow = false; paper.position.set((X0 + X1) / 2 - 0.25, -1.94, 0.812)
  const dashes = (y, a, b, r, m, n) => { const o = many(new THREE.CylinderGeometry(r, r, (b - a) / n * 0.6, 8).rotateZ(Math.PI / 2), m, n, desk); for (let i = 0; i < n; i++) o.setMatrixAt(i, new THREE.Matrix4().makeTranslation(a + (i + 0.5) * (b - a) / n, y, 0.86)); return o }
  dashes(yT(21), X0, X1, 0.02, dark, 44)
  const grey = mat('#9a9ea6', { rough: 0.6 }), limits = [dashes(yT(21.5), X0, X1, 0.011, grey, 60), dashes(yT(20.5), X0, X1, 0.011, grey, 60)], needed = dashes(yU(60), X0, X1, 0.018, dark, 44)

  // a line in relief: top, front and bottom faces, one section a minute
  const ribbon = (half, z0, z1) => {
    const n = END + 1, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 6 * 3), nor = new Float32Array(n * 6 * 3), col = new Float32Array(n * 6 * 3).fill(1), idx = []
    for (let i = 0; i < n; i++) for (let r = 0; r < 6; r++) { const k = (i * 6 + r) * 3; pos[k] = xT(i); pos[k + 2] = r === 0 || r === 5 ? z0 : z1; if (r === 2 || r === 3) nor[k + 2] = 1 }
    for (let i = 1; i < n; i++) for (const r of [0, 2, 4]) { const a = (i - 1) * 6 + r, b = i * 6 + r; idx.push(a, a + 1, b + 1, a, b + 1, b) }
    for (const [name, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(name, new THREE.BufferAttribute(a, 3)); g.setIndex(idx)
    const skin = new THREE.MeshStandardMaterial({ roughness: 0.4, vertexColors: true, side: THREE.DoubleSide }), m = new THREE.Mesh(g, skin); m.frustumCulled = false; m.castShadow = true; desk.add(m)
    return { mesh: m, skin, set: (top, low, paintAt) => {
      for (let i = 0; i < n; i++) {
        const a = top(i), b = low(i), s = half ? (top(Math.min(END, i + 1)) - top(Math.max(0, i - 1))) / (xT(2) - xT(0)) : 0, l = Math.hypot(1, s), w = half * l
        for (let r = 0; r < 6; r++) { const k = (i * 6 + r) * 3; pos[k + 1] = r < 3 ? a + w : b - w; if (r < 2) { nor[k] = -s / l; nor[k + 1] = 1 / l } if (r > 3) { nor[k] = s / l; nor[k + 1] = -1 / l } if (paintAt) { paintAt(i, c1); col[k] = c1.r; col[k + 1] = c1.g; col[k + 2] = c1.b } }
      }
      for (const a of ['position', 'normal', 'color']) g.attributes[a].needsUpdate = true
    } }
  }
  const c1 = C('#fff'), c2 = C('#fff'), line = ribbon(0.035, 0.82, 0.95), bandI = ribbon(0, 0.82, 0.93), bandP = ribbon(0, 0.82, 0.93); bandI.skin.color.set('#2e8b4a'); bandP.skin.color.set('#e8641f')
  const carriage = new THREE.Group(); desk.add(carriage)
  for (const y of [-0.14, -3.72]) rod('x', 0.035, X1 - X0 + 0.5, alu, (X0 + X1) / 2, y, 0.9, desk)
  rod('y', 0.022, 3.6, steel, 0, -1.93, 1.06, carriage); for (const y of [-0.14, -3.72]) add(block(0.2, 0.14, 0.2, 0.02), steel, 0, y, 0.88, carriage)
  const pens = [0, 1].map(() => { const p = new THREE.Group(); add(block(0.17, 0.15, 0.1, 0.02), dark, 0, 0, 1.02, p); add(new THREE.ConeGeometry(0.05, 0.12, 20).rotateX(-Math.PI / 2), steel, 0, 0, 0.98, p); carriage.add(p); return p })
  // the error that stays, as a dimension line
  const gap = new THREE.Group(), GX = xT(200); desk.add(gap)
  const shaft = rod('y', 0.02, 1, dark, GX, 0, 0.98, gap), tips = [1, -1].map((d) => { const t = add(new THREE.ConeGeometry(0.065, 0.14, 20), dark, GX, 0, 0.98, gap); if (d < 0) t.rotation.z = Math.PI; return t })

  // —— what comes in above the radiator, what goes out by the window: arrows on one scale
  const arrow = (skin) => { const g = new THREE.Group(), body = rod('y', 0.045, 1, skin, 0, 0, 0, g), tip = add(new THREE.ConeGeometry(0.11, 0.2, 24), skin, 0, 0, 0, g); return { g, set: (long) => { g.visible = long > 0.05; const b = Math.max(0.01, long - 0.16); body.scale.y = b; body.position.y = b / 2; tip.position.y = b + 0.1; tip.scale.setScalar(Math.min(1, long * 2.5)) } } }
  const heat = mat('#dc2f2a', { rough: 0.45 }), lost = mat('#2563c9', { rough: 0.45 })
  const gains = [-2.1, -1.48, -0.86].map((x) => { const a = arrow(heat); a.g.position.set(x, RT + 0.12, RZ); group.add(a.g); return a })
  const losses = [1.78, 2.25, 2.72].map((y) => { const a = arrow(lost); a.g.position.set(LEFT + 0.2, y, FRONT - 0.2); a.g.rotation.z = Math.PI / 2; group.add(a.g); return a })

  // —— the air, turning in one loop: up through the radiator, along the ceiling, down and back along the floor
  const air = many(new THREE.SphereGeometry(0.036, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.6 }), MOTES); air.castShadow = false
  air.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MOTES * 3), 3)
  const rnd = (i, k) => (i * k + 0.137) % 1, motes = Array.from({ length: MOTES }, (_, i) => ({ s: rnd(i, 0.61803398875), x0: RL + 0.1 + rnd(i, 0.7548776662) * (RR - RL - 0.2), x1: 1.0 + rnd(i, 0.569840291) * 2.85, y1: CEIL - 0.12 - rnd(i, 0.4142135) * 0.75, y0: FLOOR + 0.12 + rnd(i, 0.7320508) * 0.5, z: BACK + 0.3 + rnd(i, 0.236068) * 1.9 }))
  // —— the water in the valve
  const water = many(new THREE.SphereGeometry(0.032, 12, 8), mat('#dc2f2a', { rough: 0.3 }), DROPS, valve); water.castShadow = false
  const way = new THREE.CatmullRomCurve3([V(0, -0.9), V(0, -0.55), V(0, -0.24), V(-0.1, -0.06), V(-0.24, 0), V(-0.45, 0), V(-0.78, 0)], false, 'centripetal')
  const drops = Array.from({ length: DROPS }, (_, i) => ({ s: rnd(i, 0.61803398875), a: rnd(i, 0.7548776662) * 2 - 1, b: rnd(i, 0.569840291) }))
  const wayAt = Array.from({ length: 101 }, (_, i) => way.getPointAt(i / 100)), m4 = new THREE.Matrix4(), cold = C('#eef0f2'), hot = C('#e0382e'), plain = C('#f0ece4')

  // —— a step plays its run up to its minute by moving the page's own slider: picture, figures and words advance together. Touching the slider takes over.
  const root = document.querySelector('#scene'), bar = () => root.querySelector('.scene-play input')
  let playing = false, hold = -1, goalT = 0, before = null, own = false, shown = 0
  const slide = (m) => { const b = bar(); own = true; b.value = Math.round(m); b.dispatchEvent(new Event('input')); own = false }
  root.addEventListener('input', (e) => { if (!own && e.target === bar()) { playing = false; hold = -1 } })
  root.addEventListener('scene:step', (e) => {
    const set = window.SCENE.steps[e.detail.step].machine?.set; playing = false; hold = -1
    if (calm || !set || !root.classList.contains('is-3d')) { before = null; return }
    const from = before && before.pi === set.pi && before.kp === set.kp && before.ki === set.ki && before.t < set.t ? before.t : 0; before = set
    if (set.free || set.t <= from) return
    playing = true; hold = from; goalT = set.t; slide(from)
  })

  let sig = -1, sigP = -1, sigI = -1, opened = 0
  const at = (a, m) => { const i = Math.min(END - 1, Math.floor(m)); return a[i] + (a[i + 1] - a[i]) * (m - i) }
  const beside = () => xT(shown) + (shown < 150 ? 1.05 : -1.2)
  const onDesk = (x, y) => [x * Math.cos(view.az) + Math.sin(view.az), y, Math.cos(view.az) - x * Math.sin(view.az)]
  return {
    group,
    tags: { pen: () => onDesk(xT(shown), 0.12), valve: [VX + 0.98, VY + 1.5, RZ], sensor: [3.17, 2.72, BACK], loss: [-3.1, 3.45, FRONT], gain: [-1.48, 3.6, RZ], set: onDesk(1.2, yT(21) + 0.27), off: onDesk(2.5, yT(21.5) + 0.24), on: onDesk(2.5, yT(20.5) - 0.26),
      gap: onDesk(GX - 0.95, (yT(19.5) + yT(21)) / 2), need: onDesk(-1.9, yU(60) + 0.28), P: () => onDesk(beside(), Math.max(yU(at(data.I, shown) + at(data.P, shown) / 2), yU(at(data.I, shown)) + 0.24)), I: () => onDesk(beside(), yU(at(data.I, shown) / 2)) },
    update: (dt, { t = 0, pi = 0, kp = 30, ki = 0, lines = 0, gap: g = 0, need = 0 }) => {
      const rule = pi > 0.5 ? 1 : 0
      if (rule !== sig || Math.abs(kp - sigP) > 1e-3 || Math.abs(ki - sigI) > 1e-3) {
        sig = rule; sigP = kp; sigI = ki; run(data, rule, kp, ki)
        line.set((i) => yT(data.T[i]), (i) => yT(data.T[i]), (i, c) => tint(data.T[i], c))
        bandI.set((i) => yU(data.I[i]), () => yU(0)); bandP.set((i) => yU(data.I[i] + data.P[i]), (i) => yU(data.I[i]))
      }
      if (playing) { const was = Math.round(hold); hold = Math.min(goalT, hold + dt * PACE); if (Math.round(hold) !== was) slide(hold); if (hold >= goalT) playing = false }
      if (!playing && hold >= 0 && Math.abs(t - hold) < 0.3) hold = -1
      shown = Math.max(0, Math.min(END, hold >= 0 ? hold : t))
      const temp = at(data.T, shown), q = data.Q[Math.round(shown)], m = Math.round(shown), u = data.P[m] + data.I[m], loss = (temp - 15) * 10

      for (const b of [line, bandI, bandP]) b.mesh.geometry.setDrawRange(0, Math.round(shown) * 18)
      carriage.position.x = xT(shown); pens[0].position.y = yT(temp); pens[1].position.y = yU(u)
      limits[0].visible = limits[1].visible = lines > 0.5; needed.visible = need > 0.5; gap.visible = g > 0.5
      const top = yT(21) - 0.03, low = yT(data.T[END]) + 0.05; shaft.scale.y = Math.max(0.01, top - low - 0.2); shaft.position.y = (top + low) / 2; tips[0].position.y = top - 0.07; tips[1].position.y = low + 0.07

      opened = dt ? opened + (u - opened) * Math.min(1, dt * 14) : u
      stem.position.y = -0.055 + 0.0021 * opened; spring.position.y = stem.position.y + 0.085; spring.scale.y = 0.34 - spring.position.y; mark.position.y = 0.36 + 0.0048 * opened
      warm.color.copy(cold).lerp(hot, q / 100 * 0.92); warm.emissive.copy(hot).multiplyScalar(q / 100 * 0.18)
      paint.color.copy(plain).lerp(tint(temp, c1), 0.2)
      for (const a of gains) a.set(q / 100 * 1.3); for (const a of losses) a.set(loss / 100 * 1.3)

      const speed = dt * (0.03 + 0.1 * q / 100)
      for (let i = 0; i < MOTES; i++) {
        const o = motes[i]; o.s = (o.s + speed) % 1
        const a = o.s * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), k = Math.sign(c) * Math.abs(c) ** 0.6, h = Math.sign(s) * Math.abs(s) ** 0.6, near = (1 + k) / 2, x = (o.x0 + o.x1) / 2 - k * (o.x1 - o.x0) / 2, by = Math.max(0, 1 - Math.max(0, Math.abs(x - VX) - 0.45) * 3) // behind the valve, not in front of it
        air.setMatrixAt(i, m4.makeTranslation(x, (o.y0 + o.y1) / 2 + h * (o.y1 - o.y0) / 2, (RZ * near + o.z * (1 - near)) * (1 - by) - 1.42 * by))
        air.setColorAt(i, tint(temp + (s > -0.3 ? q / 100 * 2.6 * Math.max(0, 1 - a % (2 * Math.PI) / 2.6) : 0), c2))
      }
      air.instanceMatrix.needsUpdate = air.instanceColor.needsUpdate = true
      const rush = dt * 0.9 * opened / 100, lift = stem.position.y
      for (let i = 0; i < DROPS; i++) {
        const d = drops[i]; d.s = (d.s + rush) % 1
        const w = wayAt[Math.floor(d.s * 100)], tight = Math.min(1, Math.abs(d.s - 0.47) / 0.2), r = 0.05 + 0.1 * tight, up = d.s < 0.45
        m4.makeTranslation(w.x + (up ? d.a * r : 0), w.y + (up ? 0 : d.a * r * 0.75) - (d.s > 0.4 && d.s < 0.6 ? Math.max(0, 0.03 - lift * 0.2) : 0), -0.04 - d.b * 0.2)
        if (opened < 2 && !up) m4.makeScale(0, 0, 0); water.setMatrixAt(i, m4)
      }
      water.instanceMatrix.needsUpdate = true
    },
  }
}
