// The command chain of lesson 0020 on its mounting plate, the contactor lying on its back, cover off and front wall cut away. y is up: the moving part goes down to close.
// Parts after figure 2 of the ABB article cited in the lesson: fixed core and its coil, moving core, spring, and for each pole one moving bridge over two fixed contacts.
// Simplified: proportions are chosen to show the gaps; the move takes half a second instead of about 10 ms; the auxiliary contact closes at the same instant as the poles;
// the bridge stays level on the obstacle (a real one would lean); no arc, no bounce; the thermal overload relay and the breakers are not drawn.
export const view = { az: 0.42, el: 0.38, size: [9.3, 6.9], target: [-0.12, 1.72, 1.2] }
const TRAVEL = 7, CLOSE = 5, OPEN = 0.5, PRESS = OPEN * (TRAVEL - CLOSE) / TRAVEL // mm of travel, mm where the contacts touch, and the same in units of the model
const PAD = 3.08 // top of the fixed contacts
const ROWS = [-1.38, -0.46, 0.46, 1.38] // three poles, then the auxiliary contact in front

export const build = ({ THREE, mat, mesh, block, tube }) => {
  const group = new THREE.Group(), v = (x, y, z) => new THREE.Vector3(x, y, z)
  const shell = mat('#d3d6db', { rough: 0.6 }), pale = mat('#e6e8eb', { rough: 0.7 }), dark = mat('#3d4046', { rough: 0.5 }), plate = mat('#dcdee2', { rough: 0.85 })
  const steel = mat('#8d929b', { metal: 0.7, rough: 0.35 }), iron = mat('#565c68', { metal: 0.5, rough: 0.4 }), copper = mat('#c47a45', { metal: 0.75, rough: 0.3 }), silver = mat('#eceef0', { metal: 0.6, rough: 0.25 })
  const orange = mat('#e8641f', { rough: 0.4 }), field = mat('#7c3aed', { rough: 0.4, glow: 0.35 })
  const C24 = '#1d5fbf', C230 = '#b7791f', C400 = '#c4242a', BACK = '#2e7d32'
  const add = (...parts) => { group.add(...parts); return parts[0] }
  const box = (w, h, d, skin, x, y, z, soft) => mesh(block(w, h, d, soft), skin, x, y, z - d / 2) // centred on x, y, z
  const rod = (r, h, skin, x, y, z, sides = 24) => mesh(new THREE.CylinderGeometry(r, r, h, sides), skin, x, y, z)
  const sheet = (pts, depth, soft = 0) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: soft > 0, bevelSize: soft, bevelThickness: soft, bevelSegments: 2 }) }
  const many = (geometry, skin, places) => { const m = new THREE.InstancedMesh(geometry, skin, places.length), t = new THREE.Matrix4(); places.forEach((p, i) => m.setMatrixAt(i, t.makeTranslation(...p))); m.castShadow = m.receiveShadow = true; return m }
  const spring = (r, h, turns, wire, skin) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: turns * 12 + 1 }, (_, i) => v(r * Math.cos(i * Math.PI / 6), h * i / turns / 12, r * Math.sin(i * Math.PI / 6)))), turns * 16, wire, 8), skin)
  // one turn of wire around a rectangular bobbin
  const turn = (w, d, r, wire) => { const q = new THREE.CurvePath(), a = w / 2, b = d / 2, k = [[a, b, 0], [-a, b, 1], [-a, -b, 2], [a, -b, 3]], pts = []; for (const [x, z, n] of k) for (let i = 0; i <= 4; i++) { const t = (n + i / 4) * Math.PI / 2; pts.push(v(x - Math.sign(x) * r + r * Math.cos(t), 0, z - Math.sign(z) * r + r * Math.sin(t))) } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), 64, wire, 8, true) }

  // —— the mounting plate and the rail the contactor is clipped on
  add(box(10.6, 0.12, 6.9, plate, 0.25, -0.3, 1.0, 0.05))
  add(mesh(sheet([[-0.95, -0.08], [-0.95, -0.24], [-0.6, -0.24], [-0.6, -0.16], [-0.87, -0.16], [-0.87, 0], [0.87, 0], [0.87, -0.16], [0.6, -0.16], [0.6, -0.24], [0.95, -0.24], [0.95, -0.08]], 4.5), steel, 0, 0, -2.35))

  // —— the contactor's housing: its section, and its back wall
  add(mesh(sheet([[-1.9, 0], [1.9, 0], [1.9, 1.85], [2.75, 2.05], [2.75, 2.86], [1.62, 2.86], [1.62, 0.22], [-1.62, 0.22], [-1.62, 2.86], [-2.75, 2.86], [-2.75, 2.05], [-1.9, 1.85]], 3.76, 0.02), shell, 0, 0, -1.94))
  add(box(3.3, 2.7, 0.1, pale, 0, 1.5, -1.9, 0.01))
  for (const side of [-1, 1]) for (const z of [-0.92, 0, 0.92]) add(box(1.1, 0.5, 0.07, shell, side * 2.18, 3.08, z, 0.02))

  // —— the magnet: an E of iron sheets that stays, and the same that moves
  const E = [[-1.1, 0], [1.1, 0], [1.1, 1.13], [0.7, 1.13], [0.7, 0.36], [0.25, 0.36], [0.25, 1.13], [-0.25, 1.13], [-0.25, 0.36], [-0.7, 0.36], [-0.7, 1.13], [-1.1, 1.13]]
  const T = [[-1.1, 0], [-0.7, 0], [-0.7, 0.3], [-0.25, 0.3], [-0.25, 0], [0.25, 0], [0.25, 0.3], [0.7, 0.3], [0.7, 0], [1.1, 0], [1.1, 0.62], [-1.1, 0.62]]
  const sheets = Array.from({ length: 9 }, (_, i) => [0, 0, -0.45 + i * 0.1])
  const fixed = add(many(sheet(E, 0.075, 0.008), iron, sheets)); fixed.position.y = 0.23
  const coil = new THREE.Group(), wound = mat('#c47a45', { metal: 0.55, rough: 0.35 }); coil.position.set(0, 0.62, 0); group.add(coil)
  coil.add(box(1.36, 0.06, 1.8, pale, 0, 0.02, 0, 0.02), box(1.36, 0.06, 1.8, pale, 0, 0.66, 0, 0.02), many(turn(1.2, 1.62, 0.22, 0.034), wound, Array.from({ length: 9 }, (_, i) => [0, 0.08 + i * 0.065, 0])))

  // —— what moves: the iron, the orange carrier, and the four bridges each held by its own spring
  const carrier = add(new THREE.Group()), bridges = []
  const low = 1.36 // the moving iron's faces, closed
  const moving = many(sheet(T, 0.075, 0.008), iron, sheets); moving.position.y = low
  carrier.add(moving, box(3.0, 0.16, 0.8, orange, 0, low + 0.71, 0), box(0.44, 0.2, 3.3, orange, 0, low + 0.88, 0))
  const pins = [], small = (i) => i === 3
  ROWS.forEach((z, i) => {
    const w = small(i) ? 0.2 : 0.34
    carrier.add(box(0.3, 0.66, 0.3, orange, 0, 2.67, z), rod(0.05, 0.56, steel, 0, 3.24, z), rod(0.16, 0.08, orange, 0, 3.54, z, 28))
    const b = add(new THREE.Group()); b.position.z = z
    b.add(box(1.96, 0.1, w, copper, 0, PAD + 0.11, 0))
    for (const x of [-0.8, 0.8]) b.add(rod(w * 0.42, 0.06, silver, x, PAD + 0.03, 0))
    const s = spring(0.11, 1, 4, 0.022, steel); s.scale.y = 0.26; s.position.y = PAD + 0.16; b.add(s)
    bridges.push(b); pins.push(s)
    for (const side of [-1, 1]) add(box(2.05, 0.1, w, copper, side * 1.64, 2.92, z), rod(w * 0.42, 0.11, silver, side * 0.8, PAD - 0.055, z), rod(small(i) ? 0.1 : 0.15, 0.12, steel, side * 2.35, 3.02, z, 20), box(small(i) ? 0.14 : 0.22, 0.03, 0.035, dark, side * 2.35, 3.075, z, 0.005))
  })
  const returns = [-1.36, 1.36].map((x) => { add(box(0.44, 0.5, 0.5, shell, x * 1.02, 0.45, 0.2)); const s = add(spring(0.13, 1, 6, 0.03, steel)); s.position.set(x, 0.7, 0.2); return s })
  // the magnetic field, closed through the two irons: only when the coil is fed
  const loops = [-1, 1].flatMap((side) => {
    const z = 0.5, x = side * 0.9, c = side * 0.12
    const under = mesh(tube([v(c, 1.28, z), v(c, 0.5, z), v(side * 0.3, 0.4, z), v(side * 0.75, 0.4, z), v(x, 0.52, z), v(x, 1.36, z)], 0.026), field)
    const over = mesh(tube([v(c, low - 0.08, z), v(c, low + 0.3, z), v(side * 0.28, low + 0.46, z), v(side * 0.72, low + 0.46, z), v(x, low + 0.3, z), v(x, low, z)], 0.026), field)
    group.add(under); carrier.add(over)
    return [under, over]
  })
  const gaps = [-0.9, -0.12, 0.12, 0.9].map((x) => { const g = add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 8).translate(0, 0.5, 0), field, x, low, 0.5)); return g })
  const debris = add(mesh(new THREE.CylinderGeometry(0.17, 0.2, 1, 7).translate(0, 0.5, 0), mat('#12b5a6', { rough: 0.45 }), -0.9, low, 0.26))

  // —— the controller, its output lamp and its input lamp
  const auto = add(new THREE.Group()); auto.position.set(-3.95, -0.24, 1.3)
  const lampDo = mat('#9aa0a8', { rough: 0.3 }), lampDi = mat('#9aa0a8', { rough: 0.3 })
  auto.add(box(1.7, 0.8, 1.5, pale, 0, 0.4, 0, 0.06), box(1.5, 0.1, 0.26, dark, 0, 0.82, 0.56), box(1.5, 0.1, 0.26, dark, 0, 0.82, -0.56))
  auto.add(rod(0.19, 0.1, lampDo, 0.42, 0.84, 0), rod(0.19, 0.1, lampDi, -0.42, 0.84, 0))

  // —— the small relay: a coil, its yoke, a hinged armature that carries the contact on an insulating piece
  const rel = add(new THREE.Group()); rel.position.set(-1.7, -0.24, 3.5)
  const wind = mat('#c47a45', { metal: 0.55, rough: 0.35 })
  rel.add(box(1.7, 0.3, 1.0, dark, 0, 0.15, 0, 0.05), box(0.07, 1.0, 0.5, iron, -0.68, 0.78, 0), box(0.9, 0.06, 0.5, iron, -0.3, 0.33, 0), rod(0.1, 0.9, iron, -0.25, 0.77, 0), rod(0.33, 0.05, pale, -0.25, 0.42, 0, 36), rod(0.33, 0.05, pale, -0.25, 1.1, 0, 36))
  rel.add(many(new THREE.TorusGeometry(0.27, 0.028, 8, 40).rotateX(Math.PI / 2), wind, Array.from({ length: 12 }, (_, i) => [-0.25, 0.47 + i * 0.054, 0])))
  const lever = new THREE.Group(); lever.position.set(-0.68, 1.29, 0); rel.add(lever)
  lever.add(box(0.78, 0.06, 0.5, orange, 0.36, 0, 0), box(0.24, 0.12, 0.34, pale, 0.84, 0, 0), box(0.44, 0.04, 0.2, copper, 1.14, -0.05, 0), rod(0.08, 0.14, silver, 1.26, -0.13, 0))
  rel.add(box(0.12, 0.72, 0.2, copper, 0.58, 0.62, 0), rod(0.08, 0.06, silver, 0.58, 1.0, 0))
  const glass = mesh(block(1.66, 1.3, 0.96, 0.06), mat('#cfe0f0', { rough: 0.1, opacity: 0.16 }), 0, 0.95, -0.48); glass.castShadow = false; glass.material.depthWrite = false; rel.add(glass)

  // —— the motor and its fan, facing us
  const motor = add(new THREE.Group()); motor.position.set(3.8, 0.85, 1.7)
  motor.add(mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.7, 48).rotateX(Math.PI / 2), shell), box(1.5, 0.18, 1.3, shell, 0, -0.98, 0), box(0.7, 0.34, 0.7, shell, 0, 0.86, -0.1))
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, f = box(0.035, 0.14, 1.5, shell, 0.77 * Math.cos(a), 0.77 * Math.sin(a), 0, 0.01); f.rotation.z = a - Math.PI / 2; motor.add(f) }
  const fan = new THREE.Group(); fan.position.z = 1.15; motor.add(fan, mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 20).rotateX(Math.PI / 2), steel, 0, 0, 1))
  fan.add(mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.26, 32).rotateX(Math.PI / 2), dark))
  const blade = new THREE.Shape(); blade.moveTo(0.14, -0.1); blade.quadraticCurveTo(0.6, -0.42, 0.98, -0.2); blade.quadraticCurveTo(1.04, 0.1, 0.9, 0.24); blade.quadraticCurveTo(0.5, 0.1, 0.14, 0.12)
  const wing = new THREE.ExtrudeGeometry(blade, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }).rotateX(0.45)
  for (let i = 0; i < 5; i++) { const b = mesh(wing, steel); b.rotation.z = i * Math.PI * 2 / 5; fan.add(b) }

  // —— the circuits: a wire of the circuit's colour, and its current, drawn only while the circuit is closed
  const circuits = {}
  const circuit = (name, color, legs, count, r = 0.05) => {
    const skin = mat(color, { rough: 0.45 })
    // a leg is a wire; a leg marked bare runs inside a part: no wire, but the current passes
    for (const leg of legs) if (!leg.bare) add(mesh(tube(leg.map((p) => v(...p)), r, 12), skin))
    const path = new THREE.CatmullRomCurve3(legs.flat().filter((p, i, all) => !i || v(...p).distanceTo(v(...all[i - 1])) > 0.02).map((p) => v(...p)), false, 'centripetal'); path.arcLengthDivisions = 600
    const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(r * 1.7, 14, 10), mat(color, { rough: 0.3, glow: 0.45 }), count); beads.frustumCulled = false; group.add(beads)
    ;(circuits[name] ||= []).push({ path, beads, count, t: 0, speed: 1.3 / path.getLength() })
  }
  const bare = (...pts) => Object.assign(pts, { bare: true }), yb = PAD + 0.2, ys = 3.02
  const across = (z) => bare([-2.35, ys, z], [-1.0, ys, z], [-0.8, yb, z], [0.8, yb, z], [1.0, ys, z], [2.35, ys, z])
  ROWS.slice(0, 3).forEach((z, i) => circuit('power', C400, [[[-9, 3.0, z - 0.6], [-5.4, 3.05, z - 0.4], [-3.6, 3.12, z - 0.1], [-2.35, ys, z]], across(z), [[2.35, ys, z], [3.1, 3.05, z + 0.1], [3.5 + i * 0.12, 2.5, 1.0 + i * 0.2], [3.62 + i * 0.18, 1.8, 1.6]]], 34, 0.065))
  circuit('back', BACK, [[[-4.15, 0.6, 0.74], [-4.1, 1.5, 0.8], [-3.3, 2.9, 1.2], [-2.35, ys, ROWS[3]]], across(ROWS[3]), [[2.35, ys, ROWS[3]], [3.0, 2.7, 1.6], [2.85, 0.4, 2.1], [2.0, -0.13, 2.35], [0.4, -0.16, 2.4], [-1.2, -0.15, 2.3], [-2.7, -0.18, 1.3], [-3.1, 0.1, 0.5], [-3.5, 0.65, 0.5], [-3.7, 0.6, 0.74]]], 40)
  circuit('low', C24, [[[-3.68, 0.6, 1.86], [-3.5, 0.6, 2.3], [-3.2, -0.1, 3.1], [-2.5, -0.1, 3.75]], bare([-2.5, -0.1, 3.75], [-2.2, 0.1, 3.65], [-2.2, 0.1, 3.2], [-2.5, -0.05, 3.15]), [[-2.5, -0.05, 3.15], [-2.9, -0.05, 2.7], [-3.25, 0.5, 2.2], [-3.3, 0.6, 1.86]]], 14, 0.04)
  // in by the fixed contact, across to the blade, and back to the socket by its braid
  circuit('mid', C230, [[[0.1, 0, 3.9], [-0.35, -0.1, 3.85], [-0.8, -0.1, 3.7]], bare([-0.8, -0.1, 3.7], [-1.12, 0.1, 3.5], [-1.12, 0.88, 3.5], [-1.06, 0.95, 3.49], [-0.95, 0.88, 3.42], [-0.92, 0.1, 3.3]), [[-0.85, -0.05, 3.2], [-0.5, -0.1, 2.9], [-0.55, 0.0, 2.3], [-0.55, 0.34, 1.9], [-0.5, 0.5, 1.4], [-0.5, 0.7, 0.86]], bare([-0.5, 0.7, 0.86], [0.5, 1.15, 0.86]), [[0.5, 1.15, 0.88], [0.6, 0.55, 1.4], [0.62, 0.34, 1.9], [0.62, 0, 2.4], [0.6, -0.1, 3.3], [0.55, 0, 3.75]]], 20, 0.042)
  add(box(1.0, 0.34, 0.5, dark, 0.3, -0.06, 3.95), rod(0.08, 0.04, steel, 0.08, 0.13, 3.95), rod(0.08, 0.04, steel, 0.52, 0.13, 3.95))
  const braid = add(mesh(tube([v(-1.1, 1, 3.5), v(-0.98, 1.03, 3.46), v(-0.9, 0.85, 3.4), v(-0.94, 0.4, 3.33), v(-0.92, 0, 3.3)], 0.022), copper)); braid.position.y = 0.04

  let arm = 0, drop = 0, fall = 0, spin = 0
  const p = new THREE.Vector3(), m = new THREE.Matrix4(), grey = new THREE.Color('#9aa0a8'), blue = new THREE.Color(C24), green = new THREE.Color(BACK), none = new THREE.Color('#000'), bareCopper = new THREE.Color('#c47a45')
  const lamp = (skin, on, color) => { skin.color.copy(on ? color : grey); skin.emissive.copy(on ? color : none); skin.emissiveIntensity = on ? 0.8 : 0 }
  const heat = (skin, on, color) => { skin.emissive.set(on ? color : '#000'); skin.emissiveIntensity = on ? 0.55 : 0 }
  const run = (name, on, dt) => { for (const c of circuits[name]) { c.beads.visible = on; if (!on) continue; c.t = (c.t + dt * c.speed) % 1; for (let i = 0; i < c.count; i++) { c.path.getPointAt((c.t + i / c.count) % 1, p); c.beads.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)) } c.beads.instanceMatrix.needsUpdate = true } }

  return {
    group,
    tags: {
      do: [-4.35, 0.1, 2.1], di: [-4.9, 1.35, 1.3],
      rcoil: [-2.85, 0.9, 3.5], rlever: [-1.95, 1.6, 3.5], rcontact: [-0.4, 0.75, 3.5],
      coil: [0.05, 0.3, 2], lever: [2.45, 2.1, 1.9], poles: [1.35, 4.05, -1.4], aux: [-2.1, 2.4, 1.9], debris: [-2.1, 1.35, 1.9],
    },
    update: (dt, { cmd = 1, debris: thick = 0, live = 1 }) => {
      const asked = cmd > 0.5, most = TRAVEL - thick
      arm = dt ? Math.max(0, Math.min(1, arm + (asked ? dt : -dt) * 6)) : asked ? 1 : 0
      const fed = arm > 0.99 && live > 0.5
      // pulled by the coil or pushed back by the springs: slow at first, then faster
      if (!dt) { drop = fed ? most : 0; fall = 0 } else {
        fall += (fed ? 75 : -75) * dt; drop += fall * dt
        if (drop >= most) { drop = most; fall = Math.min(0, fall) } else if (drop <= 0) { drop = 0; fall = Math.max(0, fall) }
      }
      const touch = drop >= CLOSE - 0.02, high = OPEN * (1 - drop / TRAVEL), off = Math.max(0, high - PRESS)
      lever.rotation.z = 0.1 * (1 - arm) - 0.048
      braid.scale.y = 0.91 + 0.13 * (1 - arm)
      carrier.position.y = high
      bridges.forEach((b) => { b.position.y = off }); pins.forEach((s) => { s.scale.y = Math.max(0.1, 0.26 + high - off) })
      returns.forEach((s) => { s.scale.y = 1.28 + high })
      for (const l of loops) l.visible = fed
      for (const g of gaps) { g.visible = fed && high > 0.01; g.scale.y = Math.max(0.01, high) }
      debris.visible = thick > 0.05; debris.scale.y = Math.max(0.01, OPEN * thick / TRAVEL)
      lamp(lampDo, asked, blue); lamp(lampDi, touch, green); wind.color.copy(asked ? blue : bareCopper); heat(wound, fed, C230)
      run('low', asked, dt); run('mid', fed, dt); run('power', touch, dt); run('back', touch, dt)
      spin += ((touch ? 9 : 0) - spin) * Math.min(1, dt * 1.6); fan.rotation.z -= spin * dt
    },
  }
}
