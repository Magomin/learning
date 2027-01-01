// The scene of the lesson. Ten invented animals, 6 cats and 4 dogs (the counts of the repo's Gini example), each with a weight
// in kg and an age in years. Gini = 1 − sum of the squared shares; a split is scored by the weighted Gini of its two groups.
// Every figure is computed from those two lines. Left, the animals as points on the plane weight × age: a question is a straight cut
// through it. Right, the tree that question makes: each group is a small bar chart of its cats and its dogs, counted from the data.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
// P(column, row): a place on screen.
const P = (c, r) => [c + r, r - c]
// id: [kg, years]
const ANIMALS = { c1: [2, 1], c2: [3, 5], c3: [4, 2], c4: [5, 7], c5: [6, 3], d1: [8, 2], c6: [9, 8], d2: [15, 6], d3: [25, 1], d4: [30, 9] }
const IDS = Object.keys(ANIMALS)
const DOTS = IDS.map((id) => ({ dot: ANIMALS[id], color: id[0] === 'c' ? 'blue' : 'yellow' }))
const W = [0, 32], A = [0, 10]
// a cut of the plane at a threshold of a feature (0: weight, a vertical line; 1: age, a horizontal one)
const cut = (feature, t, color = 'ink', label) => ({ seg: feature === 0 ? [[t, A[0]], [t, A[1]]] : [[W[0], t], [W[1], t]], dash: true, color, label })
const side = (from, to, color) => ({ area: [[from, A[0]], [to, A[0]], [to, A[1]], [from, A[1]]], color })
// the cats and the dogs among the animals a test keeps, as two bars
const group = (keep) => {
  const cats = IDS.filter((id) => keep(ANIMALS[id]) && id[0] === 'c').length, dogs = IDS.filter((id) => keep(ANIMALS[id]) && id[0] === 'd').length
  const word = (n, one) => n + ' ' + one + (n > 1 ? 's' : '')
  return [{ bar: [1, cats], width: 0.7, color: 'blue', label: word(cats, 'chat') }, { bar: [2, dogs], width: 0.7, color: 'yellow', label: word(dogs, 'chien') }]
}
const split = (feature, t) => ({ root: group(() => true), yes: group((a) => a[feature] <= t), no: group((a) => a[feature] > t) })
const small = (at) => ({ at, kind: 'chart', w: 3, h: 1.6, x: [0.4, 2.6], y: [0, 7] })
const ALL = ['plot', 'root', 'yes', 'no']
const BY7 = [side(0, 7, 'blue'), side(7, 32, 'yellow'), ...DOTS, cut(0, 7)]
window.SCENE = {
  nodes: {
    plot: { at: [0, 0], kind: 'chart', w: 6.5, h: 6, x: W, y: A, ticks: { x: [5, 10, 15, 20, 25, 30], y: [2, 4, 6, 8] }, axes: { x: 'poids (kg)', y: 'âge' } },
    root: { ...small(P(4.55, -4.2)) },
    yes: { ...small(P(3.5, -0.3)) },
    no: { ...small(P(5.6, -0.3)) },
  },
  links: [['root', 'yes', false, 'oui'], ['root', 'no', false, 'non']],
  metrics: ['Question', 'Gini après', 'Gain'],
  legend: { chat: '#c9dcf4', chien: '#f6e3a6' },
  steps: [
    { name: 'Dix animaux, quelle question ?', text: 'Dix animaux inventés : 6 chats, 4 chiens, et pour chacun son poids et son âge. Un <i>decision tree</i> classe en posant des questions oui / non, du genre « poids ≤ 7 kg ? ». Toute la construction tient à un choix : <b>quelle question poser en premier</b>.',
      show: ['plot', 'root'], chart: { plot: DOTS, root: group(() => true) }, badge: { root: 'quelle question ?' },
      metrics: { Question: '?', 'Gini après': '–', Gain: '–' } },
    { name: 'Mesurer le mélange : Gini', text: 'Il faut d\'abord un chiffre pour « mélangé ». <i>Gini</i> = 1 − somme des parts au carré : 1 − (0,6² + 0,4²) = 1 − 0,52 = <b>0,48</b>. Un groupe pur vaut 0, un groupe moitié-moitié vaut 0,5. Une bonne question fabrique deux groupes plus purs que celui-ci.',
      show: ['plot', 'root'], chart: { plot: DOTS, root: group(() => true) }, badge: { root: 'Gini 0,48' }, state: { root: 'on' },
      metrics: { Question: 'aucune', 'Gini après': '0,48' } },
    { name: 'Âge ≤ 4 ans ?', text: 'On coupe le plan à 4 ans. Côté oui (sous la ligne) 3 chats et 2 chiens, côté non pareil : chaque groupe a un Gini de 1 − (0,6² + 0,4²) = 0,48. Moyenne pesée par la taille : 0,5 × 0,48 + 0,5 × 0,48 = 0,48. <i>Gain</i> : 0,48 − 0,48 = <b>0</b>. La question n\'a rien démêlé.',
      show: ALL, chart: { plot: [...DOTS, cut(1, 4, 'red', 'âge = 4')], ...split(1, 4) }, badge: { root: 'âge ≤ 4 ?', yes: 'Gini 0,48', no: 'Gini 0,48' }, state: { yes: 'hot', no: 'hot' },
      metrics: { Question: 'âge ≤ 4', 'Gini après': ['0,48', 'bad'], Gain: ['0', 'bad'] } },
    { name: 'Poids ≤ 4,5 kg ?', text: 'On coupe cette fois par le poids, à 4,5 kg. À gauche 3 chats : Gini 0. À droite 3 chats et 4 chiens : 1 − (9 + 16) / 49 = 0,49. Moyenne pesée : 0,3 × 0 + 0,7 × 0,49 = 0,34. Gain : 0,48 − 0,34 = <b>0,14</b>. Mieux, mais le gros groupe reste mélangé.',
      show: ALL, chart: { plot: [side(0, 4.5, 'blue'), ...DOTS, cut(0, 4.5)], ...split(0, 4.5) }, badge: { root: 'poids ≤ 4,5 ?', yes: 'Gini 0', no: 'Gini 0,49' }, state: { yes: 'ok', no: 'hot' },
      metrics: { Question: 'poids ≤ 4,5', 'Gini après': '0,34', Gain: '0,14' } },
    { name: 'Poids ≤ 7 kg ?', text: 'Même feature, autre seuil. À gauche 5 chats : Gini 0. À droite 1 chat et 4 chiens : 1 − (0,2² + 0,8²) = 0,32. Moyenne pesée : 0,5 × 0 + 0,5 × 0,32 = 0,16. Gain : 0,48 − 0,16 = <b>0,32</b>. L\'arbre essaie ainsi chaque seuil de chaque feature (chaque mesure qui décrit un animal) et garde le plus grand gain : ce <i>split</i> devient sa racine.',
      show: ALL, chart: { plot: BY7, ...split(0, 7) }, badge: { root: 'poids ≤ 7 ?', yes: 'Gini 0', no: 'Gini 0,32' }, state: { yes: 'ok', no: 'on' },
      metrics: { Question: 'poids ≤ 7', 'Gini après': ['0,16', 'good'], Gain: ['0,32', 'good'] } },
    { name: 'Recommencer dans chaque groupe', text: 'Le groupe de gauche est pur : c\'est une feuille, elle répond « chat ». Dans celui de droite, on repose la même question du meilleur split. Le mieux qu\'on trouve (poids ≤ 12) ne gagne que 0,12, et il faudrait encore un split pour isoler le chat de 9 kg.',
      show: ALL, chart: { plot: [...BY7, cut(0, 12, 'red'), { text: [12.6, 9.4], label: 'poids ≤ 12 ?', color: 'red', anchor: 'start' }, { dot: [9, 8], color: 'red', r: 8 }, { text: [9.6, 7], label: 'chat de 9 kg', color: 'red', anchor: 'start' }], ...split(0, 7) },
      badge: { root: 'poids ≤ 7 ?', yes: 'feuille : chat', no: 'poids ≤ 12 ? gain 0,12' }, state: { yes: 'ok', no: 'hot' } },
    { name: 'S\'arrêter à temps', text: 'Un arbre qu\'on laisse pousser finit par faire une feuille pour ce seul chat : il a appris les dix animaux par cœur, pas la règle. On l\'arrête avant (profondeur maximale, nombre minimal d\'animaux par feuille). La feuille de droite répond alors la majorité : <b>chien</b>, avec 4 / 5 = 80 %.',
      show: ALL, chart: { plot: [...BY7, { text: [3.5, 8.7], label: 'chat', color: 'blue' }, { text: [19.5, 8.7], label: 'chien, 80 %', color: 'yellow' }], ...split(0, 7) },
      badge: { root: 'poids ≤ 7 ?', yes: 'feuille : chat', no: 'feuille : chien, 80 %' }, state: { yes: 'ok', no: 'ok' } },
    { name: 'Prédire : descendre l\'arbre', text: 'Un animal jamais vu, 5 kg. Une seule question, poids ≤ 7 ? Oui : il tombe dans la feuille de gauche, l\'arbre répond <b>chat</b>. Et tu peux lire pourquoi, ce qu\'aucun réseau de neurones ne te donne aussi simplement.',
      show: ALL, chart: { plot: [...BY7, { seg: [[5, 0], [5, 10]], color: 'green' }, { text: [4.7, 8.7], label: '5 kg', color: 'green', anchor: 'end' }], ...split(0, 7) },
      badge: { root: 'poids ≤ 7 ?', yes: '5 kg → chat', no: 'feuille : chien, 80 %' }, state: { yes: 'ok' }, lit: ['root>yes'], flow: [['root', 'yes']] },
  ],
}
}
