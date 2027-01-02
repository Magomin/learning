// The Modbus line of lesson 0007 on its mounting plate: the master with the manufacturer's sheet beside it, one pair, three slaves whose memory is a small cabinet of numbered boxes behind a shutter. y is up.
// Built after: the two Modbus specifications the lesson cites (daisy chain, a 150 ohm resistor at both ends; frame, CRC with its low byte first, boxes counted from 0; the slave checks the CRC and the address, and drops in silence
// what is damaged or not for it; the master's response time-out) and the register table of the ABB B21 meter (each register has its own resolution: 0,1 V, 0,01 A). The hardware is that of lesson 0019.
// True: every byte shown is the real one, CRC included, worked out here by the specification's method; a damaged byte really changes the CRC that the slave finds; every slave receives the question; reading copies a box and leaves it full.
// Simplified: a byte lasts about 1 ms at 9600 baud and is on the whole pair at once: here the bytes stay on the pair, in the order they were sent, for the time of reading them. The time-out is drawn about as long as an exchange; it is often 1 s, a hundred times longer.
// The third conductor the specification asks for, the common, is left out. A slave has no shutter and no boxes: its memory is a chip, and it has many more registers than these three. Meter, drive and probe are far from each other in a building. A reply to an address that exists but a box that does not (exception) is lesson 0017.
export const view = { az: -0.17, el: 0.13, size: [9.5, 8.5], target: [0.05, 0, 0] }

const Y0 = 0.7, TILE = 0.56, PITCH = 0.6, GAP = 0.14, TEXELS = 512 // the cable's height, a byte, the distance between two
const ASK = '#1d5fbf', REPLY = '#2e7d32', FAIL = '#c4242a'
const BOX = [98, 99, 100], TOP = -1.06, ROW = 0.62 // the boxes as the message counts them; where the cabinets begin; the height of a box
const SLAVES = [
  { mac: 1, x: -2.95, name: 'contador', rows: [['Corriente', 1280, 2, 'A'], ['Tensión', 2314, 1, 'V'], ['Frecuencia', 4998, 2, 'Hz']] },
  { mac: 2, x: 0, name: 'variador', rows: [['Consigna', 4500, 2, 'Hz'], ['Frecuencia', 4150, 2, 'Hz'], ['Corriente', 63, 1, 'A']] },
  { mac: 3, x: 2.95, name: 'sonda', rows: [['Humedad', 482, 1, '%'], ['Temperatura', 215, 1, '°C'], ['CO₂', 640, 0, 'ppm']] },
]
const FAR = 1e9, PAST = -1e3
const clamp = (v) => Math.max(0, Math.min(1, v)), soft = (t) => t * t * (3 - 2 * t), since = (t, from, long) => soft(clamp((t - from) / long))
const comma = (v, digits) => v.toFixed(digits).replace('.', ','), HEX = Array.from({ length: 256 }, (_, n) => n.toString(16).toUpperCase().padStart(2, '0'))
// the specification's CRC-16, its low byte first
const crc = (bytes) => { let c = 0xffff; for (const b of bytes) { c ^= b; for (let i = 0; i < 8; i++) c = c & 1 ? c >> 1 ^ 0xa001 : c >> 1 } return [c & 255, c >> 8] }

