// A stepped isometric scene: scene(target, { nodes, links, metrics, legend, steps }).
// demo.html is the worked example; DIAGRAMS.md says when a lesson uses one.
(() => {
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

  const COLORS = { blue: '#bcd3ee', purple: '#d5c8ee', green: '#c6e0b8', red: '#eeb6ae', yellow: '#f3dfa0', grey: '#e3dfd6' }
  const HEIGHT = { box: 0.7, cylinder: 0.8, slab: 0.15, crowd: 0.6 }
  const PEOPLE = [[-0.5, -0.5], [0.1, -0.5], [-0.5, 0.1], [0.5, -0.1], [0, 0.1], [-0.2, 0.55], [0.5, 0.5]]

  const prism = (g, w, d, h) => {
    const a = -w / 2, b = w / 2, c = -d / 2, e = d / 2
    svg('polygon', { class: 'side l', points: points([[a, e, h], [b, e, h], [b, e, 0], [a, e, 0]]) }, g)
    svg('polygon', { class: 'side r', points: points([[b, c, h], [b, e, h], [b, e, 0], [b, c, 0]]) }, g)
    svg('polygon', { class: 'top', points: points([[a, c, h], [b, c, h], [b, e, h], [a, e, h]]) }, g)
  }
  const SHAPES = {
    box: (g, s) => prism(g, 1.3 * s, 1.3 * s, HEIGHT.box * s),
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
        const person = svg('g', { class: 'person', style: `--fill:${Object.values(COLORS)[n % 5]}` }, g)
        svg('rect', { x: px - 4, y: py - 15, width: 8, height: 15, rx: 4 }, person)
        svg('circle', { cx: px, cy: py - 19, r: 4.5 }, person)
      })
    },
  }

  const pill = (parent, x, y, cls) => {
    const g = svg('g', { class: `pill ${cls}`, transform: `translate(${x},${y})` }, parent)
    svg('rect', { y: -9, height: 18, rx: 9 }, g)
    svg('text', { 'text-anchor': 'middle', dy: '.35em' }, g)
    return g
  }
  const setPill = (g, text) => {
    g.style.display = text ? '' : 'none'
    if (!text) return
    const w = String(text).length * 6.7 + 16
    g.firstChild.setAttribute('x', -w / 2)
    g.firstChild.setAttribute('width', w)
    g.lastChild.textContent = text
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
      const named = [...(s.show || []), ...Object.keys(s.state || {}), ...Object.keys(s.badge || {}), ...flows(s).flatMap((f) => f.path)]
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
    const at = (id) => iso(...cfg.nodes[id].at)
    const legend = cfg.legend || {}

    const tiles = {}
    const metrics = html('div', 'scene-metrics', root)
    ;(cfg.metrics || []).forEach((name) => {
      const tile = html('div', 'tile', metrics)
      html('small', '', tile, name)
      tiles[name] = html('b', '', tile)
    })

    const xs = ids.map((id) => at(id)[0]), ys = ids.map((id) => at(id)[1])
    const left = Math.min(...xs) - 2.2 * U, top = Math.min(...ys) - 2.2 * U
    const picture = svg('svg', { viewBox: `${left} ${top} ${Math.max(...xs) + 2.2 * U - left} ${Math.max(...ys) + 1.9 * U - top}`, role: 'img' }, root)
    const defs = svg('defs', {}, picture)
    svg('path', { d: 'M0,0 L8,4 L0,8 z' }, svg('marker', { id: 'scene-arrow', viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs))

    const linkLayer = svg('g', {}, picture), dotLayer = svg('g', {}, picture), nodeLayer = svg('g', {}, picture), labelLayer = svg('g', {}, picture)

    const links = (cfg.links || []).map(([a, b, both]) => {
      const [ax, ay] = cfg.nodes[a].at, [bx, by] = cfg.nodes[b].at
      const length = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / length, uy = (by - ay) / length
      const [x1, y1] = iso(ax + ux * 0.85 * size(a), ay + uy * 0.85 * size(a))
      const [x2, y2] = iso(bx - ux * 0.85 * size(b), by - uy * 0.85 * size(b))
      const el = svg('line', { class: 'link', x1, y1, x2, y2, 'marker-end': 'url(#scene-arrow)' }, linkLayer)
      if (both) el.setAttribute('marker-start', 'url(#scene-arrow)')
      return { a, b, el }
    })

    const nodeEl = {}, labelEl = {}, badgeEl = {}
    ;[...ids].sort((a, b) => cfg.nodes[a].at[0] + cfg.nodes[a].at[1] - cfg.nodes[b].at[0] - cfg.nodes[b].at[1]).forEach((id) => {
      const node = cfg.nodes[id], kind = node.kind || 'box', [x, y] = at(id)
      nodeEl[id] = svg('g', { transform: `translate(${x},${y})`, style: `--fill:${COLORS[node.color] || node.color || COLORS.grey}` }, nodeLayer)
      SHAPES[kind](nodeEl[id], size(id))
      labelEl[id] = svg('g', {}, labelLayer)
      setPill(pill(labelEl[id], x, y + size(id) * U * 0.8 + 12, 'label'), node.label)
      badgeEl[id] = pill(labelEl[id], x, y - HEIGHT[kind] * size(id) * U - size(id) * U * 0.75 - 12, 'badge')
    })

    const key = html('ul', 'scene-legend', root)
    for (const name in legend) {
      const li = html('li', '', key)
      html('i', '', li).style.background = legend[name]
      li.append(name)
    }

    const bar = html('ol', 'scene-steps', root)
    const marks = cfg.steps.map((step, n) => {
      const li = html('li', '', bar)
      html('button', '', li, n + 1).addEventListener('click', () => go(n))
      html('span', '', li, step.name)
      return li
    })

    const caption = html('div', 'scene-text', root)
    caption.setAttribute('aria-live', 'polite')
    const count = html('small', '', caption), words = html('p', '', caption)
    const nav = html('div', 'scene-nav', root)
    const back = html('button', 'back', nav, '←'), next = html('button', 'next', nav)
    back.setAttribute('aria-label', 'Back')
    back.addEventListener('click', () => go(current - 1))
    next.addEventListener('click', () => go(current + 1))
    root.tabIndex = 0
    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') go(current + 1)
      if (event.key === 'ArrowLeft') go(current - 1)
    })

    let current = 0
    const go = (n) => {
      current = Math.max(0, Math.min(cfg.steps.length - 1, n))
      const step = cfg.steps[current], shown = new Set(step.show || ids)

      ids.forEach((id) => {
        const state = step.state?.[id]
        nodeEl[id].setAttribute('class', `node${shown.has(id) ? '' : ' gone'}${state ? ` is-${state}` : ''}`)
        labelEl[id].setAttribute('class', shown.has(id) ? '' : 'gone')
        setPill(badgeEl[id], step.badge?.[id])
        badgeEl[id].classList.toggle('is-hot', state === 'hot')
      })
      links.forEach(({ a, b, el }) => el.classList.toggle('gone', !shown.has(a) || !shown.has(b) || (step.cut || []).includes(`${a}>${b}`)))

      dotLayer.replaceChildren()
      flows(step).forEach((flow) => {
        const route = flow.path.map(at), d = 'M' + route.map((p) => p.join(',')).join(' L')
        const time = 1.2 * (route.length - 1)
        for (let n = 0; n < (still ? 1 : 3); n++) {
          const dot = svg('circle', { class: 'dot', r: 4.5, fill: legend[flow.kind] || 'var(--accent, #b5470b)' }, dotLayer)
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
      count.textContent = `${current + 1} / ${cfg.steps.length} · ${step.name}`
      words.innerHTML = step.text || ''
      picture.setAttribute('aria-label', words.textContent)
      back.disabled = current === 0
      next.disabled = current === cfg.steps.length - 1
      next.textContent = next.disabled ? '✓' : `${cfg.steps[current + 1].name} →`
    }
    go(0)
  }
})()
