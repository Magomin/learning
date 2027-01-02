// The scene of the lesson: prompt caching, on the repo's own case: a 15,000-token system prompt sent on each of 20 turns at $3 per million input tokens.
// From the repo's lesson: that case and its $0.90, the 5-minute cache, the write at 1.25x and the read at 0.1x, « 1 write + 1 read averages 0.675x »,
// the prefix-only rule, the cache-friendly order of a prompt, the timestamp pitfall, the usage fields (cache_creation_input_tokens 15023, cache_read_input_tokens 15023).
// Recomputed here (python -c): one turn = 15 000 x 3 / 1 000 000 = 0.045 $ = 4.5 cents; write 4.5 x 1.25 = 5.625; read 4.5 x 0.1 = 0.45;
// 20 turns without cache 20 x 4.5 = 90 cents; with cache 5.625 + 19 x 0.45 = 14.175 cents (84 % less); every turn a miss 20 x 5.625 = 112.5 cents.
// Cumulated cost in multiples of one normal request: without cache n; with cache 1.25 + 0.1 (n - 1): 1.25, 1.35, 1.45, 1.55, 1.65, 1.75.
// Only the prefix is counted (the user's own messages are left out, as in the repo's case). The 112.5 cents of the all-miss case is this lesson's own deduction from the repo's rates.
// A cost per turn is a bar, a cumulated cost a line on a chart, the prompt a matrix (a list of sections, top to bottom), the app, the provider and its cache their models.
// Grey is the normal price, yellow a cache write (1.25x), green a cache read (0.1x), red a miss.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const turns = (cost, color) => Array.from({ length: 20 }, (_, k) => ({ bar: [k + 1, cost(k + 1)], color: color(k + 1) }))
const NORMAL = { seg: [[0, 4.5], [21, 4.5]], dash: true, color: 'grey' }
const note = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const STABLE = ['system prompt', 'définitions des outils', 'exemples (few-shot)', 'historique de la conversation'], END = ['··· marque cache_control ···', 'message de l\'utilisateur']
const order = (...l) => l.map((line) => [line])
const with1 = (n) => 1.25 + 0.1 * (n - 1)
window.SCENE = {
  nodes: {
    cost: { at: G(0, 5), kind: 'chart', w: 7.6, h: 4.6, x: [0, 23.5], y: [0, 7.5], ticks: { x: [1, 5, 10, 15, 20], y: [2, 4, 6] }, axes: { x: 'tour', y: 'cents par tour' }, label: 'Le préfixe de 15 000 tokens' },
    even: { at: G(0, 5), kind: 'chart', w: 7.2, h: 4.8, x: [0, 6.6], y: [0, 6.6], ticks: { x: [1, 2, 3, 4, 5, 6], y: [1, 2, 3, 4, 5, 6] }, grid: true, axes: { x: 'requêtes', y: 'coût cumulé (× une requête)' } },
    app: { at: G(-3.6, 1.8), kind: 'laptop', size: 1.2, label: 'Ton app' },
    llm: { at: G(0, 1.8), kind: 'server', color: 'blue', label: 'Fournisseur' },
    kv: { at: G(3.6, 1.8), kind: 'database', label: 'Cache' },
    prompt: { at: G(0, 5), kind: 'matrix', cw: 310, rows: order(...STABLE, ...END), label: 'Le prompt, de haut en bas' },
    bad: { at: G(0, 5.2), kind: 'matrix', cw: 310, rows: order('Heure : 15:30:02', ...STABLE, ...END), label: 'Le prompt, de haut en bas' },
    usage: { at: G(0, 6.5), kind: 'matrix', cw: 330, rows: [['requête 1 · cache_creation : 15 023'], ['requête 1 · cache_read : 0'], ['requête 2 · cache_creation : 0'], ['requête 2 · cache_read : 15 023']], label: 'usage, dans chaque réponse' },
  },
  links: [['app', 'llm', 'both'], ['llm', 'kv', 'both']],
  metrics: ['Tour 1', 'Tours 2 à 20', 'Total, 20 tours'],
  legend: { 'prix normal': '#9a9a9a', 'écriture 1,25×': '#b7791f', 'lecture 0,1×': '#2e7d32', 'raté': '#c4242a' },
  steps: [
    { name: 'Le même texte, payé vingt fois', text: 'Un agent de code envoie à chaque tour le même <i>system prompt</i> (ses consignes) de 15 000 tokens. Un modèle ne garde rien d\'un appel à l\'autre : tout est relu, donc refacturé. À 3 $ le million de tokens d\'entrée, un tour coûte 15 000 × 3 / 1 000 000 = 0,045 $, soit <b>4,5 cents</b>. Vingt tours : 20 × 4,5 = <b>90 cents</b>, pour un texte qui n\'a pas changé.',
      show: ['cost'], chart: { cost: [...turns(() => 4.5, () => 'grey'), note(10.5, 5.6, '20 × 4,5 = 90 cents', 'grey', 'middle')] },
      metrics: { 'Tour 1': '4,5 ¢', 'Tours 2 à 20': '4,5 ¢', 'Total, 20 tours': ['0,90 $', 'bad'] } },
    { name: 'Le fournisseur garde son calcul', text: 'Pour lire ces 15 000 tokens, le modèle calcule leurs keys et leurs values, couche par couche : c\'est le <i>KV cache</i> d\'une génération. Le <i>prompt caching</i> consiste à le <b>garder chez le fournisseur</b> après la réponse, ici 5 minutes. Si la requête suivante commence par exactement les mêmes tokens, il le ressort au lieu de tout recalculer.',
      show: ['app', 'llm', 'kv'], state: { kv: 'on' }, badge: { kv: 'gardé 5 min', llm: '15 000 tokens lus' }, flow: [['app', 'llm', 'kv']],
      metrics: { 'Tour 1': '–', 'Tours 2 à 20': '–', 'Total, 20 tours': '–' } },
    { name: 'Écrire : 1,25 fois le prix', text: 'Chez Anthropic, tu poses une marque <code>cache_control</code> à la fin de la partie à garder. La première requête l\'<b>écrit</b> dans le cache (<i>cache write</i>) et la paie 25 % plus cher : 4,5 × 1,25 = <b>5,625 cents</b>. La ligne pointillée est le prix normal. À ce stade, tu as perdu 1,125 cent.',
      show: ['cost'], chart: { cost: [NORMAL, { bar: [1, 5.625], color: 'yellow' }, note(1.8, 6.5, 'tour 1 : 5,625', 'yellow'), note(20.6, 4.9, 'prix normal : 4,5', 'grey', 'end')] },
      metrics: { 'Tour 1': ['5,625 ¢', 'bad'] } },
    { name: 'Relire : un dixième du prix', text: 'Les tours 2 à 20 commencent par le même préfixe : ce sont des <b>lectures</b> du cache (<i>cache read</i>), facturées 10 % du prix : 4,5 × 0,1 = <b>0,45 cent</b>. Total : 5,625 + 19 × 0,45 = <b>14,175 cents</b> au lieu de 90. C\'est 84 % de moins, et la réponse commence plus vite, puisque le préfixe n\'est pas recalculé.',
      show: ['cost'], chart: { cost: [NORMAL, ...turns((n) => (n === 1 ? 5.625 : 0.45), (n) => (n === 1 ? 'yellow' : 'green')), note(11, 1.4, 'tours 2 à 20 : 0,45 chacun', 'green', 'middle'), note(20.6, 4.9, 'prix normal : 4,5', 'grey', 'end')] },
      metrics: { 'Tours 2 à 20': ['0,45 ¢', 'good'], 'Total, 20 tours': ['0,14 $', 'good'] } },
    { name: 'Rentable dès la deuxième requête', text: 'Compte en « requêtes normales ». Sans cache, n requêtes coûtent n. Avec cache : 1,25 pour écrire, puis 0,1 par lecture. À une seule requête, le cache perd (1,25 contre 1). À deux, il gagne déjà : 1,25 + 0,1 = <b>1,35 contre 2</b>, soit 0,675 par requête en moyenne. Ensuite l\'écart se creuse de 0,9 à chaque relecture.',
      show: ['even'], chart: { even: [{ seg: [[0, 0], [6, 6]], color: 'grey' }, note(4.9, 5.6, 'sans cache', 'grey', 'end'), { seg: [[1, 1.25], [6, 1.75]], color: 'green' }, note(6, 2.15, 'avec cache', 'green', 'end'),
        { dot: [1, 1.25], color: 'yellow', label: '1,25' }, { dot: [2, 2], color: 'grey' }, note(2.3, 1.8, '2', 'grey'), { dot: [2, with1(2)], color: 'green' }, note(2.2, 0.85, '1,35', 'green')] },
      metrics: { 'Tour 1': '1,25 ×', 'Tours 2 à 20': '0,1 ×', 'Total, 20 tours': '–' } },
    { name: 'Seul le début compte', text: 'Le cache ne reconnaît qu\'un <b>préfixe</b> : la requête est comparée token par token depuis le tout début, et dès le premier token différent, tout ce qui suit est recalculé. D\'où l\'ordre d\'un prompt : ce qui ne change jamais en haut (consignes, outils, exemples), puis l\'historique, la marque, et tout en bas ce qui change à chaque fois : le message de l\'utilisateur.',
      show: ['prompt'], cells: { prompt: { '0,0': 'ok', '1,0': 'ok', '2,0': 'ok', '3,0': 'ok' } },
      metrics: { 'Tour 1': '–', 'Tours 2 à 20': ['lus du cache', 'good'] } },
    { name: 'Une heure en tête, et plus rien ne sert', text: 'Le piège classique : une ligne « Heure : 15:30:02 » tout en haut. Elle change à chaque requête, donc le premier token différent est dans la première ligne : <b>tout</b> est raté, même les 15 000 tokens identiques qui suivent. Pire, chaque tour réécrit le cache à 1,25 : 20 × 5,625 = <b>112,5 cents</b>, plus cher que sans cache. L\'heure va en bas, après la marque.',
      show: ['bad'], cells: { bad: { '0,0': 'hot', '1,0': 'hot', '2,0': 'hot', '3,0': 'hot', '4,0': 'hot' } },
      metrics: { 'Tour 1': ['5,625 ¢', 'bad'], 'Tours 2 à 20': ['5,625 ¢', 'bad'], 'Total, 20 tours': ['1,13 $', 'bad'] } },
    { name: 'Vérifier dans la réponse', text: 'Ne suppose pas que le cache marche : lis-le. Chaque réponse porte un bloc <code>usage</code> avec deux compteurs. À la requête 1, <code>cache_creation</code> vaut 15 023 (écrit) et <code>cache_read</code> 0. À la requête 2, c\'est l\'inverse. Si <code>cache_read</code> reste à 0, ton préfixe bouge quelque part, ou plus de 5 minutes séparent tes requêtes et le cache a expiré.',
      show: ['app', 'llm', 'kv', 'usage'], cells: { usage: { '3,0': 'ok' } }, state: { kv: 'ok' }, badge: { kv: 'relu' }, flow: [{ path: ['kv', 'llm', 'app'], kind: 'lecture 0,1×' }],
      metrics: { 'Tour 1': 'écrit : 15 023', 'Tours 2 à 20': ['lu : 15 023', 'good'], 'Total, 20 tours': '–' } },
  ],
}
}
