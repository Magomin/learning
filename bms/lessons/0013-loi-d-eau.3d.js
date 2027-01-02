// A house cut open that travels from the frost (left, −9 °C) to the spring (right, 15 °C) under a ruler: the heating curve. y is up, z comes towards the reader.
// A glass tube rises from the supply pipe of the house; the ruler crosses it where the setpoint ring stands, and the water climbs up to the ring: height IS water temperature.
// The ruler turns on its hinge (slope) at 15 °C and 35 °C, and its bracket climbs a screw (parallel shift). The five people on the path say how the room feels with each weather; a green peg is the water this building needs there,
// a red or blue bar what it gets too much or too little.
// Parts and places come from public documents: outside sensor on the north wall, away from the window and from the eaves (Siemens QAC2, Danfoss ECL Comfort), supply sensor just after the mixing point (Danfoss),
// rotary mixing valve whose sector covers the boiler's port or the return's (ESBE VRG130), boiler > valve > pump > radiator.
// The figures are water() and room() of the lesson's .js. Simplified: one radiator for the building; boiler at 90 °C; the radiator gives back water 18 °C cooler at −9 °C, less in proportion when it is milder;
// the valve is drawn several times too big; the wait of the water behind its setpoint lasts seconds instead of minutes.
// Orange, paler when cooler, is the water and its curve; green a room at 20 °C; red too hot; blue too cold.
export const view = { az: 0.16, el: 0.13, size: [10.1, 8.15], target: [0.05, 2.7, 0] }

const xT = (t) => (t - 3) * 0.2, yT = (t) => 3.05 + (t - 35) * 0.05 // outside temperature across, water temperature up
const SX = Math.tan(view.az), SY = Math.tan(view.el) / Math.cos(view.az) // what a thing behind or in front must be moved by to fall in line with the ruler, seen from the front
const PIPE = 1.42, LOW = 0.27, ZP = -0.4 // the supply and return lines, and their depth
const VX = 0.98, PX = 0.5, BX = 1.56, RL = -1.82, RR = -0.82 // valve, pump, boiler, radiator
const DROPS = 150, FLAKES = 150

