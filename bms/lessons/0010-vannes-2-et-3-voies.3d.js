// The 3-way valve of lesson 0010, cut open along its axis: A on the left, AB on the right, B below, the stem in the middle. y is up.
// A drawing of the principle: its proportions are chosen to show the two seats.
export const view = { az: -0.26, el: 0.12, size: [7.6, 6.5], target: [0, 0.3, 0] }
const DEPTH = 0.66, SHUT_A = 0.25, SHUT_B = -0.3, N = 220

export const build = ({ THREE, mat, mesh, block }) => {
  // [command, ...coordinates]
  const draw = ops => { const s = new THREE.Shape(); for (const [op, ...a] of ops) s[{ M: "moveTo", L: "lineTo", Q: "quadraticCurveTo", C: "bezierCurveTo" }[op]](...a); return s; }
  const LEFT = [["M", -2.6, -0.62], ["L", -1.6, -0.62], ["Q", -1, -0.75, -0.62, -0.78], ["L", -0.62, -1.75], ["L", -0.42, -1.75], ["L", -0.42, -0.5], ["L", -0.7, -0.5], ["Q", -0.8, -0.5, -0.8, -0.4],
    ["L", -0.8, 0.35], ["Q", -0.8, 0.45, -0.7, 0.45], ["L", -0.42, 0.45], ["L", -0.42, 0.62], ["L", -0.9, 0.62], ["C", -1.35, 0.62, -1.2, -0.4, -1.75, -0.4], ["L", -2.6, -0.4]]
  const RIGHT = [["M", 0.62, -1.75], ["L", 0.62, -0.78], ["Q", 1, -0.75, 1.5, -0.62], ["L", 2.6, -0.62], ["L", 2.6, -0.4], ["L", 1.25, -0.4], ["Q", 0.95, -0.5, 0.75, -0.5], ["L", 0.42, -0.5], ["L", 0.42, -1.75]]
  const TOP = [["M", 2.6, 0.62], ["L", 1.5, 0.62], ["Q", 1.08, 0.7, 1.08, 1.1], ["L", 1.08, 1.6], ["L", -0.95, 1.6], ["C", -1.7, 1.6, -1.6, 0.62, -2.1, 0.62], ["L", -2.6, 0.62], ["L", -2.6, 0.4], ["L", -2, 0.4],
    ["C", -1.5, 0.4, -1.6, 1.35, -0.9, 1.35], ["L", 0.7, 1.35], ["Q", 0.85, 1.35, 0.85, 1.2], ["L", 0.85, 0.8], ["Q", 0.85, 0.62, 0.7, 0.62], ["L", 0.42, 0.62], ["L", 0.42, 0.45], ["L", 0.75, 0.45], ["Q", 0.95, 0.45, 1.25, 0.4], ["L", 2.6, 0.4]]
  const BACK = [["M", -2.6, -0.62], ["L", -1.6, -0.62], ["Q", -1, -0.75, -0.62, -0.78], ["L", -0.62, -1.75], ["L", 0.62, -1.75], ["L", 0.62, -0.78], ["Q", 1, -0.75, 1.5, -0.62], ["L", 2.6, -0.62], ["L", 2.6, 0.62],
    ["L", 1.5, 0.62], ["Q", 1.08, 0.7, 1.08, 1.1], ["L", 1.08, 1.6], ["L", -0.95, 1.6], ["C", -1.7, 1.6, -1.6, 0.62, -2.1, 0.62], ["L", -2.6, 0.62]]

  const cold = new THREE.Color('#1d5fbf'), warm = new THREE.Color('#8e44ad'), hot = new THREE.Color('#d9302f')
  const tint = (t, out) => { const k = Math.max(0, Math.min(1, (t - 40) / 30)); return k < 0.5 ? out.copy(cold).lerp(warm, k * 2) : out.copy(warm).lerp(hot, k * 2 - 1) }
  const curve = (pts) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal')
  const pathA = curve([[-3.3, 0], [-2.6, 0], [-1.85, 0], [-1.3, 0.75], [-0.7, 1], [-0.05, 0.92], [0.33, 0.6], [0.6, 0.34], [0.95, 0.06], [1.6, 0], [2.6, 0], [3.3, 0]])
  const pathB = curve([[0, -2.6], [0, -1.75], [0, -1.1], [0.3, -0.62], [0.6, -0.36], [0.95, -0.06], [1.6, 0], [2.6, 0], [3.3, 0]])
  const group = new THREE.Group()
  const iron = mat('#b9bdc4', { metal: 0.25, rough: 0.55 }), inside = mat('#dfe2e6', { rough: 0.8 }), edge = mat('#8d929b', { metal: 0.45, rough: 0.4 }), steel = mat('#4b4f57', { metal: 0.8, rough: 0.25 })
  const bronze = mat('#b8893f', { metal: 0.85, rough: 0.28 }), orange = mat('#e8641f', { rough: 0.35, metal: 0.1 }), white = mat('#dfe2e6', { rough: 0.5 })

  for (const wall of [LEFT, RIGHT, TOP]) group.add(mesh(new THREE.ExtrudeGeometry(draw(wall), { depth: DEPTH, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 20 }), iron, 0, 0, -DEPTH))
  group.add(mesh(new THREE.ExtrudeGeometry(draw(BACK), { depth: 0.12, bevelEnabled: false, curveSegments: 20 }), inside, 0, 0, -DEPTH - 0.12))

  // one port: half a flange, its counter-flange, four bolts and the end of a pipe; the half that is kept is behind the cut
  const half = (out, hole, h) => { const s = new THREE.Shape(); s.absarc(0, 0, out, Math.PI, 2 * Math.PI); s.absarc(0, 0, hole, 2 * Math.PI, Math.PI, true); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 36 }) }
  const port = (x, y, across, along) => {
    const g = new THREE.Group()
    g.add(mesh(half(0.95, 0.4, 0.16), edge), mesh(half(0.95, 0.4, 0.16), iron, 0, 0, 0.18), mesh(half(0.56, 0.44, 0.5), white, 0, 0, 0.34))
    for (const a of [200, 250, 290, 340]) { const t = a * Math.PI / 180; g.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.5, 6).rotateX(Math.PI / 2), steel, 0.76 * Math.cos(t), 0.76 * Math.sin(t), 0.17)) }
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...across), new THREE.Vector3(0, 0, 1), new THREE.Vector3(...along)))
    g.position.set(x, y, 0); group.add(g)
  }
  port(-2.6, 0, [0, -1, 0], [-1, 0, 0]); port(2.6, 0, [0, 1, 0], [1, 0, 0]); port(0, -1.75, [1, 0, 0], [0, -1, 0])
  for (const y of [0.535, -0.5]) group.add(mesh(new THREE.TorusGeometry(0.43, 0.05, 14, 40, Math.PI).rotateX(-Math.PI / 2), bronze, 0, y, 0))

  // the stem and its plug: the only part that moves
  const stem = new THREE.Group()
  const outline = [[0, -0.34], [0.3, -0.34], [0.36, -0.2], [0.54, -0.18], [0.56, -0.12], [0.56, 0.12], [0.54, 0.18], [0.36, 0.2], [0.3, 0.34], [0, 0.34]].map((p) => new THREE.Vector2(...p))
  stem.add(mesh(new THREE.LatheGeometry(outline, 56), orange), mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.1, 24), steel, 0, 1.3, 0), mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 28), orange, 0, 2.02, 0))
  group.add(stem)

  group.add(mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.24, 36), edge, 0, 1.72, 0), mesh(block(1.5, 0.62, 1.05, 0.08), white, 0, 2.76, -0.52), mesh(block(1.5, 0.14, 1.05, 0.04), steel, 0, 2.4, -0.52))
  for (const x of [-0.42, 0.42]) group.add(mesh(block(0.1, 0.7, 0.24, 0.02), steel, x, 2.05, -0.12))

  // the water: as many drops as the way is open, of the colour of their temperature
  const water = new THREE.InstancedMesh(new THREE.SphereGeometry(0.066, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.25 }), N)
  water.frustumCulled = false; water.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); group.add(water)
  const drops = Array.from({ length: N }, (_, i) => ({ rank: (i * 0.61803398875 + 0.001) % 1, t: (i * 0.7548776662) % 1, turn: i * 2.399963, out: Math.sqrt((i * 0.569840291) % 1) }))
  const p = new THREE.Vector3(), m = new THREE.Matrix4(), cA = new THREE.Color(), cB = new THREE.Color(), cAB = new THREE.Color(), c = new THREE.Color()

  return {
    group,
    tags: { A: [-2.95, 1.2, 0], B: [1.15, -2.35, 0], AB: [2.95, 1.2, 0], plug: () => [-1.55, stem.position.y * 0.5 - 1.1, 0], stem: [1.25, 1.85, 0], motor: [1.95, 2.75, 0] },
    update: (dt, { a = 50, hot: departure = 70, back = 40, reverse = 0 }) => {
      const share = a / 100, other = reverse > 0.5 ? departure : back
      stem.position.y = SHUT_A + (SHUT_B - SHUT_A) * share // stem down: B shut, A open
      tint(departure, cA); tint(other, cB); tint(share * departure + (1 - share) * other, cAB)
      drops.forEach((d, i) => {
        d.t = (d.t + dt * 0.17) % 1
        const byA = d.rank < share, at = reverse > 0.5 ? 1 - d.t : d.t
        ;(byA ? pathA : pathB).getPointAt(at, p)
        // tight through the seat, spread out in the pipe
        const spread = 0.05 + 0.25 * Math.min(1, Math.abs(at - (byA ? 0.56 : 0.46)) / 0.16), side = Math.cos(d.turn) * d.out * spread
        if ((byA ? Math.abs(p.x) > 1.4 : p.x > 1.4) || p.y > 0.7) p.y += side; else p.x += side
        p.z = 0.02 - Math.abs(Math.sin(d.turn)) * d.out * spread * 1.2
        water.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z))
        water.setColorAt(i, c.copy(byA ? cA : cB).lerp(cAB, Math.max(0, Math.min(1, (at - (byA ? 0.68 : 0.6) + 0.03) / 0.12))))
      })
      water.instanceMatrix.needsUpdate = water.instanceColor.needsUpdate = true
    },
  }
}
