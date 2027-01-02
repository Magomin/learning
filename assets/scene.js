// A stepped isometric scene: scene(target, { nodes, links, metrics, legend, steps }).
// Flat kinds (chart, matrix, token) face the reader: a plot, numbers between brackets, a word. turn: true shows a model a quarter turn round. A node's kind is a plain solid (box, cell, cylinder, slab, crowd) or a model of the thing itself (server, valve, pump…): tools/models.html shows them all.
// On a lesson page (a target given by its name) the same scene is drawn in volume by 3d/scene3d.js, when the browser can; this drawing stays under its words and is what remains without it.
// demo.html is the worked example; DIAGRAMS.md (teach skill) says when a lesson uses one.
(() => {
  const HERE = document.currentScript.src
  const C = Math.cos(Math.PI / 6), S = 0.5, U = 44
  const iso = (x, y, z = 0) => [(x - y) * C * U, (x + y) * S * U - z * U]
  const NS = 'http://www.w3.org/2000/svg'
  const svg = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag)
    for (const k in attrs) el.setAttribute(k, attrs[k])
    parent?.append(el)
    return el
  }
  const html = (tag, cls, parent, text) => {
    const el = document.createElement(tag)
    el.className = cls
    if (text != null) el.textContent = text
    parent.append(el)
    return el
  }
  const points = (list) => list.map((p) => iso(...p).join(',')).join(' ')

  const COLORS = { white: '#ffffff', grey: '#e4e4e4', blue: '#c9dcf4', green: '#cfe8cf', yellow: '#f6e3a6', red: '#f4c4bb', orange: '#fad0b4', ink: '#4a4a4a' }
  const CROWD = ['#c9dcf4', '#f6e3a6', '#cfe8cf', '#f4c4bb', '#ffffff']
  // How tall each kind stands, in grid units: its badge sits above that.
  const HEIGHT = { box: 0.7, cell: 0.6, cylinder: 0.8, slab: 0.15, crowd: 0.6,
    server: 1.6, database: 1.3, controller: 0.7, panel: 1.9, screen: 1.3, switch: 0.3, person: 0.9, room: 1.1, neuron: 0.95,
    valve: 1.4, valve3: 1.4, pump: 0.95, fan: 1.3, sensor: 0.95, boiler: 1.95, radiator: 1.1, coil: 1.2, damper: 1.2, motor: 1.0, drive: 1.3,
    building: 1.8, relay: 0.85, contactor: 1.15, filter: 1.2, exchanger: 1.1, meter: 0.9, thermostat: 0.75, laptop: 0.8, tank: 1.7, cloud: 0.9, phone: 0.85 }
  const PEOPLE = [[-0.5, -0.5], [0.1, -0.5], [-0.5, 0.1], [0.5, -0.1], [0, 0.1], [-0.2, 0.55], [0.5, 0.5]]

  const prism = (g, w, d, h) => {
    const a = -w / 2, b = w / 2, c = -d / 2, e = d / 2
    svg('polygon', { class: 'side l', points: points([[a, e, h], [b, e, h], [b, e, 0], [a, e, 0]]) }, g)
    svg('polygon', { class: 'side r', points: points([[b, c, h], [b, e, h], [b, e, 0], [b, c, 0]]) }, g)
    svg('polygon', { class: 'top', points: points([[a, c, h], [b, c, h], [b, e, h], [a, e, h]]) }, g)
  }
  const SHAPES = {
    box: (g, s) => prism(g, 1.3 * s, 1.3 * s, HEIGHT.box * s),
    cell: (g, s) => prism(g, s, s, HEIGHT.cell * s),
    slab: (g, s) => prism(g, 1.7 * s, 1.7 * s, HEIGHT.slab * s),
    cylinder: (g, s) => {
      const rx = 0.55 * s * Math.SQRT2 * C * U, ry = 0.55 * s * Math.SQRT2 * S * U, h = HEIGHT.cylinder * s * U
      svg('path', { class: 'side l', d: `M${-rx},${-h} v${h} a${rx},${ry} 0 0 0 ${2 * rx},0 v${-h} z` }, g)
      svg('ellipse', { class: 'top', cx: 0, cy: -h, rx, ry }, g)
    },
    crowd: (g, s) => {
      prism(g, 1.7 * s, 1.7 * s, 0.12)
      PEOPLE.forEach(([x, y], n) => {
        const [px, py] = iso(x * s, y * s, 0.12)
        const person = svg('g', { class: 'person', style: `--fill:${CROWD[n % CROWD.length]}` }, g)
        svg('rect', { x: px - 4, y: py - 15, width: 8, height: 15, rx: 4 }, person)
        svg('circle', { cx: px, cy: py - 19, r: 4.5 }, person)
      })
    },
  }

  // Models: a kind drawn as the thing itself, from a few solids. Sizes are in grid units around the node's place;
  // a part with a tone (metal, dark, lite) keeps it, the others take the node's colour and its state.
  const hull = (pts) => {
    const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    const half = (list) => list.reduce((h, q) => { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); return h }, [])
    return [...half(p).slice(0, -1), ...half([...p].reverse()).slice(0, -1)]
  }
  const ring = (c, axis, r) => Array.from({ length: 24 }, (_, i) => {
    const u = r * Math.cos(i / 12 * Math.PI), v = r * Math.sin(i / 12 * Math.PI)
    return axis === 'x' ? [c[0], c[1] + u, c[2] + v] : axis === 'y' ? [c[0] + u, c[1], c[2] + v] : [c[0] + u, c[1] + v, c[2]]
  })
  // turn: the model seen a quarter turn round, its x and y swapped (both stay faces the viewer sees).
  const parts = (g, s, turn) => {
    const k = (p) => (turn ? [p[1], p[0], p[2]] : p).map((v) => v * s), swap = (axis) => (turn ? { x: 'y', y: 'x', z: 'z' }[axis] : axis), flat = (pts) => pts.map((p) => iso(...p))
    const shape = (cls, pts) => svg('polygon', { class: cls, points: pts.map((p) => p.join(',')).join(' ') }, g)
    return {
      // a box standing on c, the centre of its base
      box: (c, w, d, h, tone = '') => {
        if (turn) [w, d] = [d, w]
        const [x, y, z] = k(c), a = x - w * s / 2, b = x + w * s / 2, n = y - d * s / 2, e = y + d * s / 2, t = z + h * s
        shape(`side l ${tone}`, flat([[a, e, t], [b, e, t], [b, e, z], [a, e, z]]))
        shape(`side r ${tone}`, flat([[b, n, t], [b, e, t], [b, e, z], [b, n, z]]))
        shape(`top ${tone}`, flat([[a, n, t], [b, n, t], [b, e, t], [a, e, t]]))
      },
      // a cylinder from c along an axis; len > 0, so its visible end is the far one
      rod: (c, axis, len, r, tone = '', cap = tone) => {
        axis = swap(axis)
        const from = k(c), to = [...from]
        to['xyz'.indexOf(axis)] += len * s
        shape(`side l ${tone}`, hull(flat([...ring(from, axis, r * s), ...ring(to, axis, r * s)])))
        shape(`top ${cap}`, flat(ring(to, axis, r * s)))
      },
      disc: (c, axis, r, cls) => shape(cls, flat(ring(k(c), swap(axis), r * s))),
      face: (cls, pts) => shape(cls, flat(pts.map(k))),
      line: (pts) => svg('polyline', { class: 'ln', points: flat(pts.map(k)).map((p) => p.join(',')).join(' ') }, g),
    }
  }
  const pipeValve = (p, third) => {
    p.rod([-0.8, 0, 0.35], 'x', 0.35, 0.2, 'metal'); p.rod([-0.45, 0, 0.35], 'x', 0.08, 0.33, 'metal')
    p.rod([-0.3, 0, 0.35], 'x', 0.6, 0.3)
    if (third) { p.rod([0, 0.25, 0.35], 'y', 0.2, 0.3); p.rod([0, 0.45, 0.35], 'y', 0.08, 0.33, 'metal'); p.rod([0, 0.53, 0.35], 'y', 0.3, 0.2, 'metal') }
    p.rod([0.37, 0, 0.35], 'x', 0.08, 0.33, 'metal'); p.rod([0.45, 0, 0.35], 'x', 0.35, 0.2, 'metal')
    p.rod([0, 0, 0.62], 'z', 0.3, 0.07, 'metal'); p.box([0, 0, 0.92], 0.55, 0.55, 0.45)
  }
  const MODELS = {
    server: (p) => {
      p.box([0, 0, 0], 1.1, 1.3, 1.6)
      ;[0.35, 0.75, 1.15].forEach((z) => { p.line([[-0.4, 0.65, z], [0.25, 0.65, z]]); p.disc([0.4, 0.65, z], 'y', 0.05, 'led') })
    },
    database: (p) => [0, 0.45, 0.9].forEach((z) => p.rod([0, 0, z], 'z', 0.4, 0.62)),
    controller: (p) => {
      p.box([0, 0, 0], 1.6, 1, 0.55); p.box([-0.25, -0.05, 0.55], 0.8, 0.5, 0.12, 'dark')
      for (let i = 0; i < 6; i++) p.face('top dark', [[-0.68 + i * 0.24, 0.5, 0.12], [-0.52 + i * 0.24, 0.5, 0.12], [-0.52 + i * 0.24, 0.5, 0.34], [-0.68 + i * 0.24, 0.5, 0.34]])
      ;[-0.25, 0, 0.25].forEach((y) => p.disc([0.55, y, 0.55], 'z', 0.06, 'led'))
    },
    panel: (p) => {
      p.box([0, 0, 0], 1.3, 0.6, 1.9); p.line([[0, 0.3, 0.1], [0, 0.3, 1.8]])
      p.face('top dark', [[0.08, 0.3, 0.85], [0.16, 0.3, 0.85], [0.16, 0.3, 1.1], [0.08, 0.3, 1.1]])
      p.disc([-0.4, 0.3, 1.6], 'y', 0.07, 'led'); p.disc([-0.2, 0.3, 1.6], 'y', 0.07, 'flame'); p.face('top lite', [[0.25, 0.3, 1.45], [0.5, 0.3, 1.45], [0.5, 0.3, 1.7], [0.25, 0.3, 1.7]])
    },
    screen: (p) => {
      p.box([0, 0, 0], 0.7, 0.5, 0.06, 'metal'); p.box([0, 0, 0.06], 0.12, 0.12, 0.4, 'metal'); p.box([0, 0.05, 0.46], 1.4, 0.1, 0.85, 'dark')
      p.face('top', [[-0.62, 0.1, 0.54], [0.62, 0.1, 0.54], [0.62, 0.1, 1.23], [-0.62, 0.1, 1.23]])
      p.line([[-0.45, 0.1, 0.7], [-0.15, 0.1, 0.95], [0.1, 0.1, 0.8], [0.45, 0.1, 1.1]])
    },
    switch: (p) => {
      p.box([0, 0, 0], 1.7, 0.9, 0.28)
      for (let i = 0; i < 7; i++) p.face('top dark', [[-0.72 + i * 0.2, 0.45, 0.07], [-0.6 + i * 0.2, 0.45, 0.07], [-0.6 + i * 0.2, 0.45, 0.2], [-0.72 + i * 0.2, 0.45, 0.2]])
      p.disc([0.72, 0.45, 0.14], 'y', 0.04, 'led')
    },
    room: (p) => {
      p.face('side l', [[-0.9, -0.9, 0.08], [0.9, -0.9, 0.08], [0.9, -0.9, 1.1], [-0.9, -0.9, 1.1]]); p.face('side r', [[-0.9, -0.9, 0.08], [-0.9, 0.9, 0.08], [-0.9, 0.9, 1.1], [-0.9, -0.9, 1.1]])
      p.face('top lite', [[-0.1, -0.9, 0.45], [0.55, -0.9, 0.45], [0.55, -0.9, 0.9], [-0.1, -0.9, 0.9]]); p.box([0, 0, 0], 1.8, 1.8, 0.08, 'lite')
    },
    valve: (p) => pipeValve(p, false),
    valve3: (p) => pipeValve(p, true),
    pump: (p) => {
      p.rod([-0.85, -0.12, 0.45], 'x', 0.5, 0.18, 'metal'); p.rod([0, -0.32, 0.45], 'y', 0.35, 0.46); p.rod([0.38, -0.12, 0.45], 'x', 0.47, 0.18, 'metal')
      p.rod([0, 0.03, 0.45], 'y', 0.75, 0.32, '', 'dark'); p.box([0, 0.4, 0.75], 0.25, 0.3, 0.12, 'dark')
    },
    fan: (p) => {
      p.box([0, 0, 0], 0.5, 1.3, 1.3); p.disc([0.25, 0, 0.65], 'x', 0.52, 'top lite')
      for (let i = 0; i < 6; i++) p.line([[0.28, 0, 0.65], [0.28, 0.48 * Math.cos(i * Math.PI / 3), 0.65 + 0.48 * Math.sin(i * Math.PI / 3)]])
      p.disc([0.28, 0, 0.65], 'x', 0.12, 'top dark')
    },
    sensor: (p) => { p.rod([0, 0, 0], 'z', 0.55, 0.05, 'metal'); p.box([0, 0, 0.55], 0.5, 0.5, 0.4); p.disc([0, 0.25, 0.75], 'y', 0.06, 'top dark') },
    boiler: (p) => {
      p.box([0, 0, 0], 1.2, 1.2, 1.5); p.rod([-0.25, -0.25, 1.5], 'z', 0.45, 0.16, 'metal')
      p.disc([0, 0.6, 0.45], 'y', 0.2, 'flame'); p.face('top dark', [[-0.35, 0.6, 1.02], [0.35, 0.6, 1.02], [0.35, 0.6, 1.3], [-0.35, 0.6, 1.3]])
    },
    radiator: (p) => { for (let i = 0; i < 7; i++) p.box([0, -0.6 + i * 0.2, 0.15], 0.18, 0.14, 0.95) },
    coil: (p) => {
      p.box([0, 0, 0], 0.35, 1.3, 1.2)
      p.line([0.2, 0.4, 0.6, 0.8, 1].flatMap((z, i) => (i % 2 ? [[0.175, 0.5, z], [0.175, -0.5, z]] : [[0.175, -0.5, z], [0.175, 0.5, z]])))
    },
    damper: (p) => {
      p.box([0, 0, 0], 0.3, 1.3, 1.2); p.face('top lite', [[0.15, -0.55, 0.1], [0.15, 0.55, 0.1], [0.15, 0.55, 1.1], [0.15, -0.55, 1.1]])
      ;[0.22, 0.47, 0.72, 0.97].forEach((z) => p.face('top metal', [[0.15, -0.55, z - 0.07], [0.15, 0.55, z - 0.07], [0.15, 0.55, z + 0.07], [0.15, -0.55, z + 0.07]]))
    },
    motor: (p) => {
      p.box([0, -0.05, 0], 0.7, 0.7, 0.08, 'metal'); p.rod([0, -0.5, 0.45], 'y', 0.9, 0.38); p.rod([0, 0.4, 0.45], 'y', 0.3, 0.08, 'metal'); p.box([0, -0.05, 0.82], 0.35, 0.4, 0.15, 'dark')
    },
    drive: (p) => {
      p.box([0, 0, 0], 0.8, 0.5, 1.3); p.face('top dark', [[-0.25, 0.25, 0.85], [0.25, 0.25, 0.85], [0.25, 0.25, 1.15], [-0.25, 0.25, 1.15]])
      ;[-0.15, 0, 0.15].forEach((x) => p.disc([x, 0.25, 0.6], 'y', 0.05, 'top dark')); [0.2, 0.3].forEach((z) => p.line([[-0.28, 0.25, z], [0.28, 0.25, z]]))
    },
    building: (p) => {
      p.box([0, 0, 0], 1.4, 1.4, 1.8)
      for (const z of [0.3, 0.8, 1.3]) for (const t of [-0.45, 0, 0.45]) {
        p.face('top lite', [[t - 0.13, 0.7, z], [t + 0.13, 0.7, z], [t + 0.13, 0.7, z + 0.28], [t - 0.13, 0.7, z + 0.28]])
        p.face('top lite', [[0.7, t - 0.13, z], [0.7, t + 0.13, z], [0.7, t + 0.13, z + 0.28], [0.7, t - 0.13, z + 0.28]])
      }
    },
    relay: (p) => {
      p.box([0, 0, 0], 0.6, 0.8, 0.6); p.box([0, 0, 0.6], 0.4, 0.5, 0.22, 'dark')
      ;[-0.18, 0, 0.18].forEach((x) => p.disc([x, 0.4, 0.42], 'y', 0.055, 'top metal'))
    },
    contactor: (p) => {
      p.box([0, 0, 0], 0.8, 0.9, 1); p.box([0, -0.05, 1], 0.8, 0.5, 0.14, 'dark')
      ;[-0.25, 0, 0.25].forEach((x) => { p.disc([x, -0.05, 1.14], 'z', 0.07, 'top metal'); p.disc([x, 0.45, 0.15], 'y', 0.07, 'top metal') })
      p.face('top lite', [[-0.22, 0.45, 0.45], [0.22, 0.45, 0.45], [0.22, 0.45, 0.8], [-0.22, 0.45, 0.8]])
    },
    filter: (p) => {
      p.box([0, 0, 0], 0.35, 1.3, 1.2); p.face('top lite', [[0.175, -0.55, 0.1], [0.175, 0.55, 0.1], [0.175, 0.55, 1.1], [0.175, -0.55, 1.1]])
      p.line(Array.from({ length: 12 }, (_, i) => [0.175, -0.55 + i * 0.1, i % 2 ? 1.1 : 0.1]))
    },
    exchanger: (p) => {
      p.box([0, 0, 0], 1.1, 1.1, 1.1)
      p.line([[-0.55, 0.55, 0], [0.55, 0.55, 1.1]]); p.line([[-0.55, 0.55, 1.1], [0.55, 0.55, 0]]); p.line([[0.55, -0.55, 0], [0.55, 0.55, 1.1]]); p.line([[0.55, -0.55, 1.1], [0.55, 0.55, 0]])
    },
    meter: (p) => {
      p.box([0, 0, 0], 0.7, 0.4, 0.9); p.face('top lite', [[-0.22, 0.2, 0.5], [0.22, 0.2, 0.5], [0.22, 0.2, 0.75], [-0.22, 0.2, 0.75]]); p.disc([0, 0.2, 0.25], 'y', 0.12, 'top metal')
    },
    thermostat: (p) => {
      p.box([0, 0, 0.15], 0.7, 0.14, 0.6); p.face('top lite', [[-0.22, 0.07, 0.45], [0.22, 0.07, 0.45], [0.22, 0.07, 0.65], [-0.22, 0.07, 0.65]]); p.disc([0, 0.07, 0.3], 'y', 0.08, 'top dark')
    },
    laptop: (p) => {
      p.box([0, -0.42, 0.06], 1.1, 0.06, 0.7, 'dark'); p.face('top', [[-0.47, -0.39, 0.14], [0.47, -0.39, 0.14], [0.47, -0.39, 0.7], [-0.47, -0.39, 0.7]]); p.box([0, 0, 0], 1.1, 0.8, 0.06, 'metal')
    },
    tank: (p) => { p.rod([0, 0, 0], 'z', 1.45, 0.5); p.rod([0, 0, 1.45], 'z', 0.2, 0.1, 'metal') },
    phone: (p) => { p.box([0, 0, 0], 0.45, 0.1, 0.85, 'dark'); p.face('top', [[-0.17, 0.05, 0.1], [0.17, 0.05, 0.1], [0.17, 0.05, 0.75], [-0.17, 0.05, 0.75]]) },
  }
  Object.entries(MODELS).forEach(([kind, draw]) => { SHAPES[kind] = (g, s, turn) => draw(parts(g, s, turn)) })
  SHAPES.person = (g, s) => {
    const body = svg('g', { class: 'person' }, g)
    svg('rect', { x: -7 * s, y: -26 * s, width: 14 * s, height: 26 * s, rx: 7 * s }, body); svg('circle', { cx: 0, cy: -33 * s, r: 7.5 * s }, body)
  }
  SHAPES.cloud = (g, s) => [[-17, -14, 13], [0, -22, 17], [17, -14, 13], [0, -10, 14]].forEach(([cx, cy, r]) => svg('circle', { class: 'puff', cx: cx * s, cy: cy * s, r: r * s }, g))
  SHAPES.neuron = (g, s) => { svg('ellipse', { class: 'shade', cx: 0, cy: 0, rx: 18 * s, ry: 7 * s }, g); svg('circle', { class: 'top', cx: 0, cy: -21 * s, r: 21 * s }, g) }

  // Flat kinds face the reader instead of lying on the floor: what has no body but has a proper picture.
  // chart: a plot (a curve, points, arrows, bars) · matrix: numbers between brackets · token: a word as a chip.
  const INK = { ink: '#0a0a0a', grey: '#9a9a9a', blue: '#1d5fbf', red: '#c4242a', green: '#2e7d32', yellow: '#b7791f', orange: '#c2571a' }
  const TINT = { on: '#cfe0f7', hot: '#ffd0c9', ok: '#cdeed6' }
  const FLAT = {
    chart: (node) => [(node.w || 6) * U, (node.h || 4) * U],
    matrix: (node) => [node.rows[0].length * (node.cw || 38) + 14, node.rows.length * 30],
    token: (node) => [Math.max(44, String(node.text || '').length * 8.5 + 26), 32],
  }
  const flatBox = (node) => FLAT[node.kind](node).map((v) => v * (node.size || 1))
  const num = (v) => String(v).replace('.', ',').replace('-', '−')
  let clips = 0
  // A chart's marks, in the chart's own units. Each mark: { fn | curve | area | seg | arrow | bar | dot | text, color, label, dash }.
  const chartMarks = (g, node, marks) => {
    const [W, H] = flatBox(node), [x0, x1] = node.x || [0, 1], [y0, y1] = node.y || [0, 1]
    const X = (x) => -W / 2 + (x - x0) / (x1 - x0) * W, Y = (y) => -(y - y0) / (y1 - y0) * H
    const pts = (list) => list.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')
    const note = (x, y, text, color, anchor = 'start', dx = 9, dy = -9) => {
      if (text == null) return
      const t = svg('text', { class: 'note', x: X(x) + dx, y: Y(y) + dy, 'text-anchor': anchor }, g)
      t.textContent = text
      if (color) t.style.fill = INK[color]
    }
    const clip = `scene-clip-${++clips}`
    svg('rect', { x: -W / 2 - 2, y: -H - 2, width: W + 4, height: H + 4 }, svg('clipPath', { id: clip }, g))
    marks.forEach((m) => {
      const c = INK[m.color] || INK.ink
      if (m.fn) m = { ...m, curve: Array.from({ length: 81 }, (_, i) => [x0 + (x1 - x0) * i / 80, m.fn(x0 + (x1 - x0) * i / 80)]) }
      if (m.area) svg('polygon', { class: 'c-area', points: pts(m.area), style: `fill:${c}`, 'clip-path': `url(#${clip})` }, g)
      if (m.curve) { svg('polyline', { class: `c-line${m.dash ? ' dash' : ''}`, points: pts(m.curve), style: `stroke:${c}`, 'clip-path': `url(#${clip})` }, g); note(...m.curve[m.curve.length - 1], m.label, m.color, 'end', -4, -8) }
      const line = m.seg || m.arrow
      if (line) {
        const [[ax, ay], [bx, by]] = line.map(([x, y]) => [X(x), Y(y)])
        svg('line', { class: `c-line${m.dash ? ' dash' : ''}`, x1: ax, y1: ay, x2: bx, y2: by, style: `stroke:${c}`, ...(m.seg ? { 'clip-path': `url(#${clip})` } : {}) }, g)
        if (m.arrow) {
          const a = Math.atan2(by - ay, bx - ax), tip = (d, w) => `${bx - d * Math.cos(a) + w * Math.sin(a)},${by - d * Math.sin(a) - w * Math.cos(a)}`
          svg('polygon', { class: 'c-head', points: `${bx},${by} ${tip(11, 5)} ${tip(11, -5)}`, style: `fill:${c}` }, g)
        }
        m.arrow ? note(...line[1], m.label, m.color) : note((line[0][0] + line[1][0]) / 2, (line[0][1] + line[1][1]) / 2, m.label, m.color, 'middle', 0, -8)
      }
      if (m.bar) {
        const [x, y] = m.bar, w = (m.width || 0.6) / (x1 - x0) * W
        svg('rect', { class: 'c-bar', x: X(x) - w / 2, y: Math.min(Y(0), Y(y)), width: w, height: Math.abs(Y(y) - Y(0)), style: `fill:${COLORS[m.color] || COLORS.grey}` }, g)
        note(x, Math.max(y, 0), m.label, null, 'middle', 0, -7)
      }
      if (m.dot) { svg('circle', { class: 'c-dot', cx: X(m.dot[0]), cy: Y(m.dot[1]), r: m.r || 6, style: `fill:${c}` }, g); note(...m.dot, m.label, m.color) }
      if (m.text) note(...m.text, m.label, m.color, m.anchor || 'middle', 0, 4)
    })
  }
  SHAPES.chart = (g, s, turn, node) => {
    const [W, H] = flatBox(node), [x0, x1] = node.x || [0, 1], [y0, y1] = node.y || [0, 1]
    const X = (x) => -W / 2 + (x - x0) / (x1 - x0) * W, Y = (y) => -(y - y0) / (y1 - y0) * H
    const ax = y0 <= 0 && y1 >= 0 ? Y(0) : 0, ay = x0 <= 0 && x1 >= 0 ? X(0) : -W / 2
    ;(node.ticks?.x || []).forEach((x) => { if (node.grid) svg('line', { class: 'c-grid', x1: X(x), y1: 0, x2: X(x), y2: -H }, g); svg('text', { class: 'c-tick', x: X(x), y: ax + 5, 'dominant-baseline': 'hanging', 'text-anchor': 'middle' }, g).textContent = num(x) })
    ;(node.ticks?.y || []).forEach((y) => { if (node.grid) svg('line', { class: 'c-grid', x1: -W / 2, y1: Y(y), x2: W / 2, y2: Y(y) }, g); svg('text', { class: 'c-tick', x: ay - 7, y: Y(y) + 4, 'text-anchor': 'end' }, g).textContent = num(y) })
    svg('line', { class: 'c-axis', x1: -W / 2, y1: ax, x2: W / 2, y2: ax }, g); svg('line', { class: 'c-axis', x1: ay, y1: 0, x2: ay, y2: -H }, g)
    if (node.axes?.x) svg('text', { class: 'c-tick name', x: W / 2, y: ax - 7, 'text-anchor': 'end' }, g).textContent = node.axes.x
    if (node.axes?.y) svg('text', { class: 'c-tick name', x: ay + 7, y: -H + 4 }, g).textContent = node.axes.y
    chartMarks(g, node, node.draw || [])
  }
  // rows: the numbers; tint: { 'row,column' | 'row,*' | '*,column': on | hot | ok }
  const matrixCells = (g, node, rows, tint = {}) => {
    const [W, H] = flatBox(node), k = node.size || 1, cw = (W - 14 * k) / rows[0].length, ch = H / rows.length
    rows.forEach((row, r) => row.forEach((value, c) => {
      const state = tint[`${r},${c}`] || tint[`${r},*`] || tint[`*,${c}`], x = -W / 2 + 7 * k + c * cw, y = -H + r * ch
      if (state) svg('rect', { class: 'c-cell', x: x + 1, y: y + 2, width: cw - 2, height: ch - 4, rx: 4, style: `fill:${TINT[state]}` }, g)
      svg('text', { class: 'c-num', x: x + cw / 2, y: y + ch / 2, 'text-anchor': 'middle', dy: '.35em' }, g).textContent = typeof value === 'number' ? num(value) : value
    }))
  }
  SHAPES.matrix = (g, s, turn, node) => {
    const [W, H] = flatBox(node)
    svg('rect', { class: 'c-back', x: -W / 2, y: -H - 3, width: W, height: H + 6 }, g)
    ;[-1, 1].forEach((d) => svg('polyline', { class: 'c-bracket', points: `${d * (W / 2 - 6)},${-H - 3} ${d * W / 2},${-H - 3} ${d * W / 2},3 ${d * (W / 2 - 6)},3` }, g))
  }
  SHAPES.token = (g, s, turn, node) => {
    const [W, H] = flatBox(node)
    svg('rect', { class: 'top', x: -W / 2, y: -H, width: W, height: H, rx: 8 }, g)
    svg('text', { class: 'face', 'text-anchor': 'middle', dy: '.35em', y: -H / 2 }, g).textContent = node.text
  }

  const pill = (parent, y, cls) => {
    const g = svg('g', { class: `pill ${cls}`, transform: `translate(0,${y})` }, parent)
    svg('rect', { y: -10, height: 20, rx: 10 }, g)
    svg('text', { 'text-anchor': 'middle', dy: '.35em' }, g)
    return g
  }
  // k: how much larger text is drawn because the whole picture is shown smaller (see go)
  const setPill = (g, text, k = 1) => {
    g.style.display = text ? '' : 'none'
    if (!text) return
    g.lastChild.textContent = text
    const w = g.lastChild.getComputedTextLength() + 18 * k
    for (const [name, value] of [['x', -w / 2], ['width', w], ['y', -10 * k], ['height', 20 * k], ['rx', 10 * k]]) g.firstChild.setAttribute(name, value)
  }

  const flows = (step) => (step.flow || []).map((f) => (Array.isArray(f) ? { path: f } : f))

  // A typo in an id would otherwise draw a scene that silently lacks a part.
  const check = (cfg) => {
    const known = (id, where) => {
      if (!cfg.nodes[id]) throw new Error(`scene: ${where} names "${id}", which is not in nodes`)
    }
    for (const id in cfg.nodes) {
      const kind = cfg.nodes[id].kind || 'box'
      if (!SHAPES[kind]) throw new Error(`scene: node "${id}" has kind "${kind}"; use ${Object.keys(SHAPES).join(', ')}`)
    }
    ;(cfg.links || []).forEach(([a, b]) => { known(a, 'a link'); known(b, 'a link') })
    cfg.steps.forEach((s, n) => {
      const named = [...(s.show || []), ...Object.keys(s.state || {}), ...Object.keys(s.badge || {}), ...Object.keys(s.at || {}), ...Object.keys(s.chart || {}), ...Object.keys(s.cells || {}), ...Object.keys(s.rows || {}), ...flows(s).flatMap((f) => f.path)]
      named.forEach((id) => known(id, `step ${n + 1}`))
      ;(s.cut || []).forEach((pair) => {
        if (!(cfg.links || []).some(([a, b]) => `${a}>${b}` === pair)) throw new Error(`scene: step ${n + 1} cuts "${pair}", which is not a link (write "from>to")`)
      })
    })
  }

  window.scene = (target, cfg) => {
    const root = typeof target === 'string' ? document.querySelector(target) : target
    root.classList.add('scene')
    try { check(cfg) } catch (error) { root.textContent = error.message; throw error }

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const ids = Object.keys(cfg.nodes)
    const size = (id) => cfg.nodes[id].size || 1
    const kind = (id) => cfg.nodes[id].kind || 'box'
    const place = (id, step) => step?.at?.[id] || cfg.nodes[id].at
    const legend = cfg.legend || {}
    const grid = html('div', 'scene-grid', root)

    const tiles = {}
    const metrics = html('div', 'scene-metrics', grid)
    ;(cfg.metrics || []).forEach((name) => {
      const tile = html('div', 'tile', metrics)
      html('small', '', tile, name)
      tiles[name] = html('b', '', tile)
    })
    if (!cfg.metrics?.length) metrics.remove()

    const stage = html('div', 'scene-stage', grid)
    // The screen points a node covers at a place: its foot, and for a flat kind the corners of its box.
    const reachOf = (id, at) => {
      const [x, y] = iso(...at)
      if (!FLAT[kind(id)]) { const n = cfg.nodes[id], tall = n.dims ? n.dims[2] : HEIGHT[kind(id)] * size(id); return [[x, y], [x, y - Math.max(0, tall + size(id) * 0.75 - 1.5) * U]] }
      const [W, H] = flatBox(cfg.nodes[id])
      return [[x - W / 2 + 1.2 * U, y], [x + W / 2 - 1.2 * U, y], [x, y - H + 1.4 * U]]
    }
    const centre = (id, step) => { const [x, y] = iso(...place(id, step)); return FLAT[kind(id)] ? [x, y - flatBox(cfg.nodes[id])[1] / 2] : kind(id) === 'neuron' ? [x, y - 21 * size(id)] : [x, y] }
    const everywhere = ids.flatMap((id) => [cfg.nodes[id].at, ...cfg.steps.map((s) => s.at?.[id]).filter(Boolean)].flatMap((p) => reachOf(id, p)))
    const xs = everywhere.map((p) => p[0]), ys = everywhere.map((p) => p[1])
    const left = Math.min(...xs) - 2.2 * U, top = Math.min(...ys) - 2.2 * U
    const picture = svg('svg', { viewBox: `${left} ${top} ${Math.max(...xs) + 2.2 * U - left} ${Math.max(...ys) + 1.9 * U - top}`, role: 'img' }, stage)
    const defs = svg('defs', {}, picture)
    svg('path', { d: 'M0,0 L8,4 L0,8 z' }, svg('marker', { id: 'scene-arrow', viewBox: '0 0 8 8', refX: 7, refY: 4, markerUnits: 'userSpaceOnUse', markerWidth: 9, markerHeight: 9, orient: 'auto-start-reverse' }, defs))

    const linkLayer = svg('g', {}, picture), dotLayer = svg('g', {}, picture), nodeLayer = svg('g', {}, picture), labelLayer = svg('g', {}, picture)

    // shortcut: a link is drawn between the nodes' first places; give a node that a step moves no links.
    const links = (cfg.links || []).map(([a, b, both, label]) => {
      const [ax, ay] = cfg.nodes[a].at, [bx, by] = cfg.nodes[b].at
      const length = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / length, uy = (by - ay) / length
      let [x1, y1] = iso(ax + ux * 0.85 * size(a), ay + uy * 0.85 * size(a))
      let [x2, y2] = iso(bx - ux * 0.85 * size(b), by - uy * 0.85 * size(b))
      if ([a, b].some((id) => FLAT[kind(id)] || kind(id) === 'neuron')) {
        // from the edge of a flat node's box or of a neuron's sphere, towards the other end
        const A = centre(a), B = centre(b), dx = B[0] - A[0], dy = B[1] - A[1], far = Math.hypot(dx, dy)
        const out = (id) => { if (kind(id) === 'neuron') return 21 * size(id) + 6; if (!FLAT[kind(id)]) return 0.7 * size(id) * U; const [W, H] = flatBox(cfg.nodes[id]); return Math.min((W / 2 + 8) / Math.abs(dx / far || 1e-9), (H / 2 + 8) / Math.abs(dy / far || 1e-9)) }
        ;[x1, y1, x2, y2] = [A[0] + dx / far * out(a), A[1] + dy / far * out(a), B[0] - dx / far * out(b), B[1] - dy / far * out(b)]
      }
      const el = svg('line', { class: 'link', x1, y1, x2, y2, 'marker-end': 'url(#scene-arrow)' }, linkLayer)
      if (both) el.setAttribute('marker-start', 'url(#scene-arrow)')
      const tag = svg('text', { class: 'note', x: (x1 + x2) / 2, y: (y1 + y2) / 2, 'text-anchor': 'middle', dy: '.35em' }, linkLayer)
      return { a, b, el, tag, label }
    })

    const depth = (id) => { const [x, y, z = 0] = cfg.nodes[id].at; return x + y + z * 0.001 }
    const nodeEl = {}, labelEl = {}, badgeEl = {}, stepEl = {}
    ;[...ids].sort((a, b) => depth(a) - depth(b)).forEach((id) => {
      const node = cfg.nodes[id], flat = FLAT[kind(id)] && flatBox(node), tall = flat ? flat[1] : (node.dims ? node.dims[2] : HEIGHT[kind(id)] * size(id)) * U
      nodeEl[id] = svg('g', {}, nodeLayer)
      if (node.color) nodeEl[id].style.setProperty('--fill', COLORS[node.color] || node.color)
      if (node.dims) prism(nodeEl[id], ...node.dims)
      else SHAPES[kind(id)](nodeEl[id], size(id), node.turn, node)
      if (flat) stepEl[id] = svg('g', {}, nodeEl[id])
      else if (node.text) svg('text', { class: MODELS[kind(id)] ? 'face on-model' : 'face', 'text-anchor': 'middle', dy: '.35em', y: -tall }, nodeEl[id]).textContent = node.text
      labelEl[id] = svg('g', {}, labelLayer)
      labelEl[id].dataset.label = node.label || ''
      const reach = node.dims ? (node.dims[0] + node.dims[1]) / 2 * 0.62 : size(id) * (kind(id) === 'person' ? 0.25 : 0.8)
      pill(labelEl[id], flat ? (kind(id) === 'chart' ? 38 : 20) : reach * U + 14, 'label')
      badgeEl[id] = pill(labelEl[id], flat ? -tall - 20 : -tall - reach * U * 0.94 - 14, 'badge')
    })

    const key = html('ul', 'scene-legend', stage)
    for (const name in legend) {
      const li = html('li', '', key)
      html('i', '', li).style.background = legend[name]
      li.append(name)
    }

    const side = html('div', 'scene-side', grid)
    const caption = html('div', 'scene-text', side)
    caption.setAttribute('aria-live', 'polite')
    const count = html('small', '', caption), title = html('h3', '', caption), words = html('p', '', caption)
    const nav = html('div', 'scene-nav', side)
    const back = html('button', 'back', nav, '←'), next = html('button', 'next', nav)
    back.setAttribute('aria-label', 'Back')
    back.addEventListener('click', () => go(current - 1))
    next.addEventListener('click', () => go(current + 1))

    const bar = html('ol', 'scene-steps', grid)
    const marks = cfg.steps.map((step, n) => {
      const li = html('li', '', bar)
      const button = html('button', '', li, n + 1)
      button.title = step.name
      button.addEventListener('click', () => go(n))
      return li
    })

    root.tabIndex = 0
    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') go(current + 1)
      if (event.key === 'ArrowLeft') go(current - 1)
    })

    let current = 0
    let solid = null, tried = {}
    // A machine's sliders work on its figures with or without the 3D: read(params) gives the metrics and the words on the model.
    const play = cfg.machine?.controls && html('div', 'scene-play', stage), sliders = {}
    if (play) for (const c of cfg.machine.controls) {
      const row = html('label', '', play), name = html('span', '', row, c.label), input = html('input', '', row), value = html('output', '', row)
      Object.assign(input, { type: 'range', min: c.min, max: c.max, step: c.step || 1 })
      input.addEventListener('input', () => { tried[c.id] = Number(input.value); tell(cfg.steps[current]); solid?.set(tried) })
      sliders[c.id] = { row, input, value, unit: c.unit }
    }
    const goal = play && html('p', 'scene-goal', play)
    const tell = (step) => {
      const { metrics = {}, tags } = cfg.machine.read(tried)
      for (const id in sliders) { sliders[id].input.value = tried[id]; sliders[id].value.textContent = `${String(tried[id]).replace('.', ',')} ${sliders[id].unit || ''}` }
      for (const name in metrics) if (tiles[name]) tiles[name].textContent = metrics[name]
      if (tags) step.machine.tags = { ...step.machine.tags, ...tags }
      // one slider while he reads (the first, or the step's own `slider`), all of them when he is asked to find something
      for (const id in sliders) sliders[id].row.hidden = !step.machine.goal && id !== (step.machine.slider || cfg.machine.controls[0].id)
      const aim = step.machine.goal, met = aim?.test(tried)
      goal.textContent = aim ? (met ? `✓ ${aim.done}` : aim.text) : ''
      goal.classList.toggle('met', Boolean(met))
    }
    const go = (n) => {
      current = Math.max(0, Math.min(cfg.steps.length - 1, n))
      const step = cfg.steps[current], shown = new Set(step.show || ids)
      // A wide drawing on a narrow screen is shown at half size: its text is drawn up to 1.7 times larger to stay readable.
      const box = picture.getBoundingClientRect(), view = picture.viewBox.baseVal
      const k = box.width ? Math.min(1.7, Math.max(1, view.width / box.width, view.height / box.height)) : 1
      root.style.setProperty('--k', k); root.style.setProperty('--k2', Math.min(k, 1.25))

      ids.forEach((id) => {
        const state = step.state?.[id], [x, y] = iso(...place(id, step))
        nodeEl[id].setAttribute('class', `node${FLAT[kind(id)] ? ' flat' : ''}${shown.has(id) ? '' : ' gone'}${state ? ` is-${state}` : ''}`)
        nodeEl[id].style.transform = labelEl[id].style.transform = `translate(${x}px,${y}px)`
        labelEl[id].setAttribute('class', `tags${shown.has(id) ? '' : ' gone'}`)
        setPill(labelEl[id].firstChild, labelEl[id].dataset.label, k)
        setPill(badgeEl[id], step.badge?.[id], k)
        badgeEl[id].setAttribute('class', `pill badge${state ? ` is-${state}` : ''}`)
      })
      for (const id in stepEl) {
        const node = cfg.nodes[id]
        stepEl[id].replaceChildren()
        if (kind(id) === 'chart') chartMarks(stepEl[id], node, step.chart?.[id] || [])
        if (kind(id) === 'matrix') matrixCells(stepEl[id], node, step.rows?.[id] || node.rows, step.cells?.[id])
      }
      links.forEach(({ a, b, el, tag, label }) => {
        const gone = !shown.has(a) || !shown.has(b) || (step.cut || []).includes(`${a}>${b}`)
        el.classList.toggle('gone', gone); tag.classList.toggle('gone', gone)
        el.classList.toggle('lit', (step.lit || []).includes(`${a}>${b}`))
        tag.textContent = step.link?.[`${a}>${b}`] ?? label ?? ''
      })

      dotLayer.replaceChildren()
      flows(step).forEach((flow) => {
        const route = flow.path.map((id) => centre(id, step)), d = 'M' + route.map((p) => p.join(',')).join(' L')
        const time = 1.2 * (route.length - 1)
        for (let n = 0; n < (still ? 1 : 3); n++) {
          const dot = svg('circle', { class: 'dot', r: 4.5 }, dotLayer)
          if (legend[flow.kind]) dot.style.fill = legend[flow.kind]
          if (still) {
            dot.setAttribute('cx', (route[0][0] + route[1][0]) / 2)
            dot.setAttribute('cy', (route[0][1] + route[1][1]) / 2)
          } else {
            svg('animateMotion', { path: d, dur: `${time}s`, begin: `${(-n * time) / 3}s`, repeatCount: 'indefinite' }, dot)
          }
        }
      })

      // A metric keeps its last value until a later step changes it.
      const values = Object.assign({}, ...cfg.steps.slice(0, current + 1).map((s) => s.metrics || {}))
      for (const name in tiles) {
        const [value, tone] = [].concat(values[name] ?? '–')
        tiles[name].textContent = value
        tiles[name].parentNode.className = `tile ${tone || ''}`
      }

      marks.forEach((li, n) => {
        li.className = n < current ? 'done' : n === current ? 'here' : ''
        li.firstChild.toggleAttribute('aria-current', n === current)
      })
      count.textContent = `${current + 1} / ${cfg.steps.length}`
      title.textContent = step.name
      words.innerHTML = step.text || ''
      picture.setAttribute('aria-label', `${step.name}. ${words.textContent}`)
      back.disabled = current === 0
      next.disabled = current === cfg.steps.length - 1
      next.textContent = next.disabled ? step.name : `${cfg.steps[current + 1].name} →`
      if (play) {
        play.classList.toggle('idle', !step.machine)
        if (step.machine) { tried = { ...cfg.machine.start, ...step.machine.set }; tell(step) }
      }
      solid?.go(step)
      root.dispatchEvent(new CustomEvent('scene:step', { detail: { step: current, last: next.disabled } }))
    }
    // Frame the picture on what the current step shows, for a small still of the scene.
    const fit = () => {
      const step = cfg.steps[current], seen = (step.show || ids).flatMap((id) => reachOf(id, place(id, step)))
      const x0 = Math.min(...seen.map((p) => p[0])) - 1.4 * U, y0 = Math.min(...seen.map((p) => p[1])) - 2.3 * U
      picture.setAttribute('viewBox', `${x0} ${y0} ${Math.max(...seen.map((p) => p[0])) + 1.4 * U - x0} ${Math.max(...seen.map((p) => p[1])) + 1.7 * U - y0}`)
      go(current)
    }
    // page.html#4 opens on step 4.
    go((Number(location.hash.slice(1)) || 1) - 1)
    // Pill widths are measured from the text: measure again once the page's font has arrived.
    // The title and the text keep the height of the longest step, so the buttons under them stay where the thumb is.
    const settle = () => {
      const tallest = (el, write) => { el.style.minHeight = ''; el.style.minHeight = Math.max(...cfg.steps.map((s) => (write(s), el.offsetHeight))) + 'px' }
      tallest(title, (s) => { title.textContent = s.name }); tallest(words, (s) => { words.innerHTML = s.text || '' })
      go(current)
    }
    document.fonts?.ready.then(settle)
    let wide = 0
    new ResizeObserver(() => { const w = picture.getBoundingClientRect().width; if (Math.abs(w - wide) > 1) { wide = w; settle() } }).observe(picture)
    if (typeof target === 'string') volume()
    return { go, fit }

    async function volume() {
      try {
        if (!document.createElement('canvas').getContext('webgl2')) return
        const [{ start }, own] = await Promise.all([import(new URL('3d/scene3d.js', HERE)), cfg.machine && import(new URL(cfg.machine.file, location))])
        const es = document.documentElement.lang === 'es'
        const bar3d = html('div', 'scene-view', stage), hint = html('span', '', bar3d, es ? 'Arrastra para girar' : 'Glisse pour tourner'), flip = html('button', '', bar3d)
        const made = start({ root, stage, picture, cfg, ids, kind, size, place, centre, nodeEl, labelEl, links, legend, flows, flat: FLAT, models: MODELS, colors: COLORS, height: HEIGHT, machine: own, failed: () => show(false) })
        const show = (on) => {
          solid = on ? made : null
          root.classList.toggle('is-3d', on); if (!on) root.classList.remove('on-machine')
          flip.textContent = on ? (es ? 'En plano' : 'À plat') : 'En 3D'; hint.hidden = !on
          go(current)
        }
        flip.addEventListener('click', () => { const on = !solid; try { localStorage.setItem('learning:3d', on ? 'on' : 'off') } catch {} show(on) })
        let kept; try { kept = localStorage.getItem('learning:3d') } catch {}
        root.view3d = made
        show(kept !== 'off')
      } catch (error) { root.classList.remove('is-3d', 'on-machine'); solid = null; console.error(error) } // the flat drawing is still there
    }
  }
})()
