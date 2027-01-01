// The scene of the lesson: one token, « chat », goes through a Mixture of Experts layer, then the whole sentence does.
// The mechanism is the repo's (its code/main.py): score = router row · hidden vector, keep the top-k, gates = softmax over the RAW
// scores of the chosen experts, output = sum of gate × expert output; balancing = a bias per expert, −γ when it is used more than
// the target, +γ when less, added to the scores for the choice only.
// Every vector is an invented example: 4 experts, top-2, 2 dimensions, the router W, the 8 hidden vectors, the two expert outputs, γ = 0,6.
// Every figure of steps 1 to 8 is computed from them below. The last step's four figures (70, 671, 37 billion parameters, 1,3 TB)
// are the repo's lesson's.
// The picture: the words as tokens; the router's weights as a grid, one column per expert; its scores, the gates and the load as bars
// standing above the expert they belong to; each expert a neuron. Blue is an expert chosen for the token, red an overloaded one,
// yellow the bias, green the result.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const CW = 80, STEP = CW / (2 * Math.cos(Math.PI / 6) * 44), COL = (n) => (n - 1.5) * STEP
const W = [[1, 0], [0, 1], [1, 1], [-1, 1]], K = 2, GAMMA = 0.6
const WORDS = ['Le', 'chat', 'noir', 'dort', 'sur', 'un', 'tapis', 'rouge'], IDS = ['le', 'chat', 'noir', 'dort', 'sur', 'un', 'tapis', 'rouge']
const H = [[3, -1], [2, 1], [1, 2], [-2, 3], [1, -2], [3, 2], [-2, 3], [2, 3]]
const OUT = { 0: [0, 2], 2: [4, 0] }
const scores = (h) => W.map((w) => w[0] * h[0] + w[1] * h[1])
const choose = (h, bias) => { const z = scores(h).map((s, e) => s + bias[e]); return [0, 1, 2, 3].sort((a, b) => z[b] - z[a]).slice(0, K) }
const gates = (h, chosen) => { const e = chosen.map((i) => Math.exp(scores(h)[i])), sum = e[0] + e[1]; return e.map((v) => v / sum) }
const load = (bias) => { const u = [0, 0, 0, 0]; H.forEach((h) => choose(h, bias).forEach((e) => u[e]++)); return u }
const TARGET = H.length * K / W.length
const nudge = (bias, u) => bias.map((b, e) => Math.round((b + (u[e] > TARGET ? -GAMMA : u[e] < TARGET ? GAMMA : 0)) * 10) / 10)
const B0 = [0, 0, 0, 0], B1 = nudge(B0, load(B0)), B2 = nudge(B1, load(B1))
const CHAT = H[1], NOIR = H[2], S = scores(CHAT), TOP = choose(CHAT, B0), G = gates(CHAT, TOP)
const MIX = [0, 1].map((d) => Math.round(TOP.reduce((sum, e, n) => sum + G[n] * OUT[e][d], 0) * 10) / 10)
const pct = (v) => Math.round(v * 100) + ' %', fr = (v) => String(v).replace('.', ',').replace('-', '−')
const bars = (list, tone, label = fr) => list.map((v, e) => ({ bar: [e + 1, v], color: tone(e, v), label: label(v) }))
const picked = (chosen) => (e) => (chosen.includes(e) ? 'blue' : 'grey')
const states = (chosen, state = 'on') => Object.fromEntries(chosen.map((e) => ['e' + (e + 1), state]))
const SENT = IDS.map((id, n) => P(COL(n % 4), n < 4 ? 0 : 1.15)), sentence = Object.fromEntries(IDS.map((id, n) => [id, SENT[n]]))
const BAND = 4 * CW / 44, EXPERTS = ['e1', 'e2', 'e3', 'e4']
const nodes = {
  h: { at: P(-2.8, 2.8), kind: 'matrix', rows: CHAT.map((v) => [v]), label: 'vecteur h' },
  W: { at: P(0, 2.8), kind: 'matrix', cw: CW, rows: [0, 1].map((d) => W.map((w) => w[d])), label: 'routeur' },
  ffn: { at: P(0, 9.2), kind: 'neuron', size: 2, label: 'FFN' },
  scores: { at: P(0, 6.2), kind: 'chart', w: BAND, h: 2.4, x: [0.5, 4.5], y: [-1.5, 3.8], label: 'scores du routeur' },
  gates: { at: P(0, 6.2), kind: 'chart', w: BAND, h: 2.4, x: [0.5, 4.5], y: [0, 1.25], ticks: { y: [0.5, 1] }, label: 'gates' },
  out: { at: P(0, 13.6), kind: 'matrix', cw: 56, rows: [MIX], label: 'sortie' },
  usage: { at: P(0, 14.5), kind: 'chart', w: BAND, h: 2.1, x: [0.5, 4.5], y: [0, 7.5], ticks: { y: [TARGET] }, label: 'passages par expert' },
  facture: { at: P(0, 9.4), kind: 'chart', w: 7.6, h: 5.6, x: [0.4, 5.1], y: [-90, 780], label: 'milliards de paramètres' },
}
IDS.forEach((id, n) => { nodes[id] = { at: id === 'chat' ? P(0, 4) : SENT[n], kind: 'token', text: WORDS[n] } })
EXPERTS.forEach((id, n) => { nodes[id] = { at: P(COL(n), 10), kind: 'neuron', label: 'E' + (n + 1) } })
const target = { seg: [[0.5, TARGET], [4.5, TARGET]], dash: true, color: 'green' }
const NOIR1 = choose(NOIR, B0), NOIR2 = choose(NOIR, B2), GN = gates(NOIR, NOIR2), L0 = load(B0), L2 = load(B2)
const shifted = scores(NOIR).flatMap((s, e) => [{ bar: [e + 0.83, s], color: 'grey', width: 0.3, label: fr(s) }, { bar: [e + 1.17, s + B2[e]], color: 'yellow', width: 0.3, label: fr(Math.round((s + B2[e]) * 10) / 10) }])
const BILL = [[1, 70, 'grey'], [2, 70, 'blue'], [3.5, 671, 'grey'], [4.5, 37, 'blue']]
window.SCENE = {
  nodes,
  links: [['chat', 'ffn'], ...EXPERTS.map((id) => [id, 'out'])],
  metrics: ['Experts actifs', 'Gates', 'Charge E1 à E4'],
  legend: { 'expert choisi': '#1d5fbf', 'expert surchargé': '#c4242a', 'score + biais': '#b7791f', 'résultat, cible': '#2e7d32' },
  steps: [
    { name: 'Un seul bloc pour tous', text: 'Rappel : dans un transformer, l\'attention laisse chaque <i>token</i> (morceau de mot) emprunter aux autres, puis chaque token traverse seul un petit réseau de neurones, le FFN (<i>feed-forward network</i>). Dans un modèle <b>dense</b>, c\'est le même FFN pour tous : tous ses paramètres calculent pour « chat », pour « dort », pour chaque token. Plus le modèle est gros, plus chaque token coûte cher.',
      show: ['chat', 'ffn'], state: { ffn: 'on' }, badge: { ffn: '100 % actif' },
      metrics: { 'Experts actifs': '1 sur 1', Gates: '–', 'Charge E1 à E4': '–' } },
    { name: 'Quatre experts à la place', text: 'L\'idée du <i>Mixture of Experts</i> (MoE) : remplacer ce FFN par plusieurs FFN indépendants, les <b>experts</b>, et n\'en réveiller que quelques-uns par token. Ici 4 experts, E1 à E4, et 2 réveillés par token : un exemple inventé, assez petit pour tout calculer. Reste à décider lesquels : c\'est le travail d\'un <i>router</i> (l\'aiguilleur).',
      show: ['chat', ...EXPERTS], at: { chat: P(0, 7.4) }, badge: { chat: 'lesquels ?' },
      metrics: { 'Experts actifs': '? sur 4' } },
    { name: 'Le routeur note chaque expert', text: 'À ce stade « chat » est un vecteur, h = [2 ; 1] (inventé, 2 nombres). Le routeur est une simple grille de poids : une colonne par expert. Le score d\'un expert est le produit scalaire de sa colonne avec h. E1 : 1 × 2 + 0 × 1 = <b>2</b>. E2 : 0 × 2 + 1 × 1 = <b>1</b>. E3 : 1 × 2 + 1 × 1 = <b>3</b>. E4 : −1 × 2 + 1 × 1 = <b>−1</b>.',
      show: ['chat', 'h', 'W', 'scores', ...EXPERTS], at: { chat: P(0, 0) }, chart: { scores: bars(S, () => 'grey') } },
    { name: 'Top-2 : on garde E3 et E1', text: 'On ne garde que les k meilleurs scores, ici k = 2 (<i>top-k</i>) : <b>E3</b> (score 3) et <b>E1</b> (score 2). E2 et E4 ne calculent rien pour ce token : ils dorment. Un autre token aura d\'autres scores, donc d\'autres experts. C\'est là toute l\'économie : 2 experts sur 4 travaillent, la moitié du calcul.',
      show: ['chat', 'h', 'W', 'scores', ...EXPERTS], at: { chat: P(0, 0) }, chart: { scores: bars(S, picked(TOP)) }, state: states(TOP), cells: { W: { '*,0': 'on', '*,2': 'on' } },
      metrics: { 'Experts actifs': ['2 sur 4', 'good'] } },
    { name: 'Les gates : 73 % et 27 %', text: 'Les deux élus ne pèsent pas pareil. On passe leurs deux scores dans un <i>softmax</i> : chaque score s devient e<sup>s</sup> (e ≈ 2,718), divisé par la somme. E3 : e³ ÷ (e³ + e²) = 20,09 ÷ 27,47 = <b>73 %</b>. E1 : 7,39 ÷ 27,47 = <b>27 %</b>. Ces poids s\'appellent les <i>gates</i> (les vannes) : ils font toujours 100 % à eux deux.',
      show: ['chat', 'gates', ...EXPERTS], at: { chat: P(0, 3.1) }, chart: { gates: TOP.map((e, n) => ({ bar: [e + 1, G[n]], color: 'blue', label: pct(G[n]) })) }, state: states(TOP),
      metrics: { Gates: 'E3 73 %, E1 27 %' } },
    { name: 'La sortie : un mélange', text: 'Chaque expert élu calcule sa sortie : disons [4 ; 0] pour E3 et [0 ; 2] pour E1 (inventées). La sortie de la couche est leur mélange pesé par les gates : 0,73 × [4 ; 0] + 0,27 × [0 ; 2] = <b>[2,9 ; 0,5]</b>. Voilà une couche MoE entière : noter, garder le top-k, peser, mélanger.',
      show: ['gates', ...EXPERTS, 'out'], chart: { gates: TOP.map((e, n) => ({ bar: [e + 1, G[n]], color: 'blue', label: pct(G[n]) })) }, state: states(TOP), cells: { out: { '0,*': 'ok' } },
      cut: ['e2>out', 'e4>out'], badge: { e3: '[4 ; 0]', e1: '[0 ; 2]' } },
    { name: 'Un expert déborde', text: 'On route maintenant les 8 tokens de « Le chat noir dort sur un tapis rouge » : 8 × 2 = 16 passages, soit une cible de 16 ÷ 4 = <b>4</b> par expert. La ligne verte marque cette cible. Le routeur en envoie <b>6</b> à E3 et <b>2</b> à E4. À l\'entraînement, l\'expert le plus servi apprend le plus, donc il est encore plus choisi : les autres, payés en mémoire, n\'apprennent rien.',
      show: [...IDS, 'usage', ...EXPERTS], at: { ...sentence, usage: P(0, 6.2) }, state: { e3: 'hot' },
      chart: { usage: [...bars(L0, (e, v) => (v > TARGET ? 'red' : 'grey')), target] },
      metrics: { 'Experts actifs': '2 sur 4', Gates: '–', 'Charge E1 à E4': [L0.join(' · '), 'bad'] } },
    { name: 'Un biais qui rééquilibre', text: 'Le remède de DeepSeek-V3 : un <b>biais</b> par expert, ajouté au score pour le choix. Trop servi : biais − 0,6. Pas assez : + 0,6. Après deux corrections, E3 est à −1,2 et E4 à +1,2. Pour « noir » (scores 1, 2, 3, 1), le choix se fait sur 1 ; 2 ; 1,8 ; 2,2 : E4 et E2, au lieu de E3 et E2. Mais les gates se calculent sur les scores <b>bruts</b>, 1 et 2 : E4 27 %, E2 73 %. Le biais aiguille, il ne change pas les dosages.',
      show: ['noir', 'scores', ...EXPERTS, 'usage'], at: { noir: P(0, 3.1) }, state: { noir: 'on', ...states(NOIR2) },
      chart: { scores: shifted, usage: [...bars(L2, () => 'green'), target] },
      metrics: { Gates: 'E2 ' + pct(GN[NOIR2.indexOf(1)]) + ', E4 ' + pct(GN[NOIR2.indexOf(3)]), 'Charge E1 à E4': [L2.join(' · '), 'good'] } },
    { name: 'La facture d\'un vrai modèle', text: 'En vrai, d\'après le dépôt : Llama 3 70B, dense, fait travailler ses <b>70</b> milliards de paramètres pour chaque token. DeepSeek-V3, MoE, en possède <b>671</b> milliards mais n\'en réveille que <b>37</b> par token : il sait plus de choses et calcule moins. Le prix est la mémoire : tous les experts doivent être chargés, soit environ 1,3 To de mémoire GPU à 2 octets par paramètre.',
      show: ['facture'],
      chart: { facture: [...BILL.map(([x, v, color]) => ({ bar: [x, v], color, width: 0.8, label: String(v) })), { text: [1.5, -50], label: 'Llama 3 70B · dense' }, { text: [4, -50], label: 'DeepSeek-V3 · MoE' }, { text: [0.5, 620], label: 'gris : au total', anchor: 'start' }, { text: [0.5, 500], label: 'bleu : actifs par token', color: 'blue', anchor: 'start' }] },
      metrics: { 'Experts actifs': '37 Md sur 671', Gates: '–', 'Charge E1 à E4': '–' } },
  ],
}
}
