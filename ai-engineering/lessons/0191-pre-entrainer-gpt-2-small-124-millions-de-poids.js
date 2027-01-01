// The scene of the lesson: GPT-2 Small counted piece by piece. Its four numbers are the repo's lesson's: vocabulary 50 257,
// vectors of 768, context 1 024, 12 blocks (FFN widened 4 times, to 3 072). Every count is recomputed here from those shapes,
// with one bias per matrix: token table 38 597 376, positions 786 432, one block 2 362 368 + 4 722 432 + 3 072 = 7 087 872,
// twelve blocks 85 054 464 (the figure the repo's table gives for 12 blocks), final norm 1 536, total 124 439 808; untied head +38 597 376 = 163 037 184.
// 24 blocks: 209 494 272. Vectors of 1 536 (12 blocks): 418 748 928. First loss ln(50 257) = 10.82 (the repo's rule, loss = ln(vocabulary)).
// Invented examples: the losses 6.91 and 3.00 later in training (ln(1 000) and ln(20)).
// Three plots at the same place, one shown per step: budget (millions of weights per piece), sizes (three models), loss (loss against the number of tokens the model hesitates between, one notch = ×10).
// Colours: blue = the input tables, green = the blocks, red = what goes wrong or is avoided. The braces keep these names out of the page.
{
const M = (n) => n / 1e6
const TOK = 50257 * 768, POS = 1024 * 768, ATT = 4 * 768 * 768 + 4 * 768, FFN = 2 * 768 * 3072 + 3072 + 768
const under = (x, label) => ({ text: [x, -5.5], label, color: 'ink' })
const names = [under(1, 'tokens'), under(2, 'positions'), under(3, 'attention'), under(4, 'FFN'), under(5, 'sortie')]
const tables = [{ bar: [1, M(TOK)], color: 'blue', label: '38,6' }]
const pos = { bar: [2, M(POS)], color: 'blue', label: '0,79' }
const block = (k) => [{ bar: [3, M(ATT) * k], color: 'green', label: k === 1 ? '2,36' : '28,3' }, { bar: [4, M(FFN) * k], color: 'green', label: k === 1 ? '4,72' : '56,7' }]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
// sizes: a model's total, then its input tables drawn over the bottom of the same bar
const model = (x, total, tablesM, label) => [{ bar: [x, total], color: 'green', label }, { bar: [x, tablesM], color: 'blue' }]
const lnK = (lg) => lg * Math.LN10
const notch = [[0, '1'], [1, '10'], [2, '100'], [3, '1 000'], [4.701, '50 257']].map(([x, label]) => ({ text: [x, -0.75], label, color: 'ink' }))
const at = (k, color, r = 6) => ({ dot: [Math.log10(k), Math.log(k)], color, r })
const drop = (k) => ({ seg: [[Math.log10(k), 0], [Math.log10(k), Math.log(k)]], dash: true, color: 'grey' })
window.SCENE = {
  nodes: {
    budget: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 5.6], y: [0, 70], ticks: { y: [20, 40, 60] }, axes: { y: 'millions de poids' }, draw: names },
    sizes: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 3.6], y: [0, 480], ticks: { y: [100, 200, 300, 400] }, axes: { y: 'millions de poids' },
      draw: [say(1, -38, 'GPT-2 Small', 'ink', 'middle'), say(2, -38, '24 blocs', 'ink', 'middle'), say(3, -38, 'd = 1 536', 'ink', 'middle')] },
    loss: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 5], y: [0, 12], ticks: { y: [3, 6.91, 10.82] }, axes: { y: 'loss' }, label: 'loss = ln(nombre de tokens entre lesquels il hésite)',
      draw: [...notch, say(5, 0.6, 'hésite entre k tokens', 'ink', 'end'), { curve: [[0, 0], [5, lnK(5)]], color: 'ink' }] },
  },
  metrics: ['Pièce', 'Ses poids', 'Total'],
  steps: [
    { name: 'La table des tokens', text: 'GPT-2 Small tient en quatre nombres : un vocabulaire de <b>50 257</b> tokens, des vecteurs de taille d = <b>768</b>, un contexte de <b>1 024</b> tokens et <b>12</b> blocs. Sa première pièce est la table d\'<i>embedding</i> (une ligne de 768 nombres par token) : 50 257 × 768 = <b>38 597 376</b> poids. Un poids, ou paramètre, est un nombre que l\'entraînement règle.',
      show: ['budget'], chart: { budget: [...tables] },
      metrics: { 'Pièce': 'table des tokens', 'Ses poids': '38 597 376', Total: '38,6 M' } },
    { name: 'La table des positions', text: 'Le modèle apprend aussi un vecteur par position, ajouté à celui du token pour dire où il se trouve : 1 024 × 768 = <b>786 432</b> poids. Cinquante fois moins que la table des tokens : allonger le contexte ne coûte presque rien en poids.',
      show: ['budget'], chart: { budget: [...tables, pos] },
      metrics: { 'Pièce': 'table des positions', 'Ses poids': '786 432', Total: '39,4 M' } },
    { name: 'Un bloc', text: 'Un bloc, c\'est l\'attention puis le FFN (le petit réseau qui élargit le vecteur 4 fois, à 3 072, puis le ramène à 768). Attention : 4 matrices 768 × 768, chacune avec son biais de 768 nombres = <b>2 362 368</b>. FFN : 768 × 3 072 + 3 072, puis 3 072 × 768 + 768 = <b>4 722 432</b>, le double. Deux normalisations : 3 072. Un bloc : <b>7 087 872</b>.',
      show: ['budget'], chart: { budget: [...tables, pos, ...block(1), say(3.5, 20, 'un bloc : 7,09', 'green', 'middle')] },
      metrics: { 'Pièce': 'un bloc', 'Ses poids': '7 087 872', Total: '46,5 M' } },
    { name: 'Douze blocs', text: 'Les douze blocs ont la même forme, mais chacun ses propres poids : 12 × 7 087 872 = <b>85 054 464</b>. Une dernière normalisation avant la sortie ajoute 1 536. Les FFN à eux seuls pèsent 56,7 millions : presque la moitié du modèle.',
      show: ['budget'], chart: { budget: [...tables, pos, ...block(12), say(2.6, 46, '12 blocs : 85,05', 'green', 'middle')] },
      metrics: { 'Pièce': '12 blocs', 'Ses poids': '85 054 464', Total: '124,44 M' } },
    { name: 'La sortie ne coûte rien', text: 'Pour sortir un score par token il faudrait une matrice 768 × 50 257 : encore 38,6 millions. GPT-2 réutilise la table des tokens, lue dans l\'autre sens (<i>weight tying</i>, poids liés) : <b>0</b> poids en plus, et un même espace pour lire un token et pour le prédire. Total : 38 597 376 + 786 432 + 85 054 464 + 1 536 = <b>124 439 808</b>, au lieu de 163 millions.',
      show: ['budget'], chart: { budget: [...tables, pos, ...block(12), { bar: [5, M(TOK)], color: 'red', label: '38,6 évités' }, { arrow: [[4.72, 18], [1.32, 18]], color: 'red' }, say(2.1, 52, 'la même table', 'red', 'middle')] },
      metrics: { 'Pièce': 'tête de sortie', 'Ses poids': ['0 (liée)', 'good'], Total: ['124 439 808', 'good'] } },
    { name: 'Plus profond ou plus large ?', text: 'Doubler les blocs (24) ajoute 85 millions : <b>209 millions</b>. Doubler d (1 536) multiplie chaque matrice d × d par 4, donc les blocs par 4, et double les tables : <b>419 millions</b>. En bleu les tables, en vert les blocs : la largeur coûte le carré, la profondeur coûte en ligne droite.',
      show: ['sizes'], chart: { sizes: [...model(1, 124.44, 39.38, '124 M'), ...model(2, 209.49, 39.38, '209 M'), ...model(3, 418.75, 78.77, '419 M')] },
      metrics: { 'Pièce': 'd doublé', 'Ses poids': 'blocs × 4', Total: '419 M' } },
    { name: 'Premier pas : loss 10,82', text: 'Entraîner, c\'est faire deviner le token suivant et noter par la <i>cross-entropy</i> : −ln(probabilité donnée au bon token). Avec ses 124 millions de poids tirés au hasard, le modèle donne 1/50 257 à chaque token : loss = ln(50 257) = <b>10,82</b>. Si ton premier pas affiche autre chose, le code a un bug.',
      show: ['loss'], chart: { loss: [drop(50257), at(50257, 'red'), say(4.6, 11.3, 'au hasard : 10,82', 'red', 'end')] },
      metrics: { 'Pièce': 'modèle tout neuf', 'Ses poids': 'au hasard', Total: ['loss 10,82', 'bad'] } },
    { name: 'Lire la loss qui descend', text: 'Chaque pas refait la même chose : passe avant, loss, gradient des 124 millions de poids, petite correction. Une loss de 6,91 (exemple inventé), c\'est hésiter entre e^6,91 = <b>1 000</b> tokens ; 3,00, entre <b>20</b>. Diviser les candidats par 10 retire 2,3 à la loss : le chiffre affiché se lit comme un nombre de tokens encore possibles.',
      show: ['loss'], chart: { loss: [drop(50257), at(50257, 'red', 4), drop(1000), at(1000, 'blue'), say(3.1, 6.2, '6,91 : 1 000 tokens', 'blue'), drop(20), at(20, 'green'), say(1.5, 2.2, '3,00 : 20 tokens', 'green')] },
      metrics: { 'Pièce': 'modèle entraîné', 'Ses poids': 'réglés', Total: ['loss 3,00', 'good'] } },
  ],
}
}
