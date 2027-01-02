// The loss of lesson 0003 as a landscape of two weights, cut open like a model: L(w1, w2) = (w1 − 3)² + 0.25 × w2².
// The cut is at w2 = 0, where the formula is the lesson's own curve (w − 3)²: the black edge of the cut is that curve, with its figures.
// With one weight only a slice of the landscape is there; the second weight draws out the depth behind it.
// Simplified: the other half (w2 < 0) is the mirror of this one and is not drawn, the block is sawn flat at a loss of 14.2 though the real surface keeps rising,
// the heights are drawn at 0.28 of the widths, and the ball goes straight from point to point, through the air, where the rule only gives the points: it has no speed and never rolls.
// x is w1 − 3, y the loss, −z is w2. A point further than the block is drawn at its true place, in the air.
export const view = { az: 0.18, el: 0.5, size: [10, 9.3], target: [0.1, 1.45, -2.3] }
const SY = 0.28, TOP = 14.2, BASE = 0.8, LEFT = -4.05, RIGHT = 4.4, BEND = 0.25, NX = 96, NZ = 48, MAX = 110, BALL = 0.21, FACE = '#b9bdc4'
const loss = (x, w2) => x * x + BEND * w2 * w2, rim = (w2) => Math.sqrt(TOP - BEND * w2 * w2)

