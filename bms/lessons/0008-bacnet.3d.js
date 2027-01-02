// The BACnet network of lesson 0008 as a section of a building: the supervision on its desk, a five-port switch, two controllers of two makes, and under each one the real things wired to it. y is up.
// Below, the card index of the controller that is open: one card per object, tied by a cord to the thing it describes, one line per property. The messages are envelopes that follow the network cables.
// Built after: The Language of BACnet (bacnet.org): the objects and their properties, a Who-Is that carries a range of instances, an I-Am that is broadcast, ReadProperty answered by every device.
// True: a Who-Is reaches every device, in range or not; each I-Am goes out to everybody too; the switch sends a message for one device through its port alone; the unit is a second property, read by a second ReadProperty; a Binary Input has no Units.
// Simplified: everything takes a thousand times longer than in reality; the cards are a picture (a controller keeps its objects in memory) and carry four of their properties, often there are twenty.
// The devices, objects and values come from `devices` in the lesson's scene file, which also writes the figures.
export const view = { az: -0.16, el: 0.15, size: [7.5, 10.25], target: [0, -0.57, 0] }

const ALL = '#b7791f', ONE = '#1d5fbf', READ = '#2e7d32'
const LEG = 0.95, HOP = 0.7 // seconds: along one cable; from a card to its controller
const PORT = [0, -0.65, 0.65, -1.3, 1.3], SWITCH = 1.56 // who is on which port: supervision, 1001, 1002, 1003, 1004
const INDEX = -2.96, WIDE = 6.9, ROW = 0.47, TAB = (i) => -2.56 + i * 1.7
const clamp = (v) => Math.max(0, Math.min(1, v)), soft = (t) => t * t * (3 - 2 * t), since = (t, from, long) => soft(clamp((t - from) / long))

