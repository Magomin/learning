// The scene of the lesson. An invented example: nine students, each a point (hours of revision, past papers done), four who passed
// and five who failed, and a new student at (6, 4). The rule is the repo's lesson: distance to every point, sort, the K nearest vote.
// Distances from (6, 4), recomputed here: 1 · 1,5 · 2 · 3 · 4 · 5 · 5 · 5 · 5,39. In minutes (x × 60): 1,5 · 3 · 60 · 120.
// One plot through the whole scene, drawn with equal units on both axes (13,5 wide for 9 tall, as 9 to 6) so a circle is a circle.
// blue = passed, red = failed, ink = the new student, grey = what is being measured.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const Q = [6, 4]
const PASS = [[6, 5.5], [8, 4], [6, 7], [10, 7]], FAIL = [[5, 4], [2, 4], [2, 1], [2, 7], [1, 2]]
const fr = (v) => String(Math.round(v * 10) / 10).replace('.', ',')
const dist = ([x, y]) => Math.hypot(x - Q[0], y - Q[1])
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
// every student; with: true writes each one's distance to the new student beside it
const all = (withDist) => [
  ...PASS.map((p) => ({ dot: p, color: 'blue', r: 7, label: withDist ? fr(dist(p)) : undefined })),
  ...FAIL.map((p) => ({ dot: p, color: 'red', r: 7, label: withDist ? fr(dist(p)) : undefined })),
  say(13.3, 3, 'bleu : réussi', 'blue', 'end'), say(13.3, 2.3, 'rouge : raté', 'red', 'end')]
