// The control loop of lesson 0002 as one ring, read clockwise: the probe on top of a supply duct cut open, its cable down to the controller, the order back to the actuator, the valve it pushes, the hot water up into the coil, the air to the probe. y is up.
// Places and parts come from public data sheets: probe housing flat on the duct, its cable leaving sideways (Siemens QAM21), a valve whose stem lies flat with the actuator beside it, water from A to AB, opened by the stem pushed in (Siemens VVG44 and SAS61).
// Amber is the signal, orange what the actuator moves, blue to violet to red the temperature of the air, red the hot water.
// Simplified: one row of four tubes is drawn and its water is seen through the wall; valve, actuator, probe and controller are far larger than they would be beside this duct; the actuator's gears show the principle (motor, gear, rack), not one model;
// no fan; the coil stands 0.5 m or more before a real probe.
// Every temperature and opening comes from state() in the lesson's scene file, the function that writes the figures.
export const view = { az: -0.16, el: 0.13, size: [7.3, 7.5], target: [0.02, 0.14, 0] }

const DUCT = { x0: -3.35, x1: 2.75, y0: 1.27, y1: 2.88, back: -1.5 }
const TUBES = [-1.4, -1.78, -2.16, -2.54], FIN0 = 1.56, FIN1 = 2.58 // the water climbs the first tube
const VX = -1.4, VY = -1.5, S = 1.25, STROKE = 0.3 * S // the valve: its seat, its scale, its travel
const PROBE = 2.0, AIR = 130, DROPS = 210, STEPS = 400, TAIL = 6

