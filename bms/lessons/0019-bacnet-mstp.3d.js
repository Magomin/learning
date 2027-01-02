// The MS/TP segment of lesson 0019 on its mounting plate: four masters and a slave daisy-chained on one pair, the token as a relay baton, and the time of one round as a strip. y is up.
// Built after: the Contemporary Controls note the lesson cites (terminals +, - and SC, 120 ohms at each end, shield earthed at one point), the Vaisala HMD65 manual (eight address switches in binary, lamps for transmit and receive)
// and the state machine of the open bacnet-stack (mstp.c, mstpdef.h: who calls whom, in what order, how long it waits). Cimetrics gives the same 20 ms.
// True: only one station transmits at a time and the whole pair carries it at once (every receive lamp lights); one wire is the opposite of the other; the baton goes by address, not by place on the cable; the slave has no cradle for it;
// a master that does not know its successor calls address after address without letting go of the token; the switches spell each address in binary; the strip has one block per pass and per unanswered call, all on one scale of time.
// Simplified: bus time is slowed by `slow`; the bits are not to scale (one lasts 26 us) and run away from the sender only to show who speaks; a lamp fades slower than a frame lasts. 22 ms per unanswered call is 8 bytes at 38400 baud, then 20 ms of silence;
// 10 ms per pass is an example. The strip is the first round, when nobody knows its successor: later a master calls one address per turn, every 50 tokens. The jacket is cut open along its length but for one stretch; one controller is never so close to the next.
export const view = { az: -0.2, el: 0.16, size: [9.5, 7.5], target: [0.15, -0.2, 0] }

const PASS = 10, FRAME = 2, WAIT = 20, TEXELS = 512, BLOCKS = 200
const YT = 1.75, YB = -1.75, DROP = 1.5, EDGE = 4.45, STRIP = [-3.95, 7.8, -4.15] // left end, length, height
const TOKEN = '#e8741f', ASK = '#1d5fbf', REPLY = '#2e9a3c', MIX = '#c4242a', POLL = '#8e44ad'
const clamp = (v) => Math.max(0, Math.min(1, v)), soft = (t) => t * t * (3 - 2 * t)

