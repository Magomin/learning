// The scene of the lesson: the two points A = (1, 1) and B = (4, 5) of the repo's lesson, measured three ways
// (L1 = 7, L2 = 5, L∞ = 4, the repo's figures), then an invented example: a query q = (2, 1) and two candidates
// a = (4, 2) and b = (1, 2), whose nearest neighbour is b by L2 and a by cosine similarity. Recomputed here:
// L2(q, a) = 2.236, L2(q, b) = 1.414, cos(q, a) = 10 / (2.236 × 4.472) = 1, cos(q, b) = 4 / (2.236 × 2.236) = 0.8;
// brought to length 1, q and a land on (0.894, 0.447), b on (0.447, 0.894), L2 between them 0.632.
// Three plots at the same place, one shown per step: the grid with A and B, the three vectors as arrows, the same at length 1.
// Blue: L1. Green: L2. Yellow: L∞. Red: cosine. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const AB = [{ seg: [[1, 1], [4, 1]], dash: true, color: 'grey' }, { seg: [[4, 1], [4, 5]], dash: true, color: 'grey' }, say(2.5, 0.62, '3', 'grey', 'middle'), say(4.25, 3, '4', 'grey'),
  { dot: [1, 1] }, say(0.8, 0.6, 'A', 'ink', 'end'), { dot: [4, 5], label: 'B' }]