export const build = ({ THREE, mat, mesh, block }) => {
  const group = new THREE.Group(), add = (m) => { group.add(m); return m }

  // —— the landscape: its surface, and the faces left by the saw
  const mist = { value: 0 }, here = { value: new THREE.Vector3() }
  // contour lines at the heights engraved on the cut, the bottom in green, and the mist around the ball
  const drawn = (material, surface) => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { mist, here })
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 at;').replace('#include <begin_vertex>', '#include <begin_vertex>\nat = position;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 at; uniform float mist; uniform vec3 here;
          float level(float h, float wide) { float g = max(fwidth(h), 1e-5); return h < 0.5 ? 0.0 : 1.0 - smoothstep(wide - 0.5, wide + 0.5, abs(fract(h - 0.5) - 0.5) / g); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float high = at.y / ${SY};
          ${surface ? `diffuseColor.rgb *= mix(0.74, 1.0, smoothstep(0.0, 9.0, high));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.23, 0.28), 0.34 * level(high, 0.6));
          float floorAt = 1.0 - smoothstep(-1.0, 1.0, (high - 0.1) / max(fwidth(high), 1e-5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.30, 0.07), floorAt);` : ''}
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10, 0.12, 0.16), ${surface ? '0.62' : '0.4'} * level(high / 3.0, ${surface ? '1.0' : '0.7'}));`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.961, 0.961, 0.965), 0.95 * mist * smoothstep(0.75, 1.5, distance(at.xz, here.xz)));`)
    }
    material.customProgramCacheKey = () => `landscape-${surface}`
    return material
  }
  const grid = new THREE.BufferGeometry(), gp = new Float32Array((NX + 1) * (NZ + 1) * 3), gn = new Float32Array(gp.length), index = []
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, d = a + NX + 1; index.push(a, a + 1, d + 1, a, d + 1, d) }
  grid.setIndex(index); grid.setAttribute('position', new THREE.BufferAttribute(gp, 3)); grid.setAttribute('normal', new THREE.BufferAttribute(gn, 3))
  const sawn = new THREE.BufferGeometry(), sp = new Float32Array((2 * (NX + 2) + 2 * NZ + 3) * 18), sn = new Float32Array(sp.length)
  sawn.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sawn.setAttribute('normal', new THREE.BufferAttribute(sn, 3))
  let s = 0
  const put = (x, y, z, nx, ny, nz) => { sp[s] = x; sp[s + 1] = y; sp[s + 2] = z; sn[s] = nx; sn[s + 1] = ny; sn[s + 2] = nz; s += 3 }
  const edge = (i, w2) => (i < 0 ? LEFT : i > NX ? RIGHT : rim(w2) * (2 * i / NX - 1))
  const tall = (i, w2) => (i < 0 || i > NX ? TOP : loss(edge(i, w2), w2)) * SY
  const carve = (deep) => {
    for (let j = 0, k = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++, k += 3) {
      const w2 = deep * j / NZ, x = edge(i, w2), a = 2 * x * SY, b = 2 * BEND * w2 * SY, n = Math.hypot(a, 1, b)
      gp[k] = x; gp[k + 1] = loss(x, w2) * SY; gp[k + 2] = -w2; gn[k] = -a / n; gn[k + 1] = 1 / n; gn[k + 2] = b / n
    }
    s = 0
    for (let i = -1; i <= NX; i++) {
      const a = edge(i, 0), b = edge(i + 1, 0), ya = tall(i, 0), yb = tall(i + 1, 0)
      put(a, -BASE, 0, 0, 0, 1); put(b, -BASE, 0, 0, 0, 1); put(b, yb, 0, 0, 0, 1); put(a, -BASE, 0, 0, 0, 1); put(b, yb, 0, 0, 0, 1); put(a, ya, 0, 0, 0, 1)
      const c = edge(i, deep), d = edge(i + 1, deep), yc = tall(i, deep), yd = tall(i + 1, deep)
      put(d, -BASE, -deep, 0, 0, -1); put(c, -BASE, -deep, 0, 0, -1); put(c, yc, -deep, 0, 0, -1); put(d, -BASE, -deep, 0, 0, -1); put(c, yc, -deep, 0, 0, -1); put(d, yd, -deep, 0, 0, -1)
    }
    const top = TOP * SY
    for (let j = 0; j < NZ; j++) for (let side = 0; side < 2; side++) {
      const u = deep * j / NZ, v = deep * (j + 1) / NZ, a = side ? rim(u) : LEFT, b = side ? RIGHT : -rim(u), c = side ? RIGHT : -rim(v), d = side ? rim(v) : LEFT
      put(a, top, -u, 0, 1, 0); put(b, top, -u, 0, 1, 0); put(c, top, -v, 0, 1, 0); put(a, top, -u, 0, 1, 0); put(c, top, -v, 0, 1, 0); put(d, top, -v, 0, 1, 0)
    }
    put(LEFT, -BASE, -deep, -1, 0, 0); put(LEFT, -BASE, 0, -1, 0, 0); put(LEFT, top, 0, -1, 0, 0); put(LEFT, -BASE, -deep, -1, 0, 0); put(LEFT, top, 0, -1, 0, 0); put(LEFT, top, -deep, -1, 0, 0)
    put(RIGHT, -BASE, 0, 1, 0, 0); put(RIGHT, -BASE, -deep, 1, 0, 0); put(RIGHT, top, -deep, 1, 0, 0); put(RIGHT, -BASE, 0, 1, 0, 0); put(RIGHT, top, -deep, 1, 0, 0); put(RIGHT, top, 0, 1, 0, 0)
    for (const g of [grid, sawn]) { g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true }
    plinth.scale.z = (deep + 0.5) / 5.1
  }
  const plinth = add(mesh(block(RIGHT - LEFT + 0.5, 0.26, 5.1, 0.06).translate(0, 0, -5.1), mat('#4b4f57', { metal: 0.3, rough: 0.45 }), (LEFT + RIGHT) / 2, -BASE - 0.13, 0.25))
  for (const [shape, surface, color] of [[grid, true, '#e9ebee'], [sawn, false, FACE]]) add(mesh(shape, drawn(mat(color, { rough: 0.72 }), surface))).frustumCulled = false
  const front = Array.from({ length: 65 }, (_, i) => { const x = edge(i * NX / 64, 0); return new THREE.Vector3(x, loss(x, 0) * SY, 0) })
  add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(front), 128, 0.032, 10), drawn(mat('#141414', { rough: 0.5 }), false))).castShadow = false

  // —— what is engraved: the heights and w on the cut, w₂ along the sawn top
  const engraved = []
  const sign = (w, h, write) => {
    const c = document.createElement('canvas'), map = new THREE.CanvasTexture(c), K = 200
    c.width = w * K; c.height = h * K; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
    const draw = () => { const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = '#20242b'; g.textAlign = 'center'; g.textBaseline = 'middle'; write(g); map.needsUpdate = true }
    draw(); document.fonts?.load('500 40px Geist').then(draw).catch(() => {})
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
    engraved.push(m.material); return add(m)
  }
  const font = (g, size) => { g.font = `500 ${size}px Geist, system-ui, sans-serif` }
  const wide = RIGHT - LEFT, height = TOP * SY + BASE
  const face = (name) => { const m = sign(wide, height, (g) => {
    font(g, 0.36)
    const X = (w) => w - 3 - LEFT, Y = (l) => (TOP - l) * SY
    for (const w of [0, 1.5, 3, 4.5, 6]) { g.fillRect(X(w) - 0.014, Y(0) + 0.06, 0.028, 0.14); g.fillText(String(w).replace('.', ','), X(w), Y(0) + 0.44) }
    g.fillText(`${name} →`, X(6.98), Y(0) + 0.44)
    g.textAlign = 'left'; for (const l of [3, 6, 9, 12]) g.fillText(l, 0.14, Y(l) + 0.24)
    g.globalAlpha = 0.75; g.fillText('loss ↑', 0.5, Y(3) + 0.24)
  }); m.position.set((LEFT + RIGHT) / 2, height / 2 - BASE, 0.004); return m }
  const one = face('w'), two = face('w₁')
  const depths = [2, 4].map((w2) => {
    const m = sign(0.62, 0.8, (g) => { font(g, 0.58); g.fillRect(0.5, 0.38, 0.12, 0.04); g.fillText(w2, 0.26, 0.43) })
    m.rotation.x = -Math.PI / 2; m.position.set(RIGHT - 0.32, TOP * SY + 0.004, -w2); return m
  })

  // —— the descent: the ball, the slope under it, the points reached and the steps between them
  const orange = mat('#e8641f', { rough: 0.3, metal: 0.1 }), red = mat('#c4242a', { rough: 0.45 }), blue = mat('#1d5fbf', { rough: 0.4 })
  const ball = add(mesh(new THREE.SphereGeometry(BALL, 40, 28), orange))
  const arrow = add(new THREE.Group()), shaft = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 16).translate(0, 0.5, 0), red), tip = mesh(new THREE.ConeGeometry(0.13, 0.3, 24).translate(0, 0.15, 0), red)
  arrow.add(shaft, tip)
  const many = (shape) => { const m = new THREE.InstancedMesh(shape, blue, MAX); m.castShadow = true; m.frustumCulled = false; return add(m) }
  const dots = many(new THREE.SphereGeometry(1, 20, 14)), rods = many(new THREE.CylinderGeometry(1, 1, 1, 12))
  const X = new Float32Array(MAX + 1), W2 = new Float32Array(MAX + 1)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, upright = new THREE.Vector3(0, 1, 0)
  const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), flat = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), size = new THREE.Vector3()
  const point = (k, out) => out.set(X[k], loss(X[k], W2[k]) * SY, -W2[k])
  let deepWas = -1, lrWas = -1, fromWas = -1, lrSeen = 0, runWas = null, done = 0, rest = 0
  const begin = new THREE.Vector3()

  return {
    group,
    tags: { ball: () => [ball.position.x + 0.15, ball.position.y + 0.72, ball.position.z], slope: () => [ball.position.x + 2.1, ball.position.y + 0.05, ball.position.z], start: () => [begin.x - 0.1, begin.y + 0.9, begin.z], depth: [RIGHT + 0.75, TOP * SY + 0.1, -3] },
    update: (dt, { lr = 0, n = 1, run = 0, from = 0, deep = 1, fog = 0, slope = 0 }) => {
      if (Math.abs(deep - deepWas) > 1e-4) { carve(deep); deepWas = deep }
      one.visible = deep < 2; two.visible = !one.visible
      depths.forEach((g, i) => { g.visible = deep > 2 * i + 2.4 })
      const count = Math.round(n)

      // the rule of the lesson, one weight at a time: w ← w − learning rate × slope
      if (lr !== lrWas || from !== fromWas) {
        X[0] = -3; W2[0] = from
        for (let k = 0; k < MAX; k++) { X[k + 1] = X[k] - lr * 2 * X[k]; W2[k + 1] = W2[k] - lr * 2 * BEND * W2[k] }
        lrWas = lr; fromWas = from
        point(0, begin)
      }
      // a new descent waits at its start; the slider shows the whole path at once; a long one is played again
      if (runWas === null || Math.abs(run - runWas) > 0.02) { done = 0; rest = 0; runWas = run; lrSeen = lr }
      else if (Math.abs(lr - lrSeen) > 0.02) { done = count; rest = 0; lrSeen = lr }
      else if (done < count) done = Math.min(count, done + dt * (count <= 3 ? 1 : Math.max(1.6, count / 6)))
      else if (count > 3 && (rest += dt) > 3.5) { done = 0; rest = 0 }
      if (done > count || still) done = count

      const k = Math.min(Math.floor(done), count), pause = count > 20 ? 0 : 0.4, t = Math.max(0, (done - k - pause) / (1 - pause)), go = t * t * (3 - 2 * t)
      point(k, a); point(Math.min(k + 1, MAX), b)
      const x = X[k] + (X[k + 1] - X[k]) * go, w2 = W2[k] + (W2[k + 1] - W2[k]) * go
      b.lerpVectors(a, b, go) // where the ball is on its straight step
      const gx = 2 * x * SY, gz = -2 * BEND * w2 * SY, tilt = Math.hypot(gx, 1, gz)
      ball.position.set(b.x - gx / tilt * BALL, b.y + BALL / tilt, b.z - gz / tilt * BALL)
      here.value.copy(b); mist.value = fog
      engraved.forEach((e) => { e.opacity = 1 - 0.8 * fog })

      // the slope where the ball stands: the steeper, the longer
      const steep = Math.hypot(2 * X[k], 2 * BEND * W2[k]), long = Math.min(1.6, steep * 0.2)
      arrow.visible = go === 0 && steep > 0.05 && loss(X[k], W2[k]) < TOP && count <= 20 && (fog < 0.5 || slope > 0.5)
      if (arrow.visible) {
        d.set(-2 * X[k] / steep, -steep * SY, 2 * BEND * W2[k] / steep).normalize()
        arrow.quaternion.setFromUnitVectors(upright, d); arrow.position.copy(ball.position).addScaledVector(d, BALL * 0.8)
        const head = Math.min(1, long / 0.4); tip.scale.setScalar(head); tip.position.y = long - 0.3 * head + 0.04; shaft.scale.y = Math.max(0.01, long - 0.25 * head)
      }

      const thin = count > 20 ? 0.6 : 1, steps = k + (go > 0 ? 1 : 0)
      dots.count = k + 1; rods.count = steps
      for (let i = 0; i <= k; i++) { point(i, a); dots.setMatrixAt(i, m.makeScale(0.085 * thin, 0.085 * thin, 0.085 * thin).setPosition(a)) }
      for (let i = 0; i < steps; i++) {
        point(i, a); if (i < k) point(i + 1, flat); else flat.copy(b)
        d.subVectors(flat, a); const l = d.length() || 1e-6
        q.setFromUnitVectors(upright, d.divideScalar(l)); rods.setMatrixAt(i, m.compose(a.lerp(flat, 0.5), q, size.set(0.036 * thin, l, 0.036 * thin)))
      }
      dots.instanceMatrix.needsUpdate = rods.instanceMatrix.needsUpdate = true
    },
  }
}
