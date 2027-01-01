// A stepped isometric scene: scene(target, { nodes, links, metrics, legend, steps }).
// demo.html is the worked example; DIAGRAMS.md (teach skill) says when a lesson uses one.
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

  const COLORS = { white: '#ffffff', grey: '#e4e4e4', blue: '#c9dcf4', green: '#cfe8cf', yellow: '#f6e3a6', red: '#f4c4bb', ink: '#4a4a4a' }
  const CROWD = ['#c9dcf4', '#f6e3a6', '#cfe8cf', '#f4c4bb', '#ffffff']
  const HEIGHT = { box: 0.7, cell: 0.6, cylinder: 0.8, slab: 0.15, crowd: 0.6 }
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

  const pill = (parent, y, cls) => {
    const g = svg('g', { class: `pill ${cls}`, transform: `translate(0,${y})` }, parent)
    svg('rect', { y: -10, height: 20, rx: 10 }, g)
    svg('text', { 'text-anchor': 'middle', dy: '.35em' }, g)
    return g
  }
  const setPill = (g, text) => {
    g.style.display = text ? '' : 'none'
    if (!text) return
    g.lastChild.textContent = text
    const w = g.lastChild.getComputedTextLength() + 18
    g.firstChild.setAttribute('x', -w / 2)
    g.firstChild.setAttribute('width', w)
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
      const named = [...(s.show || []), ...Object.keys(s.state || {}), ...Object.keys(s.badge || {}), ...Object.keys(s.at || {}), ...flows(s).flatMap((f) => f.path)]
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
    const everywhere = ids.flatMap((id) => [cfg.nodes[id].at, ...cfg.steps.map((s) => s.at?.[id]).filter(Boolean)].map((p) => iso(...p)))
    const xs = everywhere.map((p) => p[0]), ys = everywhere.map((p) => p[1])
    const left = Math.min(...xs) - 2.2 * U, top = Math.min(...ys) - 2.2 * U
    const picture = svg('svg', { viewBox: `${left} ${top} ${Math.max(...xs) + 2.2 * U - left} ${Math.max(...ys) + 1.9 * U - top}`, role: 'img' }, stage)
    const defs = svg('defs', {}, picture)
    svg('path', { d: 'M0,0 L8,4 L0,8 z' }, svg('marker', { id: 'scene-arrow', viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs))

    const linkLayer = svg('g', {}, picture), dotLayer = svg('g', {}, picture), nodeLayer = svg('g', {}, picture), labelLayer = svg('g', {}, picture)

    // shortcut: a link is drawn between the nodes' first places; give a node that a step moves no links.
    const links = (cfg.links || []).map(([a, b, both]) => {
      const [ax, ay] = cfg.nodes[a].at, [bx, by] = cfg.nodes[b].at
      const length = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / length, uy = (by - ay) / length
      const [x1, y1] = iso(ax + ux * 0.85 * size(a), ay + uy * 0.85 * size(a))
      const [x2, y2] = iso(bx - ux * 0.85 * size(b), by - uy * 0.85 * size(b))
      const el = svg('line', { class: 'link', x1, y1, x2, y2, 'marker-end': 'url(#scene-arrow)' }, linkLayer)
      if (both) el.setAttribute('marker-start', 'url(#scene-arrow)')
      return { a, b, el }
    })

    const depth = (id) => { const [x, y, z = 0] = cfg.nodes[id].at; return x + y + z * 0.001 }
    const nodeEl = {}, labelEl = {}, badgeEl = {}
    ;[...ids].sort((a, b) => depth(a) - depth(b)).forEach((id) => {
      const node = cfg.nodes[id], tall = (node.dims ? node.dims[2] : HEIGHT[kind(id)] * size(id)) * U
      nodeEl[id] = svg('g', {}, nodeLayer)
      if (node.color) nodeEl[id].style.setProperty('--fill', COLORS[node.color] || node.color)
      if (node.dims) prism(nodeEl[id], ...node.dims)
      else SHAPES[kind(id)](nodeEl[id], size(id))
      if (node.text) svg('text', { class: 'face', 'text-anchor': 'middle', dy: '.35em', y: -tall }, nodeEl[id]).textContent = node.text
      labelEl[id] = svg('g', {}, labelLayer)
      labelEl[id].dataset.label = node.label || ''
      const reach = node.dims ? (node.dims[0] + node.dims[1]) / 2 * 0.62 : size(id) * 0.8
      pill(labelEl[id], reach * U + 14, 'label')
      badgeEl[id] = pill(labelEl[id], -tall - reach * U * 0.94 - 14, 'badge')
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
    const go = (n) => {
      current = Math.max(0, Math.min(cfg.steps.length - 1, n))
      const step = cfg.steps[current], shown = new Set(step.show || ids)

      ids.forEach((id) => {
        const state = step.state?.[id], [x, y] = iso(...place(id, step))
        nodeEl[id].setAttribute('class', `node${shown.has(id) ? '' : ' gone'}${state ? ` is-${state}` : ''}`)
        nodeEl[id].style.transform = labelEl[id].style.transform = `translate(${x}px,${y}px)`
        labelEl[id].setAttribute('class', `tags${shown.has(id) ? '' : ' gone'}`)
        setPill(labelEl[id].firstChild, labelEl[id].dataset.label)
        setPill(badgeEl[id], step.badge?.[id])
        badgeEl[id].setAttribute('class', `pill badge${state ? ` is-${state}` : ''}`)
      })
      links.forEach(({ a, b, el }) => el.classList.toggle('gone', !shown.has(a) || !shown.has(b) || (step.cut || []).includes(`${a}>${b}`)))

      dotLayer.replaceChildren()
      flows(step).forEach((flow) => {
        const route = flow.path.map((id) => iso(...place(id, step))), d = 'M' + route.map((p) => p.join(',')).join(' L')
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
      root.dispatchEvent(new CustomEvent('scene:step', { detail: { step: current, last: next.disabled } }))
    }
    // Frame the picture on what the current step shows, for a small still of the scene.
    const fit = () => {
      const step = cfg.steps[current], seen = (step.show || ids).map((id) => iso(...place(id, step)))
      const x0 = Math.min(...seen.map((p) => p[0])) - 1.4 * U, y0 = Math.min(...seen.map((p) => p[1])) - 2.3 * U
      picture.setAttribute('viewBox', `${x0} ${y0} ${Math.max(...seen.map((p) => p[0])) + 1.4 * U - x0} ${Math.max(...seen.map((p) => p[1])) + 1.7 * U - y0}`)
    }
    // page.html#4 opens on step 4.
    go((Number(location.hash.slice(1)) || 1) - 1)
    // Pill widths are measured from the text: measure again once the page's font has arrived.
    document.fonts?.ready.then(() => go(current))
    return { go, fit }
  }
})()
