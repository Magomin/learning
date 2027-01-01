// The scene of the lesson: speculative decoding on one sentence, « la pompe » + four drafted tokens.
// From the repo's lesson and its code/main.py (read, not run): a big model at 30 ms per token and a draft model at 3 ms,
// the rule « keep the drafted token with probability min(1, q / p) », the residual max(0, q − p) renormalised on a rejection,
// every later draft thrown away, the bonus token when all are kept, and the tokens per pass of the big model,
// (1 − α^(N+1)) / (1 − α) = 1 + α + … + α^N.
// Invented here: the sentence, 4 drafted tokens per round (the repo takes 5), the probabilities p (draft) and q (big model) of each
// drafted token (0,9 / 0,95, 0,5 / 0,4, 0,6 / 0,5), the three-word distributions p = 0,6 0,3 0,1 and q = 0,5 0,2 0,3, and the two random draws 0,35 and 0,90.
// Computed here from those: the keep chances 100 %, 80 %, 83 %; the residual 0 0 0,2 → « fort » at 100 %; the output 0,5 0,2 0,3 = q;
// α = 0,5 + 0,2 + 0,1 = 0,8; 1 + 0,8 + 0,8² + 0,8³ + 0,8⁴ = 3,36 tokens per round of 4 × 3 + 30 = 42 ms, so 12,5 ms per token; break-even near α = 0,3.
// The two models are servers, a word is a token, a probability is a bar, the gain is a curve.
// Blue is the draft model and what it proposes, yellow the big model, green what is kept in the text, red what is rejected.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const XS = [-3.3, -1.1, 1.1, 3.3], D = ['d1', 'd2', 'd3', 'd4'], W = ['w1', 'w2', 'w3', 'w4']
const fr = (v) => String(v).replace('.', ',')
// groups of bars side by side: series = [[values, colour], …], one group per name
const groups = (names, series, y, gap = 0.3) => names.flatMap((name, n) => [{ text: [n + 1, y], label: name },
  ...series.flatMap(([values, color], k) => (values[n] == null ? [] : [{ bar: [n + 1 + (k - (series.length - 1) / 2) * gap, values[n]], width: gap - 0.04, color, label: fr(values[n]) }]))])
