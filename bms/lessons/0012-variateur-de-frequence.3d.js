// The drive of lesson 0012 with its cover swung open, the voltage at each of its stages, and the duct fan it drives. y is up; the power comes in at the top and leaves at the bottom.
// Built after: the photos of an opened PowerFlex 755 (iFixit, guide 96435: tall tray, terminals at one end, black capacitor cans standing on the board, grey flat cable, heatsink behind) and the circuit of the ABB ACH580-01 hardware manual (rectifier, DC link, inverter; L1 L2 L3, U V W).
// True: each diode lights while it conducts (highest phase above, lowest below), the bus is the top of the three line voltages, every pulse is a slice of the bus and keeps its height, its width follows the order,
// the green wave is the exact average of the pulses, its height follows its frequency (V/f), and a 4-pole field makes half a turn per period. The rotor follows at 96 % of it (slip). The three traces share one scale of time and one of voltage.
// Simplified: time is slowed 50 times; 625 pulses a second are drawn, a real drive cuts thousands; a transistor's light is the share of the time it conducts (it would flicker); coils light with the voltage, without the current's lag.
// The mains enters at one end and the motor leaves at the other, so that the power reads downwards: many drives have both at the bottom. Small drives keep both bridges in one module. The modules are shown without their lids.
export const view = { az: -0.2, el: 0.2, size: [10.6, 6.2], target: [-0.12, -0.12, 0] }

const TAU = 2 * Math.PI, WINDOW = 40, HALF = 1.6, PULSES = 26 // ms on a trace, ms of half a carrier period
const X0 = -1.9, X1 = 1.35, A = 0.64, Y = [1.7, 0, -1.3], DX = -3.1 // the traces: start, end, height of the peak, their zero lines; the middle of the drive
const clamp = (v) => Math.max(0, Math.min(1, v))

