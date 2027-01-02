// The scene of the lesson: a draft tree verified in one pass of the big model, with a tree attention mask (EAGLE).
// From the repo's lesson and its code/main.py (read, not run): the greedy rule (keep a drafted token when it is the big model's
// first choice, else write the big model's token and stop); the tree of the lesson, a root with two candidates, each with
// two candidates; the mask where each row sees itself and its ancestors only, in the order root, level 1, level 2;
// the tokens per pass (1 − α^(K+1)) / (1 − α) = 1 + α + … + α^K; the code's demo tree of widths 3, 2, 2.
// Invented here: the sentence « la pompe » and the six candidate words, which of them the big model prefers, the bonus « . »,
// and the chances 0,6 (the draft's first choice is the big model's) and 0,2 more (its second choice is).
// Computed here: the mask (17 cells at 1 out of 49, against 28 for the usual causal mask: 11 forbidden looks);
// 1 + 0,6 + 0,36 = 1,96 and 1 + 0,8 + 0,64 = 2,44 tokens per pass; candidates to verify at depth 1 to 4:
// 1 2 3 4 for a line, 2 6 14 30 for two per node; 3 + 6 + 12 = 21 for the widths 3, 2, 2.
// A word is a token, the tree is the tokens and their links, the mask is a matrix whose first row and column are the words,
// the big model is a server, a gain is a bar, a cost a curve.
// Blue = what the draft proposes, green = kept in the text, red = rejected or forbidden, yellow = the big model.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// the pass reads the nodes in this order; UP[i] is the parent of node i
const WORDS = ['pompe', 'tourne', 'vibre', 'trop', 'vite', 'fort', 'peu'], UP = [-1, 0, 0, 1, 1, 2, 2]
const sees = (i, j) => { for (let k = i; k !== -1; k = UP[k]) if (k === j) return true; return false }
const grid = (rule) => [['', ...WORDS], ...WORDS.map((w, i) => [w, ...WORDS.map((_, j) => (rule(i, j) ? '1' : '·'))])]
const CAUSAL = grid((i, j) => j <= i), TREE = grid(sees)
const FORBIDDEN = Object.fromEntries(WORDS.flatMap((_, i) => WORDS.flatMap((_, j) => (j <= i && !sees(i, j) ? [[`${i + 1},${j + 1}`, 'hot']] : []))))
const ALL = ['root', 'a', 'b', 'c', 'd', 'e', 'f']
const wide = (b) => Array.from({ length: 4 }, (_, k) => [k + 1, b === 1 ? k + 1 : (b ** (k + 2) - b) / (b - 1)])
window.SCENE = {
  nodes: {
    root: { at: G(0, 0), kind: 'token', text: 'la pompe' },
    a: { at: G(-2.3, 2.2), kind: 'token', text: 'tourne' },
    b: { at: G(2.3, 2.2), kind: 'token', text: 'vibre' },
    c: { at: G(-3.45, 4.4), kind: 'token', text: 'trop' },
    d: { at: G(-1.15, 4.4), kind: 'token', text: 'vite' },
    e: { at: G(1.15, 4.4), kind: 'token', text: 'fort' },
    f: { at: G(3.45, 4.4), kind: 'token', text: 'peu' },
    big: { at: G(2.6, 4.4), kind: 'server', color: 'yellow', label: 'Grand modèle' },
    mask: { at: G(0, 5.6), kind: 'matrix', cw: 58, rows: TREE, label: 'ligne : qui regarde · colonne : qui est vu' },
    gainc: { at: G(0, 5), kind: 'chart', w: 8.6, h: 5, x: [0.3, 3.6], y: [0, 3.1], ticks: { y: [1, 2] }, axes: { y: 'tokens par passe' } },
    cost: { at: G(0, 5), kind: 'chart', w: 8.6, h: 5, x: [0.5, 4.6], y: [0, 34], ticks: { x: [1, 2, 3, 4], y: [6, 14, 30] }, axes: { x: 'étages', y: 'candidats à vérifier' } },
  },
  links: [['root', 'a'], ['root', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'e'], ['b', 'f']],
  metrics: ['Candidats vérifiés', 'Tokens gardés', 'Tokens par passe'],
  legend: { 'proposé': '#1d5fbf', 'gardé': '#2e7d32', 'rejeté, interdit': '#c4242a', 'grand modèle': '#b7791f' },
  steps: [
    { name: 'Rappel : un brouillon en ligne', text: 'En <i>speculative decoding</i>, un petit modèle écrit un brouillon et le grand modèle le vérifie en une passe. Ici à température 0 (<i>greedy</i> : on prend toujours le token le plus probable), la règle est simple : un token du brouillon est gardé s\'il est le préféré du grand modèle. Le brouillon propose « tourne trop ». Le grand modèle préfère « tourne », puis « vite » : « trop » tombe, remplacé par « vite ». <b>2 tokens</b> pour une passe.',
      show: ['root', 'a', 'c', 'd', 'big'], state: { a: 'ok', c: 'hot', d: 'ok' }, badge: { c: 'rejeté', d: 'correction', big: '1 passe' },
      metrics: { 'Candidats vérifiés': '2', 'Tokens gardés': '1', 'Tokens par passe': '2' } },
    { name: 'Deux candidats par étage : un arbre', text: 'Le brouillon hésitait : « trop » était son premier choix, « vite » son deuxième. Idée d\'<i>EAGLE</i> : proposer les deux. À chaque étage le brouillon donne ses 2 meilleurs tokens, et continue sous chacun. Deux étages : 2 + 4 = <b>6 candidats</b>, rangés en arbre. Un chemin de haut en bas est une suite possible : « la pompe tourne vite », « la pompe vibre peu »…',
      show: ALL, state: { a: 'on', b: 'on', c: 'on', d: 'on', e: 'on', f: 'on' },
      metrics: { 'Candidats vérifiés': '6', 'Tokens gardés': '–', 'Tokens par passe': '–' } },
    { name: 'Le masque habituel mélangerait les chemins', text: 'On veut vérifier les 6 candidats dans <b>une</b> passe : on les pose à la suite, étage par étage. Rappel : le masque causal laisse chaque token regarder tous ceux d\'avant (1 = regarde). Ici ce serait faux : « vibre » regarderait « tourne », alors que ce sont deux suites rivales, jamais dans la même phrase. Le grand modèle jugerait « la pompe tourne vibre ». Sur les 28 regards du masque causal, <b>11</b> sont interdits.',
      show: ['mask'], rows: { mask: CAUSAL }, cells: { mask: FORBIDDEN }, badge: { mask: '11 regards de trop' },
      metrics: { 'Candidats vérifiés': '6', 'Tokens gardés': '–' } },
    { name: 'Tree attention mask : ne voir que ses ancêtres', text: 'Le <i>tree attention mask</i> (masque en arbre) garde une seule règle : un candidat regarde lui-même et ses <b>ancêtres</b>, ceux qui sont au-dessus de lui sur son chemin. Ligne « vite » : « pompe », « tourne », « vite ». Pas « vibre », pas « trop ». Restent 1 + 2 + 2 + 4 × 3 = <b>17</b> regards. Tous voient aussi le texte déjà écrit avant. Chaque ligne lit ainsi sa propre phrase, et la passe reste une seule passe.',
      show: ['mask'], rows: { mask: TREE }, cells: { mask: { '5,1': 'on', '5,2': 'on', '5,5': 'on' } }, badge: { mask: 'ligne « vite » : 3 regards' },
      metrics: { 'Candidats vérifiés': '6' } },
    { name: 'Une passe, puis on descend l\'arbre', text: 'La passe donne, à chaque ligne, le token que le grand modèle préfère ensuite. Après « la pompe » : « tourne ». Il est parmi les candidats : gardé, et « vibre » tombe avec toute sa branche. Après « tourne » : « vite ». Gardé aussi. La ligne « vite » donne en plus le token suivant, « . », déjà calculé : un bonus. <b>3 tokens</b> pour une passe, au lieu de 2 avec le brouillon en ligne.',
      show: ALL, state: { a: 'ok', d: 'ok', b: 'hot', c: 'hot', e: 'hot', f: 'hot' }, badge: { b: 'rejeté', c: 'rejeté', d: 'bonus : « . »' },
      metrics: { 'Tokens gardés': '2', 'Tokens par passe': ['3', 'good'] } },
    { name: 'Ce que l\'arbre rapporte en moyenne', text: 'Chiffres inventés : le premier choix du brouillon est celui du grand modèle 6 fois sur 10, son deuxième choix 2 fois sur 10 de plus. Un étage passe donc avec la chance 0,6 en ligne, <b>0,8</b> avec deux candidats. Une passe écrit toujours 1 token (correction ou bonus), plus un par étage passé. En ligne : 1 + 0,6 + 0,6² = <b>1,96</b>. En arbre : 1 + 0,8 + 0,8² = <b>2,44</b>. Même grand modèle, même nombre de passes.',
      show: ['gainc'], chart: { gainc: [{ seg: [[0.3, 1], [3.6, 1]], dash: true, color: 'yellow' }, say(3.56, 1.14, 'sans brouillon : 1', 'yellow', 'end'),
        { bar: [1, 1.96], width: 0.5, color: 'blue', label: '1,96' }, { bar: [2, 2.44], width: 0.5, color: 'green', label: '2,44' }, say(1, -0.22, 'en ligne (0,6)', 'blue'), say(2, -0.22, 'en arbre (0,8)', 'green')] },
      metrics: { 'Candidats vérifiés': '2 → 6', 'Tokens gardés': '–', 'Tokens par passe': ['1,96 → 2,44', 'good'] } },
    { name: 'Ce qu\'il coûte : des candidats en plus', text: 'Le nombre de candidats double à chaque étage : 2, 6, 14, puis <b>30</b> à 4 étages, contre 4 en ligne. Chaque candidat est une position de plus dans la passe. Tant que le GPU attend sa mémoire (un decode seul), ce calcul est presque gratuit. Sur un serveur déjà plein de requêtes, il ne l\'est plus. D\'où des arbres étroits : 3, 2, 2 dans le code du dépôt, soit 21 candidats.',
      show: ['cost'], chart: { cost: [{ curve: wide(1), color: 'blue' }, { curve: wide(2), color: 'red' }, { dot: [2, 6], color: 'red' }, { dot: [4, 30], color: 'red' }, { dot: [4, 4], color: 'blue' },
        say(3.85, 31.5, 'arbre : 30', 'red', 'end'), say(1.9, 8.5, '6', 'red', 'end'), say(4.1, 6.5, 'ligne : 4', 'blue', 'start')] },
      metrics: { 'Candidats vérifiés': ['30', 'bad'], 'Tokens par passe': '–' } },
  ],
}
}
