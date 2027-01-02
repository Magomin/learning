// The scene of the lesson. An invented example: the loss L(w) = (w − 3)², its slope 2(w − 3), and the rule of the repo's lesson,
// w = w − lr × gradient. Every figure is computed from those three lines.
// The flat scene is one plot of that curve; the point is the current w, the dashed line its slope, the arrows the steps taken.
// In 3D (the .3d.js beside this file) the curve is the cut edge of a landscape. The last three steps give it a second weight, in the same invented example:
// L(w₁, w₂) = (w₁ − 3)² + 0,25 w₂², which is the lesson's curve where w₂ = 0. Flat, those steps show its contour map.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const L = (w) => (w - 3) ** 2
const at = (w, color, label) => ({ dot: [w, L(w)], color, label })
const slope = (w) => ({ seg: [[w - 0.8, L(w) - 0.8 * 2 * (w - 3)], [w + 0.8, L(w) + 0.8 * 2 * (w - 3)]], dash: true, color: 'red' })
const hop = (from, to, color = 'blue') => ({ arrow: [[from, L(from)], [to, L(to)]], color })
// n steps of the rule from w₁ = 0 and w₂ = from; the slope along w₂ is 0,5 w₂
const walk = (lr, n, from = 0) => { const path = [[0, from]]; for (let i = 0; i < n; i++) { const [w, v] = path[i]; path.push([w - lr * 2 * (w - 3), v - lr * 0.5 * v]) } return path }
const loss2 = ([w, v]) => L(w) + 0.25 * v * v
const ring = (h) => ({ curve: Array.from({ length: 61 }, (_, i) => [3 - Math.sqrt(h) * Math.cos(i * Math.PI / 60), 2 * Math.sqrt(h) * Math.sin(i * Math.PI / 60)]), color: 'grey' })
const trail = (lr, n) => { const p = walk(lr, n, 4); return [...p.slice(1).map((b, i) => ({ seg: [p[i], b], color: 'blue' })), ...p.map((b) => ({ dot: b, color: 'blue', r: 4 })), { dot: p[0], color: 'red', label: 'départ' }] }
const say = (v, most) => String(Number(v.toFixed(most))).replace('.', ',').replace('-', '−')
const was = (w) => ({ dot: [w, L(w)], color: 'grey', r: 4 })
const START = { lr: 0.25, n: 1, run: 0, from: 0, deep: 1, fog: 0, slope: 0 } // whole at each step: the 3D keeps a value until it is given another
const SLICE = { zoom: 1.16, target: [0.17, 1.4, -0.5] }
window.SCENE = {
  machine: {
    file: '0003-descente-de-gradient.3d.js',
    // n: steps taken · from: w₂ at the start · deep: how much of the landscape is there · run: a new number starts a new descent
    start: START,
    controls: [{ id: 'lr', label: 'Learning rate', min: 0, max: 1.1, step: 0.01 }],
    read: ({ lr, n, from, slope: asked }) => {
      const end = walk(lr, n, from)[n], l = loss2(end), exact = Math.abs(l * 1e4 - Math.round(l * 1e4)) < 1e-6
      return { metrics: { 'Learning rate': say(lr, 2), 'Pas faits': lr ? String(n) : '0', w: from ? `${say(end[0], Math.abs(end[0]) < 10 ? 1 : 0)} ; ${say(end[1], 1)}` : say(end[0], 3), Loss: say(l, exact ? 4 : 2) },
        tags: { ball: from || n > 3 ? '' : `w = ${say(end[0], 3)}`, slope: asked ? `pente ${say(2 * (end[0] - 3), 2)}` : '' } }
    },
  },
  nodes: {
    plot: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-0.6, 6.6], y: [0, 10], ticks: { x: [0, 1.5, 3, 4.5, 6], y: [3, 6, 9] }, axes: { x: 'poids w', y: 'loss' },
      draw: [{ fn: L, color: 'ink' }] },
    carte: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-1, 7.5], y: [0, 5], ticks: { x: [0, 1.5, 3, 4.5, 6], y: [2, 4] }, axes: { x: 'poids w₁', y: 'poids w₂' },
      draw: [3, 6, 9, 12].map(ring) },
  },
  metrics: ['Learning rate', 'Pas faits', 'w', 'Loss'],
  legend: { 'pente': '#c4242a', 'pas': '#1d5fbf', 'loss sous 0,1': '#2e7d32' },
  steps: [
    { name: 'Perdu sur la courbe', show: ['plot'], machine: { set: { ...START, lr: 0, run: 1, fog: 1 }, ...SLICE }, text: 'La <i>loss</i> dit à quel point le modèle se trompe ; elle dépend du poids w. Ici L(w) = (w − 3)², un exemple inventé. On est à w = 0, loss 9. Le modèle ne voit pas la courbe entière : il ne connaît que l\'endroit où il se tient. Le reste est dans la brume.',
      chart: { plot: [at(0, 'red', 'w = 0, loss 9')] },
      metrics: { 'Learning rate': '0', 'Pas faits': '0', w: '0', Loss: '9' } },
    { name: 'La pente sous les pieds', show: ['plot'], machine: { set: { ...START, lr: 0, run: 1, fog: 1, slope: 1 }, ...SLICE }, text: 'Ce qu\'on peut calculer sur place, c\'est la pente, le <i>gradient</i> : 2 × (w − 3) = 2 × (0 − 3) = <b>−6</b>. Négatif : la loss descend quand w augmente. On ira donc vers la droite, à l\'opposé du signe. Le <i>learning rate</i> dira jusqu\'où.',
      chart: { plot: [slope(0), at(0, 'red', 'pente −6')] } },
    { name: 'Un pas : w = 1,5', show: ['plot'], machine: { set: { ...START, run: 2 }, ...SLICE }, text: 'La règle tient en une ligne : w ← w − <i>learning rate</i> × gradient. Avec un learning rate de 0,25 : 0 − 0,25 × (−6) = <b>1,5</b>. La loss tombe de 9 à 2,25. (La brume est levée pour toi, pas pour le modèle.)',
      chart: { plot: [was(0), hop(0, 1.5), at(1.5, 'blue', 'w = 1,5')] },
      metrics: { 'Learning rate': '0,25', 'Pas faits': '1', w: '1,5', Loss: '2,25' } },
    { name: 'Deuxième pas : w = 2,25', show: ['plot'], machine: { set: { ...START, run: 2, n: 2 }, ...SLICE }, text: 'Nouvelle pente : 2 × (1,5 − 3) = −3. Nouveau pas : 1,5 − 0,25 × (−3) = <b>2,25</b>. Le pas a rétréci tout seul, de 1,5 à 0,75, parce que la pente s\'aplatit près du fond.',
      chart: { plot: [was(0), hop(0, 1.5), was(1.5), hop(1.5, 2.25), at(2.25, 'blue', 'w = 2,25')] },
      metrics: { 'Pas faits': '2', w: '2,25', Loss: '0,5625' } },
    { name: 'Troisième pas : w = 2,625', show: ['plot'], machine: { set: { ...START, run: 2, n: 3 }, ...SLICE }, text: 'Pente −1,5, pas de 0,375 : w = <b>2,625</b>, loss 0,14. À chaque pas la distance au fond (w = 3) est divisée par deux. On s\'arrête quand la loss ne bouge presque plus.',
      chart: { plot: [was(0), hop(0, 1.5), was(1.5), hop(1.5, 2.25), was(2.25), hop(2.25, 2.625), at(2.625, 'green', 'w = 2,625')] },
      metrics: { 'Pas faits': '3', w: '2,625', Loss: '0,14' } },
    { name: 'Pas trop grand : on saute', show: ['plot'], machine: { set: { ...START, run: 3, lr: 1 }, ...SLICE }, text: 'On repart de w = 0 avec un learning rate de <b>1</b>. Le pas vaut 1 × 6 = 6 : on saute par-dessus le fond et on atterrit à w = 6, de l\'autre côté. La loss vaut toujours 9 : rien gagné.',
      chart: { plot: [was(0), hop(0, 6, 'red'), { dot: [6, L(6)], color: 'red' }, { text: [5.8, 9.5], label: 'w = 6, loss 9', color: 'red', anchor: 'end' }] },
      metrics: { 'Learning rate': '1', 'Pas faits': '1', w: '6', Loss: '9' } },
    { name: 'Et on revient', show: ['plot'], machine: { set: { ...START, run: 3, lr: 1, n: 2 }, ...SLICE }, text: 'À w = 6 la pente vaut +6 : le pas suivant ramène à 6 − 1 × 6 = <b>0</b>. Puis 6, puis 0, sans fin. Un learning rate encore plus grand ferait pire : chaque saut irait plus loin que le précédent.',
      chart: { plot: [was(6), hop(6, 0, 'red'), at(0, 'red', 'retour à w = 0')] },
      metrics: { 'Pas faits': '2', w: '0' } },
    { name: 'Pas trop petit : on rampe', show: ['plot'], machine: { set: { ...START, run: 4, lr: 0.01, n: 103 }, ...SLICE }, text: 'Learning rate de <b>0,01</b> : le premier pas vaut 0,01 × 6 = 0,06. La loss passe de 9 à 8,64. Ça descend, mais il faudra une centaine de pas (103) pour arriver là où 0,25 arrivait en trois. Les voici.',
      chart: { plot: [...walk(0.01, 95).filter((_, i) => i % 10 === 0).map(([w]) => was(w)), { text: [0.9, 6.5], label: 'un point tous les 10 pas', color: 'grey', anchor: 'start' }, at(walk(0.01, 103)[103][0], 'blue', 'après 103 pas')] },
      metrics: { 'Learning rate': '0,01', 'Pas faits': '103', w: '2,626', Loss: '0,14' } },
    { name: 'Deux poids : un paysage', show: ['carte'], text: 'Un vrai modèle a beaucoup de poids. Avec deux, la loss devient un relief : notre courbe n\'en était que la tranche, là où c\'est coupé. Sur les pentes raides, w₁ est presque au fond en trois pas. Mais le long de la vallée la pente est douce : après 12 pas, w₂ n\'est passé que de 4 à <b>0,8</b>. Le même <i>learning rate</i> sert aux deux.',
      machine: { set: { ...START, run: 5, n: 12, from: 4, deep: 4.6 }, tags: { start: 'départ', depth: 'w₂' } },
      chart: { carte: trail(0.25, 12) },
      metrics: { 'Learning rate': '0,25', 'Pas faits': '12', w: '3 ; 0,8', Loss: '0,16' } },
    { name: 'Hors de la vallée', show: ['carte'], text: 'Learning rate de <b>1,1</b> : la bille saute d\'un versant à l\'autre et atterrit chaque fois plus haut. La loss passe de 13 à 13,77, puis 18,83 : elle sort de la vallée. Pourtant w₂, lui, descendait bien. C\'est le versant le plus raide qui fixe la limite, ici 1.',
      machine: { set: { ...START, run: 6, n: 5, from: 4, deep: 4.6, lr: 1.1 }, tags: { start: 'départ', depth: 'w₂' } },
      chart: { carte: [...trail(1.1, 1), { text: [6.3, 1.3], label: 'les pas suivants sortent', color: 'blue', anchor: 'end' }] },
      metrics: { 'Learning rate': '1,1', 'Pas faits': '5', w: '10 ; 0,1', Loss: '55,73' } },
    { name: 'À toi', show: ['carte'], text: 'Même départ, <b>six pas</b>, pas un de plus. Trouve un learning rate qui amène la bille dans la zone verte. Essaie aussi 0,5, parfait tant qu\'il n\'y avait qu\'un poids.',
      machine: { set: { ...START, run: 7, n: 6, from: 4, deep: 4.6, lr: 0.1 }, tags: { start: 'départ', depth: 'w₂' }, goal: { text: 'À trouver : loss sous 0,1 en 6 pas.', test: ({ lr }) => loss2(walk(lr, 6, 4)[6]) < 0.1, done: 'Trouvé. À 0,5, w₁ y est mais w₂ traîne encore.' } },
      chart: { carte: trail(0.1, 6) },
      metrics: { 'Learning rate': '0,1', 'Pas faits': '6', w: '2,2 ; 2,9', Loss: '2,78' } },
  ],
}
}