const P3 = [0.6, 0.3, 0.1], Q3 = [0.5, 0.2, 0.3], WORDS3 = ['vite', 'peu', 'fort']
const perPass = (a) => 1 + a + a ** 2 + a ** 3 + a ** 4, ms = (a) => 42 / perPass(a)
const chartAt = G(0, 5.1)
window.SCENE = {
  nodes: {
    pre: { at: G(-2.9, -2), kind: 'token', text: 'la pompe' },
    ...Object.fromEntries(W.map((id, n) => [id, { at: G(XS[n], 0), kind: 'token', text: '?' }])),
    d1: { at: G(XS[0], 0), kind: 'token', text: 'tourne' },
    d2: { at: G(XS[1], 0), kind: 'token', text: 'trop' },
    d3: { at: G(XS[2], 0), kind: 'token', text: 'vite' },
    d4: { at: G(XS[3], 0), kind: 'token', text: '.' },
    fix: { at: G(XS[2], 0), kind: 'token', text: 'fort' },
    draft: { at: G(-2.2, 4.8), kind: 'server', size: 0.8, color: 'blue', label: 'Brouillon' },
    big: { at: G(2.2, 4.8), kind: 'server', size: 1.2, color: 'yellow', label: 'Grand modèle' },
    duo: { at: chartAt, kind: 'chart', w: 8.4, h: 4, x: [0.4, 3.6], y: [0, 1.45], ticks: { y: [0.5, 1] }, label: 'probabilité du token proposé' },
    dist: { at: chartAt, kind: 'chart', w: 8.4, h: 4, x: [0.4, 3.6], y: [0, 0.8], ticks: { y: [0.3, 0.6] }, label: 'après « la pompe tourne trop »' },
    gain: { at: chartAt, kind: 'chart', w: 8.4, h: 4, x: [0, 1.25], y: [0, 48], ticks: { x: [0.3, 0.8, 1], y: [12.5, 30, 42] }, axes: { x: 'α' }, label: 'ms par token écrit',
      draw: [{ curve: Array.from({ length: 41 }, (_, i) => [i / 40, ms(i / 40)]), color: 'green' }, { seg: [[0, 30], [1.25, 30]], dash: true, color: 'yellow' }, { text: [1.24, 33.5], label: 'grand modèle seul', color: 'yellow', anchor: 'end' }] },
  },
  metrics: ['Passes du grand modèle', 'Temps', 'Tokens écrits'],
  legend: { 'le brouillon (p)': '#1d5fbf', 'le grand modèle (q)': '#b7791f', 'gardé': '#2e7d32', 'rejeté': '#c4242a' },
  steps: [
    { name: 'Un token par passe', text: 'Rappel : un GPT écrit un token par passe. Il lit tout le début, rend une probabilité pour chaque suite possible, on en tire une au hasard (le <i>sampling</i>), et on recommence. Un grand modèle met environ 30 ms par passe (chiffre du dépôt). Pour 4 tokens après « la pompe » : 4 passes, <b>120 ms</b>. Chaque token attend le précédent.',
      show: ['pre', ...W, 'big'], badge: { w1: '30 ms', w2: '30 ms', w3: '30 ms', w4: '30 ms' }, flow: [['big', 'w3']],
      metrics: { 'Passes du grand modèle': '4', Temps: ['120 ms', 'bad'], 'Tokens écrits': '4' } },
    { name: 'Un petit modèle écrit un brouillon', text: '<i>Speculative decoding</i> (décoder en pariant) ajoute un petit modèle, le <i>draft model</i> (modèle brouillon), dix fois plus rapide : 3 ms par token. Il écrit seul 4 tokens d\'avance, « tourne trop vite . », en 4 × 3 = <b>12 ms</b>. Rien n\'est encore sûr : c\'est une proposition.',
      show: ['pre', ...D, 'draft'], state: { d1: 'on', d2: 'on', d3: 'on', d4: 'on' }, badge: { draft: '3 ms par token' }, flow: [['draft', 'd2']],
      metrics: { 'Passes du grand modèle': '0', Temps: '12 ms', 'Tokens écrits': '0 sûr' } },
    { name: 'Une seule passe pour tout vérifier', text: 'Le grand modèle lit « la pompe » et les 4 tokens du brouillon en <b>une</b> passe. Comme à l\'entraînement, une passe lui donne ses probabilités à chaque position à la fois : ce qu\'il aurait mis après « la pompe », après « la pompe tourne », et ainsi de suite. Total : 12 + 30 = <b>42 ms</b>. Reste à décider quels tokens garder.',
      show: ['pre', ...D, 'draft', 'big'], state: { d1: 'on', d2: 'on', d3: 'on', d4: 'on' }, badge: { big: '1 passe : 30 ms' }, flow: [['d1', 'big'], ['d4', 'big']],
      metrics: { 'Passes du grand modèle': '1', Temps: '42 ms' } },
    { name: 'Garder avec la chance q / p', text: 'On note p la probabilité que le brouillon donnait à son token, q celle du grand modèle. Règle : on garde le token avec la chance q ÷ p, plafonnée à 100 %. « tourne » : q = 0,95 dépasse p = 0,9, <b>gardé d\'office</b>. « trop » : 0,4 ÷ 0,5 = <b>80 %</b> ; on tire un nombre au hasard entre 0 et 1, ici 0,35 (inventé) : il est sous 0,80, gardé.',
      show: ['pre', ...D, 'duo'], state: { d1: 'ok', d2: 'ok', d3: 'on', d4: 'on' }, badge: { d1: '100 %', d2: '80 %' },
      chart: { duo: [...groups(['tourne', 'trop'], [[[0.9, 0.5], 'blue'], [[0.95, 0.4], 'yellow']], -0.09, 0.44), { text: [1, 1.32], label: '→ 100 %', color: 'green' }, { text: [2, 1.32], label: '→ 80 %', color: 'green' }] },
      metrics: { 'Tokens écrits': '2' } },
    { name: 'Premier rejet : tout ce qui suit tombe', text: '« vite » : 0,5 ÷ 0,6 = <b>83 %</b>. Le tirage donne 0,90 (inventé), au-dessus de 0,83 : <b>rejeté</b>. Le token suivant, « . », est jeté sans examen : le brouillon l\'avait écrit après « vite », un mot qui n\'est plus dans la phrase. On s\'arrête toujours au premier rejet.',
      show: ['pre', ...D, 'duo'], state: { d1: 'ok', d2: 'ok', d3: 'hot', d4: 'hot' }, badge: { d3: 'rejeté', d4: 'jeté' },
      chart: { duo: [...groups(['tourne', 'trop', 'vite'], [[[0.9, 0.5, 0.6], 'blue'], [[0.95, 0.4, 0.5], 'yellow']], -0.09, 0.44), { text: [1, 1.32], label: '→ 100 %', color: 'green' }, { text: [2, 1.32], label: '→ 80 %', color: 'green' }, { text: [3, 1.32], label: '→ 83 %', color: 'red' }] } },
    { name: 'Le remplaçant vient du résidu', text: 'À la place de « vite », on tire un token dans le <i>résidu</i> : pour chaque mot, q − p, et 0 si c\'est négatif. Ici (inventé) le brouillon donnait 0,6 / 0,3 / 0,1 à « vite », « peu », « fort », le grand modèle 0,5 / 0,2 / 0,3. Résidu : 0, 0 et 0,3 − 0,1 = <b>0,2</b>. Il ne reste que « fort » : on l\'écrit. Ce sont les mots que le brouillon ne proposait pas assez. Bilan : 3 tokens en 42 ms, au lieu de 90.',
      show: ['pre', 'd1', 'd2', 'fix', 'dist'], state: { d1: 'ok', d2: 'ok', fix: 'ok' }, badge: { fix: 'du résidu' },
      chart: { dist: groups(WORDS3, [[P3, 'blue'], [Q3, 'yellow'], [[null, null, 0.2], 'green']], -0.06) },
      metrics: { 'Tokens écrits': ['3', 'good'] } },
    { name: 'Le texte suit exactement le grand modèle', text: 'Refais le compte de ce qui sort. « vite » : proposé 0,6 × gardé 5 fois sur 6 = <b>0,5</b>. « peu » : 0,3 × 2/3 = <b>0,2</b>. « fort » : proposé et gardé 0,1, plus tous les rejets (0,6 × 1/6 + 0,3 × 1/3 = 0,2) = <b>0,3</b>. C\'est exactement q. Le brouillon ne change donc pas ce qui est écrit, seulement la vitesse. Et la part gardée, notée α (alpha), vaut 0,5 + 0,2 + 0,1 = 0,8.',
      show: ['pre', 'd1', 'd2', 'fix', 'dist'], state: { d1: 'ok', d2: 'ok', fix: 'ok' },
      chart: { dist: [...groups(WORDS3, [[Q3, 'yellow'], [Q3, 'green']], -0.06, 0.44), { text: [2, 0.72], label: 'ce qui sort (vert) = q (jaune)' }] } },
    { name: 'Ce que ça rapporte, et quand ça coûte', text: 'Chaque tour de 42 ms écrit les tokens gardés plus un : le remplaçant, ou, si les 4 sont gardés, un token bonus que la passe a déjà calculé. Avec α = 0,8 : 1 + 0,8 + 0,8² + 0,8³ + 0,8⁴ = 3,36 tokens par tour, soit <b>12,5 ms par token</b>, 2,4 fois plus vite. Mais si le brouillon devine mal (α sous 0,3 environ), on passe au-dessus des 30 ms : plus lent que le grand modèle seul.',
      show: ['pre', 'd1', 'd2', 'fix', 'gain'], state: { d1: 'ok', d2: 'ok', fix: 'ok' },
      chart: { gain: [{ dot: [0.8, ms(0.8)], color: 'green', label: '12,5 ms' }, { dot: [0, 42], color: 'red' }] },
      metrics: { 'Passes du grand modèle': '1 par tour', Temps: ['12,5 ms / token', 'good'], 'Tokens écrits': '3,36 par tour' } },
  ],
}
}
