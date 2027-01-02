// A controller with its cover off, on its rail, between what it reads (room sensor, push button: top terminals) and what it commands (valve, pilot lamp: bottom terminals). y is up.
// Parts after the Siemens S7-1200 system manual (inputs on the upper pluggable terminal strip, outputs on the lower one, a light per digital channel) and Kuphaldt, "PLC I/O" 3.1 and 3.4 (one memory bit per input, program read top to bottom, a small relay per output).
// Everything shown comes from state() of the lesson's .js: the instant t alone decides what is closed, what is read and what each part holds.
// A colour says which reading a value comes from: red 20 °C, violet 19 °C, blue 18 °C, and the order worked out from it keeps its colour down to the valve. Green is the button pressed. The processor is orange.
// Simplified: the two rows of contacts stand for an electronic copy, which has no moving part; they show when the terminals and the memory are joined. The processor does not travel either: its carriage shows which line is being run.
// The reading and the writing take a tenth of the cycle each, the actuator follows at once, and the valve is drawn as big as the controller's half.
export const view = { az: -0.16, el: 0.13, size: [9.1, 9.7], target: [0, 0, 0] }

const CH = [-0.72, 0.88, 2.48], MID = CH[1], BOARD = -0.12, LINES = [0.87, 0.32, -0.23], TOP_E = 2.88, PIV_E = 2.2, MEM_E = 1.62, MEM_S = -0.98, TOP_S = -1.58, PIV_S = -2.26
const PATH = [[0, MEM_E], [0.12, MEM_E], [0.26, LINES[0]], [0.4, LINES[0]], [0.43, LINES[1]], [0.56, LINES[1]], [0.59, LINES[2]], [0.71, LINES[2]], [0.85, MEM_S], [0.975, MEM_S], [1, MEM_E]] // the carriage over one cycle
const PACE = 42, TAPE0 = -2.15, TAPE1 = 4.25, ROWS = [-5.45, -6.05, -6.65] // ms per second when a step plays; the time chart

