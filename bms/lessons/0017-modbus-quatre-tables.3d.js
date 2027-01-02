// The slave of lesson 0017 with its cover off: an air handling unit's controller, and its microcontroller opened on its memory. y is up.
// Built after: the Modbus specification (section 4.3, first example: a device with digital and analogue inputs and outputs keeps four separate blocks) and the Modbus list of a real one (Regin Corrigo E: four tables, temperatures × 10).
// Left, what the master can only read: a contact or a probe fills each cell from outside, and a glass covers them. Right, what it can also write: each cell acts on a relay or on the display. Above, one bit per cell; below, sixteen (high byte over low byte).
// Across the middle, the message as it is on the line, less the slave's address and the CRC (lesson 0007): what arrives over what leaves. The frame goes to the table of the function code, then to the cell of the address.
// True: every byte, the sixteen bits, the order code then address, the exception. The bytes and the cells come from exchange() in the .js beside this file, so picture and figures cannot disagree.
// Simplified: a memory has no flaps, no glass and no frame that slides; it is a few millimetres wide, holds far more cells, and the chip between a probe and its register is often inside the microcontroller. A fan is never fed by a controller's own relay: a contactor stands between them (lesson 0020).
// The fault contact is the one of the motor's thermal relay: closed, the fan stops whatever its coil says.
export const view = { az: 0.09, el: 0.16, size: [11.3, 8.3], target: [0, -0.1, 0] }

const ASK = '#1d5fbf', WRITE = '#2e7d32', FAIL = '#c4242a', ONE = '#e8641f', INK = '#16181c', W = 2.6, X = 1.55, TILE = 0.54
const TABLES = [ // in the order of exchange(): the side, the title's height, the rows, the codes that read and write it
  { name: 'Discrete Inputs', x: -X, title: 2.96, rows: [2.23, 1.61, 0.99], codes: ['02'], words: ['fallo', 'filtro'], seen: 1 },
  { name: 'Coils', x: X, title: 2.96, rows: [2.23, 1.61, 0.99], codes: ['01', '05', '15'], words: ['ventilador', 'bomba'], seen: 2 },
  { name: 'Input Registers', x: -X, title: -1.09, rows: [-1.84, -2.52, -3.2], codes: ['04'], count: 2, seen: 3 },
  { name: 'Holding Registers', x: X, title: -1.09, rows: [-1.84, -2.52, -3.2], codes: ['03', '06', '16'], count: 1, seen: 4 },
]
const READS = ['01', '02', '03', '04'], BEADS = 16