export const build = ({ THREE, mat, mesh, block }) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const group = new THREE.Group(), v3 = (...p) => new THREE.Vector3(...p)
  const shell = mat('#e3e6e9', { rough: 0.5 }), step = mat('#c5cad0', { rough: 0.55 }), dark = mat('#2b2d32', { rough: 0.45 }), steel = mat('#9aa0a8', { metal: 0.7, rough: 0.35 }), tin = mat('#c9ccd1', { metal: 0.85, rough: 0.25 })
  const plug = mat('#3f7f5c', { rough: 0.5 }), plate = mat('#eceef0', { rough: 0.75 }), rubber = mat('#565c66', { rough: 0.6 }), foil = mat('#d3d7dc', { metal: 0.75, rough: 0.3 }), slatSkin = mat('#b9bfc7', { metal: 0.35, rough: 0.45 }), inner = mat('#7d848e', { rough: 0.8 })
  const box = (to, w, h, d, m, x, y, z, r) => { const b = mesh(block(w, h, d, r), m, x, y, z); to.add(b); return b }
  const rod = (to, r, h, m, x, y, z, sides = 24) => { const c = mesh(new THREE.CylinderGeometry(r, r, h, sides).rotateX(Math.PI / 2), m, x, y, z); to.add(c); return c }
  const many = (to, geometry, material, places) => { const i = new THREE.InstancedMesh(geometry, material, places.length), m = new THREE.Matrix4(); places.forEach((p, n) => i.setMatrixAt(n, m.makeTranslation(...p))); i.castShadow = i.receiveShadow = true; to.add(i); return i }
  const hose = (to, m, r, ...pts) => { const t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => v3(...p)), false, 'centripetal'), 40, r, 14), m); to.add(t); return t }
  // a flat picture drawn on a canvas, in `px` points per unit
  const screen = (w, h, px, lit = true) => {
    const canvas = document.createElement('canvas'); canvas.width = Math.round(w * px); canvas.height = Math.round(h * px)
    const g = canvas.getContext('2d'), texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8
    const skin = lit ? new THREE.MeshBasicMaterial({ map: texture, transparent: true }) : new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8 })
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), skin), FONT = 'Geist, Arial, sans-serif'
    const write = (text, x, y, size, color = '#16181c', align = 'center', weight = 600) => { g.font = `${weight} ${size * px}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x * px, y * px) }
    return { panel, skin, g, px, write, w, h, done: () => { texture.needsUpdate = true } }
  }

  // —— the plate and its two rails
  box(group, 9.4, 7.5, 0.1, plate, 0.05, 0.27, -0.1, 0.03)
  const slots = []
  for (const [x0, x1, y] of [[-4.5, -1.6, 2.85], [-4.5, 4.6, -1.7]]) {
    box(group, x1 - x0, 0.34, 0.05, steel, (x0 + x1) / 2, y, 0, 0.01)
    for (const s of [-1, 1]) { box(group, x1 - x0, 0.04, 0.16, steel, (x0 + x1) / 2, y + s * 0.19, 0, 0.01); box(group, x1 - x0, 0.13, 0.04, steel, (x0 + x1) / 2, y + s * 0.26, 0.13, 0.01) }
    for (let x = x0 + 0.1; x < x1 - 0.1; x += 0.42) slots.push([x, y, 0.045])
  }
  many(group, block(0.2, 0.09, 0.02, 0.005), dark, slots)

  const screws = [], lampOn = (to, r, x, y, z) => { const skin = mat('#3a3d43', { rough: 0.25 }); rod(to, r * 1.3, 0.05, dark, x, y, z); to.add(mesh(new THREE.SphereGeometry(r, 24, 12, 0, 2 * Math.PI, 0, Math.PI / 2).rotateX(Math.PI / 2), skin, x, y, z + 0.02)); return skin }

  // —— a byte: a tile with its two signs
  const tileBody = block(TILE, TILE, 0.14, 0.035)
  const tile = (to = group) => {
    const g = new THREE.Group(), skin = mat('#ffffff', { rough: 0.4 }), s = screen(TILE, TILE, 200); s.panel.position.z = 0.146; s.panel.scale.setScalar(0.94)
    g.add(mesh(tileBody, skin), s.panel); to.add(g); let shown = null
    return { g, skin, ink: s.skin, text: (t) => { if (t === shown) return; shown = t; s.g.clearRect(0, 0, 999, 999); s.write(t, TILE / 2, TILE / 2 + 0.02, 0.37, '#ffffff'); s.done() } }
  }

  // —— the master: a controller with its display, its lamps and the wait that runs out
  const MX = -3.05, MY = 2.85, PORT = -3.9, master = new THREE.Group(); master.position.set(MX, MY, 0); group.add(master)
  box(master, 2.6, 2, 0.5, step, 0, 0, 0.14, 0.05); box(master, 2.6, 1.42, 0.42, shell, 0, -0.08, 0.62, 0.06)
  box(master, 2.4, 0.2, 0.16, dark, 0, 0.8, 0.62, 0.02); for (let k = 0; k < 10; k++) screws.push([MX - 1 + k * 0.222, MY + 0.8, 0.79])
  box(master, 1.9, 1.02, 0.03, dark, -0.26, 0.04, 1.03, 0.02)
  const lcd = screen(1.78, 0.9, 180); lcd.panel.position.set(-0.26, 0.04, 1.07); master.add(lcd.panel)
  const mTx = lampOn(master, 0.15, 1, 0.26, 1.04), mRx = lampOn(master, 0.08, 1, -0.16, 1.04)
  box(master, 1.9, 0.14, 0.03, dark, -0.26, -0.62, 1.03, 0.01)
  const wait = mesh(block(1.82, 0.08, 0.03, 0.01).translate(0.91, 0, 0), new THREE.MeshBasicMaterial({ color: '#e3a13b' }), -1.17, -0.62, 1.05); wait.castShadow = false; master.add(wait)
  box(group, 0.66, 0.3, 0.3, plug, PORT, 1.72, 0.42, 0.03); for (const k of [-0.17, 0.17]) screws.push([PORT + k, 1.76, 0.73])
  let lcdKey = ''
  const show = (big, small, color) => {
    const key = `${big}|${small}|${color}`; if (key === lcdKey) return
    lcdKey = key; lcd.g.fillStyle = '#dfe4e7'; lcd.g.fillRect(0, 0, 999, 999)
    lcd.write(big, 0.89, small ? 0.25 : 0.47, big.length > 7 ? 0.27 : 0.38, color); if (small) lcd.write(small, 0.89, 0.67, 0.38, REPLY); lcd.done()
  }

  // —— the manufacturer's sheet of the slave that is asked
  const SW = 5.75, SH = 2.12, sheet = screen(SW, SH, 220, false), SX = 1.6, SY = 2.83
  box(group, SW + 0.12, SH + 0.12, 0.05, steel, SX, SY, 0, 0.02); sheet.panel.position.set(SX, SY, 0.056); sheet.panel.receiveShadow = true; group.add(sheet.panel)
  many(group, new THREE.CylinderGeometry(0.07, 0.07, 0.05, 20).rotateX(Math.PI / 2), tin, [[SX - SW / 2 + 0.1, SY + SH / 2 - 0.1, 0.07], [SX + SW / 2 - 0.1, SY + SH / 2 - 0.1, 0.07], [SX - SW / 2 + 0.1, SY - SH / 2 + 0.1, 0.07], [SX + SW / 2 - 0.1, SY - SH / 2 + 0.1, 0.07]])
  let sheetKey = ''
  const page = (mac, used) => {
    const key = `${mac}/${used}`; if (key === sheetKey) return
    sheetKey = key; const s = SLAVES[mac - 1], h = SH / 4.1
    sheet.g.fillStyle = '#ffffff'; sheet.g.fillRect(0, 0, 9999, 9999)
    sheet.write(s ? `Tabla del fabricante: ${s.name} ${mac}` : `Ningún equipo con la dirección ${mac}`, SW / 2, h * 0.58, 0.33, '#4b5059', 'center', 500)
    if (s) s.rows.forEach(([name, , digits, unit], i) => {
      const y = h * (1.55 + i * 0.98)
      if (i === used) { sheet.g.fillStyle = '#cdeed6'; sheet.g.fillRect(0.06 * 220, (y - h * 0.46) * 220, (SW - 0.12) * 220, h * 0.92 * 220) }
      else { sheet.g.fillStyle = '#d9dcdf'; sheet.g.fillRect(0.2 * 220, (y - h * 0.49) * 220, (SW - 0.4) * 220, 2) }
      sheet.write(`n.º ${BOX[i] + 1}`, 0.25, y, 0.34, '#16181c', 'left', 500); sheet.write(name, 1.6, y, 0.38, '#16181c', 'left'); sheet.write(digits ? `× ${comma(10 ** -digits, digits)} ${unit}` : `× 1 ${unit}`, SW - 0.25, y, 0.36, '#16181c', 'right', 500)
    })
    sheet.done()
  }

  // —— the slaves: terminals, a header with the address and two places for what arrives, then the cabinet of boxes behind its shutter
  const SLATS = 9, SLAT = 3 * ROW / SLATS, BOTTOM = TOP - 3 * ROW
  const slaves = SLAVES.map((s, n) => {
    const g = new THREE.Group(), out = { ...s, n, open: 0, lit: 0, glow: 0, heard: 0 }; g.position.x = s.x; group.add(g)
    box(g, 2.5, 3.1, 0.3, step, 0, -1.6, 0.14, 0.05)
    for (const e of [-1.19, 1.19]) box(g, 0.12, 3 * ROW + 0.06, 0.5, shell, e, TOP - 1.5 * ROW, 0.42, 0.02)
    box(g, 2.5, 0.2, 0.52, shell, 0, BOTTOM - 0.1, 0.42, 0.04)
    box(g, 2.5, 0.94, 0.6, shell, 0, TOP + 0.47, 0.42, 0.06)
    box(g, 2.28, 3 * ROW, 0.02, inner, 0, TOP - 1.5 * ROW, 0.43, 0.005)
    for (let i = 1; i < 3; i++) box(g, 2.28, 0.035, 0.34, shell, 0, TOP - i * ROW, 0.43, 0.008)
    // its address
    box(g, 0.74, 0.74, 0.04, dark, -0.81, TOP + 0.47, 1.01, 0.02)
    out.face = screen(0.64, 0.64, 200); out.face.panel.position.set(-0.81, TOP + 0.47, 1.06); g.add(out.face.panel)
    out.face.g.fillStyle = '#ffffff'; out.face.g.fillRect(0, 0, 999, 999); out.face.write(String(s.mac), 0.32, 0.345, 0.55); out.face.done()
    for (const x of [-0.1, 0.5]) box(g, 0.6, 0.6, 0.02, inner, x, TOP + 0.47, 1.005, 0.02) // where what arrives is laid
    out.rx = lampOn(g, 0.08, 1.02, TOP + 0.66, 1.02); out.tx = lampOn(g, 0.08, 1.02, TOP + 0.28, 1.02)
    // its boxes: the number on the left, two bytes in each
    out.cells = s.rows.map(([, raw], i) => {
      const y = TOP - (i + 0.5) * ROW, label = screen(0.66, 0.44, 200); label.panel.position.set(-0.78, y, 0.72); box(g, 0.72, 0.5, 0.26, shell, -0.78, y, 0.45, 0.02)
      label.write(String(BOX[i]), 0.33, 0.235, 0.35); label.done(); g.add(label.panel)
      const pair = [raw >> 8, raw & 255].map((b, k) => { const t = tile(g); t.g.position.set(0.05 + k * PITCH, y, 0.5); t.g.scale.setScalar(0.96); t.text(HEX[b]); return t })
      return { pair, y, lit: 0, bytes: [raw >> 8, raw & 255] }
    })
    out.slats = Array.from({ length: SLATS }, (_, i) => box(g, 2.24, SLAT - 0.012, 0.07, slatSkin, 0, TOP - (i + 0.5) * SLAT, 0.8, 0.025))
    out.handle = box(g, 0.5, 0.05, 0.07, dark, 0, TOP, 0.87, 0.015)
    // the plug of the pair
    box(g, 0.86, 0.3, 0.3, plug, 0.06, 0.03, 0.42, 0.03); for (const k of [-0.17, 0.17, 0.4]) screws.push([s.x + k, 0.07, 0.73])
    return out
  })
  // what each one is for: a current transformer around a supply cable, a heatsink and the motor's wires, a rod in the air
  const black = mat('#33363c', { rough: 0.55 }), copper = mat('#96603b', { metal: 0.6, rough: 0.4 }), low = BOTTOM - 0.2
  { const x = SLAVES[0].x, y = low - 0.5
    // seen end on: the cable comes forward through the ring, whose two thin wires go up to the meter
    const way = v3(0.42, -0.1, 0.9).normalize(), at = v3(x - 0.1, y, 0.5), ring = mesh(new THREE.TorusGeometry(0.27, 0.11, 18, 44), mat('#4f6f9f', { rough: 0.4 })); ring.position.copy(at); ring.quaternion.setFromUnitVectors(v3(0, 0, 1), way); group.add(ring)
    const cut = (r, m, a, b) => { const c = mesh(new THREE.CylinderGeometry(r, r, b - a, 28), m); c.quaternion.setFromUnitVectors(v3(0, 1, 0), way); c.position.copy(at).addScaledVector(way, (a + b) / 2); group.add(c) }
    cut(0.13, black, -0.5, 0.75); cut(0.08, copper, 0.75, 0.84)
    for (const e of [-0.06, 0.06]) hose(group, e < 0 ? steel : rubber, 0.03, [x + 0.12 + e, y + 0.22, 0.5], [x + 0.3 + e, y + 0.4, 0.55], [x + 0.35 + e, low + 0.02, 0.55]) }
  { const x = SLAVES[1].x
    for (let i = 0; i < 12; i++) box(group, 0.06, 0.34, 0.5, steel, x - 1.1 + i * 0.2, low - 0.12, 0.02, 0.01)
    for (const [k, c] of [[-0.3, '#8a5a34'], [0, '#33363c'], [0.3, '#8b9098']]) hose(group, mat(c, { rough: 0.5 }), 0.065, [x + k, low + 0.05, 0.66], [x + k, low - 0.25, 0.68], [x + k * 0.55, low - 0.5, 0.66], [x + k * 0.5, low - 0.72, 0.66]) }
  { const x = SLAVES[2].x
    const collar = mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.16, 32), steel, x, low - 0.05, 0.6), stem = mesh(new THREE.CapsuleGeometry(0.075, 0.55, 8, 24), tin, x, low - 0.42, 0.6); group.add(collar, stem) }

  many(group, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 18).rotateX(Math.PI / 2), tin, screws); many(group, block(0.085, 0.014, 0.012, 0.003), dark, screws.map(([x, y, z]) => [x, y, z + 0.013]))

  // —— the cable, as in lesson 0019: a centre line that goes down to each plug and comes back, two strands twisted around it, its jacket cut open
  const dip = (x, from, to) => [[-0.72, 0], [-0.44, -0.03], [-0.2, -0.3], [0, -0.48], [0.2, -0.3], [0.44, -0.03], [0.72, 0]].slice(from, to).map(([a, b]) => [x + a, Y0 + b])
  const line = new THREE.CatmullRomCurve3([[PORT, 1.66], [PORT, 1.3], [PORT + 0.04, Y0 + 0.2], [PORT + 0.2, Y0 + 0.03], ...dip(SLAVES[0].x, 1), ...dip(0), ...dip(SLAVES[2].x, 0, 4)].map(([x, y]) => v3(x, y, 0.45)), false, 'centripetal')
  line.arcLengthDivisions = 1200
  const LONG = line.getLength(), N = 1200, rows = Array.from({ length: N + 1 }, (_, i) => line.getPointAt(i / N)), dirs = rows.map((p, i) => rows[Math.min(N, i + 1)].clone().sub(rows[Math.max(0, i - 1)]).normalize())
  const open = rows.map((p) => (p.y > Y0 ? soft(clamp((p.y - 1.25) / 0.3)) : soft(clamp((Y0 - p.y) / 0.3))))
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
  const near = (x, y) => { let best = 0, far = 1e9; rows.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < far) { far = d; best = i } }); return best }
  const along = SLAVES.map((s) => near(s.x, Y0 - 0.48) / N)
  const gutter = (i0, i1, r0, r1, material) => {
    const ring = [], K = 14, pos = [], idx = [], cuts = []
    for (let k = 0; k <= K * 2; k++) ring.push([r1, Math.PI + Math.PI * k / (K * 2)]); for (let k = K * 2; k >= 0; k--) ring.push([r0, Math.PI + Math.PI * k / (K * 2)])
    const R = ring.length; for (let i = i0; i < i1; i += 6) cuts.push(i); cuts.push(i1)
    cuts.forEach((i) => ring.forEach(([r, a]) => { const d = dirs[i], n = Math.cos(a) * r; pos.push(rows[i].x - d.y * n, rows[i].y + d.x * n, 0.45 + Math.sin(a) * r) }))
    for (let c = 0; c < cuts.length - 1; c++) for (let k = 0; k < R; k++) { const a = c * R + k, b = c * R + (k + 1) % R; idx.push(a, a + R, b, b, a + R, b + R) }
    for (const c of [0, cuts.length - 1]) for (let k = 0; k < K * 2; k++) { const a = c * R + k, b = c * R + R - 1 - k; idx.push(a, a + 1, b, b, a + 1, b - 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx)
    const flat = g.toNonIndexed(); flat.computeVertexNormals(); material.side = THREE.DoubleSide; group.add(mesh(flat, material))
  }
  for (const [a, b] of [[near(PORT, 1.2), near(SLAVES[0].x - 0.56, Y0)], [near(SLAVES[0].x + 0.56, Y0), near(-0.56, Y0)], [near(0.56, Y0), near(SLAVES[2].x - 0.56, Y0)]]) { gutter(a, b, 0.185, 0.235, rubber); gutter(a + 3, b - 3, 0.172, 0.184, foil) }

  // a resistor across the pair at each of its two ends: brown, green, brown, 150 ohms
  const body = mat('#d9c7a3', { rough: 0.6 }), brown = mat('#6b3f22'), band = mat('#3f8f4f')
  for (const [x, y] of [[PORT, 1.47], [SLAVES[2].x, 0.3]]) {
    const z = 0.8, r = mesh(new THREE.CapsuleGeometry(0.07, 0.18, 8, 20).rotateZ(Math.PI / 2), body, x, y, z); group.add(r)
    for (const [dx, m] of [[-0.08, brown], [-0.03, band], [0.02, brown]]) group.add(mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.028, 20).rotateZ(Math.PI / 2), m, x + dx, y, z))
    for (const e of [-1, 1]) hose(group, tin, 0.016, [x + e * 0.13, y, z], [x + e * 0.21, y + 0.01, z], [x + e * 0.19, y + (y > 1 ? 0.15 : -0.15), z - 0.05])
  }

  // —— the bytes in motion: the eight of a frame, and the copies that go to a slave or to the master
  const train = Array.from({ length: 8 }, () => tile()), copies = Array.from({ length: 5 }, () => tile()), found = [tile(), tile()]
  const ink = new THREE.Color('#16181c'), white = new THREE.Color('#ffffff'), ask = new THREE.Color(ASK), reply = new THREE.Color(REPLY), fail = new THREE.Color(FAIL), grey = new THREE.Color('#a9afb7')
  const palest = { [ASK]: new THREE.Color('#8fb0de'), [REPLY]: new THREE.Color('#8dbb90') }
  const QF = [0, 1, 2, 2, 3, 3, 4, 4], AF = [0, 1, 2, 3, 3, 4, 4], wide = (n) => (n - 1) * PITCH + 4 * GAP
  const slotQ = (i) => 0.1 - wide(8) / 2 + i * PITCH + QF[i] * GAP, slotA = (i) => 0.1 - wide(7) / 2 + i * PITCH + AF[i] * GAP
  const put = (t, x, y, z, size, color, text, dim) => { t.g.visible = size > 0.02; t.g.position.set(x, y, z); t.g.scale.setScalar(Math.max(0.02, size)); t.g.rotation.z = 0; t.skin.color.copy(color); t.ink.color.copy(dim ? ink : white); t.text(text) }
  // from a plug to its place on the pair: out of the plug, then along the cable, over the bytes already laid
  const fly = (t, k, fromX, fromY, x, size, color, text) => {
    const leg = Math.abs(fromY - Y0), all = leg + Math.abs(x - fromX), d = all * k, lift = Math.sin(Math.PI * clamp(k)) * 0.2
    if (d < leg) put(t, fromX, fromY + (Y0 - fromY) * d / leg, 0.95 + lift, size * clamp(k * 8), color, text); else put(t, fromX + (x - fromX) * (d - leg) / (all - leg), Y0, 0.8 + lift, size, color, text)
  }
  const glide = (t, k, x0, y0, z0, x1, y1, z1, size, color, text, dim) => put(t, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, z0 + (z1 - z0) * k + Math.sin(Math.PI * k) * 0.25, size, color, text, dim)

  // —— what happens, in seconds. ask, reply: when the frame starts; gone: when the question leaves; at: one part of the question reaches the slaves
  const LAY = 0.13, FLY = 0.5, BYTES = 7 * LAY + FLY // a byte leaves every LAY seconds
  const base = { len: 7, still: 4, ask: 0, gone: 6.5, blank: 0, signs: 8, addr: FAR, func: FAR, crc: FAR, open: FAR, box: FAR, reply: FAR, end: FAR, value: FAR, scale: FAR, wait: FAR, over: FAR, light: -1 }
  const answers = (mac, hit) => mac <= 3 && !hit
  const plans = (mode, mac, hit) => {
    if (mode === 0) return [{ ...base, mix: true, len: 5, still: 3, ask: FAR, mac: 3 }]
    if (mode === 1) return [{ ...base, signs: 0, len: 5, still: 2.5, gone: 4.5 }]
    if (mode === 2) return [{ ...base, signs: 1, light: 0, addr: 1.6, mac }]
    if (mode === 3) return [{ ...base, signs: 2, light: 1, func: 1.6, open: 2.2, addr: PAST, mac }]
    if (mode === 4) return [{ ...base, signs: 6, light: 2, box: 1.6, open: PAST, addr: PAST, mac }]
    if (mode === 5) return [{ ...base, light: 4, crc: 1.6, addr: PAST, mac }]
    if (mode === 6) return [{ ...base, ask: FAR, addr: PAST, open: PAST, box: PAST, reply: 0.3, end: 7, len: 7.5, still: 4, mac }]
    if (mode === 7) return [{ ...base, ask: FAR, addr: PAST, open: PAST, box: PAST, reply: PAST, end: FAR, value: 0.8, scale: 1.9, len: 9, still: 5, mac }]
    const silent = (to) => ({ ...base, addr: 1.5, gone: 3.4, wait: 1.5, over: 5.5, len: 8, still: 6.5, mac: to })
    if (mode === 8) return [silent(1), { ...base, addr: 1.5, len: 4, gone: 3.6, wait: 1.5, mac: 2 }]
    return answers(mac, hit) ? [{ ...base, addr: 1.5, crc: 2.3, open: 3.3, box: 4, gone: 5.1, reply: 5.3, value: 6.9, scale: 7.9, wait: 1.5, end: 13, len: 13.5, still: 9, mac }] : [{ ...silent(mac), crc: hit ? 2.3 : FAR, gone: hit ? 4 : 3.4 }]
  }
  let key = '', mode = 1, mac = 3, reg = 99, hit = 0, acts = plans(1, 3, 0), T = 0, clock = 0, sent = [0, 0], frame = [], sum = [0, 0], back = [], busy = 0, from = -1
  const load = (act) => { // the bytes of this act
    frame = [act.mac ?? mac, 3, 0, reg, 0, 1]; sent = crc(frame); frame.push(...sent)
    if (hit) { frame[hit - 1] ^= 4; sent = [frame[6], frame[7]] } // one bit flipped on the way
    sum = crc(frame.slice(0, 6)); act.ok = sum[0] === sent[0] && sum[1] === sent[1]
    const s = slaves[act.mac - 1]; back = s ? [act.mac, 3, 2, ...s.cells[reg - BOX[0]].bytes] : []; back.push(...crc(back))
    act.loaded = true
  }
  const ease = (a, b, dt, speed) => (calm ? b : a + (b - a) * Math.min(1, dt * speed))
  const off = new THREE.Color('#3a3d43'), blank = new THREE.Color('#6b7078'), awake = new THREE.Color('#dfe4e7'), mine = new THREE.Color('#9fd3a6'), c = new THREE.Color(), d = new THREE.Color(), beam = new THREE.Color(ASK)
  const bit = (n) => { const h = Math.sin(n * 127.1 + 3.7) * 43758.5453; return h - Math.floor(h) > 0.5 ? 1 : 0 }
  const glowing = (skin, color, k) => { skin.color.copy(off).lerp(color, k); skin.emissive.copy(color); skin.emissiveIntensity = k * 1.2 }
  const beside = () => { const s = slaves[Math.min(3, mac) - 1]; return s.n === 2 ? s.x - 1.95 : s.x + 1.95 }
  let act = acts[0]

  return {
    group,
    tags: {
      master: [-2.3, 1.42, 1], sheet: [SX, 3.72, 0.1], pair: [1.45, 1.35, 0.5], s1: [SLAVES[0].x, -2, 1], s2: [0, -2, 1], s3: [SLAVES[2].x, -2, 1],
      addr: [slotQ(0), 1.36, 0.9], func: [slotQ(1), 1.36, 0.9], box: [slotQ(2) + 0.3, 1.36, 0.9], crc: [slotQ(6) + 0.3, 1.36, 0.9], count: [slotA(2), 1.36, 0.9],
      cell: () => [beside(), TOP - (reg - BOX[0] + 0.5) * ROW, 0.9], sum: () => [slaves[Math.min(3, mac) - 1].x + 0.2, -1.38, 1], dead: [SLAVES[0].x, -1.5, 1], value: [slotA(3) + 0.3, 1.36, 0.9],
    },
    update: (dt, { mode: a = 1, mac: b = 3, reg: e = 99, hit: f = 0 }) => {
      const whole = [a, b, e, f].every((v) => Math.abs(v - Math.round(v)) < 0.02), id = `${Math.round(a)}/${Math.round(b)}/${Math.round(e)}/${Math.round(f)}`
      if (whole && id !== key) {
        const same = key && mode === Math.round(a); key = id; mode = Math.round(a); mac = Math.round(b); reg = Math.round(e); hit = Math.round(f)
        acts = plans(mode, mac, hit); acts.forEach((x) => { x.mac ??= mac }); act = null
        T = calm ? acts[0].still : same ? (mode === 7 ? 0 : 1.45) : 0 // a slider rewrites the question where it lies
      }
      T += dt; clock += dt
      let t = T, next = acts[0]; for (const x of acts) { next = x; if (t < x.len) break; if (x !== acts[acts.length - 1]) t -= x.len; else { T = t = 0; next = acts[0] } }
      if (next !== act) { act = next; load(act) }
      const who = slaves[act.mac - 1], dead = mode === 8, right = who && !(dead && act.mac === 1) ? who : null, good = act.ok

      const during = (start, stop) => t > start && (start < 0 || t < stop) // what was true before the step stays true when it loops

      // the question, laid byte after byte; then the reply, from the slave's plug, its value from the box
      const asking = t >= act.ask && t < act.ask + BYTES, leave = 1 - since(t, act.gone, 0.3), answering = right && good && t >= act.reply && t < act.reply + BYTES
      train.forEach((x, i) => {
        if (act.mix) { // two speak at once
          const left = i % 2, n = i >> 1, k = since(t, n * 0.2, 1.1), s = slaves[left ? 0 : 2], hurt = since(t, 1 + n * 0.2, 0.3)
          if (i > 5) { put(x, 0, 0, 0, 0, white, ''); return }
          fly(x, k, s.x, 0.15, -0.55 + n * 0.62 + (left ? -0.06 : 0.06), (k > 0 ? 1 : 0) * (1 - since(t, 4.5, 0.3)), c.copy(reply).lerp(fail, hurt), hurt > 0.5 ? '?' : HEX[bit(i) * 64 + 3 + i * 9])
          x.g.rotation.z = hurt * (left ? 0.35 : -0.28) * (n - 1.5); x.g.position.y += hurt * (left ? 0.09 : -0.09); x.g.position.z += left * 0.15; return
        }
        if (t >= act.reply - 0.01 && right && good) {
          if (i > 6) { put(x, 0, 0, 0, 0, white, ''); return }
          const k = since(t, act.reply + i * LAY, FLY), size = 1 - since(t, act.end, 0.3), isValue = i === 3 || i === 4, color = mode === 6 || isValue || t < act.value ? reply : palest[REPLY]
          if (isValue) { const cell = right.cells[reg - BOX[0]]; glide(x, k, right.x + 0.05 + (i - 3) * PITCH, cell.y, 0.95, slotA(i), Y0, 0.8, k > 0 ? size : 0, color, HEX[back[i]]) } else fly(x, k, right.x, 0.15, slotA(i), k > 0 ? size : 0, color, HEX[back[i]])
          return
        }
        const k = since(t, act.ask + i * LAY, FLY), named = act.light < 0 || QF[i] === act.light, bad = hit === i + 1 && mode >= 5
        fly(x, k, PORT, 1.6, slotQ(i), k > 0 ? leave : 0, bad ? fail : named ? ask : palest[ASK], i < act.signs ? HEX[frame[i]] : '')
        if (act.light >= 0 && named && k >= 1) x.g.position.z += 0.16
      })

      // the address reaches the three of them; the function and the box only the one it is for
      slaves.forEach((s, i) => {
        const x = copies[i], powered = !(dead && i === 0), is = s === right && hit !== 1 // a damaged address is nobody's
        const k = since(t, act.addr, 0.6), judged = since(t, act.addr + 0.6, 0.2), left = act.addr === PAST ? 0 : powered ? 1 - since(t, is ? (act.crc < FAR ? act.crc - 0.1 : act.gone) : act.addr + 1.5, 0.3) : 0
        if (act.func < FAR && is) glide(x, since(t, act.func, 0.6), slotQ(1), Y0, 0.95, s.x - 0.1, TOP + 0.47, 1.03, t > act.func ? 1 - since(t, act.gone, 0.3) : 0, ask, HEX[3])
        else glide(x, k, slotQ(0), Y0, 0.95, s.x - 0.1, TOP + 0.47, 1.03, t > act.addr ? left : 0, c.copy(ask).lerp(is ? reply : grey, judged), HEX[frame[0]])
        const chosen = is && during(act.addr + 0.6, act.len - 0.4)
        s.lit = ease(s.lit, chosen ? 1 : 0, dt, 9); s.face.skin.color.copy(powered ? awake : blank).lerp(mine, s.lit)
        s.open = ease(s.open, is && good && during(act.open, Math.min(act.end, act.len - 0.5)) ? 1 : 0, dt, 5)
        const up = s.open * (3 * ROW - SLAT * 0.7); s.slats.forEach((slat, n) => { slat.position.y = TOP - (n + 0.5) * SLAT + up; slat.visible = slat.position.y < TOP + SLAT * 0.4 }); s.handle.position.y = TOP - (SLATS - 0.5) * SLAT + up
        s.cells.forEach((cell, n) => {
          cell.lit = ease(cell.lit, is && good && BOX[n] === reg && during(act.box + 0.5, Math.min(act.end, act.len - 0.5)) ? 1 : 0, dt, 9)
          for (const p of cell.pair) { p.skin.color.copy(white).lerp(reply, cell.lit); p.ink.color.copy(ink).lerp(white, cell.lit); p.g.position.z = 0.5 + 0.12 * cell.lit }
        })
        s.glow = ease(s.glow, is && answering ? 1 : 0, dt, 12); s.heard = ease(s.heard, powered && asking ? 1 : 0, dt, 12)
        glowing(s.tx, reply, s.glow); glowing(s.rx, ask, s.heard)
      })
      for (let n = 0; n < 2; n++) { // the two bytes of the box's number go to the box; the two bytes of the value go to the master
        const x = copies[3 + n]
        if (right && t > act.value) glide(x, since(t, act.value + n * 0.1, 0.7), slotA(3 + n), Y0, 0.95, MX - 0.55 + n * 0.6, MY + 0.02, 1.15, 1 - since(t, act.value + 0.75 + n * 0.1, 0.2), reply, HEX[back[3 + n]])
        else if (right && good && act.box !== PAST && t > act.box) glide(x, since(t, act.box, 0.6), slotQ(2 + n), Y0, 0.95, right.x - 0.9 + n * 0.3, TOP - (reg - BOX[0] + 0.5) * ROW, 0.95, 1 - 0.45 * since(t, act.box, 0.6) - 0.6 * since(t, act.box + 0.55, 0.2), ask, HEX[frame[2 + n]])
        else put(x, 0, 0, 0, 0, white, '')
        // the CRC the slave finds, laid against the one that came
        const k = since(t, act.crc + 0.2 + n * 0.15, 0.3), seen = right && t > act.crc ? k * (1 - since(t, mode === 9 && good ? act.open + 0.2 : act.gone, 0.3)) : 0
        put(found[n], (right ? right.x : 0) - 0.1 + n * PITCH, TOP + 0.47, 1.03, seen, c.copy(white).lerp(sum[n] === sent[n] ? reply : fail, since(t, act.crc + 0.9, 0.25)), HEX[sum[n]], t < act.crc + 1)
      }

      // the master
      const wasRead = right && good && t > act.value + 0.8 && t < act.end, scaled = wasRead && t > act.scale, silentNow = t > act.over, row = who?.rows[reg - BOX[0]]
      show(act.mix ? '–' : silentNow ? 'sin respuesta' : wasRead ? String(row[1]) : `al ${act.mac} …`, scaled ? `${comma(row[1] / 10 ** row[2], row[2])} ${row[3]}` : '', silentNow ? FAIL : '#16181c')
      page(act.mac, scaled ? reg - BOX[0] : -1)
      wait.visible = t > act.wait && !silentNow; if (wait.visible) wait.scale.x = Math.max(0.001, 1 - clamp((Math.min(t, right && good ? act.reply : FAR) - act.wait) / 4)) * (right && good && t > act.reply ? 0.001 : 1)

      // the pair: bits leave whoever speaks, one wire the opposite of the other
      const mixing = act.mix && t < 1.7, talks = asking || answering || mixing
      busy = ease(busy, talks ? 1 : 0, dt, talks ? 20 : 6); if (talks) { beam.copy(mixing ? fail : asking ? ask : reply); from = asking ? 0 : mixing ? along[0] : along[right.n] }
      glowing(mTx, ask, ease(mTx.emissiveIntensity / 1.2, asking ? 1 : 0, dt, 12)); glowing(mRx, reply, ease(mRx.emissiveIntensity / 1.2, answering ? 1 : 0, dt, 12))
      for (let k = 0; k < TEXELS; k++) {
        const u = k / (TEXELS - 1), b = bit(Math.floor((Math.abs(u - from) * LONG - clock * 3.2) / 0.2)), x = mixing ? b ^ bit(900 + Math.floor((Math.abs(u - along[2]) * LONG - clock * 2.6) / 0.17)) : b
        for (let n = 0; n < 2; n++) {
          const w = pair[n], high = x === n
          c.copy(w.rest).lerp(d.copy(beam).lerp(white, high ? 0.25 : 0).multiplyScalar(high ? 1 : 0.3), busy).convertLinearToSRGB()
          w.data[k * 4] = c.r * 255; w.data[k * 4 + 1] = c.g * 255; w.data[k * 4 + 2] = c.b * 255
        }
      }
      for (const w of pair) { w.texture.needsUpdate = true; w.skin.emissiveIntensity = busy * 0.55 }
    },
  }
}
