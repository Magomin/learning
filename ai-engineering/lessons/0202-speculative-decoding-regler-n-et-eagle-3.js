// The scene of the lesson: how long a draft should be, and what EAGLE changes in the draft model.
// From the repo's lesson and its code/main.py (read, not run): tokens per pass of the big model (1 − α^(N+1)) / (1 − α) = 1 + α + … + α^N,
// the cost of a round 1 + N × c in passes of the big model (c: one drafted token), c = 0,05, the ranges of α and of speed-up per kind of draft
// (small LLM 0,55–0,70, EAGLE-1 0,70–0,80, EAGLE-2 0,80–0,88, EAGLE-3 0,88–0,92), the hidden-state draft, the draft tree, training-time test,
// and the KV cache brought back by a logical length after a rejection.
// Computed here from the two formulas, c = 0,05: α = 0,6 and N = 4 → 2,3056 tokens for 1,2 pass = 1,92 ×, the best N; N = 12 → 1,56 ×;
// α = 0,8 → best N = 8, 3,09 ×; α = 0,9 → best N = 13, 4,67 ×; ceilings 1 / (1 − α) = 2,5, 5 and 10 tokens per round.
// Invented here: the sentence and the tree of six tokens; the hidden-state values; the kept share by draft position without training-time test
// (0,90 0,84 0,78 0,72 0,66 → 1 + 0,9 + 0,756 + 0,590 + 0,425 + 0,280 = 3,95 tokens per round of 5, against 4,69 at a flat 0,90);
// the cache of 10 lines + 5 drafted, rejected at the third (valid lines: 10 + 2 = 12; the repo's simulator counts 13, the replacement included).
// The two models are servers, a word is a token, the speed-up is a curve, a kept share is a bar, the cache and the summary are tables.
// Blue is the draft model and what it proposes, yellow the big model, green what is kept or gained, red what is rejected.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const XS = [-3.3, -1.1, 1.1, 3.3], D = ['d1', 'd2', 'd3', 'd4'], TREE = ['a1', 'b1', 'b2', 'c1', 'c2', 'c3']
const fr = (v) => String(v).replace('.', ',')
const perRound = (a, n) => (1 - a ** (n + 1)) / (1 - a), speed = (a, n) => perRound(a, n) / (1 + n * 0.05)
const curve = (a) => ({ curve: Array.from({ length: 16 }, (_, i) => [i + 1, speed(a, i + 1)]), color: 'blue' })
const best = (a, n, label) => ({ dot: [n, speed(a, n)], color: 'green', label })
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const SANS = [0.9, 0.84, 0.78, 0.72, 0.66]
const chartAt = G(0, 3.6)
window.SCENE = {
  nodes: {
    pre: { at: G(-3, -2.5), kind: 'token', text: 'la pompe' },
    d1: { at: G(XS[0], -0.7), kind: 'token', text: 'tourne' },
    d2: { at: G(XS[1], -0.7), kind: 'token', text: 'trop' },
    d3: { at: G(XS[2], -0.7), kind: 'token', text: 'vite' },
    d4: { at: G(XS[3], -0.7), kind: 'token', text: '.' },
    draft: { at: G(-3.3, 3.6), kind: 'server', size: 0.8, color: 'blue', label: 'Brouillon' },
    big: { at: G(3.3, 3.6), kind: 'server', size: 1.1, color: 'yellow', label: 'Grand modèle' },
    hid: { at: G(0, 2.6), kind: 'matrix', cw: 40, rows: [['0,4', '−1,2', '0,7']], label: 'hidden state' },
    gain: { at: chartAt, kind: 'chart', w: 9, h: 6, x: [0, 17], y: [0, 5.4], ticks: { x: [4, 8, 13], y: [1, 2, 3, 4] }, axes: { x: 'N', y: 'accélération' }, label: 'accélération selon la longueur N du brouillon',
      draw: [{ seg: [[0, 1], [17, 1]], dash: true, color: 'yellow' }, say(0.4, 0.45, 'grand modèle seul', 'yellow')] },
    a1: { at: G(0.6, -2.5), kind: 'token', text: 'tourne' },
    b1: { at: G(-1.6, -0.2), kind: 'token', text: 'trop' },
    b2: { at: G(2.6, -0.2), kind: 'token', text: 'très' },
    c1: { at: G(-3.2, 2.1), kind: 'token', text: 'vite' },
    c2: { at: G(-0.6, 2.1), kind: 'token', text: 'fort' },
    c3: { at: G(2.6, 2.1), kind: 'token', text: 'vite' },
    keep: { at: chartAt, kind: 'chart', w: 9, h: 6, x: [0.4, 5.6], y: [0, 1.25], ticks: { y: [0.5, 0.9] }, label: 'part gardée selon la place dans le brouillon' },
    kv: { at: G(0, 1.4), kind: 'matrix', cw: 64, rows: [['1 à 10', '11', '12', '13', '14', '15'], ['début', 'tourne', 'trop', 'vite', '.', 'Elle']], label: 'lignes du KV cache' },
    table: { at: G(0, 2.2), kind: 'matrix', cw: 112, rows: [['brouillon', 'α', 'gain'], ['petit LLM', '0,55–0,70', '1,8–2,3 ×'], ['EAGLE-1', '0,70–0,80', '2,5–3 ×'], ['EAGLE-2', '0,80–0,88', '3–4 ×'], ['EAGLE-3', '0,88–0,92', '3–6,5 ×']], label: 'tableau du dépôt' },
  },
  links: [['big', 'hid'], ['hid', 'draft'], ['pre', 'a1'], ['a1', 'b1'], ['a1', 'b2'], ['b1', 'c1'], ['b1', 'c2'], ['b2', 'c3']],
  metrics: ['α (part gardée)', 'Brouillon N', 'Accélération'],
  legend: { 'le brouillon': '#1d5fbf', 'le grand modèle': '#b7791f', 'gardé, gagné': '#2e7d32', 'rejeté': '#c4242a' },
  steps: [
    { name: 'Un tour : son coût, son gain', text: 'Rappel du <i>speculative decoding</i> : un petit modèle brouillon écrit N tokens d\'avance, le grand modèle les vérifie en une passe, et le premier rejet arrête le tour. Si α (alpha) est la part des tokens gardés, un tour écrit en moyenne 1 + α + … + α<sup>N</sup> tokens. Comptons en passes du grand modèle : un token de brouillon coûte ici c = 0,05 passe. Avec N = 4 et α = 0,6, le tour coûte 1 + 4 × 0,05 = <b>1,2 passe</b> et écrit 1 + 0,6 + 0,36 + 0,216 + 0,13 = <b>2,31 tokens</b>. Accélération : 2,31 ÷ 1,2 = <b>1,92 fois</b>.',
      show: ['pre', ...D, 'draft', 'big'], state: { d1: 'on', d2: 'on', d3: 'on', d4: 'on' }, badge: { draft: '4 × 0,05 passe', big: '1 passe' }, flow: [{ path: ['draft', 'd1'], kind: 'le brouillon' }, { path: ['d4', 'big'], kind: 'le grand modèle' }],
      metrics: { 'α (part gardée)': '0,6', 'Brouillon N': '4', 'Accélération': '1,92 fois' } },
    { name: 'Allonger le brouillon finit par coûter', text: 'Et avec un brouillon plus long ? Le coût monte tout droit : 0,05 passe par token de plus. Le gain plafonne : avec α = 0,6, un cinquième token n\'est examiné que si les quatre premiers sont gardés, soit 0,6⁴ = 13 % des tours. Un tour n\'écrit jamais plus de 1 ÷ (1 − α) = 2,5 tokens. La courbe monte jusqu\'à N = 4, puis redescend : <b>1,56 fois</b> à N = 12.',
      show: ['gain'], chart: { gain: [curve(0.6), best(0.6, 4), say(4, 2.45, 'N = 4 : 1,92', 'green', 'middle'), { dot: [12, speed(0.6, 12)], color: 'red' }, say(12, 1.2, 'N = 12 : 1,56', 'red', 'middle'), say(16.8, 1.85, 'α = 0,6', 'blue', 'end')] },
      metrics: { 'Brouillon N': ['12', 'bad'], 'Accélération': ['1,56 fois', 'bad'] } },
    { name: 'Le vrai levier : α', text: 'Même calcul avec un brouillon qui devine mieux. α = 0,8 : le plafond passe à 5 tokens par tour, le meilleur N à 8, l\'accélération à 3,09 fois. α = 0,9 : plafond 10, meilleur N = 13, <b>4,67 fois</b>. Un meilleur brouillon gagne deux fois : chaque token est gardé plus souvent, et un brouillon plus long devient rentable. On mesure α d\'abord, on règle N ensuite.',
      show: ['gain'], chart: { gain: [curve(0.6), curve(0.8), curve(0.9), best(0.6, 4, '1,92'), best(0.8, 8, '3,09'), best(0.9, 13, '4,67'), say(16.8, 1.85, 'α = 0,6', 'blue', 'end'), say(16.8, 2.5, 'α = 0,8', 'blue', 'end'), say(16.8, 4.15, 'α = 0,9', 'blue', 'end')] },
      metrics: { 'α (part gardée)': ['0,9', 'good'], 'Brouillon N': '13', 'Accélération': ['4,67 fois', 'good'] } },
    { name: 'EAGLE : lire dans le grand modèle', text: 'Comment monter α ? Le brouillon classique est un petit LLM à part, qui ne lit que le texte : α entre 0,55 et 0,70 d\'après le dépôt. <i>EAGLE</i> le remplace par un réseau minuscule, une ou deux couches, branché sur le grand modèle. Il reçoit son <i>hidden state</i> : le vecteur que la dernière couche a calculé juste avant de choisir le token (valeurs inventées ici). Il part de ce que le grand modèle a déjà compris : α monte à 0,70–0,80.',
      show: ['pre', ...D, 'draft', 'big', 'hid'], state: { d1: 'on', d2: 'on', d3: 'on', d4: 'on' }, badge: { draft: 'une couche' }, flow: [{ path: ['pre', 'big'], kind: 'le grand modèle' }, { path: ['big', 'hid', 'draft'], kind: 'le grand modèle' }, { path: ['draft', 'd1'], kind: 'le brouillon' }],
      metrics: { 'α (part gardée)': '0,70–0,80', 'Brouillon N': '–', 'Accélération': '2,5–3 fois' } },
    { name: 'EAGLE-2 : un arbre de brouillons', text: 'Une chaîne s\'arrête au premier rejet. EAGLE-2 propose un arbre : là où il hésite, le brouillon garde ses deux meilleurs candidats. Ici, exemple inventé, 6 tokens et 3 chemins. Le grand modèle les vérifie tous en une passe, chaque token ne regardant que ses ancêtres. « vite » est rejeté, mais « fort » était déjà dans l\'arbre : le chemin « tourne trop fort » est gardé. Le long du chemin gardé, α atteint 0,80–0,88.',
      show: ['pre', ...TREE], state: { a1: 'ok', b1: 'ok', c2: 'ok', c1: 'hot', b2: 'on', c3: 'on' }, badge: { c1: 'rejeté', c2: 'gardé' },
      metrics: { 'α (part gardée)': '0,80–0,88', 'Accélération': '3–4 fois' } },
    { name: 'EAGLE-3 : s\'entraîner comme on sert', text: 'À l\'entraînement, le brouillon EAGLE partait toujours de vrais états du grand modèle. En service, dès son deuxième token, il repart de ses propres prédictions, un peu fausses, et l\'erreur grossit. Chiffres inventés pour la forme : 0,90 gardé en place 1, 0,66 en place 5, soit 3,95 tokens par tour de 5. EAGLE-3 l\'entraîne comme il servira, en lui redonnant ses propres sorties sur plusieurs pas : c\'est le <i>training-time test</i>. La part gardée reste à 0,90 : <b>4,69 tokens</b> par tour.',
      show: ['keep'], chart: { keep: [...SANS.flatMap((v, n) => [{ bar: [n + 1, v], width: 0.6, color: 'blue' }, say(n + 1, v - 0.08, fr(v.toFixed(2)), 'ink', 'middle'), say(n + 1, -0.07, 'place ' + (n + 1), 'ink', 'middle')]), { seg: [[0.4, 0.9], [5.6, 0.9]], dash: true, color: 'green' }, say(5.55, 1.0, 'avec training-time test : 0,90 partout', 'green', 'end'), say(5.55, 1.14, 'barres : sans, la part gardée fond', 'blue', 'end')] },
      metrics: { 'α (part gardée)': ['0,88–0,92', 'good'], 'Brouillon N': '5', 'Accélération': '3–6,5 fois' } },
    { name: 'Après un rejet : ramener le KV cache', text: 'Rappel : le <i>KV cache</i> garde une ligne de keys et values par token déjà lu. La passe de vérification y a écrit une ligne par token du brouillon : 10 lignes de début, puis 5. Rejet au troisième : les lignes 13 à 15 viennent du token rejeté et de ceux qui le suivaient. On ne les efface pas. Un compteur, la longueur logique, revient à 10 + 2 = <b>12</b>, et la passe suivante réécrit par-dessus, en commençant par le remplaçant. Coût : presque rien.',
      show: ['kv'], cells: { kv: { '*,0': 'ok', '*,1': 'ok', '*,2': 'ok', '*,3': 'hot', '*,4': 'hot', '*,5': 'hot' } }, badge: { kv: 'longueur logique : 12' },
      metrics: { 'α (part gardée)': '–', 'Accélération': '–' } },
    { name: 'Quel brouillon, et quand', text: 'Le tableau du dépôt, mesuré sur du chat avec un brouillon entraîné sur des données proches : ce sont des maximums. Le gain est le plus fort là où la suite se devine (code, JSON, SQL : α au-dessus de 0,9). Il fond à haute température, ou si le grand modèle est déjà petit (moins de 3 milliards de poids) : le brouillon n\'est plus assez bon marché. Le texte, lui, reste toujours celui du grand modèle. Mesure α sur ton trafic, puis choisis N.',
      show: ['table'], cells: { table: { '4,*': 'ok' } },
      metrics: { 'α (part gardée)': 'à mesurer', 'Brouillon N': 'ensuite', 'Accélération': 'jusqu\'à 6,5 fois' } },
  ],
}
}
