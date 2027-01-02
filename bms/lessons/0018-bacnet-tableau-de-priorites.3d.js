// The priority array of lesson 0018 as a mechanism. y is up, z comes towards the reader.
// A board of sixteen grooves, slot 1 on top. Each writer pays out a steel tape along his groove; at its end, a token: its place from left to right is the value, 0 to 100 %.
// A beam comes down along two guides and the first token stops it: the slots below are never read. Its shuttle goes to that token, and the upright bar it holds carries the value
// down to a slotted arm, whose rod turns the two blades of a damper. A NULL is a token pulled back behind the left guide, where the beam cannot touch it; a 0 % is still in the beam's way.
// Under slot 16, a token on a screw that nobody can pull out: Relinquish_Default.
// A picture of the rule, not a device: a controller does this comparison in its program, and its output reaches the actuator as a signal. Blade angle: atan of the slotted arm, 0 and 90° exact at both ends, within 4° between them.
// What stands in the slots comes from `solve` in the lesson's scene file, the same function that writes the words.
export const view = { az: -0.2, el: 0.13, size: [6.75, 8.3], target: [-0.06, -0.29, 0] }

const PITCH = 0.36, TOP = 3.08, rowY = (n) => TOP - (n - 1) * PITCH - (n > 16 ? 0.06 : 0)
const RAIL = 3.6, X0 = -1.33, SPAN = 1.8, PARK = -1.84, GUIDE_L = -1.57, GUIDE_R = 0.95, TILE = 1.24, SIDE = 0.27 // SIDE: from the shuttle to its upright bar
const TOKEN = 0.2, FOOT = -3.02, ARM = SPAN / 2, PIVOT = [X0 + SPAN / 2 + SIDE, FOOT - ARM], CRANK = 0.34
const DUCT = 2.42, HALF = 0.6, AXIS = -RAIL, DTOP = 3.3, DEND = -4.16, BLADES = [-0.3, 0.3], AIR = 150
const xOf = (v) => X0 + SPAN * v / 100

