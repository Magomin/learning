// The scene of the lesson. Ten invented animals, 6 cats and 4 dogs (the counts of the repo's Gini example), each with a weight
// in kg and an age in years. Gini = 1 − sum of the squared shares; a split is scored by the weighted Gini of its two groups.
// Every figure is computed from those two lines. A cell is one animal; a step lines the cells up by the feature the question asks about
// and opens a gap at the threshold.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const GAP = 0.82
// id: [kg, years]
const ANIMALS = { c1: [2, 1], c2: [3, 5], c3: [4, 2], c4: [5, 7], c5: [6, 3], d1: [8, 2], c6: [9, 8], d2: [15, 6], d3: [25, 1], d4: [30, 9] }
const IDS = Object.keys(ANIMALS)
const order = (feature) => [...IDS].sort((a, b) => ANIMALS[a][feature] - ANIMALS[b][feature] || (a < b ? -1 : 1))
// The cells in the order of a feature, with a gap after the first `left` of them.
const line = (feature, left = 10) => Object.fromEntries(order(feature).map((id, n) => [id, P(n * GAP + (n < left ? 0 : 1), 0)]))
const values = (feature, unit) => Object.fromEntries(IDS.map((id) => [id, ANIMALS[id][feature] + unit]))
const nodes = { new: { at: P(2 * GAP, -1.6), kind: 'cell', size: 0.62, color: 'white' } }
const start = line(1)
IDS.forEach((id) => { nodes[id] = { at: start[id], kind: 'cell', size: 0.62, color: id[0] === 'c' ? 'blue' : 'yellow' } })
const KG = values(0, ''), AGE = values(1, '')
window.SCENE = {
  nodes,
  metrics: ['Question', 'Gini après', 'Gain'],
  legend: { chat: '#c9dcf4', chien: '#f6e3a6' },
  steps: [
    { name: 'Dix animaux, quelle question ?', text: 'Dix animaux inventés : 6 chats, 4 chiens, et pour chacun son poids et son âge. Un <i>decision tree</i> classe en posant des questions oui / non, du genre « poids ≤ 7 kg ? ». Toute la construction tient à un choix : <b>quelle question poser en premier</b>.',
      show: IDS,
      metrics: { Question: '?', 'Gini après': '–', Gain: '–' } },
    { name: 'Mesurer le mélange : Gini', text: 'Il faut d\'abord un chiffre pour « mélangé ». <i>Gini</i> = 1 − somme des parts au carré : 1 − (0,6² + 0,4²) = 1 − 0,52 = <b>0,48</b>. Un groupe pur vaut 0, un groupe moitié-moitié vaut 0,5. Une bonne question fabrique deux groupes plus purs que celui-ci.',
      show: IDS, badge: { c5: '6 chats, 4 chiens : 0,48' },
      metrics: { Question: 'aucune', 'Gini après': '0,48' } },
    { name: 'Âge ≤ 4 ans ?', text: 'On range par âge et on coupe à 4 ans. À gauche 3 chats et 2 chiens, à droite pareil : chaque groupe a un Gini de 1 − (0,6² + 0,4²) = 0,48. Moyenne pesée par la taille : 0,5 × 0,48 + 0,5 × 0,48 = 0,48. <i>Gain</i> : 0,48 − 0,48 = <b>0</b>. La question n\'a rien démêlé.',
      show: IDS, at: line(1, 5), badge: AGE,
      metrics: { Question: 'âge ≤ 4', 'Gini après': ['0,48', 'bad'], Gain: ['0', 'bad'] } },
    { name: 'Poids ≤ 4,5 kg ?', text: 'On range par poids et on coupe à 4,5 kg. À gauche 3 chats : Gini 0. À droite 3 chats et 4 chiens : 1 − (9 + 16) / 49 = 0,49. Moyenne pesée : 0,3 × 0 + 0,7 × 0,49 = 0,34. Gain : 0,48 − 0,34 = <b>0,14</b>. Mieux, mais le gros groupe reste mélangé.',
      show: IDS, at: line(0, 3), badge: KG,
      metrics: { Question: 'poids ≤ 4,5', 'Gini après': '0,34', Gain: '0,14' } },
    { name: 'Poids ≤ 7 kg ?', text: 'Même feature, autre seuil. À gauche 5 chats : Gini 0. À droite 1 chat et 4 chiens : 1 − (0,2² + 0,8²) = 0,32. Moyenne pesée : 0,5 × 0 + 0,5 × 0,32 = 0,16. Gain : 0,48 − 0,16 = <b>0,32</b>. L\'arbre essaie ainsi chaque seuil de chaque feature et garde le plus grand gain : ce <i>split</i> devient sa racine.',
      show: IDS, at: line(0, 5), badge: KG,
      metrics: { Question: 'poids ≤ 7', 'Gini après': ['0,16', 'good'], Gain: ['0,32', 'good'] } },
    { name: 'Recommencer dans chaque groupe', text: 'Le groupe de gauche est pur : c\'est une feuille, elle répond « chat ». Dans celui de droite, on repose la même question du meilleur split. Le mieux qu\'on trouve (poids ≤ 12) ne gagne que 0,12, et il faudrait encore un split pour isoler le chat de 9 kg.',
      show: IDS, at: line(0, 5), badge: { c6: 'chat de 9 kg' }, state: { c6: 'hot' } },
    { name: 'S\'arrêter à temps', text: 'Un arbre qu\'on laisse pousser finit par faire une feuille pour ce seul chat : il a appris les dix animaux par cœur, pas la règle. On l\'arrête avant (profondeur maximale, nombre minimal d\'animaux par feuille). La feuille de droite répond alors la majorité : <b>chien</b>, avec 4 / 5 = 80 %.',
      show: IDS, at: line(0, 5), badge: { c3: 'feuille : chat', d2: 'feuille : chien, 80 %' } },
    { name: 'Prédire : descendre l\'arbre', text: 'Un animal jamais vu, 5 kg. Une seule question, poids ≤ 7 ? Oui : il tombe dans la feuille de gauche, l\'arbre répond <b>chat</b>. Et tu peux lire pourquoi, ce qu\'aucun réseau de neurones ne te donne aussi simplement.',
      show: [...IDS, 'new'], at: line(0, 5), badge: { new: '5 kg → chat' }, state: { new: 'on' } },
  ],
}
}