export const build = ({ THREE, mat, mesh, block }) => {
  const exchange = window.SCENE.machine.exchange
  const group = new THREE.Group(), v3 = (...p) => new THREE.Vector3(...p)
  const shell = mat('#dfe2e6', { rough: 0.5 }), board = mat('#4a5866', { rough: 0.7 }), chip = mat('#26292e', { rough: 0.55 }), dark = mat('#2b2d32', { rough: 0.45 }), pale = mat('#e3e6e9', { rough: 0.55 }), well = mat('#454b54', { rough: 0.8 })
  const steel = mat('#9aa0a8', { metal: 0.7, rough: 0.35 }), tin = mat('#d2d5d9', { metal: 0.85, rough: 0.25 }), copper = mat('#a8622f', { metal: 0.65, rough: 0.35 }), blank = mat('#b4bac2', { rough: 0.6 }), rubber = mat('#565c66', { rough: 0.6 }), moving = mat(ONE, { rough: 0.35 })
  const box = (to, w, h, d, m, x, y, z, r = 0.02) => { const b = mesh(block(w, h, d, r), m, x, y, z); to.add(b); return b }
  const rod = (to, r, h, m, x, y, z, sides = 28) => { const c = mesh(new THREE.CylinderGeometry(r, r, h, sides).rotateX(Math.PI / 2), m, x, y, z); to.add(c); return c }
  const many = (geometry, material, places) => { const i = new THREE.InstancedMesh(geometry, material, places.length), m = new THREE.Matrix4(); places.forEach((p, n) => i.setMatrixAt(n, m.makeTranslation(...p))); i.castShadow = i.receiveShadow = true; group.add(i); return i }
  const hose = (m, r, ...pts) => { const t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => v3(...p)), false, 'centripetal'), 40, r, 12), m); group.add(t); return t }
  // a picture drawn on a canvas; `paint` runs again when the page's font has arrived
  const paints = []
  const screen = (to, w, h, px, x, y, z, paint) => {
    const canvas = document.createElement('canvas'); canvas.width = Math.round(w * px); canvas.height = Math.round(h * px)
    const g = canvas.getContext('2d'), texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, transparent: true })); panel.position.set(x, y, z); to.add(panel)
    const s = { g, px, w, h, panel, key: null,
      write: (text, tx, ty, size, color = INK, align = 'center', weight = 600) => { g.font = `${weight} ${size * px}px Geist, Arial, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, tx * px, ty * px) },
      plate: (color, bx, by, bw, bh, r = 0.06) => { g.fillStyle = color; g.beginPath(); g.roundRect(bx * px, by * px, bw * px, bh * px, r * px); g.fill() },
      show: (key) => { if (key === s.key) return; s.key = key; g.clearRect(0, 0, 9999, 9999); paint(s, key); texture.needsUpdate = true } }
    paints.push(s); return s
  }
  document.fonts?.ready.then(() => paints.forEach((s) => { const k = s.key; if (k !== null) { s.key = null; s.show(k) } }))

  const heads = [] // the screws

  // —— the case, the board and the microcontroller with its pins
  box(group, 8.7, 7.9, 0.2, shell, 0, -0.1, -0.42, 0.06)
  for (const s of [-1, 1]) { box(group, 0.16, 7.9, 0.5, shell, s * 4.27, -0.1, -0.42, 0.04); box(group, 8.7, 0.16, 0.5, shell, 0, -0.1 + s * 3.87, -0.42, 0.04) }
  box(group, 8.36, 7.56, 0.12, board, 0, -0.1, -0.22, 0.01)
  for (const x of [-4, 4]) for (const y of [-3.68, 3.48]) heads.push([x, y, -0.08])
  box(group, 5.86, 7.24, 0.16, chip, 0, -0.1, -0.06, 0.04)
  many(block(0.2, 0.1, 0.05, 0.01), steel, Array.from({ length: 46 }, (_, i) => [(i % 2 ? 1 : -1) * 3.0, -3.5 + Math.floor(i / 2) * 0.309, -0.07]))

  // —— the four tables
  const plates = [], covers = [], screws = [], flips = [] // flips: { x, y, size }
  const titles = TABLES.map((t, n) => {
    const top = t.title + 0.39, low = t.rows[2] - (n < 2 ? 0.31 : 0.34), high = n < 2 ? 0.56 : 0.62, count = t.words?.length ?? t.count
    box(group, W, top - low, 0.1, pale, t.x, (top + low) / 2, 0.1, 0.03)
    t.rows.forEach((y, i) => {
      if (i >= count) { covers.push([t.x, y]); for (const s of [-1, 1]) screws.push([t.x + s * 1.1, y, 0.27]); return }
      box(group, W - 0.1, high, 0.03, well, t.x, y, 0.19, 0.01)
      plates.push([t.x - 1.08, y, i])
      if (n < 2) flips.push({ table: n, row: i, bit: 0, x: t.x - 0.58, y, size: 0.48 })
      else for (let b = 0; b < 16; b++) flips.push({ table: n, row: i, bit: 15 - b, x: t.x - 0.73 + (b % 8) * 0.262, y: y + (b < 8 ? 0.145 : -0.145), size: 0.25 })
      if (n < 2) screen(group, 1.56, 0.4, 200, t.x + 0.48, y, 0.235, (s, k) => s.write(k, 0.04, 0.21, 0.3, '#ffffff', 'left', 500)).show(t.words[i])
    })
    if (n % 2 === 0) { // the glass over what can only be read
      const h = t.rows[0] - t.rows[2] + high + 0.06, y = (t.rows[0] + t.rows[2]) / 2, glass = mesh(block(W, h, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false }), t.x, y, 0.41); glass.castShadow = false; glass.renderOrder = 2; group.add(glass)
      for (const s of [-1, 1]) { box(group, W, 0.045, 0.27, tin, t.x, y + s * h / 2, 0.19, 0.01); box(group, 0.045, h, 0.27, tin, t.x + s * (W / 2 - 0.02), y, 0.19, 0.01) }
      for (const [dx, wide] of [[0.5, 0.16], [0.8, 0.06]]) { const s = new THREE.Shape(); s.moveTo(dx - h / 4, -h / 2 + 0.04); s.lineTo(dx - h / 4 + wide, -h / 2 + 0.04); s.lineTo(dx + h / 4 + wide, h / 2 - 0.04); s.lineTo(dx + h / 4, h / 2 - 0.04); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.13, depthWrite: false })); m.position.set(t.x, y, 0.445); m.renderOrder = 3; group.add(m) }
    }
    // the name, and under it the codes: blue reads, green writes, full when it is the one that arrived
    return screen(group, W - 0.08, 0.74, 220, t.x, t.title, 0.215, (s, key) => {
      const [known, code] = key.split('/').map(Number)
      if (known < 0) return s.write('¿?', (W - 0.08) / 2, 0.38, 0.5, '#737a84')
      const only = known < t.seen
      s.write(t.name, 0.06, only ? 0.38 : 0.2, 0.3, INK, 'left')
      if (!only) t.codes.forEach((c, i) => { const color = READS.includes(c) ? ASK : WRITE, on = Number(c) === code; s.plate(on ? color : READS.includes(c) ? '#cbdcf3' : '#cde6cf', 0.06 + i * 0.66, 0.38, 0.58, 0.34); s.write(c, 0.35 + i * 0.66, 0.56, 0.31, on ? '#ffffff' : color) })
    })
  })
  many(block(W - 0.1, 0.52, 0.06, 0.03), blank, covers.map(([x, y]) => [x, y, 0.19]))
  many(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16).rotateX(Math.PI / 2), steel, screws)
  for (const [x, y, i] of plates) screen(group, 0.38, 0.5, 200, x, y, 0.235, (s, k) => { s.plate('#ffffff', 0, 0.04, 0.38, 0.42); s.write(k, 0.19, 0.265, 0.38) }).show(String(i))

  // the bits: a flap with 0 on one face and 1 on the other
  const face = (text, back, ink) => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = back; g.fillRect(0, 0, 96, 96); g.font = '600 76px Arial, sans-serif'; g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 48, 53); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }) }
  const sheet = new THREE.PlaneGeometry(0.9, 0.9), sides = [
    new THREE.InstancedMesh(block(0.94, 0.94, 0.06, 0.02).translate(0, 0, -0.03), mat('#8b929c', { rough: 0.5 }), flips.length),
    new THREE.InstancedMesh(sheet.clone().translate(0, 0, 0.034), face('0', '#dfe2e6', '#5b626d'), flips.length),
    new THREE.InstancedMesh(sheet.clone().translate(0, 0, 0.034).rotateY(Math.PI), face('1', ONE, '#ffffff'), flips.length)]
  sides.forEach((s) => { s.frustumCulled = false; group.add(s) })

  // —— the rail, and the frame that chooses a cell
  box(group, 0.1, 6.9, 0.06, steel, 0, -0.1, 0.1, 0.01)
  const light = new THREE.MeshStandardMaterial({ color: ASK, emissive: ASK, emissiveIntensity: 0.35, roughness: 0.35 })
  const carriage = box(group, 0.34, 0.3, 0.24, dark, 0, 0, 0.16, 0.03), frame = new THREE.Group(); group.add(frame)
  for (const s of [-1, 1]) { box(frame, W + 0.14, 0.075, 0.1, light, 0, s * 0.31, 0, 0.02); box(frame, 0.075, 0.68, 0.1, light, s * (W / 2 + 0.03), 0, 0, 0.02) }
  const arm = box(group, 1, 0.1, 0.08, light, 0, 0, 0.3, 0.02)

  // —— the message: five places for what arrives, five for what leaves
  const strip = [0.3, -0.3].map((y, n) => {
    box(group, 3.06, TILE + 0.05, 0.1, well, -0.15, y, 0.3, 0.02)
    const lane = box(group, 2.3, 0.05, 0.02, copper, -2.85, y, 0.1, 0.005), head = mesh(new THREE.ConeGeometry(0.12, 0.24, 24).rotateZ(n ? Math.PI / 2 : -Math.PI / 2), mat('#ffffff', { rough: 0.5 }), n ? -2.3 : -2.1, y, 0.16); lane.castShadow = false; group.add(head)
    return { head, tiles: Array.from({ length: 5 }, (_, i) => {
      const skin = mat('#ffffff', { rough: 0.45 }), b = box(group, TILE, TILE, 0.12, skin, -1.35 + i * 0.6, y, 0.38, 0.03)
      return { b, skin, face: screen(b, TILE, TILE, 200, 0, 0, 0.125, (s, k) => { const [text, ink] = k.split('/'); s.write(text, TILE / 2, TILE / 2 + 0.02, 0.36, ink) }) }
    }) }
  })

  // —— the line: a pair that enters on the left, its plug and its transceiver
  box(group, 0.34, 0.9, 0.34, rubber, -3.95, 0, -0.1, 0.03); for (const y of [-0.24, 0.24]) heads.push([-3.95, y, 0.25])
  box(group, 0.5, 0.72, 0.16, chip, -3.42, 0, -0.1, 0.02)
  for (const s of [0, Math.PI]) hose(s ? steel : rubber, 0.06, ...Array.from({ length: 15 }, (_, i) => { const t = i / 14, open = i > 11 ? 0.12 : 0.085; return [-5.75 + t * 1.6, i > 12 ? (s ? 0.2 : -0.2) : Math.cos(t * 13 + s) * open, 0.15 + Math.sin(t * 13 + s) * 0.085] }))

  // a track of the board, of its own colour: it lights when its bit is 1
  const track = (...pts) => { const m = mat('#b98b45', { metal: 0.5, rough: 0.4 }); pts.slice(1).forEach(([x, y], i) => { const [a, b] = pts[i]; box(group, Math.abs(x - a) + 0.06, Math.abs(y - b) + 0.06, 0.03, m, (x + a) / 2, (y + b) / 2, -0.095, 0.005).castShadow = false }); return m }
  const lit = (m, on) => { m.color.set(on ? ONE : '#b98b45'); m.emissive.set(on ? ONE : '#000000'); m.emissiveIntensity = on ? 0.35 : 0; m.metalness = on ? 0 : 0.5 }
  const terminal = (x, y) => { box(group, 0.3, 0.6, 0.34, rubber, x, y, -0.1, 0.03); for (const s of [-1, 1]) heads.push([x, y + s * 0.15, 0.25]) }

  // —— top left: two contacts, open or closed, and the small chip that isolates each one from the board
  const inputs = [2.72, 1.3].map((y, i) => {
    const wire = track([-3.9, y], [-3.15, y], [-3.15, TABLES[0].rows[i]], [-2.9, TABLES[0].rows[i]]); terminal(-3.98, y)
    box(group, 0.34, 0.4, 0.14, chip, -3.5, y, -0.1, 0.02)
    const g = new THREE.Group(); g.position.set(-5.02, y, 0); group.add(g)
    box(g, 1.1, 0.98, 0.16, pale, 0, 0, -0.1, 0.05)
    box(g, 0.2, 0.28, 0.3, copper, -0.34, -0.2, 0.05, 0.02); const tip = mesh(new THREE.SphereGeometry(0.075, 20, 14), tin, -0.34, -0.03, 0.2)
    box(g, 0.18, 0.34, 0.3, copper, 0.36, -0.12, 0.05, 0.02)
    const blade = new THREE.Group(); blade.position.set(0.36, 0.06, 0.2); g.add(tip, blade)
    box(blade, 0.84, 0.065, 0.16, moving, -0.36, 0.02, -0.08, 0.015); blade.add(mesh(new THREE.SphereGeometry(0.07, 20, 14), tin, -0.7, -0.03, 0)); rod(blade, 0.075, 0.24, steel, 0, 0.02, 0)
    if (i) { rod(g, 0.17, 0.12, steel, -0.1, -0.68, 0.02); for (const s of [-1, 1]) rod(g, 0.05, 0.3, tin, -0.1 + s * 0.3, -0.62, 0.1) } // the two pressure taps of the filter's switch
    for (const s of [-1, 1]) hose(rubber, 0.035, [-4.5, y + s * 0.15, 0.05], [-4.35, y + s * 0.17, 0.2], [-4.12, y + s * 0.15, 0.2])
    return { blade, wire, now: 0 }
  })

  // —— top right: two relays, then what they start
  const relays = [2.72, 1.3].map((y, i) => {
    const wire = track([2.9, TABLES[1].rows[i]], [3.12, TABLES[1].rows[i]], [3.12, y - 0.3], [3.3, y - 0.3]); terminal(4, y)
    const g = new THREE.Group(); g.position.set(3.48, y, -0.1); group.add(g)
    box(g, 0.72, 1, 0.12, dark, 0, 0, 0, 0.03)
    const coil = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.4, 32), copper, -0.12, -0.16, 0.3); g.add(coil)
    for (const e of [-0.38, 0.06]) g.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), pale, -0.12, e, 0.3))
    g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 20), steel, -0.12, 0.12, 0.3))
    box(g, 0.13, 0.5, 0.2, copper, 0.25, -0.17, 0.2, 0.01); g.add(mesh(new THREE.SphereGeometry(0.06, 18, 12), tin, 0.25, 0.1, 0.3))
    const plate = new THREE.Group(); plate.position.set(-0.32, 0.2, 0.3); g.add(plate)
    box(plate, 0.66, 0.06, 0.26, moving, 0.3, 0, -0.13, 0.015); plate.add(mesh(new THREE.SphereGeometry(0.055, 18, 12), tin, 0.57, -0.04, 0))
    for (const s of [-1, 1]) hose(rubber, 0.035, [4.14, y + s * 0.15, 0.2], [4.38, y + s * 0.17, 0.2], [4.6, y + s * 0.12, 0])
    return { plate, wire, now: 0, turn: 0, speed: 0 }
  })
  // the fan, in its square frame
  const fan = new THREE.Group(); fan.position.set(5.02, 2.72, 0); group.add(fan)
  { const s = new THREE.Shape(), r = 0.1, h = 0.6; s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r); s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h); s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h)
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.54, 0, 2 * Math.PI, true); s.holes.push(hole)
    fan.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 40 }), steel, 0, 0, -0.1))
    box(fan, 1.16, 1.16, 0.02, well, 0, 0, -0.12, 0.005) }
  const blades = new THREE.Group(); blades.position.z = 0.06; fan.add(blades)
  { const s = new THREE.Shape(); s.moveTo(0.1, -0.06); s.quadraticCurveTo(0.34, -0.26, 0.49, -0.13); s.quadraticCurveTo(0.53, 0.05, 0.46, 0.17); s.quadraticCurveTo(0.3, 0.02, 0.1, 0.07)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }).rotateX(-0.25)
    for (let i = 0; i < 5; i++) { const b = mesh(g, pale); b.rotation.z = i * 2 * Math.PI / 5; blades.add(b) }
    rod(blades, 0.15, 0.14, dark, 0, 0, 0.04); box(blades, 0.16, 0.035, 0.02, moving, 0.05, 0, 0.11, 0.005) }
  // the pump: its casing open on the wheel, its pipe passing through
  const pump = new THREE.Group(); pump.position.set(5.02, 1.3, 0); group.add(pump)
  for (const s of [-1, 1]) { pump.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 28), steel, 0, s * 0.56, 0.02), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 28), steel, 0, s * 0.66, 0.02)) }
  pump.add(mesh(new THREE.TorusGeometry(0.4, 0.09, 18, 48), steel, 0, 0, 0.06)); rod(pump, 0.4, 0.1, well, 0, 0, -0.05)
  const wheel = new THREE.Group(); wheel.position.z = 0.05; pump.add(wheel)
  rod(wheel, 0.31, 0.03, pale, 0, 0, 0); rod(wheel, 0.09, 0.14, dark, 0, 0, 0.05)
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = new THREE.QuadraticBezierCurve3(v3(0.09, 0, 0.05), v3(0.2, 0.02, 0.05), v3(0.28, 0.13, 0.05)), t = mesh(new THREE.TubeGeometry(c, 10, 0.025, 8), i ? rubber : moving); t.rotation.z = a; wheel.add(t) }

  // —— bottom left: a probe in its duct, a probe outdoors, and the chip that turns them into numbers
  terminal(-3.98, -1.75); terminal(-3.98, -2.95)
  box(group, 0.5, 1.3, 0.16, chip, -3.45, -2.3, -0.1, 0.02); many(block(0.08, 0.05, 0.05, 0.01), tin, Array.from({ length: 12 }, (_, i) => [-3.45 + (i % 2 ? 0.28 : -0.28), -2.8 + Math.floor(i / 2) * 0.2, -0.1]))
  track([-3.85, -1.75], [-3.7, -1.75]); track([-3.85, -2.85], [-3.7, -2.85]); TABLES[2].rows.slice(0, 2).forEach((y) => track([-3.2, y], [-2.9, y]))
  const bar = (r, x, y, h, m) => group.add(mesh(new THREE.CylinderGeometry(r, r, h, 28).rotateZ(Math.PI / 2), m, x, y, 0.1))
  { const stem = mesh(new THREE.CapsuleGeometry(0.07, 0.7, 10, 24).rotateZ(Math.PI / 2), tin, -5.15, -1.6, 0.1); group.add(stem); bar(0.15, -4.72, -1.6, 0.12, steel); bar(0.2, -4.62, -1.6, 0.1, dark)
    hose(rubber, 0.05, [-4.58, -1.6, 0.1], [-4.4, -1.6, 0.15], [-4.25, -1.72, 0.2], [-4.12, -1.75, 0.2]) }
  box(group, 0.62, 0.56, 0.3, pale, -4.95, -2.85, -0.05, 0.05); box(group, 0.8, 0.08, 0.42, steel, -4.95, -2.53, -0.05, 0.02); for (let i = 0; i < 3; i++) box(group, 0.4, 0.045, 0.02, well, -4.95, -2.98 + i * 0.12, 0.25, 0.005)
  hose(rubber, 0.05, [-4.64, -2.9, 0.1], [-4.4, -2.95, 0.15], [-4.12, -2.95, 0.2])
  const degrees = [-2.03, -3.4].map((y) => screen(group, 1.5, 0.44, 200, -4.98, y, 0.1, (s, k) => s.write(k, 0.75, 0.23, 0.37)))

  // —— bottom right: the display of the setpoint, at the end of its ribbon
  box(group, 0.3, 0.9, 0.24, dark, 3.5, -1.95, -0.1, 0.02); track([2.9, TABLES[3].rows[0]], [3.4, TABLES[3].rows[0]])
  { const s = new THREE.CatmullRomCurve3([v3(3.6, -1.95, 0.1), v3(3.95, -1.95, 0.35), v3(4.3, -1.95, 0.32), v3(4.55, -1.95, 0)]), pts = s.getPoints(24), g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap((p) => [p.x, p.y + 0.3, p.z, p.x, p.y - 0.3, p.z]), 3)); g.setIndex(pts.slice(1).flatMap((_, i) => [2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2])); g.computeVertexNormals()
    const m = mat('#aab0b8', { rough: 0.5 }); m.side = THREE.DoubleSide; group.add(mesh(g, m)) }
  box(group, 1.3, 1.62, 0.26, pale, 5.05, -2.05, -0.1, 0.06); box(group, 1.14, 0.88, 0.03, dark, 5.05, -1.83, 0.16, 0.02)
  const shown = screen(group, 1.06, 0.8, 220, 5.05, -1.83, 0.2, (s, k) => { s.plate('#dfe9df', 0, 0, 1.06, 0.8, 0.03); s.write(k, 0.53, 0.3, 0.46); s.write('°C', 0.53, 0.63, 0.24, INK, 'center', 500) })
  for (const s of [-1, 1]) rod(group, 0.14, 0.08, rubber, 5.05 + s * 0.28, -2.57, 0.18)

  many(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24).rotateX(Math.PI / 2), steel, heads)
  many(block(0.14, 0.03, 0.01, 0.003), dark, heads.map(([x, y, z]) => [x, y, z + 0.016]))

  // —— what travels: along the rail and the line
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 18, 12), light, BEADS); beads.frustumCulled = false; group.add(beads)
  const path = Array.from({ length: 5 }, () => v3()), legs = [0, 0, 0, 0]; let long = 1, run = 0

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = v3(), scale = v3(), axis = v3(0, 1, 0), Z = 0.47
  const target = v3(0, 0, Z), seat = v3(0, 0, Z); let key = '', x = null, first = true
  const near = (from, to, dt, speed) => (dt ? from + (to - from) * Math.min(1, dt * speed) : to)
  const comma = (v) => (v / 10).toFixed(1).replace('.', ',')
  const round = {}

  return {
    group,
    tags: {
      fault: [-4.9, 3.62, 0], filter: [-4.9, 0.4, 0], relay: [3.5, 3.5, 0], fan: [5, 3.62, 0], pump: [5, 0.12, 0], probe: [-4.95, -1.15, 0], lcd: [5, -0.95, 0],
      left: [-X, 3.75, 0], right: [X, 3.75, 0], one: [0, 0.99, 0.3], sixteen: [0, -3.2, 0.3], glass: [-X, 0.99, 0.5], table: [-1.9, 0.95, 0.5], cell: [-0.05, 0.95, 0.5],
      wrong: () => (seat.y > 0 ? [Math.sign(seat.x) * 3.75, seat.y, 0] : [seat.x, seat.y - 0.72, 0.3]), value: () => [seat.x + 0.2, -3.2, 0.3], ask: [2.65, 0.3, 0.3],
    },
    update: (dt, now) => {
      for (const k in now) round[k] = Math.round(now[k])
      const next = `${round.code}/${round.dir}/${round.bit}/${round.val}/${round.src}/${round.known}`
      if (next !== key) {
        key = next; x = exchange(round)
        const color = x.ok ? (x.write ? WRITE : ASK) : FAIL, t = TABLES[x.table]
        light.color.set(color); light.emissive.set(color)
        titles.forEach((s) => s.show(`${round.known}/${round.code}`))
        ;[x.ask, x.answer].forEach((bytes, n) => {
          const sign = n ? (x.ok ? (x.write ? WRITE : ASK) : FAIL) : x.write ? WRITE : ASK
          strip[n].head.material.color.set(bytes.length ? sign : '#8b929c')
          strip[n].tiles.forEach((tile, i) => { const on = i < bytes.length, strong = i === 0 || (n === 1 && !x.ok); tile.b.visible = on; if (on) { tile.skin.color.set(strong ? sign : '#f4f5f6'); tile.face.show(`${bytes[i]}/${strong ? '#ffffff' : INK}`) } })
        })
        frame.visible = carriage.visible = arm.visible = beads.visible = Boolean(t)
        if (t) {
          target.set(t.x, t.rows[round.dir], t.x < 0 ? Z : Z - 0.1)
          const y = x.write && x.ok ? 0.3 : -0.3
          path[0].set(Math.sign(t.x) * 0.24, target.y, 0.42); path[1].set(0, target.y, 0.42); path[2].set(0, y, 0.16); path[3].set(-3.9, y, 0.16); path[4].set(-5.6, 0, 0.3)
          long = 0; for (let i = 0; i < 4; i++) long += legs[i] = path[i].distanceTo(path[i + 1])
        }
        degrees[0].show(`${comma(x.cells[2][0])} °C`); degrees[1].show(`${comma(x.cells[2][1])} °C`); shown.show(comma(x.cells[3][0]))
        inputs.forEach((c, i) => lit(c.wire, x.cells[0][i])); relays.forEach((c, i) => lit(c.wire, x.cells[1][i]))
      }
      seat.x = near(seat.x, target.x, first ? 0 : dt, 7); seat.y = near(seat.y, target.y, first ? 0 : dt, 7); seat.z = near(seat.z, target.z, first ? 0 : dt, 7)
      frame.position.copy(seat); frame.scale.y = seat.y > 0 ? 0.92 : 1; carriage.position.y = seat.y
      const reach = Math.abs(seat.x) - W / 2; arm.visible = frame.visible && reach > 0.02; arm.scale.x = Math.max(0.02, reach); arm.position.set(Math.sign(seat.x) * reach / 2, seat.y, 0.4)

      inputs.forEach((c, i) => { c.now = near(c.now, x.cells[0][i], dt, 12); c.blade.rotation.z = -0.5 * (1 - c.now) })
      relays.forEach((c, i) => { c.now = near(c.now, x.cells[1][i], dt, 14); c.plate.rotation.z = 0.3 * (1 - c.now); c.speed = near(c.speed, x.cells[1][i] && !(i === 0 && x.cells[0][0]) ? 1 : 0, dt, 2); c.turn -= dt * c.speed * (i ? 5 : 7) })
      blades.rotation.z = relays[0].turn; wheel.rotation.z = relays[1].turn

      flips.forEach((f, i) => {
        const to = (x.cells[f.table][f.row] >> f.bit) & 1; f.now = near(f.now ?? to, to, first ? 0 : dt, 9)
        m.compose(p.set(f.x, f.y, 0.33), q.setFromAxisAngle(axis, Math.PI * f.now), scale.set(f.size, f.size, f.size)); for (const s of sides) s.setMatrixAt(i, m)
      })
      for (const s of sides) s.instanceMatrix.needsUpdate = true

      if (beads.visible) {
        run = (run + dt * 1.5) % (long / BEADS * 2)
        for (let i = 0; i < BEADS; i++) { // half of them on the way, evenly spread; the other half waits out of sight
          let at = i * long / (BEADS / 2) + run; const out = at > long; if (x.write && x.ok) at = long - at
          if (!out) { let k = 0; while (k < 3 && at > legs[k]) at -= legs[k++]; p.copy(path[k]).lerp(path[k + 1], at / legs[k]) }
          beads.setMatrixAt(i, out ? m.makeScale(0, 0, 0) : m.makeTranslation(p.x, p.y, p.z))
        }
        beads.instanceMatrix.needsUpdate = true
      }
      first = false
    },
  }
}
