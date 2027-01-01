// The scene of the lesson: encoder-decoder attention (Bahdanau 2014, scored with Luong's dot product), worked on the repo's own example.
// From the repo's lesson: the three encoder states H = [1, 0, 0.2], [0.5, 0.5, 0.1], [0.1, 0.9, 0.3] (« cat », « sat », « mat »),
// the two decoder states [0.9, 0.1, 0.2] and [0.1, 0.9, 0.3], and the weights 0.464, 0.305, 0.231 they give. Every other figure
// (scores, second weights, contexts) is recomputed below from those vectors. Invented here: the French words « chat » and « tapis »
// given to the two decoder steps, to say which word is being written.
// The picture: each source word is a token with its encoder state as a column under it; the decoder's state is a column under the
// word it writes; scores then weights are one bar under each source word; the context is a column; the last step is the alignment matrix.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const H = [[1, 0, 0.2], [0.5, 0.5, 0.1], [0.1, 0.9, 0.3]], S1 = [0.9, 0.1, 0.2], S2 = [0.1, 0.9, 0.3]
const attend = (s) => {
  const scores = H.map((h) => h.reduce((sum, v, d) => sum + v * s[d], 0)), total = scores.reduce((sum, v) => sum + Math.exp(v), 0)
  const weights = scores.map((v) => Math.exp(v) / total)
  return { scores, weights, context: [0, 1, 2].map((d) => weights.reduce((sum, w, n) => sum + w * H[n][d], 0)) }
}
const A1 = attend(S1), A2 = attend(S2)
const r2 = (v) => Math.round(v * 100) / 100, fr = (v) => String(r2(v)).replace('.', ','), pct = (v) => `${Math.round(v * 100)} %`
const column = (v) => v.map((x) => [r2(x)])
const top = (list) => list.indexOf(Math.max(...list))
const bars = (list, color, label) => list.map((v, n) => ({ bar: [n + 1, v], color: n === top(list) ? color : 'grey', label: label(v) }))
const SRC = ['cat', 'sat', 'mat'], BARS = { at: P(0, 6.9), kind: 'chart', w: 5.196, h: 2.4, x: [0.5, 3.5] }
const nodes = {
  last: { at: P(0, 3.2), kind: 'neuron', size: 1.3, color: 'red', label: 'un seul vecteur : le goulot' },
  H: { at: P(0, 2.9), kind: 'matrix', cw: 76, rows: [0, 1, 2].map((d) => H.map((h) => h[d])), label: 'un état par mot source' },
  chat: { at: P(2.5, 0), kind: 'token', color: 'blue', text: 'chat' },
  tapis: { at: P(2.5, 0), kind: 'token', color: 'blue', text: 'tapis' },
  s: { at: P(2.5, 2.9), kind: 'matrix', cw: 56, rows: column(S1), label: 'état s' },
  scores: { ...BARS, y: [0, 1.25], label: 'scores s · h' },
  weights: { ...BARS, y: [0, 0.62], label: 'poids (softmax)' },
  ctx: { at: P(2.5, 6.9), kind: 'matrix', cw: 56, rows: column(A1.context), label: 'contexte c' },
  align: { at: P(0.75, 6.6), kind: 'matrix', cw: 64, rows: [['', ...SRC], ['chat', ...A1.weights.map(r2)], ['tapis', ...A2.weights.map(r2)]], label: 'alignment matrix' },
}
SRC.forEach((word, n) => { nodes[word] = { at: P(n - 1, 0), kind: 'token', color: 'white', text: word } })
const BASE = [...SRC, 'H']
window.SCENE = {
  nodes,
  links: [['cat', 'last'], ['sat', 'last'], ['mat', 'last'], ['last', 'chat']],
  metrics: ['Mot à écrire', 'Poids le plus fort', 'Contexte c'],
  legend: { 'l\'état du décodeur (sa question)': '#1d5fbf', 'ce que l\'attention lui rend': '#2e7d32' },
  steps: [
    { name: 'Toute la phrase dans un seul vecteur', text: 'Un traducteur <i>encoder-decoder</i> a deux moitiés : l\'<i>encoder</i> lit la phrase source mot par mot, le <i>decoder</i> l\'écrit dans l\'autre langue. Sans attention, l\'encoder ne transmet que son dernier état : <b>un seul vecteur</b> de taille fixe, pour 3 mots comme pour 80. Sur une longue phrase il déborde, et le décodeur ne voit rien d\'autre.',
      show: [...SRC, 'last', 'chat'], state: { last: 'hot' }, badge: { chat: 'à écrire' },
      flow: [{ path: ['cat', 'last'] }, { path: ['sat', 'last'] }, { path: ['mat', 'last'] }, { path: ['last', 'chat'], kind: 'l\'état du décodeur (sa question)' }],
      metrics: { 'Mot à écrire': '« chat »', 'Poids le plus fort': '–', 'Contexte c': '–' } },
    { name: 'Garder un état par mot', text: 'L\'idée de Bahdanau, Cho et Bengio (2014) : ne rien jeter. L\'encoder garde <b>un état par mot lu</b>. Ici trois vecteurs de 3 nombres, ceux du dépôt, rangés en colonne sous leur mot : [1 ; 0 ; 0,2] sous « cat », [0,5 ; 0,5 ; 0,1] sous « sat », [0,1 ; 0,9 ; 0,3] sous « mat ». Le décodeur pourra les consulter tous.',
      show: [...BASE, 'chat'], badge: { chat: 'à écrire' } },
    { name: 'L\'état du décodeur sert de question', text: 'Au moment d\'écrire un mot, le décodeur a lui aussi un état, <b>s</b> : un vecteur qui porte ce qu\'il a déjà écrit et ce qu\'il lui faut maintenant. Pour écrire « chat », s = [0,9 ; 0,1 ; 0,2]. Cet état joue le rôle de la question : « quel mot source me sert, là, tout de suite ? »',
      show: [...BASE, 'chat', 's'], state: { chat: 'on' }, cells: { s: { '*,0': 'on' } },
      flow: [{ path: ['s', 'H'], kind: 'l\'état du décodeur (sa question)' }] },
    { name: 'Un score par mot source', text: 'On compare s à chaque état par un produit scalaire : multiplier position par position, puis additionner. « cat » : 0,9 × 1 + 0,1 × 0 + 0,2 × 0,2 = <b>0,94</b>. « sat » : 0,45 + 0,05 + 0,02 = <b>0,52</b>. « mat » : 0,09 + 0,09 + 0,06 = <b>0,24</b>. L\'état de « cat » est celui qui ressemble le plus à la question.',
      show: [...BASE, 'chat', 's', 'scores'], state: { chat: 'on' }, cells: { s: { '*,0': 'on' }, H: { '*,0': 'on' } }, chart: { scores: bars(A1.scores, 'blue', fr) },
      metrics: { 'Poids le plus fort': 'score 0,94' } },
    { name: 'Softmax : des parts de 100 %', text: '<i>Softmax</i> change les scores en parts : chaque score devient e<sup>score</sup> (e ≈ 2,718, un nombre fixe), divisé par le total. e<sup>0,94</sup> ≈ 2,56, e<sup>0,52</sup> ≈ 1,68, e<sup>0,24</sup> ≈ 1,27 ; total 5,51. Poids : <b>46 %</b> pour « cat », 31 % pour « sat », 23 % pour « mat ». Les scores étaient proches, donc le partage reste doux.',
      show: [...BASE, 'chat', 's', 'weights'], state: { chat: 'on', cat: 'ok' }, cells: { s: { '*,0': 'on' } }, chart: { weights: bars(A1.weights, 'green', pct) },
      metrics: { 'Poids le plus fort': ['« cat » 46 %', 'good'] } },
    { name: 'Le contexte : une moyenne pesée', text: 'Le <i>context vector</i> c est la moyenne des trois états, pesée par ces poids. Première case : 0,46 × 1 + 0,31 × 0,5 + 0,23 × 0,1 ≈ <b>0,64</b>. En entier : c ≈ [0,64 ; 0,36 ; 0,19]. Il a la taille d\'un seul état, mais il est fabriqué pour ce mot-ci. Le décodeur s\'en sert, avec s, pour écrire « chat ».',
      show: [...BASE, 'chat', 's', 'weights', 'ctx'], state: { chat: 'ok', cat: 'ok' }, cells: { ctx: { '*,0': 'ok' } }, chart: { weights: bars(A1.weights, 'green', pct) },
      flow: [{ path: ['H', 'ctx'], kind: 'ce que l\'attention lui rend' }],
      metrics: { 'Contexte c': '[0,64 ; 0,36 ; 0,19]' } },
    { name: 'Mot suivant, nouvelle question', text: 'Pour écrire « tapis », l\'état du décodeur a changé : s = [0,1 ; 0,9 ; 0,3]. Mêmes trois états, nouveaux scores : 0,16, 0,53 et 0,91. Poids : 22 %, 32 % et <b>46 %</b> : l\'attention a glissé vers « mat ». Le contexte devient [0,42 ; 0,58 ; 0,21]. Voilà ce qui fait sauter le goulot : un contexte refait à chaque mot écrit.',
      show: [...BASE, 'tapis', 's', 'weights', 'ctx'], state: { tapis: 'on', mat: 'ok' }, rows: { s: column(S2), ctx: column(A2.context) }, cells: { s: { '*,0': 'on' }, ctx: { '*,0': 'ok' } },
      chart: { weights: bars(A2.weights, 'green', pct) },
      metrics: { 'Mot à écrire': '« tapis »', 'Poids le plus fort': ['« mat » 46 %', 'good'], 'Contexte c': '[0,42 ; 0,58 ; 0,21]' } },
    { name: 'L\'alignment matrix', text: 'Range les poids en tableau : une ligne par mot écrit, une colonne par mot source. Chaque ligne fait 100 %. C\'est l\'<i>alignment matrix</i> : on y lit où le décodeur regardait. À prendre comme un indice, pas comme une preuve : Jain et Wallace (2019) ont montré que, sur certaines tâches, on peut remplacer ces poids par d\'autres sans changer la réponse du modèle.',
      show: [...BASE, 'align'], cells: { align: { '1,1': 'ok', '2,3': 'ok' } },
      metrics: { 'Mot à écrire': '–', 'Poids le plus fort': '2 lignes × 3 colonnes', 'Contexte c': '–' } },
  ],
}
}
