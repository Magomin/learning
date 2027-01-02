// The building of lesson 0001, cut open like a doll's house: boiler and electrical panel in the basement, an office and the control room above, the air handling unit and its panel on the roof. y is up, z comes towards the reader.
// On the left what measures and acts (field level), on the right what decides (two controllers in their panels, automation level) and what adjusts (the server and its screen, management level). A level is not a storey: the field is on all three.
// Who talks to whom comes from Li et al. (arXiv 2210.11726, section 2): controllers near their plant, operator station and server above them on the computer network. That controllers go on alone when the network is lost comes from WBDG, Smart Controls.
// Green is a measure on its wire, orange an order on its wire and what obeys it, blue a message on the network; grey is what nothing is connected to yet. Red is the heat of the water.
// The figures, the screens, the valve and the sun come from `building` in the lesson's scene file, the function that writes the words.
// Simplified: probes, panels and wires drawn larger than life; one pipe out and one back, no safety devices; the air handling unit only blows; the fan starts on the CO2 and the boiler follows the valve.
export const view = { az: 0.2, el: 0.12, size: [9.5, 8.05], target: [0, 0.2, -0.6] }

const L = -4.1, R = 4.1, BACK = -1.5, NEAR = 0.45 // inner faces of the outer walls, back wall, front edge of the floors
const B0 = -3.45, B1 = -1.25, F0 = -1.05, F1 = 1.5, ROOF = 1.68 // basement floor and ceiling, office floor and ceiling, top of the roof
const MID = 1.05, WIRE = BACK + 0.07 // the wall between office and control room; the wires run on the back wall
const DROPS = 90, AIR = 70, DUST = 80

