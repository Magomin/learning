// The scene of the lesson: why softmax drowns one useful token in a long context, and how differential attention subtracts that noise.
// From the repo's lesson and its code/main.py (read, not run): a signal token with score 4 among noise tokens, a context of 1 024 tokens,
// the rule carte 1 − λ × carte 2 with λ = 0,8, the 7B-like config (width 4 096, 32 heads of 128) and the V1 / V2 differences.
// Invented simplification, computed here: every noise token has a score of exactly 0 (the repo draws them at random around 0), and the second map
// sees no signal at all, so it gives 1 ÷ 1 024 to every token. With e⁴ = 54,598:
//   8 tokens: V12 = 54,6 ÷ 61,6 = 0,886, each other 0,016 · 64 tokens: 0,464 · 1 024 tokens: 0,0507 · 131 072 tokens: 0,0004.
//   at 1 024 tokens, in thousandths: noise token 0,928 in map 1, 0,977 in map 2; 0,928 − 0,8 × 0,977 = 0,147; V12: 50,67 − 0,78 = 49,89.
//   totals: noise 1 023 × 0,928 = 949 thousandths → 1 023 × 0,147 = 150; V12 is 5 % of the row before, 49,9 ÷ 200 = 25 % after.
//   V12 ÷ one noise token: 54,6 before, 49,89 ÷ 0,147 = 340 after. The noise cancels at λ = 0,928 ÷ 0,977 = 0,95 and turns negative beyond.
// Q matrix: 4 096 × 4 096 = 16,8 million weights, doubled by V2 (the repo's code also doubles the output projection; left out here).
// A row of weights is its bars, the effect of λ a line, the three versions a table (its first row is the header).
// Blue is the useful token, red the noise (and what gets in the way), yellow the second map, green what V2 repairs.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const E4 = Math.exp(4), share = (n) => E4 / (E4 + n - 1)
const fr = (v, d = 2) => v.toFixed(d).replace('.', ',')
const PLACE = [0, 0], BOX = { at: PLACE, kind: 'chart', w: 7.5, h: 5.6 }
const under = (x, label, y = -0.06) => ({ text: [x, y], label })
const SIZES = [[8, '8'], [64, '64'], [1024, '1 024'], [131072, '131 072']]
const N1 = 1 / (E4 + 1023) * 1000, N2 = 1000 / 1024, KEPT = N1 - 0.8 * N2
const HEAD = ['', 'têtes Q', 'dim', 'lit V', 'Flash'], BASE = ['base', '32', '128', '1 fois', 'oui'], V1 = ['V1', '2 × 32', '64', '2 fois', 'non'], V2 = ['V2', '64', '128', '1 fois', 'oui']
window.SCENE = {
  nodes: {
    row: { ...BOX, x: [0.4, 8.6], y: [0, 1.05], ticks: { x: [1, 2, 3, 4, 5, 6, 7, 8], y: [0.5, 1] }, axes: { y: 'poids' }, label: 'les poids d\'une ligne de 8 tokens' },
    grow: { ...BOX, x: [0.4, 4.6], y: [0, 1.15], ticks: { y: [0.5, 1] }, axes: { y: 'part du poids' }, label: 'en bleu la part de V12, en rouge le bruit' },
    tok: { ...BOX, x: [0.4, 3.6], y: [0, 1.25], ticks: { y: [0.5, 1] }, axes: { y: 'millièmes' }, label: 'un token de bruit, parmi 1 024' },
    sum: { ...BOX, x: [0.4, 4.6], y: [0, 1.15], ticks: { y: [0.5, 1] }, axes: { y: 'poids total' }, label: 'toute la ligne de 1 024 tokens' },
    lam: { ...BOX, x: [0, 1.2], y: [-0.4, 1.3], ticks: { y: [0.5, 1] }, axes: { y: 'bruit restant (millièmes)' }, label: 'ce que λ laisse à un token de bruit',
      draw: [{ fn: (l) => N1 - l * N2, color: 'red' }] },
    ver: { at: PLACE, kind: 'matrix', cw: 72, size: 1.15, rows: [HEAD, BASE, V1, V2], label: 'largeur 4 096, 32 têtes' },
  },
  metrics: ['Contexte', 'Poids de V12', 'V12 ÷ un bruit'],
  legend: { 'le token utile': '#1d5fbf', 'le bruit, ce qui gêne': '#c4242a', 'la 2ᵉ carte': '#b7791f', 'ce que V2 répare': '#2e7d32' },
  steps: [
    { name: 'Softmax ne donne jamais zéro', text: 'Rappel : un token répartit son attention avec <i>softmax</i>, qui change des scores en poids dont la somme fait 1. Pour cela softmax calcule e (≈ 2,718) puissance le score. Ici 8 tokens : le token utile, « V12 », a un score de 4, soit e⁴ = 54,6 ; les 7 autres ont 0, soit e⁰ = 1 chacun, jamais 0. Poids de V12 : 54,6 ÷ (54,6 + 7) = <b>0,89</b>. Chaque autre : 1 ÷ 61,6 = 0,016. Ce reste est le <b>bruit</b> : 0,11 en tout.',
      show: ['row'], chart: { row: [...[1, 2, 4, 5, 6, 7, 8].map((n) => ({ bar: [n, 1 / (E4 + 7)], color: 'red', label: n === 6 ? '0,016 chacun' : null })), { bar: [3, share(8)], color: 'blue', label: 'V12 : 0,89' }] },
      metrics: { Contexte: '8 tokens', 'Poids de V12': '0,89', 'V12 ÷ un bruit': '55' } },
    { name: 'Le bruit grandit avec le contexte', text: 'Garde le même score 4 pour V12 et allonge le texte. Avec N tokens, son poids vaut 54,6 ÷ (54,6 + N − 1). À 64 tokens : 0,46. À 1 024 : 54,6 ÷ 1 077,6 = <b>0,05</b>. À 131 072 : 0,0004. V12 pèse toujours 55 fois plus qu\'un token de bruit, mais ils sont des milliers : à 1 024 tokens, <b>95 % de l\'attention part dans le bruit</b>.',
      show: ['grow'], chart: { grow: SIZES.flatMap(([n, label], k) => [{ bar: [k + 1, 1], color: 'red' }, { bar: [k + 1, share(n)], color: 'blue', label: n > 2000 ? '0,0004' : fr(share(n)) }, under(k + 1, label)]) },
      metrics: { Contexte: '1 024 tokens', 'Poids de V12': ['0,05', 'bad'] } },
    { name: 'Une deuxième carte, sans le signal', text: 'La <i>differential attention</i>, vue dans la leçon sur les variantes d\'attention, calcule deux lignes de poids (deux « cartes »), chacune avec ses propres questions et clés. Comptons en millièmes, à 1 024 tokens. Carte 1 : un token de bruit reçoit 1 ÷ 1 077,6 = <b>0,928</b> millième, V12 en reçoit 50,7. Carte 2, exemple simplifié : elle ne voit aucun signal et donne la même part à tous, 1 ÷ 1 024 = <b>0,977</b> millième. Sur le bruit, les deux cartes se ressemblent.',
      show: ['tok'], chart: { tok: [{ bar: [1, N1], color: 'red', label: '0,928' }, under(1, 'carte 1'), { bar: [2, N2], color: 'yellow', label: '0,977' }, under(2, 'carte 2')] },
      metrics: { 'Poids de V12': '50,7 millièmes' } },
    { name: 'Soustraire, token par token', text: 'Poids final = carte 1 − λ × carte 2, où λ (lambda) est un nombre que le modèle apprend, ici <b>0,8</b>. Pour un token de bruit : 0,928 − 0,8 × 0,977 = 0,928 − 0,781 = <b>0,147</b> millième, six fois moins. Pour V12 : 50,7 − 0,78 = <b>49,9</b>, presque intact. Ce que les deux cartes ont en commun s\'annule ; ce que seule la carte 1 voit reste.',
      show: ['tok'], chart: { tok: [{ bar: [1, N1], color: 'red', label: '0,928' }, under(1, 'carte 1'), { bar: [2, 0.8 * N2], color: 'yellow', label: '0,781' }, under(2, '0,8 × carte 2'), { bar: [3, KEPT], color: 'red', label: '0,147' }, under(3, 'reste'),
        { text: [3.55, 1.12], label: 'V12 : 50,7 − 0,78 = 49,9', color: 'blue', anchor: 'end' }] },
      metrics: { 'Poids de V12': '49,9 millièmes', 'V12 ÷ un bruit': ['340', 'good'] } },
    { name: 'Sur toute la ligne : 5 % devient 25 %', text: 'Additionne les 1 023 tokens de bruit. Avant : 1 023 × 0,928 = 949 millièmes, soit <b>0,95</b>. Après : 1 023 × 0,147 = 150 millièmes, soit <b>0,15</b>. V12 garde 0,05. Il pesait 5 % de la ligne, il en pèse 0,05 ÷ (0,05 + 0,15) = <b>25 %</b>. Et face à un seul token de bruit : 49,9 ÷ 0,147 = 340 fois plus, contre 55 avant.',
      show: ['sum'], chart: { sum: [{ bar: [1, 0.0507], color: 'blue', label: '0,05' }, { bar: [2, 0.949], color: 'red', label: '0,95' }, under(1.5, 'softmax seul'), { bar: [3, 0.0499], color: 'blue', label: '0,05' }, { bar: [4, 0.15], color: 'red', label: '0,15' }, under(3.5, 'après soustraction')] },
      metrics: { 'Poids de V12': ['25 % de la ligne', 'good'], 'V12 ÷ un bruit': ['340', 'good'] } },
    { name: 'λ règle la dose', text: 'Ce qui reste à un token de bruit vaut 0,928 − λ × 0,977 : une droite. À λ = 0 rien n\'est retiré, c\'est softmax seul. À λ = 0,8 il reste 0,147. À λ = 0,928 ÷ 0,977 = <b>0,95</b> le bruit tombe à zéro. Au-delà le poids devient <b>négatif</b> (−0,05 à λ = 1) : c\'est permis, la valeur du token est alors retranchée au lieu d\'être ajoutée. Chaque tête apprend son λ ; le dépôt le fait partir de 0,8.',
      show: ['lam'], chart: { lam: [{ dot: [0, N1], color: 'red', label: '0,928' }, { dot: [0.8, KEPT], color: 'red', label: '0,147' }, { dot: [0.95, 0], color: 'ink', r: 5 }, { text: [0.94, -0.27], label: 'zéro à λ = 0,95', anchor: 'end' }, { dot: [1, N1 - N2], color: 'red', r: 4 }, { text: [1.03, 0.16], label: '−0,05', color: 'red', anchor: 'start' }, { text: [0.02, -0.27], label: 'λ = 0', anchor: 'start' }] },
      metrics: { Contexte: '1 024 tokens', 'Poids de V12': '–', 'V12 ÷ un bruit': '–' } },
    { name: 'V1 : couper chaque tête en deux', text: 'Il faut deux questions par tête. La première version (V1, 2024) ne voulait pas ajouter de poids : elle coupe chaque tête en deux moitiés. Exemple du dépôt : 32 têtes de 128 dimensions deviennent 32 paires de demi-têtes de 64. Trois défauts : à chaque token écrit, les valeurs V gardées en mémoire sont lues <b>deux fois</b> ; le calcul demande un programme GPU sur mesure, donc plus de <i>FlashAttention</i> ; et une normalisation ajoutée par tête rend instables les très longs entraînements.',
      show: ['ver'], rows: { ver: [HEAD, BASE, V1, ['', '', '', '', '']] }, cells: { ver: { '2,2': 'hot', '2,3': 'hot', '2,4': 'hot' } },
      metrics: { Contexte: '–' } },
    { name: 'V2 : doubler les questions', text: 'La V2 (janvier 2026) fait l\'inverse : elle <b>double le nombre de têtes de questions</b>, 64 au lieu de 32, chacune gardant ses 128 dimensions, et ne touche ni aux clés ni aux valeurs. Deux questions voisines lisent les mêmes K et V : le <i>KV cache</i> garde sa taille normale et n\'est lu qu\'une fois, FlashAttention tourne tel quel, la normalisation en trop disparaît. Le prix : la matrice des questions double, de 4 096 × 4 096 = 16,8 millions de poids à <b>33,6 millions</b> par couche.',
      show: ['ver'], cells: { ver: { '3,1': 'ok', '3,2': 'ok', '3,3': 'ok', '3,4': 'ok' } } },
  ],
}
}
