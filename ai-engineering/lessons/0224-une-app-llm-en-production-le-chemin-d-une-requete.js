// The scene of the lesson: one request followed through a production LLM service, then what happens when the provider fails, then the bill.
// From the repo's lesson and its code/production_app.py (read, not run):
//   the prototype's troubles (a 500 at 2 am, the same question paid twice, 8 s of answer when users leave after 3, a bill nobody can explain);
//   the order of the pipeline (key and rate limit, input guardrails, prompt choice, semantic cache, LLM call, output guardrails, log and cost);
//   the cache threshold of its code (similarity 0.92); streaming by Server-Sent Events, 500 output tokens in 3 to 8 s, first token in 200 to 500 ms;
//   the retries: waits of 1 s, 2 s, 4 s plus a random delay, 3 retries at most; the fallback chain claude-sonnet-5 → gpt-4o → gpt-4o-mini → cached reply → « unavailable »;
//   graceful degradation (cache down: call the model; document store down: answer without context); the log entry's fields;
//   the five dashboard targets (P50 < 2 s, P99 < 10 s, cache hits > 30 %, blocked < 5 %, cost per request < $0.01);
//   the cost projection: 10,000 users × 5 queries, 1,500 input tokens at $2.50 per million, 400 output tokens at $10 per million, 35 % cache hits.
// Invented here: the similarity 0.95 of step 3, the 5 s and 0.3 s of the streaming chart (inside the repo's ranges), the latency 2,100 ms and the id of the log line.
// Computed here: 1,500 × 2.50 / 1e6 + 400 × 10 / 1e6 = 0.00775 $ per request; 50,000 × 0.65 = 32,500 paid calls a day;
//   32,500 × 0.00775 × 30 = 7,556.25 $ a month; 50,000 × 0.00775 × 30 = 11,625 $; waits 1 + 2 + 4 = 7 s.
// The picture: the service as what it is, an ordered list of steps between brackets; the phone, the cache and the providers as their models; time and money as curves and bars.
// Blue = the request, green = what the user receives, red = a failure. P(column, row): a place on screen. The braces keep these names out of the page.
{
const P = (c, r) => [c + r, r - c]
const PLOT = { at: P(0, 5.6), kind: 'chart', w: 8, h: 5 }
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const lines = (...l) => l.map((t) => [t])
const PIPE = lines('clé et débit', 'filtre d\'entrée', 'choix du prompt', 'cache', 'appel du modèle', 'filtre de sortie', 'journal et coût')
const CUT = ['laptop>llm']
window.SCENE = {
  nodes: {
    laptop: { at: P(0, 3), kind: 'laptop', size: 1.6, label: 'Ton prototype' },
    phone: { at: P(0, 1.8), kind: 'phone', size: 1.6, label: 'Utilisateur' },
    pipe: { at: P(3.1, 5.2), kind: 'matrix', cw: 190, rows: PIPE, label: 'Ton service' },
    cache: { at: P(0.2, 7.4), kind: 'database', color: 'yellow', label: 'Cache' },
    llm: { at: P(3.6, 8.8), kind: 'cloud', color: 'blue', label: 'LLM principal' },
    llm2: { at: P(0.3, 8.6), kind: 'cloud', label: 'LLM de secours' },
    log: { at: P(0.5, 10), kind: 'matrix', cw: 230, rows: lines('id · a1f3', 'modèle · gpt-4o', '1 500 in · 400 out', 'latence · 2 100 ms', 'cache · miss', 'coût · 0,00775 $'), label: 'Une ligne de journal' },
    dash: { at: P(3.9, 9.4), kind: 'screen', label: 'Tableau de bord' },
    stream: { ...PLOT, x: [0, 6.6], y: [-150, 620], ticks: { x: [1, 2, 3, 4, 5], y: [250, 500] }, axes: { x: 'secondes', y: 'tokens reçus' }, label: 'ce que l\'utilisateur voit arriver' },
    wait: { ...PLOT, x: [0.4, 3.6], y: [-1.5, 5.6], ticks: { y: [2, 4] }, axes: { y: 'attente (s)' }, label: 'attente avant chaque nouvel essai' },
    bill: { ...PLOT, x: [0.4, 2.6], y: [-3600, 14500], ticks: { y: [5000, 10000] }, axes: { y: '$ par mois' }, label: 'la facture du modèle' },
  },
  links: [['laptop', 'llm'], ['phone', 'pipe'], ['pipe', 'cache'], ['pipe', 'llm'], ['pipe', 'llm2'], ['pipe', 'log'], ['log', 'dash']],
  metrics: ['Attente', 'Appels au modèle', 'Coût'],
  legend: { 'requête': '#1d5fbf', 'réponse': '#2e7d32', 'panne': '#c4242a' },
  steps: [
    { name: 'Le prototype qui marche chez toi', text: 'Ton prototype appelle l\'API d\'un <i>LLM</i>, reçoit la réponse et l\'affiche. En production, le dépôt liste ce qui arrive : l\'API renvoie une erreur 500 à 2 h du matin et ton service tombe avec elle ; deux personnes posent la même question et tu paies deux fois ; la réponse met 8 secondes quand les gens partent après 3 ; la facture monte sans que tu saches d\'où. Aucun de ces problèmes ne se règle dans le prompt : c\'est du câblage.',
      show: ['laptop', 'llm'], state: { llm: 'hot' }, badge: { llm: 'erreur 500', laptop: 'tombe aussi' }, flow: [{ path: ['laptop', 'llm'], kind: 'panne' }],
      metrics: { Attente: ['8 s', 'bad'], 'Appels au modèle': '1 par question', Coût: '?' } },
    { name: 'Sept étapes, toujours dans cet ordre', text: 'Entre l\'utilisateur et le modèle, on pose un service qui fait passer chaque requête par la même suite. Chaque ligne est une leçon déjà vue : vérifier la clé de l\'appelant et son débit, filtrer l\'entrée (<i>guardrails</i>), choisir le prompt, chercher dans le cache, appeler le modèle, filtrer la sortie, écrire le journal et le coût. L\'ordre suit le prix : ce qui ne coûte rien passe avant ce qui coûte, et une requête refusée tôt n\'atteint jamais le modèle.',
      show: ['phone', 'pipe', 'cache', 'llm'], cells: { pipe: { '*,0': 'on' } }, flow: [{ path: ['phone', 'pipe'], kind: 'requête' }],
      metrics: { Attente: '–', 'Appels au modèle': '–', Coût: '–' } },
    { name: 'Cache touché : le modèle ne travaille pas', text: 'La requête passe la clé, le filtre, le choix du prompt, puis le <i>semantic cache</i> : il compare l\'<i>embedding</i> de la question (le vecteur qui porte son sens) à ceux des questions déjà répondues. Le code du dépôt rend la réponse gardée si la similarité atteint 0,92 ; ici 0,95 (exemple inventé). C\'est un <i>hit</i> : la réponse repart en quelques millisecondes, le modèle n\'est pas appelé, aucun token n\'est payé.',
      show: ['phone', 'pipe', 'cache', 'llm'], rows: { pipe: lines('clé et débit', 'filtre d\'entrée', 'choix du prompt', 'cache · 0,95 ≥ 0,92', 'appel du modèle', 'filtre de sortie', 'journal et coût') }, cells: { pipe: { '0,0': 'on', '1,0': 'on', '2,0': 'on', '3,0': 'ok' } },
      badge: { cache: 'hit', llm: 'pas appelé' }, flow: [{ path: ['phone', 'pipe', 'cache'], kind: 'requête' }, { path: ['cache', 'pipe', 'phone'], kind: 'réponse' }],
      metrics: { Attente: ['quelques ms', 'good'], 'Appels au modèle': '0', Coût: ['0 $', 'good'] } },
    { name: 'Cache manqué : la réponse arrive mot à mot', text: 'Rien d\'assez proche en cache (<i>miss</i>) : on appelle le modèle. D\'après le dépôt, 500 tokens de sortie prennent 3 à 8 s à écrire ; ici 5 s. Sans <i>streaming</i>, l\'utilisateur regarde une roue tourner 5 s, puis tout tombe d\'un coup. Avec, le service fait suivre chaque token dès qu\'il le reçoit, par <i>Server-Sent Events</i> (SSE : une réponse HTTP qui reste ouverte et envoie ses lignes au fil de l\'eau). Le premier token arrive à 0,3 s. La durée totale n\'a pas changé ; l\'attente ressentie, si.',
      show: ['stream'], chart: { stream: [{ curve: [[0, 0], [5, 0], [5, 500]], color: 'grey', dash: true }, { curve: [[0.3, 0], [5, 500]], color: 'green' }, { dot: [0.3, 0], color: 'green' },
        say(0.1, -115, '1er token : 0,3 s', 'green', 'start'), say(2.1, 330, 'avec streaming', 'green', 'end'), say(4.85, 60, 'sans : rien avant 5 s', 'grey', 'end'), say(5.15, 540, '500 tokens', 'ink', 'start')] },
      metrics: { Attente: '0,3 s au lieu de 5 s', 'Appels au modèle': '1', Coût: '–' } },
    { name: 'Le fournisseur tombe : réessayer en espaçant', text: 'Le fournisseur répond 429 (trop de requêtes) ou 500 (panne chez lui). On réessaie, mais pas tout de suite : on attend 1 s, puis 2 s, puis 4 s, le double à chaque fois. C\'est l\'<i>exponential backoff</i>, avec 3 nouveaux essais au plus, soit 1 + 2 + 4 = <b>7 s</b> d\'attente au pire. À chaque attente on ajoute un petit délai tiré au hasard, le <i>jitter</i> : sans lui, mille clients coupés au même instant reviendraient tous à la même seconde et feraient retomber le service.',
      show: ['wait'], chart: { wait: [{ bar: [1, 1], color: 'red', label: '1 s' }, { bar: [2, 2], color: 'red', label: '2 s' }, { bar: [3, 4], color: 'red', label: '4 s' },
        say(1, -0.55, 'essai 2'), say(2, -0.55, 'essai 3'), say(3, -0.55, 'essai 4'), say(1.5, 4.8, '× 2 à chaque échec', 'red')] },
      metrics: { Attente: ['1 + 2 + 4 = 7 s', 'bad'], 'Appels au modèle': '4 essais', Coût: '–' } },
    { name: 'Toujours en panne : le modèle de secours', text: 'Quatre échecs : on n\'insiste plus, on passe au suivant de la <i>fallback chain</i>. Celle du dépôt : claude-sonnet-5, puis gpt-4o, puis gpt-4o-mini, puis une réponse en cache, puis un message « service indisponible ». Chaque cran perd en qualité et gagne en disponibilité : l\'utilisateur reçoit toujours quelque chose. Même règle pour les pièces annexes : cache en panne, on appelle le modèle directement ; base de documents en panne, on répond sans contexte. Une pièce secondaire ne fait jamais tomber le chemin principal.',
      show: ['phone', 'pipe', 'llm', 'llm2'], cells: { pipe: { '4,0': 'hot' } }, state: { llm: 'hot', llm2: 'ok' }, badge: { llm: '4 échecs', llm2: 'répond' },
      flow: [{ path: ['pipe', 'llm'], kind: 'panne' }, { path: ['llm2', 'pipe', 'phone'], kind: 'réponse' }],
      metrics: { Attente: '7 s + le secours', 'Appels au modèle': '4 + 1', Coût: '–' } },
    { name: 'Une ligne de journal par requête', text: 'Dernière étape, pour chaque requête : une ligne avec son identifiant, le prompt et le modèle utilisés, les tokens entrés et sortis, la latence, cache touché ou non, le verdict des filtres, le coût. Ici 1 500 tokens en entrée à 2,50 $ le million et 400 en sortie à 10 $ le million : 0,00375 + 0,004 = <b>0,00775 $</b>. De ces lignes sort le tableau de bord. Les cibles du dépôt : latence médiane (P50) sous 2 s ; P99, la latence que 99 % des requêtes battent, sous 10 s ; plus de 30 % de réponses servies par le cache ; moins de 5 % de requêtes bloquées ; moins de 0,01 $ par requête.',
      show: ['pipe', 'log', 'dash'], cells: { pipe: { '6,0': 'on' }, log: { '5,0': 'on' } }, lit: ['pipe>log', 'log>dash'], badge: { dash: 'P50 · P99 · coût' },
      metrics: { Attente: '2,1 s', 'Appels au modèle': '1', Coût: '0,00775 $' } },
    { name: 'La facture, avant de lancer', text: 'Avec le coût d\'une requête, tu calcules la facture avant d\'ouvrir. Chiffres du dépôt : 10 000 utilisateurs par jour × 5 questions = 50 000 requêtes. Le cache en sert 35 % : restent 32 500 appels payés. 32 500 × 0,00775 $ × 30 jours = <b>7 556 $</b> par mois. Sans cache : 50 000 × 0,00775 × 30 = 11 625 $. Ce calcul dit si le produit tient debout ; le journal dit ensuite si la réalité le suit.',
      show: ['bill'], chart: { bill: [{ bar: [1, 11625], label: '11 625 $' }, { bar: [2, 7556], color: 'green', label: '7 556 $' },
        say(1, -1000, 'sans cache'), say(2, -1000, 'cache à 35 %'), say(1, -2500, '50 000 appels'), say(2, -2500, '32 500 appels')] },
      metrics: { Attente: '–', 'Appels au modèle': '32 500 / jour', Coût: ['7 556 $ / mois', 'good'] } },
  ],
}
}
