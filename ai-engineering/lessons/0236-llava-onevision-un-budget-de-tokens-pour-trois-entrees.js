// The scene of the lesson: the visual-token budget of LLaVA-OneVision, counted by hand for its three inputs.
// From the repo's lesson: a 384 px view through SigLIP gives 729 tokens; one image = AnyRes with up to 9 tiles + 1 base view, 7 290;
// up to 12 images of 729, 8 748; up to 32 frames pooled to 196 tokens, 6 272; the band « roughly 6 000 to 9 000 »;
// the toy budget of 4 096 and the stage mixes 100/0/0, 50/30/20, 40/30/30 of its code/main.py (examples of the code, not the paper's figures).
// Recomputed: 384 / 14 = 27.4 → 27, 27 × 27 = 729; 10 × 729 = 7 290; 12 × 729 = 8 748; 32 × 729 = 23 328; 14 × 14 = 196; 729 / 196 = 3.7;
// 32 × 196 = 6 272; 16 × 196 = 3 136; 27 / 3 = 9, 9 × 9 = 81, 32 × 81 = 2 592; 12 × 7 290 = 87 480.
// A view is its grid of patches, a sample its squares (one per view), a total a bar. Blue is the single image, yellow several images,
// green the video, red what goes over the budget.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color = 'grey', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const k = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ' ')
// a grid of n × n cells drawn on a 27 × 27 square
const lattice = (n) => Array.from({ length: n + 1 }, (_, i) => i * 27 / n).flatMap((v, i) => [{ seg: [[v, 0], [v, 27]], color: i % n ? 'grey' : 'ink' }, { seg: [[0, v], [27, v]], color: i % n ? 'grey' : 'ink' }])
// one view of 729 tokens: a square with its count
const view = (x, y, color, label = '729') => [{ area: [[x, y], [x + 2.6, y], [x + 2.6, y + 2.6], [x, y + 2.6]], color },
  ...[[[x, y], [x + 2.6, y]], [[x + 2.6, y], [x + 2.6, y + 2.6]], [[x + 2.6, y + 2.6], [x, y + 2.6]], [[x, y + 2.6], [x, y]]].map((seg) => ({ seg, color })), say(x + 1.3, y + 1.3, label, 'ink')]
