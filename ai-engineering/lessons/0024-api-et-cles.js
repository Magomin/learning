// The scene of the lesson: one call to an LLM API followed from start to finish, and where the key lives.
// From the repo's lesson and its code/first_api_call.py (read, not run): the four parts of a call, the endpoint
// https://api.anthropic.com/v1/messages, the headers x-api-key and anthropic-version: 2023-06-01, the body (model, max_tokens = 256,
// messages), the question « What is a neural network in one sentence? », the fields content[0].text, usage.input_tokens,
// usage.output_tokens and stop_reason, the variable ANTHROPIC_API_KEY, .env and .gitignore. The codes 401, 429, 400 and 500 and their
// fixes are those of its outputs/prompt-api-troubleshooter.md.
// Invented examples: the file name appel.py, the counts of 20 tokens in and 40 out. The key « sk-ant-FAUX » is a placeholder, not a key.
// The Windows forms ($env:… in PowerShell, Test-Path env:…) are ours: the repo gives only export.
// The parts of the call, the request, the response and the error codes are lists between brackets; the PC, the API's server and
// GitHub are their models.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const AT = P(0, 5.6), FOUR = [[''], [''], [''], ['']]
const list = (id, ...lines) => ({ [id]: [0, 1, 2, 3].map((n) => [lines[n] || '']) })
const REQ = ['POST api.anthropic.com/v1/messages', 'x-api-key: sk-ant-FAUX', 'anthropic-version: 2023-06-01', 'model · max_tokens: 256 · messages']
const ERR = ['401 · clé fausse ou absente', '429 · trop de requêtes : attendre', '400 · requête mal écrite', '500 · panne du serveur : réessayer']
window.SCENE = {
  nodes: {
    pc: { at: P(0, 0), kind: 'laptop', size: 1.5, label: 'Ton code' },
    api: { at: P(4.1, 2.6), kind: 'server', color: 'blue', label: 'Serveur de l\'API' },
    hub: { at: P(4.1, 2.6), kind: 'cloud', size: 1.3, color: 'grey', label: 'GitHub public' },
    parts: { at: AT, kind: 'matrix', cw: 310, rows: [['1 · endpoint : l\'adresse du serveur'], ['2 · API key : qui tu es'], ['3 · request body : ta demande'], ['4 · response body : sa réponse']], label: 'Un appel, quatre morceaux' },
    where: { at: AT, kind: 'matrix', cw: 310, rows: FOUR, label: 'Où la clé est écrite' },
    req: { at: AT, kind: 'matrix', cw: 310, rows: FOUR, label: 'La requête (HTTP)' },
    resp: { at: AT, kind: 'matrix', cw: 310, rows: FOUR, label: 'La réponse (JSON)' },
    err: { at: AT, kind: 'matrix', cw: 310, rows: ERR.map((l) => [l]), label: 'Les codes d\'erreur' },
  },
  links: [['pc', 'api', 'both'], ['pc', 'hub']],
  metrics: ['Code HTTP', 'Tokens en entrée', 'Tokens en sortie'],
  legend: { 'la requête': '#1d5fbf', 'la réponse': '#2e7d32', 'la clé fuit': '#c4242a' },
  steps: [
    { name: 'Un appel, quatre morceaux', text: 'Un <i>LLM</i> comme Claude ne tourne pas sur ton PC : ton code lui écrit par Internet, à travers une <i>API</i> (la porte qu\'un service ouvre aux programmes). Tous les fournisseurs marchent pareil. Chaque appel a quatre morceaux : l\'<i>endpoint</i> (l\'adresse), l\'<i>API key</i> (la clé), le <i>request body</i> (ta demande) et le <i>response body</i> (la réponse).',
      show: ['pc', 'api', 'parts'],
      flow: [{ path: ['pc', 'api'], kind: 'la requête' }, { path: ['api', 'pc'], kind: 'la réponse' }],
      metrics: { 'Code HTTP': '–', 'Tokens en entrée': '–', 'Tokens en sortie': '–' } },
    { name: 'La clé dit qui paie', text: 'L\'API key est une longue chaîne de caractères qui désigne ton compte : le serveur facture celui dont la clé arrive. Qui la lit peut donc dépenser à ta place. Écrite dans appel.py, elle part avec le fichier au premier <code>git push</code>, et sur un dépôt public tout le monde la lit. (« sk-ant-FAUX » est un faux : une vraie clé ne se montre jamais.)',
      show: ['pc', 'hub', 'where'], rows: list('where', 'appel.py :', 'api_key = "sk-ant-FAUX"'), cells: { where: { '1,0': 'hot' } }, state: { hub: 'hot' }, badge: { pc: 'git push', hub: 'clé lisible' },
      flow: [{ path: ['pc', 'hub'], kind: 'la clé fuit' }] },
    { name: 'La clé sort du code', text: 'La règle : jamais de clé dans le code. Elle va dans une <i>variable d\'environnement</i>, une valeur que le terminal garde et prête aux programmes qu\'il lance. PowerShell : <code>$env:ANTHROPIC_API_KEY = "sk-ant-..."</code> (Git Bash : <code>export</code>, comme dans le dépôt). Ou dans un fichier <code>.env</code>, à condition d\'écrire son nom dans <code>.gitignore</code> : git ne l\'envoie plus.',
      show: ['pc', 'hub', 'where'], rows: list('where', '.env :', 'ANTHROPIC_API_KEY=sk-ant-FAUX', '.gitignore :', '.env'), cells: { where: { '1,0': 'ok', '3,0': 'ok' } }, cut: ['pc>hub'], state: { pc: 'ok' }, badge: { pc: 'clé hors du code', hub: 'rien à lire' } },
    { name: 'La requête part', text: 'Ton code lit la clé dans la variable et envoie une requête <i>HTTP</i>, le protocole des pages web, de type POST (un envoi de données). L\'endpoint : api.anthropic.com/v1/messages. La clé voyage dans un en-tête (<i>header</i>), <code>x-api-key</code>. Le body est du <i>JSON</i> (du texte structuré) : le modèle choisi, <code>max_tokens</code> = 256, et la question.',
      show: ['pc', 'api', 'req'], rows: list('req', ...REQ), cells: { req: { '1,0': 'on' } }, state: { pc: 'on' }, badge: { pc: 'lit la variable' },
      flow: [{ path: ['pc', 'api'], kind: 'la requête' }] },
    { name: 'La réponse revient', text: 'Le serveur vérifie la clé, fait tourner le modèle et renvoie le code 200 (tout va bien) avec du JSON. Le texte est dans <code>content[0].text</code>. <code>usage</code> compte les <i>tokens</i>, les morceaux de mots qui servent d\'unité de facturation : ici 20 en entrée et 40 en sortie (nombres inventés), deux prix différents. <code>max_tokens</code> plafonnait la sortie à 256.',
      show: ['pc', 'api', 'resp'], rows: list('resp', 'content[0].text : la phrase', 'usage.input_tokens : 20', 'usage.output_tokens : 40', 'stop_reason : pourquoi il s\'arrête'), cells: { resp: { '0,0': 'ok' } }, state: { api: 'ok' }, badge: { api: '200' },
      flow: [{ path: ['api', 'pc'], kind: 'la réponse' }],
      metrics: { 'Code HTTP': ['200', 'good'], 'Tokens en entrée': '20', 'Tokens en sortie': '40' } },
    { name: 'Le SDK écrit la requête pour toi', text: 'Un <i>SDK</i> est la librairie du fournisseur : <code>pip install anthropic</code>. Avec lui tu n\'écris que <code>client.messages.create(model=…, max_tokens=256, messages=[…])</code>. Il ajoute lui-même l\'adresse, la version et la clé, qu\'il va lire dans <code>ANTHROPIC_API_KEY</code>. C\'est la même requête HTTP : la connaître sert le jour où il faut déboguer.',
      show: ['pc', 'api', 'req'], rows: list('req', ...REQ), cells: { req: { '0,0': 'on', '1,0': 'on', '2,0': 'on' } }, state: { pc: 'on' }, badge: { pc: 'le SDK écrit 3 lignes' },
      flow: [{ path: ['pc', 'api'], kind: 'la requête' }],
      metrics: { 'Code HTTP': '–', 'Tokens en entrée': '–', 'Tokens en sortie': '–' } },
    { name: 'Mauvaise clé : 401', text: 'Avec une clé fausse ou absente, le serveur ne lance pas le modèle : il répond 401. Premier réflexe : la variable existe-t-elle dans <b>ce</b> terminal ? <code>Test-Path env:ANTHROPIC_API_KEY</code> répond True ou False sans afficher la clé. Une variable posée avec <code>$env:</code> ne vaut que pour la fenêtre où tu l\'as tapée.',
      show: ['pc', 'api', 'err'], cells: { err: { '0,0': 'hot' } }, state: { api: 'hot' }, badge: { pc: 'variable vide', api: '401' },
      flow: [{ path: ['api', 'pc'], kind: 'la réponse' }],
      metrics: { 'Code HTTP': ['401', 'bad'], 'Tokens en entrée': '0', 'Tokens en sortie': '0' } },
    { name: 'Trop de requêtes : 429', text: 'Chaque compte a un <i>rate limit</i> : un nombre maximal de requêtes par minute. Au-delà, le serveur répond 429 ; on attend, puis on renvoie. Un agent, qui appelle l\'API en boucle, y arrive vite. Les deux autres codes à connaître : 400, ton request body est mal écrit (un nom de modèle faux, par exemple) ; 500, la panne est chez le serveur, on réessaie plus tard.',
      show: ['pc', 'api', 'err'], cells: { err: { '1,0': 'hot' } }, state: { api: 'hot' }, badge: { pc: 'attendre, renvoyer', api: '429' },
      flow: [{ path: ['api', 'pc'], kind: 'la réponse' }],
      metrics: { 'Code HTTP': ['429', 'bad'] } },
  ],
}
}
