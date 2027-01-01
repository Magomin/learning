// The scene of the lesson: the token « dort » looking at the three tokens of « le chat dort ».
// The formula is the one of the repo's lesson and of the paper: softmax(q · k / √dk) weights, then the weighted sum of the values.
// The vectors are an invented example in 2 dimensions (dk = 2), small enough to compute by hand:
// q = [1, 1]; keys [1, 0], [2, 1], [1, 1]; values [2, 0], [0, 4], [1, 1]. Every figure below is computed from them.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const TOKENS = ['le', 'chat', 'dort'], WEIGHTS = [0.14, 0.58, 0.28]
const nodes = {}
TOKENS.forEach((word, n) => { nodes[word] = { at: P(n * 2, 0), color: n === 2 ? 'blue' : 'white', text: word } })
const under = (prefix, texts, color) => texts.map((text, n) => {
  nodes[prefix + n] = { at: P(n * 2, 3), kind: 'cell', color, text }
  return prefix + n
})
const RAW = under('s', ['1', '3', '2'], 'white'), SCALED = under('t', ['0,71', '2,12', '1,41'], 'white')
const BARS = WEIGHTS.map((weight, n) => {
  nodes['u' + n] = { at: P(n * 2, 3), dims: [0.8, 0.8, weight * 2.5], color: 'green', text: String(weight).replace('.', ',') }
  return 'u' + n
})
nodes.out = { at: P(2, 5.7), color: 'blue', text: 'dort', label: 'nouveau vecteur : [0,56 ; 2,59]' }
const K = { le: 'k = [1, 0]', chat: 'k = [2, 1]', dort: 'q = [1, 1] · k = [1, 1]' }
window.SCENE = {
  nodes,
  links: [...BARS.map((id) => [id, 'out'])],
  metrics: ['« le »', '« chat »', '« dort »'],
  legend: { 'la question de « dort »': '#1d5fbf', 'ce que chaque token apporte': '#2e7d32' },
  steps: [
    { name: 'Un mot seul ne sait rien', text: 'Dans « le chat dort », le vecteur du <i>token</i> « dort » ne dit pas qui dort. Pour le savoir il doit aller chercher de l\'information dans les autres tokens. Mais dans lesquels, et combien dans chacun ?',
      show: TOKENS, state: { dort: 'hot' },
      metrics: { '« le »': '–', '« chat »': '–', '« dort »': '–' } },
    { name: 'La question : un query', text: '« dort » fabrique un vecteur <i>query</i> : « ce que je cherche ». Ici q = [1, 1], un exemple inventé en 2 dimensions ; dans un vrai modèle, q sort d\'une matrice apprise appliquée au vecteur du token.',
      show: TOKENS, state: { dort: 'on' }, badge: { dort: 'q = [1, 1]' } },
    { name: 'Les étiquettes : des keys', text: 'Chaque token, « dort » compris, expose un vecteur <i>key</i> : « ce que je contiens ». La question de « dort » va être comparée à chacune de ces trois keys.',
      show: TOKENS, state: { dort: 'on' }, badge: K,
      flow: [{ path: ['dort', 'chat'], kind: 'la question de « dort »' }, { path: ['dort', 'le'], kind: 'la question de « dort »' }] },
    { name: 'Comparer : un produit scalaire', text: 'Comparer deux vecteurs, c\'est le produit scalaire de la leçon 1. q · k pour « le » : 1 × 1 + 1 × 0 = <b>1</b>. Pour « chat » : 1 × 2 + 1 × 1 = <b>3</b>. Pour « dort » : 1 + 1 = <b>2</b>. La key de « chat » est celle qui ressemble le plus à la question.',
      show: [...TOKENS, ...RAW], state: { dort: 'on', s1: 'on' }, badge: K,
      metrics: { '« le »': '1', '« chat »': '3', '« dort »': '2' } },
    { name: 'Diviser par √2', text: 'On divise chaque score par √d<sub>k</sub>, la racine du nombre de dimensions des keys, ici √2 ≈ 1,41 : 0,71, 2,12 et 1,41. Avec des centaines de dimensions les scores deviendraient énormes et l\'étape suivante donnerait tout à un seul token.',
      show: [...TOKENS, ...SCALED], state: { dort: 'on' },
      metrics: { '« le »': '0,71', '« chat »': '2,12', '« dort »': '1,41' } },
    { name: 'Softmax : des parts de 100 %', text: '<i>Softmax</i> transforme les scores en poids positifs dont la somme fait 1 : chaque score devient e<sup>score</sup> divisé par le total des trois. Résultat : <b>14 %</b> pour « le », <b>58 %</b> pour « chat », <b>28 %</b> pour « dort ».',
      show: [...TOKENS, ...BARS], state: { dort: 'on', u1: 'ok' },
      metrics: { '« le »': '0,14', '« chat »': ['0,58', 'good'], '« dort »': '0,28' } },
    { name: 'Mélanger les values', text: 'Chaque token offre un troisième vecteur, sa <i>value</i>. Le nouveau « dort » est leur mélange, pesé par les poids : 0,14 × [2, 0] + 0,58 × [0, 4] + 0,28 × [1, 1] ≈ <b>[0,56 ; 2,59]</b> (calculé avec les poids non arrondis). Il contient surtout du « chat » : il sait maintenant qui dort. Les trois tokens font ce calcul en même temps, chacun avec sa propre question.',
      state: { dort: 'on', u1: 'ok', out: 'ok' }, show: [...TOKENS, ...BARS, 'out'], badge: { le: 'v = [2, 0]', chat: 'v = [0, 4]', dort: 'v = [1, 1]' },
      flow: BARS.map((id) => ({ path: [id, 'out'], kind: 'ce que chaque token apporte' })) },
  ],
}
}
