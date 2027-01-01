// The scene of the lesson: the nearest centroid classifier of the repo's lesson (code/ml_intro.py), worked on an invented example.
// A mail is a point: how many « ! » it holds (across) and how many links (up). Eight training mails, four normal and four spam, and
// five test mails set aside. Every point is invented here; every figure is recomputed from them:
// centres (1.5, 2) and (6, 5); the new mail (3, 3) is at 1.80 and 3.61; the boundary, equidistant from both centres, is y = 9.125 − 1.5x;
// on the test mails the centroid model gets 4 of 5 (the normal mail (4, 4) falls on the spam side), a model that only knows the
// training spams by heart gets 3 of 5. The last step is another invented set, where the spam sits on both sides of the normal mail:
// both centres land on (4, 4).
// Colours: blue normal mail, yellow spam, green a right answer, red a wrong one, ink the mail to classify.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const NORMAL = [[1, 1], [2, 1], [1, 3], [2, 3]], SPAM = [[5, 4], [5, 6], [7, 4], [7, 6]], CN = [1.5, 2], CS = [6, 5]
const TEST = [[2, 2, 'blue', true], [3, 1, 'blue', true], [4, 4, 'blue', false], [5, 5, 'yellow', true], [6, 3.6, 'yellow', true]]
const dots = (list, color, r = 6) => list.map((p) => ({ dot: p, color, r }))
const train = (r) => [...dots(NORMAL, 'blue', r), ...dots(SPAM, 'yellow', r)]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const centres = [{ dot: CN, color: 'blue', r: 11 }, say(0.35, 3.75, 'centre (1,5 ; 2)', 'blue', 'start'), { dot: CS, color: 'yellow', r: 11 }, say(6, 7, 'centre (6 ; 5)', 'yellow')]
const LINE = { seg: [[1.55, 6.8], [6.083, 0]], color: 'ink' }
const sides = [{ area: [[0, 0], [6.083, 0], [1.017, 7.6], [0, 7.6]], color: 'blue' }, { area: [[6.083, 0], [9, 0], [9, 7.6], [1.017, 7.6]], color: 'yellow' }]
const ring = ([x, y]) => ({ area: Array.from({ length: 20 }, (_, i) => [x + 0.5 * Math.cos(i * Math.PI / 10), y + 0.5 * Math.sin(i * Math.PI / 10)]), color: 'yellow' })
// the test mails, each with its verdict; right(p) says whether this model classes p correctly
const tested = (right) => TEST.flatMap(([x, y, color, ok]) => { const good = right ? right([x, y, color]) : ok; return [{ dot: [x, y], color, r: 7 }, say(x + 0.28, y + 0.15, good ? '✓' : '✗', good ? 'green' : 'red', 'start')] })
const AXES = { kind: 'chart', w: 9, h: 7, x: [0, 9], y: [0, 7.6], ticks: { x: [2, 4, 6, 8], y: [2, 4, 6] }, axes: { x: '« ! »', y: 'liens' } }
window.SCENE = {
  nodes: {
    mails: { at: [0, 0], ...AXES },
    hard: { at: [0, 0], ...AXES },
  },
  metrics: ['Exemples appris', 'Juste, entraînement', 'Juste, test'],
  steps: [
    { name: 'Des exemples, pas des règles', text: 'Pour filtrer le spam, tu peux écrire des règles à la main : elles cassent dès que les spammeurs changent de mots. Le <i>machine learning</i> fait l\'inverse : tu donnes des exemples avec leur réponse (leur <i>label</i>), et l\'algorithme trouve la règle. Ici 8 mails inventés, chacun résumé par deux mesures (deux <i>features</i>) : ses « ! » et ses liens.',
      show: ['mails'], chart: { mails: [...train(), say(2.5, 2, '4 mails normaux', 'blue', 'start'), say(6, 6.7, '4 spams', 'yellow')] },
      metrics: { 'Exemples appris': '8', 'Juste, entraînement': '–', 'Juste, test': '–' } },
    { name: 'Apprendre : une moyenne par classe', text: 'L\'algorithme le plus simple, <i>nearest centroid</i> (le centre le plus proche), apprend en faisant une moyenne par classe. Mails normaux : « ! » (1 + 2 + 1 + 2) / 4 = <b>1,5</b>, liens (1 + 1 + 3 + 3) / 4 = <b>2</b>. Spams : <b>(6 ; 5)</b>. Le <i>modèle</i>, ce sont ces quatre nombres : l\'entraînement est fini.',
      show: ['mails'], chart: { mails: [...train(5), ...centres] } },
    { name: 'Prédire : le centre le plus proche', text: 'Un mail arrive : 3 « ! », 3 liens. Distance au centre normal : √(1,5² + 1²) = <b>1,80</b>. Au centre spam : √(3² + 2²) = <b>3,61</b>. Le plus proche gagne : « normal ». Le modèle répond sur un mail qu\'il n\'a jamais vu, c\'est ça <i>généraliser</i>.',
      show: ['mails'], chart: { mails: [...train(5), ...centres, { seg: [[3, 3], CN], dash: true, color: 'blue' }, say(2.45, 2.05, '1,80', 'blue', 'start'), { seg: [[3, 3], CS], dash: true, color: 'yellow' }, say(4.3, 4.35, '3,61', 'yellow', 'end'), { dot: [3, 3], color: 'ink', r: 7 }, say(3.3, 2.5, 'nouveau mail', 'ink', 'start')] } },
    { name: 'La règle apprise : une frontière', text: 'Tous les points à égale distance des deux centres forment une droite : liens = 9,125 − 1,5 × « ! ». D\'un côté le modèle dit normal, de l\'autre spam. Personne n\'a écrit cette règle : elle sort des données. Dire une catégorie, c\'est une <i>classification</i> ; prédire un nombre (un prix) serait une <i>regression</i>.',
      show: ['mails'], chart: { mails: [...sides, LINE, ...train(5), { dot: CN, color: 'blue', r: 11 }, { dot: CS, color: 'yellow', r: 11 }, say(1.2, 5.6, 'normal', 'blue'), say(7.2, 1.6, 'spam', 'yellow')] } },
    { name: 'Juger sur des mails jamais vus', text: 'Avant d\'entraîner, on a mis 5 mails de côté : le <i>test set</i>. Le modèle en classe 4 correctement, et un mail normal à 4 « ! » et 4 liens tombe côté spam : <b>80 %</b> de bonnes réponses (son <i>accuracy</i>). Sur ses 8 mails d\'entraînement il ferait 100 %, un chiffre flatteur. Et la <i>baseline</i>, répondre au hasard, ferait 50 % : il faut la battre.',
      show: ['mails'], chart: { mails: [...sides, LINE, ...train(4), ...tested()] },
      metrics: { 'Juste, entraînement': '8 / 8', 'Juste, test': ['4 / 5', 'good'] } },
    { name: 'Overfitting : apprendre par cœur', text: 'Autre modèle : « spam si le mail ressemble de très près à un spam déjà vu », les quatre disques. Entraînement : 100 %. Test : les deux spams nouveaux passent à côté des disques, <b>3 sur 5</b>, 60 %. Un grand écart entre entraînement et test, c\'est l\'<i>overfitting</i> : le modèle a mémorisé au lieu d\'apprendre.',
      show: ['mails'], chart: { mails: [...SPAM.map(ring), ...train(4), ...tested(([, , color]) => color === 'blue')] },
      metrics: { 'Juste, entraînement': '8 / 8', 'Juste, test': ['3 / 5', 'bad'] } },
    { name: 'Underfitting : un modèle trop simple', text: 'Autres données inventées : le spam est des deux côtés des mails normaux. Les deux moyennes tombent au même endroit, <b>(4 ; 4)</b> : le modèle ne peut plus trancher, même sur ses propres exemples. Trop simple pour la forme des données, c\'est l\'<i>underfitting</i>. Il faut un modèle plus riche, pas plus de données.',
      show: ['hard'], chart: { hard: [...dots([[3.5, 4], [4, 3.3], [4.5, 4], [4, 4.7]], 'blue'), ...dots([[1, 4], [1.5, 3.5], [7, 4], [6.5, 4.5]], 'yellow'), { dot: [4, 4], color: 'ink', r: 9 }, say(4, 2.5, 'les deux centres', 'ink'), say(1.3, 5.1, 'spam', 'yellow'), say(6.8, 5.3, 'spam', 'yellow'), say(4, 5.5, 'normal', 'blue')] },
      metrics: { 'Exemples appris': '8', 'Juste, entraînement': ['au hasard', 'bad'], 'Juste, test': '–' } },
  ],
}
}
