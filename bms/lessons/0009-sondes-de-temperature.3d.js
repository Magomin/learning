// The immersion probe of lesson 0009 cut open along its axis in a pipe of moving water, its two-wire cable and the controller that reads the loop; then the same probe, smaller, on a long pipe after a mixing point. y is up, the water goes to the right.
// Built after: Siemens QAE22.2 data sheet (plastic head with its terminals, immersion rod, threaded sleeve welded on the pipe, the cable never entering from the top, the well pointing into the flow) and the Siemens Sensor Installation Handbook
// (pocket, air gap, active length wholly immersed, 10 to 15 diameters after a mixing point).
// True: both blocks on the controller's rule share one scale of ohms, so 2 Ω keep their length from PT100 to PT1000 and the degree marks move ten times apart; the cable counts both ways, 0.0175 Ω·mm²/m in 1 mm² of copper (the calculation of Beckhoff's EL3204 page); one turn of the roll is 5 m.
// Simplified: the pocket and the rod are drawn about three times too thick for the pipe, or the element would not be seen; the orange block is broken on its left, most of the element's ohms do not fit; a pulled probe averages water and room over its active length;
// the way the two layers fade along the pipe is our own curve, chosen to be done by 10 diameters.
export const view = { az: -0.2, el: 0.14, size: [8.5, 6.1], target: [0, -0.2, 0] }

export const OHM_PER_M = 0.035, ROOM = 20, HOT = 70, COLD = 30, ACTIVE = 0.35 // ACTIVE: height of the sensing element in the pipe, in radii
export const layers = (d) => Math.exp(-((d / 4.2) ** 1.5)) // 1: two separate waters, 0: one
export const waterAt = (h, d) => (HOT + COLD) / 2 + (HOT - COLD) / 2 * layers(d) * Math.tanh(3 * h)

const TILT = 32 * Math.PI / 180, TIP = [-3.2, -2.1], PIPE = -2, R = 0.95, WALL = 0.12, PULL = 0.73
const D = 0.56, TEE = -3.45, LOW = -2.15, SMALL = D / 2 / R // the long pipe: its bore, the mixing point, its axis, the size of its probe
const OHM = 0.5 // length of one ohm on the rule