export const build = ({ THREE, mat, mesh, block }) => {
  const { building } = window.SCENE.machine
  const group = new THREE.Group(), o = new THREE.Object3D()
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), rnd = (i, k) => (i * k + 0.137) % 1, clamp = (x) => Math.max(0, Math.min(1, x))
  const steel = mat('#555a63', { metal: 0.7, rough: 0.3 }), dark = mat('#3b3f46', { rough: 0.6 }), brass = mat('#c09a4c', { metal: 0.75, rough: 0.3 }), zinc = mat('#c3c8ce', { metal: 0.5, rough: 0.42 })
  const white = mat('#eef0f2', { rough: 0.5 }), cream = mat('#f6f4ea', { rough: 1 }), stone = mat('#b9bcc2', { rough: 0.9 }), plaster = mat('#d9dbdf', { rough: 0.9 }), wood = mat('#d9b98c', { rough: 0.7 })
  const glass = mat('#dbe6ee', { rough: 0.08, opacity: 0.3 }); glass.depthWrite = false
  const GREY = C('#a4a9b0'), DEAD = C('#767c85'), GREEN = C('#22a065'), ORANGE = C('#f2961d'), BLUE = C('#1d5fbf'), RED = C('#d9302f')
  const sense = mat('#22a065', { rough: 0.4 }), act = mat('#f2961d', { rough: 0.4 }), net = mat('#1d5fbf', { rough: 0.4 }) // they start grey and light up
  const add = (geometry, material, x = 0, y = 0, z = 0, to = group) => { const m = mesh(geometry, material, x, y, z); to.add(m); return m }
  const slab = (x0, x1, y0, y1, z0, z1, material, to = group, soft = 0.02) => add(block(x1 - x0, y1 - y0, z1 - z0, soft), material, (x0 + x1) / 2, (y0 + y1) / 2, z0, to)
  const along = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] }
  const rod = (axis, r, len, material, x, y, z = 0, to = group, sides = 32) => { const m = add(new THREE.CylinderGeometry(r, r, len, sides), material, x, y, z, to); m.rotation.set(...along[axis]); return m }
  const many = (geometry, material, count, to = group) => { const m = new THREE.InstancedMesh(geometry, material, count); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; to.add(m); return m }
  const placed = (geometry, material, places, to = group) => { const m = many(geometry, material, places.length, to), at = new THREE.Matrix4(); places.forEach((p, i) => m.setMatrixAt(i, at.makeTranslation(...p))); m.castShadow = m.receiveShadow = true; return m }
  const part = (x, y, z, to = group) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g }
  // straight runs and rounded corners
  const route = (pts, bend = 0.14) => {
    const p = pts.map((q) => V(...q)), path = new THREE.CurvePath(); let from = p[0]
    for (let i = 1; i < p.length - 1; i++) {
      const a0 = p[i].distanceTo(p[i - 1]), b0 = p[i].distanceTo(p[i + 1]), r = Math.min(bend, a0 / 2, b0 / 2), a = p[i].clone().lerp(p[i - 1], r / a0), b = p[i].clone().lerp(p[i + 1], r / b0)
      path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, p[i], b)); from = b
    }
    path.add(new THREE.LineCurve3(from, p[p.length - 1])); return path
  }
  // a small screen: `draw` is called again only when its words change
  const face = (w, h, x, y, z, to, draw) => {
    const k = 220, c = document.createElement('canvas'), g = c.getContext('2d'), t = new THREE.CanvasTexture(c); c.width = w * k; c.height = h * k; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }), x, y, z, to); m.castShadow = m.receiveShadow = false
    let last = null
    const text = (s, px, py, size, color, align = 'center') => { g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.font = `500 ${size * k}px Geist, sans-serif`; g.fillText(s, px * k, py * k) }
    const fill = (px, py, pw, ph, color) => { g.fillStyle = color; g.fillRect(px * k, py * k, pw * k, ph * k) }
    return (key, ...args) => { if (key === last) return; last = key; draw({ g, k, text, fill }, ...args); t.needsUpdate = true }
  }

  // —— the sky behind, the earth around the basement
  const sky = new THREE.MeshBasicMaterial({ color: '#a9cfea' }), sunSkin = new THREE.MeshBasicMaterial({ color: '#ffcf33' }), cloudSkin = new THREE.MeshBasicMaterial({ color: '#f4f6f8' })
  add(new THREE.PlaneGeometry(9.3, 5.25), sky, 0, 1.55, -2.15).receiveShadow = false
  const sun = add(new THREE.CircleGeometry(0.34, 48), sunSkin, 0, 0, -2.1); sun.castShadow = false
  for (const [x, y, s] of [[-3.9, 3.35, 1], [3.55, 3.5, 1.15]]) for (const [a, b, r] of [[-0.3, -0.03, 0.15], [0, 0.04, 0.23], [0.3, -0.03, 0.16]]) add(new THREE.CircleGeometry(r * s, 32), cloudSkin, x + a * s, y + b * s, -2.05).castShadow = false
  const earth = mat('#a08a72', { rough: 1 }), grass = mat('#8fb573', { rough: 1 })
  for (const s of [-1, 1]) { const a = s * (R + 0.15), b = s * 4.65; slab(Math.min(a, b), Math.max(a, b), B0 - 0.3, F0 - 0.14, -2.15, s > 0 ? -0.77 : NEAR - 0.1, earth); slab(Math.min(a, b), Math.max(a, b), F0 - 0.14, F0 - 0.04, -2.15, s > 0 ? -0.77 : NEAR - 0.1, grass) }
  slab(-4.65, 4.65, B0 - 0.42, B0 - 0.14, -2.15, NEAR - 0.1, earth)

  // —— the building
  const paint = mat('#f3ecdf', { rough: 0.9 }), loft = mat('#dfe3e7', { rough: 0.9 }), night = mat('#dfe3e7', { rough: 0.9 })
  slab(L - 0.15, R + 0.15, B0 - 0.14, B0, BACK - 0.12, NEAR, stone)
  slab(L - 0.15, R + 0.15, B1, F0 - 0.05, BACK - 0.12, NEAR, stone).castShadow = false; slab(L, MID, F0 - 0.05, F0, BACK, NEAR - 0.02, wood); slab(MID, R, F0 - 0.05, F0, BACK, NEAR - 0.02, mat('#aeb6be', { rough: 0.8 }))
  slab(L - 0.15, R + 0.15, F1, ROOF, BACK - 0.12, NEAR, stone).castShadow = false
  for (const s of [-1, 1]) slab(s > 0 ? R : L - 0.15, s > 0 ? R + 0.15 : L, B0, ROOF + 0.16, BACK - 0.12, s > 0 ? -0.75 : NEAR - 0.02, plaster).castShadow = false
  slab(L, R, B0, B1, BACK - 0.12, BACK, loft); slab(MID + 0.06, R, F0, F1, BACK - 0.12, BACK, night)
  slab(MID - 0.06, MID + 0.06, F0, F1, BACK, -0.5, plaster)
  const W = { x0: -0.55, x1: 0.75, y0: -0.05, y1: 1.1 } // the window: a hole in the wall, the sky behind it
  slab(L, W.x0, F0, F1, BACK - 0.12, BACK, paint, group, 0.001); slab(W.x1, MID, F0, F1, BACK - 0.12, BACK, paint, group, 0.001); slab(W.x0, W.x1, F0, W.y0, BACK - 0.12, BACK, paint, group, 0.001); slab(W.x0, W.x1, W.y1, F1, BACK - 0.12, BACK, paint, group, 0.001)
  for (const [a, b, c, d] of [[W.x0 - 0.06, W.x0 + 0.03, W.y0, W.y1], [W.x1 - 0.03, W.x1 + 0.06, W.y0, W.y1], [W.x0 - 0.06, W.x1 + 0.06, W.y1 - 0.03, W.y1 + 0.06], [W.x0 - 0.1, W.x1 + 0.1, W.y0 - 0.07, W.y0 + 0.02], [0.08, 0.12, W.y0, W.y1]]) slab(a, b, c, d, BACK - 0.1, BACK + 0.08, white, group, 0.01)

  // —— someone: sitting, looking to -x
  const limb = (to, a, b, r, m) => { const p = V(...a), q = V(...b), l = add(new THREE.CapsuleGeometry(r, p.distanceTo(q), 6, 16), m, 0, 0, 0, to); l.position.copy(p).lerp(q, 0.5); l.quaternion.setFromUnitVectors(V(0, 1, 0), q.sub(p).normalize()) }
  const pants = mat('#4b5564', { rough: 0.9 }), flesh = mat('#e5b999', { rough: 0.7 })
  const someone = (x, y, z, turn, cloth, hair) => {
    const g = part(x, y, z), who = part(0, 0, 0, g); g.rotation.y = turn; g.scale.setScalar(1.12)
    limb(who, [0.02, 0.72, 0], [-0.05, 1.1, 0], 0.17, cloth); limb(who, [-0.05, 1.18, -0.1], [-0.05, 1.18, 0.1], 0.1, cloth); limb(who, [-0.06, 1.28, 0], [-0.08, 1.36, 0], 0.06, flesh)
    add(new THREE.SphereGeometry(0.155, 28, 20), flesh, -0.1, 1.5, 0, who).scale.y = 1.15
    const cap = add(new THREE.SphereGeometry(0.168, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, -0.075, 1.52, 0, who); cap.rotation.z = -0.5; cap.scale.y = 1.12
    for (const s of [-0.12, 0.12]) { limb(who, [0, 0.62, s], [-0.48, 0.64, s], 0.085, pants); limb(who, [-0.48, 0.62, s], [-0.5, 0.12, s], 0.07, pants); limb(who, [-0.5, 0.06, s], [-0.64, 0.05, s], 0.055, dark); limb(who, [-0.05, 1.16, s * 1.7], [-0.2, 0.93, s * 1.8], 0.055, cloth); limb(who, [-0.2, 0.93, s * 1.8], [-0.6, 1.0, s * 1.1], 0.045, flesh) }
    slab(-0.28, 0.3, 0.45, 0.53, -0.28, 0.28, dark, g, 0.03); const rest = slab(-0.03, 0.03, 0, 0.6, -0.24, 0.24, dark, g, 0.025); rest.position.set(0.3, 0.98, -0.24); rest.rotation.z = -0.1
    rod('y', 0.035, 0.4, steel, 0, 0.27, 0, g, 12); rod('y', 0.24, 0.04, steel, 0, 0.05, 0, g, 24)
    return { g, who }
  }
  const worker = someone(-2.0, F0, -0.55, 0, mat('#6f8f86', { rough: 0.85 }), mat('#4a3527', { rough: 0.9 }))
  const wool = mat('#8b4a78', { rough: 1 }), warm = part(0, 0, 0, worker.who) // a hat and a scarf, as long as it is cold
  const hat = add(new THREE.SphereGeometry(0.185, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), wool, -0.09, 1.53, 0, warm); hat.scale.y = 1.15; add(new THREE.TorusGeometry(0.172, 0.035, 10, 32).rotateX(Math.PI / 2), cream, -0.09, 1.545, 0, warm); add(new THREE.SphereGeometry(0.06, 16, 12), cream, -0.09, 1.78, 0, warm)
  add(new THREE.TorusGeometry(0.115, 0.055, 10, 28).rotateX(Math.PI / 2), wool, -0.06, 1.3, 0, warm); limb(warm, [-0.2, 1.24, 0.1], [-0.25, 0.95, 0.12], 0.045, wool)
  const desk = (x0, x1, z0, z1) => { slab(x0, x1, F0 + 0.98, F0 + 1.05, z0, z1, wood); for (const x of [x0 + 0.06, x1 - 0.06]) slab(x - 0.03, x + 0.03, F0, F0 + 0.98, z0 + 0.05, z1 - 0.05, steel) }
  desk(-3.65, -2.45, -1.0, -0.1); slab(-2.95, -2.6, F0 + 1.05, F0 + 1.07, -0.75, -0.35, zinc); const lid = slab(-0.012, 0.012, 0, 0.36, -0.2, 0.2, dark); lid.position.set(-2.97, F0 + 1.24, -0.75); lid.rotation.z = 0.25

  // —— the heating: boiler, pump, valve, radiator, one pipe out and one back
  const HY = -2.35, HZ = -0.75, LOW = -3.12, UPX = -0.35, DOWN = 0.82 // height of the supply, its plane, height of the return, the two risers
  slab(-3.95, -2.95, B0 + 0.1, -2.0, -1.25, -0.3, white, group, 0.06); slab(-3.9, -3.0, B0, B0 + 0.1, -1.2, -0.35, dark); rod('y', 0.14, B1 + 2.0, zinc, -3.65, (B1 - 2.0) / 2, -0.95)
  slab(-3.78, -3.12, -3.1, -2.45, -0.3, -0.27, dark, group, 0.01); slab(-3.72, -3.18, -2.3, -2.12, -0.3, -0.27, zinc, group, 0.01)
  const fire = new THREE.MeshBasicMaterial({ color: '#ff9a2e' }), heart = new THREE.MeshBasicMaterial({ color: '#ffe08a' }), flames = [-3.63, -3.45, -3.27].map((x) => { const g = part(x, -3.05, -0.24); for (const [m, s] of [[fire, 1], [heart, 0.55]]) { const f = add(new THREE.LatheGeometry([[0, 0], [0.085, 0.06], [0.1, 0.15], [0.06, 0.29], [0, 0.48]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 20), m, 0, 0, s < 1 ? 0.07 : 0, g); f.castShadow = false } return g })
  const supply = route([[-2.95, HY, HZ], [UPX, HY, HZ], [UPX, -0.42, HZ - 0.35], [-0.2, -0.42, HZ - 0.5]]), back = route([[0.6, -0.85, HZ - 0.5], [DOWN, -0.85, HZ - 0.5], [DOWN, LOW, HZ], [-2.95, LOW, HZ]])
  const bodies = [supply, back].map((path) => { const n = Math.ceil(path.getLength() * 12), w = new THREE.MeshStandardMaterial({ roughness: 0.35, transparent: true, opacity: 0.5 }); w.depthWrite = false; const a = add(new THREE.TubeGeometry(path, n, 0.085, 16), w), g = add(new THREE.TubeGeometry(path, n, 0.11, 16), glass); a.castShadow = g.castShadow = false; a.renderOrder = 1; g.renderOrder = 2; return w })
  const drops = many(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.25 }), DROPS); drops.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 3), 3)
  const sample = (path) => { const n = Math.ceil(path.getLength() / 0.04); return path.getSpacedPoints(n) }, water = [...sample(supply), ...sample(back)], half = sample(supply).length
  const radiator = mat('#dfe2e6', { rough: 0.45 }); for (let i = 0; i < 9; i++) slab(-0.28 + i * 0.115, -0.19 + i * 0.115, -0.94, -0.3, HZ - 0.62, HZ - 0.44, radiator, group, 0.035)
  rod('x', 0.03, 0.95, radiator, 0.2, -0.42, HZ - 0.53); rod('x', 0.03, 0.95, radiator, 0.2, -0.85, HZ - 0.53)
  const pump = part(-2.35, HY, HZ + 0.02); rod('z', 0.27, 0.3, steel, 0, 0, 0, pump, 40); rod('z', 0.2, 0.34, zinc, 0, 0, 0.02, pump, 40); const wheel = part(0, 0, 0.2, pump); for (let i = 0; i < 3; i++) { const b = slab(-0.16, 0.16, -0.025, 0.025, 0, 0.02, dark, wheel, 0.008); b.rotation.z = i * Math.PI / 3 }
  const valve = part(-1.35, HY, HZ); add(new THREE.SphereGeometry(0.2, 28, 20), brass, 0, 0, 0, valve).scale.set(1.1, 1, 1); for (const x of [-0.27, 0.27]) rod('x', 0.17, 0.12, brass, x, 0, 0, valve, 6)
  rod('y', 0.06, 0.3, steel, 0, 0.28, 0, valve, 16); slab(-0.4, 0.4, 0.36, 0.86, -0.25, 0.22, act, valve, 0.06)
  const gauge = face(0.64, 0.34, 0, 0.61, 0.235, valve, ({ fill, text }, words, on) => { fill(0, 0, 1, 1, '#ffffff'); text(words, 0.32, 0.18, 0.2, on ? '#b35c00' : '#5d636b') })

  // —— the two sensors, on the office wall, each with its figure
  const probe = (x, y) => { const g = part(x, y, BACK); slab(-0.34, 0.34, -0.3, 0.3, 0, 0.12, sense, g, 0.06); return g }
  const sonda = probe(-1.2, 0.35), co2 = probe(-3.1, 0.95)
  const small = (g, unit) => face(0.54, 0.44, 0, 0, 0.13, g, ({ fill, text }, words, on) => { fill(0, 0, 1, 1, '#ffffff'); text(words, 0.27, 0.17, 0.23, on ? '#15784a' : '#5d636b'); text(unit, 0.27, 0.355, 0.11, '#5d636b') })
  const reading = small(sonda, '°C'), stale = small(co2, 'CO₂')

  // —— the air handling unit on the roof, its side off: louvre, filter, coil, fan, and the duct down to the office
  const U0 = -3.7, U1 = 0.35, UB = 1.95, UT = 3.05, UZ = -1.25, skin = mat('#aeb5bd', { metal: 0.5, rough: 0.4 }), lining = mat('#e9ecef', { rough: 0.85 })
  slab(U0, U1, UT, UT + 0.07, UZ, 0.05, skin).castShadow = false; slab(U0, U1, UB - 0.07, UB, UZ, 0.05, skin); slab(U0, U1, UB, UT, UZ - 0.05, UZ, lining); slab(U1 - 0.06, U1, UB, UT, UZ, 0.05, skin)
  for (const x of [U0 + 0.2, -1.7, U1 - 0.2]) slab(x - 0.06, x + 0.06, ROOF, UB - 0.07, UZ + 0.1, -0.05, dark)
  placed(new THREE.BoxGeometry(0.26, 0.025, 1.2).rotateZ(-0.5), zinc, Array.from({ length: 6 }, (_, i) => [U0 + 0.05, UB + 0.13 + i * 0.17, (UZ + 0.05) / 2]))
  const pleat = []; for (let i = 0; i <= 12; i++) pleat.push([-2.95 + (i % 2 ? 0.09 : -0.09), UB + 0.06 + i * (UT - UB - 0.12) / 12]); const zig = new THREE.Shape(); pleat.concat(pleat.map(([x, y]) => [x + 0.025, y]).reverse()).forEach(([x, y], i) => zig[i ? 'lineTo' : 'moveTo'](x, y)); add(new THREE.ExtrudeGeometry(zig, { depth: 1.2, bevelEnabled: false }), cream, 0, 0, UZ)
  placed(new THREE.BoxGeometry(0.3, UT - UB - 0.1, 0.014), zinc, Array.from({ length: 26 }, (_, i) => [-2.15, (UB + UT) / 2, UZ + 0.05 + i * 0.045]))
  const FX = -0.85, FY = 2.5, turbine = part(FX, FY, 0), blades = many(new THREE.BoxGeometry(0.14, 0.03, 0.9), act, 20, turbine), m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4()
  for (let i = 0; i < 20; i++) blades.setMatrixAt(i, m4.makeRotationZ(i * Math.PI / 10).multiply(m5.makeTranslation(0.33, 0, -0.5)).multiply(m5.makeRotationZ(0.7)))
  add(new THREE.TorusGeometry(0.39, 0.025, 10, 48), act, 0, 0, -0.04, turbine); rod('z', 0.42, 0.03, act, 0, 0, -0.95, turbine, 48); rod('z', 0.15, 0.5, dark, 0, 0, -0.3, turbine); for (let i = 0; i < 3; i++) { const b = slab(-0.38, 0.38, -0.018, 0.018, -0.08, -0.05, act, turbine, 0.006); b.rotation.z = i * Math.PI / 3 }
  const scroll = add(new THREE.TorusGeometry(0.47, 0.03, 8, 48, Math.PI * 1.55), zinc, FX, FY, -0.1); scroll.rotation.z = Math.PI * 0.45
  slab(-0.35, 0.15, ROOF, UB - 0.07, -1.1, -0.2, skin); slab(-0.45, 0.25, F1 - 0.07, F1, -1.15, -0.15, white); placed(new THREE.BoxGeometry(0.02, 0.05, 0.9), dark, Array.from({ length: 5 }, (_, i) => [-0.34 + i * 0.12, F1 - 0.08, -0.65]))
  const wind = many(new THREE.CapsuleGeometry(0.018, 0.17, 4, 8), mat('#6fa9c9', { rough: 0.5 }), AIR), lanes = Array.from({ length: 8 }, (_, i) => { const a = rnd(i, 0.618), z = -1.05 + 0.9 * rnd(i, 0.7549), y = UB + 0.15 + a * 0.8, x = -0.3 + 0.4 * a; return sample(new THREE.CatmullRomCurve3([[-4.35, y], [-3.6, y], [-2.1, y], [-1.4, FY + (y - FY) * 0.6], [-0.85, FY + 0.42], [-0.3, 2.45], [x, 1.95], [x, 1.4], [x - 0.5 - a, 1.05], [x - 1.2 - 2 * a, 0.95]].map(([p, q]) => V(p, q, z)), false, 'centripetal')) })
  // stale air: more and more specks in the office
  const dust = many(new THREE.SphereGeometry(0.026, 8, 6), mat('#857a70', { rough: 1 }), DUST), specks = Array.from({ length: DUST * 2 }, (_, i) => [L + 0.2 + (MID - L - 0.5) * rnd(i, 0.618034), F0 + 0.9 + 1.5 * rnd(i, 0.7548777), BACK + 0.25 + 1.5 * rnd(i, 0.569840)]).filter(([x, y]) => [sonda, co2].every(({ position: q }) => Math.abs(x - q.x + 0.1) > 0.55 || Math.abs(y - q.y) > 0.45)) // none in front of a figure

  // —— a panel: door open, breakers on their rail, the controller with what it reads in green and what it orders in orange
  const panel = (x, y) => {
    const g = part(x, y, BACK), box = mat('#cfd4d9', { metal: 0.2, rough: 0.5 }), inside = mat('#f1f3f5', { rough: 0.8 })
    slab(-0.8, 0.8, -0.62, 0.62, 0, 0.05, inside, g); for (const [a, b, c, d] of [[-0.8, -0.75, -0.62, 0.62], [0.75, 0.8, -0.62, 0.62], [-0.8, 0.8, 0.57, 0.62], [-0.8, 0.8, -0.62, -0.57]]) slab(a, b, c, d, 0, 0.34, box, g, 0.01)
    const door = part(0.8, 0, 0.34, g); door.rotation.y = -1.9; slab(-1.5, 0, -0.62, 0.62, 0, 0.04, box, door, 0.01); door.scale.x = 0.55
    slab(-0.66, 0.66, 0.34, 0.38, 0.05, 0.09, steel, g, 0.005); placed(block(0.1, 0.24, 0.14, 0.012), white, Array.from({ length: 9 }, (_, i) => [-0.52 + i * 0.13, 0.36, 0.08]), g); placed(new THREE.BoxGeometry(0.04, 0.08, 0.03), dark, Array.from({ length: 9 }, (_, i) => [-0.52 + i * 0.13, 0.37, 0.235]), g)
    const ctl = part(0, -0.16, 0.06, g); slab(-0.68, 0.68, -0.33, 0.33, 0, 0.17, dark, ctl, 0.03)
    const show = face(1.24, 0.52, 0, 0, 0.18, ctl, ({ fill, text }, a, b) => { fill(0, 0, 2, 1, '#20242a'); fill(0.02, 0.02, 0.59, 0.48, '#22a065'); fill(0.63, 0.02, 0.59, 0.48, b && b !== 'parado' ? '#f2961d' : '#4a4f57'); text(a, 0.315, 0.27, 0.25, '#ffffff'); text(b || '–', 0.925, 0.27, b.length > 4 ? 0.15 : 0.23, '#ffffff') })
    return { g, ctl, show }
  }
  const heat = panel(2.45, -2.3), fresh = panel(2.45, 2.42)
  slab(1.95, 2.05, ROOF, 1.84, BACK + 0.05, BACK + 0.2, steel); slab(2.85, 2.95, ROOF, 1.84, BACK + 0.05, BACK + 0.2, steel)

  // —— the control room: server, wall screen, someone at the desk
  const server = part(2.1, F0, -1.05); slab(-0.27, 0.27, 0.04, 1.05, -0.35, 0.3, dark, server, 0.03); for (let i = 0; i < 5; i++) slab(-0.22, 0.22, 0.14 + i * 0.18, 0.27 + i * 0.18, 0.3, 0.32, steel, server, 0.01)
  const lamp = new THREE.MeshBasicMaterial({ color: '#555' }), lamps = placed(new THREE.SphereGeometry(0.03, 12, 8), lamp, Array.from({ length: 5 }, (_, i) => [0.15, 0.205 + i * 0.18, 0.33]), server); lamps.castShadow = false
  slab(1.72, 4.02, 0.3, 1.42, BACK, BACK + 0.09, dark, group, 0.03)
  const screen = face(2.2, 1.02, 2.87, 0.86, BACK + 0.1, group, ({ fill, text }, on, sp, t, u) => {
    fill(0, 0, 3, 2, on < 0 ? '#2b2f35' : on ? '#ffffff' : '#9aa0a8'); if (on < 0) return
    fill(0, 0, 3, 0.2, on ? '#1d5fbf' : '#6b727b'); text(on ? 'Supervisión' : 'Sin conexión', 0.08, 0.11, 0.14, '#ffffff', 'left')
    const ink = on ? '#1c1f24' : '#4b5159', row = (name, value, y, size, color) => { text(name, 0.08, y, 0.17, ink, 'left'); text(value, 1.36, y, size, color, 'right') }
    row('Consigna', `${sp}°`, 0.36, 0.27, on ? '#1d5fbf' : ink); row('Sala', `${t}°`, 0.63, 0.24, ink); row('Válvula', `${u} %`, 0.88, 0.22, ink)
  })
  desk(2.68, 3.98, -1.35, -0.75); slab(3.3, 3.8, F0 + 1.05, F0 + 1.08, -1.05, -0.88, dark)
  const operator = someone(3.62, F0, -0.1, -Math.PI / 2, mat('#5c7391', { rough: 0.85 }), mat('#2f2a28', { rough: 0.9 }))

  // —— the wires. One per measure and per order; the network is one cable that all share.
  const beadSkin = { g: mat('#22a065', { rough: 0.3, glow: 0.5 }), o: mat('#f2961d', { rough: 0.3, glow: 0.5 }) }
  const wire = (pts, material, kind) => { const path = route(pts), m = add(new THREE.TubeGeometry(path, Math.ceil(path.getLength() * 14), kind ? 0.032 : 0.05, 8), material), p = sample(path), beads = kind && many(new THREE.SphereGeometry(0.075, 14, 10), beadSkin[kind], Math.ceil(p.length / 32)); return { m, p, beads } }
  const reads = wire([[-1.2, 0.05, WIRE], [-1.2, -1.15, WIRE], [-1.2, -1.5, WIRE], [2.55, -1.5, WIRE], [2.55, -1.75, WIRE]], sense, 'g')
  const orders = wire([[2.1, -1.75, WIRE], [2.1, -1.66, WIRE], [-0.75, -1.66, WIRE], [-0.75, -1.72, HZ], [-0.95, -1.72, HZ]], act, 'o')
  const smells = wire([[-3.1, 1.25, WIRE], [-3.1, 1.8, WIRE], [1.0, 1.8, WIRE], [1.0, 2.2, WIRE], [1.7, 2.2, WIRE]], sense, 'g')
  const blows = wire([[1.7, 2.65, WIRE], [0.75, 2.65, WIRE], [0.75, 2.5, -0.5], [0.33, 2.5, -0.5]], act, 'o')
  const TAP = -0.55, trunkUp = wire([[1.4, TAP, WIRE], [1.4, 1.58, WIRE], [1.4, 1.74, WIRE + 0.2], [2.45, 1.74, WIRE + 0.2], [2.45, 1.84, WIRE + 0.1]], net), trunkDown = wire([[1.4, TAP, WIRE], [1.4, -1.34, WIRE], [2.9, -1.34, WIRE], [2.9, -1.75, WIRE]], net)
  const box = rod('z', 0.1, 0.12, net, 1.4, TAP, WIRE + 0.02, group, 24)
  const plug = part(0, 0, 0), tap = wire([[1.62, TAP, WIRE + 0.06], [1.85, TAP, WIRE + 0.06]], net); plug.add(tap.m); slab(1.5, 1.66, TAP - 0.08, TAP + 0.08, WIRE - 0.02, WIRE + 0.14, net, plug)
  // pulled out, the same cable hangs from the server with its plug in the air
  const loose = part(0, 0, 0); add(new THREE.TubeGeometry(route([[1.85, TAP, WIRE + 0.1], [1.72, TAP, WIRE + 0.3], [1.68, TAP - 0.28, WIRE + 0.4]]), 24, 0.05, 8), net, 0, 0, 0, loose); slab(1.59, 1.77, TAP - 0.46, TAP - 0.26, WIRE + 0.32, WIRE + 0.48, dark, loose); slab(1.63, 1.73, TAP - 0.52, TAP - 0.46, WIRE + 0.36, WIRE + 0.44, zinc, loose, 0.005)
  const link = wire([[2.1, 0.0, WIRE], [2.1, 0.35, WIRE]], net)
  // a message is an envelope: a packet with an address, not a current in its own wire
  const sheet = document.createElement('canvas'); sheet.width = 96; sheet.height = 64; { const g = sheet.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 96, 64); g.strokeStyle = '#1d5fbf'; g.lineWidth = 9; g.strokeRect(3, 3, 90, 58); g.beginPath(); g.moveTo(4, 6); g.lineTo(48, 40); g.lineTo(92, 6); g.stroke() }
  const paper = new THREE.CanvasTexture(sheet); paper.colorSpace = THREE.SRGBColorSpace
  const mail = many(new THREE.BoxGeometry(0.34, 0.23, 0.03), new THREE.MeshBasicMaterial({ map: paper }), 8), legs = [trunkUp.p, trunkDown.p]

  // a new setpoint on its way: a letter with its figure as far as the controller, then the order along its wire
  const letter = part(0, 0, 0); slab(-0.3, 0.3, -0.2, 0.2, 0, 0.04, net, letter, 0.015); const wrote = face(0.52, 0.32, 0, 0, 0.045, letter, ({ fill, text }, words) => { fill(0, 0, 1, 1, '#ffffff'); text(words, 0.27, 0.17, 0.24, '#1d5fbf') })
  const down = sample(route([[2.1, 0.5, WIRE], [2.1, TAP, WIRE], [1.4, TAP, WIRE], [1.4, -1.34, WIRE], [2.9, -1.34, WIRE], [2.9, -1.75, WIRE]])), pulse = add(new THREE.SphereGeometry(0.14, 20, 14), beadSkin.o); pulse.castShadow = false
  const T1 = 1, T2 = 1.6, asked = {}, obeyed = {}; let trip = -1, known = null, done = null // seconds to reach the controller, then the valve; what each of them applies

  // —— moving
  const SKY = [[7, '#e9b893'], [7.6, '#f0d9bf'], [8, '#cfe2ee'], [9, '#a9cfea'], [16, '#a9cfea'], [18, '#e59a6b'], [19, '#565f92']].map(([h, c]) => [h, C(c)]), c = C('#fff'), up = V(0, 1, 0), dir = V(0, 0), COLD = C('#dfe6ec'), COSY = C('#f8e6cb'), PALE = C('#dfe2e6'), SPENT = C('#a98a8c'), OFF = C('#8b9099')
  const hide = (m, i) => { o.position.set(0, 0, 0); o.scale.setScalar(0.0001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); o.scale.setScalar(1) }
  const spot = (p, t, out) => { const k = clamp(t) * (p.length - 1.001), j = Math.floor(k); return out.copy(p[j]).lerp(p[j + 1], k - j) }
  let clock = 0.35, roll = 0
  const run = (w, on) => { w.m.visible = on > 0.02; w.beads.visible = on > 0.5; if (w.beads.visible) { for (let i = 0; i < w.beads.count; i++) { spot(w.p, (i / w.beads.count + clock * 0.9 / (w.p.length * 0.04)) % 1, o.position); o.updateMatrix(); w.beads.setMatrixAt(i, o.matrix) } w.beads.instanceMatrix.needsUpdate = true } }

  return {
    group,
    tags: {
      room: [-1.6, 1.6, 0.2], sonda: [-0.85, 1.03, 0], co2: [-3.0, 1.6, 0], valve: [-1.35, -2.85, 0], fan: [-0.9, 3.35, 0], ctl1: [2.45, -3.2, 0], ctl2: [2.45, 3.3, 0], sup: [3.0, 1.72, 0], cut: [1.9, -1.2, 0.2],
    },
    update: (dt, p) => {
      clock += dt
      const { h = 7, sp = 21, held = 21, field = 0, ctl = 0, obey = 0, air = 0, boss = 0, wired = 1 } = p, linked = wired > 0.5
      if (!linked || boss < 0.5 || dt === 0 || known === null) { trip = -1; known = done = linked ? sp : held }
      else if (trip < 0) { if (Math.abs(sp - done) > 0.02) trip = 0 }
      else { trip += dt; if (trip > T1) known = sp; if (trip > T2) { done += (sp - done) * Math.min(1, dt * 12); if (Math.abs(sp - done) < 0.01) trip = -1 } }
      Object.assign(asked, p).sp = asked.held = known; Object.assign(obeyed, p).sp = obeyed.held = done
      const s = building(obeyed), u = s.valve / 100, told = Math.round(building(asked).valve)
      letter.visible = trip >= 0 && trip < T1; if (letter.visible) { spot(down, trip / T1, letter.position); letter.position.z += 0.16; wrote(Math.round(sp), `${Math.round(sp)}°`) }
      pulse.visible = trip >= T1 && trip < T2; if (pulse.visible) spot(orders.p, (trip - T1) / (T2 - T1), pulse.position)
      // the hour
      let i = 1; while (i < SKY.length - 1 && SKY[i][0] < h) i++
      sky.color.copy(SKY[i - 1][1]).lerp(SKY[i][1], clamp((h - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0])))
      const day = (h - 7) / 12; sun.position.set(-4.1 + 8.2 * day, 1.25 + 2.45 * Math.sin(Math.PI * day), -2.1); sunSkin.color.set('#ffcf33').lerp(c.set('#f4733a'), clamp(1 - Math.sin(Math.PI * day) * 2.2)); cloudSkin.color.set('#ffffff').lerp(sky.color, 0.35)
      // the room and its worker
      paint.color.copy(COLD).lerp(COSY, clamp((s.room - 16.5) / 4)); warm.visible = s.room < 18.8; worker.who.position.x = s.room < 18 ? Math.sin(clock * 38) * 0.008 : 0
      for (let k = 0; k < DUST; k++) { if (k > (s.co2 - 380) / 15) { hide(dust, k); continue } const q = specks[k]; o.position.set(q[0] + 0.05 * Math.sin(clock * 0.7 + k), q[1] + 0.06 * Math.sin(clock * 0.5 + k * 2), q[2]); o.updateMatrix(); dust.setMatrixAt(k, o.matrix) } dust.instanceMatrix.needsUpdate = true
      // the water: nothing moves when the valve is shut
      const flow = clamp(u * 12); roll += dt * u
      bodies[0].color.copy(OFF).lerp(RED, flow); bodies[1].color.copy(OFF).lerp(SPENT, flow); radiator.color.copy(PALE).lerp(RED, flow * (0.25 + 0.6 * u))
      for (let k = 0; k < DROPS; k++) { const t = (k / DROPS + roll * 0.16) % 1, a = rnd(k, 0.618) * 6.28; spot(water, t, o.position); if (k % 20 >= 2 + 18 * Math.sqrt(u) || u < 0.005) { hide(drops, k); continue } o.position.y += Math.cos(a) * 0.035; o.position.z += Math.sin(a) * 0.035; o.updateMatrix(); drops.setMatrixAt(k, o.matrix); drops.setColorAt(k, c.copy(RED).lerp(SPENT, t * water.length > half ? 1 : 0)) } drops.instanceMatrix.needsUpdate = drops.instanceColor.needsUpdate = true
      wheel.rotation.z -= dt * (u > 0.005 ? 6 : 0); flames.forEach((f, k) => { f.visible = u > 0.005; f.scale.y = (0.45 + 0.75 * u) * (1 + 0.12 * Math.sin(clock * 9 + k * 2)) })
      // the fan and its air
      turbine.rotation.z -= dt * s.fan * 7; wind.visible = s.fan > 0.05
      if (wind.visible) { for (let k = 0; k < AIR; k++) { const q = lanes[k % 8], t = (k / AIR + clock * 0.16 * s.fan) % 1; spot(q, t, o.position); spot(q, Math.min(1, t + 0.02), dir).sub(o.position); if (dir.lengthSq() > 1e-8) o.quaternion.setFromUnitVectors(up, dir.normalize()); o.scale.setScalar(clamp((1 - t) * 6) * clamp(t * 12) + 0.001); o.updateMatrix(); wind.setMatrixAt(k, o.matrix) } o.quaternion.identity(); o.scale.setScalar(1); wind.instanceMatrix.needsUpdate = true }
      // the levels light up
      sense.color.copy(GREY).lerp(GREEN, field); act.color.copy(GREY).lerp(ORANGE, field); net.color.copy(linked ? BLUE : DEAD)
      const words = { t: `${Math.round(s.room)}`, u: `${Math.round(s.valve)}`, co2: `${Math.round(s.co2 / 10) * 10}` }, live = field > 0.5
      reading(words.t + live, words.t, live); stale(words.co2 + live, words.co2, live); gauge(words.u + live, `${words.u} %`, live)
      heat.ctl.visible = ctl > 0.02; heat.ctl.scale.setScalar(Math.max(0.02, ctl)); heat.show(`${words.t}/${told}/${obey > 0.5}`, `${words.t}°`, obey > 0.5 ? `${told} %` : '')
      fresh.ctl.visible = air > 0.02; fresh.ctl.scale.setScalar(Math.max(0.02, air)); fresh.show(words.co2 + (s.fan > 0.05), words.co2, s.fan > 0.05 ? 'marcha' : 'parado')
      run(reads, ctl); run(orders, obey); run(smells, air); run(blows, air)
      // the management level
      const there = boss > 0.5; operator.g.visible = there; night.color.set(there ? '#eef3f8' : '#b9bec5'); lamp.color.set(!there ? '#555555' : linked ? '#35c46a' : '#d9302f')
      const typed = Math.round(sp)
      screen(there ? `${linked}${typed}/${s.seen.room}/${s.seen.valve}` : 'off', there ? (linked ? 1 : 0) : -1, typed, s.seen.room, s.seen.valve)
      for (const w of [trunkUp, trunkDown, tap, link]) w.m.visible = there; box.visible = there; plug.visible = there && linked; loose.visible = there && !linked
      mail.visible = there && linked
      if (mail.visible) { for (let k = 0; k < 8; k++) { const down = k & 2, t = ((k >> 2) * 0.5 + (down ? 0.25 : 0) + clock * 0.17) % 1; spot(legs[k & 1], down ? t : 1 - t, o.position); o.position.z += 0.1; o.scale.setScalar(clamp(Math.min(t, 1 - t) * 10) + 0.001); o.updateMatrix(); mail.setMatrixAt(k, o.matrix) } o.scale.setScalar(1); mail.instanceMatrix.needsUpdate = true }
    },
  }
}
