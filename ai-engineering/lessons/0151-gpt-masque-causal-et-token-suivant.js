// The scene of the lesson: one sentence, « la pompe tourne vite », used to train then to run a GPT.
// From the repo's lesson: the causal mask (−∞ above the diagonal, added to the scores before softmax), the shift by one
// (inputs = all tokens but the last, targets = all but the first), the loss −ln p(target) averaged over the positions,
// training in one parallel pass and generation one token per pass.
// Invented here: the sentence, the 3 × 3 attention scores, the probabilities of the two bar charts and the three probabilities given to the targets.
// Computed here from those: the softmax of each row (with and without the mask) and the loss (1,39 + 0,22 + 0,69) / 3 = 0,77.
// A word is a token, the scores and the weights are a matrix whose first row and first column name the tokens, a distribution is its bars.
// Blue is what a token may look at (itself and the past), red the future it must not see, green the target to predict.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const WORDS = ['la', 'pompe', 'tourne'], S = [[1, 2, 0], [2, 1, 3], [0, 2, 1]]
const future = (r, c) => c > r
const soft = (row) => { const e = row.map(Math.exp), sum = e.reduce((a, b) => a + b, 0); return e.map((v) => v / sum) }
const pct = (v) => `${Math.round(v * 100)} %`
const table = (cell) => [['', ...WORDS], ...WORDS.map((w, r) => [w, ...WORDS.map((_, c) => cell(r, c))])]
const FREE = S.map(soft), MASKED = S.map((row, r) => soft(row.map((v, c) => (future(r, c) ? -Infinity : v))))
// the cells of the matrix, one row and one column further because of the names
const tint = (pick) => Object.fromEntries(WORDS.flatMap((_, r) => WORDS.map((_, c) => [`${r + 1},${c + 1}`, pick(r, c)])).filter(([, state]) => state))
const FUTURE = tint((r, c) => future(r, c) && 'hot'), TRIANGLE = tint((r, c) => (future(r, c) ? 'hot' : 'on'))
const bars = (list, names, chosen) => list.flatMap((v, n) => [{ bar: [n + 1, v], color: n === chosen ? 'green' : 'grey', label: String(v).replace('.', ',') }, { text: [n + 1, -0.11], label: names[n] }])
const P_TARGET = [0.25, 0.8, 0.5], LOSS = P_TARGET.map((p) => -Math.log(p)), MEAN = LOSS.reduce((a, b) => a + b, 0) / 3
const fr = (v) => v.toFixed(2).replace('.', ',')
const IN = ['t1', 't2', 't3'], OUT = ['g1', 'g2', 'g3'], PAIRS = [...IN, ...OUT]
const GOAL = { g1: 'ok', g2: 'ok', g3: 'ok' }
window.SCENE = {
  nodes: {
    t1: { at: G(-3.2, 0), kind: 'token', text: 'la' },
    t2: { at: G(-1, 0), kind: 'token', text: 'pompe' },
    t3: { at: G(1.2, 0), kind: 'token', text: 'tourne' },
    ask: { at: G(3.2, 0), kind: 'token', text: '?' },
    t4: { at: G(3.2, 0), kind: 'token', text: 'vite' },
    g1: { at: G(-3.2, 2), kind: 'token', text: 'pompe' },
    g2: { at: G(-1, 2), kind: 'token', text: 'tourne' },
    g3: { at: G(1.2, 2), kind: 'token', text: 'vite' },
    next: { at: G(0, 6.1), kind: 'chart', w: 6, h: 2.9, x: [0.4, 4.6], y: [0, 1], ticks: { y: [0.5, 1] }, label: 'probabilité du token suivant' },
    hit: { at: G(0, 6.1), kind: 'chart', w: 6, h: 2.9, x: [0.4, 3.6], y: [0, 1], ticks: { y: [0.5, 1] }, label: 'probabilité donnée à la cible' },
    scores: { at: G(0, 6.1), kind: 'matrix', cw: 66, rows: table((r, c) => S[r][c]), label: 'scores d\'attention' },
    weights: { at: G(0, 6.1), kind: 'matrix', cw: 66, rows: table((r, c) => pct(FREE[r][c])), label: 'poids après softmax' },
  },
  links: [['t1', 'g1'], ['t2', 'g2'], ['t3', 'g3']],
  metrics: ['Prédictions par passe', 'Futur vu par « la »', 'Loss'],
  legend: { 'ce qu\'un token peut regarder': '#1d5fbf', 'le futur, interdit': '#c4242a', 'la cible à prédire': '#2e7d32' },
  steps: [
    { name: 'Deviner la suite', text: 'Comme le modèle à n-grams, GPT est un <i>language model</i> : on lui donne un début, il rend une probabilité pour chaque token possible à la suite. Ici, après « la pompe tourne » : 50 % pour « vite », 25 % pour « mal »… (chiffres inventés). Ce qui change : ces probabilités sortent d\'un <i>transformer</i>, qui lit tout le début avec l\'attention, et plus d\'un comptage.',
      show: [...IN, 'ask', 'next'], state: { ask: 'ok' }, chart: { next: bars([0.5, 0.25, 0.15, 0.1], ['vite', 'mal', 'rond', 'autres'], 0) },
      metrics: { 'Prédictions par passe': '1', 'Futur vu par « la »': '–', Loss: '–' } },
    { name: 'Une phrase, trois exercices', text: 'Pour l\'entraîner, on prend une vraie phrase, « la pompe tourne vite », et on la décale d\'un cran (<i>shift by one</i>). Entrées : tous les tokens sauf le dernier. Cibles, en vert : tous sauf le premier. Sous chaque entrée se trouve le token qui la suit : « la » doit prédire « pompe », « pompe » doit prédire « tourne », « tourne » doit prédire « vite ».',
      show: PAIRS, state: GOAL,
      metrics: { 'Prédictions par passe': '3' } },
    { name: 'Chacun note les autres', text: 'Rappel de la leçon sur l\'attention : chaque token donne un score à chaque token de la phrase, puis s\'en sert pour leur emprunter de l\'information. Une ligne se lit « qui regarde », une colonne « qui est regardé ». Ligne « la » : 1 pour elle-même, 2 pour « pompe », 0 pour « tourne » (scores inventés).',
      show: [...PAIRS, 'scores'], state: GOAL },
    { name: 'Le problème : la réponse est visible', text: '<i>Softmax</i> change chaque ligne de scores en parts de 100 % : chaque score devient e<sup>score</sup> (e ≈ 2,718), divisé par le total de la ligne. « la » donne 24 % à elle-même, <b>67 % à « pompe »</b> et 9 % à « tourne ». Or « pompe » est justement sa cible. Le modèle apprendrait à recopier la réponse, et ne saurait rien faire le jour où la suite n\'existe pas encore.',
      show: [...PAIRS, 'weights'], state: { ...GOAL, t1: 'hot' }, cells: { weights: FUTURE },
      metrics: { 'Futur vu par « la »': ['76 %', 'bad'] } },
    { name: 'Le masque : −∞ sur le futur', text: 'Avant softmax, on remplace par <b>−∞</b> (moins l\'infini) chaque score où un token regarde plus loin que lui : tout ce qui est au-dessus de la diagonale. C\'est le <i>causal mask</i>. Pourquoi −∞ : softmax calcule e<sup>score</sup>, et e<sup>−∞</sup> vaut 0. Ces cases pèseront donc exactement zéro.',
      show: [...PAIRS, 'scores'], state: GOAL, rows: { scores: table((r, c) => (future(r, c) ? '−∞' : S[r][c])) }, cells: { scores: FUTURE },
      metrics: { 'Futur vu par « la »': '–' } },
    { name: 'Un triangle de poids', text: 'On refait softmax. « la » ne voit qu\'elle-même : 100 %. « pompe » : e<sup>2</sup> = 7,39 et e<sup>1</sup> = 2,72, donc 7,39 / (7,39 + 2,72) = <b>73 %</b> sur « la » et 27 % sur elle-même. « tourne », dernière, voit tout : 9 %, 67 %, 24 %. Chaque ligne fait toujours 100 %, mais répartis sur le passé seulement.',
      show: [...PAIRS, 'weights'], state: GOAL, rows: { weights: table((r, c) => pct(MASKED[r][c])) }, cells: { weights: TRIANGLE },
      metrics: { 'Futur vu par « la »': ['0 %', 'good'] } },
    { name: 'Trois notes en une passe', text: 'Grâce au masque, une seule passe donne trois prédictions honnêtes, une par position. La <i>loss</i> d\'une position est −ln(probabilité donnée à la bonne cible) ; ln est le logarithme naturel : −ln(1) = 0, et plus la probabilité est petite, plus la loss est grande. Ici (inventé) 0,25, 0,8 et 0,5 : losses 1,39, 0,22 et 0,69, moyenne <b>0,77</b>. C\'est ce nombre que l\'entraînement fait baisser.',
      show: [...PAIRS, 'hit'], state: GOAL, chart: { hit: bars(P_TARGET, ['pompe', 'tourne', 'vite'], -1).map((m) => (m.bar ? { ...m, color: 'green' } : m)) },
      metrics: { Loss: fr(MEAN) } },
    { name: 'Générer : un token par passe', text: 'Une fois entraîné, plus de cible. On donne « la pompe tourne », on lit la distribution de la <b>dernière</b> position, on y choisit « vite » et on le colle à la suite. Puis on repasse toute la phrase pour avoir le token d\'après : ici « . » à 70 %. L\'entraînement note toutes les positions en parallèle ; la génération avance un token par passe. Une longue réponse coûte donc autant de passes que de tokens.',
      show: [...IN, 't4', 'next'], state: { t4: 'ok' }, badge: { t4: 'passe 1' }, chart: { next: bars([0.7, 0.2, 0.1], ['« . »', 'et', 'autres'], 0) },
      metrics: { 'Prédictions par passe': '1 utile', 'Futur vu par « la »': '–', Loss: '–' } },
  ],
}
}
