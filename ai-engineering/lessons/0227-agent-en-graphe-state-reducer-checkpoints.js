// The scene of the lesson: the agent loop redrawn as an explicit graph (nodes agent and tools, a conditional edge, a state with a reducer, a checkpointer).
// The graph (agent -> tools -> agent, a router that sends to tools on a tool call and to END otherwise), the reducer that appends (add_messages),
// « forgetting it is the most common bug », interrupt_before=["tools"], thread_id, MemorySaver for tests and Postgres / SQLite / Redis for the rest,
// and forking from an earlier checkpoint are the repo's lesson (LangGraph).
// The refund of order 1042 (45 €), its four messages and the thread « cmd-1042 » are an INVENTED example.
// Counts, by hand: the run is agent, tools, agent = 3 nodes, so 3 checkpoints written after a node (c1, c2, c3) and 2 LLM calls (agent runs twice).
// Messages after each node: 1 + 1 = 2, 2 + 1 = 3, 3 + 1 = 4. Without the reducer the first update replaces the list: 1 message left.
// Fork from c1: what follows is tools, agent = 2 nodes run again, 1 LLM call instead of 2.
// The count of checkpoints is the repo's simple rule (one per node transition); the library also writes some at the entry of a run, left out here.
// The state and the checkpoint log are matrices (lists of lines), the LLM a server, the tool an outside service (a cloud), the checkpointer a database, START and END two chips.
// Blue is the state that travels, green what is saved, red what is lost.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const U = 'U · rembourse la commande 1042', CALL = 'A · refund(1042, 45 €)', SEEN = 'T · remboursé : 45 €', ANSWER = 'A · c\'est fait, 45 € rendus'
const lines = (n, ...texts) => Array.from({ length: n }, (_, k) => [texts[k] || ''])
const C1 = 'c1 · après agent · 2 messages', C2 = 'c2 · après tools · 3 messages', C3 = 'c3 · après agent · 4 messages'
const graph = { 'agent>tools': 'tool call', 'agent>end': 'sinon' }
window.SCENE = {
  nodes: {
    start: { at: G(-4.3, 2.1), kind: 'token', text: 'START' },
    agent: { at: G(-1.3, 2.5), kind: 'server', color: 'blue', label: 'agent (LLM)' },
    tools: { at: G(3.6, 2.5), kind: 'cloud', size: 1.5, color: 'yellow', label: 'tools' },
    end: { at: G(3.6, 5.8), kind: 'token', text: 'END' },
    human: { at: G(0.7, 6.8), kind: 'person', size: 1.8, label: 'Relecteur' },
    store: { at: G(-3.3, 6.3), kind: 'database', color: 'green', label: 'Checkpointer' },
    state: { at: G(0, 7.6), kind: 'matrix', cw: 290, rows: lines(3), label: 'state : messages' },
    log: { at: G(0, 11.6), kind: 'matrix', cw: 290, rows: lines(5), label: 'thread « cmd-1042 »' },
  },
  links: [['start', 'agent'], ['agent', 'tools', 'both'], ['agent', 'end']],
  metrics: ['Messages', 'Checkpoints', 'Nœud suivant'],
  legend: { 'le state qui circule': '#1d5fbf', 'sauvé': '#2e7d32', 'perdu': '#c4242a' },
  steps: [
    { name: 'Une boucle sans prise', text: 'Tu connais la <a href="0008-boucle-agent.html">boucle d\'un agent</a> : le modèle demande un outil, le programme l\'exécute, on recommence. Écrite en <code>while True</code>, elle n\'a aucune prise. Exemple inventé : un client écrit « rembourse la commande 1042 ». L\'outil <code>refund</code> part tout de suite, 45 €, sans qu\'un humain ait dit oui. Et si le programme plante, la liste de messages, qui n\'était qu\'en mémoire, disparaît.',
      show: ['agent', 'tools', 'state'], rows: { state: lines(3, U, CALL, SEEN) }, cells: { state: { '*,0': 'hot' } }, state: { tools: 'hot' }, badge: { tools: 'refund : déjà parti', state: 'en mémoire seulement' },
      flow: [{ path: ['agent', 'tools'], kind: 'perdu' }],
      metrics: { Messages: '3', Checkpoints: ['0', 'bad'], 'Nœud suivant': '–' } },
    { name: 'Le même agent, dessiné en graphe', text: 'Rien ne change dans l\'agent : on écrit seulement sa boucle comme un <b>graphe</b>. Deux <i>nodes</i> (nœuds), chacun une fonction : <code>agent</code> appelle le modèle, <code>tools</code> exécute l\'outil demandé. Et des <i>edges</i> (arêtes). De <code>tools</code> on revient toujours à <code>agent</code>. De <code>agent</code>, une petite fonction, le routeur, regarde le dernier message : un <i>tool call</i> (une demande d\'outil) ? direction <code>tools</code>. Sinon, <code>END</code>.',
      show: ['start', 'agent', 'tools', 'end'], link: graph, badge: { agent: 'routeur' },
      metrics: { Messages: '–', Checkpoints: '–' } },
    { name: 'Le state : ce qui passe de nœud en nœud', text: 'Entre les nœuds circule le <i>state</i> (l\'état) : ici une seule case, <code>messages</code>, la liste de messages. Chaque nœud reçoit <b>tout</b> le state et ne rend qu\'une <b>mise à jour partielle</b>. Le nœud <code>agent</code> lit le message du client (U) et rend un seul message : sa demande d\'outil, <code>refund(1042, 45 €)</code>.',
      show: ['agent', 'state'], rows: { state: lines(3, U) }, cells: { state: { '0,0': 'on' } }, state: { agent: 'on' }, badge: { agent: 'rend 1 message' },
      flow: [{ path: ['state', 'agent'], kind: 'le state qui circule' }],
      metrics: { Messages: '1', 'Nœud suivant': 'agent' } },
    { name: 'Le reducer : ajouter', text: 'Comment mêler cette mise à jour au state ? C\'est le rôle du <i>reducer</i> de la case : une fonction (ancien, nouveau) → résultat. Pour <code>messages</code>, on choisit un reducer qui <b>ajoute</b> à la fin (<code>add_messages</code> dans LangGraph, la librairie que suit le dépôt). 1 message + 1 message = <b>2</b>. Le routeur voit un tool call en dernier : le nœud suivant est <code>tools</code>.',
      show: ['agent', 'state'], rows: { state: lines(3, U, CALL) }, cells: { state: { '1,0': 'on' } }, badge: { state: '1 + 1 = 2 messages' },
      flow: [{ path: ['agent', 'state'], kind: 'le state qui circule' }],
      metrics: { Messages: ['2', 'good'], 'Nœud suivant': 'tools' } },
    { name: 'Sans reducer : écraser', text: 'Si tu ne déclares pas de reducer, celui par défaut <b>remplace</b> l\'ancienne valeur par la nouvelle. La liste d\'un message est remplacée par la liste d\'un message : il en reste <b>1</b>, et la demande du client a disparu. Aucune erreur ne s\'affiche. Le dépôt dit que c\'est le bug le plus courant : toute case qui est une liste à faire grandir a besoin de son reducer.',
      show: ['agent', 'state'], rows: { state: lines(3, CALL) }, cells: { state: { '0,0': 'hot' } }, state: { agent: 'hot' }, badge: { state: 'U écrasé : 1 message' },
      flow: [{ path: ['agent', 'state'], kind: 'perdu' }],
      metrics: { Messages: ['1', 'bad'] } },
    { name: 'Un checkpoint après chaque nœud', text: 'Comme le graphe est explicite, le programme qui l\'exécute sait où il en est. Après chaque nœud, il écrit un <i>checkpoint</i> : une copie du state entier, rangée par un <i>checkpointer</i> sous un <i>thread_id</i> (l\'identifiant de la conversation, ici « cmd-1042 »). Premier checkpoint, c1 : 2 messages, nœud suivant <code>tools</code>. En mémoire pour les tests ; dans Postgres, SQLite ou Redis dès que ça doit survivre à un redémarrage.',
      show: ['agent', 'store', 'log'], rows: { log: lines(5, C1) }, cells: { log: { '0,0': 'ok' } }, state: { store: 'ok' },
      flow: [{ path: ['agent', 'store'], kind: 'sauvé' }],
      metrics: { Messages: '2', Checkpoints: ['1', 'good'], 'Nœud suivant': 'tools' } },
    { name: 'Interrupt : la pause avant l\'effet', text: 'Tu marques <code>tools</code> avec <code>interrupt_before</code> : le graphe s\'arrête <b>avant</b> d\'exécuter ce nœud. Le remboursement n\'est pas parti. Un relecteur lit l\'appel en attente, <code>refund(1042, 45 €)</code>. Pendant ce temps le programme peut s\'éteindre : tout est dans c1. Une pause placée <b>après</b> <code>tools</code> arriverait trop tard, l\'argent serait déjà rendu.',
      show: ['agent', 'tools', 'human', 'store', 'log'], rows: { log: lines(5, C1) }, cells: { log: { '0,0': 'ok' } }, cut: ['agent>tools'], badge: { tools: 'pas lancé', human: 'j\'approuve ?' }, state: { human: 'on' },
      flow: [{ path: ['store', 'human'], kind: 'le state qui circule' }],
      metrics: { 'Nœud suivant': 'tools (pause)' } },
    { name: 'Reprendre avec le même thread_id', text: 'Le relecteur approuve. Tu rappelles le graphe avec le même <i>thread_id</i> et l\'ordre de reprendre : il relit c1 et repart de là, sans rejouer le premier appel au modèle. <code>tools</code> rembourse (c2, 3 messages), <code>agent</code> relit tout et répond (c3, 4 messages). Le routeur ne voit plus de tool call : <code>END</code>. Trois nœuds, trois checkpoints.',
      show: ['agent', 'tools', 'end', 'store', 'log'], link: graph, rows: { log: lines(5, C1, C2, C3) }, cells: { log: { '1,0': 'ok', '2,0': 'ok' } }, state: { tools: 'ok', store: 'ok' }, badge: { tools: '45 € rendus' },
      flow: [{ path: ['tools', 'agent', 'end'], kind: 'le state qui circule' }],
      metrics: { Messages: '4', Checkpoints: ['3', 'good'], 'Nœud suivant': 'END' } },
    { name: 'Time-travel : repartir d\'un checkpoint', text: 'L\'historique du thread reste lisible. Pour comprendre un mauvais run, tu repars d\'un ancien checkpoint : c\'est le <i>time-travel</i>. Depuis c1, ce qui précède n\'est pas recalculé ; seuls <code>tools</code> et <code>agent</code> tournent à nouveau, sur une nouvelle branche (c2′, c3′) : <b>1</b> appel au modèle au lieu de 2. Attention, rejouer <code>tools</code>, c\'est relancer l\'outil pour de vrai : garde l\'interrupt devant lui.',
      show: ['store', 'log'], rows: { log: lines(5, C1, C2, C3, 'c2′ · après tools · 3 messages', 'c3′ · après agent · 4 messages') }, cells: { log: { '0,0': 'ok', '3,0': 'on', '4,0': 'on' } }, badge: { store: 'on repart de c1' },
      metrics: { Checkpoints: '3 + 2', 'Nœud suivant': '–' } },
  ],
}
}
