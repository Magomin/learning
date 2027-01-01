// The scene of the lesson. An invented example: six points with no label, K-Means with K = 2 as the repo's lesson runs it
// (two of the points taken as first centroids, assign each point to the nearest, move each centroid to the mean of its points, repeat).
// Recomputed here: centroids (1, 2) and (3, 3) → (1,5 ; 1,5) and (6,75 ; 5,25) → (2, 2) and (8, 6); inertia 108 → 30,5 → 15,875 → 8.
// Best inertia for K = 1 … 6 (every split tried): 86 · 8 · 5 · 2 · 1 · 0. A seventh point (5, 7) then joins: K-Means drags the green
// centroid to (7,25 ; 6,25); DBSCAN with eps = 2,5 and min_samples = 3 (the point counts itself, as in the repo's code) leaves it as noise.
// Two plots at the same place, one shown per step: the points (equal units on both axes, so a circle is a circle) and inertia against K.
// grey = not assigned, blue and green = the two groups, a cross = a centroid, red = noise.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = [[1, 2], [2, 1], [3, 3], [7, 5], [8, 7], [9, 6]], NEW = [5, 7]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
// the six points, coloured by the group each is in ('' = none yet)
const pts = (groups) => P.map((p, i) => ({ dot: p, color: groups[i] === 'b' ? 'blue' : groups[i] === 'g' ? 'green' : 'grey', r: 8 }))
// a centroid; the blue one's place is written at a fixed spot right of its group, the green one's below right of the cross
const cross = ([x, y], color, label) => [{ seg: [[x - 0.4, y - 0.4], [x + 0.4, y + 0.4]], color }, { seg: [[x - 0.4, y + 0.4], [x + 0.4, y - 0.4]], color }, ...(label ? [color === 'blue' ? say(3.8, 1.1, label, color) : say(x + 0.6, y - 0.9, label, color)] : [])]
const move = (from, to, color) => ({ arrow: [from, to], color })
const ring = ([x, y], r, color) => ({ curve: Array.from({ length: 73 }, (_, i) => [x + r * Math.cos(i / 36 * Math.PI), y + r * Math.sin(i / 36 * Math.PI)]), dash: true, color })
const KEY = [say(12.4, 0.7, 'croix : centroïde', 'ink', 'end')]
const INERTIA = [86, 8, 5, 2, 1, 0]
window.SCENE = {
  nodes: {
    plot: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 12.6], y: [0, 8.4], ticks: { x: [2, 4, 6, 8, 10], y: [2, 4, 6, 8] } },
    elbow: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.3, 6.7], y: [0, 100], ticks: { x: [1, 2, 3, 4, 5, 6], y: [50] }, label: 'inertie selon le nombre de groupes K' },
  },
  metrics: ['Centroïde bleu', 'Centroïde vert', 'Inertie'],
  steps: [
    { name: 'Six points, aucune étiquette', text: 'Jusqu\'ici chaque exemple venait avec sa réponse. Ici, rien : six points (exemple inventé), et personne pour dire qui va avec qui. L\'<i>unsupervised learning</i> (apprendre sans réponses) cherche la structure tout seul. Premier outil, <b>K-Means</b> : on lui demande K groupes, ici K = 2.',
      show: ['plot'], chart: { plot: pts('') },
      metrics: { 'Centroïde bleu': '–', 'Centroïde vert': '–', Inertie: '–' } },
    { name: 'Deux centroïdes posés au hasard', text: 'Un <b>centroïde</b> est le centre d\'un groupe. On ne connaît pas encore les groupes, alors on en pose deux au hasard, sur deux des points : (1, 2) pour le bleu, (3, 3) pour le vert. Mauvais départ, exprès.',
      show: ['plot'], chart: { plot: [...pts(''), ...cross([1, 2], 'blue', '(1 ; 2)'), ...cross([3, 3], 'green', '(3 ; 3)'), ...KEY] },
      metrics: { 'Centroïde bleu': '(1 ; 2)', 'Centroïde vert': '(3 ; 3)' } },
    { name: 'Chaque point va au plus proche', text: 'Chaque point rejoint le centroïde le plus proche, en distance en ligne droite. Le point (2, 1) est à 1,41 du bleu et à 2,24 du vert : bleu. Les trois points de droite sont loin des deux, mais un peu moins du vert. L\'<b>inertie</b>, somme des distances au carré de chaque point à son centroïde, vaut 108 : les groupes sont mal faits.',
      show: ['plot'], chart: { plot: [{ seg: [[2, 1], [1, 2]], color: 'blue' }, say(0.35, 0.8, '1,41', 'blue'), { seg: [[2, 1], [3, 3]], color: 'green' }, say(3.1, 1.8, '2,24', 'green'), ...pts('bbgggg'), ...cross([1, 2], 'blue'), ...cross([3, 3], 'green'), ...KEY] },
      metrics: { Inertie: ['108', 'bad'] } },
    { name: 'Chaque centroïde se recentre', text: 'Chaque centroïde se déplace à la moyenne de ses points. Bleu : (1 + 2) / 2 et (2 + 1) / 2, soit <b>(1,5 ; 1,5)</b>. Vert, quatre points : (3 + 7 + 8 + 9) / 4 = 6,75 et (3 + 5 + 7 + 6) / 4 = 5,25. L\'inertie tombe à 30,5.',
      show: ['plot'], chart: { plot: [...pts('bbgggg'), move([3, 3], [6.75, 5.25], 'green'), ...cross([1.5, 1.5], 'blue', '(1,5 ; 1,5)'), ...cross([6.75, 5.25], 'green', '(6,75 ; 5,25)'), ...KEY] },
      metrics: { 'Centroïde bleu': '(1,5 ; 1,5)', 'Centroïde vert': '(6,75 ; 5,25)', Inertie: '30,5' } },
    { name: 'On réaffecte : un point change de camp', text: 'Les centroïdes ont bougé, donc on refait le tour. Le point (3, 3) est maintenant à 2,12 du bleu et à 4,37 du vert : il <b>passe au bleu</b>. Les cinq autres ne changent pas. Inertie : 15,9.',
      show: ['plot'], chart: { plot: [{ seg: [[3, 3], [1.5, 1.5]], color: 'blue' }, say(2.75, 1.9, '2,12', 'blue'), { seg: [[3, 3], [6.75, 5.25]], color: 'green', label: '4,37' }, ...pts('bbbggg'), ...cross([1.5, 1.5], 'blue'), ...cross([6.75, 5.25], 'green'), ...KEY] },
      metrics: { Inertie: '15,9' } },
    { name: 'Plus rien ne bouge : fini', text: 'On recentre : bleu à <b>(2 ; 2)</b>, vert à <b>(8 ; 6)</b>, inertie 8. Au tour suivant aucun point ne change de groupe : l\'algorithme s\'arrête. Deux gestes en boucle, affecter puis recentrer. Avec un autre tirage de départ, il peut s\'arrêter sur un découpage moins bon : on le relance plusieurs fois.',
      show: ['plot'], chart: { plot: [...pts('bbbggg'), move([1.5, 1.5], [2, 2], 'blue'), move([6.75, 5.25], [8, 6], 'green'), ...cross([2, 2], 'blue', '(2 ; 2)'), ...cross([8, 6], 'green', '(8 ; 6)'), ...KEY] },
      metrics: { 'Centroïde bleu': '(2 ; 2)', 'Centroïde vert': '(8 ; 6)', Inertie: ['8', 'good'] } },
    { name: 'Choisir K : chercher le coude', text: 'Et si on avait demandé un autre K ? L\'inertie du meilleur découpage de ces six points : 86 pour K = 1, <b>8</b> pour K = 2, puis 5, 2, 1 et 0. Elle baisse toujours, jusqu\'à 0 quand chaque point est seul. On ne prend donc pas la plus basse : on prend le <b>coude</b>, là où ajouter un groupe ne rapporte presque plus. Ici K = 2.',
      show: ['elbow'], chart: { elbow: [...INERTIA.map((v, i) => ({ bar: [i + 1, v], color: i === 1 ? 'blue' : 'grey', label: String(v) })), say(2.45, 30, '← le coude', 'blue')] },
      metrics: { 'Centroïde bleu': '–', 'Centroïde vert': '–', Inertie: '8 à K = 2' } },
    { name: 'Un intrus tire le centroïde', text: 'Un septième point arrive, loin de tout : (5, 7). K-Means n\'a pas de case « à part » : il le range avec le centroïde le plus proche, le vert, et le recentre à (7,25 ; 6,25). Un seul point isolé a déplacé le centre d\'un groupe.',
      show: ['plot'], chart: { plot: [...pts('bbbggg'), { dot: NEW, color: 'green', r: 8, label: 'intrus' }, move([8, 6], [7.25, 6.25], 'green'), ...cross([2, 2], 'blue'), ...cross([7.25, 6.25], 'green', '(7,25 ; 6,25)'), ...KEY] },
      metrics: { 'Centroïde bleu': '(2 ; 2)', 'Centroïde vert': '(7,25 ; 6,25)', Inertie: '15,5' } },
    { name: 'DBSCAN : compter les voisins', text: '<b>DBSCAN</b> ne demande pas K. Deux réglages : un rayon (<i>eps</i>, ici 2,5) et un minimum de points dans ce rayon (<i>min_samples</i>, ici 3, le point compris). Un point qui atteint ce minimum est dense, et les points denses qui se touchent forment un groupe. L\'intrus est seul dans son cercle : il est classé <b>bruit</b>. Deux groupes trouvés, un point écarté.',
      show: ['plot'], chart: { plot: [ring([3, 3], 2.5, 'blue'), ring([9, 6], 2.5, 'green'), ring(NEW, 2.5, 'red'), ...pts('bbbggg'), { dot: NEW, color: 'red', r: 8 }, say(5, 7.9, 'bruit : seul', 'red', 'middle'), say(5.8, 2.1, '3 points', 'blue'), say(12.4, 3.1, '3 points', 'green', 'end')] },
      metrics: { 'Centroïde bleu': 'aucun', 'Centroïde vert': 'aucun', Inertie: '–' } },
  ],
}
}
