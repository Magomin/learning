// Lesson 0003: four I/O modules, one per kind of point, between the field's inputs (left) and its outputs (right), every device opened. y is up.
// What travels in each wire has its own shape: a voltage is the level that fills the space between the two conductors, straight on to the rule in the module; a current is charges running round one loop, a dash as long as the current is strong, a still dot at 0 mA; a contact is a gap.
// Built after: Siemens QAM2161.040 / QAM2171.040 data sheet N1762 (housing in two halves with the terminals on its base, probe across the air duct, G1 and I1 the two wires of the 4-20 mA one); Kuphaldt 13.3 (2-wire transmitter: the 24 V source and the resistor are on the controller's side);
// the reed switch of a window contact (two springy magnetic blades in a glass tube, the magnet on the sash); Siemens SSA61 (0-10 V actuator on a small valve, its stem goes in to open); the contactor of lesson 0020.
// Blue is everything of an input, green everything of an output, orange is heat (air, water), red a fault.
// Simplified: sizes are not to one scale (the glass tube is about ten times too big); the rules in the modules stand for an electronic conversion, and a cut 0-10 V wire reads exactly 0 V; the supply wires of the 0-10 V probe and of the actuator are not drawn; charges go the conventional way, at a speed we chose;
// the contactor shows one pole; the program (fan stopped when the window is open) is ours.
export const view = { az: -0.1, el: 0.1, size: [12.5, 9.3], target: [0, -0.02, 0] }
const HI = 3.55, LO = 2.3, DROP = 2.25 // the rule of a voltage: its top and bottom; how much lower the second probe is
const CUT = -2.85

