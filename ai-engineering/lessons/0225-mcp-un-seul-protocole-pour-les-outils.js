// The scene of the lesson: one run of the Model Context Protocol, from discovery to a tool call.
// From the repo's lesson and its code/main.py (read, not run): the host / client / server split, the three primitives
// (tools add and delete_user, resource config://app, prompt code_review), the JSON-RPC envelope, params._meta on every request
// (protocol version 2026-07-28 + client capabilities), server/discover, the list in name order with ttlMs 30000 and cacheScope private,
// the call add(40, 2) -> {"sum": 42}, the ids 1, 2, 3 (the client counts its requests), the errors -32602 and -32022,
// the version 2025-11-25 sent to a server that only knows 2026-07-28, destructiveHint on delete_user.
// INVENTED example: the three hosts and three services of the first grid and their counts (3 x 3 = 9, 3 + 3 = 6), id 4 and user_id 7.
// The grid of adapters and every message are matrices (a table, a list of lines); the user, the host, the model and the server are their models.
// Blue is a request, green a result, red an error or what must be stopped.
// The user stands where the model stands: the last step shows him in its place, the others show the model.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const lines = (...l) => [0, 1, 2, 3, 4].map((n) => [l[n] || ''])
const HEAD = ['', 'base', 'agenda', 'fichiers']
const grid = (cell) => [HEAD, ...['chat', 'IDE', 'agent'].map((h) => [h, cell, cell, cell])]
const ALL = ['host', 'llm', 'mcp', 'msg']
window.SCENE = {
  nodes: {
    grid: { at: G(0, 4.4), kind: 'matrix', cw: 84, size: 1.25, rows: grid('code'), label: 'Hosts × services' },
    user: { at: G(-4.2, 0), kind: 'person', size: 2, label: 'Toi' },
    llm: { at: G(-4.2, 0), kind: 'server', color: 'blue', label: 'Modèle (LLM)' },
    host: { at: G(-0.6, 0), kind: 'laptop', size: 1.4, label: 'Host + client MCP' },
    mcp: { at: G(3.6, 0), kind: 'server', color: 'yellow', label: 'Serveur MCP' },
    surface: { at: G(0, 4.4), kind: 'matrix', cw: 330, rows: [['tools · add, delete_user'], ['resources · config://app'], ['prompts · code_review']], label: 'Ce que le serveur publie' },
    msg: { at: G(0, 5.4), kind: 'matrix', cw: 330, rows: lines(), label: 'Le message' },
  },
  links: [['user', 'host', 'both'], ['llm', 'host', 'both'], ['host', 'mcp', 'both']],
  metrics: ['Code à écrire', 'Méthode', 'Réponse'],
  legend: { 'requête': '#1d5fbf', 'résultat': '#2e7d32', 'erreur, à arrêter': '#c4242a' },
  steps: [
    { name: 'Un adaptateur par paire', text: 'Trois applications à base de <i>LLM</i> (un chat, un IDE, un agent) veulent chacune lire une base, un agenda et des fichiers. Sans règle commune, chaque paire demande son propre code : comment lister les outils, les appeler, lire une erreur. 3 × 3 = <b>9</b> adaptateurs (exemple inventé). Une application de plus en ajoute 3 d\'un coup.',
      show: ['grid'], cells: { grid: Object.fromEntries([1, 2, 3].flatMap((r) => [1, 2, 3].map((c) => [`${r},${c}`, 'hot']))) },
      metrics: { 'Code à écrire': ['9', 'bad'], Méthode: '–', Réponse: '–' } },
    { name: 'Un protocole : chacun le parle une fois', text: '<i>MCP</i> (<i>Model Context Protocol</i>) fixe une seule façon de se parler. Chaque application écrit <b>un</b> client MCP, chaque service <b>un</b> serveur MCP, et n\'importe quel client comprend n\'importe quel serveur. 3 + 3 = <b>6</b> morceaux de code au lieu de 9. Avec 10 applications et 50 services : 60 au lieu de 500.',
      show: ['grid'], rows: { grid: grid('·') }, cells: { grid: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,0': 'ok', '2,0': 'ok', '3,0': 'ok' } },
      metrics: { 'Code à écrire': ['6', 'good'] } },
    { name: 'Les pièces', text: 'Le <i>host</i> est l\'application : il tient le modèle et l\'écran. Dans le host, un <i>client</i> MCP parle à <b>un</b> serveur. Le serveur publie trois sortes de choses : des <i>tools</i> (des actions à appeler), des <i>resources</i> (des contenus à lire, rangés par adresse) et des <i>prompts</i> (des modèles de texte prêts à remplir). Ici, le serveur de démonstration du dépôt.',
      show: ['host', 'llm', 'mcp', 'surface'], state: { mcp: 'on' },
      metrics: { 'Code à écrire': '–' } },
    { name: 'Une requête JSON-RPC', text: 'Tout message est du <i>JSON-RPC</i> : un petit objet JSON avec un <b>id</b>, une <b>method</b> (ce qu\'on demande) et des <b>params</b>. Le host ne connaît pas encore ce serveur : il commence par <code>server/discover</code>. Dans les params, un bloc <code>_meta</code> dit quelle version du protocole il parle et ce qu\'il sait faire.',
      show: ALL, rows: { msg: lines('jsonrpc : "2.0"', 'id : 1', 'method : "server/discover"', '_meta · protocolVersion : "2026-07-28"', '_meta · clientCapabilities : {}') },
      cells: { msg: { '2,0': 'on' } }, cut: ['llm>host'], flow: [{ path: ['host', 'mcp'], kind: 'requête' }],
      metrics: { Méthode: 'server/discover', Réponse: '–' } },
    { name: 'Le serveur se présente', text: 'La réponse porte le <b>même id</b>, 1 : c\'est ainsi que le client sait à quelle question elle répond. Elle contient soit un <b>result</b>, soit une <b>error</b>. Ici le serveur annonce les versions qu\'il gère, ce qu\'il publie et son nom. <code>resultType : complete</code> veut dire : c\'est fini, rien d\'autre à fournir.',
      show: ALL, rows: { msg: lines('id : 1', 'resultType : "complete"', 'supportedVersions : ["2026-07-28"]', 'capabilities : tools, resources, prompts', 'serverInfo : "demo-server"') },
      cells: { msg: { '0,0': 'ok' } }, cut: ['llm>host'], state: { mcp: 'ok' }, flow: [{ path: ['mcp', 'host'], kind: 'résultat' }],
      metrics: { Réponse: ['complete', 'good'] } },
    { name: 'La liste des outils', text: 'Deuxième requête, id 2 : <code>tools/list</code>. Le serveur rend ses outils, chacun avec un nom, une description et le schéma de ses arguments, toujours rangés dans le même ordre (par nom). <code>ttlMs : 30000</code> : le client peut garder cette liste 30 secondes sans la redemander. Le host donne ces descriptions au modèle, comme pour tout <i>function calling</i>.',
      show: ALL, rows: { msg: lines('id : 2', 'add · arguments a et b, entiers', 'delete_user · destructiveHint', 'ttlMs : 30000', 'cacheScope : "private"') },
      cells: { msg: { '1,0': 'ok', '2,0': 'ok' } }, badge: { llm: '2 outils connus' }, flow: [{ path: ['mcp', 'host', 'llm'], kind: 'résultat' }],
      metrics: { Méthode: 'tools/list', Réponse: ['2 outils', 'good'] } },
    { name: 'L\'appel : add(40, 2)', text: 'Le modèle n\'exécute rien : il écrit « appelle add avec 40 et 2 ». Le client MCP du host en fait une requête <code>tools/call</code>, id 3, avec le nom de l\'outil et ses arguments. Le serveur lance la fonction et rend <b>{"sum": 42}</b>, que le host remet au modèle. MCP a porté la demande ; c\'est le modèle qui a choisi l\'outil.',
      show: ALL, rows: { msg: lines('id : 3 · method : "tools/call"', 'name : "add"', 'arguments : { "a": 40, "b": 2 }', '_meta : version + capabilities', 'résultat : { "sum": 42 }') },
      cells: { msg: { '0,0': 'on', '4,0': 'ok' } }, state: { mcp: 'ok' }, badge: { llm: 'add(40, 2)', mcp: '{"sum": 42}' },
      flow: [{ path: ['llm', 'host', 'mcp'], kind: 'requête' }],
      metrics: { Méthode: 'tools/call', Réponse: ['sum = 42', 'good'] } },
    { name: 'Sans état : _meta à chaque fois', text: 'Tu as vu <code>_meta</code> dans les requêtes 1 et 3 : il voyage dans <b>chaque</b> requête. Le serveur ne garde aucune session et ne se souvient pas du discover. Sans <code>_meta</code> : erreur <b>−32602</b> (params invalides). Avec une version bien écrite mais qu\'il ne gère pas, « 2025-11-25 » : erreur <b>−32022</b>, avec la liste de celles qu\'il gère, pour que le client en choisisse une.',
      show: ALL, rows: { msg: lines('id : 4 · method : "tools/list"', '_meta absent', 'erreur −32602 · Invalid Params', '_meta · version "2025-11-25"', 'erreur −32022 · supported : 2026-07-28') },
      cells: { msg: { '1,0': 'on', '2,0': 'hot', '3,0': 'on', '4,0': 'hot' } }, cut: ['llm>host'], state: { mcp: 'hot' }, badge: { mcp: 'aucune session' },
      flow: [{ path: ['mcp', 'host'], kind: 'erreur, à arrêter' }],
      metrics: { Méthode: 'tools/list', Réponse: ['erreur', 'bad'] } },
    { name: 'Ce que MCP ne décide pas', text: 'Le protocole transporte ; il ne rend rien sûr. <code>delete_user</code> porte <code>destructiveHint</code> : c\'est au <b>host</b> de te demander ton accord avant d\'envoyer l\'appel. Et ce qu\'un outil ou une resource renvoie reste une donnée non fiable, jamais un ordre. Choisir l\'outil, approuver, vérifier les droits à chaque requête : tout cela reste au host et au serveur.',
      show: ['user', 'host', 'mcp', 'msg'], rows: { msg: lines('method : "tools/call"', 'name : "delete_user"', 'arguments : { "user_id": 7 }', 'annotation : destructiveHint', 'pas envoyé sans ton accord') },
      cells: { msg: { '3,0': 'hot', '4,0': 'hot' } }, cut: ['host>mcp'], state: { host: 'hot' }, badge: { host: 'tu approuves ?' },
      flow: [{ path: ['host', 'user'], kind: 'erreur, à arrêter' }],
      metrics: { Méthode: 'tools/call', Réponse: ['en attente', 'bad'] } },
  ],
}
}