export const build = ({ THREE, mat, mesh, block }) => {
  const { state, SET, num, deg } = window.SCENE.machine
  const group = new THREE.Group(), V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), clamp = (x) => Math.max(0, Math.min(1, x))

  // —— the links of the chain: each has its own materials, so that one can stay in colour while the others go pale
  const links = {}, pale = C('#e4e6e9')
  const link = (name, needs, focus) => {
    const g = new THREE.Group(), skins = []; group.add(g)
    const own = (color, options) => { const m = mat(color, options); skins.push({ m, base: m.color.clone() }); return m }
    return links[name] = { g, skins, own, needs, focus, lit: 1 }
  }
  const coil = link('coil', 1, [1]), valve = link('valve', 1, [5]), act = link('act', 1, [4, 5]), probe = link('probe', 2, [2, 3]), ctrl = link('ctrl', 3, [3]), cableIn = link('cableIn', 3, [3]), cableOut = link('cableOut', 4, [4])

  const add = (to, geometry, material, x = 0, y = 0, z = 0) => { const m = mesh(geometry, material, x, y, z); (to.g || to).add(m); return m }
  const slab = (to, x0, x1, y0, y1, z0, z1, material, soft = 0.02) => add(to, block(x1 - x0, y1 - y0, z1 - z0, soft), material, (x0 + x1) / 2, (y0 + y1) / 2, z0)
  const along = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] }
  const rod = (to, axis, r, len, material, x, y, z, sides = 32) => { const m = add(to, new THREE.CylinderGeometry(r, r, len, sides), material, x, y, z); m.rotation.set(...along[axis]); return m }
  const many = (to, geometry, material, places) => { const m = new THREE.InstancedMesh(geometry, material, places.length), o = new THREE.Matrix4(); places.forEach((p, i) => m.setMatrixAt(i, o.makeTranslation(...p))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; (to.g || to).add(m); return m }
  const tinted = (to, geometry, count) => { const m = many(to, geometry, new THREE.MeshStandardMaterial({ roughness: 0.35 }), Array.from({ length: count }, () => [0, 0, -50])); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3); m.castShadow = false; return m }
  const shape = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  const plate = (to, pts, depth, material, x, y, z, bevel = 0.012) => add(to, new THREE.ExtrudeGeometry(shape(pts), { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }), material, x, y, z)
  // a pipe or a cable: straight runs and rounded corners
  const route = (pts, bend = 0.12) => {
    const p = pts.map((q) => V(...q)), path = new THREE.CurvePath(); let from = p[0]
    for (let i = 1; i < p.length - 1; i++) {
      const before = p[i].distanceTo(p[i - 1]), after = p[i].distanceTo(p[i + 1]), r = Math.min(bend, before / 2, after / 2), a = p[i].clone().lerp(p[i - 1], r / before), b = p[i].clone().lerp(p[i + 1], r / after)
      if (from.distanceTo(a) > 1e-4) path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, p[i], b)); from = b
    }
    path.add(new THREE.LineCurve3(from, p[p.length - 1])); return path
  }
  const pipe = (to, path, r, material, sides = 18) => add(to, new THREE.TubeGeometry(path, Math.ceil(path.getLength() * 22), r, sides), material)
  const glass = (own, color = '#dfe8ee', opacity = 0.34) => { const m = own(color, { rough: 0.12, opacity }); m.depthWrite = false; return m }

  // —— the duct, its near side off: sheet metal, insulation, the two flanged ends
  const shell = link('shell', 1, [1, 2, 3, 4, 5]) // never pales
  const zinc = shell.own('#c6cbd1', { metal: 0.5, rough: 0.42 }), inner = shell.own('#eef0f2', { rough: 0.85 }), wool = shell.own('#efe3c2', { rough: 1 }), frame = shell.own('#9aa0a9', { metal: 0.6, rough: 0.35 })
  const { x0, x1, y0, y1, back } = DUCT
  for (const [a, b, c] of [[y0 - 0.035, y0, -1], [y1, y1 + 0.035, 1]]) {
    slab(shell, x0, x1, a, b, back, 0, zinc, 0.01)
    const [d, e] = c < 0 ? [a - 0.11, a] : [b, b + 0.11]
    slab(shell, x0 + 0.12, x1 - 0.12, d, e, back, -0.01, wool, 0.02)
  }
  slab(shell, x0, x1, y0 - 0.03, y1 + 0.03, back - 0.05, back, inner, 0.01).receiveShadow = false // the light cut by the duct's edge would read as an object
  for (const x of [x0, x1 - 0.1]) { slab(shell, x, x + 0.1, y0 - 0.2, y0, back - 0.1, 0.05, frame); slab(shell, x, x + 0.1, y1, y1 + 0.2, back - 0.1, 0.05, frame); slab(shell, x, x + 0.1, y0 - 0.2, y1 + 0.2, back - 0.2, back - 0.05, frame) }

  // —— the coil: aluminium fins lying flat, the air slides between them; one tube that goes up and down through them
  const fin = coil.own('#d3d9de', { metal: 0.45, rough: 0.4 }), finHot = C('#f2a497'), finCold = C('#d3d9de'), brass = coil.own('#b8954a', { metal: 0.8, rough: 0.3 }), tube = glass(coil.own)
  const fins = []; for (let y = FIN0; y <= FIN1 + 0.001; y += 0.102) fins.push([-1.97, y, -0.74])
  many(coil, new THREE.BoxGeometry(1.5, 0.022, 1.42), fin, fins)
  for (const x of [-2.72, -1.22]) slab(coil, x - 0.02, x + 0.02, FIN0 - 0.06, FIN1 + 0.06, -1.44, -1.3, brass, 0.008)
  const top = FIN1 + 0.06, low = FIN0 - 0.05, turn = (a, b, y, s) => { const r = (a - b) / 2; return [[a, y, 0], [a, y + s * r * 1.05, 0], [b, y + s * r * 1.05, 0], [b, y, 0]] }
  const serpentine = [[VX, VY + 0.9, 0], ...turn(TUBES[0], TUBES[1], top, 1).slice(1, 3), ...turn(TUBES[1], TUBES[2], low, -1).slice(1, 3), ...turn(TUBES[2], TUBES[3], top, 1).slice(1, 3), [TUBES[3], -3.3, 0]]
  const coilPath = route(serpentine, 0.19)
  pipe(coil, coilPath, 0.1, tube)
  for (const x of [TUBES[0], TUBES[3]]) { rod(coil, 'y', 0.16, 0.06, brass, x, y0 - 0.17, 0); rod(coil, 'y', 0.15, 0.14, brass, x, 0.55, 0, 6) }
  rod(coil, 'y', 0.14, 0.1, brass, TUBES[3], -3.25, 0)

  // —— the valve cut open along its axis: water in from below, through the seat, out at the top; the plug stands beyond the seat and the stem pushes it away
  const iron = valve.own('#aeb4bd', { metal: 0.35, rough: 0.5 }), hollow = valve.own('#dfe3e7', { rough: 0.85 }), seatRing = valve.own('#b8893f', { metal: 0.85, rough: 0.28 }), nut = valve.own('#b8954a', { metal: 0.8, rough: 0.3 }), steel = valve.own('#555a63', { metal: 0.7, rough: 0.3 })
  const k = (pts) => pts.map(([x, y]) => [x * S, y * S]), DEPTH = 0.5
  const LEFT = k([[-0.3, -0.8], [-0.17, -0.8], [-0.17, -0.56], [-0.46, -0.44], [-0.46, 0.3], [0, 0.3], [0, 0.18], [0.1, 0.18], [0.1, 0.36], [-0.04, 0.46], [-0.17, 0.56], [-0.17, 0.8], [-0.3, 0.8], [-0.3, 0.62], [-0.58, 0.5], [-0.58, -0.5], [-0.3, -0.62]])
  const HIGH = k([[0.3, 0.8], [0.17, 0.8], [0.17, 0.55], [0.46, 0.44], [0.46, 0.1], [0.82, 0.1], [0.82, 0.22], [0.58, 0.22], [0.58, 0.5], [0.3, 0.62]])
  const LOW = k([[0.3, -0.8], [0.17, -0.8], [0.17, -0.56], [0.06, -0.46], [0, -0.36], [0, -0.18], [0.1, -0.18], [0.1, -0.3], [0.46, -0.3], [0.46, -0.1], [0.82, -0.1], [0.82, -0.22], [0.58, -0.22], [0.58, -0.5], [0.3, -0.62]])
  const OUTLINE = k([[-0.3, -0.8], [0.3, -0.8], [0.3, -0.62], [0.58, -0.5], [0.58, -0.22], [0.82, -0.22], [0.82, 0.22], [0.58, 0.22], [0.58, 0.5], [0.3, 0.62], [0.3, 0.8], [-0.3, 0.8], [-0.3, 0.62], [-0.58, 0.5], [-0.58, -0.5], [-0.3, -0.62]])
  for (const wall of [LEFT, HIGH, LOW]) plate(valve, wall, DEPTH, iron, VX, VY, -DEPTH)
  plate(valve, OUTLINE, 0.08, hollow, VX, VY, -DEPTH - 0.09, 0)
  add(valve, new THREE.TorusGeometry(0.2 * S, 0.035, 12, 32, Math.PI).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2), seatRing, VX + 0.03, VY, 0)
  for (const s of [-1, 1]) rod(valve, 'y', 0.28, 0.2, nut, VX, VY + s * 0.94, -0.06, 6)
  const feed = route([[VX, VY - 1, 0], [VX, -3.3, 0]])
  pipe(valve, feed, 0.1, glass(valve.own)); rod(valve, 'y', 0.14, 0.1, nut, VX, -3.25, 0)
  // what the actuator moves: plug, stem, rack and pointer
  const slider = new THREE.Group(); slider.position.set(VX, VY, 0); act.g.add(slider)
  const orange = act.own('#e8641f', { rough: 0.35, metal: 0.1 }), shaft = act.own('#8d929b', { metal: 0.75, rough: 0.25 })
  const profile = [[0, 0.16], [0.07, 0.15], [0.14, 0.02], [0.165, 0], [0.25, -0.01], [0.25, -0.1], [0.22, -0.12], [0, -0.12]].map(([r, h]) => new THREE.Vector2(r * S, h * S))
  add(slider, new THREE.LatheGeometry(profile.reverse(), 48), orange).rotation.z = -Math.PI / 2
  rod(slider, 'x', 0.05, 2.1, shaft, 1.15, 0, 0)

  // —— the actuator, its cover off: motor, reducing gear, pinion on the rack of the stem
  const AX = -0.3, AR = 0.95, AB = -2.2, AT = -0.95
  const body = act.own('#dfe2e6', { rough: 0.5 }), rim = act.own('#8b919a', { rough: 0.5 }), dark = act.own('#3b3f46', { rough: 0.6 }), pcb = act.own('#2f8f63', { rough: 0.6 }), gearSkin = act.own('#f0f1f3', { rough: 0.45 }), copper = act.own('#b06a3c', { metal: 0.7, rough: 0.35 })
  slab(act, AX, AR, AB, AT, -0.55, -0.45, body, 0.05)
  for (const [a, b, c, d] of [[AX, AR, AT - 0.07, AT], [AX, AR, AB, AB + 0.07], [AR - 0.07, AR, AB, AT], [AX, AX + 0.07, AB, VY - 0.12], [AX, AX + 0.07, VY + 0.12, AT]]) slab(act, a, b, c, d, -0.5, 0.06, rim, 0.02)
  rod(act, 'x', 0.17, 0.2, shaft, AX - 0.1, VY, -0.05, 6)
  const gear = (r, teeth, h) => { const pts = []; for (let i = 0; i < teeth; i++) for (const [f, q] of [[0, -1], [0.28, 1], [0.5, 1], [0.78, -1]]) { const a = (i + f) * 2 * Math.PI / teeth; pts.push([Math.cos(a) * (r + q * 0.022), Math.sin(a) * (r + q * 0.022)]) } return new THREE.ExtrudeGeometry(shape(pts), { depth: h, bevelEnabled: false }) }
  const R1 = 0.13, R2 = 0.27, R3 = 0.085, GX = 0.2, GY = VY - 0.09 - R1, MX = GX + 0.3, MY = GY - 0.19 // pinion on the rack, big wheel on its shaft, the motor's pinion
  const wheel = new THREE.Group(); wheel.position.set(GX, GY, 0); act.g.add(wheel); add(wheel, gear(R2, 32, 0.08), gearSkin, 0, 0, -0.2); add(wheel, gear(R1, 15, 0.16), orange, 0, 0, -0.1); rod(wheel, 'z', 0.035, 0.1, shaft, 0, 0, 0.06); slab(wheel, 0.15, 0.2, -0.025, 0.025, -0.12, -0.11, dark, 0.004)
  rod(act, 'z', 0.19, 0.2, copper, MX, MY, -0.34); rod(act, 'z', 0.15, 0.05, dark, MX, MY, -0.24)
  const drive = new THREE.Group(); drive.position.set(MX, MY, 0); act.g.add(drive); add(drive, gear(R3, 10, 0.1), gearSkin, 0, 0, -0.21); rod(drive, 'z', 0.022, 0.1, shaft, 0, 0, -0.08)
  const teeth = [[0, 0]]; const RACK = 0.98; for (let i = 0; i < 18; i++) { const x = i * RACK / 18; teeth.push([x + 0.008, -0.045], [x + 0.026, -0.045], [x + 0.04, 0]) } teeth.push([RACK, 0], [RACK, 0.07], [0, 0.07])
  plate(slider, teeth, 0.14, orange, 1.33, -0.07, -0.08, 0)
  // the scale above the stem and its pointer
  slab(act, 0.02, 0.56, VY + 0.24, VY + 0.36, -0.08, -0.05, body, 0.01)
  for (let i = 0; i <= 4; i++) slab(act, 0.09 + i * STROKE / 4 - 0.008, 0.09 + i * STROKE / 4 + 0.008, VY + (i % 2 ? 0.29 : 0.26), VY + 0.35, -0.05, -0.04, dark, 0.002)
  plate(slider, [[-0.05, 0], [0.05, 0], [0.018, 0.17], [-0.018, 0.17]], 0.03, orange, 0.09 + STROKE - VX, 0.06, -0.02, 0.004)
  slab(act, 0.34, AR - 0.1, AT - 0.24, AT - 0.1, -0.44, -0.38, pcb, 0.01); slab(act, 0.5, 0.78, AT - 0.22, AT - 0.12, -0.38, -0.28, dark, 0.01)

  // —— the probe on the duct: housing, neck, stem in the air, the resistance behind a cut in its tip
  const shellP = probe.own('#f2f3f5', { rough: 0.45 }), lid = probe.own('#cfd4da', { rough: 0.5 }), steelP = probe.own('#9aa1ab', { metal: 0.75, rough: 0.25 }), wireP = probe.own('#d98a00', { rough: 0.4 }), darkP = probe.own('#3b3f46', { rough: 0.6 }), chip = probe.own('#1d5fbf', { rough: 0.35 })
  slab(probe, PROBE - 0.4, PROBE + 0.34, y1 + 0.34, y1 + 0.72, -0.35, 0.2, shellP, 0.06); slab(probe, PROBE - 0.41, PROBE + 0.35, y1 + 0.5, y1 + 0.52, -0.36, 0.21, lid, 0.01)
  rod(probe, 'x', 0.1, 0.16, darkP, PROBE + 0.42, y1 + 0.53, 0, 8)
  rod(probe, 'y', 0.14, 0.05, lid, PROBE, y1 + 0.17, 0); rod(probe, 'y', 0.09, 0.26, darkP, PROBE, y1 + 0.26, 0)
  rod(probe, 'y', 0.06, 0.56, steelP, PROBE, y1 - 0.15, 0)
  const TIP = 1.98
  const sleeve = rod(probe, 'y', 0.14, 0.78, glass(probe.own, '#cfdae4', 0.3), PROBE, TIP + 0.07, 0); sleeve.castShadow = false; add(probe, new THREE.SphereGeometry(0.14, 24, 12, 0, 6.3, Math.PI / 2, Math.PI / 2), steelP, PROBE, TIP - 0.32, 0); rod(probe, 'y', 0.145, 0.05, steelP, PROBE, TIP + 0.46, 0)
  const spiral = new THREE.Curve(); spiral.getPoint = (t, out = V(0, 0)) => out.set(PROBE + 0.085 * Math.cos(t * 2 * Math.PI * 8), TIP + 0.3 - t * 0.5, 0.085 * Math.sin(t * 2 * Math.PI * 8))
  rod(probe, 'y', 0.05, 0.56, shellP, PROBE, TIP + 0.05, 0); add(probe, new THREE.TubeGeometry(spiral, 200, 0.02, 8), chip)

  // —— the controller: a DIN-rail case, its terminals above and below, its screen
  const CX0 = 1.28, CX1 = 3.6, CY0 = -2.62, CY1 = -0.32
  const caseSkin = ctrl.own('#eceef1', { rough: 0.5 }), band = ctrl.own('#5c636e', { rough: 0.55 }), screw = ctrl.own('#b9bfc7', { metal: 0.7, rough: 0.3 }), led = ctrl.own('#35c46a', { glow: 0.7 })
  slab(ctrl, CX0, CX1, CY0, CY1, -0.5, 0.02, caseSkin, 0.05)
  const screws = []; for (const y of [CY0 + 0.13, CY1 - 0.13]) { slab(ctrl, CX0 + 0.06, CX1 - 0.06, y - 0.1, y + 0.1, 0.02, 0.08, band, 0.02); for (let i = 0; i < 9; i++) screws.push([CX0 + 0.2 + i * (CX1 - CX0 - 0.4) / 8, y, 0.085]) }
  many(ctrl, new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16).rotateX(Math.PI / 2), screw, screws)
  const screen = document.createElement('canvas'), W = screen.width = 560, H = screen.height = 440, pen = screen.getContext('2d'), paper = new THREE.CanvasTexture(screen); paper.colorSpace = THREE.SRGBColorSpace; paper.anisotropy = 8
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 1.7), new THREE.MeshBasicMaterial({ map: paper, toneMapped: false })); face.position.set((CX0 + CX1) / 2, (CY0 + CY1) / 2, 0.036); ctrl.g.add(face)
  add(ctrl, new THREE.SphereGeometry(0.035, 16, 12), led, CX1 - 0.07, CY1 - 0.3, 0.02)

  // —— the two cables
  const amber = '#d98a00', screwIn = [CX0 + 0.2 + 7 * (CX1 - CX0 - 0.4) / 8, CY1 - 0.13], screwOut = [CX0 + 0.2, CY0 + 0.13]
  const inPath = route([[PROBE + 0.48, y1 + 0.53, 0], [3.28, y1 + 0.53, 0], [3.28, 0.3, 0.12], [screwIn[0], 0.05, 0.16], [screwIn[0], screwIn[1], 0.14]], 0.25)
  const outPath = route([[screwOut[0], screwOut[1], 0.14], [screwOut[0], -3.0, 0.14], [0.62, -3.0, 0], [0.62, AB, 0]], 0.25)
  pipe(cableIn, inPath, 0.045, cableIn.own(amber, { rough: 0.4 }), 12); pipe(cableOut, outPath, 0.045, cableOut.own(amber, { rough: 0.4 }), 12)
  rod(act, 'y', 0.09, 0.14, dark, 0.62, AB - 0.05, 0, 8)

  // —— what flows: every path as a table of points, so that no frame allocates
  const table = (path, n = STEPS) => { const out = new Float32Array((n + 1) * 3); for (let i = 0; i <= n; i++) path.getPointAt(i / n).toArray(out, i * 3); return { out, n, length: path.getLength() } }
  const at = (tb, t, to) => { const x = clamp(t) * tb.n, i = Math.min(tb.n - 1, Math.floor(x)), f = x - i, o = tb.out, j = i * 3; return to.set(o[j] + (o[j + 3] - o[j]) * f, o[j + 1] + (o[j + 4] - o[j + 1]) * f, o[j + 2] + (o[j + 5] - o[j + 2]) * f) }
  const through = new THREE.CatmullRomCurve3([[0, -0.8], [-0.03, -0.6], [-0.2, -0.38], [-0.13, -0.17], [0.05, -0.1], [0.24, -0.02], [0.26, 0.2], [0.12, 0.42], [0.01, 0.58], [0, 0.8]].map(([x, y]) => V(VX + x * S, VY + y * S, -0.02)), false, 'centripetal')
  const water = new THREE.CurvePath(); water.add(feed.curves[0].clone()); water.curves[0] = new THREE.LineCurve3(V(VX, -3.3), V(VX, VY - 1)); water.add(through); for (const c of coilPath.curves) water.add(c)
  const waterTable = table(water), GIVES = (1.8 + 2 + 2.1) / waterTable.length, GAVE = (1.8 + 2 + 2.1 + 5.8) / waterTable.length // from entering the fins to leaving them
  const drops = tinted(group, new THREE.SphereGeometry(0.045, 12, 8), DROPS), dropAt = Array.from({ length: DROPS }, (_, i) => ({ rank: (i * 0.61803398875 + 0.002) % 1, t: (i * 0.7548776662) % 1, a: i * 2.399963, r: 0.055 * Math.sqrt((i * 0.569840291) % 1) }))
  const wind = tinted(group, new THREE.CapsuleGeometry(0.022, 0.22, 4, 8).rotateZ(Math.PI / 2), AIR), windAt = Array.from({ length: AIR }, (_, i) => ({ t: (i * 0.61803398875) % 1, y: FIN0 + 0.05 + 0.102 * (i % 10), z: -0.1 - 1.25 * ((i * 0.7548776662) % 1) }))
  const core = { supply: pipe(valve, feed, 0.075, valve.own('#d9302f', { rough: 0.4, opacity: 0.7 })).material, coil: pipe(coil, coilPath, 0.075, coil.own('#aeb9c4', { rough: 0.4, opacity: 0.7 })).material }

  // the pulse: what a change does when it goes round
  const stem = [V(0.62, AB), V(0.62, VY - 0.02, 0.16), V(VX + 0.4, VY, 0.2)]
  const stretches = [[table(inPath)], [table(outPath)], [table(route(stem.map((v) => v.toArray()), 0.15), 120)],
    [table(route([[VX + 0.4, VY, 0.2], [VX, VY + 0.5, 0.2], [VX, 2.05, 0.2]], 0.3), 120)], [table(route([[VX, 2.05, 0.2], [PROBE, 2.05, 0.22]]), 60)]].map(([t]) => t)
  const PULSE = [amber, amber, '#e8641f', '#d9302f', '#8e44ad'].map(C), SPAN = stretches.map((s) => s.length)
  const comet = tinted(group, new THREE.SphereGeometry(1, 24, 16), TAIL); comet.material = new THREE.MeshBasicMaterial({ toneMapped: false }) // a light, not a thing

  // —— colours of a temperature: 22 °C is the violet of what was asked for
  const ICE = C('#0b3c9c'), COOL = C('#3f86e0'), ASKED = C('#8e44ad'), HOT = C('#d9302f'), cold = C('#8797a8'), red = C('#d9302f'), spent = C('#e79a93')
  const tint = (T, out) => T < 10 ? out.copy(ICE).lerp(COOL, clamp((T + 4) / 14)) : T < SET ? out.copy(COOL).lerp(ASKED, (T - 10) / (SET - 10)) : out.copy(ASKED).lerp(HOT, clamp((T - SET) / 10))
  const p = V(0, 0), q = V(0, 0), m = new THREE.Matrix4(), c = C('#fff'), cIn = C('#fff'), cOut = C('#fff'), turnQ = new THREE.Quaternion(), size = V(1, 1, 1)
  let told = '', clock = 0

  // the screen: one line for each thing it knows, with its bar; the error is the piece that is missing between the two
  const paint = (s, order) => {
    const T = Math.round(s.T), gap = SET - T, line = `${T} ${order}${num(s.volts)}`; if (line === told) return; told = line
    const X = 26, L = W - 52, full = 30, x = (v) => X + L * clamp(v / full), ink = '#1b1d21', hue = `#${tint(s.T, c).getHexString()}`
    pen.fillStyle = '#fbfcfd'; pen.fillRect(0, 0, W, H)
    const row = (i, label, value, color) => { const y = 14 + i * 106; pen.textBaseline = 'alphabetic'; pen.fillStyle = ink; pen.textAlign = 'left'; pen.font = '500 58px Geist, system-ui, sans-serif'; pen.fillText(label, X, y + 54); pen.textAlign = 'right'; pen.fillStyle = color; pen.font = '700 72px Geist, system-ui, sans-serif'; pen.fillText(value, W - X, y + 56); pen.fillStyle = '#e3e6ea'; pen.fillRect(X, y + 70, L, 20); return y + 70 }
    let y = row(0, 'medida', deg(T), hue); pen.fillStyle = hue; pen.fillRect(X, y, x(T) - X, 20)
    y = row(1, 'consigna', deg(SET), '#8e44ad'); pen.fillStyle = '#8e44ad'; pen.fillRect(X, y, x(SET) - X, 20)
    y = row(2, 'error', deg(gap), ink); pen.fillStyle = ink; if (gap) pen.fillRect(Math.min(x(T), x(SET)), y, Math.max(4, Math.abs(x(SET) - x(T))), 20)
    if (order) { y = row(3, order, `${num(s.volts)} V`, '#b06f00'); pen.fillStyle = amber; pen.fillRect(X, y, L * s.volts / 10, 20) }
    paper.needsUpdate = true
  }

  const weight = (focus, mine) => focus > 7 ? clamp(focus - 7) : Math.max(...mine.map((f) => 1 - Math.abs(focus - f)))
  return {
    group,
    tags: { out: [-2.62, 3.44, 0], probe: [0.42, 3.44, 0], coil: [-2.0, 1.0, 0.1], chip: [0.98, 2.0, 0.1], brain: [2.3, 0.02, 0], motor: [0.33, -0.62, 0], order: [0.55, -3.34, 0], valve: [-2.7, -2.86, 0.1] },
    update: (dt, now) => {
      const s = state(now), open = s.open / 100, { focus, has, from, to } = now
      clock += dt
      for (const name in links) {
        const l = links[name], in_ = clamp((has - l.needs) * 2 + 1); l.g.visible = in_ > 0.02; l.g.scale.setScalar(Math.max(0.02, in_))
        l.lit = name === 'shell' ? 1 : clamp(weight(focus, l.focus))
        for (const { m: skin, base } of l.skins) skin.color.copy(base).lerp(pale, 0.62 * (1 - l.lit))
      }
      tint(now.out, cIn); tint(s.T, cOut)
      chip.color.copy(cOut).lerp(pale, 0.5 * (1 - links.probe.lit))
      // heat in the metal: the water brings it as soon as the valve opens, the fins take their time
      const fed = clamp(open * 6), warm = clamp(s.heat / 60)
      core.coil.color.copy(cold).lerp(red, fed); core.supply.color.copy(red)
      fin.color.copy(finCold).lerp(finHot, Math.max(warm, fed * 0.25)).lerp(pale, 0.5 * (1 - links.coil.lit))

      slider.position.x = VX - STROKE * open
      wheel.rotation.z = -STROKE * open / R1; drive.rotation.z = STROKE * open / R1 * R2 / R3

      dropAt.forEach((d, i) => {
        d.t = (d.t + dt * (0.05 + 0.03 * open)) % 1
        const t = d.t, shown = d.rank < open * 1.02 - 0.005
        if (shown) at(waterTable, t, p); else p.set(0, 0, -60)
        p.x += Math.cos(d.a) * d.r; p.z += 0.05 + Math.abs(Math.sin(d.a)) * d.r
        drops.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)); drops.setColorAt(i, c.copy(red).lerp(spent, clamp((t - GIVES) / (GAVE - GIVES))))
      })
      windAt.forEach((w, i) => {
        w.t = (w.t + dt * 0.16) % 1
        const x = -3.75 + w.t * 7.1, edge = Math.min(1, (x + 3.75) * 4, (3.35 - x) * 4)
        size.setScalar(Math.max(0.01, edge)); wind.setMatrixAt(i, m.compose(p.set(x, w.y, w.z), turnQ, size))
        wind.setColorAt(i, c.copy(cIn).lerp(cOut, clamp((x + 2.7) / 1.5)))
      })
      drops.instanceMatrix.needsUpdate = drops.instanceColor.needsUpdate = wind.instanceMatrix.needsUpdate = wind.instanceColor.needsUpdate = true

      // the pulse runs its stretch of the loop at an even pace, then starts again; without motion it waits in the middle
      let whole = 0; for (let i = 0; i < 5; i++) whole += SPAN[i] * clamp(Math.min(to, i + 1) - Math.max(from, i))
      comet.visible = whole > 0.05
      if (comet.visible) {
        const head = (clock * 1.5 + whole / 2) % (whole + 1.4)
        for (let i = 0; i < TAIL; i++) {
          let left = head - i * 0.24, leg = -1, f = 0
          if (left >= 0 && left <= whole) for (let j = 0; j < 5; j++) { const a = Math.max(from, j), b = Math.min(to, j + 1); if (b <= a) continue; const len = SPAN[j] * (b - a); leg = j; f = a - j + Math.min(1, left / len) * (b - a); if (left <= len) break; left -= len }
          const r = leg < 0 ? 0.0001 : 0.14 - 0.018 * i
          if (leg >= 0) at(stretches[leg], f, p); else p.set(0, 0, -60)
          comet.setMatrixAt(i, m.compose(p, turnQ, size.setScalar(r))); comet.setColorAt(i, leg < 0 ? c : leg === 4 ? c.copy(cOut) : PULSE[leg])
        }
        comet.instanceMatrix.needsUpdate = comet.instanceColor.needsUpdate = true
      }
      paint(s, has < 3.5 ? '' : focus > 7.5 && now.auto < 0.5 && now.moves > 0.5 ? 'tu orden' : 'orden')
      face.material.color.setScalar(1).lerp(pale, 0.3 * (1 - links.ctrl.lit))
    },
  }
}