const me = (label = '?') => ({ dot: Q, color: 'ink', r: 9, label })
// the circle (rx = ry) or, once an axis is stretched, the slit that holds the neighbours
const ring = (rx, ry = rx) => ({ curve: Array.from({ length: 73 }, (_, i) => [Q[0] + rx * Math.cos(i / 36 * Math.PI), Q[1] + ry * Math.sin(i / 36 * Math.PI)]), dash: true, color: 'grey' })
const to = (p, color = 'grey') => ({ seg: [Q, p], color })
window.SCENE = {
  nodes: {
    plot: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 13.5], y: [0, 9], ticks: { x: [2, 4, 6, 8, 10, 12], y: [2, 4, 6, 8] }, axes: { x: 'heures révisées', y: 'annales faites' } },
  },
  metrics: ['K', 'Voisins réussi / raté', 'Réponse'],
  steps: [
    { name: 'Neuf élèves connus, un nouveau', text: 'Neuf élèves dont on connaît le résultat à l\'examen : chacun est un point, ses heures de révision et ses annales faites (exemple inventé). Quatre ont réussi, cinq ont raté. Un nouveau arrive : 6 heures, 4 annales. <b>KNN</b> (<i>K-nearest neighbors</i>, les K plus proches voisins) n\'apprend aucun poids : il garde les neuf points et regarde qui ressemble au nouveau.',
      chart: { plot: [...all(), me('nouveau ?')] },
      metrics: { K: '–', 'Voisins réussi / raté': '–', 'Réponse': '?' } },
    { name: 'Mesurer une distance', text: '« Ressembler », c\'est être près. La distance en ligne droite, dite <b>L2</b> : on prend l\'écart sur chaque axe, on met au carré, on additionne, racine carrée. Vers l\'élève (10, 7) : écarts 4 et 3, donc √(4² + 3²) = √25 = <b>5</b>.',
      chart: { plot: [{ seg: [Q, [10, 4]], dash: true, color: 'grey' }, { seg: [[10, 4], [10, 7]], dash: true, color: 'grey' }, say(8, 3.35, 'écart 4', 'grey', 'middle'), say(10.25, 5.4, 'écart 3', 'grey'), to([10, 7], 'ink'), say(7.7, 6, 'distance 5', 'ink', 'end'), ...all(), me('')] } },
    { name: 'Toutes les distances, triées', text: 'Même calcul vers les neuf points, puis on trie du plus proche au plus loin : <b>1</b> (raté), <b>1,5</b> (réussi), <b>2</b> (réussi), 3, 4, puis trois fois 5 et 5,4. C\'est tout le travail, et il est refait à chaque nouvelle question : rien n\'est préparé d\'avance.',
      chart: { plot: [to([5, 4]), to([6, 5.5]), to([8, 4]), ...all(true), me('')] } },
    { name: 'K = 1 : le plus proche décide', text: 'Avec K = 1 on recopie le résultat du voisin le plus proche : celui à distance 1, qui a <b>raté</b>. Or ce voisin est un cas à part, un raté au milieu des réussis. Un seul point bizarre suffit à décider : K = 1 colle au bruit, c\'est de l\'<i>overfitting</i> (apprendre les accidents des données).',
      chart: { plot: [ring(1), ...all(), { dot: [5, 4], color: 'red', r: 10 }, say(4.6, 3.1, 'seul voisin', 'red', 'end'), me('')] },
      metrics: { K: '1', 'Voisins réussi / raté': '0 / 1', 'Réponse': 'raté' } },
    { name: 'K = 3 : les voisins votent', text: 'Avec K = 3 on prend les trois plus proches (distances 1, 1,5 et 2) et ils votent : deux réussis contre un raté, réponse <b>réussi</b>. Le point bizarre est mis en minorité. K impair évite l\'égalité quand il y a deux classes.',
      chart: { plot: [ring(2), ...all(), { dot: [5, 4], color: 'red', r: 10 }, { dot: [6, 5.5], color: 'blue', r: 10 }, { dot: [8, 4], color: 'blue', r: 10 }, me(''), say(6.3, 1.3, 'K = 3 : 2 contre 1', 'ink')] },
      metrics: { K: '3', 'Voisins réussi / raté': '2 / 1', 'Réponse': 'réussi' } },
    { name: 'K = 9 : tout le monde vote', text: 'Avec K = 9, les neuf points votent, même ceux à distance 5 : cinq ratés contre quatre réussis, réponse <b>raté</b>. Et ce sera « raté » pour n\'importe quel nouvel élève, où qu\'il soit : le modèle ne regarde plus rien, c\'est de l\'<i>underfitting</i>. Le bon K est entre les deux, on l\'essaie ; le dépôt propose de partir de √N.',
      chart: { plot: [...all(), ...PASS.map((p) => ({ dot: p, color: 'blue', r: 10 })), ...FAIL.map((p) => ({ dot: p, color: 'red', r: 10 })), me(''), say(6.3, 1.3, 'K = 9 : 4 contre 5', 'ink')] },
      metrics: { K: '9', 'Voisins réussi / raté': '4 / 5', 'Réponse': 'raté' } },
    { name: 'Une autre distance : L1', text: 'La distance <b>L1</b>, dite Manhattan, additionne les écarts sans carré ni racine, comme un trajet par les rues : vers (10, 7), 4 + 3 = <b>7</b> au lieu de 5. Un grand écart sur un axe y pèse moins lourd qu\'en L2. Changer de distance peut changer les voisins, donc la réponse.',
      chart: { plot: [to([10, 7]), say(7.7, 6, 'L2 : 5', 'grey', 'end'), { arrow: [Q, [10, 4]], color: 'ink' }, { arrow: [[10, 4], [10, 7]], color: 'ink' }, say(8, 3.35, '4', 'ink', 'middle'), say(10.3, 5.4, '+ 3 = 7', 'ink'), ...all(), me('')] } },
    { name: 'Le piège des unités', text: 'On compte maintenant la révision en minutes : 6 h devient 360, 5 h devient 300. Le voisin à 1 heure est soudain à <b>60</b>, celui à 1,5 annale reste à 1,5. Le cercle devient une fente : seules les annales comptent, et le plus proche voisin n\'est plus le même. Parade : mettre chaque feature (chaque mesure) à la même échelle avant de calculer.',
      chart: { plot: [ring(0.12, 3), ...all(), { dot: [6, 5.5], color: 'blue', r: 10, label: '1,5' }, { dot: [6, 7], color: 'blue', r: 10, label: '3' }, say(4.8, 3.3, '60', 'red', 'end'), me(''), say(13.3, 8.4, 'révision en minutes', 'ink', 'end')] },
      metrics: { K: '1', 'Voisins réussi / raté': '1 / 0', 'Réponse': 'réussi' } },
  ],
}
}