export const build = ({ THREE, mat, mesh, block, tube }) => {
  const { machine } = window.SCENE
  const group = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z)
  const panel = mat('#dce0e5', { rough: 0.75 }), shell = mat('#f6f7f8', { rough: 0.45 }), rim = mat('#a9aeb6', { metal: 0.6, rough: 0.35 }), zinc = mat('#c3c8ce', { metal: 0.5, rough: 0.42 }), groove = mat('#4a4f58', { rough: 0.8 })
  const steel = mat('#70757e', { metal: 0.75, rough: 0.28 }), dark = mat('#33373e', { rough: 0.55 }), brass = mat('#b8954a', { metal: 0.8, rough: 0.3 }), orange = mat('#ee8420', { rough: 0.38 }), cloth = mat('#8b95a5', { rough: 0.7 }), skin = mat('#d9b79c', { rough: 0.7 })
  const glass = mat('#cfdae4', { rough: 0.1, opacity: 0.16 }); glass.depthWrite = false
  const GREEN = new THREE.Color('#3fb26a'), BLUE = new THREE.Color('#6b9fe8'), PLAIN = new THREE.Color('#ffffff'), OUT = new THREE.Color('#b4b9c1')
  const add = (geometry, material, x = 0, y = 0, z = 0, to = group) => { const m = mesh(geometry, material, x, y, z); to.add(m); return m }
  const slab = (x0, x1, y0, y1, z0, z1, material, to = group, soft = 0.02) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), material, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  const part = (to = group, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g }
  const turn = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] }
  const rod = (axis, r, len, material, x, y, z, to = group, sides = 28) => { const m = add(new THREE.CylinderGeometry(r, r, len, sides), material, x, y, z, to); m.rotation.set(...turn[axis]); return m }
  const many = (geometry, material, places) => { const m = new THREE.InstancedMesh(geometry, material, places.length), o = new THREE.Matrix4(); places.forEach((p, i) => m.setMatrixAt(i, o.makeTranslation(...p))); m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m }
  // words painted on a part
  const word = (text, w, h, x, y, z, to = group, { size = 0.8, ground = null, weight = 600 } = {}) => {
    const c = document.createElement('canvas'); c.height = 128; c.width = Math.round(128 * w / h); const g = c.getContext('2d')
    if (ground) { g.fillStyle = ground; g.fillRect(0, 0, c.width, c.height) }
    g.fillStyle = '#16181c'; g.font = `${weight} ${128 * size}px Geist, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, 69)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16
    const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: !ground }), x, y, z, to); m.castShadow = false; return m
  }

  // —— the stand, the board, its sixteen grooves and their numbers
  slab(-3.3, 3.15, -4.3, -4.2, -0.75, 0.8, rim)
  for (const x of [-2.9, 1.25]) slab(x - 0.07, x + 0.07, -4.2, -3, -0.2, -0.08, rim)
  slab(-3.3, 1.52, -3.12, 3.76, -0.12, -0.02, rim, group, 0.03); slab(-3.24, 1.46, -3.06, 3.7, -0.06, 0, panel, group, 0.02)
  slab(-2.03, 1.44, -2.88, 3.66, -0.02, 0.02, shell, group, 0.015)
  const rows = Array.from({ length: 17 }, (_, i) => i + 1)
  many(new THREE.BoxGeometry(2.72, 0.13, 0.012), groove, rows.map((n) => [-0.64, rowY(n), 0.022]))
  many(new THREE.BoxGeometry(2.72, 0.014, 0.024), rim, rows.flatMap((n) => [[-0.64, rowY(n) + 0.07, 0.028], [-0.64, rowY(n) - 0.07, 0.028]]))
  many(new THREE.BoxGeometry(0.012, 0.16, 0.004), rim, rows.slice(1).flatMap((n) => [0, 25, 50, 75, 100].map((v) => [xOf(v), (rowY(n) + rowY(n - 1)) / 2, 0.024])))
  for (const [text, x, w] of [['NULL', PARK, 0.5], ['0', X0, 0.3], ['50', xOf(50), 0.3], ['100 %', xOf(100) - 0.02, 0.6]]) word(text, w, 0.2, x, TOP + 0.27, 0.03, group, { size: 0.86 })
  const tiles = rows.map((n) => { slab(TILE - 0.19, TILE + 0.19, rowY(n) - 0.155, rowY(n) + 0.155, 0.01, 0.06, rim, group, 0.015); return word(n > 16 ? 'RD' : String(n), 0.34, 0.275, TILE, rowY(n), 0.063, group, { size: n > 16 ? 0.72 : 0.92, ground: '#ffffff' }) })

  // —— who writes. Each one has a reel; its tape runs in his groove and pushes the token.
  const REEL = -2.24
  const writer = (n) => {
    const y = rowY(n), paint = mat('#ffffff', { rough: 0.4 }), g = part(), reel = part(g, REEL, y - 0.15, 0.1)
    rod('z', 0.15, 0.12, steel, 0, 0, 0, reel, 40); rod('z', 0.185, 0.015, rim, 0, 0, 0.07, reel, 40); rod('z', 0.185, 0.015, rim, 0, 0, -0.07, reel, 40)
    for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3; rod('z', 0.035, 0.02, dark, 0.11 * Math.cos(a), 0.11 * Math.sin(a), 0.074, reel, 16) }
    rod('z', 0.04, 0.1, brass, 0, 0, 0.06, reel, 20)
    const tape = add(new THREE.BoxGeometry(1, 0.075, 0.02).translate(0.5, 0, 0), paint, REEL, y, 0.06, g), token = part(g, PARK, y, 0.03)
    add(block(TOKEN, TOKEN, 0.24, 0.03), paint, 0, 0, 0, token); rod('z', 0.045, 0.02, dark, 0, 0, 0.245, token, 20)
    return { n, g, reel, tape, token, paint, x: PARK }
  }
  const writers = { sec: writer(2), op: writer(8), lap: writer(10), hor: writer(16) }
  const shelf = (y, to) => { slab(-3.22, -2.42, y - 0.05, y, 0, 0.5, rim, to, 0.012) }
  // safety: a fire sounder with its flashing lens
  const lens = mat('#d62f2a', { rough: 0.2, glow: 0.05, opacity: 0.92 })
  { const g = part(writers.sec.g, -2.83, rowY(2), 0); rod('z', 0.38, 0.12, shell, 0, 0, 0.07, g, 48); rod('z', 0.33, 0.14, mat('#c4242a', { rough: 0.4 }), 0, 0, 0.17, g, 48); add(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), lens, 0, 0, 0.24, g)
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rod('z', 0.018, 0.01, dark, 0.265 * Math.cos(a), 0.265 * Math.sin(a), 0.243, g, 10) } }
  // the operator, his hand on the crank of his reel
  const man = part(writers.op.g, -2.9, rowY(8) - 0.5, 0.26), crank = part(writers.op.reel), hand = V(0, 0, 0), shoulder = V(0.14, 0.52, 0.1), armRod = part(man)
  shelf(rowY(8) - 0.5, writers.op.g)
  add(new THREE.CapsuleGeometry(0.2, 0.3, 8, 24), cloth, 0, 0.36, 0, man); add(new THREE.SphereGeometry(0.17, 32, 20), skin, 0, 0.9, 0, man); add(new THREE.SphereGeometry(0.178, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), dark, 0, 0.915, -0.02, man)
  slab(-0.02, 0.15, -0.025, 0.025, 0.09, 0.115, steel, crank, 0.008); rod('z', 0.03, 0.14, dark, 0.13, 0, 0.17, crank, 16)
  const sleeve = add(new THREE.CylinderGeometry(0.06, 0.05, 1, 16), cloth, 0, 0, 0, armRod), fist = add(new THREE.SphereGeometry(0.065, 20, 14), skin, 0, 0, 0, man)
  // the schedule: a time switch, its dial of 24 hours, its ring of programme (pale by day, dark by night)
  const clock = part(writers.hor.g, -2.83, rowY(16) + 0.02, 0)
  slab(-0.4, 0.4, -0.42, 0.42, 0, 0.2, shell, clock, 0.05); rod('z', 0.35, 0.02, rim, 0, 0, 0.205, clock, 56)
  for (const [from, color] of [[0, '#f0c33c'], [Math.PI, '#3c4a63']]) add(new THREE.RingGeometry(0.25, 0.33, 40, 1, from, Math.PI), mat(color, { rough: 0.5 }), 0, 0, 0.218, clock).castShadow = false
  rod('z', 0.245, 0.01, mat('#ffffff'), 0, 0, 0.214, clock, 48)
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, m = slab(-0.006, 0.006, 0.2, 0.235, 0, 0.004, dark, part(clock, 0, 0, 0.219), 0.001); m.parent.rotation.z = a }
  const needle = part(clock, 0, 0, 0.225); slab(-0.016, 0.016, -0.05, 0.22, 0, 0.012, dark, needle, 0.005); rod('z', 0.035, 0.03, brass, 0, 0, 0.01, needle, 20)
  // a laptop somebody left connected
  const laptop = part(writers.lap.g, -2.84, rowY(10) - 0.3, 0.05); shelf(rowY(10) - 0.3, writers.lap.g)
  slab(-0.34, 0.34, 0, 0.035, 0, 0.42, steel, laptop, 0.012); { const lid = part(laptop, 0, 0.03, 0.03); lid.rotation.x = -0.18; slab(-0.34, 0.34, 0, 0.46, 0, 0.025, dark, lid, 0.012); add(new THREE.PlaneGeometry(0.6, 0.37), mat('#dfe9f5', { glow: 0.25 }), 0, 0.235, 0.028, lid).castShadow = false; for (let i = 0; i < 5; i++) slab(-0.24, -0.24 + [0.3, 0.42, 0.2, 0.36, 0.26][i], 0.36 - i * 0.062, 0.378 - i * 0.062, 0.028, 0.032, steel, lid, 0.002) }

  // —— Relinquish_Default: a token on a long screw, set with its knob
  const rd = { n: 17, paint: mat('#ffffff', { rough: 0.4 }), token: part(group, xOf(0), rowY(17), 0.03), x: xOf(0) }
  add(block(TOKEN, TOKEN, 0.24, 0.03), rd.paint, 0, 0, 0, rd.token); rod('z', 0.06, 0.02, brass, 0, 0, 0.245, rd.token, 24); slab(-0.05, 0.05, -0.01, 0.01, 0.25, 0.262, dark, rd.token, 0.002)
  rod('x', 0.028, 2.9, brass, -0.72, rowY(17), 0.07); const knob = part(group, -2.2, rowY(17), 0.07); rod('x', 0.1, 0.12, brass, 0, 0, 0, knob, 12)

  // —— the reader: two guides, the beam, its shuttle, the upright bar
  for (const x of [GUIDE_L, GUIDE_R]) { rod('y', 0.026, 6.32, steel, x, 0.36, 0.36); for (const y of [3.5, -2.83]) slab(x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0.02, 0.4, rim, group, 0.012) }
  const beam = part(), bar = part(), shuttle = part()
  const sliding = part(beam); slab(GUIDE_L, GUIDE_R, 0, 0.1, 0.06, 0.24, orange, sliding, 0.02); slab(GUIDE_L + 0.1, GUIDE_R - 0.1, -0.005, 0.01, 0.07, 0.23, dark, sliding, 0.003)
  for (const x of [GUIDE_L, GUIDE_R]) { rod('y', 0.062, 0.2, orange, x, 0.07, 0.36, beam); slab(x - 0.03, x + 0.03, 0.02, 0.09, 0.12, 0.36, orange, beam, 0.01) }
  slab(-0.15, 0.15, -0.02, 0.14, 0.25, 0.36, orange, shuttle, 0.025); slab(0.08, SIDE + 0.06, 0.01, 0.11, 0.33, 0.43, orange, shuttle, 0.02)
  const fork = part(shuttle); for (const x of [-0.13, 0.13]) slab(x - 0.022, x + 0.022, -0.17, 0.02, 0.17, 0.33, orange, fork, 0.008)
  for (const y of [RAIL, FOOT]) rod('x', 0.022, 2.5, steel, X0 + SPAN / 2 + 0.2, y, 0.47)
  for (const y of [RAIL, FOOT]) for (const x of [-1.46, 1]) slab(x - 0.03, x + 0.03, y - 0.04, y + 0.04, 0, 0.51, rim, group, 0.01)
  rod('y', 0.028, RAIL - FOOT, orange, 0, (RAIL + FOOT) / 2, 0.4, bar); for (const y of [RAIL, FOOT]) slab(-0.07, 0.07, y - 0.05, y + 0.05, 0.37, 0.51, orange, bar, 0.015); rod('z', 0.035, 0.2, steel, 0, FOOT, 0.58, bar, 18)

  // —— the slotted arm on the actuator's shaft, the rod and the damper in its duct
  slab(PIVOT[0] - 0.3, PIVOT[0] + 0.3, PIVOT[1] - 0.28, PIVOT[1] + 0.2, 0, 0.36, shell, group, 0.05); rod('z', 0.1, 0.1, rim, PIVOT[0], PIVOT[1], 0.4); rod('z', 0.05, 0.5, steel, PIVOT[0], PIVOT[1], 0.46)
  const arm = part(group, ...PIVOT, 0.54)
  { const s = new THREE.Shape(), long = ARM * Math.SQRT2 + 0.14, r = 0.075; s.absarc(0, 0, 0.1, Math.PI, 2 * Math.PI); s.lineTo(r, long - r); s.absarc(0, long - r, r, 0, Math.PI); s.closePath()
    const slot = new THREE.Path(); slot.absarc(0, ARM - 0.04, 0.037, Math.PI, 2 * Math.PI); slot.absarc(0, long - 0.1, 0.037, 0, Math.PI); slot.closePath(); s.holes.push(slot)
    add(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 24 }), orange, 0, 0, 0, arm) }
  rod('z', 0.045, 0.16, steel, 0, CRANK, 0.08, arm, 20)
  const duct = part(group, DUCT, 0, 0), BACK = -0.5, FACE = 0.42
  slab(-HALF - 0.04, HALF + 0.04, DEND, DTOP, BACK - 0.04, BACK, panel, duct, 0.01); for (const e of [-1, 1]) slab(e * (HALF + 0.02) - 0.02, e * (HALF + 0.02) + 0.02, DEND, DTOP, BACK, FACE, zinc, duct, 0.008)
  // the glass stops above the damper: its blades are seen bare
  const pane = add(new THREE.BoxGeometry(HALF * 2, DTOP - AXIS - 0.36, 0.01), glass, 0, (DTOP + AXIS + 0.36) / 2, FACE - 0.01, duct); pane.castShadow = pane.receiveShadow = false
  for (const y of [DTOP, 1.1, -1.1, AXIS + 0.36, AXIS - 0.36]) { slab(-HALF - 0.1, HALF + 0.1, y - 0.035, y + 0.035, FACE - 0.03, FACE + 0.03, rim, duct, 0.01); for (const e of [-1, 1]) slab(e * (HALF + 0.07) - 0.03, e * (HALF + 0.07) + 0.03, y - 0.035, y + 0.035, BACK, FACE, rim, duct, 0.01) }
  const wing = (() => { const s = new THREE.Shape(), a = 0.288; s.moveTo(-a, 0); s.quadraticCurveTo(0, 0.09, a, 0); s.quadraticCurveTo(0, -0.09, -a, 0); return new THREE.ExtrudeGeometry(s, { depth: FACE - BACK - 0.06, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 14 }) })()
  const blades = BLADES.map((x) => { const g = part(duct, x, AXIS, 0); add(wing, orange, 0, 0, BACK + 0.03, g); rod('z', 0.03, 0.3, steel, 0, 0, FACE + 0.08, g, 16); return g })
  const cranks = BLADES.map((x) => { const g = part(duct, x, AXIS, 0.52); slab(-0.04, 0.04, -0.06, CRANK + 0.05, 0, 0.03, steel, g, 0.012); rod('z', 0.035, 0.14, steel, 0, CRANK, 0.06, g, 16); return g })
  const A = V(0, 0, 0.64), B = V(0, 0, 0.64), push = part(), tie = part(), reach = Math.hypot(DUCT + BLADES[0] - PIVOT[0], AXIS - PIVOT[1])
  rod('x', 0.028, reach, steel, reach / 2, 0, 0, push, 16); for (const x of [0, reach]) add(new THREE.SphereGeometry(0.062, 20, 14), brass, x, 0, 0, push)
  push.rotation.z = Math.atan2(AXIS - PIVOT[1], DUCT + BLADES[0] - PIVOT[0]); slab(-0.06, 0.66, -0.03, 0.03, -0.02, 0.01, steel, tie, 0.01)
  // the air falls through the duct as fast as the damper lets it
  const air = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.014, 0.12, 4, 8), mat('#7c8ea3', { rough: 0.5 }), AIR), o = new THREE.Matrix4(); air.frustumCulled = false; duct.add(air)
  const bits = Array.from({ length: AIR }, (_, i) => ({ rank: (i * 0.61803398875 + 0.01) % 1, t: (i * 0.7548776662) % 1, x: ((i * 0.569840291) % 1 * 2 - 1) * (HALF - 0.05), z: BACK + 0.06 + (i * 0.3819660113) % 1 * (FACE - BACK - 0.14) }))

  // —— the motion
  let y = rowY(17) + TOKEN / 2, x = xOf(0), out = 0, rising = false, time = 0, first = true
  const near = (from, to, step) => (Math.abs(to - from) <= step ? to : from + Math.sign(to - from) * step), up = V(0, 1, 0), dir = V(0, 0, 0)
  const all = [...Object.values(writers), rd], HIGH = rowY(1) + 0.2
  const standing = (w) => w.g?.visible !== false && w.x > GUIDE_L + 0.12 // in the beam's way
  return {
    group,
    tags: { nsec: [-2.75, rowY(2) - 1.09, 0.3], nop: [-2.75, rowY(8) + 0.85, 0.3], nhor: [-2.75, rowY(16) + 0.68, 0.3], nlap: [-2.75, rowY(10) + 0.5, 0.3], sec: [-2.8, rowY(2) - 0.6, 0.3], op: [-2.8, rowY(8) - 0.78, 0.3], lap: [-2.8, rowY(10) - 0.6, 0.3], hor: [-2.8, rowY(16) - 0.66, 0.3],
      slot: () => [X0 + SPAN / 2, y - 0.34, 0.3], pv: [DUCT, AXIS + 0.9, 0.45], damper: [DUCT, AXIS + 1.36, 0.45], rd: [-2.25, FOOT - 0.3, 0.6] },
    update: (dt) => {
      // the exact state, not the eased sliders: a writer's number between two others means nothing
      const s = machine.state || machine.solve(machine.start), snap = !dt || first; first = false; time += dt
      for (const id in writers) {
        const w = writers[id], v = s.held[id]; w.g.visible = id === 'lap' ? Boolean(s.left) : id !== 'op' || !s.left
        const to = v == null ? PARK : xOf(v); w.x = snap ? to : near(w.x, to, dt * 5)
        w.token.position.x = w.x; w.tape.scale.x = w.x - REEL; w.reel.rotation.z = -(w.x - PARK) / 0.15
      }
      const to = xOf(s.rd); rd.x = snap ? to : near(rd.x, to, dt * 5); rd.token.position.x = rd.x; knob.rotation.x = rd.x * 12
      // the beam falls until a token stops it; to read a token put in above, it steps out, goes up and falls again
      let stop = 17; for (const w of all) if (w.n < stop && standing(w)) stop = w.n
      if (s.browse) stop = s.browse
      const floor = rowY(stop) + TOKEN / 2
      if (snap) { y = floor; out = 0; rising = false } else {
        if (!rising && floor > y + 0.02) rising = true
        if (rising) { out = near(out, 0.24, dt * 3); if (out > 0.2) y = near(y, s.browse ? floor : HIGH, dt * 18); if (y >= (s.browse ? floor : HIGH) - 1e-3) rising = false } else { out = near(out, 0, dt * 3); if (out < 0.05) y = near(y, floor, dt * 7.5) }
      }
      const landed = Math.abs(y - floor) < 1e-3 && !rising, held = all.find((w) => w.n === stop)
      if (landed && held && !s.browse) x = snap ? held.x : near(x, held.x, dt * 5.4)
      // green once the beam has found it, not before
      const found = landed && !s.browse ? stop : 0
      for (const id in writers) { const w = writers[id]; w.paint.color.copy(s.held[id] == null ? OUT : found === w.n ? GREEN : BLUE) }
      rd.paint.color.copy(found === 17 ? GREEN : OUT); tiles.forEach((t, i) => t.material.color.copy(found === i + 1 ? GREEN : s.full.includes(i + 1) ? BLUE : PLAIN))
      const off = landed && held && !s.browse ? Math.min(0.17, Math.abs(held.x - x) * 2) : 0.17
      beam.position.y = y; sliding.position.z = out; shuttle.position.set(x, y, out); fork.position.y = off; bar.position.x = x + SIDE; bar.position.z = out
      // the slotted arm, the rod, the blades: one angle
      const lean = Math.atan2(x + SIDE - PIVOT[0], ARM), open = Math.PI / 4 + lean
      arm.rotation.z = -lean; for (let i = 0; i < 2; i++) { blades[i].rotation.z = -open; cranks[i].rotation.z = -lean }
      A.set(PIVOT[0] + CRANK * Math.sin(lean), PIVOT[1] + CRANK * Math.cos(lean), 0.66); B.set(DUCT + BLADES[0] + CRANK * Math.sin(lean), AXIS + CRANK * Math.cos(lean), 0.6)
      push.position.copy(A); tie.position.copy(B)
      // the hand on the crank
      const a = writers.op.reel.rotation.z; hand.set(REEL + 0.13 * Math.cos(a) - man.position.x, rowY(8) - 0.15 + 0.13 * Math.sin(a) - man.position.y, 0.1)
      fist.position.copy(hand); dir.copy(hand).sub(shoulder); sleeve.scale.y = dir.length(); sleeve.position.copy(shoulder).addScaledVector(dir, 0.5); sleeve.quaternion.setFromUnitVectors(up, dir.normalize())
      needle.rotation.z = s.night ? -Math.PI * 0.85 - Math.PI / 4 : Math.PI / 5
      lens.emissiveIntensity = s.held.sec == null ? 0.05 : dt ? 0.9 + 0.7 * Math.sin(time * 9) : 1.2
      const q = Math.sin(open) ** 2, tall = DTOP - AXIS - 0.3, whole = DTOP - DEND - 0.14
      bits.forEach((b, i) => {
        const passes = b.rank < q; b.t = (b.t + dt * 0.42 * q) % 1
        const py = DTOP - 0.08 - b.t * (passes ? whole : tall), k = Math.max(0, 1 - Math.abs(py - AXIS) / 0.5), gap = Math.abs(b.x) < 0.3 ? b.x * 0.4 : Math.sign(b.x) * 0.48 // between the blades, or along a wall
        air.setMatrixAt(i, o.makeTranslation(b.x + (gap - b.x) * k, py, b.z))
      })
      air.instanceMatrix.needsUpdate = true
    },
  }
}