export const build = ({ THREE, mat, mesh, block }) => {
  const group = new THREE.Group(), near = new THREE.Group(), far = new THREE.Group(), v3 = (...p) => new THREE.Vector3(...p)
  group.add(near, far)
  const two = (m) => { m.side = THREE.DoubleSide; return m }
  const iron = two(mat('#b9bdc4', { metal: 0.25, rough: 0.55 })), steel = two(mat('#8d929b', { metal: 0.65, rough: 0.3 })), dark = mat('#3a3d44', { rough: 0.45 })
  const brass = mat('#a8955f', { metal: 0.7, rough: 0.35 }), pocket = two(mat('#737a85', { metal: 0.45, rough: 0.35 })), shell = two(mat('#c9ced6', { rough: 0.5 })), ceramic = mat('#f4f5f6', { rough: 0.6 }), tin = mat('#c3c7cd', { metal: 0.8, rough: 0.25 })
  const orange = mat('#e8641f', { rough: 0.35, metal: 0.1 }), teal = mat('#0f8b8d', { rough: 0.4 }), plate = mat('#d3d6db', { rough: 0.7 })
  const put = (to, g, m, x = 0, y = 0, z = 0) => { const o = mesh(g, m, x, y, z); to.add(o); return o }
  const wire = (to, m, r, pts) => put(to, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => v3(...p)), false, 'centripetal'), pts.length * 12, r, 10), m)

  // triangles whose winding follows the normals they are given
  const faces = () => {
    const pos = [], nor = [], idx = [], a = v3(), b = v3(), c = v3(), n = v3()
    return {
      at: (p, q) => (pos.push(...p), nor.push(...q), pos.length / 3 - 1),
      tri: (i, j, k) => {
        a.fromArray(pos, i * 3); b.fromArray(pos, j * 3).sub(a); c.fromArray(pos, k * 3).sub(a); n.fromArray(nor, i * 3)
        idx.push(...(b.cross(c).dot(n) < 0 ? [i, k, j] : [i, j, k]))
      },
      done: () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g },
    }
  }
  // The back half of a turned part, its axis along y, with its two cut faces in the plane z = 0. outline: [radius, height], closed by itself.
  const cut = (outline, sides = 40) => {
    const f = faces(), p = THREE.ShapeUtils.area(outline.map((q) => new THREE.Vector2(...q))) < 0 ? [...outline].reverse() : outline, n = p.length
    const slope = p.map((q, i) => { const e = p[(i + 1) % n], x = e[1] - q[1], y = q[0] - e[0], l = Math.hypot(x, y) || 1; return [x / l, y / l] })
    const soft = (i, j) => { const a = slope[(i + n) % n], b = slope[(j + n) % n]; if (a[0] * b[0] + a[1] * b[1] < 0.8) return a; const s = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...s); return [s[0] / l, s[1] / l] }
    p.forEach((q, i) => {
      const e = p[(i + 1) % n]; if (q[0] < 1e-6 && e[0] < 1e-6) return
      const na = soft(i, i - 1), nb = soft(i, i + 1), row = []
      for (let k = 0; k <= sides; k++) { const t = Math.PI / 2 + k / sides * Math.PI, s = Math.sin(t), c = Math.cos(t); row.push([f.at([q[0] * s, q[1], q[0] * c], [na[0] * s, na[1], na[0] * c]), f.at([e[0] * s, e[1], e[0] * c], [nb[0] * s, nb[1], nb[0] * c])]) }
      for (let k = 0; k < sides; k++) { f.tri(row[k][0], row[k][1], row[k + 1][0]); f.tri(row[k + 1][0], row[k][1], row[k + 1][1]) }
    })
    const flat = THREE.ShapeUtils.triangulateShape(p.map((q) => new THREE.Vector2(...q)), [])
    for (const side of [1, -1]) { const at = p.map((q) => f.at([side * q[0], q[1], 0], [0, 0, 1])); flat.forEach(([i, j, k]) => f.tri(at[i], at[j], at[k])) }
    return f.done()
  }
  // The back half of a pipe along x, with a hole where `open` says so, hidden under the sleeve welded there.
  const pipe = (r, w, x0, x1, open = () => false, steps = 200) => {
    const f = faces(), q = 48
    for (const [rr, way] of [[r, -1], [r + w, 1]]) {
      const at = [], spot = []
      for (let i = 0; i <= steps; i++) for (let k = 0; k <= q; k++) { const t = Math.PI / 2 + k / q * Math.PI, y = Math.sin(t), z = Math.cos(t), p = [x0 + (x1 - x0) * i / steps, rr * y, rr * z]; spot.push(p); at.push(f.at(p, [0, way * y, way * z])) }
      for (let i = 0; i < steps; i++) for (let k = 0; k < q; k++) { const a = i * (q + 1) + k, c = a + q + 1; if (open(spot[a])) continue; f.tri(at[a], at[a + 1], at[c]); f.tri(at[c], at[a + 1], at[c + 1]) }
    }
    for (const x of [x0, x1]) for (let k = 0, was; k <= q; k++) { const t = Math.PI / 2 + k / q * Math.PI, y = Math.sin(t), z = Math.cos(t), n = [x === x0 ? -1 : 1, 0, 0], now = [f.at([x, r * y, r * z], n), f.at([x, (r + w) * y, (r + w) * z], n)]; if (was) { f.tri(was[0], was[1], now[0]); f.tri(now[0], was[1], now[1]) } was = now }
    for (const side of [1, -1]) for (let i = 0; i < steps; i++) {
      const a = x0 + (x1 - x0) * i / steps, b = x0 + (x1 - x0) * (i + 1) / steps; if (open([(a + b) / 2, side * r, 0])) continue
      const c = [[a, r], [b, r], [b, r + w], [a, r + w]].map(([x, y]) => f.at([x, side * y, 0], [0, 0, 1])); f.tri(c[0], c[1], c[2]); f.tri(c[0], c[2], c[3])
    }
    return f.done()
  }

  // —— the probe: its axis along y, the tip of its pocket at 0. `insert` is what is pulled out of the pocket: rod, element, wires, head.
  const kinds = [] // [pt100, pt1000, ntc] of each probe
  const probe = () => {
    const g = new THREE.Group(), insert = new THREE.Group(), round = (r, y, from = 0) => Array.from({ length: 9 }, (_, i) => [r * Math.sin(i / 8 * Math.PI / 2), y + from - r * Math.cos(i / 8 * Math.PI / 2) * 0.7])
    g.add(insert)
    put(g, cut([...round(0.34, 0.24), [0.34, 2], [0.56, 2], [0.56, 2.3], [0.25, 2.3], ...round(0.25, 0.27).reverse()]), pocket)
    put(g, cut([[0.35, 0.98], [0.55, 1.06], [0.55, 2], [0.35, 2]]), iron, 0, 0, 0.004)
    put(insert, cut([...round(0.19, 0.25), [0.19, 2.9], [0.155, 2.9], ...round(0.155, 0.27).reverse()]), steel)
    // the head, its lid included
    put(insert, cut([[0.2, 2.5], [0.34, 2.5], [0.34, 2.66], [0.64, 2.72], [0.68, 2.78], [0.68, 3.55], [0.6, 3.55], [0.6, 2.82], [0.2, 2.82]]), shell)
    put(insert, cut([[0, 3.72], [0.58, 3.72], [0.62, 3.68], [0.62, 3.5], [0.72, 3.5], [0.72, 3.74], [0.66, 3.84], [0, 3.84]]), shell)
    put(insert, block(0.94, 0.3, 0.26, 0.03), dark, 0, 3.16, -0.36)
    for (const x of [-0.24, 0.24]) {
      put(insert, block(0.26, 0.4, 0.1, 0.02), brass, x, 3.16, -0.13)
      put(insert, new THREE.CylinderGeometry(0.095, 0.095, 0.06, 24).rotateX(Math.PI / 2), tin, x, 3.16, 0)
      put(insert, block(0.15, 0.025, 0.012, 0.004), dark, x, 3.16, 0.026)
    }
    put(insert, new THREE.CylinderGeometry(0.17, 0.17, 0.2, 6).rotateZ(Math.PI / 2), dark, 0.77, 2.98, -0.2)
    put(insert, new THREE.CylinderGeometry(0.12, 0.14, 0.16, 24).rotateZ(-Math.PI / 2), dark, 0.94, 2.98, -0.2)
    // the element's two wires, then the cable's two, on the same two screws
    for (const s of [-1, 1]) {
      wire(insert, tin, 0.016, [[s * 0.075, 0.74, 0], [s * 0.075, 1.0, 0]])
      wire(insert, s < 0 ? dark : ceramic, 0.034, [[s * 0.075, 0.96, 0], [s * 0.075, 1.8, 0], [s * 0.075, 2.7, 0], [s * 0.16, 2.88, -0.02], [s * 0.24, 3.0, -0.04]])
    }
    wire(insert, teal, 0.045, [[0.9, 2.94, -0.14], [0.6, 2.92, 0.02], [0.44, 2.98, 0.06], [0.3, 3.1, 0.07]])
    wire(insert, teal, 0.045, [[0.9, 3.02, -0.2], [0.56, 3.2, -0.02], [0.4, 3.42, 0.02], [0.05, 3.47, 0.03], [-0.2, 3.4, 0.05], [-0.24, 3.24, 0.07]])
    // platinum drawn as a film on ceramic, folded so that a long track fits; the NTC is a bead between its two wires
    const film = (folds, r) => {
      const e = new THREE.Group(), pts = [[-0.09, 0.78, 0.02]], w = 0.2 / folds
      put(e, block(0.28, 0.62, 0.04, 0.01), ceramic, 0, 0.51, -0.025)
      for (let i = 0; i <= folds; i++) { const x = -0.1 + i * w; pts.push([x, i % 2 ? 0.25 : 0.72, 0.022], [x, i % 2 ? 0.72 : 0.25, 0.022]) }
      const line = new THREE.CurvePath(); pts.slice(1).forEach((p, i) => line.add(new THREE.LineCurve3(v3(...pts[i]), v3(...p))))
      for (const c of line.curves) { const l = c.getLength() + r; put(e, block(Math.abs(c.v1.x - c.v2.x) > Math.abs(c.v1.y - c.v2.y) ? l : 2 * r, Math.abs(c.v1.x - c.v2.x) > Math.abs(c.v1.y - c.v2.y) ? 2 * r : l, 0.014, 0.003), orange, (c.v1.x + c.v2.x) / 2, (c.v1.y + c.v2.y) / 2, 0.014) }
      for (const x of [-0.075, 0.075]) put(e, block(0.06, 0.07, 0.03, 0.01), tin, x, 0.77, 0.01)
      insert.add(e); return e
    }
    const bead = new THREE.Group(); insert.add(bead)
    put(bead, new THREE.SphereGeometry(0.125, 32, 20), orange, 0, 0.42, 0).scale.y = 1.35
    for (const s of [-1, 1]) wire(bead, tin, 0.016, [[s * 0.03, 0.5, 0], [s * 0.075, 0.66, 0], [s * 0.075, 0.76, 0]])
    kinds.push([film(5, 0.011), film(11, 0.006), bead])
    g.rotation.z = -TILT
    return { g, insert }
  }

  // —— 1. near: the pipe, the probe in it
  const big = probe(); big.g.position.set(...TIP, 0); near.add(big.g)
  const axis = [Math.sin(TILT), Math.cos(TILT)], off = (x, y, z) => { const a = x - TIP[0], b = y - TIP[1], s = a * axis[0] + b * axis[1]; return s > 0 ? Math.hypot(a - s * axis[0], b - s * axis[1], z) : 9 }
  put(near, pipe(R, WALL, -4.05, 4.05, ([x, y, z]) => off(x, y + PIPE, z) < 0.47), iron, 0, PIPE)

  // —— the cable, the same two conductors from the head to the controller; its middle line at rest and with the probe pulled out
  const SPOT = (s, x) => [TIP[0] + x * axis[1] + s * axis[0], TIP[1] - x * axis[0] + s * axis[1]]
  const PLUG = [1.72, 0.42], lines = (from, out) => new THREE.CatmullRomCurve3([v3(...from, -0.17), v3(from[0] + out[0], from[1] + out[1], -0.06), v3(0.05, -0.46, 0.05), v3(0.62, -0.53, 0.08), v3(1.25, -0.5, 0.1), v3(1.66, -0.2, 0.12), v3(PLUG[0], 0.1, 0.12), v3(...PLUG, 0.12)], false, 'centripetal')
  const N = 90, TURN = new THREE.Vector3(0, 0, 1)
  const strand = (curve, side) => { // one conductor, beside the middle line
    const pts = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, p = curve.getPointAt(t), n = curve.getTangentAt(t).cross(TURN).normalize(); return p.addScaledVector(n, side * 0.062) })
    return new THREE.CatmullRomCurve3(pts)
  }
  const rest = lines(SPOT(2.98, 0.98), [0.3, -0.19]), pulled = lines(SPOT(2.98 + PULL, 0.98), [0.3, -0.19])
  const run = [1, -1].map((side) => {
    const a = new THREE.TubeGeometry(strand(rest, side), 120, 0.05, 10), b = new THREE.TubeGeometry(strand(pulled, side), 120, 0.05, 10), m = put(near, a, teal)
    return { m, from: { p: a.attributes.position.array.slice(), n: a.attributes.normal.array.slice() }, to: { p: b.attributes.position.array, n: b.attributes.normal.array }, paths: [strand(rest, side), strand(pulled, side)] }
  })

  // —— the panel: a plate, the roll of cable on its hook, the controller on its rail
  const panel = new THREE.Group(); group.add(panel)
  put(panel, block(4.1, 2.72, 0.1, 0.05), plate, 1.95, 1.3, -0.62)
  put(panel, block(2.9, 0.2, 0.12, 0.02), steel, 2.5, 1.45, -0.54)
  put(panel, new THREE.CylinderGeometry(0.05, 0.05, 0.75, 20).rotateX(Math.PI / 2), steel, 0.55, 0.42, -0.2); put(panel, new THREE.CylinderGeometry(0.1, 0.1, 0.04, 24).rotateX(Math.PI / 2), steel, 0.55, 0.42, 0.19)
  const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.5, 0.05, 12, 56), teal, 22); rings.castShadow = rings.receiveShadow = true; panel.add(rings)
  const body = new THREE.Group(); body.position.set(2.55, 1.42, -0.42); panel.add(body)
  put(body, block(2.66, 2.1, 0.5, 0.06), shell, 0, 0)
  put(body, block(2.5, 0.34, 0.16, 0.03), dark, 0, -0.84, 0.46)
  for (let i = 0; i < 7; i++) { const x = -0.99 + i * 0.33; put(body, new THREE.CylinderGeometry(0.085, 0.085, 0.05, 24).rotateX(Math.PI / 2), tin, x, -0.8, 0.63); put(body, block(0.13, 0.024, 0.012, 0.004), dark, x, -0.8, 0.652) }
  put(body, new THREE.SphereGeometry(0.045, 16, 12), mat('#35c46a', { glow: 0.9 }), 1.16, 0.85, 0.5)

  // what is written on the controller: a canvas drawn again only when its words change
  const paper = (to, w, h, x, y, z, px = 220) => {
    const c = document.createElement('canvas'); c.width = w * px; c.height = h * px
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true })); m.position.set(x, y, z); to.add(m)
    const pen = c.getContext('2d'); let last = ''
    return { m, draw: (key, f) => { if (key === last) return; last = key; pen.setTransform(px, 0, 0, px, 0, 0); pen.clearRect(0, 0, w, h); f(pen, w, h); map.needsUpdate = true } }
  }
  const type = (pen, size, color, align = 'center', weight = 500) => { pen.font = `${weight} ${size}px Geist, system-ui, sans-serif`; pen.fillStyle = color; pen.textAlign = align; pen.textBaseline = 'middle' }
  put(body, block(2.44, 0.62, 0.06, 0.03), mat('#1d2026', { rough: 0.35 }), 0, 0.62, 0.48)
  const screen = paper(body, 2.36, 0.56, 0, 0.62, 0.545)
  // the rule: ohms along it, the element's in orange, the cable's in teal, and the degrees the controller reads off them
  const X0 = -0.95, board = put(body, block(2.44, 0.82, 0.04, 0.02), ceramic, 0, -0.14, 0.48), ticks = paper(body, 2.4, 0.5, 0, -0.29, 0.525)
  const slab = new THREE.BoxGeometry(1, 0.2, 0.1).translate(0.5, 0, 0), own = put(body, slab, orange, -1.19, 0.1, 0.57), extra = put(body, slab, teal, X0, 0.1, 0.57), needle = put(body, block(0.03, 0.34, 0.06, 0.008), dark, X0, 0.08, 0.6)
  own.scale.x = X0 + 1.19

  // —— water
  const cold = new THREE.Color('#1d5fbf'), warm = new THREE.Color('#8e44ad'), hot = new THREE.Color('#d9302f')
  const tint = (t, out) => { const k = Math.max(0, Math.min(1, (t - COLD) / (HOT - COLD))); return k < 0.5 ? out.copy(cold).lerp(warm, k * 2) : out.copy(warm).lerp(hot, k * 2 - 1) }
  const drops = (to, n, r) => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.25 }), n); m.frustumCulled = false
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); to.add(m)
    return { m, d: Array.from({ length: n }, (_, i) => ({ t: (i * 0.8191725134) % 1, turn: (i * 0.6710436067) % 1, out: Math.sqrt((i * 0.5497004779) % 1), rank: (i * 0.3819660113 + 0.2) % 1 })) }
  }
  const stream = drops(near, 150, 0.062), flow = drops(far, 340, 0.036)
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.066, 16, 12), dark, 12); beads.frustumCulled = false; near.add(beads)

  // —— 2. far: the long pipe after the tee, the same probe small, a slice of the pipe where it stands
  put(far, pipe(D / 2, 0.06, -4.05, 4.05, ([x, y, z]) => y > 0 && Math.hypot(x - TEE, z) < D / 2 + 0.03, 500), iron, 0, LOW)
  const branch = cut([[D / 2, 0], [D / 2 + 0.06, 0], [D / 2 + 0.06, 1.35], [D / 2, 1.35]]), foot = branch.attributes.position
  for (let i = 0; i < foot.count; i++) if (foot.getY(i) < 1) foot.setY(i, Math.sqrt(Math.max(0, (D / 2) ** 2 - foot.getZ(i) ** 2))) // its foot follows the round of the pipe
  put(far, branch, iron, TEE, LOW, 0.003)
  const little = probe(); little.g.scale.setScalar(SMALL); far.add(little.g)
  const drop = put(far, new THREE.CylinderGeometry(0.05, 0.05, 1, 12).translate(0, 0.5, 0), teal), along = put(far, new THREE.CylinderGeometry(0.05, 0.05, 1, 12).rotateZ(Math.PI / 2), teal), knee = put(far, new THREE.SphereGeometry(0.05, 14, 10), teal)
  wire(far, teal, 0.05, [[0.55, -0.53, 0], [1.25, -0.5, 0.06], [1.66, -0.2, 0.12], [PLUG[0], 0.1, 0.12], [...PLUG, 0.12]])
  const marks = paper(far, 7.6, 0.5, TEE - 0.2 + 3.8, LOW - 0.68, 0.02, 160)
  marks.draw('once', (pen) => {
    pen.fillStyle = '#cfe3d2'; pen.fillRect(0.2 + 10 * D, 0.02, 7.6, 0.13); pen.fillStyle = '#8d929b'; pen.fillRect(0.2, 0.02, 12.6 * D, 0.018)
    for (let i = 0; i <= 12; i++) pen.fillRect(0.2 + i * D - 0.009, 0.02, 0.018, i % 5 ? 0.09 : 0.15)
    type(pen, 0.24, '#3a3d44'); for (const i of [5, 10]) pen.fillText(`${i} d`, 0.2 + i * D, 0.34)
  })
  // the slice: seen along the pipe, hot above, cold below, and the element where it stands in it
  const slice = new THREE.Group(); slice.position.set(-2.55, 1.05, 0); far.add(slice)
  put(slice, new THREE.TorusGeometry(1.06, 0.07, 16, 64), iron)
  const disc = new THREE.RingGeometry(0, 1.03, 64, 24)
  disc.setAttribute('color', new THREE.BufferAttribute(new Float32Array(disc.attributes.position.count * 3), 3))
  put(slice, disc, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }))
  put(slice, new THREE.CapsuleGeometry(0.13, 1.05, 8, 24), pocket, 0, 0.62, 0.06); put(slice, new THREE.CapsuleGeometry(0.1, 0.2, 8, 24), orange, 0, ACTIVE, 0.14)

  const spot = [0, 0, 0], m4 = new THREE.Matrix4(), c = new THREE.Color(), p = v3(), q = v3()
  let clock = 0, lastPull = -1, lastTurns = -1, lastSlice = -1
  const fix = (v, n = 1) => v.toFixed(n).replace('.', ',')
  const settle = (v, grain) => { const to = Math.round(v / grain) * grain; return Math.abs(v - to) < grain * 0.06 ? to : v }
  const gone = new THREE.Matrix4().makeScale(0, 0, 0)

  return {
    group,
    tags: {
      element: () => { const k = big.insert.position.y / PULL; spot[0] = -2.95 - 0.6 * k; spot[1] = -2.8 + 2 * k; return spot },
      wires: [-2.62, 0.22, 0], pocket: [-1.95, -1.98, 0], head: () => [-2.55, 1.05 + big.insert.position.y * 0.85, 0], cable: [0.3, -0.95, 0], rule: [3.2, 0.1, 0.2], room: [-3.35, 0.2, 0], flow: [2.6, PIPE - 0.35, 0], water: [2.6, PIPE, 0],
      slice: [-2.55, 2.45, 0], hot: [TEE, LOW + 1.58, 0], cold: [-3.6, LOW - 0.56, 0],
    },
    update: (dt, { r0 = 100, ntc = 0, m = 0, t = 20, pull = 0, mix = 0, d = 2, bench = 1 }) => {
      r0 = settle(r0, 100); m = settle(m, 1); t = settle(t, 1); d = settle(d, 1) // the end of a glide would leave the screen a tenth away from the lesson's figures
      const long = mix > 0.5, bead = ntc > 0.5
      panel.visible = bench > 0.5; near.visible = !long; far.visible = long
      // the figures, the same as read() in the lesson
      const felt = long ? waterAt(ACTIVE, d) : t + (ROOM - t) * pull, perDegree = r0 * 0.00385 * (1 - ntc) + 2000 * ntc, added = m * OHM_PER_M
      const ohms = bead ? 50000 + added : r0 * (1 + 0.00385 * felt) + added, shown = bead ? felt : (ohms / r0 - 1) / 0.00385
      kinds.forEach((k) => { k[0].visible = !bead && r0 < 550; k[1].visible = !bead && r0 >= 550; k[2].visible = bead })

      extra.visible = added > 0.004; extra.scale.x = Math.max(0.001, added * OHM); needle.position.x = X0 + added * OHM
      screen.draw(`${fix(ohms, bead ? 0 : 1)}|${fix(shown)}`, (pen, w, h) => {
        type(pen, 0.31, '#ffffff', 'right'); pen.fillText(`${fix(shown)} °C`, w - 0.1, h / 2 + 0.02)
        type(pen, bead ? 0.2 : 0.24, '#e2e5ea', 'left', 400); pen.fillText(`${bead ? '50 00' + Math.round(added) : fix(ohms)} Ω`, 0.08, h / 2 + 0.03)
      })
      const gap = perDegree * OHM, every = gap > 0.6 ? 1 : 5
      ticks.draw(`${felt.toFixed(2)}|${gap.toFixed(3)}`, (pen, w) => {
        const from = X0 + w / 2
        for (let n = Math.ceil(felt - 0.3 / gap); n < felt + 2.2 / gap && n < 200; n++) {
          const x = from + (n - felt) * gap, big5 = n % every === 0
          if (x < 0.05 || x > w - 0.05) continue
          pen.fillStyle = '#3a3d44'; pen.fillRect(x - 0.008, 0, 0.016, big5 ? 0.16 : 0.09)
          if (big5) { type(pen, 0.21, '#3a3d44'); pen.fillText(`${n}°`, Math.max(0.17, Math.min(w - 0.17, x)), 0.3) }
        }
      })
      const turns = Math.round(m / 5)
      if (turns !== lastTurns) {
        lastTurns = turns
        for (let i = 0; i < 22; i++) { const layer = i % 6, ring = Math.floor(i / 6); rings.setMatrixAt(i, i < turns ? m4.makeScale(1 - ring * 0.19, 1 - ring * 0.19, 1).setPosition(0.55, -0.03, 0.08 - layer * 0.1) : gone) }
        rings.instanceMatrix.needsUpdate = true
      }

      if (!long) {
        big.insert.position.y = PULL * pull * 2
        if (Math.abs(pull - lastPull) > 1e-4) {
          lastPull = pull
          for (const { m: tube, from, to } of run) { const a = tube.geometry.attributes, k = pull * 2; for (let i = 0; i < from.p.length; i++) { a.position.array[i] = from.p[i] + (to.p[i] - from.p[i]) * k; a.normal.array[i] = from.n[i] + (to.n[i] - from.n[i]) * k } a.position.needsUpdate = a.normal.needsUpdate = true }
        }
        // the measuring current: out by one conductor, back by the other
        for (let i = 0; i < 12; i++) {
          const k = (i / 6 + clock) % 1, { paths } = run[i < 6 ? 0 : 1]
          paths[0].getPoint(i < 6 ? 1 - k : k, p).lerp(paths[1].getPoint(i < 6 ? 1 - k : k, q), pull * 2); p.z += 0.03
          beads.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z))
        }
        beads.instanceMatrix.needsUpdate = true; clock = (clock + dt * 0.12) % 1
        tint(t, c)
        stream.d.forEach((o, i) => {
          o.t = (o.t + dt * 0.1) % 1
          const a = Math.PI / 2 + o.turn * Math.PI, x = -3.95 + o.t * 7.8
          let y = Math.sin(a) * o.out * 0.87, z = Math.cos(a) * o.out * 0.87 - 0.03
          const near2 = off(x, y + PIPE, 0); if (near2 < 0.75) z = Math.min(z, -0.45) // it goes round the pocket, behind it
          if (near2 < 1.3 && near2 >= 0.75) z -= Math.max(0, 0.45 + z) * (1.3 - near2) / 0.55
          const r = Math.hypot(y, z); if (r > 0.87) { y *= 0.87 / r; z *= 0.87 / r }
          stream.m.setMatrixAt(i, m4.makeTranslation(x, y + PIPE, z)); stream.m.setColorAt(i, c)
        })
        stream.m.instanceMatrix.needsUpdate = stream.m.instanceColor.needsUpdate = true
      } else {
        const x = TEE + d * D
        little.g.position.set(x - 0.1 * SMALL, LOW - 0.1 * SMALL, 0)
        const gx = x + (0.98 * axis[1] + 2.98 * axis[0]) * SMALL, gy = LOW + (2.98 * axis[1] - 0.98 * axis[0]) * SMALL
        drop.position.set(gx, gy, -0.05); drop.scale.y = -0.53 - gy; knee.position.set(gx, -0.53, -0.05)
        along.position.set((gx + 0.55) / 2, -0.53, -0.03); along.scale.x = Math.max(0.01, Math.abs(gx - 0.55))
        if (Math.abs(d - lastSlice) > 1e-3) {
          lastSlice = d
          const a = disc.attributes.position, k = disc.attributes.color
          for (let i = 0; i < a.count; i++) { tint(waterAt(a.getY(i), d), c); k.setXYZ(i, c.r, c.g, c.b) }
          k.needsUpdate = true
        }
        flow.d.forEach((o, i) => {
          o.t = (o.t + dt * 0.07) % 1
          const fromHot = o.rank < 0.5, a = o.turn * Math.PI, r = D / 2 - 0.045, run2 = -0.14 + o.t * 1.14 // 0 is the tee
          // its place in its own half at the tee; further on, anywhere
          const h0 = (fromHot ? 1 : -1) * Math.abs(Math.sin(a) * o.out), far2 = Math.max(0, run2) * 7.5 / D, k = 1 - layers(far2)
          const free = Math.sin(o.rank * 88 + far2 * 0.9) * o.out, h = (h0 * (1 - k) + free * k) / Math.hypot(1 - k, k)
          let px = TEE + run2 * 7.5 * (run2 < 0 ? 0.5 : 1), y = h * r
          const z = -Math.sqrt(Math.max(0, 1 - h * h)) * Math.abs(Math.cos(a)) * r - 0.01
          if (run2 < 0 && fromHot) { y += -run2 * 8; px = TEE + Math.cos(a) * o.out * r }
          tint(run2 < 0 ? (fromHot ? HOT : COLD) : waterAt(h, far2), c)
          flow.m.setMatrixAt(i, m4.makeTranslation(Math.min(3.9, px), LOW + y, z)); flow.m.setColorAt(i, c)
        })
        flow.m.instanceMatrix.needsUpdate = flow.m.instanceColor.needsUpdate = true
      }
    },
  }
}
