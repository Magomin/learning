// The scene of the lesson: the token « dort » looking at the three tokens of « le chat dort ».
// The formula is the one of the repo's lesson and of the paper: softmax(q · k / √dk) weights, then the weighted sum of the values.
// The vectors are an invented example in 2 dimensions (dk = 2), small enough to compute by hand:
// q = [1, 1]; keys [1, 0], [2, 1], [1, 1]; values [2, 0], [0, 4], [1, 1]. Every figure below is computed from them.
// The picture: the three words as tokens; the vectors as arrows on a plane; the scores, then the weights, as one bar under each token.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const TOKENS = ['le', 'chat', 'dort'], Q = [1, 1], KEYS = [[1, 0], [2, 1], [1, 1]], VALUES = [[2, 0], [0, 4], [1, 1]]
const RAW = KEYS.map((k) => Q[0] * k[0] + Q[1] * k[1]), SCALED = RAW.map((s) => s / Math.SQRT2)
const total = SCALED.reduce((sum, s) => sum + Math.exp(s), 0), WEIGHTS = SCALED.map((s) => Math.exp(s) / total)
const OUT = [0, 1].map((d) => WEIGHTS.reduce((sum, w, n) => sum + w * VALUES[n][d], 0))
const fr = (v) => String(Math.round(v * 100) / 100).replace('.', ',')
const vec = (to, color, label, dash) => ({ arrow: [[0, 0], to], color, label, dash })
const QUERY = vec(Q, 'blue', 'q = [1, 1]')
const SEEN = [vec(KEYS[0], 'ink', 'k le'), vec(KEYS[1], 'ink', 'k chat'), vec(KEYS[2], 'ink'), vec(Q, 'blue', null, true), { text: [0.9, 1.5], label: 'q = k dort', color: 'blue' }]
const bars = (list, color, label, width) => list.map((v, n) => ({ bar: [n + 1, v], color: color(n), label: label?.(v), width }))
const nodes = {
  plane: { at: P(0, 7), kind: 'chart', w: 5, h: 5, x: [-0.5, 4.5], y: [-0.5, 4.5], grid: true, ticks: { x: [1, 2, 3, 4], y: [1, 2, 3, 4] }, label: 'les vecteurs, en 2 dimensions' },
  scores: { at: P(3.41, 7), kind: 'chart', w: 5, h: 4, x: [0.4, 3.6], y: [0, 3.5], ticks: { y: [1, 2, 3] }, label: 'scores q · k' },
  weights: { at: P(3.41, 7), kind: 'chart', w: 5, h: 4, x: [0.4, 3.6], y: [0, 0.7], ticks: { y: [0.25, 0.5] }, label: 'poids (softmax)' },
}
// each token stands over its bar
TOKENS.forEach((word, n) => { nodes[word] = { at: P(2.5 + n * 0.91, 2.4), kind: 'token', color: n === 2 ? 'blue' : 'white', text: word } })
window.SCENE = {
  nodes,
  metrics: ['« le »', '« chat »', '« dort »'],
  legend: { 'la question de « dort » (query)': '#1d5fbf', 'le nouveau « dort »': '#2e7d32' },
  steps: [
    { name: 'Un mot seul ne sait rien', text: 'Dans « le chat dort », le vecteur du <i>token</i> « dort » ne dit pas qui dort. Pour le savoir il doit aller chercher de l\'information dans les autres tokens. Mais dans lesquels, et combien dans chacun ?',
      show: TOKENS, state: { dort: 'hot' }, badge: { dort: 'qui dort ?' },
      metrics: { '« le »': '–', '« chat »': '–', '« dort »': '–' } },
    { name: 'La question : un query', text: '« dort » fabrique un vecteur <i>query</i> : « ce que je cherche ». Ici q = [1, 1], un exemple inventé en 2 dimensions ; dans un vrai modèle, q sort d\'une matrice apprise appliquée au vecteur du token.',
      show: [...TOKENS, 'plane'], state: { dort: 'on' }, badge: { dort: 'q = [1, 1]' }, chart: { plane: [QUERY] } },
    { name: 'Les étiquettes : des keys', text: 'Chaque token, « dort » compris, expose un vecteur <i>key</i> : « ce que je contiens ». La question de « dort » va être comparée à chacune de ces trois keys.',
      show: [...TOKENS, 'plane'], state: { dort: 'on' }, badge: { le: 'k = [1, 0]', chat: 'k = [2, 1]', dort: 'k = [1, 1]' }, chart: { plane: SEEN },
      flow: [{ path: ['dort', 'chat', 'le'], kind: 'la question de « dort » (query)' }] },
    { name: 'Comparer : un produit scalaire', text: 'Comparer deux vecteurs, c\'est le produit scalaire de la leçon 1. q · k pour « le » : 1 × 1 + 1 × 0 = <b>1</b>. Pour « chat » : 1 × 2 + 1 × 1 = <b>3</b>. Pour « dort » : 1 + 1 = <b>2</b>. La key de « chat » est celle qui ressemble le plus à la question.',
      show: [...TOKENS, 'plane', 'scores'], state: { dort: 'on' }, chart: { plane: SEEN, scores: bars(RAW, (n) => (n === 1 ? 'blue' : 'grey'), fr) },
      metrics: { '« le »': '1', '« chat »': '3', '« dort »': '2' } },
    { name: 'Diviser par √2', text: 'On divise chaque score par √d<sub>k</sub>, la racine du nombre de dimensions des keys, ici √2 ≈ 1,41 : 0,71, 2,12 et 1,41. Avec des centaines de dimensions les scores deviendraient énormes et l\'étape suivante donnerait tout à un seul token.',
      show: [...TOKENS, 'plane', 'scores'], state: { dort: 'on' }, chart: { plane: SEEN, scores: [...bars(RAW, () => 'grey', null, 0.7), ...bars(SCALED, () => 'blue', fr, 0.45)] },
      metrics: { '« le »': '0,71', '« chat »': '2,12', '« dort »': '1,41' } },
    { name: 'Softmax : des parts de 100 %', text: '<i>Softmax</i> transforme les scores en poids positifs dont la somme fait 1 : chaque score devient e<sup>score</sup> (e ≈ 2,718, un nombre fixe) divisé par le total des trois. Résultat : <b>14 %</b> pour « le », <b>58 %</b> pour « chat », <b>28 %</b> pour « dort ».',
      show: [...TOKENS, 'plane', 'weights'], state: { dort: 'on', chat: 'ok' }, chart: { plane: SEEN, weights: bars(WEIGHTS, (n) => (n === 1 ? 'green' : 'grey'), (w) => `${Math.round(w * 100)} %`) },
      metrics: { '« le »': '0,14', '« chat »': ['0,58', 'good'], '« dort »': '0,28' } },
    { name: 'Mélanger les values', text: 'Chaque token offre un troisième vecteur, sa <i>value</i>. Le nouveau « dort » est leur mélange, pesé par les poids : 0,14 × [2, 0] + 0,58 × [0, 4] + 0,28 × [1, 1] ≈ <b>[0,56 ; 2,59]</b> (calculé avec les poids non arrondis). Il contient surtout du « chat » : il sait maintenant qui dort. Les trois tokens font ce calcul en même temps, chacun avec sa propre question.',
      show: [...TOKENS, 'plane', 'weights'], state: { dort: 'on', chat: 'ok' }, badge: { le: 'v = [2, 0]', chat: 'v = [0, 4]', dort: 'v = [1, 1]' },
      chart: { weights: bars(WEIGHTS, (n) => (n === 1 ? 'green' : 'grey'), (w) => `${Math.round(w * 100)} %`),
        plane: [vec(VALUES[0], 'ink', 'v le'), vec(VALUES[1], 'ink', 'v chat'), vec(VALUES[2], 'ink', 'v dort'), vec(OUT, 'green', `nouveau dort [${fr(OUT[0])} ; ${fr(OUT[1])}]`)] } },
  ],
}
}
