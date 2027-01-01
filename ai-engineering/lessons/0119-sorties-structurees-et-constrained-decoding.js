// The scene of the lesson: constrained decoding, the mask put on the logits before the softmax.
// From the repo's lesson: the classifier asked for one of positive / negative / neutral that answers « The sentiment is positive… »,
// the mechanism (invalid logits set to −∞, softmax over what is left, a state machine that says which tokens are valid),
// the forced tokens of the scaffolding ({"sentiment": ") that need no call to the model, and the field-order pitfall.
// Invented here: the vocabulary of 4 tokens and its logits (2 ; 1,5 ; 0,5 ; −0,5), and the cut of the output in 3 tokens.
// Recomputed from those logits: softmax 52,3 % · 31,7 % · 11,7 % · 4,3 % ; after the mask 66,5 % · 24,5 % · 9,0 %.
// The picture: the logits are a matrix (tokens on its first row), the probabilities are bars, every output token is a token,
// the automaton is a matrix (one row per state). Red = forbidden by the grammar, green = allowed.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const VOCAB = ['The', 'positive', 'neutral', 'negative'], LOGITS = [2, 1.5, 0.5, -0.5], VALID = [1, 2, 3]
const softmax = (keep) => { const e = LOGITS.map((v, n) => (keep.includes(n) ? Math.exp(v) : 0)), total = e.reduce((a, b) => a + b, 0); return e.map((v) => v / total) }
const FREE = softmax([0, 1, 2, 3]), MASKED = softmax(VALID)
const pct = (v) => `${Math.round(v * 100)} %`
const names = VOCAB.map((word, n) => ({ text: [n + 1, -0.05], label: word }))
const bars = (probs, color) => [...probs.map((v, n) => ({ bar: [n + 1, v], color: color(n), label: pct(v) })), ...names]
const byRule = (n) => (VALID.includes(n) ? 'green' : 'red')
const MASK_ROWS = [VOCAB, LOGITS.map((v, n) => (VALID.includes(n) ? v : '−∞'))], MASK_TINT = { '1,0': 'hot', '1,1': 'ok', '1,2': 'ok', '1,3': 'ok' }
const FSM_ROWS = [['état', 'tokens permis'], ['0 · début', '1 seul'], ['1 · valeur', '3'], ['2 · fin', '1 seul']]
window.SCENE = {
  nodes: {
    llm: { at: P(0, 1.5), kind: 'server', color: 'blue', label: 'Modèle (LLM)' },
    w1: { at: P(-1.84, 4.2), kind: 'token', text: 'The' },
    w2: { at: P(-0.72, 4.2), kind: 'token', text: 'sentiment' },
    w3: { at: P(0.37, 4.2), kind: 'token', text: 'is' },
    w4: { at: P(1.45, 4.2), kind: 'token', text: 'positive…' },
    parser: { at: P(0, 7.4), kind: 'laptop', label: 'Ton programme' },
    logits: { at: P(0, 4.8), kind: 'matrix', cw: 80, rows: [VOCAB, LOGITS], label: 'logits : un score par token' },
    probs: { at: P(0, 9.4), kind: 'chart', w: 7.27, h: 3, x: [0.5, 4.5], y: [0, 0.8], ticks: { y: [0.25, 0.5] }, label: 'probabilité du prochain token' },
    out1: { at: P(-1.45, 4.8), kind: 'token', text: '{"sentiment": "' },
    out2: { at: P(0.4, 4.8), kind: 'token', text: 'positive' },
    out3: { at: P(1.5, 4.8), kind: 'token', text: '"}' },
    fsm: { at: P(0, 9.3), kind: 'matrix', cw: 120, rows: FSM_ROWS, label: 'l\'automate (FSM)' },
    bad1: { at: P(-0.75, 4.2), kind: 'token', text: '"answer"' },
    bad2: { at: P(0.75, 4.2), kind: 'token', text: '"reasoning"' },
    good1: { at: P(-0.75, 7.4), kind: 'token', text: '"reasoning"' },
    good2: { at: P(0.75, 7.4), kind: 'token', text: '"answer"' },
  },
  links: [['bad1', 'bad2'], ['good1', 'good2']],
  metrics: ['Tokens permis', 'Le plus probable', 'Sortie valide'],
  legend: { 'interdit par la grammaire': '#c4242a', 'permis': '#2e7d32' },
  steps: [
    { name: 'Demander gentiment ne suffit pas', text: 'Tu demandes à un <i>LLM</i> : « réponds par positive, negative ou neutral ». Il écrit « The sentiment is positive… ». Ton programme attendait un seul mot : il plante. Une consigne dans le prompt est une suggestion, pas un contrat.',
      show: ['llm', 'w1', 'w2', 'w3', 'w4', 'parser'], state: { parser: 'hot' }, badge: { parser: 'attendait 1 mot' }, flow: [{ path: ['llm', 'w2', 'parser'] }],
      metrics: { 'Tokens permis': 'tous', 'Le plus probable': '–', 'Sortie valide': ['pas garantie', 'bad'] } },
    { name: 'Le modèle ne sort pas un mot, mais des scores', text: 'Un LLM écrit morceau par morceau (<i>token</i>). À chaque pas il ne choisit rien : il donne un score, le <i>logit</i>, à <b>chaque</b> token de son vocabulaire. Un vrai vocabulaire en compte environ 100 000 ; ici 4, inventés pour l\'exemple, avec leurs logits : 2 ; 1,5 ; 0,5 ; −0,5.',
      show: ['llm', 'logits'], flow: [{ path: ['llm', 'logits'] }],
      metrics: { 'Tokens permis': '4 sur 4' } },
    { name: 'Softmax, puis tirage : « The » gagne', text: '<i>Softmax</i> change les scores en parts de 100 % : chaque logit devient e<sup>logit</sup> (e ≈ 2,718, un nombre fixe), divisé par le total. e<sup>2</sup> ≈ 7,39 sur un total de 14,13 : « The » pèse <b>52 %</b>. Puis le <i>sampler</i> tire un token selon ces parts : plus d\'une fois sur deux, la réponse commence par « The » et part de travers dès le premier token.',
      show: ['logits', 'probs'], chart: { probs: bars(FREE, () => 'grey') },
      metrics: { 'Le plus probable': ['« The » 52 %', 'bad'] } },
    { name: 'Le masque : −∞ sur ce qui est interdit', text: 'Le <i>constrained decoding</i> glisse une étape entre le modèle et le tirage. Une grammaire dit quels tokens sont permis ici : positive, neutral, negative. Le logit de tout autre token, ici « The », est remplacé par <b>−∞</b> (moins l\'infini). Le modèle n\'est pas modifié : on corrige seulement sa copie avant de tirer.',
      show: ['logits', 'probs'], rows: { logits: MASK_ROWS }, cells: { logits: MASK_TINT }, chart: { probs: bars(FREE, byRule) },
      metrics: { 'Tokens permis': '3 sur 4' } },
    { name: 'Softmax sur ce qui reste', text: 'e<sup>−∞</sup> = 0 : un token masqué a une part de 0 %, il ne peut plus sortir. Les trois autres se partagent 100 % : e<sup>1,5</sup> ≈ 4,48 sur un total de 6,74, soit <b>67 %</b> pour « positive », 24 % pour « neutral », 9 % pour « negative ». Leur ordre et leurs rapports n\'ont pas bougé : c\'est toujours le modèle qui choisit, mais parmi les réponses valides.',
      show: ['logits', 'probs'], rows: { logits: MASK_ROWS }, cells: { logits: MASK_TINT }, chart: { probs: bars(MASKED, byRule) },
      metrics: { 'Le plus probable': ['« positive » 67 %', 'good'], 'Sortie valide': ['à tous les coups', 'good'] } },
    { name: 'Un automate suit où on en est', text: 'Pour une sortie de plusieurs tokens, les tokens permis changent à chaque pas. La grammaire (un schéma JSON, une <i>regex</i>) est compilée en automate, une <i>FSM</i> (<i>finite-state machine</i>) : une liste d\'états, et pour chacun les tokens permis. Ici, pour {"sentiment": "positive"} : état 0, seul le début est permis ; état 1, les trois valeurs ; état 2, seule la fermeture. Chaque token écrit fait avancer d\'un état, et le masque est refait.',
      show: ['out1', 'out2', 'out3', 'fsm'], badge: { out1: 'état 0', out2: 'état 1', out3: 'état 2' }, state: { out1: 'ok', out2: 'ok', out3: 'ok' }, 
      metrics: { 'Tokens permis': '1, puis 3, puis 1', 'Le plus probable': '–' } },
    { name: 'Un seul token permis : inutile d\'appeler le modèle', text: 'Aux états 0 et 2, un seul token est permis : il sortira à 100 %, quels que soient les logits. Un bon moteur l\'écrit donc <b>sans appeler le modèle</b>. Ici le modèle ne travaille que pour 1 token sur 3. Voilà pourquoi une génération contrainte est souvent plus rapide qu\'une génération libre, et pas plus lente.',
      show: ['llm', 'out1', 'out2', 'out3'], badge: { out1: 'forcé', out2: 'choisi', out3: 'forcé' }, state: { out1: 'ok', out2: 'on', out3: 'ok' }, flow: [{ path: ['llm', 'out2'] }],
      metrics: { 'Tokens permis': '1 appel sur 3 tokens' } },
    { name: 'Le piège : l\'ordre des champs', text: 'Le masque garantit la forme, pas le fond. Un modèle écrit de gauche à droite : chaque token ne voit que ce qui est déjà écrit. Si le schéma met "answer" avant "reasoning", la réponse est choisie <b>avant</b> le raisonnement, qui ne sert plus qu\'à la justifier. Le JSON est valide, la réponse peut être fausse, et aucune validation ne le voit. Mets toujours le raisonnement d\'abord.',
      show: ['bad1', 'bad2', 'good1', 'good2'], state: { bad1: 'on', good2: 'on' }, badge: { bad1: 'trop tôt', good2: 'après réflexion' },
      metrics: { 'Tokens permis': '–', 'Sortie valide': ['forme seulement', 'bad'] } },
  ],
}
}