export const build = ({ THREE, mat, mesh, block }) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, { devices } = window.SCENE.machine
  const group = new THREE.Group(), v3 = (...p) => new THREE.Vector3(...p)
  const white = mat('#e6e9ec', { rough: 0.5 }), grey = mat('#c5cad0', { rough: 0.55 }), dark = mat('#2b2d32', { rough: 0.45 }), slate = mat('#59606b', { rough: 0.5 }), steel = mat('#9aa0a8', { metal: 0.7, rough: 0.35 }), tin = mat('#d0d3d8', { metal: 0.85, rough: 0.25 })
  const wall = mat('#eceef0', { rough: 0.8 }), floor = mat('#cfd3d8', { rough: 0.8 }), green = mat('#3f7f5c', { rough: 0.5 }), gold = mat('#c9a14a', { metal: 0.8, rough: 0.3 }), brass = mat('#b8893f', { metal: 0.8, rough: 0.3 }), copper = mat('#a9744f', { metal: 0.55, rough: 0.4 }), glass = mat('#bcd3e2', { rough: 0.1, opacity: 0.45 })
  const box = (to, w, h, d, m, x, y, z, r) => { const b = mesh(block(w, h, d, r), m, x, y, z); to.add(b); return b }
  const rod = (to, r, h, m, x, y, z, axis = 'z', sides = 28) => { const g = new THREE.CylinderGeometry(r, r, h, sides); if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(Math.PI / 2); const c = mesh(g, m, x, y, z); to.add(c); return c }
  const path = (...pts) => new THREE.CatmullRomCurve3(pts.map((p) => v3(...p)), false, 'centripetal')
  const hose = (to, m, r, ...pts) => { const t = mesh(new THREE.TubeGeometry(path(...pts), 48, r, 10), m); to.add(t); return t }
  const many = (to, geometry, material, places) => { const i = new THREE.InstancedMesh(geometry, material, places.length), m = new THREE.Matrix4(); places.forEach((p, n) => i.setMatrixAt(n, m.makeTranslation(...p))); i.castShadow = i.receiveShadow = true; to.add(i) }
  // a flat picture drawn on a canvas, in `px` points per unit
  const screen = (to, w, h, px, x, y, z, lit = true) => {
    const canvas = document.createElement('canvas'); canvas.width = Math.round(w * px); canvas.height = Math.round(h * px)
    const g = canvas.getContext('2d'), texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8
    const skin = lit ? new THREE.MeshBasicMaterial({ map: texture, transparent: true }) : new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8 })
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), skin); panel.position.set(x, y, z); to.add(panel); let shown = null
    const write = (text, x, y, size, color = '#16181c', align = 'center', weight = 600, most = w) => {
      g.font = `${weight} ${size * px}px Geist, Arial, sans-serif`; const wide = g.measureText(text).width / px; if (wide > most) g.font = `${weight} ${size * px * most / wide}px Geist, Arial, sans-serif`
      g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x * px, y * px)
    }
    const fill = (color, x = 0, y = 0, a = w, b = h) => { g.fillStyle = color; g.fillRect(x * px, y * px, a * px, b * px) }
    // drawn again only when what it says changes
    return { panel, skin, write, fill, w, h, draw: (key, paint) => { if (key === shown) return; shown = key; g.clearRect(0, 0, canvas.width, canvas.height); paint(); texture.needsUpdate = true } }
  }

  // —— the building: the desk on its floor, the wall, the floor under the controllers, the floor of the rooms
  box(group, 7.2, 5.2, 0.1, wall, 0, -0.28, -0.1, 0.02)
  for (const [y, d] of [[2.32, 1.3], [-0.98, 0.8], [-2.72, 1.1]]) box(group, 7.2, 0.11, d, floor, 0, y, 0, 0.02)
  box(group, 0.1, 1.63, 0.7, floor, 0, -1.85, 0, 0.02) // the partition between the two rooms
  for (const s of [-1, 1]) box(group, 7, 0.06, 0.1, steel, 0, 0.1 + s * 0.16, 0, 0.01)

  // —— the supervision
  box(group, 1.5, 0.06, 0.8, slate, 0, 2.41, 0.3, 0.02); box(group, 0.3, 0.6, 0.1, slate, 0, 2.66, 0.45, 0.02)
  box(group, 3.56, 1.78, 0.14, dark, 0, 3.47, 0.55, 0.05)
  const board = screen(group, 3.38, 1.6, 200, 0, 3.47, 0.7)

  // —— the switch: five sockets, a lamp over each
  box(group, 3.5, 0.66, 0.52, slate, 0, SWITCH, 0, 0.05)
  const socket = (to, x, y, z, up) => { const g = new THREE.Group(); box(g, 0.44, 0.36, 0.06, dark, 0, 0, 0, 0.01); many(g, block(0.02, 0.08, 0.02, 0.004), gold, [0, 1, 2, 3, 4, 5].map((i) => [-0.1 + i * 0.04, 0.1, 0.05])); if (up) g.rotation.x = -Math.PI / 2; g.position.set(x, y, z); to.add(g) }
  const lamps = PORT.map((x) => { const skin = mat('#3a3d43', { rough: 0.25 }); socket(group, x, SWITCH - 0.06, 0.5); rod(group, 0.05, 0.04, skin, x, SWITCH + 0.22, 0.54); return skin })

  // —— a network cable, from the device to its port, its plug at each end; what runs along it colours it
  const TEXELS = 96
  const cable = (to, n, plugAt, ...pts) => {
    const line = path(...pts), data = new Uint8Array(TEXELS * 4).fill(255), texture = new THREE.DataTexture(data, TEXELS, 1); texture.colorSpace = THREE.SRGBColorSpace; texture.magFilter = texture.minFilter = THREE.LinearFilter
    const skin = new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: '#fff', emissiveIntensity: 0.25, roughness: 0.45 }), g = new THREE.Group()
    g.add(mesh(new THREE.TubeGeometry(line, 90, 0.07, 12), skin))
    box(g, 0.32, 0.28, 0.28, white, PORT[n], SWITCH - 0.06, 0.54, 0.03); box(g, 0.14, 0.05, 0.3, tin, PORT[n], SWITCH + 0.1, 0.54, 0.01)
    if (plugAt) { const p = new THREE.Group(); box(p, 0.32, 0.28, 0.28, white, 0, 0, 0, 0.03); box(p, 0.14, 0.05, 0.3, tin, 0, 0.16, 0, 0.01); if (plugAt[3]) p.rotation.x = -Math.PI / 2; p.position.set(plugAt[0], plugAt[1], plugAt[2]); g.add(p) }
    to.add(g); return { g, data, texture }
  }
  const end = (n) => [[PORT[n], SWITCH - 0.12, 1.12], [PORT[n], SWITCH - 0.06, 0.82]]
  const late = new THREE.Group(); group.add(late) // the cables of the two devices that arrive later
  const cables = [
    cable(group, 0, null, [0, 2.6, 0.5], [0, 2.5, 0.95], [0, 2.38, 1.36], [0, 2.05, 1.4], ...end(0)),
    cable(group, 1, [-2.5, 0.78, 0.36, true], [-2.5, 1.02, 0.36], [-2.46, 1.2, 0.4], [-2.1, 1.3, 0.6], [-1.3, 1.06, 1.0], [-0.72, 1.18, 1.2], ...end(1)),
    cable(group, 2, [2.5, 0.78, 0.36, true], [2.5, 1.02, 0.36], [2.46, 1.2, 0.4], [2.1, 1.3, 0.6], [1.3, 1.06, 1.0], [0.72, 1.18, 1.2], ...end(2)),
    cable(late, 3, [-2.8, 2.66, 0.84], [-2.8, 2.66, 1.1], [-2.8, 2.5, 1.38], [-2.76, 2.1, 1.42], [-2.3, 1.62, 1.3], [-1.6, 1.3, 1.25], ...end(3)),
    cable(late, 4, [2.8, 2.66, 0.84], [2.8, 2.66, 1.1], [2.8, 2.5, 1.38], [2.76, 2.1, 1.42], [2.3, 1.62, 1.3], [1.6, 1.3, 1.25], ...end(4)),
  ]
  // what an envelope follows: the same way, a little in front
  const ways = [
    path([0, 3.3, 1.3], [0, 2.7, 1.7], [0, 2.1, 1.8], [0, SWITCH, 1.25]),
    path([-1.85, 0.15, 1.2], [-2.3, 0.8, 1.2], [-2.0, 1.25, 1.3], [-1.3, 1.1, 1.5], [PORT[1], SWITCH, 1.25]), path([1.85, 0.15, 1.2], [2.3, 0.8, 1.2], [2.0, 1.25, 1.3], [1.3, 1.1, 1.5], [PORT[2], SWITCH, 1.25]),
    path([-2.8, 3.4, 1.3], [-2.8, 2.6, 1.7], [-2.4, 1.7, 1.7], [PORT[3], SWITCH, 1.25]), path([2.8, 3.4, 1.3], [2.8, 2.6, 1.7], [2.4, 1.7, 1.7], [PORT[4], SWITCH, 1.25]),
  ]

  // —— the four devices: four bodies, one same socket
  const lcd = (to, w, h, x, y, z) => { box(to, w + 0.1, h + 0.1, 0.03, dark, x, y, z, 0.02); return screen(to, w, h, 180, x, y, z + 0.036) }
  const slots = (to, m, places, w = 0.5, h = 0.035) => many(to, block(w, h, 0.02, 0.005), m, places)
  const bodies = [null]
  { // A: white, rounded, a round knob, green terminals
    const g = new THREE.Group(); g.position.set(-1.85, 0.1, 0); group.add(g)
    box(g, 3.3, 1.36, 0.36, grey, 0, 0, 0.1, 0.05); box(g, 3.3, 0.94, 0.3, white, 0, 0.06, 0.46, 0.1)
    for (let i = 0; i < 8; i++) { box(g, 0.34, 0.24, 0.2, green, -1.4 + i * 0.4, -0.55, 0.46, 0.02); rod(g, 0.07, 0.03, tin, -1.4 + i * 0.4, -0.53, 0.68) }
    rod(g, 0.24, 0.1, grey, 1.2, 0.06, 0.8); rod(g, 0.17, 0.12, white, 1.2, 0.06, 0.88); box(g, 0.03, 0.14, 0.02, dark, 1.2, 0.13, 0.94, 0.005)
    socket(g, -0.65, 0.66, 0.36, true); bodies.push({ g, lcd: lcd(g, 1.5, 0.64, -0.1, 0.06, 0.76), brand: screen(g, 0.66, 0.6, 180, -1.25, 0.06, 0.775), ink: '#2b2d32' })
  }
  { // B: dark, flat, vented, its keys in a row, black terminals
    const g = new THREE.Group(); g.position.set(1.85, 0.1, 0); group.add(g)
    box(g, 3.3, 1.36, 0.5, slate, 0, 0, 0.1, 0.02); box(g, 3.1, 0.2, 0.14, dark, 0, -0.55, 0.58, 0.01)
    many(g, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 18).rotateX(Math.PI / 2), tin, Array.from({ length: 12 }, (_, i) => [-1.4 + i * 0.255, -0.55, 0.73]))
    slots(g, dark, Array.from({ length: 5 }, (_, i) => [-1.24, -0.32 + i * 0.07, 0.6]), 0.6); for (let i = 0; i < 3; i++) box(g, 0.2, 0.14, 0.06, grey, 1.2, 0.3 - i * 0.24, 0.6, 0.02)
    socket(g, 0.65, 0.66, 0.36, true); bodies.push({ g, lcd: lcd(g, 1.5, 0.64, 0.06, 0.06, 0.6), brand: screen(g, 0.66, 0.6, 180, -1.25, 0.3, 0.615), ink: '#ffffff' })
  }
  { // C: a frequency drive, tall, its keypad above, its fins and its motor cable
    const g = new THREE.Group(); g.position.set(-2.8, 2.38, 0); group.add(g)
    for (let i = 0; i < 9; i++) box(g, 0.05, 1.7, 0.2, steel, -0.6 + i * 0.15, 0.95, 0.02, 0.01)
    box(g, 1.44, 1.9, 0.52, grey, 0, 0.96, 0.18, 0.05); box(g, 1.24, 1.14, 0.06, slate, 0, 1.22, 0.7, 0.04)
    for (let i = 0; i < 4; i++) rod(g, 0.1, 0.05, i === 3 ? white : grey, -0.42 + i * 0.28, 0.82, 0.77)
    socket(g, 0, 0.28, 0.7); bodies.push({ g, lcd: lcd(g, 1.08, 0.52, 0, 1.35, 0.76), x: -2.8 })
  }
  { // D: an energy meter, its clear cover, its supply cables through it
    const g = new THREE.Group(); g.position.set(2.8, 2.38, 0); group.add(g)
    box(g, 1.44, 1.5, 0.46, white, 0, 0.76, 0.14, 0.12); box(g, 1.24, 0.3, 0.2, dark, 0, 1.56, 0.2, 0.03)
    for (const [i, c] of [[-1, '#8a5a34'], [0, '#33363c'], [1, '#8b9098']]) { const m = mat(c, { rough: 0.5 }); rod(g, 0.09, 0.3, m, i * 0.36, 1.8, 0.32, 'y') }
    rod(g, 0.05, 0.05, slate, 0.5, 0.62, 0.62); slots(g, slate, [[-0.3, 0.66, 0.6], [-0.3, 0.58, 0.6]], 0.6, 0.03)
    socket(g, 0, 0.28, 0.6); box(g, 0.5, 0.42, 0.12, white, 0, 0.28, 0.5, 0.02); bodies.push({ g, lcd: lcd(g, 1.08, 0.52, 0, 1.02, 0.6), x: 2.8 })
  }

  // —— the real things, and where their cord is tied. A: a room
  const wire = mat('#7b828c', { rough: 0.6 }), things = [null, [], []], foot = -2.66
  const wired = (x, to) => hose(group, wire, 0.032, [x, -0.5, 0.56], [x, -0.72, 0.62], [x, -0.92, 0.84], [x * 0.5 + to[0] * 0.5, -1.06, 0.82], to)
  { const x = -3.0, y = -1.75 // the probe on the wall, its louvres and its sensing element behind them
    box(group, 0.74, 0.86, 0.26, white, x, y, 0, 0.07); slots(group, dark, [-0.24, -0.16, -0.08, 0.08, 0.16, 0.24].map((k) => [x, y + k, 0.255]), 0.5, 0.03); rod(group, 0.05, 0.03, green, x + 0.24, y + 0.35, 0.26); wired(-3.05, [x, y + 0.44, 0.14]) }
  { const x = -1.98, y = -2.2, slab = [] // a radiator, its valve on top and the actuator
    for (let i = 0; i < 6; i++) slab.push([x - 0.35 + i * 0.14, y, 0.1]); many(group, block(0.11, 0.78, 0.26, 0.04), white, slab)
    rod(group, 0.05, 0.5, copper, x + 0.5, foot + 0.3, 0.24, 'y'); rod(group, 0.09, 0.2, brass, x + 0.5, -2.02, 0.24, 'y'); rod(group, 0.05, 0.16, brass, x + 0.42, -2.0, 0.24, 'x'); rod(group, 0.15, 0.42, slate, x + 0.5, -1.7, 0.24, 'y'); rod(group, 0.155, 0.05, white, x + 0.5, -1.62, 0.24, 'y'); wired(-1.9, [x + 0.5, -1.48, 0.24]) }
  { const x = -0.68, y = -1.82 // the window ajar: the magnet on the sash has left the contact on the frame
    box(group, 1.0, 1.24, 0.02, mat('#9fc0d6', { rough: 0.3 }), x, y, 0, 0.005); for (const s of [-1, 1]) { box(group, 0.07, 1.24, 0.16, white, x + s * 0.47, y, 0, 0.01); box(group, 1.0, 0.07, 0.16, white, x, y + s * 0.59, 0, 0.01) }
    const sash = new THREE.Group(); sash.position.set(x + 0.43, y, 0.12); sash.rotation.y = 0.75; group.add(sash)
    for (const k of [-0.03, -0.81]) box(sash, 0.07, 1.08, 0.06, grey, k, 0, 0, 0.01); for (const k of [-0.51, 0.51]) box(sash, 0.84, 0.07, 0.06, grey, -0.42, k, 0, 0.01); const pane = box(sash, 0.74, 0.96, 0.02, glass, -0.42, 0, 0.02, 0.004); pane.castShadow = false
    box(group, 0.2, 0.1, 0.1, slate, x - 0.28, y + 0.56, 0.16, 0.02); box(sash, 0.2, 0.1, 0.08, slate, -0.68, 0.48, 0.06, 0.02); wired(-0.7, [x - 0.28, y + 0.6, 0.2]) }
  things[1] = [[-3.42, -0.3, 0.62], [-3.0, -2.2, 0.28], [-1.48, -1.9, 0.44], [-0.96, -1.32, 0.3]]
  // B: one pipe, with its probe, its three-way valve and its flow switch
  { const y = -2.22
    rod(group, 0.15, 3.3, copper, 1.82, y, 0.42, 'x'); for (const x of [0.42, 3.2]) { rod(group, 0.19, 0.06, steel, x, y, 0.42, 'x'); box(group, 0.06, 0.1, 0.4, steel, x, y, 0, 0.01) }
    rod(group, 0.1, 0.2, brass, 0.85, y + 0.2, 0.42, 'y'); rod(group, 0.045, 0.2, tin, 0.85, y + 0.36, 0.42, 'y'); rod(group, 0.19, 0.3, white, 0.85, y + 0.58, 0.42, 'y'); rod(group, 0.2, 0.05, slate, 0.85, y + 0.72, 0.42, 'y'); wired(0.85, [0.85, y + 0.74, 0.42])
    rod(group, 0.24, 0.62, brass, 1.9, y, 0.42, 'x'); rod(group, 0.27, 0.1, brass, 1.6, y, 0.42, 'x', 6); rod(group, 0.27, 0.1, brass, 2.2, y, 0.42, 'x', 6); rod(group, 0.15, 0.4, brass, 1.9, y - 0.24, 0.42, 'y'); rod(group, 0.1, 0.2, steel, 1.9, y + 0.3, 0.42, 'y')
    box(group, 0.72, 0.44, 0.5, white, 1.9, y + 0.6, 0.16, 0.06); rod(group, 0.13, 0.04, slate, 1.9, y + 0.6, 0.68); box(group, 0.035, 0.2, 0.02, white, 1.9, y + 0.6, 0.7, 0.004).rotation.z = -0.65 * Math.PI / 2; // 65 % open wired(1.9, [1.9, y + 0.82, 0.42])
    rod(group, 0.1, 0.16, brass, 2.95, y + 0.2, 0.42, 'y'); box(group, 0.44, 0.34, 0.4, slate, 2.95, y + 0.44, 0.22, 0.05); rod(group, 0.05, 0.02, tin, 2.95, y + 0.44, 0.63); wired(2.95, [2.95, y + 0.6, 0.42]) }
  things[2] = [[0.3, -0.35, 0.62], [0.85, -1.78, 0.62], [1.9, -1.86, 0.68], [2.95, -1.94, 0.62]]

  // —— the card index, hung from the lowest floor, and the cord from the chosen card to its thing
  const index = new THREE.Group(); index.position.y = INDEX; group.add(index)
  for (const x of [-3.2, 3.2]) box(index, 0.14, 0.5, 0.04, steel, x, 0.02, 0.62, 0.01)
  box(index, WIDE + 0.24, 0.12, 0.7, steel, 0, -0.36 - 4 * ROW - 0.16, 0.56, 0.02)
  const H = 4 * ROW + 0.1, cards = [0, 1, 2, 3].map((i) => {
    const g = new THREE.Group(), skin = mat('#ffffff', { rough: 0.7 }); index.add(g)
    box(g, WIDE, H, 0.035, skin, 0, -0.36 - H / 2, 0, 0.012); box(g, 1.56, 0.46, 0.035, skin, TAB(i), -0.17, 0, 0.012); rod(g, 0.05, 0.012, dark, TAB(i) - 0.64, -0.14, 0.042)
    return { g, skin, tab: screen(g, 1.24, 0.4, 180, TAB(i) + 0.08, -0.16, 0.04), face: screen(g, WIDE - 0.06, H - 0.04, 170, 0, -0.36 - H / 2, 0.04), up: i === 1 ? 1 : 0 }
  })
  const cordSkin = mat('#16181c', { rough: 0.7 })
  const cords = things.map((list, d) => list && list.map(([x, y, z], i) => {
    const t = [TAB(i) - 0.64, INDEX - 0.06, 1.12], low = [t[0], INDEX + 0.16, 1.24]
    return i ? hose(group, cordSkin, 0.022, [x, y, z], [x * 0.9 + t[0] * 0.1, y - 0.25, Math.max(0.9, z + 0.2)], [x * 0.5 + t[0] * 0.5, INDEX + 0.36, 1.2], low, t)
      : d === 1 ? hose(group, cordSkin, 0.022, [x, y, z], [-3.5, -0.9, 0.95], [-3.5, -2.2, 1.0], low, t) : hose(group, cordSkin, 0.022, [x, y, z], [0.08, -0.9, 0.95], [0.02, -2.2, 1.0], [-0.3, INDEX + 0.36, 1.2], [-1.6, INDEX + 0.26, 1.2], low, t)
  }))

  // —— the envelopes: small for what goes to everybody, wide for a property
  const flap = (w, h) => { const g = new THREE.BufferGeometry().setFromPoints([v3(-w / 2 + 0.05, h / 2 - 0.05, 0), v3(0, h / 2 - 0.2, 0), v3(w / 2 - 0.05, h / 2 - 0.05, 0)]); return g }
  const envelope = (w, h) => {
    const g = new THREE.Group(), skin = mat('#ffffff', { rough: 0.45 }); g.add(mesh(block(w, h, 0.07, 0.03), skin))
    const line = new THREE.Line(flap(w, h), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 })); line.position.z = 0.078; g.add(line)
    const s = screen(g, w - 0.08, h - 0.08, 180, 0, 0, 0.08); group.add(g); return { g, skin, s, w }
  }
  const small = Array.from({ length: 12 }, () => envelope(1.42, 0.84)), big = Array.from({ length: 2 }, () => envelope(2.9, 0.84))
  const say = ({ s }, a, b) => s.draw(`${a}|${b}`, () => { if (b) { s.write(a, s.w / 2, 0.22, 0.28, '#ffffff', 'center', 500, s.w - 0.1); s.write(b, s.w / 2, 0.55, 0.33, '#ffffff', 'center', 600, s.w - 0.1) } else s.write(a, s.w / 2, 0.42, 0.42, '#ffffff', 'center', 600, s.w - 0.1) })

  // —— who says what, and when. `row`: the message first leaves a line of a card
  const who = (start, to, b) => ({ from: 0, to, start, a: 'Who-Is', b, color: ALL })
  const am = (start, n, to) => ({ from: n, to: to.filter((x) => x !== n), start, a: 'I-Am', b: String(1000 + n), color: ALL, am: true, echo: { a: String(1000 + n), color: ALL } })
  const ask = (start, d, object, name) => ({ from: 0, to: [d], start, a: object, b: name, color: ONE, wide: true, ask: true })
  const answer = (start, d, text, row) => ({ from: d, to: [0], start, a: text, color: ONE, wide: true, row, answer: true })
  const plan = (mode, hi, d, o, l) => {
    const two = [0, 1, 2], all = [0, 1, 2, 3, 4], object = devices[d - 1].objects[o - 1], [name, value] = object.lines[l - 1]
    if (mode === 2) return { msgs: [who(0.3, [1, 2], '¿quién?')], len: 4, still: 1.75 }
    if (mode === 3) return { msgs: [am(0.3, 1, two), am(1.9, 2, two)], len: 6.5, still: 1.75 }
    const found = [1, 2, 3, 4].filter((n) => 1000 + n <= hi)
    if (mode === 4) return { quiet: 1e9, msgs: [who(0.3, [1, 2, 3, 4], hi > 1001 ? `1001–${hi}` : '1001'), ...found.map((n, i) => am(2.6 + i * 1.3, n, all))], len: 7.5 + found.length * 1.3, still: 1.75 }
    if (mode === 7) return { msgs: [ask(0.3, d, object.id, name)], len: 5.5, still: 1.7, known: two }
    if (mode === 8) return { msgs: [answer(0.9, 1, devices[0].objects[1].lines[2][1], 3), ask(3.1, 1, 'AI 1', 'Units'), answer(5.9, 1, '°C', 4)], len: 12, still: 9, known: two }
    if (mode === 9) {
      const at = 1.9 + found.length * 0.8 + 1.4, msgs = [who(0, [1, 2, 3, 4], hi > 1001 ? `1001–${hi}` : '1001'), ...found.map((n, i) => am(1.9 + i * 0.8, n, all))]
      if (found.includes(d)) msgs.push(ask(at, d, object.id, name), answer(at + 2 * LEG + 1, d, value, l))
      return { msgs, quiet: at, len: 1e9, still: 1e6, again: at }
    }
    return { msgs: [], len: 1e9, still: 0, known: mode > 4 ? two : [] }
  }

  let key = '', now = null, mode = 1, hi = 1002, d = 1, o = 2, l = 3, T = 0, here = 0, drop = 0
  const amber = new THREE.Color(ALL), blue = new THREE.Color(ONE), rest = new THREE.Color('#aab1bb'), off = new THREE.Color('#3a3d43'), c = new THREE.Color(), lcdRest = new THREE.Color('#dfe4e7'), lcdOn = new THREE.Color('#f2cf8e'), lcdOne = new THREE.Color('#a9c8f3'), lcdMute = new THREE.Color('#8f959e'), p = v3(), q = v3()
  const colour = (x) => (x === ALL ? amber : blue), ease = (a, b, dt, speed) => (calm ? b : a + (b - a) * Math.min(1, dt * speed))
  const heads = PORT.map(() => []), lit = PORT.map(() => 0), tone = bodies.map(() => lcdRest.clone())
  const thing = () => things[d][o - 1]

  return {
    group,
    tags: {
      sup: [0, 4.62, 0.6], sw: [2.62, 1.5, 0.6], a: [-1.85, -0.62, 1], b: [1.85, -0.62, 1], jackA: [-2.5, 1.2, 1], probe: [-2.5, -2.5, 1],
      c: [-2.8, 4.68, 0.4], d: [2.8, 4.68, 0.4], thing: () => { const t = thing(); return o === 1 ? [d === 1 ? -1.85 : 1.85, -0.62, 1] : [Math.max(-2.8, Math.min(2.8, t[0])), -1.02, 0.9] },
    },
    update: (dt, { mode: m = 1, hi: h = 1002, dev: e = 1001, obj: f = 2, line: g = 3 }) => {
      const id = [m, h, e, f, g].map(Math.round).join('/')
      if ([m, h, e, f, g].every((v) => Math.abs(v - Math.round(v)) < 0.02) && id !== key) {
        const fresh = !now || mode !== Math.round(m) || hi !== Math.round(h); key = id
        mode = Math.round(m); hi = Math.round(h); d = Math.round(e) - 1000; o = Math.round(f); l = Math.round(g)
        now = plan(mode, hi, d, o, l); T = calm ? now.still : !fresh && now.again ? now.again : 0 // another card: what was discovered stays discovered
      }
      T += dt; if (T > now.len) T = 0
      const t = T, known = now.known ? now.known.slice() : []

      // the two that arrive at the step of the range
      here = ease(here, mode > 3 ? 1 : 0, dt, 9)
      for (const n of [3, 4]) { const b = bodies[n]; b.g.visible = here > 0.02; b.g.position.x = b.x + Math.sign(b.x) * (1 - here) * 2.4 }
      late.visible = here > 0.97

      // the envelopes and the colour they leave on the cables
      let iS = 0, iB = 0, result = '', unit = '', row = 0, rowDone = false; heads.forEach((x) => { x.length = 0 })
      const post = (msg, x, y, z, size) => { const e2 = msg.wide ? big[iB++ % big.length] : small[iS++ % small.length]; e2.g.visible = size > 0.02; e2.g.position.set(x, y, z); e2.g.scale.setScalar(Math.max(0.02, size)); e2.skin.color.copy(colour(msg.color)); say(e2, msg.a, msg.b) }
      const wanted = bodies.map(() => lcdRest)
      for (const msg of now.msgs) {
        const k = (t - msg.start) / LEG
        if (msg.row && t > msg.start - HOP && k < 0) { const s = since(t, msg.start - HOP, HOP); ways[msg.from].getPointAt(0, p); q.set(1.6, INDEX - 0.4 - (msg.row - 0.5) * ROW, 1.35); q.lerp(p, s); post(msg, q.x, q.y, q.z + 0.5 * Math.sin(Math.PI * s), 1) }
        if (k >= 0 && k < 1) { const u = soft(k); ways[msg.from].getPointAt(u, p); post(msg, p.x, p.y, p.z, 1 - 0.75 * since(k, 0.75, 0.25)); heads[msg.from].push(u, msg.color) }
        if (k >= 1 && k < 2) { const u = 1 - soft(k - 1); for (const n of msg.to) { ways[n].getPointAt(u, p); post(msg.am && n ? msg.echo : msg, p.x, p.y, p.z + n * 0.02, (msg.am && n ? 0.6 : 1) * (0.25 + 0.75 * since(k, 1, 0.3)) * (1 - 0.6 * since(k, 1.85, 0.15))); heads[n].push(u, msg.color) } }
        if (msg.a === 'Who-Is' && mode !== 2 && k > 1.85 && t < now.quiet) for (const n of msg.to) if (1000 + n > hi) wanted[n] = lcdMute // it heard, it is out of range, it says nothing
        if (msg.am && k > 0 && k < 4) wanted[msg.from] = lcdOn
        if (msg.am && k >= 2) known.push(msg.from)
        if (msg.ask && k >= 2) { row = msg.b === 'Units' ? 4 : mode === 8 ? 3 : l; rowDone = false; wanted[msg.to[0]] = lcdOne }
        if (msg.answer) { if (t > msg.start - HOP) { row = msg.row; rowDone = true; wanted[msg.from] = lcdOne } if (k >= 2) { if (msg.a === '°C' && mode === 8) unit = msg.a; else result = msg.a } }
      }
      if (mode === 1) wanted[1] = wanted[2] = lcdOn
      for (; iS < small.length; iS++) small[iS].g.visible = false
      for (; iB < big.length; iB++) big[iB].g.visible = false
      cables.forEach((w, n) => {
        let most = 0
        for (let i = 0; i < TEXELS; i++) {
          const u = i / (TEXELS - 1); c.copy(rest)
          for (let j = 0; j < heads[n].length; j += 2) { const near = soft(clamp(1.25 - Math.abs(u - heads[n][j]) / 0.28)); c.lerp(colour(heads[n][j + 1]), near); most = 1 }
          c.convertLinearToSRGB(); w.data[i * 4] = c.r * 255; w.data[i * 4 + 1] = c.g * 255; w.data[i * 4 + 2] = c.b * 255
        }
        w.texture.needsUpdate = true; lit[n] = ease(lit[n], most, dt, 14)
        const col = heads[n].length ? colour(heads[n][1]) : lamps[n].emissive; lamps[n].emissive.copy(col); lamps[n].color.copy(off).lerp(col, lit[n]); lamps[n].emissiveIntensity = lit[n] * 1.2
      })

      // the devices' own displays
      bodies.forEach((b, n) => {
        if (!b) return
        tone[n].lerp(wanted[n], calm ? 1 : Math.min(1, dt * 8)); b.lcd.skin.color.copy(tone[n])
        const text = mode === 0 ? '–' : String(1000 + n); b.lcd.draw(text, () => { b.lcd.fill('#ffffff'); b.lcd.write(text, b.lcd.w / 2, b.lcd.h / 2 + 0.02, b.lcd.h > 0.6 ? 0.52 : 0.42) })
        b.brand?.draw('x', () => { b.brand.write('Marca', 0.33, 0.14, 0.24, b.ink, 'center', 500); b.brand.write('AB'[n - 1], 0.33, 0.42, 0.34, b.ink) })
      })

      // the supervision's screen
      const device = devices[d - 1], object = device.objects[o - 1], line = object.lines[l - 1], list = known.filter((n) => n).sort()
      const reading = mode === 7 || mode === 8 || (mode === 9 && t >= now.again - 0.1), strange = mode === 9 && reading && 1000 + d > hi
      board.draw([mode, hi, list, reading, strange, reading && [d, o, l], result, unit].join('/'), () => {
        const w = board.w, [a, b] = mode === 8 ? ['AI 1', 'Present_Value'] : [object.id, line[0]]
        board.fill('#f7f9fb'); board.fill('#dfe6ef', 0, 0, w, 0.5)
        const head = (s) => board.write(s, w / 2, 0.265, 0.32, '#3b4250', 'center', 500, w - 0.2)
        if (strange) { head('ReadProperty'); board.write(`${1000 + d}: ¿dónde?`, w / 2, 0.84, 0.42, '#c4242a'); board.write('sin descubrir', w / 2, 1.3, 0.32, '#4b5059', 'center', 500) }
        else if (reading) { head(`${1000 + d} · ${a}`); board.write(b, w / 2, 0.74, 0.36, '#16181c', 'center', 500, w - 0.2); board.write(result ? result + (unit ? ` ${unit}` : '') : '…', w / 2, 1.22, 0.58, result ? READ : '#8b929c', 'center', 600, w - 0.2) }
        else if (mode === 0) { head('Sala'); board.write('¿ °C ?', w / 2, 1.07, 0.62) }
        else if (mode === 1) { head('Red'); board.write('¿quién hay?', w / 2, 1.05, 0.44) }
        else if (mode === 2) { head('Who-Is'); board.write('¿quién hay?', w / 2, 1.05, 0.44) }
        else { head(mode === 4 || mode === 9 ? `Who-Is ${hi > 1001 ? `1001–${hi}` : '1001'}` : 'Encontrados'); [1, 2, 3, 4].forEach((n) => { const x = w * (n % 2 ? 0.27 : 0.73), y = n < 3 ? 0.77 : 1.28, yes = list.includes(n); if (!yes && !(mode === 4 || mode === 9) && n > 2) return; if (yes) board.fill('#f2cf8e', x - 0.68, y - 0.22, 1.36, 0.44); board.write(yes ? String(1000 + n) : '–', x, y + 0.02, 0.42, yes ? '#16181c' : '#a3a9b2') }) }
      })

      // the card index
      drop = ease(drop, mode > 4 ? 1 : 0, dt, 7); index.visible = drop > 0.02; index.scale.y = Math.max(0.02, drop)
      const shut = mode === 9 && !(list.includes(d) || (reading && !strange))
      cards.forEach((card, i) => {
        const chosen = i === o - 1, item = device.objects[i]
        card.up = ease(card.up, chosen ? 1 : 0, dt, 9); card.g.position.set(0, card.up * 0.05 - 0.05, 0.66 + (3 - i) * 0.05 + card.up * 0.3); card.skin.color.set(chosen && !shut ? '#ffffff' : '#c3c9d1')
        card.tab.draw(`${item.id}${chosen}${shut}`, () => card.tab.write(shut ? '?' : item.id, 0.62, 0.21, 0.31, '#16181c', 'center', chosen ? 700 : 500, 1.2))
        const mark = chosen ? row : 0, ink = rowDone ? '#cdeed6' : '#cfe0f7'
        card.face.draw([d, mode === 5, shut, mark, rowDone].join('/'), () => {
          const w = card.face.w
          if (shut) { card.face.write('sin descubrir', w / 2, 0.98, 0.4, '#8b929c', 'center', 500); return }
          if (mode === 5) { card.face.write(item.type, w / 2, 0.66, 0.62); card.face.write(item.what, w / 2, 1.38, 0.44, '#4b5059', 'center', 500); return }
          item.lines.forEach(([name, value], n) => {
            const y = 0.03 + (n + 0.5) * ROW
            if (n + 1 === mark) card.face.fill(ink, 0.05, y - ROW / 2 + 0.01, w - 0.1, ROW - 0.02)
            if (n) card.face.fill('#dfe2e6', 0.2, y - ROW / 2 - 0.005, w - 0.4, 0.012)
            card.face.write(name, 0.25, y + 0.015, 0.33, '#4b5059', 'left', 500); card.face.write(value, w - 0.25, y + 0.015, 0.34, '#16181c', 'right', 600, 3.4)
          })
        })
      })
      cords.forEach((list2, n) => list2?.forEach((cord, i) => { cord.visible = drop > 0.95 && !shut && n === d && i === o - 1 }))
    },
  }
}
