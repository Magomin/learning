// The scene of the lesson: the three weaknesses of a recurrent network, and what attention changes and costs.
// From the repo's lesson and its code: the recurrence h = 0.9 × h + x (rnn_style), the same-weight reduction sum / N (attention_style),
// serial depth N against log2(N) for a sum made by pairs (its depth table: 64 → 64 and 6), 1 024 tokens = 1 024 serial steps,
// « information 50 tokens back », the single fixed-size vector between encoder and decoder, attention memory in N²
// (2K context fine, 128K needs tricks), and its table of the cases where recurrence is still chosen (streaming, over 1M tokens, small device).
// Invented here, recomputed with python: the four inputs 2, 1, 3, 1 → h = 2 ; 2.8 ; 5.52 ; 5.968 ; what is left of the first input after
//   3 more steps 0.9³ = 0.729 (2 × 0.729 = 1.458), after 10 steps 0.9¹⁰ = 0.35, after 50 steps 0.9⁵⁰ = 0.005 ;
//   equal weights 0.25: 0.25 × (2 + 1 + 3 + 1) = 1.75 ; pairs (2 + 1), (3 + 1) then 3 + 4 = 7: 2 rounds ;
//   weights to store: 4² = 16, 64² = 4 096, 2 000² = 4 million, 128 000² = 16.4 billion.
// The picture: each input is a token, each hidden state a neuron with its value as a badge, the fading a curve, the attention weights a matrix,
// depth and memory two curves on a chart, the choices a table. Blue = the RNN, green = attention, red = the weakness being shown.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const XS = [2, 1, 3, 1], COL = [-120, -40, 40, 120], IDS = [1, 2, 3, 4]
const nodes = {
  fade: { at: px(0, 0), kind: 'chart', w: 8, h: 5, x: [0, 54], y: [0, 1.1], ticks: { x: [3, 10, 50], y: [0.35, 0.73, 1] }, axes: { y: 'part restante' },
    draw: [{ curve: Array.from({ length: 109 }, (_, i) => [i / 2, 0.9 ** (i / 2)]), color: 'blue' }], label: 'ce qui reste du premier mot, pas après pas' },
  dec: { at: px(20, 275), kind: 'neuron', label: 'décodeur' },
  A: { at: px(0, 168), kind: 'matrix', cw: 80, rows: IDS.map(() => [0.25, 0.25, 0.25, 0.25]), label: 'poids : 4 × 4 = 16 cases' },
  outs: { at: px(0, 240), kind: 'matrix', cw: 80, rows: [[1.75, 1.75, 1.75, 1.75]], label: 'les 4 sorties' },
  depth: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0, 70], y: [0, 70], ticks: { x: [4, 32, 64], y: [6, 32, 64] }, axes: { y: 'tours à la suite' },
    draw: [{ seg: [[0, 0], [64, 64]], color: 'blue' }, { curve: Array.from({ length: 64 }, (_, i) => [i + 1, Math.log2(i + 1)]), color: 'green' }], label: 'selon la longueur N' },
  mem: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0, 70], y: [0, 4500], ticks: { x: [4, 32, 64], y: [1024, 4096] }, axes: { y: 'nombres à garder' },
    draw: [{ seg: [[0, 0], [64, 64]], color: 'blue' }, { curve: Array.from({ length: 65 }, (_, i) => [i, i * i]), color: 'green' }], label: 'selon la longueur N' },
  pick: { at: px(0, 0), kind: 'matrix', cw: 176, rows: [['situation', 'choix'], ['mot à mot, en direct', 'RNN ou Mamba'], ['plus d\'1 million de tokens', 'Mamba, attention linéaire'], ['petit appareil', 'RNN'], ['tout le reste', 'transformer']], label: 'quand garder la récurrence (tableau du dépôt)' },
}
IDS.forEach((n, i) => {
  nodes[`x${n}`] = { at: px(COL[i], 0), kind: 'token', text: String(XS[i]), label: `mot ${n}` }
  nodes[`h${n}`] = { at: px(COL[i], 150), kind: 'neuron', color: 'blue', label: `h${n}` }
})
const WORDS = IDS.map((n) => `x${n}`), CHAIN = [...WORDS, ...IDS.map((n) => `h${n}`)]
window.SCENE = {
  nodes,
  links: [...IDS.map((n) => [`x${n}`, `h${n}`]), ['h1', 'h2'], ['h2', 'h3'], ['h3', 'h4'], ['h4', 'dec']],
  metrics: ['Architecture', 'Tours à la suite', 'Ce qui coince'],
  steps: [
    { name: 'Un RNN lit dans l\'ordre', text: 'Rappel : un <i>RNN</i> (réseau récurrent) lit une phrase mot après mot et garde un état h, sa mémoire, qu\'il met à jour à chaque mot. La règle du dépôt, réduite à un seul nombre : <b>h = 0,9 × h + x</b>. Exemple inventé, quatre mots valant 2, 1, 3, 1, en partant de h = 0 : h1 = 2 ; h2 = 0,9 × 2 + 1 = 2,8 ; h3 = 0,9 × 2,8 + 3 = 5,52 ; h4 = 0,9 × 5,52 + 1 = <b>5,968</b>. Jusqu\'en 2017, toute la traduction et toute la reconnaissance de la parole marchaient ainsi.',
      show: CHAIN, badge: { h1: '2', h2: '2,8', h3: '5,52', h4: '5,968' },
      metrics: { Architecture: 'RNN', 'Tours à la suite': '–', 'Ce qui coince': '–' } },
    { name: 'Problème 1 : chacun attend le précédent', text: 'Pour calculer h4 il faut h3, qui demande h2, qui demande h1 : quatre calculs qui s\'attendent. Cette longueur de file s\'appelle la <b>profondeur en série</b>. Une carte graphique (<i>GPU</i>) sait faire des milliers de calculs en même temps, mais ici elle n\'a rien à faire en même temps : pour 1 024 mots, 1 024 tours l\'un après l\'autre. Le temps d\'entraînement grandit avec la longueur de la phrase, quel que soit le matériel.',
      show: CHAIN, badge: { h1: 'tour 1', h2: 'tour 2', h3: 'tour 3', h4: 'tour 4' }, state: { h4: 'hot' },
      metrics: { 'Tours à la suite': ['4 pour 4 mots', 'bad'], 'Ce qui coince': 'la file d\'attente' } },
    { name: 'Problème 2 : le début s\'efface', text: 'À chaque pas, l\'ancien h est multiplié par 0,9. Le premier mot (2) ne pèse donc plus que 2 × 0,9 × 0,9 × 0,9 = 2 × 0,729 = 1,458 dans h4. Dix pas plus loin il en reste 0,9 multiplié dix fois par lui-même, noté 0,9<sup>10</sup> = 35 % ; cinquante pas plus loin, 0,9<sup>50</sup> = <b>0,5 %</b>. Dans un vrai RNN c\'est pareil en pire : l\'information traverse une transformation par mot. Les <i>LSTM</i> et <i>GRU</i> (des RNN à portes) adoucissent l\'effet sans le supprimer : le lien entre deux mots éloignés se perd.',
      show: ['fade'], chart: { fade: [{ dot: [3, 0.729], color: 'blue', label: '3 pas : 0,73' }, { dot: [10, 0.349], color: 'blue', label: '10 pas : 0,35' }, { dot: [50, 0.005], color: 'red' }, { text: [51, 0.16], label: '50 pas : 0,005', color: 'red', anchor: 'end' }] },
      metrics: { 'Tours à la suite': '–', 'Ce qui coince': ['0,5 % après 50 pas', 'bad'] } },
    { name: 'Problème 3 : tout dans un seul état', text: 'Rappel du <i>seq2seq</i> : pour traduire, un RNN encodeur lit la phrase et ne passe au décodeur que son dernier état, ici h4. Cet état a la même taille que la phrase fasse 5 mots ou 500 : c\'est un goulot. L\'attention ajoutée en 2014 laissait déjà le décodeur regarder tous les états, mais elle restait posée sur un RNN, avec sa file d\'attente.',
      show: [...CHAIN, 'dec'], badge: { h4: 'le goulot' }, state: { h4: 'hot' },
      metrics: { 'Tours à la suite': '4 pour 4 mots', 'Ce qui coince': ['1 état pour tout', 'bad'] } },
    { name: '2017 : plus de file, tous ensemble', text: 'L\'article « Attention Is All You Need » retire la récurrence. Chaque sortie est une somme de <b>tous</b> les mots, chacun multiplié par un poids : ici 4 mots, donc 4 × 4 = 16 poids. Version simplifiée du dépôt, tous les poids égaux à 1/4 : 0,25 × 2 + 0,25 × 1 + 0,25 × 3 + 0,25 × 1 = <b>1,75</b>. Aucune des 4 sorties n\'a besoin d\'une autre : le GPU remplit les 16 cases d\'un coup. Le premier mot pèse autant que le dernier, et rien ne passe par un état unique. Dans un vrai <i>transformer</i>, ces poids sont appris : c\'est l\'attention.',
      show: [...WORDS, 'A', 'outs'], cells: { A: { '0,*': 'ok', '1,*': 'ok', '2,*': 'ok', '3,*': 'ok' }, outs: { '0,*': 'ok' } },
      metrics: { Architecture: 'Attention', 'Tours à la suite': '–', 'Ce qui coince': '–' } },
    { name: 'La file raccourcit : 6 tours contre 64', text: 'Les produits se font tous en un tour. Reste à additionner, et cela se fait par paires : (2 + 1) et (3 + 1) en même temps, puis 3 + 4 = 7. Deux tours pour 4 mots, là où la chaîne du RNN en demande 4. Doubler la longueur n\'ajoute qu\'un tour : 6 tours pour 64 mots (contre 64), 10 pour 1 024 (contre 1 024). C\'est ce nombre de tours, pas le nombre total de calculs, qui fixe le temps sur un GPU.',
      show: ['depth'], chart: { depth: [{ dot: [64, 64], color: 'blue' }, { text: [62, 64], label: 'RNN : 64 tours', color: 'blue', anchor: 'end' }, { dot: [64, 6], color: 'green' }, { text: [62, 12], label: 'attention : 6 tours', color: 'green', anchor: 'end' }] },
      metrics: { 'Tours à la suite': ['6 contre 64', 'good'] } },
    { name: 'Le prix : N × N nombres', text: 'Rien n\'est gratuit. Un RNN garde un état par mot : N. L\'attention garde un poids par paire de mots : N × N. 4 mots : 16. 64 mots : 4 096. 2 000 <i>tokens</i> (les morceaux de mots que lit le modèle) : 4 millions, ça passe. 128 000 tokens : plus de 16 milliards, il faut des astuces. Le transformer échange de la mémoire contre du temps, et regagne ce temps parce que tout se calcule ensemble.',
      show: ['mem'], chart: { mem: [{ dot: [64, 4096], color: 'green' }, { text: [61, 4096], label: 'attention : 64 × 64 = 4 096', color: 'green', anchor: 'end' }, { dot: [64, 64], color: 'blue' }, { text: [62, 330], label: 'RNN : 64', color: 'blue', anchor: 'end' }] },
      metrics: { 'Tours à la suite': '–', 'Ce qui coince': ['mémoire en N × N', 'bad'] } },
    { name: 'La récurrence n\'est pas morte', text: 'Le transformer gagne presque partout : entraînement, traitement par lots, contextes jusqu\'à 128 000 tokens. Le dépôt garde la récurrence dans trois cas : répondre mot à mot en direct avec une mémoire fixe, dépasser le million de tokens, tourner sur un petit appareil. <i>Mamba</i> est un modèle récurrent récent, écrit pour s\'entraîner en parallèle comme un transformer tout en gardant une mémoire qui grandit comme N.',
      show: ['pick'], cells: { pick: { '1,*': 'on', '2,*': 'on', '3,*': 'on', '4,*': 'ok' } },
      metrics: { Architecture: 'Selon le cas', 'Ce qui coince': '–' } },
  ],
}
}
