// The scene of the lesson: one query photo and a catalogue of four images, each a vector of 2 numbers. Every figure is an invented example, computed here;
// the rules are the repo's lesson's: L2-normalise then rank by cosine, triplet loss = max(0, d(a, p) − d(a, n) + margin) with margin 0.2, semi-hard = between d(a, p) and d(a, p) + margin, recall@K.
// Raw vectors: query (1.2, 1.6) length 2, right shoe (0.14, 0.48) length 0.5, look-alike (0.8, 0.6) length 1, boot length 1.5, watch (2.5, 0). Raw dot products with the query: 0.936, 1.92, 2.7, 3.
// Unit vectors: query (0.6, 0.8), right shoe (0.28, 0.96) cos 0.936, look-alike (0.8, 0.6) cos 0.96, boot (0.889, 0.458) cos 0.9, watch (1, 0) cos 0.6.
// Distances to the query: 0.358, 0.283, 0.447, 0.894. Triplet losses with the right shoe as positive: look-alike 0.275, boot 0.111, watch 0.
// After training (invented positions): right shoe (0.352, 0.936) cos 0.96 d 0.283, look-alike (0.96, 0.28) cos 0.8 d 0.632 → loss 0; boot 0.283 − 0.447 + 0.2 = 0.036.
// Recall: first right result at rank 1, 3, 1, 7 → recall@1 0.5, recall@5 0.75, recall@10 1.
// The picture: vectors as arrows on a plot, then their tips as points on the unit circle; the ranking and the distances as a table under it.
// Black = the query (the anchor), green = the same product (the positive), red = the look-alike (the negative), grey = the rest of the catalogue, yellow = the margin.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const Q = [0.6, 0.8], GOOD = [0.28, 0.96], TWIN = [0.8, 0.6], BOOT = [0.889, 0.458], WATCH = [1, 0], GOOD2 = [0.352, 0.936], TWIN2 = [0.96, 0.28]
const vec = (p, color, label) => ({ arrow: [[0, 0], p], color, label })
const pt = (p, color, label) => ({ dot: p, color, label })
const was = (p) => ({ dot: p, color: 'grey', r: 3 })
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const ring = ([cx, cy], r, color) => ({ curve: Array.from({ length: 73 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 36), cy + r * Math.sin(i * Math.PI / 36)]), color, dash: true })
const arc = { curve: Array.from({ length: 28 }, (_, i) => [Math.cos((i * 4 - 8) * Math.PI / 180), Math.sin((i * 4 - 8) * Math.PI / 180)]), color: 'grey', dash: true }
const plane = { at: px(0, 0), kind: 'chart', w: 8, h: 8 }
window.SCENE = {
  nodes: {
    raw: { ...plane, x: [-0.2, 2.8], y: [-0.2, 2.8], ticks: { x: [1, 2], y: [1, 2] } },
    unit: { ...plane, x: [-0.15, 1.3], y: [-0.05, 1.4], ticks: { x: [0.5], y: [0.5] } },
    table: { at: px(0, 215), kind: 'matrix', cw: 84, rows: [['image', 'score', 'rang'], ['bonne', '', ''], ['sosie', '', ''], ['botte', '', ''], ['montre', '', '']] },
    rec: { at: px(0, -120), kind: 'matrix', cw: 62, rows: [['requête', 'rang', '@1', '@5', '@10'], ['n° 1', 1, 'oui', 'oui', 'oui'], ['n° 2', 3, 'non', 'oui', 'oui'], ['n° 3', 1, 'oui', 'oui', 'oui'], ['n° 4', 7, 'non', 'non', 'oui']], label: 'rang du premier bon résultat' },
    bars: { at: px(0, 175), kind: 'chart', w: 8, h: 4, x: [0.3, 3.7], y: [0, 1.25], ticks: { y: [0.5, 1] }, label: 'recall@K' },
  },
  metrics: ['Top 1', 'Calcul', 'Loss'],
  legend: { 'requête': '#0a0a0a', 'même produit': '#2e7d32', 'sosie': '#c4242a', 'reste du catalogue': '#9a9a9a', 'marge': '#b7791f' },
  steps: [
    { name: 'Une image, un vecteur', text: 'Un client photographie une basket et veut la retrouver dans ton catalogue. Un <i>encodeur</i> (un réseau déjà entraîné, comme les CNN des leçons précédentes) transforme chaque image en une liste de nombres, son <i>embedding</i> : ici 2 nombres, donc une flèche qu\'on peut dessiner ; en vrai, des centaines. Chercher revient à <b>classer</b> le catalogue du plus proche au plus loin de la requête. Quatre images au catalogue : la bonne basket, son sosie (un autre modèle de basket), une botte, une montre.',
      show: ['raw', 'table'], chart: { raw: [vec([2.5, 0], 'grey', 'montre'), vec([1.333, 0.688], 'grey', 'botte'), vec([0.8, 0.6], 'red'), say(0.87, 0.71, 'sosie', 'red'), vec([0.14, 0.48], 'green'), say(0.05, 0.66, 'bonne', 'green'), vec([1.2, 1.6], 'ink', 'requête')] },
      rows: { table: [['image', 'x', 'y'], ['bonne', '0,14', '0,48'], ['sosie', '0,8', '0,6'], ['botte', '1,333', '0,688'], ['montre', '2,5', 0]] },
      metrics: { 'Top 1': '–', Calcul: '–', Loss: '–' } },
    { name: 'Le piège des longueurs', text: 'Premier réflexe : le <i>produit scalaire</i>, qui multiplie les coordonnées une à une et additionne. Requête (1,2 ; 1,6) contre la montre (2,5 ; 0) : 1,2 × 2,5 + 1,6 × 0 = <b>3</b>. Contre la bonne basket (0,14 ; 0,48) : 1,2 × 0,14 + 1,6 × 0,48 = 0,936. La montre gagne, non parce qu\'elle ressemble à la requête, mais parce que sa flèche est <b>longue</b>.',
      show: ['raw', 'table'], chart: { raw: [vec([2.5, 0], 'grey', 'montre : 3'), vec([1.333, 0.688], 'grey', 'botte'), vec([0.8, 0.6], 'red'), vec([0.14, 0.48], 'green'), say(0.05, 0.66, 'bonne : 0,936', 'green'), vec([1.2, 1.6], 'ink', 'requête')] },
      rows: { table: [['image', 'produit', 'rang'], ['bonne', '0,936', 4], ['sosie', '1,92', 3], ['botte', '2,7', 2], ['montre', '3', 1]] }, cells: { table: { '4,*': 'hot' } },
      metrics: { 'Top 1': ['montre', 'bad'], Calcul: '1,2 × 2,5 + 1,6 × 0', Loss: '–' } },
    { name: 'Normaliser : longueur 1', text: 'Le remède : la <i>normalisation L2</i>, diviser chaque vecteur par sa longueur. Longueur de la requête : √(1,2² + 1,6²) = √4 = 2, donc (1,2 ; 1,6) devient <b>(0,6 ; 0,8)</b>. Toutes les flèches mesurent maintenant 1 et touchent le même cercle : il ne reste que leur <b>direction</b>.',
      show: ['unit', 'table'], chart: { unit: [arc, vec(WATCH, 'grey', 'montre'), vec(BOOT, 'grey', 'botte'), vec(TWIN, 'red', 'sosie'), vec(GOOD, 'green'), say(0.28, 1.05, 'bonne', 'green', 'middle'), vec(Q, 'ink', 'requête')] },
      rows: { table: [['image', 'longueur', 'après'], ['bonne', '0,5', 1], ['sosie', '1', 1], ['botte', '1,5', 1], ['montre', '2,5', 1]] }, cells: { table: { '*,2': 'on' } },
      metrics: { 'Top 1': '–', Calcul: '(1,2 ; 1,6) ÷ 2' } },
    { name: 'Classer par cosinus', text: 'Entre deux vecteurs de longueur 1, le produit scalaire s\'appelle <i>cosine similarity</i> : 1 pour la même direction, 0 à angle droit. Sosie (0,8 ; 0,6) : 0,6 × 0,8 + 0,8 × 0,6 = <b>0,96</b>. Bonne basket (0,28 ; 0,96) : 0,6 × 0,28 + 0,8 × 0,96 = 0,936. La montre tombe dernière, mais le sosie passe devant la bonne : l\'encodeur sait « c\'est une basket » (<i>category-level</i>), pas « c\'est cette basket-là » (<i>instance-level</i>).',
      show: ['unit', 'table'], chart: { unit: [arc, vec(WATCH, 'grey', '0,6'), vec(BOOT, 'grey', '0,9'), vec(TWIN, 'red', 'sosie 0,96'), vec(GOOD, 'green'), say(0.28, 1.05, 'bonne 0,936', 'green', 'middle'), vec(Q, 'ink', 'requête')] },
      rows: { table: [['image', 'cosinus', 'rang'], ['bonne', '0,936', 2], ['sosie', '0,96', 1], ['botte', '0,9', 3], ['montre', '0,6', 4]] }, cells: { table: { '2,*': 'hot' } },
      metrics: { 'Top 1': ['sosie', 'bad'], Calcul: '0,6 × 0,8 + 0,8 × 0,6' } },
    { name: 'Le triplet', text: 'Le <i>metric learning</i> ré-entraîne l\'encodeur pour que « proche » veuille dire « même produit ». On lui montre des <i>triplets</i> : une ancre (la requête), un positif (le même produit), un négatif (un autre). La <i>triplet loss</i> vaut max(0, d(ancre, positif) − d(ancre, négatif) + marge), où d est la distance en ligne droite : pour le sosie, √(0,2² + 0,2²) = 0,283. Avec une marge de 0,2 : 0,358 − 0,283 + 0,2 = <b>0,275</b>. Tant qu\'elle dépasse 0, le réseau rapproche le positif et repousse le négatif.',
      show: ['unit', 'table'], chart: { unit: [arc, { seg: [Q, GOOD], color: 'green' }, { seg: [Q, TWIN], color: 'red' }, pt(WATCH, 'grey', 'montre'), pt(BOOT, 'grey', 'botte'), pt(TWIN, 'red', 'négatif'), pt(GOOD, 'green'), say(0.28, 1.05, 'positif', 'green', 'middle'), pt(Q, 'ink'), say(0.6, 0.62, 'ancre', 'ink', 'middle'), say(0.46, 0.95, '0,358', 'green'), say(0.74, 0.76, '0,283', 'red')] },
      rows: { table: [['image', 'distance', 'rôle'], ['bonne', '0,358', 'positif'], ['sosie', '0,283', 'négatif'], ['botte', '0,447', '–'], ['montre', '0,894', '–']] }, cells: { table: { '1,*': 'ok', '2,*': 'hot' } },
      metrics: { 'Top 1': ['sosie', 'bad'], Calcul: '0,358 − 0,283 + 0,2', Loss: ['0,275', 'bad'] } },
    { name: 'Quels négatifs enseignent', text: 'Tous les négatifs n\'enseignent pas autant. Deux cercles autour de l\'ancre : le vert passe par le positif (rayon 0,358), le jaune est une marge plus loin (0,558). La montre, hors du jaune, est un négatif <b>facile</b> : 0,358 − 0,894 + 0,2 tombe sous 0, loss 0, rien à apprendre. Le sosie, dans le vert, est <i>hard</i> ; la botte, entre les deux, est <i>semi-hard</i> (loss 0,111) : c\'est dans cet anneau que l\'entraînement va chercher ses négatifs, la recette de FaceNet.',
      show: ['unit', 'table'], chart: { unit: [arc, ring(Q, 0.358, 'green'), ring(Q, 0.558, 'yellow'), pt(WATCH, 'grey', 'facile'), pt(BOOT, 'grey'), say(0.85, 0.37, 'semi-hard', 'grey', 'end'), pt(TWIN, 'red', 'hard'), pt(GOOD, 'green'), say(0.28, 1.05, 'positif', 'green', 'middle'), pt(Q, 'ink'), say(0.6, 0.62, 'ancre', 'ink', 'middle'), say(0.6, 1.3, '+ marge 0,2', 'yellow', 'middle')] },
      rows: { table: [['image', 'distance', 'loss'], ['bonne', '0,358', '–'], ['sosie', '0,283', '0,275'], ['botte', '0,447', '0,111'], ['montre', '0,894', 0]] }, cells: { table: { '3,*': 'on' } },
      metrics: { Calcul: '0,358 − 0,447 + 0,2', Loss: '0,111' } },
    { name: 'Après l\'entraînement', text: 'Après entraînement (positions inventées), la bonne basket est à 0,283 de l\'ancre et le sosie à 0,632 : 0,283 − 0,632 + 0,2 tombe sous 0, loss <b>0</b>. Le classement s\'inverse : cosinus 0,96 pour la bonne, 0,8 pour le sosie. La botte est restée dans l\'anneau (loss 0,036) : c\'est le prochain négatif à travailler.',
      show: ['unit', 'table'], chart: { unit: [arc, ring(Q, 0.283, 'green'), ring(Q, 0.483, 'yellow'), was(GOOD), was(TWIN), pt(WATCH, 'grey', 'montre'), pt(BOOT, 'grey', 'botte'), pt(TWIN2, 'red', 'sosie'), pt(GOOD2, 'green'), say(0.34, 1.03, 'bonne', 'green', 'middle'), pt(Q, 'ink'), say(0.6, 0.62, 'ancre', 'ink', 'middle')] },
      rows: { table: [['image', 'distance', 'loss'], ['bonne', '0,283', '–'], ['sosie', '0,632', 0], ['botte', '0,447', '0,036'], ['montre', '0,894', 0]] }, cells: { table: { '1,*': 'ok' } },
      metrics: { 'Top 1': ['bonne', 'good'], Calcul: '0,283 − 0,632 + 0,2', Loss: ['0', 'good'] } },
    { name: 'Mesurer : recall@K', text: 'Pour juger le système, le <i>recall@K</i> : la part des requêtes dont au moins un bon résultat figure parmi les K premiers. Quatre requêtes de test, bon résultat au rang 1, 3, 1 et 7 : recall@1 = 2/4 = <b>0,5</b> ; recall@5 = 3/4 = 0,75 ; recall@10 = 4/4 = 1. Un recall@10 haut avec un recall@1 bas dit : le bon voisinage est trouvé, c\'est l\'ordre en tête de liste qui reste à affiner.',
      show: ['rec', 'bars'], chart: { bars: [{ bar: [1, 0.5], color: 'grey', label: '@1 : 0,5' }, { bar: [2, 0.75], color: 'grey', label: '@5 : 0,75' }, { bar: [3, 1], color: 'grey', label: '@10 : 1' }] },
      cells: { rec: { '1,2': 'ok', '1,3': 'ok', '1,4': 'ok', '2,2': 'hot', '2,3': 'ok', '2,4': 'ok', '3,2': 'ok', '3,3': 'ok', '3,4': 'ok', '4,2': 'hot', '4,3': 'hot', '4,4': 'ok' } },
      metrics: { 'Top 1': 'recall@1 : 0,5', Calcul: '2 / 4, 3 / 4, 4 / 4', Loss: '–' } },
  ],
}
}