export const build = ({ THREE, mat, mesh, block }) => {
  const group = new THREE.Group(), V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c)
  const sub = (to = group) => { const g = new THREE.Group(); to.add(g); return g }
  const add = (to, g, m, x = 0, y = 0, z = 0) => { const o = mesh(g, m, x, y, z); to.add(o); return o }
  const slab = (to, x0, x1, y0, y1, z0, z1, m, soft = 0.02) => add(to, block(x1 - x0, y1 - y0, z1 - z0, soft), m, (x0 + x1) / 2, (y0 + y1) / 2, z0)
  const rod = (to, axis, r, len, m, x, y, z, sides = 28) => { const g = new THREE.CylinderGeometry(r, r, len, sides); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return add(to, g, m, x, y, z) }
  const wire = (to, m, r, ...pts) => add(to, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), pts.length * 12, r, 12), m)
  const shape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return s }
  const plate = (to, pts, z0, z1, m, x = 0, y = 0) => add(to, new THREE.ExtrudeGeometry(shape(pts), { depth: z1 - z0 - 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), m, x, y, z0 + 0.01)
  const many = (to, g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; to.add(o); return o }
  // words on a part, drawn again only when they change
  const paper = (to, w, h, x, y, z, k = 170) => {
    const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(x, y, z); to.add(m); let was = null
    return (key, paint) => { if (key === was) return; was = key; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; paint(g, w, h); t.needsUpdate = true }
  }
  const type = (g, size, color, align = 'left', weight = 500) => { g.font = `${weight} ${size}px Geist, system-ui, sans-serif`; g.fillStyle = color; g.textAlign = align }

  const IN = '#1d5fbf', OUT = '#2e7d32', BAD = '#c4242a', INK = '#2f3238'
  const shell = mat('#dfe2e6', { rough: 0.55 }), rim = mat('#c6cbd2', { rough: 0.55 }), board = mat('#b8c0c9', { rough: 0.7 }), dark = mat('#3a3e46', { rough: 0.5 }), white = mat('#f6f7f8', { rough: 0.6 }), screen = mat('#1d2026', { rough: 0.35 })
  const steel = mat('#8d929b', { metal: 0.65, rough: 0.32 }), iron = mat('#5b616c', { metal: 0.5, rough: 0.4 }), zinc = mat('#b4bac2', { metal: 0.35, rough: 0.5 }), tin = mat('#c3c7cd', { metal: 0.8, rough: 0.25 }), copper = mat('#a8674a', { metal: 0.7, rough: 0.35 }), brass = mat('#b39b5d', { metal: 0.7, rough: 0.32 })
  const blue = mat(IN, { rough: 0.4 }), green = mat(OUT, { rough: 0.4 }), blueOn = mat(IN, { rough: 0.3, glow: 0.35 }), greenOn = mat(OUT, { rough: 0.3, glow: 0.35 }), black = mat('#23262c', { rough: 0.5 })
  const glass = mat('#bcd8ea', { rough: 0.05, opacity: 0.38 }); glass.depthWrite = false
  const veil = (c) => { const m = mat(c, { rough: 0.6, opacity: 0.34 }); m.depthWrite = false; return m }
  const COLD = C('#a3adb8'), HEAT = C('#ef7d1a')

  const S = { one: sub(), two: sub(), duct: sub(), ai: sub(), di: sub(), ao: sub(), dout: sub() }

  // —— the modules, one per kind of point
  const SIDE = { '-1': blue, 1: green }
  const terminal = (to, side, y) => {
    slab(to, side * 2.03 - 0.17, side * 2.03 + 0.17, y - 0.2, y + 0.2, -0.28, 0.1, dark, 0.03)
    rod(to, 'z', 0.12, 0.05, tin, side * 2.03, y, 0.11); slab(to, side * 2.03 - 0.1, side * 2.03 + 0.1, y - 0.016, y + 0.016, 0.13, 0.145, dark, 0.005)
  }
  const module = (to, side, y0, y1) => { slab(to, side < 0 ? -1.9 : 0.05, side < 0 ? -0.05 : 1.9, y0, y1, -0.6, -0.16, shell, 0.06) }
  module(S.ai, -1, -0.3, 4.3); module(S.ao, 1, 1.9, 4.3); module(S.di, -1, -4.3, -0.75); module(S.dout, 1, -4.3, -0.75)
  // a channel's screen: its name on the left, what the program reads or writes on the right
  const channel = (to, side, y, name) => {
    slab(to, side < 0 ? -1.78 : 0.12, side < 0 ? -0.12 : 1.78, y - 0.21, y + 0.21, -0.17, -0.1, screen, 0.03)
    const p = paper(to, 1.6, 0.4, side * 0.95, y, -0.092)
    return (text, bad) => p(text, (g, w, h) => { type(g, 0.27, side < 0 ? '#9cc2f5' : '#9bd8a5'); g.fillText(name, 0.06, h / 2 + 0.02); type(g, 0.33, bad ? '#ff8f88' : '#fff', 'right'); g.fillText(text, w - 0.05, h / 2 + 0.02) })
  }
  const lids = [LO, LO - DROP].map((lo) => { const g = sub(S.ai); slab(g, -1.78, -0.12, lo - 0.2, lo + 1.86, -0.17, -0.1, rim, 0.04); slab(g, -1.2, -0.7, lo + 0.79, lo + 0.87, -0.11, -0.06, board, 0.02); return g }) // over a channel that nothing uses yet
  const show = { v: channel(S.one, -1, 3.95, 'AI'), ma: channel(S.two, -1, 3.95 - DROP, 'AI'), ao: channel(S.ao, 1, 3.95, 'AO'), di: channel(S.di, -1, -1.1, 'DI'), dout: channel(S.dout, 1, -1.1, 'DO') }

  // a rule: what is in the wire on one side of its column, what the program makes of it on the other
  const rule = (to, side, lo, marks, from) => {
    const x0 = side < 0 ? -1.42 : 0.22, w = 1.2, h = HI - LO
    slab(to, x0, x0 + w, lo - 0.16, lo + h + 0.16, -0.17, -0.1, white, 0.02)
    const p = paper(to, w, h + 0.32, x0 + w / 2, lo + h / 2, -0.092)
    p('once', (g) => {
      const at = (k) => h + 0.16 - k * h, col = side < 0 ? 0.03 : w - 0.25
      g.fillStyle = '#e3e6ea'; g.fillRect(col, 0.16, 0.22, h)
      if (from) { g.fillStyle = '#f3b6b3'; g.fillRect(0.03, at(from), w - 0.06, from * h) }
      for (const [k, a, b] of marks) {
        g.fillStyle = INK; if (b) g.fillRect(side < 0 ? 0.03 : w - 0.33, at(k) - 0.009, 0.3, 0.018)
        type(g, 0.21, INK, 'right'); const y = from && k === from ? at(k) - 0.09 : Math.max(0.12, Math.min(h + 0.2, at(k)))
        if (side < 0) { g.fillText(a, 0.63, y); type(g, 0.21, b === 'fallo' ? BAD : INK, 'right'); g.fillText(b, w - 0.03, b === 'fallo' ? at(from / 2) + 0.03 : y) } else { type(g, 0.21, INK, 'right'); g.fillText(a, 0.86, y); type(g, 0.21, INK, 'left'); g.fillText(b, 0.04, y) }
      }
    })
    return x0 + (side < 0 ? 0.14 : w - 0.14)
  }
  const colV = rule(S.one, -1, LO, [[1, '10', '50°'], [0.5, '5', '25°'], [0, '0', '0°']])
  const colI = rule(S.two, -1, LO - DROP, [[1, '20', '50°'], [0.6, '12', '25°'], [0.2, '4', '0°'], [0, '0', 'fallo']], 0.2)
  const colO = rule(S.ao, 1, LO, [[1, '10', '100'], [0.5, '5', '50'], [0, '0', '0 %']])

  // a point with two states: two squares, the one that is true lit
  const states = (to, side) => {
    const x0 = side < 0 ? -1.34 : 0.22, w = 1.1
    slab(to, x0, x0 + w, -3.6, -1.5, -0.17, -0.1, white, 0.02)
    const p = paper(to, w, 2.1, x0 + w / 2, -2.55, -0.092)
    return (on) => p(String(on), (g) => [1, 0].forEach((n, i) => {
      const lit = on === n; g.fillStyle = lit ? (side < 0 ? IN : OUT) : '#e3e6ea'; g.beginPath(); g.roundRect(0.1, 0.12 + i * 0.97, w - 0.2, 0.89, 0.06); g.fill()
      type(g, 0.5, lit ? '#fff' : '#7b828c', 'center'); g.fillText(String(n), w / 2, 0.44 + i * 0.97); type(g, 0.21, lit ? '#fff' : '#7b828c', 'center'); g.fillText(n ? 'cerrado' : 'abierto', w / 2, 0.83 + i * 0.97)
    }))
  }
  const diState = states(S.di, -1), doState = states(S.dout, 1)

  // —— charges that run round a loop: dashes as long as the current is strong
  const X = V(1, 0, 0), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), p = V(), d = V(), size = V()
  const loop = (to, skin, n, pts, r = 0.075) => {
    const path = new THREE.CatmullRomCurve3(pts.map((a) => V(...a)), true, 'centripetal'); path.arcLengthDivisions = 800; const len = path.getLength()
    const beads = many(to, new THREE.CylinderGeometry(r, r, 1, 16).rotateZ(Math.PI / 2), skin, n), heads = many(to, new THREE.SphereGeometry(r, 16, 12), skin, n * 2); let t = 0
    return (dt, k, hole) => { // k: 0 nothing moves, 1 the strongest
      t = (t + dt * k * 1.5 / len) % 1
      for (let i = 0; i < n; i++) {
        const u = (t + i / n) % 1; path.getPointAt(u, p); path.getTangentAt(u, d); q4.setFromUnitVectors(X, d)
        const gone = hole && hole(p)
        const long = k * len / n * 0.7
        size.set(0.001 + long, 1, 1); if (gone) size.setScalar(0); m4.compose(p, q4, size); beads.setMatrixAt(i, m4)
        for (const s of [0, 1]) { m4.makeTranslation(p.x + d.x * long * (s - 0.5), p.y + d.y * long * (s - 0.5), p.z + d.z * long * (s - 0.5)); if (gone) m4.makeScale(0, 0, 0); heads.setMatrixAt(i * 2 + s, m4) }
      }
      heads.instanceMatrix.needsUpdate = beads.instanceMatrix.needsUpdate = true
    }
  }

  // —— a cable of two conductors; the upper one can be cut: its ends fall apart and show their copper
  const cable = (to, skin, x0, x1, top, low, cuttable) => {
    rod(to, 'x', 0.05, x1 - x0, skin, (x0 + x1) / 2, low, 0.06)
    if (!cuttable) { rod(to, 'x', 0.05, x1 - x0, skin, (x0 + x1) / 2, top, 0.06); return () => {} }
    const ends = [[x0, CUT, 1], [x1, CUT, -1]].map(([a, b, way]) => {
      rod(to, 'x', 0.05, Math.abs(b - a) - 0.36, skin, (a + b - way * 0.36) / 2, top, 0.06)
      const g = sub(to); g.position.set(b - way * 0.36, top, 0.06); add(g, new THREE.SphereGeometry(0.05, 14, 10), skin)
      rod(g, 'x', 0.05, 0.36, skin, way * 0.18, 0, 0); const tip = rod(g, 'x', 0.026, 0.14, copper, way * 0.35, 0, 0)
      return { g, way, tip }
    })
    return (k) => ends.forEach(({ g, way, tip }) => { g.rotation.z = way * 0.95 * k * (way > 0 ? -1 : -1); g.rotation.x = 0; tip.visible = k > 0.05; g.scale.x = 1 - 0.18 * k })
  }

  // —— the duct and its two probes, in the same air
  const DX = [-6.05, -4.75], skinAir = []
  slab(S.duct, ...DX, -0.35, 4.35, -0.75, -0.69, zinc); slab(S.duct, DX[0], DX[0] + 0.06, -0.35, 4.35, -0.7, 0.05, zinc); slab(S.duct, DX[1] - 0.06, DX[1], -0.35, 4.35, -0.7, 0.05, zinc)
  for (const y of [-0.3, 4.22]) for (const x of [DX[0] - 0.14, DX[1]]) slab(S.duct, x, x + 0.14, y - 0.05, y + 0.13, -0.8, 0.07, steel, 0.01)
  const AIR = 90, air = many(S.duct, new THREE.CapsuleGeometry(0.035, 0.12, 4, 10), mat('#ffffff', { rough: 0.5 }), AIR)
  const probe = (to, dy, chip) => {
    const g = sub(to), tipSkin = mat('#a3adb8', { rough: 0.4 }), y = 2.92
    g.position.y = dy
    rod(g, 'x', 0.3, 0.07, dark, DX[1] + 0.04, y, -0.22, 40)
    rod(g, 'x', 0.085, 1.0, steel, DX[1] - 0.42, y, -0.22); const t = rod(g, 'x', 0.1, 0.22, tipSkin, DX[1] - 0.99, y, -0.22); add(g, new THREE.SphereGeometry(0.1, 20, 14), tipSkin, DX[1] - 1.1, y, -0.22)
    slab(g, -4.66, -3.68, 2.02, 3.84, -0.5, -0.38, shell, 0.04)
    for (const [a, b, c, e] of [[-4.66, -4.58, 2.02, 3.84], [-3.76, -3.68, 2.02, 3.84], [-4.66, -3.68, 3.76, 3.84], [-4.66, -3.68, 2.02, 2.1]]) slab(g, a, b, c, e, -0.45, -0.08, rim, 0.015)
    slab(g, -4.5, -3.84, 2.2, 3.66, -0.38, -0.33, board, 0.01)
    slab(g, -4.42, -4.12, 2.72, 3.12, -0.33, -0.25, chip, 0.02)
    for (let i = 0; i < 4; i++) for (const x of [-4.46, -4.08]) slab(g, x - 0.03, x + 0.03, 2.77 + i * 0.09, 2.8 + i * 0.09, -0.33, -0.3, tin, 0.005)
    for (const s of [-1, 1]) wire(g, tin, 0.018, [-4.72, y + s * 0.03, -0.22], [-4.5, y + s * 0.06, -0.24], [-4.44, y + s * 0.09, -0.27])
    for (const yy of [HI + 0.06, LO - 0.06]) { slab(g, -4.08, -3.78, yy - 0.15, yy + 0.15, -0.33, 0.0, dark, 0.02); rod(g, 'z', 0.1, 0.05, tin, -3.93, yy, 0.01) }
    return { g, tipSkin }
  }
  const pV = probe(S.one, 0, blue), pI = probe(S.two, -DROP, blue)
  const TOP = HI + 0.06, LOW = LO - 0.06
  for (const y of [TOP, LOW]) { terminal(S.ai, -1, y); terminal(S.ai, -1, y - DROP); terminal(S.ao, 1, y) }
  const cut1 = cable(S.one, blue, -3.85, -2.1, TOP, LOW, true), cut2 = cable(S.two, blue, -3.85, -2.1, TOP - DROP, LOW - DROP, true)
  // numbers clipped on the cables, as in a panel
  const sleeve = (to, y, text) => { slab(to, -3.56, -3.28, y - 0.13, y + 0.13, -0.05, 0.15, white, 0.03); paper(to, 0.24, 0.24, -3.42, y, 0.16)(text, (g, w, h) => { type(g, 0.22, INK, 'center'); g.fillText(text, w / 2, h / 2 + 0.01) }) }
  sleeve(S.one, LOW, '1'); sleeve(S.two, LOW - DROP, '2')

  // —— a voltage: the level between the two conductors, and arrows that ride on it the way the information goes
  const level = (to, c, x0, x1) => {
    const g = sub(to), body = add(g, new THREE.BoxGeometry(x1 - x0, 1, 0.05).translate((x0 + x1) / 2, 0.5, 0), veil(c), 0, LO, 0.17), line = add(g, new THREE.BoxGeometry(x1 - x0, 0.045, 0.07).translate((x0 + x1) / 2, 0, 0), mat(c, { rough: 0.3, glow: 0.3 }), 0, LO, 0.17)
    body.castShadow = body.receiveShadow = line.castShadow = false
    return (k) => { body.scale.y = Math.max(0.001, k * (HI - LO)); body.visible = k > 0.004; line.position.y = LO + k * (HI - LO) }
  }
  const riders = (to, skin, x0, x1) => { const o = many(to, new THREE.ExtrudeGeometry(shape([[-0.08, -0.11], [0.1, 0], [-0.08, 0.11]]), { depth: 0.04, bevelEnabled: false }), skin, 3); let t = 0; return (dt, k, stop = x1) => { t = (t + dt * 0.35) % 1; for (let i = 0; i < 3; i++) { const x = x0 + (x1 - x0) * ((t + i / 3 + 0.12) % 1), on = k > 0.01 && x < stop; o.setMatrixAt(i, on ? m4.makeTranslation(x, LO + k * (HI - LO), 0.2) : m4.makeScale(0, 0, 0)) } o.instanceMatrix.needsUpdate = true } }
  const upV = level(S.one, IN, -3.8, CUT), downV = level(S.one, IN, CUT, colV + 0.1), rideV = riders(S.one, blueOn, -3.7, -1.65)
  const outV = level(S.ao, OUT, colO - 0.1, 3.85), rideO = riders(S.ao, greenOn, 1.65, 3.7)

  // —— a current: one loop through the source, the transmitter and the resistor
  const IX = -1.66, seat = (to, x, y) => { rod(to, 'y', 0.13, 0.5, mat('#d9c9a3', { rough: 0.6 }), x, y, -0.02); for (const [dy, c] of [[-0.14, dark], [0, steel], [0.12, dark]]) rod(to, 'y', 0.135, 0.05, c, x, y + dy, -0.02) }
  const source = (to, x, y) => { rod(to, 'z', 0.21, 0.24, white, x, y, 0.08, 36); paper(to, 0.42, 0.3, x, y, 0.205)('24', (g, w, h) => { type(g, 0.17, INK, 'center'); g.fillText('24 V', w / 2, h / 2) }) }
  const inner = (to, m, x, y0, y1) => { const s = Math.sign(x); wire(to, m, 0.035, [s * 2.03, y1, -0.05], [x + s * 0.1, y1, -0.03], [x, y1 - 0.1, -0.02], [x, (y0 + y1) / 2, -0.02], [x, y0 + 0.1, -0.02], [x + s * 0.1, y0, -0.03], [s * 2.03, y0, -0.05]) }
  inner(S.two, blue, IX, LOW - DROP, TOP - DROP); seat(S.two, IX, 0.32); source(S.two, IX, 0.95)
  const needle = add(S.two, block(0.34, 0.05, 0.06, 0.01), blueOn, colI, LO - DROP, -0.1), column = add(S.two, new THREE.BoxGeometry(0.22, 1, 0.02).translate(0, 0.5, 0), blueOn, colI, LO - DROP, -0.08)
  const ring = (x0, x1, y0, y1, z = 0.08, r = 0.1) => [[x0 + r, y1, z], [(x0 + x1) / 2, y1, z], [x1 - r, y1, z], [x1, y1 - r, z], [x1, (y0 + y1) / 2, z], [x1, y0 + r, z], [x1 - r, y0, z], [(x0 + x1) / 2, y0, z], [x0 + r, y0, z], [x0, y0 + r, z], [x0, (y0 + y1) / 2, z], [x0, y1 - r, z]]
  const back = (pts) => pts.slice().reverse()
  const runI = loop(S.two, blueOn, 24, back(ring(-4.27, IX, LOW - DROP, TOP - DROP)))

  // —— AO: the actuator opened on its valve cut along the pipe
  cable(S.ao, green, 2.1, 3.85, TOP, LOW)
  const A = S.ao, SX = 4.72, VY = 0.72, LIFT = 0.42
  slab(A, 3.68, 5.72, 1.98, 4.1, -0.62, -0.5, shell, 0.05)
  for (const [a, b, c, e] of [[3.68, 3.77, 1.98, 4.1], [5.63, 5.72, 1.98, 4.1], [3.68, 5.72, 4.01, 4.1], [3.68, SX - 0.16, 1.98, 2.07], [SX + 0.16, 5.72, 1.98, 2.07]]) slab(A, a, b, c, e, -0.55, 0.0, rim, 0.015)
  slab(A, 3.84, 4.16, 2.15, 3.95, -0.5, -0.44, board, 0.01); slab(A, 3.9, 4.1, 2.75, 3.1, -0.44, -0.36, green, 0.02)
  for (const y of [TOP, LOW]) { slab(A, 3.82, 4.12, y - 0.15, y + 0.15, -0.44, 0.0, dark, 0.02); rod(A, 'z', 0.1, 0.05, tin, 3.97, y, 0.01) }
  const teeth = (r, n, depth) => { const s = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, rr = i % 4 < 2 ? r : r - 0.06; s[i ? 'lineTo' : 'moveTo'](rr * Math.cos(a), rr * Math.sin(a)) } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }) }
  const wheel = (r, n, x, y, z, m) => { const g = sub(A); g.position.set(x, y, z); add(g, teeth(r, n, 0.09), m); rod(g, 'z', 0.05, 0.16, steel, 0, 0, 0.06); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; if (r > 0.25) rod(g, 'z', r * 0.16, 0.02, dark, r * 0.52 * Math.cos(a), r * 0.52 * Math.sin(a), 0.095) } return g }
  const gear = wheel(0.36, 18, SX + 0.43, 2.78, -0.3, brass), pinion = wheel(0.16, 8, SX + 0.43, 3.28, -0.3, brass)
  rod(A, 'z', 0.33, 0.34, steel, SX + 0.43, 3.55, -0.34, 40); rod(A, 'z', 0.3, 0.02, dark, SX + 0.43, 3.55, -0.165, 40); pinion.position.y = 3.27; pinion.position.z = -0.2
  const stem = sub(A)
  rod(stem, 'y', 0.06, 2.0, steel, SX, 1.9, -0.2); slab(stem, SX - 0.08, SX + 0.06, 2.35, 3.35, -0.27, -0.12, tin, 0.01)
  for (let i = 0; i < 11; i++) slab(stem, SX + 0.04, SX + 0.1, 2.4 + i * 0.085, 2.44 + i * 0.085, -0.27, -0.14, tin, 0.008)
  slab(stem, SX - 0.36, SX - 0.06, 2.56, 2.62, -0.12, -0.05, greenOn, 0.01) // the pointer
  add(stem, new THREE.LatheGeometry([[0, -0.02], [0.2, -0.02], [0.3, 0.06], [0.3, 0.16], [0.14, 0.22], [0.08, 0.3], [0, 0.3]].map((a) => new THREE.Vector2(...a)), 48), green, SX, VY + 0.09, -0.2)
  slab(A, SX - 0.56, SX - 0.3, 2.49, 3.11, -0.34, -0.24, white, 0.01)
  paper(A, 0.26, 0.62, SX - 0.43, 2.8, -0.232)('once', (g) => { for (let i = 0; i <= 4; i++) { g.fillStyle = INK; g.fillRect(0.13, 0.095 + i * LIFT / 4, i % 4 ? 0.07 : 0.12, 0.014) } })
  const WALLS = [[[-1.15, -0.58], [-0.6, -0.58], [-0.42, -0.76], [0.42, -0.76], [0.6, -0.58], [1.15, -0.58], [1.15, -0.42], [0.62, -0.42], [0.42, 0.07], [0.28, 0.07], [0.28, -0.07], [0.34, -0.07], [0.44, -0.4], [0.36, -0.58], [-0.36, -0.58], [-0.56, -0.42], [-1.15, -0.42]],
    [[-1.15, 0.58], [-0.66, 0.58], [-0.5, 1.0], [-0.1, 1.0], [-0.1, 0.84], [-0.38, 0.84], [-0.46, 0.5], [-0.3, 0.07], [-0.28, 0.07], [-0.28, -0.07], [-0.42, -0.07], [-0.62, 0.42], [-1.15, 0.42]],
    [[1.15, 0.58], [0.66, 0.58], [0.5, 1.0], [0.1, 1.0], [0.1, 0.84], [0.38, 0.84], [0.5, 0.42], [1.15, 0.42]]]
  for (const w of WALLS) plate(A, w, -0.68, -0.05, zinc, SX, VY)
  slab(A, SX - 1.15, SX + 1.15, VY - 0.55, VY + 0.55, -0.76, -0.68, shell, 0.01); slab(A, SX - 0.5, SX + 0.5, VY - 0.74, VY + 0.98, -0.77, -0.68, shell, 0.01)
  for (const s of [-1, 1]) { slab(A, SX + s * 1.15 - 0.07, SX + s * 1.15 + 0.07, VY + 0.42, VY + 0.8, -0.7, -0.03, steel, 0.02); slab(A, SX + s * 1.15 - 0.07, SX + s * 1.15 + 0.07, VY - 0.8, VY - 0.42, -0.7, -0.03, steel, 0.02); slab(A, SX + s * 0.3 - 0.04, SX + s * 0.3 + 0.04, VY + 0.98, 2.0, -0.35, -0.15, steel, 0.015) }
  const WATER = 46, water = many(A, new THREE.SphereGeometry(0.06, 14, 10), mat('#ef7d1a', { rough: 0.25 }), WATER)
  const stream = new THREE.CatmullRomCurve3([[-1.3, 0], [-0.85, -0.05], [-0.45, -0.24], [-0.08, -0.22], [0.02, 0], [0.22, 0.16], [0.48, 0.2], [0.85, 0.05], [1.3, 0]].map(([x, y]) => V(SX + x, VY + y, -0.14)), false, 'centripetal')

  // —— DI: a sliding window; the magnet on its sash, the two blades in their glass on the frame
  const W = S.di, WX = [-6.1, -4.3], WY = [-4.2, -0.85], SLIDE = 0.68
  slab(W, WX[0], WX[1], WY[1] - 0.16, WY[1], -0.5, 0.02, white); slab(W, WX[0], WX[1], WY[0], WY[0] + 0.16, -0.5, 0.02, white); slab(W, WX[0], WX[0] + 0.14, WY[0], WY[1], -0.5, 0.02, white); slab(W, WX[1] - 0.14, WX[1], WY[0], WY[1], -0.5, 0.02, white)
  const leaf = (to, x0, x1, z) => { const y0 = WY[0] + 0.17, y1 = WY[1] - 0.17; slab(to, x0, x1, y1 - 0.13, y1, z, z + 0.13, rim, 0.015); slab(to, x0, x1, y0, y0 + 0.13, z, z + 0.13, rim, 0.015); slab(to, x0, x0 + 0.13, y0, y1, z, z + 0.13, rim, 0.015); slab(to, x1 - 0.13, x1, y0, y1, z, z + 0.13, rim, 0.015); const g = add(to, new THREE.BoxGeometry(x1 - x0 - 0.2, y1 - y0 - 0.2, 0.02), glass, (x0 + x1) / 2, (y0 + y1) / 2, z + 0.06); g.castShadow = false }
  leaf(W, WX[0] + 0.14, -5.15, -0.42)
  const sash = sub(W); leaf(sash, -5.25, WX[1] - 0.15, -0.2)
  slab(sash, -5.21, -5.16, -2.75, -2.25, -0.07, 0.03, steel, 0.015)
  slab(sash, WX[1] - 0.28, WX[1] - 0.15, -2.5, -2.08, -0.07, 0.1, dark, 0.02); slab(sash, WX[1] - 0.28, WX[1] - 0.15, -2.92, -2.5, -0.07, 0.1, tin, 0.02) // the two poles of the magnet
  const RX = -3.72, RY = -2.45, TOP2 = -1.5, LOW2 = -3.4
  slab(W, WX[1], RX + 0.42, -3.62, -1.28, -0.5, -0.4, shell, 0.03); slab(W, WX[1], RX + 0.42, -1.36, -1.28, -0.42, 0.1, rim, 0.015); slab(W, WX[1], RX + 0.42, -3.62, -3.54, -0.42, 0.1, rim, 0.015)
  const bulb = add(W, new THREE.CapsuleGeometry(0.3, 1.0, 12, 32), glass, RX, RY, -0.05); bulb.castShadow = false
  const nickel = mat('#c3c7cd', { metal: 0.5, rough: 0.3 }), OFF = C('#aab0b8'), ON = C(IN)
  // each blade springs from its own end of the glass; free, a gap is left between them
  const blades = [1, -1].map((s) => { const g = sub(W); g.position.set(RX + s * 0.1, RY + s * 0.8, 0); slab(g, -0.035, 0.035, s > 0 ? -1.02 : 0, s > 0 ? 0 : 1.02, -0.09, 0.09, nickel, 0.012); return g })
  for (const y of [TOP2, LOW2]) { terminal(S.di, -1, y); terminal(S.dout, 1, y) }
  wire(W, blue, 0.05, [-2.1, TOP2, 0.06], [-2.7, TOP2, 0.06], [RX + 0.3, TOP2, 0.06], [RX + 0.13, TOP2 - 0.05, 0.02], [RX + 0.1, RY + 0.78, 0]); wire(W, blue, 0.05, [-2.1, LOW2, 0.06], [-2.7, LOW2, 0.06], [RX + 0.15, LOW2, 0.06], [RX - 0.07, LOW2 + 0.05, 0.02], [RX - 0.1, RY - 0.78, 0])
  inner(W, blue, IX, LOW2, TOP2); source(W, IX, -2.05); const lamp = mat('#8b9199', { rough: 0.3 }); rod(W, 'z', 0.15, 0.1, lamp, IX, -2.85, 0.02, 32); rod(W, 'z', 0.18, 0.06, tin, IX, -2.85, -0.03, 32)
  const runDI = loop(W, blueOn, 20, back(ring(RX + 0.02, IX, LOW2, TOP2)))

  // —— DO: the module's own contact, then a contactor and its fan
  const O = S.dout, OX = -IX
  wire(O, green, 0.035, [2.03, TOP2, -0.05], [OX + 0.1, TOP2, -0.03], [OX, TOP2 - 0.1, -0.02], [OX, -2.0, -0.02]); wire(O, green, 0.035, [2.03, LOW2, -0.05], [OX + 0.1, LOW2, -0.03], [OX, LOW2 + 0.1, -0.02], [OX, -2.95, -0.02])
  rod(O, 'z', 0.1, 0.16, tin, OX, -2.95, 0.0); rod(O, 'z', 0.1, 0.16, tin, OX, -2.0, -0.02)
  const blade = sub(O); blade.position.set(OX, -2.95, 0.07); slab(blade, -0.05, 0.05, 0, 1.05, -0.03, 0.03, greenOn, 0.015); rod(blade, 'z', 0.06, 0.1, steel, 0, 0, 0.02)
  const K = 3.98
  wire(O, green, 0.05, [2.1, TOP2, 0.06], [2.7, TOP2, 0.06], [3.1, TOP2, 0.06], [3.22, TOP2 - 0.12, 0.06], [3.22, -2.3, 0.06], [3.26, -2.72, 0.06], [3.5, -2.8, 0.02]); wire(O, green, 0.05, [2.1, LOW2, 0.06], [3.1, LOW2, 0.06], [3.3, LOW2 + 0.04, 0.06], [3.5, -3.2, 0.02])
  slab(O, 2.5, 2.98, LOW2 - 0.26, LOW2 + 0.26, -0.2, 0.16, white, 0.04); paper(O, 0.48, 0.3, 2.74, LOW2, 0.17)('24', (g, w, h) => { type(g, 0.2, INK, 'center'); g.fillText('24 V', w / 2, h / 2) })
  slab(O, 3.36, 4.62, -3.72, -1.2, -0.6, -0.5, shell, 0.03); for (const [a, b, c, e] of [[3.36, 3.44, -3.72, -2.1], [4.54, 4.62, -3.72, -2.1], [3.36, 4.62, -3.72, -3.62]]) slab(O, a, b, c, e, -0.52, 0.0, rim, 0.015)
  const E = [[-0.44, 0], [0.44, 0], [0.44, 0.46], [0.28, 0.46], [0.28, 0.15], [0.1, 0.15], [0.1, 0.46], [-0.1, 0.46], [-0.1, 0.15], [-0.28, 0.15], [-0.28, 0.46], [-0.44, 0.46]], T = [[-0.44, 0], [-0.28, 0], [-0.28, 0.12], [-0.1, 0.12], [-0.1, 0], [0.1, 0], [0.1, 0.12], [0.28, 0.12], [0.28, 0], [0.44, 0], [0.44, 0.26], [-0.44, 0.26]]
  plate(O, E, -0.4, -0.06, iron, K, -3.58)
  const coil = mat('#7a5240', { metal: 0.4, rough: 0.4 }); for (let i = 0; i < 5; i++) { const t = add(O, new THREE.TorusGeometry(0.17, 0.034, 10, 32).rotateX(Math.PI / 2), coil, K, -3.38 + i * 0.062, -0.18); t.scale.set(1.12, 1, 1.1) }
  const moving = sub(O); plate(moving, T, -0.4, -0.06, iron, K, -3.1); slab(moving, K - 0.06, K + 0.06, -2.86, -1.9, -0.3, -0.16, greenOn, 0.02); slab(moving, K - 0.34, K + 0.34, -1.99, -1.91, -0.32, -0.14, copper, 0.015); slab(moving, K - 0.1, K + 0.1, -1.9, -1.84, -0.32, -0.14, greenOn, 0.015)
  for (const s of [-1, 1]) { slab(O, K + s * 0.44 - 0.2, K + s * 0.44 + 0.2, -2.16, -2.08, -0.32, -0.14, copper, 0.015); rod(O, 'y', 0.06, 0.06, tin, K + s * 0.28, -2.06, -0.23); rod(moving, 'y', 0.06, 0.05, tin, K + s * 0.28, -2.01, -0.23) }
  const FX = 5.38, FY = -2.62
  slab(O, K - 0.84, K - 0.3, -1.36, -1.06, -0.45, -0.05, white, 0.03); paper(O, 0.52, 0.26, K - 0.57, -1.21, -0.04)('230', (g, w, h) => { type(g, 0.17, INK, 'center'); g.fillText('230 V', w / 2, h / 2) }); wire(O, black, 0.05, [K - 0.58, -1.3, -0.25], [K - 0.58, -1.7, -0.22], [K - 0.58, -2.12, -0.22]); wire(O, black, 0.05, [K + 0.58, -2.12, -0.22], [K + 0.72, -2.0, -0.2], [FX - 0.3, -1.75, -0.3], [FX, -2.0, -0.4])
  slab(O, FX - 0.72, FX + 0.72, FY - 0.72, FY + 0.72, -0.6, -0.5, shell, 0.06); add(O, new THREE.TorusGeometry(0.64, 0.05, 14, 56), rim, FX, FY, -0.4); add(O, new THREE.CircleGeometry(0.62, 48), dark, FX, FY, -0.47)
  const fan = sub(O); fan.position.set(FX, FY, -0.28); rod(fan, 'z', 0.17, 0.22, dark, 0, 0, 0.02, 32)
  const wing = new THREE.Shape(); wing.moveTo(0.1, -0.08); wing.quadraticCurveTo(0.34, -0.26, 0.55, -0.14); wing.quadraticCurveTo(0.6, 0.06, 0.5, 0.15); wing.quadraticCurveTo(0.3, 0.06, 0.1, 0.09)
  const fin = new THREE.ExtrudeGeometry(wing, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }).rotateX(0.4); for (let i = 0; i < 5; i++) add(fan, fin, tin).rotation.z = i * Math.PI * 2 / 5
  for (const s of [0, 1]) { const b = slab(O, -0.66, 0.66, -0.018, 0.018, 0, 0.03, steel, 0.008); b.position.set(FX, FY, -0.05); b.rotation.z = Math.PI / 4 + s * Math.PI / 2 }
  const blur = mat('#c3c7cd', { rough: 0.6, opacity: 0.45 }); blur.depthWrite = false; const disc = add(O, new THREE.RingGeometry(0.17, 0.58, 48), blur, FX, FY, -0.12); disc.castShadow = false
  const runDO = loop(O, greenOn, 22, [[2.1, TOP2, 0.08], [3.0, TOP2, 0.08], [3.18, TOP2 - 0.06, 0.08], [3.22, -2.2, 0.08], [3.26, -2.72, 0.08], [3.5, -2.8, 0.06], [3.6, -3.0, 0.06], [3.5, -3.2, 0.06], [3.3, LOW2 + 0.04, 0.08], [3.0, LOW2, 0.08], [2.1, LOW2, 0.08], [OX + 0.08, LOW2, 0.08], [OX, LOW2 + 0.1, 0.1], [OX, -2.5, 0.1], [OX, TOP2 - 0.1, 0.1], [OX + 0.08, TOP2, 0.08]])

  const c = C('#fff'), heat = (t) => c.copy(COLD).lerp(HEAT, Math.max(0, Math.min(1, t / 50))), fix = (n) => String(Math.round(n * 100) / 100).replace('.', ',')
  const hole2 = (a) => g2 > 0.5 && a.y > TOP - DROP - 0.05 && Math.abs(a.x - CUT) < 0.42, holeDO = (a) => a.x < OX + 0.05 && a.y > -2.9 && a.y < -2.05
  let g1 = 0, g2 = 0, closed = 1, pull = 1, spin = 0, flow = 0, rise = 0
  const near = (a, b, dt, v) => (dt ? a + (b - a) * Math.min(1, dt * v) : b)

  return {
    group,
    tags: {
      air: [-5.4, 4.72, 0], probe: [-4.17, 4.16, 0], v: [-2.9, 4.0, 0.1], ma: [-2.9, 4.0 - DROP, 0.1], rule: [-0.8, 1.95, 0], loss: [-1.6, -0.55, 0], chip: [-4.17, -0.5, 0],
      o: [2.75, 4.0, 0.1], motor: [5.2, 4.4, 0], plug: [5.5, 1.62, 0], di: [-2.75, -1.14, 0.1], reed: [-3.5, -3.92, 0.1], magnet: [-4.55, -0.55, 0.1], lamp: [-1.55, -4.5, 0],
      dout: [2.6, -1.1, 0.1], coil: [3.95, -4.05, 0], fan: [5.3, -1.45, 0], blade: [1.6, -4.55, 0],
      names: [-5.3, 4.45, 0.1], nW: [-5.2, -0.58, 0.1], nValve: [4.72, -0.42, 0.1], nFan: [5.3, -1.5, 0.1], nV: [-2.9, 4.0, 0.1], nI: [-2.9, 4.0 - DROP, 0.1], nO: [2.75, 4.0, 0.1], nDI: [-2.75, -1.14, 0.1], nDO: [2.75, -1.14, 0.1],
    },
    update: (dt, { st = 0, t = 21, v = 60, s = 1, c: cut = 0 }) => {
      const at = Math.round(st), all = at === 0 || at === 7
      S.ai.visible = all || at < 4
      S.one.visible = all || at === 1 || at === 3; S.two.visible = all || at === 2 || at === 3; S.duct.visible = all || at < 4; S.ao.visible = all || at === 4; S.di.visible = all || at === 5; S.dout.visible = all || at === 6
      lids[0].visible = !S.one.visible; lids[1].visible = !S.two.visible
      t = Math.abs(t - Math.round(t)) < 0.05 ? Math.round(t) : t; v = Math.abs(v - Math.round(v)) < 0.05 ? Math.round(v) : v
      g1 = near(g1, Math.abs(cut - 1) < 0.03 ? 1 : 0, dt, 9); g2 = near(g2, Math.abs(cut - 2) < 0.03 ? 1 : 0, dt, 9)

      // inputs: the air, the two probes, the two languages
      heat(t); pV.tipSkin.color.copy(c); pI.tipSkin.color.copy(c); flow = (flow + dt * 0.16) % 1
      for (let i = 0; i < AIR; i++) { const x = DX[0] + 0.14 + (i * 0.6180339 % 1) * 1.02, z = -0.6 + (i * 0.7548776 % 1) * 0.55, y = -0.3 + ((i * 0.5698402 + flow) % 1) * 4.55; air.setMatrixAt(i, m4.makeTranslation(x, y, z)); air.setColorAt(i, c) }
      air.instanceMatrix.needsUpdate = air.instanceColor.needsUpdate = true
      const volts = t / 5, ma = 4 + t * 0.32, seen = volts * (1 - g1), flowing = g2 > 0.5 ? 0 : ma
      cut1(g1); cut2(g2); upV(volts / 10); downV(seen / 10); rideV(dt, volts / 10, g1 > 0.5 ? CUT - 0.1 : 9)
      runI(dt, flowing / 20, hole2); const h = near(rise, flowing / 20, dt, 9); rise = h; needle.position.y = LO - DROP + h * (HI - LO) - 0.025 + 0.025; column.scale.y = Math.max(0.001, h * (HI - LO))
      show.v(`${Math.round(seen * 5)} °C`); show.ma(g2 > 0.5 ? 'fallo' : `${Math.round(t)} °C`, g2 > 0.5)

      // the order in volts, and the stem that follows it
      outV(v / 100); rideO(dt, v / 100); show.ao(`${Math.round(v)} %`)
      const up = LIFT * v / 100; stem.position.y = up; gear.rotation.z = up / 0.33; pinion.rotation.z = -up / 0.14
      for (let i = 0; i < WATER; i++) { const on = (i * 0.6180339 % 1) < v / 100; if (on) { stream.getPoint((i / WATER + flow * 2 * Math.ceil(1)) % 1, p); p.y += Math.sin(i * 2.4) * 0.12 * Math.min(1, Math.abs(p.x - SX) / 0.5); p.z += Math.cos(i * 2.4) * 0.05; m4.makeTranslation(p.x, p.y, p.z) } else m4.makeScale(0, 0, 0); water.setMatrixAt(i, m4) }
      water.instanceMatrix.needsUpdate = true

      // the window: the blades snap when the magnet is near enough
      sash.position.x = -SLIDE * (1 - s); const shut = s > 0.8
      closed = near(closed, shut ? 1 : 0, dt, 25); blades.forEach((b) => { b.rotation.z = -0.065 * closed }); nickel.color.lerpColors(OFF, ON, closed); nickel.emissive.copy(ON); nickel.emissiveIntensity = 0.35 * closed
      runDI(dt, shut ? 0.55 : 0, (a) => a.x < RX + 0.25 && Math.abs(a.y - RY) < 0.84); diState(shut ? 1 : 0); show.di(shut ? '1' : '0')
      lamp.color.set(shut ? IN : '#8b9199'); lamp.emissive.set(shut ? IN : '#000'); lamp.emissiveIntensity = 0.7

      // the module's contact, then the magnet, then the fan
      const order = s > 0.5; blade.rotation.z = 0.5 * (1 - Math.min(1, s * 1.02)); pull = near(pull, order && s > 0.9 ? 1 : 0, dt, 22)
      moving.position.y = 0.16 * (1 - pull); runDO(dt, s > 0.95 ? 0.55 : 0, s > 0.95 ? null : holeDO); doState(order ? 1 : 0); show.dout(order ? '1' : '0')
      spin = near(spin, pull > 0.9 ? 1 : 0, dt, 2); fan.rotation.z -= spin * dt * 11; blur.opacity = 0.5 * spin; disc.visible = spin > 0.05
    },
  }
}
