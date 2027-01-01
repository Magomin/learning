// The scene of the lesson: generating a 3D object in two stages, 2D views first, then a 3D shape fitted to them.
// From the repo's lesson: ImageNet 14 M images against about 10 M objects, mostly of low quality, in Objaverse-XL ; the two-stage recipe (multi-view diffusion,
//   then a fit, usually Gaussian splatting) ; 4 to 16 views generated together ; views generated independently disagree and the fit is blurry ;
//   one image leaves the unseen side to be invented ; a Gaussian has 59 parameters (position 3, rotation 4, scale 3, opacity 1, colour 48),
//   about 1 M Gaussians per scene, fitted in 5 to 30 minutes ; DreamFusion (SDS) about 1 hour per asset, CAT3D about 1 minute, LRM about 5 s, TripoSR about 1 s.
// Invented here, and recomputed by program: one point P of the object seen from above, at (2, 3). The front view gives x = 2, the side view z = 3,
//   the slanted view measures x + z. Error = (x − 2)² + (z − 3)² + (x + z − s)².
//   Views that agree (s = 5): error 0 at (2, 3). Views that disagree (s = 6,5): the minimum is (2,5 ; 3,5), each gap 0,5, error 0,75.
//   Gradient descent with s = 5 from (5 ; 0,5), step 0,25: gradient (7 ; −4) → (3,25 ; 1,5) → (2,75 ; 2,375) → (2,3125 ; 2,625) ;
//   errors 15,5 → 3,875 → 0,96875 → 0,2422. Also 3 + 4 + 3 + 1 + 48 = 59 and 59 × 1 M = 59 M.
// The chair's points of step 1 are invented too.
// The picture: the prompt as word chips, the object as a cloud of points, each view as the line of places it allows, the fit as arrows down the error,
// the 59 parameters as bars, the three routes as a table.
// Black = the object, blue = what a view says, green = the place where the views agree, red = a view that contradicts the others,
// yellow = the shape being fitted (its position, its numbers), grey = what is unknown or already passed.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(Math.round(v * 100) / 100).replace('.', ',')
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const CHAIR = [...[0.3, 0.8, 1.3, 1.8].flatMap((y) => [[1.4, y], [3.6, y]]), ...[1.4, 1.84, 2.28, 2.72, 3.16, 3.6].map((x) => [x, 2.2]), ...[2.7, 3.2, 3.7, 4.2, 4.7].map((y) => [1.4, y])]
const FRONT = { seg: [[2, 0], [2, 6.5]], dash: true, color: 'blue' }, SIDE = { seg: [[0, 3], [6.5, 3]], dash: true, color: 'blue' }
const SLANT = { seg: [[0, 5], [5, 0]], dash: true, color: 'blue' }
const NAMES = [say(2.15, 6.05, 'face : x = 2', 'blue'), say(6.4, 3.25, 'côté : z = 3', 'blue', 'end')]
// the fit: gradient descent on the error of the three views that agree
const error = ([x, z]) => (x - 2) ** 2 + (z - 3) ** 2 + (x + z - 5) ** 2
const PATH = [[5, 0.5]]
for (let i = 0; i < 3; i++) { const [x, z] = PATH[i], g = 2 * (x + z - 5); PATH.push([x - 0.25 * (2 * (x - 2) + g), z - 0.25 * (2 * (z - 3) + g)]) }
const PARTS = [['position', 3], ['rotation', 4], ['taille', 3], ['opacité', 1], ['couleur', 48]]
window.SCENE = {
  nodes: {
    p1: { at: px(-110, 30), kind: 'token', text: 'une' },
    p2: { at: px(-20, 30), kind: 'token', text: 'chaise', label: 'le prompt' },
    p3: { at: px(100, 30), kind: 'token', text: 'en bois' },
    cloud: { at: px(0, 345), kind: 'chart', w: 6, h: 6, x: [0, 5], y: [0, 5.2], draw: [], label: 'l\'objet voulu, vu de côté' },
    top: { at: px(0, 352), kind: 'chart', w: 8, h: 8, x: [0, 6.5], y: [0, 6.5], ticks: { x: [1, 2, 3, 4, 5, 6], y: [1, 2, 3, 4, 5, 6] }, axes: { x: 'x', y: 'z (profondeur)' }, draw: [{ text: [6.4, 5.35], label: 'vue de dessus', color: 'grey', anchor: 'end' }] },
    params: { at: px(0, 310), kind: 'chart', w: 9, h: 5.5, x: [0.4, 5.6], y: [-9, 56], draw: [], label: 'les 59 nombres d\'une gaussienne' },
    names: { at: px(-103, 250), kind: 'matrix', cw: 170, rows: [['route'], ['optimiser par objet'], ['vues puis calage'], ['réseau direct']] },
    vals: { at: px(96, 250), kind: 'matrix', cw: 100, rows: [['exemple', 'attente'], ['DreamFusion', '≈ 1 h'], ['CAT3D', '≈ 1 min'], ['LRM', '≈ 5 s']] },
  },
  metrics: ['Vues', 'Point estimé', 'Erreur'],
  steps: [
    { name: 'Du texte à un objet 3D', text: 'Tu écris « une chaise en bois » et tu veux un objet 3D, ici un nuage de points vu de côté. Rappel : le <i>3D Gaussian Splatting</i> décrit une scène par des taches floues, des gaussiennes, qu\'on cale sur des photos. Mais ici il n\'y a aucune photo, et peu d\'exemples pour apprendre : le dépôt compte 14 millions d\'images dans ImageNet, contre environ 10 millions d\'objets 3D, la plupart médiocres, dans la plus grande base. La recette en deux temps : <b>(1)</b> un modèle de diffusion 2D dessine plusieurs vues de l\'objet, <b>(2)</b> on cale une forme 3D sur ces vues.',
      show: ['p1', 'p2', 'p3', 'cloud'], chart: { cloud: [{ seg: [[0.3, 0], [4.7, 0]], color: 'grey' }, ...CHAIR.map((p) => ({ dot: p, color: 'ink', r: 5 }))] },
      metrics: { Vues: '0', 'Point estimé': '–', Erreur: '–' } },
    { name: 'Une vue ne donne pas la profondeur', text: 'Suis un seul point de la chaise, P, et regarde la scène <b>de dessus</b> : x va de gauche à droite, z est la profondeur. La vue de face voit P à x = 2. Mais à quelle profondeur ? Tous les points de la droite x = 2 tombent au même endroit de son image. Une seule image laisse z libre : c\'est pourquoi un modèle qui part d\'une seule photo doit <b>inventer</b> la face cachée.',
      show: ['top'], chart: { top: [FRONT, NAMES[0], ...[1, 3, 5].map((z) => ({ dot: [2, z], color: 'grey', label: 'P ?' }))] },
      metrics: { Vues: '1', 'Point estimé': ['x = 2, z = ?', 'bad'] } },
    { name: 'Deux vues se croisent', text: 'Une deuxième vue, de côté, voit P à z = 3 : encore une droite. Les deux droites se croisent en un seul endroit : <b>P = (2 ; 3)</b>. Passer de vues 2D à la 3D, c\'est cela : chercher où les droites des vues se rencontrent.',
      show: ['top'], chart: { top: [FRONT, SIDE, ...NAMES, { dot: [2, 3], color: 'green', r: 7, label: 'P (2 ; 3)' }] },
      metrics: { Vues: '2', 'Point estimé': ['(2 ; 3)', 'good'] } },
    { name: 'Des vues qui s\'accordent', text: 'Troisième vue, en biais : elle mesure x + z et voit 5. Comme 2 + 3 = 5, sa droite passe par le même point. L\'erreur, la somme des carrés des trois écarts, vaut 0² + 0² + 0² = <b>0</b>. C\'est ce que vise la <i>multi-view diffusion</i> : un modèle de diffusion ajusté pour dessiner 4 à 16 vues <b>en une fois</b>, chaque vue regardant les autres pendant qu\'elle se dessine, pour qu\'elles décrivent le même objet.',
      show: ['top'], chart: { top: [FRONT, SIDE, SLANT, ...NAMES, say(4.1, 1.45, 'biais : x + z = 5', 'blue'), { dot: [2, 3], color: 'green', r: 7, label: 'P (2 ; 3)' }] },
      metrics: { Vues: '3, d\'accord', Erreur: ['0', 'good'] } },
    { name: 'Des vues qui se contredisent', text: 'Génère maintenant chaque vue séparément. La vue en biais a dessiné la chaise un peu ailleurs : elle voit x + z = 6,5 (en rouge). Les trois droites forment un triangle, aucun point ne les satisfait toutes. Le meilleur compromis est (2,5 ; 3,5) : chaque vue s\'y trompe de 0,5, erreur 3 × 0,5² = <b>0,75</b>. Sur un objet entier, ce compromis répété partout donne une forme <b>floue</b>.',
      show: ['top'], chart: { top: [FRONT, SIDE, { seg: [[0, 6.5], [6.5, 0]], color: 'red' }, ...NAMES, say(5.25, 1.8, 'biais : 6,5', 'red'), { dot: [2.5, 3.5], color: 'yellow', r: 7 }, say(2.75, 4.75, 'compromis (2,5 ; 3,5)', 'yellow')] },
      metrics: { Vues: '3, en désaccord', 'Point estimé': '(2,5 ; 3,5)', Erreur: ['0,75', 'bad'] } },
    { name: 'Caler la forme : descendre l\'erreur', text: 'Comment trouve-t-on le point ? Par descente de gradient, comme pour un réseau : on part d\'une position au hasard, ici (5 ; 0,5), erreur 15,5, et on suit la pente de l\'erreur. Pente en x : 2 × (5 − 2) + 2 × (5,5 − 5) = 7 ; en z : 2 × (0,5 − 3) + 2 × (5,5 − 5) = −4. Un pas de 0,25 à l\'opposé : (5 − 1,75 ; 0,5 + 1) = <b>(3,25 ; 1,5)</b>, erreur 3,88. Puis 0,97, puis 0,24 : la position glisse vers le croisement des vues.',
      show: ['top'], chart: { top: [FRONT, SIDE, SLANT, { dot: [2, 3], color: 'green', r: 7 },
        ...PATH.slice(1).map((p, i) => ({ arrow: [PATH[i], p], color: 'yellow' })), ...PATH.slice(0, 3).map((p, i) => ({ dot: p, color: 'yellow', r: 5, label: (i ? '' : 'départ : ') + fr(error(p)) }))] },
      metrics: { Vues: '3, d\'accord', 'Point estimé': `(${fr(PATH[3][0])} ; ${fr(PATH[3][1])})`, Erreur: [`${fr(error(PATH[0]))} → ${fr(error(PATH[3]))}`, 'good'] } },
    { name: 'En vrai : 59 nombres par tache', text: 'Une vraie gaussienne n\'a pas 2 nombres à caler mais <b>59</b> : 3 de position, 4 de rotation, 3 de taille, 1 d\'opacité et 48 de couleur (la couleur change selon l\'angle d\'où on regarde). Une scène d\'un million de gaussiennes : 59 millions de nombres, tous corrigés par la même descente, vue après vue. Selon le dépôt, 5 à 30 minutes sur une carte graphique grand public.',
      show: ['params'], chart: { params: PARTS.flatMap(([name, n], i) => [{ bar: [i + 1, n], width: 0.62, color: 'yellow', label: String(n) }, say(i + 1, -5, name, 'ink', 'middle')]) },
      metrics: { Vues: '4 à 16', 'Point estimé': '59 nombres', Erreur: '–' } },
    { name: 'Trois routes, trois attentes', text: 'Le dépôt range les modèles en trois routes. <b>Optimiser par objet</b> (DreamFusion) : pas de vues d\'avance, un modèle de diffusion 2D corrige chaque rendu de la forme en cours (<i>score distillation sampling</i>, SDS) ; environ 1 heure par objet. <b>Vues puis calage</b> (CAT3D) : environ 1 minute. <b>Réseau direct</b> (LRM, TripoSR) : un réseau entraîné à sortir la 3D en une seule passe, 1 à 5 secondes. En produit, le dépôt conseille : les vues à la demande, le calage ensuite en tâche de fond.',
      show: ['names', 'vals'], cells: { vals: { '1,1': 'hot', '3,1': 'ok' } },
      metrics: { Vues: '–', 'Point estimé': '–' } },
  ],
}
}