const L1 = [{ seg: [[1, 1], [4, 1]], color: 'blue' }, { seg: [[4, 1], [4, 5]], color: 'blue' }, say(4.25, 1.9, 'L1 = 3 + 4 = 7', 'blue')]
const L2 = [{ seg: [[1, 1], [4, 5]], color: 'green' }, say(2.3, 3.3, 'L2 = 5', 'green', 'end')]
const LINF = [{ seg: [[4.12, 1], [4.12, 5]], color: 'yellow' }, say(4.25, 4.1, 'L∞ = 4', 'yellow')]
const VECS = [{ arrow: [[0, 0], [4, 2]], label: 'a' }, { arrow: [[0, 0], [1, 2]], label: 'b' }, { arrow: [[0, 0], [2, 1]], color: 'ink' }, say(2.05, 0.72, 'q', 'ink')]
const NEAR = [{ seg: [[2, 1], [4, 2]], color: 'green' }, { seg: [[2, 1], [1, 2]], color: 'green' }, say(3, 1.05, '2,24', 'green'), say(1.55, 1.75, '1,41', 'green')]
const arc = (r, from, to) => Array.from({ length: 21 }, (_, i) => { const t = from + (to - from) * i / 20; return [r * Math.cos(t), r * Math.sin(t)] })
const ANGLE = [{ curve: arc(0.9, Math.atan2(1, 2), Math.atan2(2, 1)), color: 'red' }, say(0.95, 1.5, 'q et b : cos 0,8', 'red'), say(3.4, 2.15, 'q et a : cos 1', 'red', 'end')]
window.SCENE = {
  nodes: {
    grid: { at: [0, 0], kind: 'chart', w: 7.8, h: 6.5, x: [0, 7.2], y: [0, 6], grid: true, ticks: { x: [1, 2, 3, 4, 5, 6], y: [1, 2, 3, 4, 5] } },
    vecs: { at: [0, 0], kind: 'chart', w: 9, h: 5, x: [0, 5.4], y: [0, 3], grid: true, ticks: { x: [1, 2, 3, 4, 5], y: [1, 2] } },
    unit: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 1.8], y: [0, 1.2], ticks: { x: [0.5, 1], y: [0.5, 1] }, label: 'les trois vecteurs ramenés à la longueur 1',
      draw: [{ curve: arc(1, 0, Math.PI / 2), dash: true, color: 'grey' }] },
  },
  metrics: ['Mesure', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Deux points, un écart', text: 'Un point, c\'est un vecteur : une liste de nombres. A = (1, 1) et B = (4, 5). Leur écart se lit case par case : 4 − 1 = <b>3</b> vers la droite, 5 − 1 = <b>4</b> vers le haut. Une distance, c\'est une façon de réduire cet écart (3, 4) à un seul nombre. Cette façon s\'appelle une <i>norme</i>, et il y en a plusieurs.',
      show: ['grid'], chart: { grid: AB },
      metrics: { Mesure: '–', Calcul: 'B − A = (3, 4)', Résultat: '–' } },
    { name: 'L1 : on additionne les écarts', text: 'La norme <b>L1</b> additionne les écarts sans leur signe : 3 + 4 = <b>7</b>. C\'est le trajet à pied dans une ville en damier, sans couper les pâtés de maisons, d\'où son autre nom, <i>Manhattan distance</i>.',
      show: ['grid'], chart: { grid: [...AB, ...L1] },
      metrics: { Mesure: 'L1', Calcul: '3 + 4', Résultat: '7' } },
    { name: 'L2 : la ligne droite', text: 'La norme <b>L2</b> est la distance de l\'école, celle de Pythagore : chaque écart au carré, la somme, puis la racine. √(3² + 4²) = √(9 + 16) = √25 = <b>5</b>. Plus courte que L1 : elle coupe en diagonale.',
      show: ['grid'], chart: { grid: [...AB, ...L1, ...L2] },
      metrics: { Mesure: 'L2', Calcul: '√(9 + 16)', Résultat: '5' } },
    { name: 'L∞ : le plus grand écart', text: 'La norme <b>L∞</b> (« L infini ») ne garde que le plus grand écart : max(3, 4) = <b>4</b>. Elle répond à « quelle est la pire case ? ». Les trois se rangent toujours dans cet ordre : L∞ ≤ L2 ≤ L1, ici 4 ≤ 5 ≤ 7.',
      show: ['grid'], chart: { grid: [...AB, ...L1, ...L2, ...LINF] },
      metrics: { Mesure: 'L∞', Calcul: 'max(3, 4)', Résultat: '4' } },
    { name: 'Qui est le plus proche de q ?', text: 'Exemple inventé : une requête q = (2, 1) et deux candidats, a = (4, 2) et b = (1, 2). Avec L2 : de q à a, l\'écart est (2, 1), soit √(4 + 1) = <b>2,24</b> ; de q à b, l\'écart est (−1, 1), soit √(1 + 1) = <b>1,41</b>. Le plus proche voisin de q est <b>b</b>.',
      show: ['vecs'], chart: { vecs: [...VECS, ...NEAR] },
      metrics: { Mesure: 'L2', Calcul: '2,24 contre 1,41', Résultat: 'b gagne' } },
    { name: 'Cosine : la direction seule', text: 'La <i>cosine similarity</i> compare les directions : le <i>dot product</i> (on multiplie case par case et on additionne) divisé par les deux longueurs L2. q et a : (2 × 4 + 1 × 2) / (2,236 × 4,472) = 10 / 10 = <b>1</b>, même direction. q et b : (2 × 1 + 1 × 2) / (2,236 × 2,236) = 4 / 5 = <b>0,8</b>. Cette fois c\'est <b>a</b> le plus proche.',
      show: ['vecs'], chart: { vecs: [...VECS, ...ANGLE] },
      metrics: { Mesure: 'cosine', Calcul: '1 contre 0,8', Résultat: 'a gagne' } },
    { name: 'Longueur 1 : les deux d\'accord', text: 'Même données, deux voisins différents : la distance choisie décide de ce que « proche » veut dire. Pour des <i>embeddings</i> de texte, la longueur est du bruit (un texte deux fois plus long, même sujet) : on prend cosine. Ou bien on divise chaque vecteur par sa longueur : q et a tombent alors au même point, b à <b>0,63</b>, et L2 classe comme cosine.',
      show: ['unit'], chart: { unit: [{ arrow: [[0, 0], [0.447, 0.894]], label: 'b' }, { arrow: [[0, 0], [0.894, 0.447]], label: 'q et a' }, { seg: [[0.894, 0.447], [0.447, 0.894]], color: 'green' }, say(0.74, 0.74, 'L2 = 0,63', 'green')] },
      metrics: { Mesure: 'L2, longueur 1', Calcul: '0 contre 0,63', Résultat: 'a gagne' } },
  ],
}
}
