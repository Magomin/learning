// The scene of the lesson: one task drawn the way each of four agent frameworks would draw it, then who routes, what state survives, and the repo's decision tree.
// The task (a short brief with its sources; four steps plan, search, write, cite; three roles researcher, writer, editor) is the repo's first exercise.
// The four core abstractions (a graph, an org chart, a chat, one agent with its tools), who decides the next step in each, what state each keeps,
// « LLM-selected routing costs extra tokens per turn » and the order of the decision tree (code/main.py: recommend) are the repo's lesson. The four frameworks are the ones the repo calls dominant in 2026: its claim, dated.
// INVENTED figures: the count of calls. Hypothesis, said in the step: one LLM call per step of work, and one more call each time a manager LLM chooses who goes next.
// 4 steps: 4 calls when the code routes, 4 + 4 = 8 when a manager LLM routes. The three lines of the chat are invented too.
// The tree is the repo's, shortened: its « dialogue » and « roles » branches also ask for no typed state, and its « agno » branch for no roles and no dialogue.
// Our task through it: 4 calls (not <= 2), no resume / pause / fanout, no dialogue, roles yes -> CrewAI. With a human approval added -> LangGraph, asked earlier in the tree.
// A graph is chips linked by arrows with its checkpointer (a database), roles and chatting agents are people, a single agent a server with its tools, the counts bars, the tree and the tables matrices.
// Green is what fits, red what you pay or lose.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const one = (...texts) => texts.map((t) => [t])
const TREE = one('≤ 2 appels, rien d\'autre → Python simple', 'reprise, pause, parallèle → LangGraph', 'dialogue → AutoGen', 'rôles → CrewAI', 'agent seul + mémoire → Agno', 'sinon → LangGraph')
window.SCENE = {
  nodes: {
    task: { at: G(0, 5.6), kind: 'matrix', cw: 290, rows: one('plan · quoi chercher', 'search · trouver les sources', 'write · écrire 200 mots', 'cite · lier chaque source'), label: 'La tâche : un brief sourcé' },
    plan: { at: G(-3.2, 3.2), kind: 'token', text: 'plan' }, search: { at: G(0.2, 3.2), kind: 'token', text: 'search' },
    write: { at: G(0.2, 5.6), kind: 'token', text: 'write' }, cite: { at: G(-3.2, 5.6), kind: 'token', text: 'cite' },
    ckpt: { at: G(3.5, 5.2), kind: 'database', color: 'green', label: 'Checkpointer' },
    boss: { at: G(0, 2.8), kind: 'person', size: 2, label: 'manager' },
    r1: { at: G(-3, 6.2), kind: 'person', size: 2, label: 'researcher' }, r2: { at: G(0, 6.2), kind: 'person', size: 2, label: 'writer' }, r3: { at: G(3, 6.2), kind: 'person', size: 2, label: 'editor' },
    a1: { at: G(-2.8, 3.8), kind: 'person', size: 2, label: 'writer' }, a2: { at: G(2.8, 3.8), kind: 'person', size: 2, label: 'critic' },
    chat: { at: G(0, 7.8), kind: 'matrix', cw: 290, rows: one('writer · voici le brief', 'critic · il manque une source', 'writer · corrigé, deux sources'), label: 'Le state : le chat' },
    solo: { at: G(0, 3.8), kind: 'server', color: 'blue', label: 'agent' },
    web: { at: G(-3, 6.4), kind: 'cloud', size: 1.5, color: 'yellow', label: 'outil search' }, mem: { at: G(3, 6.4), kind: 'database', color: 'green', label: 'Sessions' },
    calls: { at: G(0, 6.6), kind: 'chart', w: 7, h: 4.6, x: [0.3, 4.3], y: [0, 9.5], ticks: { y: [4, 8] }, axes: { y: 'appels LLM par run' } },
    kept: { at: G(0, 6.4), kind: 'matrix', cw: 160, rows: [['Framework', 'State gardé'], ['LangGraph', 'checkpoints'], ['CrewAI', 'texte entre tâches'], ['AutoGen', 'historique du chat'], ['Agno', 'sessions']], label: 'Après un redémarrage' },
    tree: { at: G(0, 6.8), kind: 'matrix', cw: 330, rows: TREE, label: 'L\'arbre du dépôt, de haut en bas' },
  },
  links: [['plan', 'search'], ['search', 'write'], ['write', 'cite'], ['boss', 'r1'], ['boss', 'r2'], ['boss', 'r3'], ['a1', 'a2', 'both'], ['solo', 'web', 'both'], ['solo', 'mem', 'both']],
  metrics: ['Qui choisit la suite', 'Appels LLM', 'Choix'],
  legend: { 'convient': '#2e7d32', 'ce que tu paies ou perds': '#c4242a' },
  steps: [
    { name: 'Une tâche, plusieurs appels', text: 'Tu veux un brief de 200 mots avec ses sources : c\'est l\'exercice du dépôt. Il faut quatre étapes, donc plusieurs appels à un <i>LLM</i> (le modèle de langage), et quelque chose qui les enchaîne. Quatre <i>frameworks</i> d\'agents proposent de le faire (ceux que le dépôt donne comme dominants en 2026). Ils montrent tous la même démo. Ce qui les sépare, c\'est le <b>dessin</b> que chacun te fait faire.',
      show: ['task'],
      metrics: { 'Qui choisit la suite': '?', 'Appels LLM': '4', Choix: '?' } },
    { name: 'LangGraph : un graphe', text: 'Avec LangGraph tu dessines un <b>graphe</b> : un nœud par étape, une flèche par transition, et un <i>state</i> (l\'état, vu dans <a href="0227-agent-en-graphe-state-reducer-checkpoints.html">la leçon précédente</a>) sauvé à chaque nœud par un checkpointer. C\'est <b>toi</b> qui écris chaque transition, dans le code. Le prix : il faut connaître le chemin avant de savoir ce que fera l\'agent.',
      show: ['plan', 'search', 'write', 'cite', 'ckpt'], state: { ckpt: 'ok' },
      flow: [{ path: ['plan', 'search', 'write', 'cite'], kind: 'convient' }],
      metrics: { 'Qui choisit la suite': 'toi' } },
    { name: 'CrewAI : un organigramme', text: 'Avec CrewAI tu dessines une petite <b>équipe</b> : des rôles, chacun avec sa fiche de poste (but, personnage), et des tâches. En mode séquentiel, tu fixes l\'ordre à l\'écriture. En mode hiérarchique, un manager, lui-même un LLM, distribue le travail. Entre les rôles, ce qui passe est surtout du texte : un state plus riche, il faut le bricoler.',
      show: ['boss', 'r1', 'r2', 'r3'], state: { boss: 'on' }, badge: { boss: 'qui travaille ?' },
      metrics: { 'Qui choisit la suite': 'toi ou un manager' } },
    { name: 'AutoGen : une conversation', text: 'Avec AutoGen tu dessines un <b>chat</b> : deux agents ou plus se parlent chacun leur tour, jusqu\'à une condition d\'arrêt. Le writer propose, le critic corrige, et le résultat sort de l\'échange. Personne n\'a écrit le chemin : il naît de qui parle ensuite. Le state, c\'est l\'historique du chat, rien de plus.',
      show: ['a1', 'a2', 'chat'], cells: { chat: { '1,0': 'on' } }, state: { a2: 'on' }, badge: { a2: 'il manque une source' },
      metrics: { 'Qui choisit la suite': 'le chat' } },
    { name: 'Agno : un agent et ses outils', text: 'Avec Agno tu dessines <b>une seule boîte</b> : un agent, ses outils accrochés, et une mémoire déjà branchée (les sessions et ce qu\'il sait de l\'utilisateur sont gardés sans rien écrire). C\'est l\'agent qui choisit la suite, en choisissant son prochain outil. Rapide à monter ; moins à l\'aise dès qu\'il faut un graphe à branches.',
      show: ['solo', 'web', 'mem'], state: { solo: 'on' }, badge: { solo: 'quel outil ?' },
      metrics: { 'Qui choisit la suite': 'l\'agent' } },
    { name: 'Un LLM qui route, ça se paie', text: 'Première question pour choisir : <b>qui décide de l\'étape suivante ?</b> Si c\'est ton code, la décision est gratuite. Si c\'est un LLM (un manager, ou celui qui choisit qui parle), chaque décision est un appel de plus. Exemple inventé : 4 étapes, 1 appel par étape, 1 appel du manager avant chacune. 4 appels d\'un côté, 4 + 4 = <b>8</b> de l\'autre, pour le même brief.',
      show: ['calls'],
      chart: { calls: [{ bar: [1, 4], label: '4', color: 'grey' }, { bar: [2.3, 8], label: '8', color: 'red' }, { bar: [2.3, 4], color: 'grey' },
        { text: [1, -0.75], label: 'ton code', color: 'grey' }, { text: [2.3, -0.75], label: 'un LLM', color: 'grey' }, { text: [2.75, 5.8], label: '+ 4 pour router', color: 'red', anchor: 'start' }] },
      metrics: { 'Qui choisit la suite': '–', 'Appels LLM': ['4 ou 8', 'bad'] } },
    { name: 'Ce qui survit à un redémarrage', text: 'Deuxième question : <b>que doit-il rester si le programme s\'arrête ?</b> LangGraph garde des checkpoints : reprise, pause pour un humain et retour en arrière sont fournis. Agno garde les sessions d\'une conversation, pas l\'état d\'un graphe. CrewAI et AutoGen ne gardent, d\'origine, que du texte passé entre tâches ou l\'historique du chat : reprendre un travail au milieu, c\'est à toi de l\'écrire.',
      show: ['kept'], cells: { kept: { '1,*': 'ok', '2,1': 'hot', '3,1': 'hot' } },
      metrics: { 'Appels LLM': '4' } },
    { name: 'L\'arbre du dépôt, sur notre brief', text: 'Le dépôt range ces questions dans un arbre, lu de haut en bas : on s\'arrête à la première ligne vraie. Notre brief : 4 appels, donc pas « 2 au plus ». Pas de reprise, de pause ni de travail en parallèle. Pas de dialogue. Des rôles distincts (researcher, writer, editor) : oui. Réponse : <b>CrewAI</b>, en mode séquentiel, où c\'est toi qui fixes l\'ordre.',
      show: ['tree'], cells: { tree: { '3,0': 'ok' } },
      metrics: { Choix: ['CrewAI', 'good'] } },
    { name: 'Une contrainte de plus, un autre choix', text: 'Maintenant, un humain doit approuver la recherche avant l\'écriture. Même tâche, mêmes rôles, mais la deuxième ligne devient vraie avant qu\'on arrive aux rôles : <b>LangGraph</b>. Ce que le state doit supporter passe avant la forme de l\'équipe. Et tout en haut de l\'arbre : deux appels et un outil, c\'est 30 lignes de Python, sans framework du tout.',
      show: ['tree'], cells: { tree: { '1,0': 'ok' } },
      metrics: { Choix: ['LangGraph', 'good'] } },
  ],
}
}