export const build = ({ THREE, mat, mesh, block }) => {
  const { state, order, PHASE, PRESS, LAST } = window.SCENE.machine, calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const group = new THREE.Group(), V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c)
  const add = (g, m, x = 0, y = 0, z = 0, to = group) => { const o = mesh(g, m, x, y, z); to.add(o); return o }
  const slab = (x0, x1, y0, y1, z0, z1, m, to = group, soft = 0.015) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), m, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  const rod = (axis, r, len, m, x, y, z, to = group, sides = 28) => { const g = new THREE.CylinderGeometry(r, r, len, sides); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return add(g, m, x, y, z, to) }
  const many = (g, m, places, to = group) => { const o = new THREE.InstancedMesh(g, m, places.length || places); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; to.add(o); if (places.length) places.forEach((p, i) => o.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p))); return o }
  const wire = (m, r, ...pts) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), 70, r, 12), m)
  // words written on a part, redrawn only when they change
  const sheet = (w, h, x, y, z, to = group, k = 170) => {
    const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(x, y, z); to.add(m); let was = null
    return (key, paint) => { if (key === was) return; was = key; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; paint(g); t.needsUpdate = true }
  }
  const font = (g, size, weight = 500) => { g.font = `${weight} ${size}px Geist, sans-serif` }

  const steel = mat('#565b64', { metal: 0.7, rough: 0.3 }), alu = mat('#b9bec6', { metal: 0.6, rough: 0.35 }), dark = mat('#2f3238', { rough: 0.5 }), copper = mat('#c27b4a', { metal: 0.7, rough: 0.35 }), nickel = mat('#a9aeb6', { metal: 0.55, rough: 0.35 })
  const shell = mat('#e6e8ea', { rough: 0.55 }), board = mat('#cdd8d2', { rough: 0.75 }), strip = mat('#5f6b68', { rough: 0.55 }), white = mat('#f4f5f6', { rough: 0.5 }), orange = mat('#ef7d1a', { rough: 0.35, metal: 0.1 }), idle = mat('#8b9199', { rough: 0.5 })
  const glass = mat('#cfe0ea', { rough: 0.05, opacity: 0.28 }); glass.depthWrite = false
  const INK = { 20: '#d6322c', 19: '#8e44ad', 18: '#2563c9' }, TEMP = { 20: C(INK[20]), 19: C(INK[19]), 18: C(INK[18]) }, ON = C('#22984a'), OFF = C('#737a83')
  const PALE = C('#d9dce0'), BARE = C('#c27b4a'), skin = () => mat('#8b9199', { rough: 0.45 })
  const real = skin(), pressed = skin(), out = skin(), lit = skin() // what is at the terminals now: sensor, button, valve, lamp

  // —— rail, tray, board
  for (const [x0, x1] of [[-2.35, 4.05]]) { slab(x0, x1, -0.1, 0.5, -0.66, -0.6, alu); slab(x0, x1, 0.42, 0.5, -0.66, -0.48, alu); slab(x0, x1, -0.1, -0.02, -0.66, -0.48, alu) }
  slab(-1.95, 3.71, -3.95, 3.85, -0.5, -0.36, shell, group, 0.05)
  for (const x of [-1.95, 3.6]) slab(x, x + 0.11, -3.95, 3.85, -0.42, 0.16, shell, group, 0.03)
  slab(-1.8, 3.56, -3.3, 3.2, BOARD - 0.08, BOARD, board, group, 0.02)
  for (const x of [-1.68, 3.44]) for (const y of [-3.15, 3.07]) { rod('z', 0.07, 0.06, nickel, x, y, BOARD + 0.02, group, 6); rod('y', 0.001, 0.001, dark, x, y, 0) }
  for (const x of [-1.66, 3.42]) rod('y', 0.04, 3.5, steel, x, 0.32, 0.3) // the carriage's two guides
  for (const x of [-1.66, 3.42]) for (const y of [2.1, -1.46]) slab(x - 0.07, x + 0.07, y - 0.06, y + 0.06, BOARD, 0.36, dark)

  // —— the two terminal strips: a screw and a wire hole each; the left one of a pair carries the signal
  const screws = [], slots = [], holes = []
  for (const top of [1, -1]) {
    const y = top > 0 ? 3.5 : -3.6
    slab(-1.55, 3.31, y - 0.3, y + 0.3, BOARD, 0.34, strip, group, 0.04); slab(-1.55, 3.31, y + (top > 0 ? -0.37 : 0.26), y + (top > 0 ? -0.26 : 0.37), BOARD, 0.2, strip, group, 0.03)
    for (const c of CH) for (const side of [-0.4, 0.4]) { screws.push([c + side, y - 0.02, 0.35]); slots.push([c + side, y - 0.02, 0.382]); holes.push([c + side, y + top * 0.295, 0.08]) }
  }
  many(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 28).rotateX(Math.PI / 2), nickel, screws); many(new THREE.BoxGeometry(0.22, 0.04, 0.02).rotateZ(0.5), dark, slots); many(new THREE.BoxGeometry(0.3, 0.03, 0.26), dark, holes)

  // —— tracks of the board: from a terminal to its contact
  const track = (m, x, y0, y1, side) => { slab(x + side - 0.07, x + side + 0.07, Math.min(y0, y1), Math.max(y0, y1), BOARD, BOARD + 0.03, m); slab(Math.min(x, x + side) - 0.07, Math.max(x, x + side) + 0.07, y1 - 0.06, y1 + 0.06, BOARD, BOARD + 0.03, m) }
  ;[real, pressed, idle].forEach((m, i) => track(m, CH[i], 3.12, 2.99, -0.4)); [out, lit, idle].forEach((m, i) => track(m, CH[i], -3.2, -2.36, -0.4))

  // —— a row of three ganged contacts, drawn like the symbol of the electrician: open, the blades lean and there is air between terminal and memory
  const LONG = TOP_E - PIV_E, comb = (top, low, up, down) => {
    const blades = CH.map((x, i) => {
      slab(x - 0.17, x + 0.17, top - 0.04, top + 0.13, BOARD, 0.14, up[i], group, 0.03); slab(x - 0.17, x + 0.17, low - 0.16, low + 0.06, BOARD, 0.1, down[i], group, 0.03)
      rod('z', 0.09, 0.1, steel, x, low, 0.17)
      const b = new THREE.Group(); b.position.set(x, low, 0.1); group.add(b); const m = mat('#c27b4a', { metal: 0.5, rough: 0.35 }); slab(-0.075, 0.075, -0.04, LONG + 0.03, 0.03, 0.12, m, b, 0.025); return { b, m, to: up[i] }
    })
    const bar = slab(CH[0] - 0.3, CH[2] + 0.3, -0.05, 0.05, 0.22, 0.31, dark, group, 0.03)
    return (open) => { const a = open * 0.75; for (const { b, m, to } of blades) { b.rotation.z = a; m.color.copy(open ? BARE : to.color) } bar.position.x = MID - Math.sin(a) * LONG * 0.5; bar.position.y = low + Math.cos(a) * LONG * 0.5 }
  }
  const WIN = [0, 1, 2].map(() => [skin(), skin()]); WIN[2].forEach((m) => m.color.set('#555a62'))
  const combE = comb(TOP_E, PIV_E, [real, pressed, idle], [WIN[0][0], WIN[1][0], idle]), combS = comb(TOP_S, PIV_S, [WIN[0][1], WIN[1][1], idle], [out, lit, idle])

  // —— the two memories: a black chip with its legs, and a window on each value it keeps
  const legs = []
  const memory = (y, which) => {
    slab(-1.52, 3.28, y - 0.4, y + 0.4, BOARD, 0.06, dark, group, 0.04)
    for (let i = 0; i < 15; i++) for (const d of [-1, 1]) legs.push([-1.3 + i * 0.3114, y + d * 0.43, BOARD + 0.05])
    return CH.map((x, i) => { slab(x - 0.74, x + 0.74, y - 0.31, y + 0.31, 0.05, 0.1, WIN[i][which], group, 0.03); return sheet(1.48, 0.62, x, y, 0.104) })
  }
  const inE = memory(MEM_E, 0), inS = memory(MEM_S, 1); many(new THREE.BoxGeometry(0.09, 0.12, 0.05), alu, legs)
  const cell = (write, value, name) => write(value, (g) => { g.fillStyle = '#fff'; g.textAlign = 'center'; font(g, 0.37); g.fillText(value, 0.74, 0.21); font(g, 0.25); g.fillText(name, 0.74, 0.485) })
  cell(inE[2], '–', 'libre'); cell(inS[2], '–', 'libre')

  // —— the program: three lines read from top to bottom
  const papers = LINES.map((y) => { const m = mat('#fbfbf9', { rough: 0.8 }); slab(-1.5, 3.26, y - 0.245, y + 0.245, BOARD, 0.02, m, group, 0.02); return { m, write: sheet(4.7, 0.5, MID, y, 0.026) } })
  const line = (k, key, parts, done) => papers[k].write(key, (g) => { font(g, 0.34); let x = 0.16; for (const [text, ink] of parts) { g.fillStyle = ink || (done ? '#23262b' : '#8a8f97'); g.fillText(text, x, 0.27); x += g.measureText(text).width } })

  // —— the processor on its carriage: a window with its light around the line being run
  const car = new THREE.Group(); group.add(car)
  for (const y of [-0.34, 0.34]) slab(-1.78, 3.54, y - 0.035, y + 0.035, 0.36, 0.46, orange, car, 0.02)
  for (const x of [-1.66, 3.42]) slab(x - 0.11, x + 0.11, -0.37, 0.37, 0.22, 0.46, orange, car, 0.03)
  slab(3.5, 4.4, -0.45, 0.45, 0.28, 0.4, orange, car, 0.04); slab(3.63, 4.27, -0.32, 0.32, 0.39, 0.52, dark, car, 0.03)
  const pins = []; for (let i = 0; i < 7; i++) for (const d of [-1, 1]) pins.push([3.69 + i * 0.087, d * 0.35, 0.42], [3.95 + d * 0.35, -0.26 + i * 0.087, 0.42])
  many(new THREE.BoxGeometry(0.04, 0.04, 0.03), alu, pins, car)
  sheet(0.6, 0.6, 3.95, 0, 0.525, car)('cpu', (g) => { g.fillStyle = '#d6d9dd'; g.textAlign = 'center'; font(g, 0.22); g.fillText('CPU', 0.3, 0.31) })
  const mote = add(new THREE.SphereGeometry(0.11, 24, 16), skin(), 0, 0, 0.5) // a value on its way: memory E to the line, the line to memory S

  // —— output stage: a 0-10 V converter for the valve, a small relay under its clear cover for the lamp, another one spare
  slab(CH[0] - 0.02, CH[0] + 0.5, -3.02, -2.62, BOARD, 0.08, dark, group, 0.03); many(new THREE.BoxGeometry(0.05, 0.09, 0.04), alu, [0, 1, 2, 3].flatMap((i) => [-3.05, -2.59].map((y) => [CH[0] + 0.06 + i * 0.12, y, BOARD + 0.05])))
  const arms = [CH[1], CH[2]].map((x) => {
    const r = new THREE.Group(); r.position.set(x + 0.2, -2.8, BOARD); group.add(r)
    slab(-0.42, 0.42, -0.34, 0.34, 0, 0.05, dark, r); rod('x', 0.13, 0.4, copper, -0.12, -0.13, 0.2, r); for (const e of [-0.34, 0.1]) rod('x', 0.17, 0.03, white, e, -0.13, 0.2, r)
    slab(0.3, 0.35, -0.3, 0.1, 0.1, 0.3, steel, r); const cover = slab(-0.42, 0.42, -0.34, 0.34, 0.05, 0.46, glass, r, 0.03); cover.castShadow = false
    const arm = new THREE.Group(); arm.position.set(0.32, 0.1, 0.2); r.add(arm); slab(-0.66, 0.03, -0.02, 0.025, -0.1, 0.1, steel, arm, 0.01); rod('y', 0.045, 0.05, copper, -0.6, 0.04, 0, arm)
    rod('y', 0.045, 0.05, copper, -0.28, 0.29, 0.2, r); return arm
  })
  // lights of the digital channels, a crystal and two capacitors: what such a board carries
  const ledIn = add(new THREE.BoxGeometry(0.13, 0.1, 0.06), mat('#22984a', { glow: 0.9 }), CH[1] + 0.28, 3.02, BOARD + 0.03), ledOut = add(new THREE.BoxGeometry(0.13, 0.1, 0.06), ledIn.material.clone(), CH[1] - 0.58, -2.8, BOARD + 0.03); ledIn.material = ledOut.material.clone()

  // —— the room sensor, its thermometer
  slab(-4.3, -2.75, 2.2, 3.72, -0.3, 0.1, white, group, 0.09)
  for (let i = 0; i < 5; i++) slab(-3.35, -2.95, 2.5 + i * 0.1, 2.54 + i * 0.1, 0.09, 0.11, idle)
  rod('y', 0.085, 1.0, glass, -3.95, 2.98, 0.17).castShadow = false; const fluid = add(new THREE.CylinderGeometry(0.05, 0.05, 1, 20), real, -3.95, 2.5, 0.17); add(new THREE.SphereGeometry(0.12, 24, 18), real, -3.95, 2.42, 0.17)
  const level = (temp) => 2.68 + (temp - 18) * 0.3
  sheet(0.5, 1.2, -3.55, 2.98, 0.112)('scale', (g) => { g.fillStyle = '#3c3f45'; font(g, 0.25); g.textAlign = 'left'; for (const t of [18, 19, 20]) { const y = 0.6 - (level(t) - 2.98); g.fillText(t, 0.13, y); g.fillRect(-0.02, y - 0.01, 0.1, 0.02) } })

  // —— the push button from the side: cap, panel, plunger, and the bridge that joins its two contacts
  const BY = 1.18
  slab(-3.83, -3.75, BY - 0.48, BY + 0.48, -0.5, 0.3, shell, group, 0.02); rod('x', 0.34, 0.1, nickel, -3.88, BY, 0); rod('x', 0.33, 0.14, nickel, -3.68, BY, 0, group, 6)
  slab(-3.6, -2.5, BY - 0.42, BY + 0.42, -0.5, -0.3, shell, group, 0.04)
  const push = new THREE.Group(); push.position.set(0, BY, 0); group.add(push)
  const cap = skin(); rod('x', 0.26, 0.24, cap, -4.1, 0, 0, push, 40); rod('x', 0.06, 1.0, white, -3.5, 0, 0, push); slab(-3.03, -2.97, -0.36, 0.36, -0.07, 0.07, copper, push, 0.02)
  for (const d of [-0.28, 0.28]) { rod('x', 0.06, 0.05, nickel, -2.945, d, 0, push); rod('x', 0.06, 0.05, nickel, -2.755, BY + d, 0); slab(-2.74, -2.5, BY + d - 0.05, BY + d + 0.05, -0.3, 0.05, d > 0 ? pressed : idle, group, 0.02) }

  // —— the valve cut along its axis, as in lesson 0005: the actuator lifts the stem, and the water passes
  const S = 0.95, valve = new THREE.Group(); valve.position.set(-3.3, -1.45, 0.05); valve.scale.setScalar(S); group.add(valve)
  const outline = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return s }
  for (const w of [[[-0.33, -0.86], [-0.2, -0.86], [-0.2, -0.3], [-0.12, -0.23], [-0.12, -0.1], [-0.17, -0.1], [-0.2, -0.13], [-0.69, -0.13], [-0.69, -0.25], [-0.42, -0.25], [-0.33, -0.34]],
    [[0.2, -0.86], [0.33, -0.86], [0.33, 0.52], [0.24, 0.6], [0.05, 0.6], [0.05, 0.36], [0.2, 0.33], [0.2, -0.1], [0.12, -0.1], [0.12, -0.23], [0.2, -0.3]],
    [[-0.69, 0.13], [-0.2, 0.13], [-0.2, 0.33], [-0.05, 0.36], [-0.05, 0.6], [-0.24, 0.6], [-0.33, 0.52], [-0.33, 0.34], [-0.42, 0.25], [-0.69, 0.25]]]) add(new THREE.ExtrudeGeometry(outline(w), { depth: 0.3, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), nickel, 0, 0, -0.3, valve)
  add(new THREE.ExtrudeGeometry(outline([[-0.33, -0.86], [0.33, -0.86], [0.33, 0.6], [-0.33, 0.6], [-0.33, 0.25], [-0.69, 0.25], [-0.69, -0.25], [-0.33, -0.25]]), { depth: 0.05, bevelEnabled: false }), mat('#70757e', { metal: 0.3, rough: 0.6 }), 0, 0, -0.34, valve)
  rod('y', 0.3, 0.12, steel, 0, -0.9, -0.14, valve, 6); rod('x', 0.3, 0.12, steel, -0.73, 0, -0.14, valve, 6)
  const stem = new THREE.Group(); stem.position.z = -0.1; valve.add(stem); rod('y', 0.17, 0.085, out, 0, 0, 0, stem, 40); rod('y', 0.1, 0.05, out, 0, 0.06, 0, stem); rod('y', 0.034, 0.9, steel, 0, 0.5, 0, stem)
  const head = new THREE.Group(); head.position.set(0, 0.6, -0.14); valve.add(head); rod('y', 0.27, 0.16, steel, 0, 0.1, 0, head, 12)
  add(block(0.8, 0.86, 0.56, 0.09), white, 0, 0.6, -0.28, head); add(block(0.19, 0.64, 0.02, 0.005), dark, 0.16, 0.6, 0.275, head)
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(i % 2 ? 0.1 : 0.17, 0.016, 0.01), dark, -0.05, 0.34 + i * 0.13, 0.285, head)
  const mark = add(block(0.19, 0.09, 0.03, 0.01), out, 0.16, 0.34, 0.285, head)
  const DROPS = 60, water = many(new THREE.SphereGeometry(0.034, 12, 8), mat('#8fb3c4', { rough: 0.2 }), DROPS, valve); water.castShadow = false
  const way = new THREE.CatmullRomCurve3([V(0, -0.9), V(0, -0.55), V(0, -0.24), V(-0.1, -0.06), V(-0.24, 0), V(-0.45, 0), V(-0.78, 0)], false, 'centripetal'), wayAt = Array.from({ length: 101 }, (_, i) => way.getPointAt(i / 100))
  const drops = Array.from({ length: DROPS }, (_, i) => ({ s: (i * 0.61803398875) % 1, a: ((i * 0.7548776662) % 1) * 2 - 1, b: (i * 0.569840291) % 1 }))

  // —— the pilot lamp
  const LY = -3.55; slab(-3.75, -2.85, LY - 0.5, LY - 0.3, -0.35, 0.35, shell, group, 0.03); rod('y', 0.32, 0.14, nickel, -3.3, LY - 0.23, 0)
  const bulb = mat('#9aa1a8', { rough: 0.25, glow: 0.001 }); add(new THREE.SphereGeometry(0.28, 36, 20, 0, 2 * Math.PI, 0, Math.PI / 2), bulb, -3.3, LY - 0.16, 0)
  const rays = many(new THREE.CapsuleGeometry(0.022, 0.16, 4, 8), mat('#22984a', { glow: 0.6 }), 5); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.62; rays.setMatrixAt(i, new THREE.Matrix4().makeRotationZ(-a).setPosition(-3.3 + 0.48 * Math.sin(a), LY - 0.12 + 0.48 * Math.cos(a), 0)) }

  // —— field wires, in the colour of what they carry now; the return wires are grey
  const T = (i) => CH[0] - 0.4 + i * 0.8, UP = 3.78, DN = -3.88
  wire(real, 0.045, [-2.76, 3.05, 0], [-2.4, 3.1, 0.05], [-2.2, 3.6, 0.08], [-1.9, 4.2, 0.08], [-1.4, 4.28, 0.08], [T(0), 4.05, 0.08], [T(0), UP, 0.08]); wire(idle, 0.045, [-2.76, 2.85, 0], [-2.25, 2.9, 0.1], [-2.05, 3.6, 0.1], [-1.7, 4.4, 0.1], [-0.7, 4.42, 0.1], [T(1), 4.1, 0.08], [T(1), UP, 0.08])
  wire(pressed, 0.045, [-2.5, BY + 0.28, -0.1], [-2.2, BY + 0.5, -0.1], [-2.1, 2.6, -0.1], [-1.95, 4.2, -0.05], [-1.3, 4.6, 0], [0, 4.62, 0.05], [T(2), 4.25, 0.08], [T(2), UP, 0.08]); wire(idle, 0.045, [-2.5, BY - 0.28, -0.1], [-2.1, BY, -0.1], [-2, 2.6, -0.15], [-1.8, 4.3, -0.1], [-1.1, 4.74, -0.05], [0.8, 4.74, 0.05], [T(3), 4.3, 0.08], [T(3), UP, 0.08])
  wire(out, 0.045, [T(0), DN, 0.08], [T(0), -4.15, 0.08], [-1.5, -4.35, 0.08], [-2, -4.1, 0.05], [-2.2, -3.2, 0], [-2.25, -1.2, 0], [-2.5, -0.4, 0], [-2.9, -0.35, 0]); wire(idle, 0.045, [T(1), DN, 0.08], [T(1), -4.2, 0.08], [-0.8, -4.5, 0.08], [-2, -4.35, 0], [-2.38, -3.3, -0.05], [-2.42, -1.2, -0.05], [-2.6, -0.62, 0], [-2.9, -0.55, 0])
  wire(lit, 0.045, [T(2), DN, 0.08], [T(2), -4.3, 0.08], [0, -4.62, 0.05], [-1.6, -4.62, 0], [-2.5, -4.3, 0], [-2.86, -3.95, 0]); wire(idle, 0.045, [T(3), DN, 0.08], [T(3), -4.35, 0.08], [0.8, -4.76, 0.05], [-1.6, -4.76, -0.05], [-2.6, -4.4, -0.05], [-2.86, -4.0, -0.1])
  const ferrules = []; for (const i of [0, 1, 2, 3]) ferrules.push([T(i), UP + 0.03, 0.08], [T(i), DN - 0.03, 0.08]); many(new THREE.CylinderGeometry(0.065, 0.065, 0.14, 16), nickel, ferrules)

  // —— the same two hundred milliseconds as ribbons: what the button does, what the memory keeps, what the lamp shows
  const chart = new THREE.Group(); chart.rotation.y = view.az; group.add(chart); // turned to the reader: a level line is level
  const xT = (ms) => TAPE0 + (TAPE1 - TAPE0) * ms / LAST, W = (TAPE1 - TAPE0) / LAST, ZT = 0.5
  slab(-4.4, 4.45, -7.25, -4.98, 0.3, 0.45, white, chart, 0.05)
  ROWS.forEach((y) => slab(TAPE0, TAPE1, y - 0.03, y, 0.45, 0.48, idle, chart, 0.01))
  sheet(2.2, 2.2, -3.25, -6.05, 0.455, chart)('names', (g) => { g.fillStyle = '#23262b'; font(g, 0.36); g.textAlign = 'right'; ['pulsador', 'memoria E', 'lámpara'].forEach((w, i) => g.fillText(w, 2.1, 1.1 - (ROWS[i] + 6.05) - 0.14)) })
  sheet(7, 0.34, 1.1, -7.03, 0.455, chart)('ms', (g) => { g.fillStyle = '#3c3f45'; font(g, 0.28, 400); g.textAlign = 'center'; for (const ms of [0, 50, 100, 150, 200]) g.fillText(ms === 200 ? 'ms' : ms, Math.min(6.45, xT(ms) + 2.4), 0.17) })
  const green = mat('#22984a', { rough: 0.45 }), unit = block(1, 0.34, 0.14, 0.02).translate(0.5, 0.17, 0), blocks = [many(unit, green, 1, chart), many(unit, green, 12, chart), many(unit, green, 12, chart)]
  const reads = many(new THREE.BoxGeometry(0.035, 1.85, 0.03), mat('#3c3f45'), 12, chart), cursor = new THREE.Group(); chart.add(cursor); slab(-0.03, 0.03, -6.8, -4.9, 0.68, 0.74, orange, cursor, 0.01); add(new THREE.ConeGeometry(0.11, 0.18, 4).rotateX(Math.PI), orange, 0, -4.86, 0.71, cursor)

  // —— a step plays its time by moving the page's own slider, so that picture, figures and words go together; touching the slider takes over
  const root = document.querySelector('#scene'), bar = () => root.querySelector('.scene-play input')
  let hold = -1, goal = 0, before = null, own = false, turning = false
  const slide = (v) => { const b = bar(); own = true; b.value = Math.round(v); b.dispatchEvent(new Event('input')); own = false }
  root.addEventListener('input', (e) => { if (own) return; hold = turning && e.target !== bar() ? 0 : -1 }) // « Te toca »: another press or another cycle is played from the start, again and again
  root.addEventListener('scene:step', (e) => {
    const step = window.SCENE.steps[e.detail.step].machine, set = step?.set, was = before; before = set; hold = -1; turning = false
    if (calm || !set || !root.classList.contains('is-3d')) return
    if (step.goal) { turning = true; hold = 0; return }
    const from = was && was.button === set.button && was.t < set.t ? was.t : 0
    if (from < set.t) { hold = from; goal = set.t; slide(from) }
  })

  const m4 = new THREE.Matrix4(), size = new THREE.Vector3(), spot = new THREE.Vector3(), still = new THREE.Quaternion(), near = (f, a) => Math.min(1, Math.max(0, (Math.abs(f - a) - 0.025) / 0.022))
  const carY = (f) => { let i = 1; while (PATH[i][0] < f) i++; const [a, ya] = PATH[i - 1], [b, yb] = PATH[i], k = (f - a) / (b - a); return ya + (yb - ya) * k * k * (3 - 2 * k) }
  const HOPS = [[0.26, 0.32, 0, MEM_E, 1.6, LINES[0]], [PHASE.valve, PHASE.valveIn, 1.9, LINES[1], 0, MEM_S], [0.58, PHASE.lamp, 1.6, MEM_E, 2.3, LINES[2]], [PHASE.lamp, PHASE.lampIn, 2.3, LINES[2], 1.6, MEM_S]] // [from, to, x, y, x, y], x counted from the first channel
  const input = { t: 0, s: 0, c: 100, button: 0 }; let opened = 30, shownTemp = 19, deep = 0
  return {
    group,
    tags: { sensor: [-3.5, 4.1, 0], valve: [-3.3, -2.75, 0], gap: [3.9, 2.62, 0.2], write: [3.9, -1.9, 0.2], cpu: () => [3.5, car.position.y + 0.72, 0.5], press: [-3.3, 0.45, 0], lamp: [-3.3, -4.35, 0], verdict: () => [Math.cos(view.az) * 2.9 + Math.sin(view.az) * 0.7, -4.72, Math.cos(view.az) * 0.7 - Math.sin(view.az) * 2.9] },
    update: (dt, { t = 0, s = 57, c = 100, button = 0 }) => {
      if (hold >= 0) {
        const was = Math.round(hold); hold += dt * PACE
        if (turning) { if (hold > LAST + 30) hold = 0 } else hold = Math.min(goal, hold)
        if (Math.round(hold) !== was && was <= LAST) slide(hold)
        t = Math.min(LAST, hold); if (!turning && hold >= goal) hold = -1
      }
      input.t = t; input.s = s; input.c = Math.round(c / 10) * 10; input.button = button > 0.5 ? 1 : 0
      const now = state(input), { f } = now
      car.position.y = carY(f)

      real.color.copy(TEMP[now.temp]); out.color.copy(TEMP[now.out]); WIN[0][0].color.copy(TEMP[now.copy]); WIN[0][1].color.copy(TEMP[now.mem])
      pressed.color.copy(now.press ? ON : OFF); lit.color.copy(now.lamp ? ON : OFF); WIN[1][0].color.copy(now.copyPress ? ON : OFF); WIN[1][1].color.copy(now.memPress ? ON : OFF); cap.color.copy(now.press ? ON : PALE)
      combE(near(f, PHASE.read)); combS(near(f, PHASE.write))
      cell(inE[0], `${now.copy} °C`, 'sonda'); cell(inE[1], now.copyPress ? '1' : '0', 'pulsador'); cell(inS[0], `${order(now.mem)} %`, 'válvula'); cell(inS[1], now.memPress ? '1' : '0', 'lámpara')
      const d = [f >= PHASE.error, f >= PHASE.valve, f >= PHASE.lamp], e = 21 - now.copy, ink = INK[now.copy]
      line(0, d[0] ? `e${e}` : '', d[0] ? [['error = 21 − '], [`${now.copy}`, ink], [` = ${e} °C`]] : [['error = 21 − sonda']], d[0])
      line(1, d[1] ? `v${e}` : '', d[1] ? [[`válvula = ${e} × 30 = `], [`${e * 30} %`, ink]] : [['válvula = error × 30']], d[1])
      line(2, d[2] ? `l${now.copyPress}` : '', d[2] ? [['lámpara = pulsador = '], [`${now.copyPress}`, now.copyPress ? '#22984a' : null]] : [['lámpara = pulsador']], d[2])
      mote.visible = false
      for (let i = 0; i < 4; i++) { const h = HOPS[i], k = (f - h[0]) / (h[1] - h[0]); if (k > 0 && k < 1) { mote.visible = true; mote.position.set(CH[0] + h[2] + (h[4] - h[2]) * k, h[3] + (h[5] - h[3]) * k, 0.5); mote.material.color.copy(i < 2 ? TEMP[now.copy] : now.copyPress ? ON : OFF) } }

      const soft = dt ? Math.min(1, dt * 12) : 1
      shownTemp += (now.temp - shownTemp) * soft; opened += (order(now.out) - opened) * soft; deep += (now.press - deep) * (dt ? Math.min(1, dt * 20) : 1)
      const tall = level(shownTemp) - 2.42; fluid.scale.y = tall; fluid.position.y = 2.42 + tall / 2
      push.position.x = deep * 0.135; arms[0].rotation.z = -0.28 * now.lamp; ledIn.visible = now.press > 0; ledOut.visible = now.lamp > 0
      bulb.color.copy(now.lamp ? ON : OFF); bulb.emissive.copy(now.lamp ? ON : OFF); bulb.emissiveIntensity = now.lamp ? 0.9 : 0; rays.visible = now.lamp > 0
      stem.position.y = -0.055 + 0.0021 * opened; mark.position.y = 0.34 + 0.0052 * opened
      for (let i = 0; i < DROPS; i++) {
        const o = drops[i]; o.s = (o.s + dt * 0.9 * opened / 100) % 1
        const w = wayAt[Math.floor(o.s * 100)], r = 0.05 + 0.1 * Math.min(1, Math.abs(o.s - 0.47) / 0.2), up = o.s < 0.45
        water.setMatrixAt(i, m4.makeTranslation(w.x + (up ? o.a * r : 0), w.y + (up ? 0 : o.a * r * 0.75), -0.04 - o.b * 0.2))
      }
      water.instanceMatrix.needsUpdate = true

      chart.visible = button > 0.5
      if (chart.visible) {
        const cy = input.c, put = (mesh, i, from, to, y) => { const a = Math.max(0, from), b = Math.min(LAST, to); mesh.setMatrixAt(i, m4.compose(spot.set(xT(a), y, ZT), still, size.set(b > a ? (b - a) * W : 0, b > a ? 1 : 0, 1))) }
        put(blocks[0], 0, s, s + PRESS, ROWS[0])
        for (let k = 0; k < 12; k++) {
          const at = (k + PHASE.read) * cy, yes = at >= s && at < s + PRESS
          put(blocks[1], k, yes ? at : 0, yes ? at + cy : 0, ROWS[1]); put(blocks[2], k, yes ? (k + PHASE.write) * cy : 0, yes ? (k + 1 + PHASE.write) * cy : 0, ROWS[2])
          reads.setMatrixAt(k, m4.compose(spot.set(xT(Math.min(at, LAST)), -5.98, 0.49), still, size.setScalar(at < LAST ? 1 : 0)))
        }
        for (const b of [...blocks, reads]) b.instanceMatrix.needsUpdate = true
        cursor.position.x = xT(t)
      }
    },
  }
}