export const build = ({ THREE, mat, mesh, block, tube }) => {
  const group = new THREE.Group(), v3 = (...p) => new THREE.Vector3(...p)
  const shell = mat('#d5d8dc', { rough: 0.5 }), steel = mat('#8d929b', { metal: 0.6, rough: 0.35 }), alu = mat('#c3c7cd', { metal: 0.55, rough: 0.4 }), dark = mat('#2b2d32', { rough: 0.45 })
  const copper = mat('#96603b', { metal: 0.6, rough: 0.4 }), tin = mat('#b4b8be', { metal: 0.8, rough: 0.25 }), board = mat('#2f6b4f', { rough: 0.6 }), ceramic = mat('#eef0f2', { rough: 0.7 })
  const red = mat('#c4242a', { rough: 0.4 }), pale = mat('#dd8d90', { rough: 0.6 }), grey = mat('#6d7178', { rough: 0.55 }), green = mat('#2e7d32', { rough: 0.35 }), yellow = mat('#b7791f', { rough: 0.4 }), orange = mat('#e8641f', { rough: 0.35, metal: 0.1 })
  const box = (to, w, h, d, m, x, y, z, soft) => { const b = mesh(block(w, h, d, soft), m, x, y, z); to.add(b); return b }
  const rod = (to, r, h, m, x, y, z, sides = 28) => { const c = mesh(new THREE.CylinderGeometry(r, r, h, sides).rotateX(Math.PI / 2), m, x, y, z); to.add(c); return c } // its axis along z, its middle at z
  const wire = (to, m, r, ...pts) => to.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => v3(...p)), false, 'centripetal'), 60, r, 12), m))

  // —— the drive: fins and base plate behind, a tray open to the front
  const drive = new THREE.Group(); drive.position.x = DX; group.add(drive)
  for (let i = 0; i < 13; i++) box(drive, 0.05, 4.3, 0.75, alu, -0.84 + i * 0.14, 0, -1.2, 0.01)
  box(drive, 1.9, 4.7, 0.14, alu, 0, 0, -0.47, 0.02)
  for (const x of [-0.92, 0.92]) box(drive, 0.07, 4.7, 0.92, shell, x, 0, -0.4, 0.02)
  for (const y of [-2.32, 2.32]) box(drive, 1.9, 0.07, 0.92, shell, 0, y, -0.4, 0.02)
  box(drive, 1.74, 1.86, 0.07, board, 0, 0.09, -0.33, 0.01)

  // a power module without its lid: six chips on their ceramic, two per phase
  const arcs = []
  const moduleAt = (y, glow) => {
    const frame = new THREE.Shape(), hole = new THREE.Path(), rect = (s, w, h) => { s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h); s.lineTo(-w, h); s.closePath() }
    rect(frame, 0.76, 0.42); rect(hole, 0.65, 0.33); frame.holes.push(hole)
    drive.add(mesh(new THREE.ExtrudeGeometry(frame, { depth: 0.2, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), dark, 0, y, -0.32))
    box(drive, 1.3, 0.66, 0.05, ceramic, 0, y, -0.33, 0.005)
    return [0.16, -0.16].map((dy) => [-0.42, 0, 0.42].map((x) => {
      box(drive, 0.37, 0.28, 0.02, copper, x, y + dy, -0.28, 0.004)
      const skin = mat('#4a4d55', { rough: 0.3, metal: 0.3 }); skin.emissive.set(glow)
      box(drive, 0.19, 0.19, 0.03, skin, x - 0.05, y + dy, -0.26, 0.005)
      for (const n of [-0.05, 0, 0.05]) arcs.push([x + 0.06, y + dy + n, -0.235])
      return skin
    }))
  }
  const chip = new THREE.Color('#4a4d55'), shine = (skin, k) => { skin.emissiveIntensity = k; skin.color.copy(chip).multiplyScalar(1 - k * 0.9) } // a chip that conducts: its own colour goes, the light stays
  const diodes = moduleAt(1.42, '#e3000b'), gates = moduleAt(-1.3, '#12b32a')
  const bonds = new THREE.InstancedMesh(new THREE.TorusGeometry(0.075, 0.008, 6, 14, Math.PI).rotateX(Math.PI / 2).rotateX(Math.PI), tin, arcs.length)
  arcs.forEach((p, i) => bonds.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p))); drive.add(bonds)

  // the two bars of the bus, from one bridge to the other, between the cans
  for (const [x, m] of [[-0.085, copper], [0.085, tin]]) {
    box(drive, 0.11, 2.02, 0.05, m, x, 0.06, -0.1, 0.01)
    for (const y of [1.0, -0.88]) rod(drive, 0.04, 0.05, steel, x, y, -0.03, 6)
  }
  for (const [y, cable, out] of [[2.06, red, 1], [-2.04, green, -1]]) {
    box(drive, 1.3, 0.34, 0.42, dark, 0, y, -0.33, 0.03)
    for (const x of [-0.42, 0, 0.42]) {
      rod(drive, 0.09, 0.04, tin, x, y, 0.1); box(drive, 0.13, 0.025, 0.02, dark, x, y, 0.115, 0.004)
      box(drive, 0.13, 0.3, 0.05, copper, x, y - out * 0.27, -0.12, 0.01)
      const ring = mesh(new THREE.TorusGeometry(0.1, 0.035, 10, 28).rotateX(Math.PI / 2), dark, x, out * 2.36, -0.1); drive.add(ring)
      if (out > 0) wire(drive, cable, 0.075, [x, 2.2, -0.1], [x, 2.6, -0.1], [x, 4.2, -0.1])
    }
  }

  // the capacitors: cans that stand on the board; they come in when the bus is smoothed
  const cans = new THREE.Group(); drive.add(cans)
  const sleeve = mat('#25272d', { rough: 0.32 }), stripe = mat('#c9d3dc', { rough: 0.5 })
  const can = new THREE.LatheGeometry([[0, 0], [0.31, 0], [0.33, 0.02], [0.33, 0.97], [0.3, 1.02], [0.27, 1.03]].map((p) => new THREE.Vector2(...p)), 48).rotateX(Math.PI / 2)
  for (const x of [-0.52, 0.52]) for (const y of [0.55, -0.37]) {
    cans.add(mesh(can, sleeve, x, y, 0)); rod(cans, 0.275, 0.03, tin, x, y, 1.01, 40)
    for (const t of [0, 1]) { const score = box(cans, 0.36, 0.018, 0.01, steel, x, y, 1.022, 0.003); score.rotation.z = Math.PI / 4 + t * Math.PI / 2 }
    cans.add(mesh(new THREE.CylinderGeometry(0.333, 0.333, 0.9, 12, 1, true, 0, 0.55).rotateX(Math.PI / 2).rotateZ(x < 0 ? -0.3 : 3.9), stripe, x, y, 0.5))
  }

  // —— the cover, swung open to the left with the control board on it
  const door = new THREE.Group(); door.position.set(DX - 0.95, 0, 0.5); door.rotation.y = 0.3; group.add(door)
  box(door, 1.3, 4.6, 0.09, shell, -0.67, 0, -0.09, 0.03); box(door, 1.08, 3.5, 0.05, board, -0.67, 0.1, 0.02, 0.01)
  for (const y of [1.7, -1.7]) door.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.4, 20), steel, 0, y, -0.03))
  for (const [x, y, w, h] of [[-0.67, -0.42, 0.42, 0.42], [-0.35, -0.95, 0.2, 0.3], [-0.95, -0.95, 0.26, 0.2]]) box(door, w, h, 0.07, dark, x, y, 0.07, 0.01)
  box(door, 0.98, 0.22, 0.2, dark, -0.67, -1.45, 0.05, 0.02)
  for (let i = 0; i < 6; i++) rod(door, 0.045, 0.03, tin, -1.04 + i * 0.148, -1.45, 0.255, 16)
  for (const [i, x] of [[1, -0.89], [2, -0.74]]) wire(door, yellow, 0.035, [x, -1.5, 0.16], [x, -1.75, 0.2], [x - 0.1 + i * 0.05, -2.3, 0.3], [x - 0.4 + i * 0.05, -3.9, 0.4])
  // two bars of ten lamps, one lamp per volt: what is asked, what comes out
  for (const x of [-0.9, -0.44]) box(door, 0.3, 1.56, 0.07, dark, x, 0.9, 0.07, 0.02)
  const lamps = new THREE.InstancedMesh(block(0.2, 0.1, 0.03, 0.01), new THREE.MeshBasicMaterial(), 20); door.add(lamps)
  lamps.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(60), 3)
  for (let i = 0; i < 20; i++) lamps.setMatrixAt(i, new THREE.Matrix4().makeTranslation(i < 10 ? -0.9 : -0.44, 0.225 + (i % 10) * 0.15, 0.135))
  const lampOff = new THREE.Color('#4a4d52'), lampAsk = new THREE.Color('#f5b638'), lampOut = new THREE.Color('#43d14b'), tone = new THREE.Color()
  const lampSkin = new THREE.MeshBasicMaterial(), lamp = mesh(new THREE.SphereGeometry(0.085, 24, 16), lampSkin, -0.67, 2.03, 0.02); door.add(lamp)
  const lampGood = new THREE.Color('#35c46a'), lampBad = new THREE.Color('#ff2020')
  for (let i = 0; i < 9; i++) { const o = i * 0.045; wire(group, alu, 0.022, [DX - 1.25, -0.25 - o, 0.72], [DX - 1.0, -0.4 - o, 0.95], [DX - 0.72, -0.85 - o * 0.9, 0.55], [DX - 0.66, -1.12 - o * 0.9, -0.1]) }
  box(drive, 0.12, 0.44, 0.1, dark, -0.66, -1.3, -0.16, 0.02)

  // —— a trace: a band whose top and bottom edges are redrawn at each frame
  const band = (material, z0, z1, n) => {
    // four faces (top, bottom, front, back), two rows of points each
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 8 * 3), nor = new Float32Array(n * 8 * 3), idx = []
    const faces = [[0, z1, 0, z0], [1, z0, 1, z1], [1, z1, 0, z1], [0, z0, 1, z0]] // [edge, z] of both rows
    faces.forEach(([, za, , zb], f) => { for (let i = 0; i < n; i++) {
      const a = (f * 2 * n + i) * 3, b = a + n * 3
      pos[a] = pos[b] = X0 + (X1 - X0) * i / (n - 1); pos[a + 2] = za; pos[b + 2] = zb
      if (f > 1) nor[a + 2] = nor[b + 2] = f === 2 ? 1 : -1
      if (i) { const p = f * 2 * n + i, q = p + n; idx.push(p - 1, p, q, p - 1, q, q - 1) }
    } })
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx)
    const m = mesh(g, material); m.frustumCulled = false; material.side = THREE.DoubleSide
    const edge = [new Float32Array(n), new Float32Array(n)]
    return { mesh: m, draw: (at, zero, thick) => {
      const dx = (X1 - X0) / (n - 1), age = WINDOW / (n - 1)
      for (let i = 0; i < n; i++) edge[0][i] = zero + A * at(i * age)
      for (let i = 0; i < n; i++) { // as thick on a slope as on the flat; no thickness: filled down to zero
        const s = (edge[0][Math.min(n - 1, i + 1)] - edge[0][Math.max(0, i - 1)]) / (2 * dx)
        edge[1][i] = thick ? edge[0][i] - thick * Math.hypot(1, s) : zero
        const l = Math.hypot(1, s)
        for (const r of [0, n]) { const t = (r + i) * 3, b = t + 2 * n * 3; nor[t] = -s / l; nor[t + 1] = 1 / l; nor[b] = thick ? s / l : 0; nor[b + 1] = thick ? -1 / l : -1 }
      }
      for (let f = 0; f < 4; f++) for (let i = 0; i < n; i++) { const a = (f * 2 * n + i) * 3; pos[a + 1] = edge[faces[f][0]][i]; pos[a + n * 3 + 1] = edge[faces[f][2]][i] }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true
    } }
  }
  const traces = new THREE.Group(); group.add(traces)
  const mains = [band(red, 0.2, 0.55, 130), band(pale, -0.25, 0, 90), band(pale, -0.65, -0.4, 90)], bus = band(grey, 0.05, 0.25, 150), wave = band(green, 0.3, 0.55, 130)
  for (const y of Y) traces.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, X1 - X0 + 0.4, 10).rotateZ(Math.PI / 2), dark, (X0 + X1) / 2 - 0.12, y, 0.15))
  for (const b of [...mains, bus, wave]) traces.add(b.mesh)
  const pulses = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.2).translate(0.5, 0.5, 0.15), grey, PULSES); pulses.frustumCulled = false; pulses.castShadow = true; traces.add(pulses)

  // —— the duct fan, seen from the motor's side: round casing, motor on three arms with its rear shield off, blades behind
  const fan = new THREE.Group(); fan.position.set(3.3, -0.78, 0); fan.rotation.y = -0.42; group.add(fan)
  const turned = (pts, m, sides = 72) => { const l = mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), sides).rotateX(Math.PI / 2), m); fan.add(l); return l } // [radius, z]
  turned([[1.5, -0.8], [1.68, -0.8], [1.68, -0.74], [1.55, -0.72], [1.55, 0.42], [1.68, 0.44], [1.68, 0.5], [1.5, 0.5], [1.5, -0.8]], shell, 96)
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; rod(fan, 0.035, 0.05, steel, 1.615 * Math.cos(a), 1.615 * Math.sin(a), 0.51, 6) }
  for (const x of [-0.85, 0.85]) { box(fan, 0.34, 0.62, 0.9, steel, x, -1.62, -0.6, 0.03); box(fan, 0.6, 0.08, 1.1, steel, x, -1.93, -0.7, 0.02) }
  for (const a of [90, 210, 330]) { const arm = new THREE.Group(); box(arm, 0.9, 0.12, 0.3, steel, 1.08, 0, 0, 0.02); arm.rotation.z = a * Math.PI / 180; fan.add(arm) }
  turned([[0.62, -0.1], [0.7, -0.1], [0.7, 0.72], [0.62, 0.72], [0.62, -0.1]], alu); turned([[0, -0.1], [0.66, -0.1]], alu)
  const fins = new THREE.InstancedMesh(block(0.1, 0.022, 0.78, 0.005), alu, 40); fins.castShadow = true; fan.add(fins)
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; fins.setMatrixAt(i, new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(0.74, 0, -0.08))) }
  // the stator: a ring of steel with twelve slots, a coil side in each
  const ring = new THREE.Shape(), bore = new THREE.Path(); ring.absarc(0, 0, 0.625, 0, TAU)
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; for (const [r, d] of [[0.34, -0.16], [0.34, -0.1], [0.53, -0.12], [0.53, 0.12], [0.34, 0.1], [0.34, 0.16]]) bore[i || d > -0.16 || r > 0.34 ? 'lineTo' : 'moveTo'](r * Math.cos(a + d), r * Math.sin(a + d)) }
  bore.closePath(); ring.holes.push(bore)
  fan.add(mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.6, bevelEnabled: false, curveSegments: 64 }), steel))
  const coils = Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * TAU, skin = mat('#c77b42', { rough: 0.4, metal: 0.2 }), c = mesh(new THREE.CapsuleGeometry(0.06, 0.62, 6, 16).rotateX(Math.PI / 2).scale(1.35, 0.85, 1), skin, 0.44 * Math.cos(a), 0.44 * Math.sin(a), 0.36)
    c.rotation.z = a; fan.add(c); return skin
  })
  const unlit = new THREE.Color('#9a6238'), lit = new THREE.Color('#37c445')

  const rotor = new THREE.Group(); fan.add(rotor)
  rod(rotor, 0.315, 0.58, steel, 0, 0, 0.31, 48); rod(rotor, 0.27, 0.06, alu, 0, 0, 0.63, 48); rod(rotor, 0.1, 1.5, orange, 0, 0, 0.1, 32)
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, peg = box(rotor, 0.1, 0.035, 0.07, i ? alu : orange, 0.2 * Math.cos(a), 0.2 * Math.sin(a), 0.65, 0.008); peg.rotation.z = a }
  rod(rotor, 0.5, 0.34, dark, 0, 0, -0.45, 48)
  const blade = new THREE.BoxGeometry(1, 1, 0.035, 14, 8, 1), p = blade.attributes.position
  for (let i = 0; i < p.count; i++) { // from a flat plate to a twisted blade: wide and steep at the hub, flatter at the tip
    const t = p.getX(i) + 0.5, c = p.getY(i) * (0.5 + 0.34 * Math.sin(Math.PI * (0.15 + 0.7 * t))), pitch = 0.85 - 0.42 * t, r = 0.46 + 1.0 * t, z = p.getZ(i) + 0.25 * c * c
    const off = c * Math.cos(pitch) + z * Math.sin(pitch) + 0.12 * t * t
    p.setXYZ(i, r * Math.cos(off / r), r * Math.sin(off / r), -0.45 - c * Math.sin(pitch) + z * Math.cos(pitch))
  }
  blade.computeVertexNormals()
  for (let i = 0; i < 7; i++) { const b = mesh(blade, orange); b.rotation.z = i / 7 * TAU; rotor.add(b) }
  box(fan, 0.36, 0.26, 0.4, dark, 0, -0.82, 0.14, 0.03)
  for (const i of [-1, 0, 1]) wire(group, green, 0.06, [DX + i * 0.42, -2.1, -0.1], [DX + i * 0.42, -2.45, -0.1], [DX + 0.35 + i * 0.3, -2.72 - i * 0.05, 0], [-1.9, -2.8, 0.1 + i * 0.14], [1, -2.8, 0.1 + i * 0.14], [2.6, -2.72, 0.2 + i * 0.12], [3.05 + i * 0.08, -2.3, 0.3], [3.1 + i * 0.08, -1.66, 0.3])

  // the two names inside the motor, on a pointer
  const pointers = new THREE.Group(), ends = [[[0.25, 0.4, 0.74], [0.85, 1.05, 0.9]], [[0.16, -0.12, 0.72], [0.85, -0.8, 0.95]]].map((l) => l.map((p) => v3(...p))); fan.add(pointers)
  for (const [a, b] of ends) pointers.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.012, 8), dark), mesh(new THREE.SphereGeometry(0.03, 16, 12), dark, ...a))
  fan.updateMatrixWorld(true)
  const [coilsAt, rotorAt] = ends.map(([, b]) => fan.localToWorld(b.clone()).toArray())

  // —— the electricity. Angles in radians, times in ms; `age` is how long ago a point of a trace left the drive
  const line = (angle, n) => Math.sin(angle - n * TAU / 3)
  let now = 0, grid = 0, field = 0, turn = 0, speed = 0, hz = 0, level = 0, smooth = 1, ramping = false
  const atMains = [0, 1, 2].map((n) => (age) => line(grid - age * TAU / 20, n))
  const atBus = (age) => { const g = grid - age * TAU / 20, top = Math.max(Math.abs(line(g, 0)), Math.abs(line(g, 1)), Math.abs(line(g, 2))); return 0.955 + (top - 0.955) * (1 - 0.94 * smooth) }
  // what each of the three legs is asked, -1 to 1, its third harmonic included so that the full mains voltage can be reached
  const leg = (angle, n) => level * 1.1547 * (line(angle, n) + Math.sin(3 * angle) / 6)
  const atWave = (age) => { const a = field - age * TAU * hz / 1000; return 0.955 * (leg(a, 0) - leg(a, 1)) / 2 }
  const m4 = new THREE.Matrix4(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  return {
    group,
    tags: { mains: [1.0, 2.72, 0], bus: [0, -0.36, 0.3], out: [-0.1, -2.8, 0.3], order: [-5.0, -2.05, 0.6], speed: [3.5, 1.3, 0], rect: [-3.1, 2.75, 0], caps: [-3.1, -0.9, 0.7], inv: [-3.1, -1.98, 0.5], fault: [-4.7, 2.5, 0.5], coils: coilsAt, rotor: rotorAt },
    update: (dt, { v = 5, smooth: s = 1, cut = 1, ramp = 0, fault = 0, near = 0 }) => {
      const ms = dt * 20, asked = cut * v * 5
      if (ramp > 0.5 && !ramping) hz = calm ? asked : 0
      ramping = ramp > 0.5; smooth = s
      if (ramping && !calm) hz += Math.max(-7 * dt, Math.min(7 * dt, asked - hz)); else hz = asked
      const running = fault > 0.5 ? 0 : 1, real = hz * 0.96 * running
      // a fault cuts the current at once; the wheel coasts to a stop
      speed = running || calm ? real : speed * Math.exp(-dt * 1.1)
      level = hz / 50
      now += ms; grid = (grid + ms * TAU / 20) % TAU; field = (field + ms * TAU * hz / 1000) % (2 * TAU); turn = (turn + ms * TAU * speed / 2000) % TAU
      rotor.rotation.z = turn

      traces.visible = near < 0.5; pointers.visible = !traces.visible
      mains.forEach((b, n) => b.draw(atMains[n], Y[0], 0.055)); bus.draw(atBus, Y[1], 0)
      const shown = cut > 0.02 && running > 0 && near < 0.5, powered = cut > 0.02 && running > 0
      wave.mesh.visible = pulses.visible = shown
      if (shown) {
        wave.draw(atWave, Y[2], 0.06)
        const first = Math.floor(now / HALF)
        for (let i = 0; i < PULSES; i++) {
          // one slice per half period of the carrier: between the moments the two legs switch
          const k = first - i, a = field - (now - (k + 0.5) * HALF) * TAU * hz / 1000, u = leg(a, 0), w = leg(a, 1), lo = (1 + Math.min(u, w)) / 2, hi = (1 + Math.max(u, w)) / 2, up = k % 2 === 0
          const from = now - (k + (up ? hi : 1 - lo)) * HALF, to = now - (k + (up ? lo : 1 - hi)) * HALF, x = clamp(from / WINDOW), x2 = clamp(to / WINDOW), high = 0.955 * A * (u > w ? 1 : -1)
          m4.makeScale(Math.max(1e-5, (x2 - x) * (X1 - X0)), x2 - x > 5e-4 ? Math.abs(high) : 1e-5, 1).setPosition(X0 + x * (X1 - X0), Y[2] + Math.min(0, high), 0); pulses.setMatrixAt(i, m4)
        }
        pulses.instanceMatrix.needsUpdate = true
      }
      // the diode of the highest phase and the one of the lowest: a line voltage is the gap between two phases, a twelfth of a turn ahead of the first
      for (let n = 0; n < 3; n++) {
        const me = line(grid - TAU / 12, n), a = line(grid - TAU / 12, (n + 1) % 3), b = line(grid - TAU / 12, (n + 2) % 3)
        shine(diodes[0][n], clamp((me - Math.max(a, b)) * 9 + 0.5)); shine(diodes[1][n], clamp((Math.min(a, b) - me) * 9 + 0.5))
        const duty = (1 + leg(field, n)) / 2, on = running * cut
        shine(gates[0][n], duty * duty * on); shine(gates[1][n], (1 - duty) * (1 - duty) * on)
      }
      for (let i = 0; i < 12; i++) { const c = Math.cos(field - i * TAU / 6), k = powered && hz > 0.2 ? c * c : 0; coils[i].color.lerpColors(unlit, lit, k); coils[i].emissive.copy(lit).multiplyScalar(k * 0.55) }
      cans.visible = smooth > 0.03; cans.position.z = -0.28 + (1 - smooth) * 1.6; cans.scale.setScalar(Math.max(0.03, Math.min(1, smooth * 2.5)))
      for (let i = 0; i < 20; i++) lamps.setColorAt(i, tone.copy(lampOff).lerp(i < 10 ? lampAsk : lampOut, clamp((i < 10 ? v : hz * running / 5) - (i % 10))))
      lamps.instanceColor.needsUpdate = true
      lampSkin.color.copy(running ? lampGood : lampBad)
    },
  }
}
