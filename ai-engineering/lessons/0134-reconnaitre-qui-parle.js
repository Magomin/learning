// The scene of the lesson: who is speaking? A voice becomes a vector, a cosine compares it to the enrolled reference, a threshold decides, and the EER says how good the whole thing is.
// From the repo's lesson and code: enrollment as the average of several clips, L2 normalisation, cosine scoring, the default threshold 0,75 of its verify(),
// false reject = same-speaker score below the threshold, false accept = different-speaker score at or above it, the EER where the two rates meet, 192 dimensions for ECAPA-TDNN.
// Invented here (an example, not a measurement): every vector, drawn with 2 coordinates instead of 192, clip 1 (0,6 ; 0,8), clip 2 (0,936 ; 0,352), the test (0,96 ; 0,28),
// the other voice (0 ; 1), and the 20 scores of the trial list.
// Computed here: the mean (0,768 ; 0,576), its length 0,96, the reference (0,8 ; 0,6), the cosines 0,936 and 0,6, the accepted cone (41,4° each side of the reference),
// the rates at 0,75 (6 of 10 refused, 0 accepted), at 0,30 (0 refused, 5 accepted), at 0,50 (2 and 2: EER 20 %).
// A vector is an arrow, a score a point on the score axis, a rate a curve against the threshold.
// Blue is the enrolled reference, green the same speaker, red another speaker, yellow what the threshold accepts. On the score axis a large point is an error.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const SAME = [0.92, 0.88, 0.84, 0.79, 0.74, 0.69, 0.63, 0.57, 0.46, 0.38]
const DIFF = [0.71, 0.54, 0.42, 0.36, 0.31, 0.27, 0.22, 0.18, 0.12, 0.06]
const refused = (t) => SAME.filter((s) => s < t).length / SAME.length
const accepted = (t) => DIFF.filter((s) => s >= t).length / DIFF.length
// the plane of the vectors
const arc = (from, to) => Array.from({ length: 41 }, (_, i) => { const a = (from + (to - from) * i / 40) * Math.PI / 180; return [Math.cos(a), Math.sin(a)] })
const circle = [{ curve: arc(0, 90), dash: true, color: 'grey' }, { text: [0.45, -0.14], label: 'longueur 1', color: 'grey' }]
const vec = (v, color, label) => ({ arrow: [[0, 0], v], color, label })
const A = [0.8, 0.6], C1 = [0.6, 0.8], C2 = [0.936, 0.352], T = [0.96, 0.28], B = [0, 1]
const HALF = Math.acos(0.75) * 180 / Math.PI, DIR = Math.atan2(0.6, 0.8) * 180 / Math.PI
const cone = [{ area: [[0, 0], ...arc(DIR - HALF, DIR + HALF)], color: 'yellow' }, { seg: [[0, 0], arc(DIR - HALF, DIR - HALF)[0]], dash: true, color: 'yellow' }, { seg: [[0, 0], arc(DIR + HALF, DIR + HALF)[0]], dash: true, color: 'yellow' }]
// the 20 scores: a large point is a pair the threshold t gets wrong
const points = (t) => [
  ...SAME.map((s) => ({ dot: [s, 2], color: 'green', r: t != null && s < t ? 8 : 4.5 })),
  ...DIFF.map((s) => ({ dot: [s, 1], color: 'red', r: t != null && s >= t ? 8 : 4.5 })),
]
const bar = (t, top) => [{ seg: [[t, 0], [t, top]], dash: true }]
const line = (t, name) => [...bar(t, 2.6), { text: [t, 3.05], label: 'seuil ' + name }]
const at = (t) => [{ dot: [t, refused(t)], color: 'green' }, { dot: [t, accepted(t)], color: 'red' }]
const grid = Array.from({ length: 201 }, (_, i) => i / 200)
const curves = [{ curve: grid.map((t) => [t, accepted(t)]), color: 'red' }, { curve: grid.map((t) => [t, refused(t)]), color: 'green', label: 'vrais refusés' }, { text: [0.08, 1.02], label: 'imposteurs acceptés', color: 'red', anchor: 'start' }]
window.SCENE = {
  nodes: {
    plane: { at: G(0, 6.8), kind: 'chart', w: 6.4, h: 6, x: [-0.25, 1.25], y: [-0.2, 1.2], draw: circle },
    scores: { at: G(0, 2.6), kind: 'chart', w: 9, h: 2.4, x: [0, 1], y: [0, 3.5], ticks: { x: [0, 0.25, 0.5, 0.75, 1] }, axes: { x: 'cosinus' } },
    rates: { at: G(0, 7.4), kind: 'chart', w: 9, h: 3.2, x: [0, 1], y: [0, 1.2], ticks: { x: [0, 0.25, 0.5, 0.75, 1], y: [0.2, 0.5, 1] }, axes: { x: 'seuil' } },
  },
  legend: { 'la référence': '#1d5fbf', 'même voix': '#2e7d32', 'autre voix': '#c4242a' },
  metrics: ['Seuil', 'Vrais refusés', 'Imposteurs acceptés'],
  steps: [
    { name: 'Une voix devient une flèche', text: 'Reconnaître ce qui est dit est une chose ; ici on veut savoir <b>qui</b> parle. Un modèle entraîné pour cela transforme un clip de voix en <i>embedding</i> : une liste de nombres (192 pour le modèle ECAPA-TDNN), donc un vecteur. Pour le dessiner on n\'en garde que deux : le premier clip d\'Alice donne (0,6 ; 0,8). Deux clips de la même voix donnent des flèches qui pointent presque au même endroit.',
      show: ['plane'], chart: { plane: [vec(C1, 'blue', 'clip 1')] },
      metrics: { Seuil: '–', 'Vrais refusés': '–', 'Imposteurs acceptés': '–' } },
    { name: 'Enrôler : la moyenne', text: 'L\'<i>enrollment</i> (l\'inscription) fabrique la référence d\'Alice. On ne se fie pas à un seul clip : on fait la moyenne de plusieurs. Ici deux : (0,6 ; 0,8) et (0,936 ; 0,352) donnent (0,768 ; 0,576). Cette flèche mesure 0,96 ; on la ramène à la longueur 1 en divisant par 0,96 : <b>(0,8 ; 0,6)</b>, la référence.',
      show: ['plane'], chart: { plane: [vec(C1, 'grey', 'clip 1'), vec(C2, 'grey', 'clip 2'), vec(A, 'blue', 'référence')] } },
    { name: 'Vérifier : le cosinus', text: 'Quelqu\'un dit « je suis Alice ». Son clip donne (0,96 ; 0,28). On le compare à la référence par le <i>cosinus</i> : pour deux flèches de longueur 1, on multiplie les coordonnées deux à deux et on additionne. 0,8 × 0,96 + 0,6 × 0,28 = <b>0,936</b>. Un cosinus de 1 veut dire même direction ; 0, un angle droit.',
      show: ['plane'], chart: { plane: [vec(A, 'blue', 'référence'), vec(T, 'green', 'test : 0,936')] } },
    { name: 'Un seuil décide', text: 'Une autre voix donne (0 ; 1) : cosinus 0,8 × 0 + 0,6 × 1 = <b>0,6</b>. Il faut trancher : on fixe un seuil (<i>threshold</i>), 0,75 dans le code du dépôt. Au-dessus on accepte, en dessous on refuse : 0,936 passe, 0,6 est refusé. Sur le dessin, le seuil est un cône autour de la référence.',
      show: ['plane'], chart: { plane: [...cone, vec(A, 'blue', 'référence'), vec(T, 'green', '0,936 : accepté'), vec(B, 'red', '0,6 : refusé')] },
      metrics: { Seuil: '0,75' } },
    { name: 'Vingt essais, vingt scores', text: 'Un seuil ne se juge pas sur deux clips. On prend une liste d\'essais (inventée ici) : 10 paires de la même voix, 10 paires de voix différentes, et le cosinus de chacune. Les deux groupes se chevauchent : un vrai clip bruité tombe à 0,38, un imposteur à la voix proche monte à 0,71. Aucun seuil ne les sépare sans erreur.',
      show: ['scores'], chart: { scores: points() },
      metrics: { Seuil: '–' } },
    { name: 'Seuil strict : 0,75', text: 'À 0,75, aucun imposteur ne passe : 0 <i>false accept</i> sur 10. Mais 6 vraies paires sur 10 sont sous le seuil : 60 % de <i>false reject</i>, des vrais qu\'on refuse (les gros points). On reporte ces deux taux sur le graphique du bas, à l\'abscisse 0,75.',
      show: ['scores', 'rates'], chart: { scores: [...points(0.75), ...line(0.75, '0,75')], rates: [...bar(0.75, 0.9), ...at(0.75)] },
      metrics: { Seuil: '0,75', 'Vrais refusés': ['6 / 10', 'bad'], 'Imposteurs acceptés': ['0 / 10', 'good'] } },
    { name: 'Seuil lâche : 0,30', text: 'À 0,30, c\'est l\'inverse : toutes les vraies paires passent, mais 5 imposteurs sur 10 aussi. Baisser le seuil échange une erreur contre l\'autre : moins de vrais refusés, plus d\'imposteurs acceptés. On ne gagne jamais sur les deux à la fois.',
      show: ['scores', 'rates'], chart: { scores: [...points(0.3), ...line(0.3, '0,30')], rates: [...bar(0.3, 0.9), ...at(0.75), ...at(0.3)] },
      metrics: { Seuil: '0,30', 'Vrais refusés': ['0 / 10', 'good'], 'Imposteurs acceptés': ['5 / 10', 'bad'] } },
    { name: 'Le croisement : EER 20 %', text: 'En essayant tous les seuils, on trace les deux taux : l\'un monte, l\'autre descend. Ils se croisent à 0,50 : 2 vrais refusés, 2 imposteurs acceptés, <b>20 %</b> chacun. Ce taux au croisement est l\'<i>EER</i> (<i>equal error rate</i>), le chiffre unique qui compare deux systèmes : plus il est bas, mieux les deux groupes sont séparés.',
      show: ['scores', 'rates'], chart: { scores: [...points(0.5), ...line(0.5, '0,50')], rates: [...curves, ...bar(0.5, 0.45), { dot: [0.5, 0.2] }, { text: [0.5, 0.62], label: 'EER 20 %' }] },
      metrics: { Seuil: '0,50', 'Vrais refusés': '2 / 10', 'Imposteurs acceptés': '2 / 10' } },
  ],
}
}