const TILES = [0, 2.8, 5.6].flatMap((y) => [0, 2.8, 5.6].flatMap((x) => view(x, y, 'blue')))
const IMAGES = [0, 2.8, 5.6].flatMap((y) => [0, 3.1, 6.2, 9.3].flatMap((x) => view(x, y, 'yellow')))
const frame = { at: [0, 0], kind: 'chart', w: 6, h: 6, x: [-1, 28], y: [-1, 28] }
const bars = (top, ticks, names) => ({ at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 3.6], y: [0, top], ticks: { y: ticks }, axes: { y: 'tokens visuels' }, draw: names.map((n, i) => say(i + 1, -top * 0.065, n)) })
const line = (y, label, color = 'ink') => [{ seg: [[0.4, y], [3.6, y]], dash: true, color }, say(3.55, y * 1.02, label, color, 'end')]
const stage = (n, parts) => parts.map((v, i) => v ? { bar: [n - 0.3 + i * 0.3, v], width: 0.27, label: String(v), color: ['blue', 'yellow', 'green'][i] } : null).filter(Boolean)
window.SCENE = {
  nodes: {
    fine: { ...frame, label: 'Une vue de 384 px' },
    coarse: { ...frame, label: 'Une frame après pooling' },
    views: { at: [0, 0], kind: 'chart', w: 9, h: 6.6, x: [-0.5, 12.5], y: [-0.7, 8.8] },
    raw: bars(26000, [5000, 10000, 15000, 20000], ['1 image', '12 images', '32 frames']),
    band: bars(11000, [6000, 9000], ['1 image', '12 images', '32 frames']),
    mine: bars(7600, [2000, 6000], ['32 × 196', '16 × 196', '32 × 81']),
    stages: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 3.6], y: [0, 120], ticks: { y: [50, 100] }, axes: { y: '% des exemples' },
      draw: ['1. images seules', '2. mélange', '3. ton produit'].map((n, i) => say(i + 1, -8, n)) },
  },
  metrics: ['Entrée', 'Calcul', 'Tokens visuels'],
  legend: { 'une image': '#1d5fbf', 'plusieurs images': '#b7791f', 'vidéo': '#2e7d32', 'hors budget': '#c4242a' },
  steps: [
    { name: 'Une vue = 729 tokens', text: 'LLaVA-OneVision veut un seul <i>VLM</i> (modèle qui lit image et texte) pour trois entrées : une image, plusieurs images, une vidéo. Tout se compte en vues. L\'<i>encoder</i> lit une vue de 384 px par carrés de 14 px, les <i>patchs</i> : 384 / 14 = 27 de côté, donc 27 × 27 = <b>729 tokens visuels</b> par vue.',
      show: ['fine'], chart: { fine: [...lattice(27), say(13.5, 29.3, '27 × 27 = 729 tokens', 'ink')] },
      metrics: { Entrée: 'une vue', Calcul: '27 × 27', 'Tokens visuels': '729' } },
    { name: 'Une image : 7 290', text: 'Une image seule doit livrer ses détails, le petit texte surtout. On la découpe donc en tuiles, comme dans AnyRes : jusqu\'à 9 tuiles, plus une vue d\'ensemble. Chaque morceau est une vue de 729 tokens : (9 + 1) × 729 = <b>7 290</b>.',
      show: ['views'], chart: { views: [...TILES, ...view(9.7, 2.8, 'blue'), say(11, 6, 'vue d\'ensemble', 'blue'), say(4.1, -0.45, '9 tuiles', 'blue')] },
      metrics: { Entrée: 'une image', Calcul: '(9 + 1) × 729', 'Tokens visuels': '7 290' } },
    { name: 'Plusieurs images : 8 748', text: 'Avec plusieurs images, on ne découpe plus : chacune entre comme une seule vue de 729 tokens. Jusqu\'à 12 images : 12 × 729 = <b>8 748</b>. Si on gardait les tuiles, ce serait 12 × 7 290 = 87 480 tokens, dix fois trop.',
      show: ['views'], chart: { views: [...IMAGES, say(5.95, -0.45, '12 images, une vue chacune', 'yellow')] },
      metrics: { Entrée: '12 images', Calcul: '12 × 729', 'Tokens visuels': '8 748' } },
    { name: 'La vidéo déborde', text: 'Une vidéo entre comme une suite d\'images fixes, les <i>frames</i> : jusqu\'à 32. À 729 tokens chacune, cela fait 32 × 729 = <b>23 328</b>, près de trois fois les deux autres entrées. La vidéo prendrait toute la place dans le contexte du LLM, et coûterait trois fois plus par exemple.',
      show: ['raw'], chart: { raw: [{ bar: [1, 7290], label: '7 290', color: 'blue' }, { bar: [2, 8748], label: '8 748', color: 'yellow' }, { bar: [3, 23328], label: '23 328', color: 'red' }] },
      metrics: { Entrée: '32 frames', Calcul: '32 × 729', 'Tokens visuels': ['23 328', 'bad'] } },
    { name: 'Pooling : 729 → 196', text: 'Le remède : rétrécir la grille de chaque frame, de 27 × 27 à 14 × 14. Chaque nouvelle case est une moyenne de ses voisines (interpolation bilinéaire) : c\'est le <i>pooling</i>. Il reste 14 × 14 = <b>196 tokens</b> par frame, 3,7 fois moins, et deux cases voisines dans l\'image restent voisines.',
      show: ['coarse'], chart: { coarse: [...lattice(14).map((m) => ({ ...m, color: m.color === 'ink' ? 'green' : 'grey' })), say(13.5, 29.3, '14 × 14 = 196 tokens', 'green')] },
      metrics: { Entrée: 'une frame', Calcul: '14 × 14', 'Tokens visuels': '196' } },
    { name: 'Trois totaux, une même bande', text: 'La vidéo tombe à 32 × 196 = <b>6 272</b>. Les trois entrées tiennent maintenant entre 6 000 et 9 000 tokens au plus. Le budget est le même, réparti autrement : du détail pour une image, du nombre pour plusieurs, de la durée pour la vidéo. Aucune entrée n\'écrase les autres.',
      show: ['band'], chart: { band: [{ area: [[0.4, 6000], [3.6, 6000], [3.6, 9000], [0.4, 9000]], color: 'ink' }, { bar: [1, 7290], label: '7 290', color: 'blue' }, { bar: [2, 8748], label: '8 748', color: 'yellow' }, { bar: [3, 6272], label: '6 272', color: 'green' }] },
      metrics: { Entrée: 'les trois', Calcul: '32 × 196', 'Tokens visuels': ['6 000 à 9 000', 'good'] } },
    { name: 'Avec ton budget à toi', text: 'Ton LLM n\'accorde que 4 096 tokens visuels (le budget d\'exemple du code du dépôt). 32 frames à 196 : 6 272, trop. Deux sorties : moins de frames, 16 × 196 = <b>3 136</b> ; ou un pooling plus fort, 27 / 3 = 9, donc 9 × 9 = 81 tokens, et 32 × 81 = <b>2 592</b>. Tu paies en durée couverte ou en détail par frame.',
      show: ['mine'], chart: { mine: [...line(4096, 'budget : 4 096', 'red'), { bar: [1, 6272], label: '6 272', color: 'red' }, { bar: [2, 3136], label: '3 136', color: 'green' }, { bar: [3, 2592], label: '2 592', color: 'green' }] },
      metrics: { Entrée: 'vidéo', Calcul: '16 × 196 ou 32 × 81', 'Tokens visuels': '3 136 ou 2 592' } },
    { name: 'L\'ordre d\'entraînement', text: 'Reste l\'ordre des leçons données au modèle, le <i>curriculum</i>. D\'abord des images seules, en haute résolution, pour apprendre à bien voir ; puis le mélange des trois entrées, en repartant des mêmes poids ; puis le mélange de ton produit (les parts dessinées sont l\'exemple du code du dépôt). Commencer par la vidéo donne, dit le dépôt, un modèle qui voit moins bien.',
      show: ['stages'], chart: { stages: [{ bar: [1, 100], width: 0.27, label: '100', color: 'blue' }, ...stage(2, [50, 30, 20]), ...stage(3, [40, 30, 30])] },
      metrics: { Entrée: 'curriculum', Calcul: '–', 'Tokens visuels': '–' } },
  ],
}
}
