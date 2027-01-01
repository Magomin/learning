// The scene of the lesson: the wrist of one person found through a 7 × 7 heatmap, then two people to tell apart. Every figure is an invented example, computed here;
// the rules are the repo's lesson's: target = exp(−d² / (2σ²)), coordinates = argmax (row = index // W, column = index % W),
// sub-pixel shift dx = 0.25 × (right − left) and dy = 0.25 × (below − above), top-down against bottom-up, PAF score = sum over sample points of (field · line direction).
// Target: σ = 1, wrist in column 4, row 2 → exp(−0.5) = 0.61 one cell away, exp(−1) = 0.37 on the diagonal, exp(−2) = 0.14 two cells away.
// Predicted heatmap: peak 0.9 at flat index 2 × 7 + 4 = 18; right 0.7, left 0.3 → dx = 0.1; below 0.4, above 0.5 → dy = −0.025.
// PAF: elbows at (13, 24) and (37, 24), wrists at (13, 42) and (37, 42), y downwards. Elbow A → wrist A: direction (0, 1), 1 + 1 + 1 = 3.
// Elbow A → wrist B: (24, 18), length 30, direction (0.8, 0.6); field (0, 1) at both ends, none in the middle → 0.6 + 0 + 0.6 = 1.2.
// The picture: the image as a plot in pixels (y downwards), the heatmap as a matrix, the bell and the row of the peak as plots, the PAF as arrows.
// Green = the truth (the target), blue = what the network predicts, grey = the rest; a pink cell = a neighbour being read.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const bone = (a, b, color = 'grey', dash) => ({ seg: [a, b], color, dash })
const joint = (p, color, r = 5) => ({ dot: p, color, r })
const box = ([x1, y1, x2, y2], color) => ({ curve: [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]], color, dash: true })
// one person as a list of points, then the lines between them
const LIMBS = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 5], [2, 4], [4, 6], [1, 7], [2, 8], [7, 8], [7, 9], [9, 11], [8, 10], [10, 12]]
const body = (P, color, r) => [...LIMBS.map(([a, b]) => bone(P[a], P[b])), ...P.map((p) => joint(p, color, r))]
const ONE = [[32, 8], [24, 18], [40, 18], [20, 30], [46, 28], [18, 42], [54, 18], [27, 38], [37, 38], [26, 50], [38, 50], [25, 61], [39, 61]]
const two = (x) => [[x, 6], [x - 7, 14], [x + 7, 14], [x - 7, 24], [x + 7, 24], [x - 7, 42], [x + 7, 42], [x - 4, 36], [x + 4, 36], [x - 4, 48], [x + 4, 48], [x - 4, 60], [x + 4, 60]]
const A = two(20), B = two(44), EA = [13, 24], WA = [13, 42], EB = [37, 24], WB = [37, 42]
const crowd = (color, r) => [...body(A, color, r), ...body(B, color, r)]
const ends = [joint(EA, 'blue', 7), joint(EB, 'blue', 7), joint(WA, 'blue', 7), joint(WB, 'blue', 7)]
const field = (x) => [24, 30, 36].map((y) => ({ arrow: [[x, y], [x, y + 5.5]], color: 'blue' }))
const round = (v) => Math.round(v * 100) / 100 || '·'
const TARGET = Array.from({ length: 7 }, (_, y) => Array.from({ length: 7 }, (_, x) => round(Math.exp(-((x - 4) ** 2 + (y - 2) ** 2) / 2))))
const ONEHOT = TARGET.map((row) => row.map((v) => (v === 1 ? 1 : '·')))
const PRED = [[0, 0, 0, 0, 0.1, 0, 0], [0, 0, 0, 0.2, 0.5, 0.4, 0.1], [0, 0, 0.1, 0.3, 0.9, 0.7, 0.2], [0, 0, 0, 0.2, 0.4, 0.3, 0.1], [0, 0, 0, 0, 0.1, 0.1, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]].map((row) => row.map((v) => v || '·'))
const strip = { at: px(0, 120), kind: 'chart', w: 8, h: 3 }
const COUNT = [['personnes', 'top-down', 'bottom-up'], [1, '2 passes', '1 passe'], [2, '3 passes', '1 passe'], [10, '11 passes', '1 passe']]
window.SCENE = {
  nodes: {
    img: { at: px(0, 0), kind: 'chart', w: 8, h: 8, x: [0, 64], y: [64, 0], ticks: { x: [0, 64], y: [0, 64] }, label: 'image 64 × 64 pixels' },
    tab: { at: px(0, 185), kind: 'matrix', cw: 104, rows: COUNT },
    heat: { at: px(0, -100), kind: 'matrix', cw: 46, rows: TARGET, label: 'heatmap du poignet, 7 × 7' },
    bell: { ...strip, x: [0, 3.2], y: [0, 1.2], ticks: { x: [1, 2, 3], y: [0.5, 1] } },
    row: { ...strip, x: [-0.6, 6.6], y: [0, 1.2], ticks: { x: [0, 1, 2, 3, 4, 5, 6], y: [0.5, 1] } },
    zoom: { ...strip, x: [2.4, 5.6], y: [0, 1.2], ticks: { x: [3, 4, 5], y: [0.5, 1] } },
  },
  metrics: ['Sortie', 'Calcul', 'Résultat'],
  legend: { 'vérité, cible': '#2e7d32', 'prédiction': '#1d5fbf', 'le reste': '#9a9a9a' },
  steps: [
    { name: 'Une pose, des points ordonnés', text: 'Une <i>pose</i> est une liste ordonnée de points clés (<i>keypoints</i>) : épaule, coude, poignet… chacun avec ses coordonnées (x, y) en pixels, toujours dans le même ordre. Le jeu de données COCO en compte 17 par personne ; le dessin en montre 13. Un visage (68 points), une main (21 points) : même problème, autre liste. Reste à trouver ces points dans une image.',
      show: ['img', 'tab'], chart: { img: [...body(ONE, 'green'), say(21, 15, 'épaule', 'green', 'end'), say(17, 30, 'coude', 'green', 'end'), say(15, 43, 'poignet', 'green', 'end')] },
      rows: { tab: [['point', 'x', 'y'], ['épaule', 24, 18], ['coude', 20, 30], ['poignet', 18, 42]] },
      metrics: { Sortie: '17 points (COCO)', Calcul: '–', 'Résultat': '–' } },
    { name: 'Une carte par point', text: 'Demander au réseau deux nombres (x, y) marche mal : un réseau de convolutions raisonne case par case, sa sortie naturelle est une grille. On lui fait donc remplir une <i>heatmap</i> par point clé : une grille posée sur l\'image, où chaque case répond à « le poignet est-il ici ? ». La cible la plus simple : 1 dans la case du poignet (colonne 4, ligne 2, comptées depuis 0), 0 ailleurs (les points du dessin). Pour K points clés, K grilles. Ici 7 × 7 pour rester lisible ; le dépôt travaille en 64 × 64.',
      show: ['heat'], rows: { heat: ONEHOT }, cells: { heat: { '2,4': 'ok' } },
      metrics: { Sortie: 'K grilles', Calcul: '7 × 7 = 49 cases', 'Résultat': '1 en (4, 2)' } },
    { name: 'Une tache, pas un pixel', text: 'Avec un seul 1, se tromper d\'une case coûte autant que se tromper de vingt. La cible devient une tache <i>gaussienne</i> : valeur = exp(−d² / (2σ²)), où d est la distance au vrai point, σ la largeur de la tache (ici 1) et exp l\'exponentielle. À une case : exp(−1/2) = <b>0,61</b> ; en diagonale (d² = 2) : 0,37 ; à deux cases : 0,14. La loss compare la grille prédite à cette cible case par case (erreur au carré, puis moyenne) : une prédiction presque juste est presque récompensée.',
      show: ['heat', 'bell'], rows: { heat: TARGET }, cells: { heat: { '2,4': 'ok' } },
      chart: { bell: [{ fn: (d) => Math.exp(-d * d / 2), color: 'green' }, { dot: [0, 1], color: 'green', label: '1' }, { dot: [1, 0.607], color: 'green', label: '0,61' }, { dot: [1.414, 0.368], color: 'green', label: '0,37' }, { dot: [2, 0.135], color: 'green', label: '0,14' }, say(3.15, 1.02, 'valeur selon la distance d', 'green', 'end')] },
      metrics: { Sortie: 'cible gaussienne', Calcul: 'exp(−1 / 2)', 'Résultat': '0,61 à une case' } },
    { name: 'Lire le pic : argmax', text: 'Le réseau rend sa grille (valeurs inventées) : jamais une gaussienne parfaite. Pour en tirer un point, on prend la case la plus haute, l\'<i>argmax</i> : 0,9, en colonne 4, ligne 2. En mémoire, la grille est une seule file de 49 cases lues ligne après ligne ; l\'argmax y porte le numéro 18, et on retrouve ligne = 18 ÷ 7 = <b>2</b> (le quotient), colonne = le reste = <b>4</b>.',
      show: ['heat', 'row'], rows: { heat: PRED }, cells: { heat: { '2,4': 'on' } },
      chart: { row: [0, 0, 0.1, 0.3, 0.9, 0.7, 0.2].map((v, x) => ({ bar: [x, v], color: x === 4 ? 'blue' : 'grey', label: v ? String(v).replace('.', ',') : null })).concat(say(-0.4, 1.02, 'ligne 2 de la grille', 'blue')) },
      metrics: { Sortie: 'grille prédite', Calcul: '18 = 2 × 7 + 4', 'Résultat': 'x = 4, y = 2' } },
    { name: 'Sous le pixel', text: 'L\'argmax ne rend que des entiers, or le vrai poignet tombe rarement au centre d\'une case. On regarde les deux voisins : à droite 0,7, à gauche 0,3, donc le pic penche à droite. Règle du dépôt : dx = 0,25 × (droite − gauche) = 0,25 × 0,4 = <b>0,1</b>, soit x = 4,1. Pareil en vertical : dy = 0,25 × (dessous − dessus) = 0,25 × (0,4 − 0,5) = −0,025, soit y = 1,975.',
      show: ['heat', 'zoom'], rows: { heat: PRED }, cells: { heat: { '2,4': 'on', '2,3': 'hot', '2,5': 'hot', '1,4': 'hot', '3,4': 'hot' } },
      chart: { zoom: [{ bar: [3, 0.3], color: 'grey', label: 'gauche 0,3' }, { bar: [4, 0.9], color: 'blue' }, { bar: [5, 0.7], color: 'grey', label: 'droite 0,7' }, { seg: [[4, 0], [4, 1.02]], color: 'grey', dash: true }, { seg: [[4.1, 0], [4.1, 1.02]], color: 'blue' }, say(3.96, 1.08, 'argmax 4', 'grey', 'end'), say(4.12, 1.08, 'affiné 4,1', 'blue')] },
      metrics: { Sortie: 'coordonnées fines', Calcul: '0,25 × (0,7 − 0,3)', 'Résultat': 'x = 4,1' } },
    { name: 'Plusieurs personnes : top-down', text: 'Deux personnes dans l\'image. <i>Top-down</i> : un détecteur trouve d\'abord une boîte par personne (comme YOLO), puis le modèle de points clés passe sur chaque boîte découpée, une à la fois. C\'est le plus précis, mais le coût grandit avec la foule : 1 passe de détection + 1 par personne, donc <b>3</b> passes ici et 11 pour dix personnes.',
      show: ['img', 'tab'], chart: { img: [...crowd('blue'), box([9, 2, 31, 63], 'ink'), box([33, 2, 55, 63], 'ink'), say(20, -1.5, 'boîte 1', 'ink', 'middle'), say(44, -1.5, 'boîte 2', 'ink', 'middle')] },
      rows: { tab: COUNT.map((r) => [r[0], r[1], '']) }, cells: { tab: { '2,0': 'on', '2,1': 'on' } },
      metrics: { Sortie: '1 pose par boîte', Calcul: '1 + 2', 'Résultat': '3 passes' } },
    { name: 'Bottom-up : tout d\'un coup', text: '<i>Bottom-up</i> : une seule passe sur l\'image entière sort tous les coudes et tous les poignets, quel que soit le nombre de personnes. La heatmap des poignets a maintenant deux pics. Nouveau problème : quel poignet va avec quel coude ? Les points sont trouvés, pas encore rangés par personne.',
      show: ['img', 'tab'], chart: { img: [bone(EA, WA, 'grey', true), bone(EA, WB, 'grey', true), bone(EB, WA, 'grey', true), bone(EB, WB, 'grey', true), ...A.map((p) => joint(p, 'grey', 3)), ...B.map((p) => joint(p, 'grey', 3)), ...ends, say(13, 20, 'coude', 'blue', 'middle'), say(37, 20, 'coude', 'blue', 'middle'), say(13, 48, 'poignet', 'blue', 'middle'), say(37, 48, 'poignet', 'blue', 'middle'), say(25, 30, '?', 'ink', 'middle')] },
      rows: { tab: COUNT }, cells: { tab: { '*,2': 'on' } },
      metrics: { Sortie: 'tous les points', Calcul: '1 passe', 'Résultat': 'qui va avec qui ?' } },
    { name: 'PAF : relier les points', text: 'OpenPose ajoute une sortie, les <i>Part Affinity Fields</i> : en chaque pixel d\'un avant-bras, une flèche de longueur 1 qui pointe du coude vers le poignet ; ailleurs, rien. Pour tester une paire, on suit la ligne qui la relie et on additionne, en trois points (départ, milieu, arrivée), le produit scalaire flèche · direction de la ligne. Coude A → poignet A, direction (0 ; 1), y vers le bas : 1 + 1 + 1 = <b>3</b>. Coude A → poignet B, direction (0,8 ; 0,6) : 0,6 + 0 + 0,6 = 1,2. La paire au plus grand score gagne.',
      show: ['img', 'tab'], chart: { img: [...A.map((p) => joint(p, 'grey', 3)), ...B.map((p) => joint(p, 'grey', 3)), bone(EA, WB, 'grey', true), ...field(13), ...field(37), ...ends, joint([25, 33], 'grey', 4), say(13, 19, 'coude A', 'blue', 'middle'), say(37, 19, 'coude B', 'blue', 'middle'), say(13, 49, 'poignet A', 'blue', 'middle'), say(37, 49, 'poignet B', 'blue', 'middle'), say(10, 34, '3', 'blue', 'end'), say(27, 30, '1,2', 'grey')] },
      rows: { tab: [['paire', 'calcul', 'score'], ['A → A', '1 + 1 + 1', 3], ['A → B', '0,6 + 0 + 0,6', '1,2'], ['B → B', '1 + 1 + 1', 3]] }, cells: { tab: { '1,*': 'on', '3,*': 'on' } },
      metrics: { Sortie: 'points + PAF', Calcul: '0,6 + 0 + 0,6', 'Résultat': ['A → A : 3', 'good'] } },
  ],
}
}