export const build = ({ THREE, mat, mesh, block }) => {
  const { water, room, fine, OUT } = window.SCENE.machine
  const group = new THREE.Group(), world = new THREE.Group(), house = new THREE.Group(); group.add(world, house)
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), rnd = (i, k) => (i * k + 0.137) % 1, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
  const add = (g, m, x = 0, y = 0, z = 0, to = house) => { const o = mesh(g, m, x, y, z); to.add(o); return o }
  const slab = (x0, x1, y0, y1, z0, z1, m, to = house, soft = 0.015) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), m, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  const rod = (axis, r, len, m, x, y, z, to = house, sides = 28) => { const g = new THREE.CylinderGeometry(r, r, len, sides); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return add(g, m, x, y, z, to) }
  const many = (g, m, n, to) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; to.add(o); return o }
  const plate = (pts, z0, z1, m, to = house) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return add(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), m, 0, 0, z0, to) }
  const printed = (w, h, k, paint) => { // a drawing glued on a part, k pixels per unit
    const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); paint(g)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); m.receiveShadow = true; return m
  }
  const route = (pts, bend = 0.12) => { // straight runs and rounded corners
    const p = pts.map((q) => V(...q)), path = new THREE.CurvePath(); let from = p[0]
    for (let i = 1; i < p.length - 1; i++) {
      const a0 = p[i].distanceTo(p[i - 1]), b0 = p[i].distanceTo(p[i + 1]), r = Math.min(bend, a0 / 2, b0 / 2), a = p[i].clone().lerp(p[i - 1], r / a0), b = p[i].clone().lerp(p[i + 1], r / b0)
      path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, p[i], b)); from = b
    }
    path.add(new THREE.LineCurve3(from, p[p.length - 1])); return path
  }
  const m4 = new THREE.Matrix4(), o3 = new THREE.Object3D()
  const steel = mat('#565b64', { metal: 0.7, rough: 0.3 }), alu = mat('#b9bec6', { metal: 0.55, rough: 0.35 }), dark = mat('#3a3e45', { rough: 0.55 }), white = mat('#eef0f2', { rough: 0.5 }), brass = mat('#c09a4c', { metal: 0.75, rough: 0.3 })
  const cut = mat('#a9adb4', { rough: 0.9 }), wool = mat('#e7d8a8', { rough: 1 }), wood = mat('#d3b083', { rough: 0.7 }), tile = mat('#8f5f4d', { rough: 0.85 }), snow = mat('#ffffff', { rough: 0.9 }), orange = mat('#e8641f', { rough: 0.35, metal: 0.05 })
  const glass = mat('#cfe0ea', { rough: 0.06, opacity: 0.3 }); glass.depthWrite = false

  // —— the colours: the water, the comfort
  const TEPID = C('#f8dcae'), HOT = C('#e2571a'), GREEN = C('#2e8b4a'), RED = C('#c4242a'), BLUE = C('#2563c9')
  const tint = (t, out) => out.copy(TEPID).lerp(HOT, clamp((t - 25) / 55) ** 0.85)
  const feel = (t, out) => { const d = t - 20; return out.copy(GREEN).lerp(d > 0 ? RED : BLUE, clamp((Math.abs(d) - 0.5) / 0.35)) }

  // —— the country: sky, snow on the left, grass on the right, a path in front
  const SKY = -1.9, W0 = -4.85, W1 = 4.95
  const sky = printed(W1 - W0, 6.9, 110, (g) => {
    const s = g.createLinearGradient(0, 0, W1 - W0, 1.5); s.addColorStop(0, '#cdd3da'); s.addColorStop(0.5, '#e3e7ea'); s.addColorStop(1, '#f7efdc'); g.fillStyle = s; g.fillRect(0, 0, 12, 8)
    const hill = (c, y, a) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 6.9); for (let x = 0; x <= 10; x += 0.1) g.lineTo(x, y - a * Math.sin(x * 1.1 + y) - a * 0.5 * Math.sin(x * 2.3)); g.lineTo(10, 6.9); g.fill() }
    const ground = (a, b, c) => { const l = g.createLinearGradient(0, 0, W1 - W0, 0); l.addColorStop(0.2, a); l.addColorStop(0.55, b); l.addColorStop(0.9, c); return l }
    hill(ground('#dde2e8', '#cfd6cd', '#c3d3b2'), 5.35, 0.22); hill(ground('#edf0f3', '#d6ddcf', '#b3c99b'), 5.95, 0.16)
    g.strokeStyle = '#a9aeb5'; g.lineWidth = 0.016; g.fillStyle = '#4a4e55'; g.font = '400 0.27px Geist, sans-serif'; g.textBaseline = 'middle'
    for (const t of [40, 60, 80]) { const y = 6.9 - yT(t) - SKY * SY; g.setLineDash([0.07, 0.07]); g.beginPath(); g.moveTo(0.95, y); g.lineTo(W1 - W0, y); g.stroke(); g.fillText(`${t} °C`, 0.17, y) }
  })
  sky.receiveShadow = false; sky.position.set((W0 + W1) / 2 + SKY * SX, 3.45, SKY); world.add(sky)
  const meadow = (w, d, c) => printed(w, d, 60, (g) => { const l = g.createLinearGradient(0, 0, w, 0); c.forEach((x, i) => l.addColorStop(0.18 + 0.7 * i / (c.length - 1), x)); g.fillStyle = l; g.fillRect(0, 0, w, d) })
  const earth = mat('#9b8d7c', { rough: 1 }), FR = 0.95, END = 1.75
  const lay = (w, d, c, x, y, z, flat) => { const m = meadow(w, d, c); if (flat) m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); world.add(m) }
  slab(W0, W1, -0.5, -0.01, SKY, FR, earth, world); lay(W1 - W0, FR - SKY, ['#fbfcfd', '#e9ece4', '#b9cf9d', '#a6c487'], (W0 + W1) / 2, 0, (FR + SKY) / 2, true); lay(W1 - W0, 0.5, ['#eceff2', '#d4d8cb', '#a3ba87', '#93b075'], (W0 + W1) / 2, -0.25, FR + 0.02)
  slab(W0, W1, -1.1, -0.51, SKY, END, earth, world); lay(W1 - W0, END - FR, ['#eef1f4', '#ddd9cf', '#d5cbb6', '#d5cbb6'], (W0 + W1) / 2, -0.5, (END + FR) / 2, true)
  const PATH = 1.35, label = printed(W1 - W0, 0.58, 110, (g) => {
    g.fillStyle = '#fbfbf9'; g.fillRect(0, 0, 12, 1); g.fillStyle = '#33363c'; g.font = '500 0.31px Geist, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    for (const t of OUT) g.fillText(`${t} °C`.replace('-', '−'), xT(t) + END * SX - W0, 0.31)
  })
  label.position.set((W0 + W1) / 2, -0.8, END + 0.02); world.add(label)
  // firs under snow on the left, round trees on the right
  const fir = many(new THREE.ConeGeometry(1, 1, 18), mat('#5d7a66', { rough: 0.9 }), 21, world), cap = many(new THREE.ConeGeometry(1, 1, 18), snow, 21, world), trunks = many(new THREE.CylinderGeometry(0.05, 0.065, 1, 10), mat('#7b6350', { rough: 0.9 }), 13, world), crowns = many(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshStandardMaterial({ roughness: 0.9 }), 18, world)
  const put = (m, i, x, y, z, sx, sy = sx, sz = sx) => { o3.position.set(x, y, z); o3.rotation.set(0, 0, 0); o3.scale.set(sx, sy, sz); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix) }
  ;[[-4.5, 1], [-3.75, 1.25], [-3.05, 0.9], [-2.3, 1.15], [-1.5, 0.85], [-0.75, 1.05], [0.05, 0.8]].forEach(([x, s], n) => { const z = -1.35 - 0.3 * (n % 2), frost = clamp(1 - (x + 2.2) / 2.4); put(trunks, n, x, 0.15, z, 1, 0.3, 1); for (let k = 0; k < 3; k++) { const r = (0.42 - k * 0.11) * s, y = (0.45 + k * 0.33) * s; put(fir, n * 3 + k, x, y, z, r, 0.5 * s, r); put(cap, n * 3 + k, x, y + 0.11 * s, z, r * 0.78 * frost + 1e-4, 0.4 * s * frost + 1e-4, r * 0.78 * frost + 1e-4) } })
  ;[[1.1, 0.8], [1.95, 1.05], [2.75, 0.85], [3.4, 1.1], [4.05, 0.85], [4.6, 1.1]].forEach(([x, s], n) => { const z = -1.3 - 0.3 * (n % 2), c = C('#b9b98a').lerp(C('#7fae63'), clamp(x / 3)); put(trunks, 7 + n, x, 0.35 * s, z, 1.2, 0.7 * s, 1.2); [[-0.17, 0.85, 0.27], [0.19, 0.9, 0.26], [0, 1.12, 0.29]].forEach(([dx, y, r], k) => { put(crowns, n * 3 + k, x + dx * s, y * s, z, r * s); crowns.setColorAt(n * 3 + k, c) }) })
  const sun = add(new THREE.SphereGeometry(0.34, 32, 20), mat('#ffcf4a', { glow: 0.75, rough: 0.6 }), 4.05, 5.75, -1.5, world); sun.castShadow = false
  const puffs = many(new THREE.SphereGeometry(1, 20, 14), mat('#f4f6f8', { rough: 1 }), 8, world); puffs.castShadow = false
  ;[[-4.3, 6.0, 0.24], [-3.98, 6.14, 0.33], [-3.6, 6.02, 0.26], [-3.3, 5.96, 0.16], [-1.75, 6.2, 0.17], [-1.5, 6.28, 0.23], [-1.22, 6.2, 0.16], [-1.0, 6.17, 0.1]].forEach(([x, y, r], i) => put(puffs, i, x, y, -1.5, r, r * 0.8, r * 0.6))
  const flakes = many(new THREE.SphereGeometry(0.028, 8, 6), snow, FLAKES, world); flakes.castShadow = false
  const fall = Array.from({ length: FLAKES }, (_, i) => ({ x: W0 + 0.05 + rnd(i, 0.61803398875) ** 1.5 * 4.6, s: rnd(i, 0.7548776662), z: -1.6 + rnd(i, 0.569840291) * 2.4, v: 0.5 + rnd(i, 0.4142) * 0.5 }))

  // —— the five people on the path, one for each weather
  const bodyShape = new THREE.CapsuleGeometry(0.115, 0.2, 6, 20), headShape = new THREE.SphereGeometry(0.1, 22, 16)
  const people = OUT.map((t) => { const skin = mat('#2e8b4a', { rough: 0.5 }), g = new THREE.Group(), x = xT(t) + PATH * SX; add(bodyShape, skin, 0, 0.22, 0, g); add(headShape, skin, 0, 0.53, 0, g); g.position.set(x, -0.5, PATH); world.add(g); return { g, skin, x, t } })

  // —— the ruler on its hinge, the bracket that carries it and the screw it climbs
  const POST = 4.72, AX = xT(15), ZR = -0.14, long = AX - xT(-9) + 0.45
  rod('y', 0.07, 6.5, alu, POST, 3.25, ZR - 0.1, world); slab(POST - 0.22, POST + 0.22, 0, 0.1, ZR - 0.32, ZR + 0.12, steel, world)
  const thread = many(new THREE.TorusGeometry(0.073, 0.014, 6, 24).rotateX(Math.PI / 2 - 0.1), steel, 52, world); for (let i = 0; i < 52; i++) thread.setMatrixAt(i, m4.makeTranslation(POST, 2.2 + i * 0.08, ZR - 0.1))
  const arm = new THREE.Group(); world.add(arm)
  slab(AX - 0.05, POST - 0.1, -0.055, 0.055, ZR - 0.24, ZR - 0.14, steel, arm); rod('y', 0.16, 0.2, steel, POST, 0, ZR - 0.1, arm, 6); rod('y', 0.25, 0.09, orange, POST, 0.16, ZR - 0.1, arm, 40)
  // the protractor: a tick for 1.0, 1.4 and 1.9
  const fan = new THREE.Shape(), lean = (s) => Math.atan(s * 0.25); fan.absarc(0, 0, 1.25, Math.PI - lean(2.35), Math.PI - lean(0.75)); fan.absarc(0, 0, 1.02, Math.PI - lean(0.75), Math.PI - lean(2.35), true); fan.closePath()
  add(new THREE.ExtrudeGeometry(fan, { depth: 0.03, bevelEnabled: false, curveSegments: 20 }), mat('#c3c9d1', { metal: 0.3, rough: 0.5 }), AX, 0, ZR - 0.13, arm)
  for (const s of [1, 1.2, 1.4, 1.6, 1.8, 2, 2.2]) { const a = Math.PI - lean(s), t = add(new THREE.BoxGeometry(0.1, 0.014, 0.01), dark, AX + 1.18 * Math.cos(a), 1.18 * Math.sin(a), ZR - 0.09, arm); t.rotation.z = a }
  const rule = (m, thick, z) => { const g = new THREE.Group(), bar = add(block(1, 1, thick, 0.02), m, -0.5, 0, z, g); world.add(g); return { g, bar } }
  const curveSkin = mat('#e8641f', { rough: 0.35 }), ruler = rule(curveSkin, 0.09, ZR - 0.05), before = rule(mat('#9a9ea6', { rough: 0.6 }), 0.05, ZR - 0.1)
  const pin = rod('z', 0.1, 0.2, steel, AX, 0, ZR, arm, 32); rod('z', 0.045, 0.02, alu, AX, 0, ZR + 0.11, arm); pin.castShadow = false
  const lie = (r, slope, shift, half) => { // from one end to the other, whatever the slope
    const y1 = yT(water(15, slope, shift)), dy = yT(water(-9, slope, shift)) - y1, dx = AX - xT(-9), l = Math.hypot(dx, dy); r.g.position.set(AX, y1, 0); r.g.rotation.z = -Math.atan2(dy, dx); r.bar.scale.set(l + 0.4, half, 1); r.bar.position.x = -(l + 0.4) / 2
  }
  // the pegs: what the building needs; and the bar of what it gets too much or too little
  const greenSkin = mat('#2e8b4a', { rough: 0.4 }), pegs = OUT.map((t) => {
    const g = new THREE.Group(), skin = mat('#c4242a', { rough: 0.5 }), ring = add(new THREE.TorusGeometry(0.13, 0.045, 14, 32), greenSkin, 0, 0, 0, g); ring.castShadow = false; g.position.set(xT(t) + 0.02, 0, ZR + 0.06); world.add(g)
    const bar = add(block(0.11, 1, 0.05, 0.01), skin, xT(t) + 0.02, 0, ZR + 0.03, world); bar.castShadow = false; return { g, bar, skin, t }
  })

  // —— the house: footing, back wall, two cut walls, partition, gable roof
  const L = -2.15, R = 2.08, B = -0.95, F = 0.62, EAVE = 1.78, APEX = 2.62, MID = (L + R) / 2
  slab(L - 0.06, R + 0.06, 0, 0.1, B, F + 0.04, cut); slab(L + 0.1, -0.02, 0.1, 0.13, B, F, wood)
  const paint = mat('#f2eee6', { rough: 0.95 })
  slab(L + 0.1, -0.02, 0.13, EAVE - 0.06, B - 0.08, B, paint); slab(0.03, R - 0.1, 0.1, EAVE - 0.06, B - 0.08, B, mat('#dfe2e6', { rough: 0.95 }))
  for (const [x0, x1, m] of [[L, L + 0.04, cut], [L + 0.04, L + 0.08, wool], [L + 0.08, L + 0.13, white], [R - 0.13, R - 0.08, white], [R - 0.08, R - 0.04, wool], [R - 0.04, R, cut], [-0.06, 0, cut]]) slab(x0, x1, 0.1, EAVE, B, x0 === -0.06 ? F - 0.25 : F, m, house, 0.004)
  slab(L, R, EAVE - 0.06, EAVE + 0.02, B, F, cut); slab(L + 0.14, R - 0.14, EAVE + 0.02, EAVE + 0.1, B, F - 0.02, wool)
  plate([[L, EAVE], [R, EAVE], [MID, APEX - 0.06]], B - 0.06, B, mat('#cfc7ba', { rough: 0.95 }))
  const pitch = Math.atan2(APEX - EAVE, MID - L), slope = Math.hypot(APEX - EAVE, MID - L) + 0.26, snowCap = []
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(MID, APEX, 0); g.rotation.z = -s * pitch; house.add(g)
    const lay2 = (y0, y1, m, back = B - 0.1, front = F + 0.06) => { const b = slab(0, slope, y0, y1, back, front, m, g, 0.008); if (s < 0) b.position.x = -slope / 2; return b }
    lay2(-0.07, 0, wood); lay2(0, 0.05, tile); snowCap.push(lay2(0.05, 0.14, snow, B - 0.06, F + 0.03))
  }
  // window on the back wall, its sill; the radiator under it
  slab(-1.72, -0.92, 0.86, 1.52, B, B + 0.05, white); for (const x of [-1.67, -1.3]) slab(x, x + 0.33, 0.91, 1.47, B + 0.03, B + 0.06, mat('#b9d3e4', { rough: 0.2 }), house, 0.005); slab(-1.78, -0.86, 0.82, 0.87, B, B + 0.13, white)
  const warm = mat('#eef0f2', { rough: 0.4 }), RB = 0.24, RT = 0.74, RZ = -0.66
  slab(RL, RR, RB, RT, RZ, RZ + 0.05, warm, house, 0.02); slab(RL, RR, RB, RT, RZ - 0.16, RZ - 0.11, warm, house, 0.02); for (const y of [RB + 0.05, RT - 0.05]) rod('x', 0.035, RR - RL - 0.06, warm, (RL + RR) / 2, y, RZ + 0.06)
  const ribs = many(new THREE.CapsuleGeometry(0.026, RT - RB - 0.16, 4, 12), warm, 13, house); for (let i = 0; i < 13; i++) ribs.setMatrixAt(i, m4.makeTranslation(RL + 0.07 + i * (RR - RL - 0.14) / 12, (RB + RT) / 2, RZ + 0.065))
  // who lives there, in an armchair-free corner: standing, so that he is seen
  const skin = mat('#2e8b4a', { rough: 0.5 }), dweller = new THREE.Group(); dweller.position.set(-0.42, 0.13, 0.1); house.add(dweller); add(new THREE.CapsuleGeometry(0.17, 0.36, 8, 24), skin, 0, 0.35, 0, dweller); add(new THREE.SphereGeometry(0.15, 28, 20), skin, 0, 0.87, 0, dweller)
  const mug = add(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 20), white, -0.2, 0.5, 0.1, dweller); mug.castShadow = false

  // —— the boiler, its door taken off: burner, flame, the coils above it, the flue
  const B0 = 1.24, B1 = 1.9, soot = mat('#57504c', { rough: 0.8 }), coat = mat('#e9ecef', { rough: 0.45 })
  slab(B0, B1, 0.16, 1.2, B + 0.06, B + 0.12, coat); for (const [x0, x1] of [[B0, B0 + 0.05], [B1 - 0.05, B1]]) slab(x0, x1, 0.16, 1.2, B + 0.06, 0.05, coat); slab(B0, B1, 1.14, 1.2, B + 0.06, 0.05, coat); slab(B0, B1, 0.1, 0.18, B + 0.06, 0.05, steel); slab(B0 + 0.05, B1 - 0.05, 0.18, 1.14, B + 0.12, B + 0.15, soot)
  const coils = many(new THREE.CapsuleGeometry(0.042, B1 - B0 - 0.26, 6, 14).rotateZ(Math.PI / 2), mat('#b87445', { metal: 0.7, rough: 0.35 }), 8, house); for (let i = 0; i < 8; i++) coils.setMatrixAt(i, m4.makeTranslation(BX + (i % 2 ? 0.02 : -0.02), 0.72 + Math.floor(i / 2) * 0.11, i % 2 ? -0.3 : -0.1))
  rod('x', 0.045, B1 - B0 - 0.14, steel, BX, 0.3, -0.16)
  const flameShape = new THREE.LatheGeometry([[0, 0], [0.6, 0.05], [0.95, 0.22], [1, 0.38], [0.66, 0.66], [0.26, 0.88], [0, 1]].map(([a, b]) => new THREE.Vector2(a * 0.055, b * 0.3)), 18)
  const flames = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); g.position.set(B0 + 0.15 + i * 0.12, 0.34, -0.16); add(flameShape, mat('#ffb52e', { glow: 0.95 }), 0, 0, 0, g).castShadow = false; house.add(g); return g })
  const top = (x) => APEX - Math.abs(x - MID) * Math.tan(pitch); rod('y', 0.1, 1.45, alu, B1 - 0.17, 1.9, -0.7); rod('y', 0.14, 0.05, steel, B1 - 0.17, 2.63, -0.7); rod('y', 0.13, 0.06, steel, B1 - 0.17, top(B1 - 0.17) + 0.06, -0.7)

  // —— the pipes, of glass, each in the colour of its water
  const body = () => { const m = new THREE.MeshStandardMaterial({ roughness: 0.3, transparent: true, opacity: 0.5 }); m.depthWrite = false; return m }, wet = { hot: body(), mix: body(), back: body() }, PR = 0.062
  const pipe = (pts, w) => { const path = route(pts), n = Math.ceil(path.getLength() * 22), a = add(new THREE.TubeGeometry(path, n, PR, 16), w), b = add(new THREE.TubeGeometry(path, n, PR + 0.018, 16), glass); a.castShadow = b.castShadow = a.receiveShadow = b.receiveShadow = false; a.renderOrder = 1; b.renderOrder = 2 }
  const ring = (axis, x, y, z = ZP, r = PR + 0.04) => rod(axis, r, 0.05, brass, x, y, z)
  const supply = [[VX - 0.2, PIPE, ZP], [-0.3, PIPE, ZP], [-0.3, RT - 0.05, ZP], [-0.55, RT - 0.05, RZ + 0.06], [RR - 0.02, RT - 0.05, RZ + 0.06]], back = [[RR - 0.02, RB + 0.05, RZ + 0.06], [-0.55, RB + 0.05, RZ + 0.06], [-0.42, LOW, ZP], [BX - 0.24, LOW, ZP]]
  pipe([[BX, 1.2, ZP], [BX, PIPE, ZP], [VX + 0.2, PIPE, ZP]], wet.hot); pipe(supply, wet.mix); pipe([...back.slice(0, 3), [B0 + 0.02, LOW, ZP]], wet.back); pipe([[VX, LOW, ZP], [VX, PIPE - 0.2, ZP]], wet.back)
  for (const [a, x, y, z] of [['y', BX, 1.23], ['x', B0 - 0.01, LOW], ['x', RR + 0.03, RT - 0.05, RZ + 0.06], ['x', RR + 0.03, RB + 0.05, RZ + 0.06], ['x', 0.04, PIPE], ['x', VX - 0.25, PIPE], ['x', VX + 0.25, PIPE], ['y', VX, PIPE - 0.25]]) ring(a, x, y, z ?? ZP)

  // —— the mixing valve: a brass body cut open and the sector that covers the boiler's port or the return's; its actuator turns the same shaft from behind
  const valve = new THREE.Group(); valve.position.set(VX, PIPE, ZP + 0.02); valve.scale.set(-0.42, 0.42, 0.42); house.add(valve)
  const WR = 0.5, HP = 0.29, port = Math.asin(HP / WR)
  const arc = (r, r0, a, b, deep) => { const s = new THREE.Shape(); s.absarc(0, 0, r, a, b); s.absarc(0, 0, r0, b, a, true); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 30 }) }
  for (const [a, b] of [[port, Math.PI - port], [Math.PI + port, Math.PI * 1.5 - port], [Math.PI * 1.5 + port, Math.PI * 2 - port]]) add(arc(0.64, WR, a, b, 0.6), brass, 0, 0, -0.36, valve)
  rod('z', 0.64, 0.08, brass, 0, 0, -0.38, valve, 56); rod('z', WR, 0.02, white, 0, 0, -0.33, valve, 56)
  const sector = new THREE.Group(); valve.add(sector); add(arc(0.485, 0.37, -port - 0.06, port + 0.06, 0.54), steel, 0, 0, -0.32, sector); add(block(0.34, 0.1, 0.06, 0.015), steel, 0.2, 0, -0.32, sector); rod('z', 0.08, 0.5, steel, 0, 0, -0.06, sector)
  slab(-0.45, 0.45, -0.3, 0.78, -1.15, -0.5, dark, valve, 0.07)
  // the pump, the supply sensor and the tube of glass that shows its reading
  rod('z', 0.15, 0.2, steel, PX, PIPE, ZP, house, 40); rod('z', 0.115, 0.14, dark, PX, PIPE, ZP + 0.15, house, 40); rod('z', 0.05, 0.02, alu, PX, PIPE, ZP + 0.23)
  const TOPY = yT(99), tube = TOPY - PIPE, drop = -ZP // the tube leaves the pipe, comes forward and rises under the ruler
  const stand = new THREE.Group(); house.add(stand)
  const liquidSkin = mat('#e8641f', { rough: 0.25 }), liquid = add(new THREE.CylinderGeometry(0.075, 0.075, 1, 24).translate(0, 0.5, 0), liquidSkin, 0.02, PIPE, 0.02, stand); add(new THREE.SphereGeometry(0.15, 28, 20), liquidSkin, 0.02, PIPE, 0.02, stand)
  rod('z', 0.05, drop, brass, 0.02, PIPE, ZP / 2, stand)
  const shell = add(new THREE.CylinderGeometry(0.115, 0.115, tube, 28), glass, 0.02, PIPE + tube / 2, 0.02, stand); shell.castShadow = shell.receiveShadow = false; shell.renderOrder = 3; rod('y', 0.13, 0.06, alu, 0.02, TOPY, 0.02, stand)
  const marks = many(new THREE.BoxGeometry(0.1, 0.012, 0.01), dark, 14, stand); for (let i = 0; i < 14; i++) marks.setMatrixAt(i, m4.makeScale(i % 2 ? 0.6 : 1, 1, 1).setPosition(0.02, yT(30 + i * 5), 0.14))
  const bead = new THREE.Group(); house.add(bead); add(new THREE.TorusGeometry(0.155, 0.045, 16, 40).rotateX(Math.PI / 2), orange, 0.02, 0, 0.02, bead); add(block(0.2, 0.2, 0.12, 0.03), orange, 0.02, 0, ZR - 0.07, bead)

  // —— what it reads and what it commands: the sensor on the north wall, the controller, the wires
  const SY0 = 1.28; slab(L - 0.13, L, SY0 - 0.14, SY0 + 0.14, 0.22, 0.48, white, house, 0.03); slab(L - 0.16, L, SY0 + 0.13, SY0 + 0.17, 0.19, 0.51, alu, house, 0.01)
  slab(0.18, 0.72, 0.62, 1.06, B, B + 0.14, white, house, 0.03)
  const screen = printed(0.4, 0.26, 260, (g) => { g.fillStyle = '#2b2f35'; g.fillRect(0, 0, 1, 1); g.strokeStyle = '#8a9099'; g.lineWidth = 0.01; g.beginPath(); g.moveTo(0.05, 0.03); g.lineTo(0.05, 0.22); g.lineTo(0.37, 0.22); g.stroke(); g.strokeStyle = '#ff8a3c'; g.lineWidth = 0.022; g.beginPath(); g.moveTo(0.07, 0.06); g.lineTo(0.35, 0.18); g.stroke() }); screen.position.set(0.45, 0.88, B + 0.145); house.add(screen)
  const wire = (m, pts) => { const path = route(pts, 0.06); add(new THREE.TubeGeometry(path, 90, 0.016, 8), m).castShadow = false; return { q: Array.from({ length: 81 }, (_, i) => path.getPointAt(i / 80)), long: path.getLength() } }
  const grey = mat('#6b7078', { rough: 0.6 }), WZ = B + 0.05
  const wires = [wire(grey, [[L - 0.05, SY0 - 0.1, 0.34], [L + 0.17, SY0 - 0.1, 0.34], [L + 0.17, EAVE - 0.1, 0.34], [L + 0.17, EAVE - 0.1, WZ], [0.3, EAVE - 0.1, WZ], [0.3, 1.04, WZ]]), wire(grey, [[0.14, PIPE - 0.06, ZP], [0.14, 1.2, ZP], [0.42, 1.2, WZ], [0.42, 1.04, WZ]]), wire(orange, [[0.6, 1.04, WZ], [0.6, 1.18, WZ], [0.8, 1.3, WZ], [VX - 0.08, 1.35, WZ]])]
  const pulses = many(new THREE.SphereGeometry(0.032, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.3 }), 6, house); pulses.castShadow = false; for (let i = 0; i < 6; i++) pulses.setColorAt(i, C(i < 4 ? '#aeb4bd' : '#ffa468'))
  rod('y', 0.024, 0.16, steel, 0.14, PIPE + 0.06, ZP); slab(0.07, 0.21, PIPE + 0.12, PIPE + 0.25, ZP - 0.07, ZP + 0.07, white, house, 0.02)

  // —— the heat that leaves by the north wall and the roof
  const arrow = (x, y, turn) => { const g = new THREE.Group(), s = heatSkin, shaft = rod('y', 0.035, 1, s, 0, 0, 0, g), tip = add(new THREE.ConeGeometry(0.095, 0.17, 24), s, 0, 0, 0, g); g.position.set(x, y, 0.3); g.rotation.z = turn; house.add(g); return (l) => { g.visible = l > 0.05; const b = Math.max(0.01, l - 0.14); shaft.scale.y = b; shaft.position.y = b / 2; tip.position.y = b + 0.085; tip.scale.setScalar(Math.min(1, l * 3)) } }
  const heatSkin = mat('#e9a06f', { rough: 0.6 }), losses = [arrow(L - 0.03, 0.45, Math.PI / 2), arrow(L - 0.03, 0.85, Math.PI / 2), arrow(-1.35, top(-1.35) + 0.1, pitch), arrow(1.1, top(1.1) + 0.1, -pitch)]

  // —— the drops: from the boiler or by the bypass, through the radiator, back
  const inRad = (k) => [[RR - 0.06, RT - 0.05, RZ + 0.07], [RL + 0.15 + k * 0.17, RT - 0.05, RZ + 0.07], [RL + 0.15 + k * 0.17, RB + 0.05, RZ + 0.07]]
  const way = (pts) => { const path = route(pts, 0.1), n = 240; return { p: Array.from({ length: n + 1 }, (_, i) => path.getPointAt(i / n)), long: path.getLength() } }
  const ways = []; for (let k = 0; k < 5; k++) { ways.push(way([[VX, LOW, ZP], [BX, LOW, ZP], [BX + (k - 2) * 0.08, 0.72, -0.2], [BX, 1.2, ZP], [BX, PIPE, ZP], [VX, PIPE, ZP], ...supply, ...inRad(k), ...back.slice(0, 3), [VX - 0.01, LOW, ZP]])); ways.push(way([[VX, LOW, ZP], [VX, PIPE, ZP], ...supply, ...inRad(k), ...back.slice(0, 3), [VX - 0.01, LOW, ZP]])) }
  for (const w of ways) { w.mixed = w.p.findIndex((q) => q.y > PIPE - 0.02 && q.x < VX); w.used = w.p.findIndex((q, i) => i > w.mixed && q.y < (RT + RB) / 2 && q.x < RR) }
  const drops = many(new THREE.SphereGeometry(0.036, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.25 }), DROPS, house); drops.castShadow = false; drops.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 3), 3)
  const wet0 = Array.from({ length: DROPS }, (_, i) => ({ s: rnd(i, 0.7548776662), rank: rnd(i, 0.61803398875), k: i % 5, a: i * 2.399963, r: 0.032 * Math.sqrt(rnd(i, 0.5698402)) }))

  const c = C('#fff'), cHot = C('#fff'), cMix = C('#fff'), cBack = C('#fff'), plain = C('#f2eee6'), GREY = C('#8d929a'), ORANGE = C('#e8641f'), cool = C('#eef0f2')
  let clock = 0, flow = null, turn = null, at = [0, 0], low = 0
  const near = (x, y, z = 0) => [world.position.x + x, y, z]
  return {
    group,
    tags: {
      water: () => [house.position.x + (at[1] ? 1.0 : 0.95), bead.position.y + 0.42, 0], room: () => [house.position.x - 1.2, 2.62, 0.3],
      peg: near(xT(-9) + 1.05, yT(80) + 0.42, 0), peg2: near(xT(15) + 0.3, yT(35) + 1.15, 0), pivot: near(AX + 0.55, yT(35) - 0.42, 0), screw: () => near(POST - 0.75, arm.position.y + 1.2, 0),
      sensor: [L + 0.2, 2.3, 0.4], valve: [VX + 0.35, 2.3, 0], flow: [-0.75, 2.75, 0],
    },
    update: (dt, { out = 3, slope: s = 1.9, shift = 0, ns = 1.9, nm = 0, ghost = 0, pa = 0, pb = 0, pm = 0, draft = 0, lab = 0 }) => {
      clock += dt
      const set = water(out, s, shift), temp = room(out, { slope: s, shift, ns, nm }), x = xT(out)
      if (flow === null || !dt) flow = set; else flow += (set - flow) * Math.min(1, dt * (lab > 0.5 ? 1.1 : 6))
      world.position.x = -x * lab; house.position.x = x * (1 - lab); at = [x, lab > 0.5]
      const ret = flow - 18 * (20 - out) / 29, share = clamp((flow - ret) / (90 - ret) + (lab > 0.5 ? (set - flow) * 0.04 : 0)); turn = turn === null || !dt ? share : turn + (share - turn) * Math.min(1, dt * 6)

      // the ruler
      lie(ruler, s, shift, 0.14); lie(before, 1.9, 0, 0.07); before.g.visible = ghost > 0.5; arm.position.y = yT(water(15, s, shift)); curveSkin.color.copy(ORANGE).lerp(GREY, clamp(draft))
      bead.position.y = yT(set); liquid.scale.y = Math.max(0.01, yT(flow) - PIPE); tint(flow, liquidSkin.color)
      const p = { slope: s, shift, ns, nm }, met = nm > 5.5 && fine(p) ? 1 : 0 // in the last step the pegs show once he has found them
      pegs.forEach((g, i) => {
        const size = Math.max(i === 0 ? pa : i === 4 ? pb : pm, met), y = yT(water(g.t, ns, nm)), y2 = yT(water(g.t, s, shift)), d = Math.abs(y2 - y)
        g.g.visible = size > 0.02; g.g.scale.setScalar(Math.max(0.01, size)); g.g.position.y = y; g.bar.visible = size > 0.5 && d > 0.13; g.bar.scale.y = Math.max(0.01, d); g.bar.position.y = (y + y2) / 2; g.skin.color.copy(y2 > y ? RED : BLUE)
      })

      // who complains: the cold shiver, the hot lean back
      for (const q of people) { const t = room(q.t, p); feel(t, q.skin.color); q.g.position.x = q.x + (t < 19.5 ? 0.014 * Math.sin(clock * 38 + q.t) : 0); q.g.scale.set(1, t < 19.5 ? 0.9 : 1, 1); q.g.rotation.z = t > 20.5 ? 0.12 + 0.05 * Math.sin(clock * 3 + q.t) : 0 }
      feel(temp, skin.color); dweller.position.x = -0.42 + (temp < 19.5 ? 0.014 * Math.sin(clock * 38) : 0); dweller.scale.y = temp < 19.5 ? 0.93 : 1
      paint.color.copy(plain).lerp(feel(temp, c), 0.16 + 0.34 * clamp((Math.abs(temp - 20) - 0.5) / 3))
      warm.color.copy(cool).lerp(tint((flow + ret) / 2, c), 0.92); warm.emissive.copy(HOT).multiplyScalar(0.25 * clamp((flow - 45) / 40))
      const loss = (temp - out) / 29; losses.forEach((f, i) => f(loss * (i < 2 ? 0.75 : 0.6)))
      const frost = clamp((2 - out) / 5); for (const q of snowCap) { q.visible = frost > 0.02; q.scale.y = Math.max(0.01, frost) }
      const fire = clamp(0.55 + 0.6 * loss * share, 0, 1.1); flames.forEach((f, i) => f.scale.set(1, fire * (1 + 0.09 * Math.sin(clock * 15 + i * 2)), 1))

      // the water
      sector.rotation.z = Math.PI * (1 + turn / 2); tint(90, cHot); tint(flow, cMix); tint(ret, cBack); wet.hot.color.copy(cHot); wet.mix.color.copy(cMix); wet.back.color.copy(cBack)
      wet0.forEach((d, i) => {
        const w = ways[d.k * 2 + (d.rank < turn ? 0 : 1)]; d.s = (d.s + dt * 0.55 / w.long) % 1
        const f = d.s * 240, j = Math.min(239, Math.floor(f)), a = w.p[j], b = w.p[j + 1], k = f - j
        drops.setMatrixAt(i, m4.makeTranslation(a.x + (b.x - a.x) * k + Math.cos(d.a) * d.r * 0.7, a.y + (b.y - a.y) * k + Math.sin(d.a) * d.r, a.z + (b.z - a.z) * k + Math.cos(d.a) * d.r))
        drops.setColorAt(i, j > w.used ? cBack : j > w.mixed ? cMix : d.rank < turn && a.y > 0.7 ? cHot : cBack)
      })
      drops.instanceMatrix.needsUpdate = drops.instanceColor.needsUpdate = true
      wires.forEach((w, k) => { for (const h of [0, 1]) { const f = ((clock * 0.9 / w.long + h / 2) % 1) * 79.99, j = Math.floor(f); pulses.setMatrixAt(k * 2 + h, m4.makeTranslation(w.q[j].x, w.q[j].y, w.q[j].z)) } }); pulses.instanceMatrix.needsUpdate = true
      fall.forEach((f, i) => { const y = 6 - ((f.s * 6 + clock * f.v) % 6); flakes.setMatrixAt(i, m4.makeTranslation(f.x + 0.06 * Math.sin(y * 3 + i), y, f.z)) }); flakes.instanceMatrix.needsUpdate = true
    },
  }
}
