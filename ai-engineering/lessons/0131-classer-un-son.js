// The scene of the lesson: classifying a sound clip with the repo's baseline, k-NN on features pooled over time.
// From the repo's lesson and its code: a clip is cut into frames, each frame is measured (13 MFCC there), the frames are
// pooled into their mean and their variance (a vector of fixed size, 26 numbers there), the clip is compared to a bank of
// labelled clips by cosine similarity, the k nearest vote (k = 3 in its code). Per-class recall when classes are unbalanced,
// and today's skeleton (log-mel → CNN, AST or BEATs → softmax) are the repo's too.
// Invented here, recomputed with python: ONE number per frame (its volume) instead of 13 MFCC, so a clip becomes 2 numbers ;
//   the unknown clip 1 5 1 5 → mean 3, variance 4 ; the steady clip 3 3 3 3 → mean 3, variance 0 ;
//   the bank A (4, 3) B (5, 12) dogs, C (8, 0) D (12, 5) E (6, 1) sirens ; cosines with (3, 4): B 63/65 = 0.97, A 24/25 = 0.96,
//   D 56/65 = 0.86, E 22/(5 × √37) = 0.72, C 24/40 = 0.60 ; the test of 100 clips (90 sirens, 10 dogs) ; the log-mel grid and its 3 probabilities.
// The picture: the clip as a waveform, its frames as bars, each clip as an arrow in the plane (mean, variance), the cosine written at the tip of each arrow,
// the measures as bars, the log-mel as a grid. Blue = dog, yellow = siren, black = the clip we do not know yet, grey = its bars, and an arrow that does not vote.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const CLIP = [1, 5, 1, 5], STEADY = [3, 3, 3, 3]
const WAVE = { curve: Array.from({ length: 401 }, (_, i) => [i / 100, CLIP[Math.min(3, Math.floor(i / 100))] * Math.sin(2 * Math.PI * 5 * i / 100)]), color: 'ink' }
const CUTS = [1, 2, 3].map((x) => ({ seg: [[x, -6], [x, 6]], dash: true, color: 'grey' }))
const NAMES = [1, 2, 3, 4].map((n) => ({ text: [n - 0.5, -5.6], label: `trame ${n}`, color: 'grey' }))
const bars = (values, color) => values.map((v, i) => ({ bar: [i + 1, v], width: 0.55, color, label: String(v) }))
const under = (labels, y) => labels.map((label, i) => ({ text: [i + 1, y], label }))
const MEAN = { seg: [[0.4, 3], [4.6, 3]], dash: true, color: 'ink' }
const BANK = { A: [4, 3, 'blue'], B: [5, 12, 'blue'], C: [8, 0, 'yellow'], D: [12, 5, 'yellow'], E: [6, 1, 'yellow'] }
const COS = { A: '0,96', B: '0,97', C: '0,60', D: '0,86', E: '0,72' }
// with: write each cosine at the tip · out: the arrows that do not vote, in grey
const arrows = (ids, cos, out = []) => ids.map((id) => ({ arrow: [[0, 0], BANK[id].slice(0, 2)], color: out.includes(id) ? 'grey' : BANK[id][2], label: cos ? `${id} ${COS[id]}` : id }))
const QUERY = { arrow: [[0, 0], [3, 4]], color: 'ink', label: '?' }
const barChart = (y) => ({ at: px(0, y), kind: 'chart', w: 9, h: 3, x: [0.4, 4.6], y: [0, 9.5], ticks: { y: [1, 3, 5] }, axes: { y: 'volume' }, draw: under(['trame 1', 'trame 2', 'trame 3', 'trame 4'], -0.9) })
window.SCENE = {
  nodes: {
    wave: { at: px(0, 0), kind: 'chart', w: 9, h: 4, x: [0, 4], y: [-6, 6], draw: [], label: 'le clip à classer, au fil du temps' },
    frames: { ...barChart(0), label: 'clip inconnu' },
    steady: { ...barChart(215), label: 'une sirène' },
    plane: { at: px(0, 0), kind: 'chart', w: 8.5, h: 6, x: [0, 15.5], y: [0, 13.5], ticks: { x: [4, 8, 12], y: [4, 8, 12] }, axes: { x: 'moyenne', y: 'variance' }, draw: [] },
    test: { at: px(0, 0), kind: 'chart', w: 9, h: 4, x: [0.4, 3.6], y: [0, 125], ticks: { y: [50, 100] }, axes: { y: '%' }, draw: under(['accuracy', 'rappel sirène', 'rappel chien'], -12), label: 'modèle « toujours sirène »' },
    mel: { at: px(0, -40), kind: 'matrix', cw: 44, rows: [[0, 3, 0, 0, 3, 0], [1, 6, 1, 1, 6, 1], [1, 8, 2, 1, 8, 2], [2, 5, 2, 2, 5, 2]], label: 'log-mel : temps →, grave en bas' },
    probs: { at: px(0, 175), kind: 'chart', w: 7, h: 3, x: [0.4, 3.6], y: [0, 1.25], ticks: { y: [0.5, 1] }, draw: under(['chien', 'sirène', 'perceuse'], -0.15), label: 'sortie du réseau' },
  },
  metrics: ['Résumé du clip', 'Voisins', 'Réponse'],
  steps: [
    { name: 'Un clip, une étiquette', text: 'Classer un son, c\'est répondre « c\'est quoi ? » : un clip entre, une étiquette sort (chien, sirène, perceuse…). Un son est une courbe : la pression de l\'air au fil du temps. On la coupe en <i>trames</i> (<i>frames</i>, de courtes tranches de temps) et on mesure chaque trame. Ici, exemple inventé : 4 trames, et un seul nombre par trame, son volume (la hauteur des bosses).',
      show: ['wave'], chart: { wave: [...CUTS, WAVE, ...NAMES] },
      metrics: { 'Résumé du clip': '–', Voisins: '–', 'Réponse': '?' } },
    { name: 'Un nombre par trame', text: 'Le clip devient une suite de volumes : <b>1, 5, 1, 5</b>. Un vrai système garde plus qu\'un nombre par trame : le dépôt en garde 13, les MFCC, qui décrivent la forme du spectre (quelles fréquences sont fortes). Problème dans les deux cas : un clip de 4 trames donne 4 nombres, un clip de 1 000 trames en donne 1 000. Deux listes de longueurs différentes ne se comparent pas.',
      show: ['frames'], chart: { frames: bars(CLIP, 'grey') },
      metrics: { 'Résumé du clip': '1, 5, 1, 5' } },
    { name: 'Résumer : moyenne et variance', text: 'On écrase le temps. La <b>moyenne</b> : (1 + 5 + 1 + 5) / 4 = 3 (le trait pointillé). La <b>variance</b> dit si ça bouge autour : chaque écart à la moyenne, mis au carré, puis la moyenne de ces carrés. Les écarts valent −2, +2, −2, +2 : (4 + 4 + 4 + 4) / 4 = 4. Le clip tient maintenant en deux nombres, <b>(3, 4)</b>, quelle que soit sa durée.',
      show: ['frames'], chart: { frames: [...bars(CLIP, 'grey'), MEAN, { text: [2.5, 8.5], label: 'moyenne 3 · variance 4' }] },
      metrics: { 'Résumé du clip': '(3, 4)' } },
    { name: 'Même moyenne, autre son', text: 'Une sirène tient sa note : 3, 3, 3, 3. Moyenne 3 aussi, mais aucun écart : variance <b>0</b>. Avec la moyenne seule, les deux clips seraient identiques. C\'est la variance qui sépare le son qui claque (un aboiement) du son qui dure. Avec les 13 MFCC du dépôt, moyenne + variance donnent 26 nombres par clip.',
      show: ['frames', 'steady'], chart: { frames: [...bars(CLIP, 'grey'), MEAN, { text: [2.5, 8.5], label: 'moyenne 3 · variance 4' }], steady: [...bars(STEADY, 'yellow'), MEAN, { text: [2.5, 8.5], label: 'moyenne 3 · variance 0' }] } },
    { name: 'Chaque clip devient une flèche', text: 'Deux nombres, c\'est un point sur un plan, donc une flèche depuis l\'origine : vers la droite la moyenne, vers le haut la variance. On a une banque de 5 clips déjà étiquetés : deux chiens en bleu, A (4, 3) et B (5, 12), trois sirènes en jaune, C (8, 0), D (12, 5) et E (6, 1). Notre clip « ? » est la flèche noire (3, 4). De qui est-il proche ?',
      show: ['plane'], chart: { plane: [...arrows(['C', 'E', 'D', 'B', 'A']), QUERY] },
      metrics: { Voisins: '5 en banque' } },
    { name: 'Le cosinus : pointer pareil', text: 'La <i>cosine similarity</i> mesure si deux flèches pointent dans la même direction : 1 = même direction, 0 = à angle droit. Calcul : on multiplie les nombres deux à deux et on additionne, puis on divise par les deux longueurs. « ? » et A : 3 × 4 + 4 × 3 = 24 ; longueurs √(9 + 16) = 5 et √(16 + 9) = 5 ; 24 / 25 = <b>0,96</b>. Même calcul pour les quatre autres : le résultat est écrit au bout de chaque flèche.',
      show: ['plane'], chart: { plane: [...arrows(['C', 'E', 'D', 'B', 'A'], true), QUERY] },
      metrics: { Voisins: 'A : 0,96' } },
    { name: 'k-NN : les 3 plus proches votent', text: 'Le <i>k-NN</i> (<i>k nearest neighbors</i>, les k plus proches voisins) n\'apprend rien : il trie la banque par cosinus et fait voter les k premiers. Avec k = 3 : B chien (0,97), A chien (0,96), D sirène (0,86) ; C et E, en gris, ne votent pas. Deux voix contre une : <b>chien</b>. Attention à k = 5 : toute la banque vote, 3 sirènes contre 2 chiens, et la réponse serait « sirène » pour n\'importe quel clip. La classe la plus nombreuse gagne.',
      show: ['plane'], chart: { plane: [...arrows(['C', 'E', 'D', 'B', 'A'], true, ['C', 'E']), QUERY] }, badge: { plane: '2 chiens, 1 sirène' },
      metrics: { Voisins: 'B, A, D', 'Réponse': ['chien', 'good'] } },
    { name: 'Classes déséquilibrées : le rappel', text: 'Ce piège revient à l\'évaluation. Test inventé : 100 clips, 90 sirènes et 10 chiens. Un modèle qui répond toujours « sirène » a 90 bonnes réponses : <i>accuracy</i> (part de réponses justes) de <b>90 %</b>. Pourtant il ne trouve aucun chien. Le <b>rappel par classe</b> le montre : sirènes retrouvées 90 / 90 = 100 %, chiens retrouvés 0 / 10 = <b>0 %</b>.',
      show: ['test'], chart: { test: [{ bar: [1, 90], width: 0.5, color: 'grey', label: '90 %' }, { bar: [2, 100], width: 0.5, color: 'yellow', label: '100 %' }, { bar: [3, 0], width: 0.5, color: 'blue', label: '0 %' }] },
      metrics: { 'Résumé du clip': '–', Voisins: '–', 'Réponse': ['toujours sirène', 'bad'] } },
    { name: 'Aujourd\'hui : le log-mel dans un réseau', text: 'Le k-NN sur MFCC est la base des années 1990, encore bonne sous 1 000 clips. Depuis, on ne résume plus à la main : le spectrogramme <i>log-mel</i> (une colonne par trame, une ligne par bande de fréquence, chaque case une énergie) entre comme une image dans un réseau, qui sort une probabilité par classe. Ce réseau a été un CNN, puis AST (un transformer sur des carrés de l\'image), puis BEATs, pré-entraîné sur des millions d\'heures. Règle du dépôt : pars d\'un modèle pré-entraîné, pas de zéro.',
      show: ['mel', 'probs'], cells: { mel: { '*,1': 'on', '*,4': 'on' } }, chart: { probs: [{ bar: [1, 0.8], width: 0.5, color: 'blue', label: '0,80' }, { bar: [2, 0.15], width: 0.5, color: 'yellow', label: '0,15' }, { bar: [3, 0.05], width: 0.5, color: 'grey', label: '0,05' }] },
      metrics: { 'Réponse': ['chien : 0,80', 'good'] } },
  ],
}
}