export const build = ({ THREE, mat, mesh, block }) => {
  const group = new THREE.Group(), v3 = (...p) => new THREE.Vector3(...p)
  const shell = mat('#e3e6e9', { rough: 0.5 }), step = mat('#c5cad0', { rough: 0.55 }), dark = mat('#2b2d32', { rough: 0.45 }), steel = mat('#9aa0a8', { metal: 0.7, rough: 0.35 }), tin = mat('#c9ccd1', { metal: 0.85, rough: 0.25 })
  const plug = mat('#3f7f5c', { rough: 0.5 }), plate = mat('#eceef0', { rough: 0.75 }), rubber = mat('#565c66', { rough: 0.6 }), foil = mat('#d3d7dc', { metal: 0.75, rough: 0.3 })
  const box = (to, w, h, d, m, x, y, z, r) => { const b = mesh(block(w, h, d, r), m, x, y, z); to.add(b); return b }
  const rod = (to, r, h, m, x, y, z, sides = 24) => { const c = mesh(new THREE.CylinderGeometry(r, r, h, sides).rotateX(Math.PI / 2), m, x, y, z); to.add(c); return c }
  const many = (to, geometry, material, places) => { const i = new THREE.InstancedMesh(geometry, material, places.length), m = new THREE.Matrix4(); places.forEach((p, n) => i.setMatrixAt(n, m.makeTranslation(...p))); i.castShadow = i.receiveShadow = true; to.add(i); return i }

  // —— the plate and its two rails; the lower one stops where the probe is screwed straight to the plate
  box(group, 9.5, 6.9, 0.1, plate, 0.15, -0.35, -0.1, 0.03)
  const slots = []
  for (const [x0, x1, y] of [[-4.3, 4.1, YT], [-4.3, -1.35, YB], [1.45, 4.1, YB]]) {
    box(group, x1 - x0, 0.34, 0.05, steel, (x0 + x1) / 2, y, 0, 0.01)
    for (const s of [-1, 1]) { box(group, x1 - x0, 0.04, 0.16, steel, (x0 + x1) / 2, y + s * 0.19, 0, 0.01); box(group, x1 - x0, 0.13, 0.04, steel, (x0 + x1) / 2, y + s * 0.26, 0.13, 0.01) }
    for (let x = x0 + 0.3; x < x1 - 0.1; x += 0.42) slots.push([x, y, 0.045])
  }
  many(group, block(0.2, 0.09, 0.02, 0.005), dark, slots)
  many(group, new THREE.CylinderGeometry(0.09, 0.09, 0.05, 20).rotateX(Math.PI / 2), steel, [[-4.35, 2.85, 0.02], [4.65, 2.85, 0.02], [-4.35, -3.55, 0.02], [4.65, -3.55, 0.02]])

  // —— the stations, in their order on the cable: [address, x, y]
  const face = (w, h) => {
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 192
    const g = canvas.getContext('2d'), texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8
    const skin = new THREE.MeshBasicMaterial({ map: texture }), panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), skin)
    let shown = null
    return { panel, skin, write: (n) => {
      if (n === shown) return
      shown = n; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#16181c'; g.textAlign = 'center'
      g.font = '600 40px Arial, sans-serif'; g.fillText('MAC', 128, 46); g.font = `600 ${n > 99 ? 128 : 150}px Arial, sans-serif`; g.fillText(String(n), 128, 170); texture.needsUpdate = true
    } }
  }
  const screws = [], levers = [], posts = []
  const lampOn = (to, r, x, y, z) => { const skin = mat('#3a3d43', { rough: 0.25 }); rod(to, r * 1.3, 0.05, dark, x, y, z); const l = mesh(new THREE.SphereGeometry(r, 24, 12, 0, 2 * Math.PI, 0, Math.PI / 2).rotateX(Math.PI / 2), skin, x, y, z + 0.02); to.add(l); return skin }
  const stations = [[0, -2.85, YT], [2, 0, YT], [1, 2.85, YT], [3, 2.85, YB], [130, 0, YB]].map(([mac, x, y], i) => {
    const g = new THREE.Group(), slave = i === 4, s = { mac, x, y, slave, glow: 0, color: new THREE.Color(), lit: 0 }; g.position.set(x, y, 0); group.add(g)
    if (slave) { // a duct probe: a small case screwed to the plate, its rod upwards
      box(g, 1.45, 1.35, 0.62, shell, 0, -0.32, 0.02, 0.08); rod(g, 0.17, 0.1, steel, 0, 0.42, 0.3, 28).rotation.x = Math.PI / 2
      const stem = mesh(new THREE.CapsuleGeometry(0.06, 0.62, 8, 20), tin, 0, 0.78, 0.3); g.add(stem)
      for (const e of [-0.62, 0.62]) screws.push([x + e, y + 0.24, 0.64])
      s.face = face(0.66, 0.5); s.face.panel.position.set(-0.25, -0.2, 0.66); box(g, 0.74, 0.58, 0.03, dark, -0.25, -0.2, 0.62, 0.01)
      s.tx = lampOn(g, 0.12, 0.4, -0.08, 0.64); s.rx = lampOn(g, 0.055, 0.4, -0.38, 0.64)
    } else {
      box(g, 2.3, 2, 0.5, step, 0, 0, 0.14, 0.05); box(g, 2.3, 1.12, 0.42, shell, 0, 0.13, 0.62, 0.06)
      box(g, 2.06, 0.2, 0.16, dark, 0, 0.85, 0.62, 0.02); for (let k = 0; k < 9; k++) screws.push([x - 0.88 + k * 0.22, y + 0.85, 0.79])
      s.face = face(1, 0.75); s.face.panel.position.set(-0.5, 0.14, 1.07); box(g, 1.12, 0.87, 0.03, dark, -0.5, 0.14, 1.03, 0.02)
      s.tx = lampOn(g, 0.16, 0.45, 0.33, 1.04); s.rx = lampOn(g, 0.07, 0.86, 0.33, 1.04)
      box(g, 0.86, 0.34, 0.05, dark, 0.58, -0.17, 1.03, 0.02); for (let k = 0; k < 8; k++) levers.push([i, k, x + 0.245 + k * 0.096, y - 0.17])
      for (const e of [-0.34, 0.34]) { box(g, 0.14, 0.26, 0.12, steel, e, -0.64, 0.62, 0.02); posts.push([x + e, y - 0.64, 0.98]) } // the cradle of the baton
    }
    box(g, 0.86, 0.3, 0.3, plug, 0.06, -1.03, slave ? 0.4 : 0.42, 0.03); for (const k of [-0.17, 0.17, 0.4]) screws.push([x + k, y - 0.97, slave ? 0.71 : 0.73])
    return s
  })
  many(group, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 18).rotateX(Math.PI / 2), tin, screws); many(group, block(0.085, 0.014, 0.012, 0.003), dark, screws.map(([x, y, z]) => [x, y, z + 0.013]))
  // a clip open to the front: a band bent around the back of the baton
  const arc = new THREE.Shape(); arc.absarc(0, 0, 0.3, -0.5, Math.PI + 0.5, true); arc.absarc(0, 0, 0.265, Math.PI + 0.5, -0.5, false)
  const clip = new THREE.ExtrudeGeometry(arc, { depth: 0.14, bevelEnabled: false, curveSegments: 28 }).translate(0, 0, -0.07).rotateY(Math.PI / 2).rotateX(Math.PI / 2)
  many(group, clip, steel, posts)
  const lever = new THREE.InstancedMesh(block(0.06, 0.12, 0.05, 0.01), mat('#ffffff', { rough: 0.4 }), levers.length), m4 = new THREE.Matrix4(); group.add(lever)
  const spell = (i, mac) => { levers.forEach(([who, bit, x, y], n) => { if (who === i) lever.setMatrixAt(n, m4.makeTranslation(x, y + (mac >> bit & 1 ? 0.065 : -0.065), 1.07)) }); lever.instanceMatrix.needsUpdate = true }
  stations.forEach((s, i) => { s.face.write(s.mac); group.add(s.face.panel); s.face.panel.position.add(v3(s.x, s.y, 0)); if (!s.slave) spell(i, s.mac) })

  // —— the cable: a centre line that climbs to each terminal block and comes back, two strands twisted around it
  const corner = [[EDGE - 0.3, YT - DROP], [EDGE - 0.06, YT - DROP - 0.06], [EDGE, YT - DROP - 0.3], [EDGE, 0], [EDGE, -1.5], [EDGE, YB - DROP + 0.3], [EDGE - 0.06, YB - DROP + 0.06], [EDGE - 0.3, YB - DROP]]
  const climb = (s, dir, from, to) => [[-0.72, 0], [-0.44, 0.03], [-0.2, 0.3], [0, 0.5], [0.2, 0.3], [0.44, 0.03], [0.72, 0]].slice(from, to).map(([a, b]) => [s.x + dir * a, s.y - DROP + b])
  const line = new THREE.CatmullRomCurve3([...climb(stations[0], 1, 3), ...climb(stations[1], 1), ...climb(stations[2], 1), ...corner, ...climb(stations[3], -1), ...climb(stations[4], -1, 0, 4)].map(([x, y]) => v3(x, y, 0.45)), false, 'centripetal')
  line.arcLengthDivisions = 1200
  const LONG = line.getLength(), N = 1400, rows = Array.from({ length: N + 1 }, (_, i) => line.getPointAt(i / N)), dirs = rows.map((p, i) => rows[Math.min(N, i + 1)].clone().sub(rows[Math.max(0, i - 1)]).normalize())
  // where the pair is opened to reach two terminals: 1 at a terminal, 0 along the cable
  const open = rows.map((p) => Math.max(0, ...stations.map((s) => soft(clamp((p.y - s.y + DROP) / 0.3)) * (Math.abs(p.x - s.x) < 0.7 && Math.abs(p.y - s.y) < 1.7 ? 1 : 0))))
  let turned = 0; const angle = rows.map((_, i) => (turned += LONG / N * 2 * Math.PI / 0.62 * (1 - open[i])))
  const strand = (sign) => new (class extends THREE.Curve {
    getPointAt(t, out = v3()) {
      const i = Math.min(N, Math.round(t * N)), p = rows[i], d = dirs[i], w = open[i], r = sign * 0.082 * (1 - w), a = Math.cos(angle[i]) * r, b = Math.sin(angle[i]) * r
      return out.set(p.x - d.y * a + sign * 0.17 * w, p.y + d.x * a, p.z + b + 0.22 * w)
    }
    getTangentAt(t, out = v3()) { const e = 1 / N, q = v3(); this.getPointAt(Math.min(1, t + e), out); this.getPointAt(Math.max(0, t - e), q); return out.sub(q).normalize() }
  })()
  const pair = [1, -1].map((sign) => {
    const data = new Uint8Array(TEXELS * 4).fill(255), texture = new THREE.DataTexture(data, TEXELS, 1); texture.colorSpace = THREE.SRGBColorSpace; texture.magFilter = texture.minFilter = THREE.LinearFilter
    const skin = new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: '#fff', emissiveIntensity: 0, roughness: 0.35 })
    group.add(mesh(new THREE.TubeGeometry(strand(sign), N, 0.066, 10), skin)); return { data, texture, skin, rest: new THREE.Color(sign > 0 ? '#f4f5f6' : '#4b5059') }
  })
  const along = stations.map((s) => { let best = 0, far = 1e9; rows.forEach((p, i) => { const d = Math.hypot(p.x - s.x, p.y - (s.y - DROP + 0.5)); if (d < far) { far = d; best = i } }); return best / N })

  // the jacket and its foil: a gutter swept along the line, closed on one stretch
  const gutter = (i0, i1, r0, r1, a0, a1, material) => {
    const ring = [], K = 14
    for (let k = 0; k <= K * 2; k++) ring.push([r1, a0 + (a1 - a0) * k / (K * 2)]); for (let k = K * 2; k >= 0; k--) ring.push([r0, a0 + (a1 - a0) * k / (K * 2)])
    const pos = [], idx = [], R = ring.length, cuts = []
    for (let i = i0; i < i1; i += 6) cuts.push(i); cuts.push(i1)
    cuts.forEach((i) => ring.forEach(([r, a]) => { const d = dirs[i], n = Math.cos(a) * r; pos.push(rows[i].x - d.y * n, rows[i].y + d.x * n, 0.45 + Math.sin(a) * r) }))
    for (let c = 0; c < cuts.length - 1; c++) for (let k = 0; k < R; k++) { const a = c * R + k, b = c * R + (k + 1) % R; idx.push(a, a + R, b, b, a + R, b + R) }
    for (const c of [0, cuts.length - 1]) for (let k = 0; k < K * 2; k++) { const a = c * R + k, b = c * R + R - 1 - k; idx.push(a, a + 1, b, b, a + 1, b - 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx)
    const flat = g.toNonIndexed(); flat.computeVertexNormals(); material.side = THREE.DoubleSide; group.add(mesh(flat, material))
  }
  const near = (x, y) => { let best = 0, far = 1e9; rows.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < far) { far = d; best = i } }); return best }
  const at = (i, side) => near(stations[i].x + side * 0.56, stations[i].y - DROP)
  for (const [a, b] of [[at(0, 1), at(1, -1)], [at(1, 1), at(2, -1)], [at(2, 1), at(3, 1)], [at(3, -1), at(4, 1)]]) { gutter(a, b, 0.185, 0.235, Math.PI, 2 * Math.PI, rubber); gutter(a + 3, b - 3, 0.172, 0.184, Math.PI, 2 * Math.PI, foil) }
  const shut = [near(EDGE, -0.95), near(EDGE, -2.05)]
  gutter(shut[0], shut[1], 0.17, 0.236, 0, 2 * Math.PI, rubber); gutter(shut[0] - 12, shut[1] + 12, 0.16, 0.2, 0, 2 * Math.PI, foil)

  // the two 120 ohm resistors, across + and - at each end: brown, red, brown
  const body = mat('#d9c7a3', { rough: 0.6 }), brown = mat('#6b3f22'), red = mat('#b3261e')
  for (const s of [stations[0], stations[4]]) {
    const y = s.y - 1.42, z = 0.72
    const r = mesh(new THREE.CapsuleGeometry(0.075, 0.2, 8, 20).rotateZ(Math.PI / 2), body, s.x + 0, y, z); group.add(r)
    for (const [dx, m] of [[-0.09, brown], [-0.03, red], [0.03, brown]]) group.add(mesh(new THREE.CylinderGeometry(0.079, 0.079, 0.03, 20).rotateZ(Math.PI / 2), m, s.x + dx, y, z))
    for (const e of [-1, 1]) group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(s.x + e * 0.14, y, z), v3(s.x + e * 0.22, y + 0.02, z), v3(s.x + e * 0.2, y + 0.3, z - 0.02)]), 12, 0.016, 8), tin))
  }
  // the shield reaches the earth at one point only
  const earth = mat('#7fa83a', { rough: 0.5 })
  box(group, 0.2, 0.3, 0.3, earth, -3.3, YT - DROP - 0.42, 0, 0.02); rod(group, 0.06, 0.03, tin, -3.3, YT - DROP - 0.36, 0.31, 18)
  group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(-2.1, 0.07, 0.36), v3(-2.4, 0, 0.42), v3(-2.9, 0.02, 0.44), v3(-3.2, 0.06, 0.42), v3(-3.3, -0.04, 0.3)]), 30, 0.03, 10), earth))

  // —— the token: a relay baton, a hollow tube that runs along the cable and rests in the cradle of who may speak
  const orange = mat(TOKEN, { rough: 0.35, metal: 0.1 }), baton = new THREE.Group(); group.add(baton)
  const tube = (r0, r1, h, x, m) => baton.add(mesh(new THREE.LatheGeometry([[r0, -h / 2], [r1 - 0.015, -h / 2], [r1, -h / 2 + 0.015], [r1, h / 2 - 0.015], [r1 - 0.015, h / 2], [r0, h / 2], [r0, -h / 2]].map((p) => new THREE.Vector2(...p)), 40).rotateZ(Math.PI / 2), m, x))
  tube(0.2, 0.245, 1.05, 0, orange); for (const x of [-0.44, 0.44]) tube(0.2, 0.262, 0.1, x, tin)
  orange.emissive.set(TOKEN)
  const lane = new THREE.CatmullRomCurve3([[-2.85, YT - DROP], [-1.4, YT - DROP], [0, YT - DROP], [1.4, YT - DROP], [2.85, YT - DROP], [3.6, YT - DROP], ...corner, [3.6, YB - DROP], [2.85, YB - DROP], [1.4, YB - DROP], [0, YB - DROP]].map(([x, y]) => v3(x, y, 0.5)), false, 'centripetal')
  lane.arcLengthDivisions = 600
  const stops = stations.map((s) => { let best = 0, far = 1e9; for (let i = 0; i <= 600; i++) { const p = lane.getPointAt(i / 600), d = Math.hypot(p.x - s.x, p.y - s.y + DROP); if (d < far) { far = d; best = i / 600 } } return best })
  const p = v3(), q = v3(), X = v3(1, 0, 0)
  const rest = (i, out) => out.set(stations[i].x, stations[i].y - 0.64, 0.98)
  const carry = (from, to, k) => {
    const a = clamp(k / 0.18), b = clamp((k - 0.82) / 0.18), go = soft(clamp((k - 0.12) / 0.76))
    lane.getPointAt(stops[from] + (stops[to] - stops[from]) * go, p); p.z = 0.98
    for (const s of stations) if (Math.abs(p.y - s.y + DROP) < 0.2) p.z = Math.max(p.z, 0.98)
    lane.getTangentAt(stops[from] + (stops[to] - stops[from]) * go, q); if (q.x < -0.01) q.negate()
    baton.quaternion.setFromUnitVectors(X, q.setZ(0).normalize())
    if (a < 1) p.lerp(rest(from, q), 1 - soft(a)); if (b > 0) p.lerp(rest(to, q), soft(b))
    baton.position.copy(p)
  }

  // —— the address called where there is nobody: the outline of a controller on the bare rail, and the silence that runs out under it
  const ghost = new THREE.Group(); ghost.position.set(-2.85, YB, 0); group.add(ghost)
  const mist = mat(POLL, { opacity: 0.1, rough: 0.9 }), rim = new THREE.LineBasicMaterial({ color: POLL, transparent: true }); mist.depthWrite = false
  for (const [w, h, d, y, z] of [[2.3, 2, 0.5, 0, 0.14], [2.3, 1.12, 0.42, 0.13, 0.62]]) { const g = new THREE.BoxGeometry(w, h, d).translate(0, y, z + d / 2), b = new THREE.Mesh(g, mist); ghost.add(b, new THREE.LineSegments(new THREE.EdgesGeometry(g), rim)) }
  const called = face(1.5, 1.12); called.panel.position.set(0, 0.2, 1.08); called.skin.transparent = true; called.skin.color.set('#e6d3ef'); ghost.add(called.panel)
  const wait = mesh(block(1.8, 0.14, 0.06, 0.02).translate(0.9, 0, 0), new THREE.MeshBasicMaterial({ color: POLL, transparent: true }), -0.9, -0.68, 0.7); ghost.add(wait); wait.castShadow = false

  // —— the strip: one round of the bus, one block per pass, frame or unanswered call
  const strip = new THREE.Group(); group.add(strip)
  box(strip, STRIP[1] + 0.24, 0.62, 0.1, dark, STRIP[0] + STRIP[1] / 2, STRIP[2], 0, 0.03)
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.42, 0.14).translate(0.5, 0, 0.17), mat('#ffffff', { rough: 0.5 }), BLOCKS); blocks.frustumCulled = false; strip.add(blocks)
  blocks.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(BLOCKS * 3), 3)
  const ticks = many(strip, block(0.02, 0.14, 0.04, 0.004), steel, [0, 1, 2, 3, 4, 5].map((n) => [STRIP[0] + n * 500 / 2768 * STRIP[1], STRIP[2] - 0.4, 0]))
  const needle = mesh(new THREE.ConeGeometry(0.11, 0.2, 3).rotateZ(Math.PI), dark, 0, STRIP[2] + 0.44, 0.24); strip.add(needle)

  // —— what happens on the bus, in ms of bus time. kind: pass (the baton goes), say (one station transmits), call (Poll For Master that nobody answers), hush (silence), mix (two transmit)
  const C = { [TOKEN]: new THREE.Color(TOKEN), [ASK]: new THREE.Color(ASK), [REPLY]: new THREE.Color(REPLY), [MIX]: new THREE.Color(MIX), [POLL]: new THREE.Color(POLL) }
  const say = (from, color, ms, hold = from) => ({ kind: 'say', from, hold, color, ms }), hush = (hold, ms) => ({ kind: 'hush', hold, ms }), pass = (from, to) => ({ kind: 'pass', from, to, hold: from, color: TOKEN, ms: PASS }), call = (from, mac) => ({ kind: 'call', from, hold: from, color: POLL, mac, ms: FRAME + WAIT })
  const Z = 0, TWO = 1, ONE = 2, LAST = 3, PROBE = 4 // places on the cable of the addresses 0, 2, 1, the last, and the slave
  const plan = (mode, mm, last) => {
    if (mode === 0) return [hush(null, 4), say(Z, ASK, 5, null), { kind: 'mix', hold: null, from: Z, also: ONE, color: MIX, ms: 22 }, hush(null, 5)]
    if (mode === 1) return [hush(Z, 100)]
    if (mode === 2) return [hush(Z, 4), say(Z, ASK, 9), hush(Z, 5), say(TWO, REPLY, 10, Z), hush(Z, 6)]
    if (mode === 3) return [hush(Z, 6), pass(Z, ONE), hush(ONE, 6), pass(ONE, TWO), hush(TWO, 6), pass(TWO, Z)]
    if (mode === 4) return [hush(ONE, 4), say(ONE, ASK, 9), hush(ONE, 5), say(PROBE, REPLY, 10, ONE), hush(ONE, 6)]
    if (mode === 5) return [...Array.from({ length: 20 }, () => [say(Z, ASK, 5), hush(Z, 2)]).flat(), pass(Z, ONE), say(ONE, ASK, 5), hush(ONE, 2), pass(ONE, TWO), say(TWO, ASK, 5), hush(TWO, 2), pass(TWO, Z)]
    if (mode === 6) return [hush(TWO, 8), { ...say(TWO, POLL, 6), on: 1 }, { ...hush(TWO, 5), on: 1 }, { ...say(LAST, REPLY, 6, TWO), on: 1 }, { ...hush(TWO, 4), on: 1 }, { ...pass(TWO, LAST), on: 1 }, { ...hush(LAST, 12), on: 1 }]
    const calls = (from, a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => call(from, a + i)), inside = last <= mm
    return [pass(Z, ONE), pass(ONE, TWO), ...calls(TWO, 3, inside ? last - 1 : mm), ...(inside ? [pass(TWO, LAST), ...calls(LAST, last + 1, mm), pass(LAST, Z)] : [pass(TWO, Z)])]
  }
  let mode = -1, key = '', events = [], total = 1, scale = 1, T = 0, end = 0, clock = 0
  const begin = (now, mm, last) => {
    events = plan(now, mm, last); total = 0; for (const e of events) { e.at = total; total += e.ms }
    const first = now === 7 ? [...events].reverse().findIndex((e, i, all) => e.kind === 'call' && all[i + 1]?.kind !== 'call') : -1
    // where it starts: at the first call of the last search; without motion, at the moment that shows the step best
    T = first >= 0 ? events[events.length - 1 - first].at : 0
    if (calm) T = now === 7 ? T + (first >= 0 ? 8 : 5) : [14, 1, 8, 11, 24, 2, 11][now]
    scale = STRIP[1] / (now === 7 ? 2768 : 190); end = STRIP[0] + total * scale
    let n = 0
    for (const e of events) { if (e.kind === 'hush') continue; const w = e.ms * scale; e.n = n; blocks.setMatrixAt(n++, m4.makeScale(Math.max(0.012, w - Math.min(0.03, w * 0.22)), 1, 1).setPosition(STRIP[0] + e.at * scale, STRIP[2], 0)) }
    blocks.count = n; blocks.instanceMatrix.needsUpdate = true
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const off = new THREE.Color('#3a3d43'), blank = new THREE.Color('#33363b'), awake = new THREE.Color('#dfe4e7'), holding = new THREE.Color('#ffae66'), gone = new THREE.Color('#9b9fa5'), c = new THREE.Color(), d = new THREE.Color(), beam = new THREE.Color(ASK), white = new THREE.Color('#ffffff')
  const bit = (n) => { const h = Math.sin(n * 127.1 + 3.7) * 43758.5453; return h - Math.floor(h) > 0.5 ? 1 : 0 }
  let busy = 0, source = 0, other = -1, seen = 0
  const ease = (from, to, dt, speed) => (calm ? to : from + (to - from) * Math.min(1, dt * speed))

  return {
    group,
    tags: { pair: [-1.42, -0.28, 0.5], end: [-1.05, -3.2, 0.5], token: [-2.5, -0.24, 0.5], mac: [-1.5, 3.12, 0.8], off: [2.85, -0.42, 0.8], slave: [-0.1, -0.35, 0.5], last: [2.85, -0.42, 0.8], nobody: [-2.85, -0.34, 0.8], round: () => [Math.max(-3.2, Math.min(2.9, end)), -4.85, 0.1] },
    update: (dt, { mode: m = 1, mm = 127, last = 3, slow = 100 }) => {
      const now = Math.round(m), M = Math.round(mm), L = Math.round(last), id = `${now}/${M}/${L}`
      if (Math.abs(m - now) < 0.02 && id !== key) { key = id; mode = now; begin(now, M, L) }
      if (mode < 0) { mode = now; begin(now, M, L) }
      T = (T + dt * 1000 / slow) % total; clock += dt
      const e = events.find((x) => T < x.at + x.ms) || events[events.length - 1], t = T - e.at

      // the last controller answers to its switches
      const s3 = stations[LAST], mac = mode === 7 ? L : 3
      if (s3.mac !== mac) { s3.mac = mac; s3.face.write(mac); spell(LAST, mac) }

      // the baton
      baton.visible = mode > 0
      if (e.kind === 'pass') carry(e.from, e.to, t / e.ms); else if (e.hold !== null) { baton.quaternion.identity(); rest(e.hold, baton.position) }
      const holder = e.kind === 'pass' ? (t / e.ms > 0.85 ? e.to : t / e.ms < 0.1 ? e.from : -1) : e.hold ?? -1

      // who transmits
      const talks = e.kind === 'say' || e.kind === 'mix' || ((e.kind === 'pass' || e.kind === 'call') && t < FRAME)
      busy = ease(busy, talks ? 1 : 0, dt, talks ? 30 : 9)
      if (talks) { beam.copy(C[e.color]); source = e.from; other = e.kind === 'mix' ? e.also : -1 }
      stations.forEach((s, i) => {
        const powered = i !== LAST || mode === 7 || (mode === 6 && e.on), mine = talks && (i === e.from || i === other)
        s.glow = ease(s.glow, mine ? 1 : 0, dt, mine ? 30 : 9); if (mine) s.color.copy(e.kind === 'mix' ? C[ASK] : C[e.color])
        s.tx.color.copy(off).lerp(s.color, s.glow); s.tx.emissive.copy(s.color); s.tx.emissiveIntensity = s.glow * 1.3
        const hears = powered && i !== source ? busy : 0
        s.rx.color.copy(off).lerp(beam, hears); s.rx.emissive.copy(beam); s.rx.emissiveIntensity = hears
        s.lit = ease(s.lit, i === holder ? 1 : 0, dt, 12)
        s.face.skin.color.copy(powered ? (mode === 7 && i === LAST && L > M ? gone : awake) : blank).lerp(holding, s.lit)
      })

      // the pair: bits leave the sender, one wire the opposite of the other
      for (let k = 0; k < TEXELS; k++) {
        const u = k / (TEXELS - 1), b = bit(Math.floor((Math.abs(u - along[source]) * LONG - clock * 3.2) / 0.2)), x = other < 0 ? b : b ^ bit(900 + Math.floor((Math.abs(u - along[other]) * LONG - clock * 2.6) / 0.17))
        pair.forEach((w, n) => {
          const high = x === n
          c.copy(w.rest).lerp(d.copy(beam).lerp(white, high ? 0.25 : 0).multiplyScalar(high ? 1 : 0.3), busy).convertLinearToSRGB()
          w.data[k * 4] = c.r * 255; w.data[k * 4 + 1] = c.g * 255; w.data[k * 4 + 2] = c.b * 255
        })
      }
      for (const w of pair) { w.texture.needsUpdate = true; w.skin.emissiveIntensity = busy * 0.55 }

      // the call to nobody
      const calling = e.kind === 'call'
      if (calling) called.write(e.mac)
      seen = ease(seen, calling ? 1 : 0, dt, 10); ghost.visible = seen > 0.02
      mist.opacity = 0.1 * seen; rim.opacity = called.skin.opacity = wait.material.opacity = seen
      wait.scale.x = Math.max(0.001, calling ? 1 - clamp((t - FRAME) / WAIT) : 0)

      strip.visible = mode === 5 || mode === 7; ticks.visible = mode === 7
      if (strip.visible) {
        for (const x of events) if (x.n !== undefined) blocks.setColorAt(x.n, c.copy(C[x.color]).lerp(white, x.at <= T ? 0 : 0.5))
        blocks.instanceColor.needsUpdate = true; needle.position.x = STRIP[0] + T * scale
      }
    },
  }
}
