// The scene of the lesson: the agent loop. The question, the tool call search("capital of France") and its result are the
// ReAct example of the repo's lesson; max_turns = 12 is the default of its code/main.py.
// The message buffer is drawn as what it is, a list between brackets that gains one line per message:
// U = user, A = assistant (the model), T = tool result. The user, the model and the tool are their models.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const U = 'U · capitale de la France ?', CALL = 'A · search("capital of France")', SEEN = 'T · Paris is the capital of France', ANSWER = 'A · Paris'
const list = (...messages) => ({ buf: [0, 1, 2, 3].map((n) => [messages[n] || '']) })
window.SCENE = {
  nodes: {
    user: { at: P(0, 0), kind: 'person', size: 2.2, label: 'Utilisateur' },
    buf: { at: P(0, 5.6), kind: 'matrix', cw: 250, rows: [[''], [''], [''], ['']], label: 'Messages (la liste)' },
    model: { at: P(4.1, 2.6), kind: 'server', color: 'blue', label: 'Modèle (LLM)' },
    tool: { at: P(3.5, 7.6), kind: 'database', color: 'yellow', label: 'Outil : search' },
  },
  links: [['user', 'model'], ['user', 'buf'], ['buf', 'model', 'both'], ['model', 'tool'], ['tool', 'buf']],
  metrics: ['Tour', 'Messages', 'Appels d\'outil'],
  legend: { 'ce que lit le modèle': '#1d5fbf', 'appel d\'outil': '#b7791f', 'résultat': '#2e7d32' },
  steps: [
    { name: 'Un modèle seul', text: 'On demande la capitale de la France à un <i>LLM</i> seul. Il répond de mémoire et s\'arrête. Il ne peut ni lire un fichier, ni chercher, ni vérifier : si sa mémoire est fausse ou périmée, il se trompe avec aplomb.',
      show: ['user', 'model'], state: { model: 'hot' }, badge: { model: 'répond de mémoire' }, flow: [{ path: ['user', 'model'], kind: 'ce que lit le modèle' }],
      metrics: { Tour: '–', Messages: '–', 'Appels d\'outil': '0' } },
    { name: 'La question entre dans la liste', text: 'Un agent garde tout dans une liste de messages qui grandit (<i>message buffer</i>). Premier message : la question de l\'utilisateur (U).',
      show: ['user', 'buf', 'model', 'tool'], rows: list(U), cells: { buf: { '0,0': 'on' } }, cut: ['user>model'], flow: [{ path: ['user', 'buf'], kind: 'ce que lit le modèle' }],
      metrics: { Tour: '0', Messages: '1' } },
    { name: 'Le modèle demande un outil', text: 'Le modèle lit toute la liste. Au lieu de répondre, il écrit un <i>tool call</i> : « exécute search("capital of France") ». Ce n\'est que du texte structuré, ajouté à la liste (A) ; le modèle lui-même n\'exécute rien.',
      show: ['user', 'buf', 'model', 'tool'], rows: list(U, CALL), cells: { buf: { '1,0': 'on' } }, cut: ['user>model'], state: { model: 'on' }, badge: { model: 'search("capital of France")' },
      flow: [{ path: ['buf', 'model'], kind: 'ce que lit le modèle' }],
      metrics: { Tour: '1', Messages: '2' } },
    { name: 'Le programme exécute l\'outil', text: 'Le programme autour du modèle (le <i>harness</i>) repère le tool call, lance le vrai outil avec ces arguments et attend son résultat.',
      show: ['user', 'buf', 'model', 'tool'], rows: list(U, CALL), cut: ['user>model'], state: { tool: 'on' }, badge: { tool: 'search en cours' },
      flow: [{ path: ['model', 'tool'], kind: 'appel d\'outil' }],
      metrics: { 'Appels d\'outil': '1' } },
    { name: 'Le résultat revient dans la liste', text: 'Le résultat, « Paris is the capital of France », est ajouté à la liste comme un message de plus (T) : l\'<i>observation</i>. Une erreur de l\'outil y entrerait de la même façon, pour que le modèle puisse la lire et réagir.',
      show: ['user', 'buf', 'model', 'tool'], rows: list(U, CALL, SEEN), cells: { buf: { '2,0': 'ok' } }, cut: ['user>model'], badge: { tool: 'Paris is the capital…' },
      flow: [{ path: ['tool', 'buf'], kind: 'résultat' }],
      metrics: { Messages: '3' } },
    { name: 'Encore un tour', text: 'Le modèle relit <b>toute</b> la liste, observation comprise. Cette fois il n\'écrit aucun tool call : il donne la réponse. Un tour sans tool call est une <i>stop condition</i> : la boucle s\'arrête.',
      show: ['user', 'buf', 'model', 'tool'], rows: list(U, CALL, SEEN, ANSWER), cells: { buf: { '3,0': 'on' } }, cut: ['user>model'], state: { model: 'ok' }, badge: { model: 'réponse : Paris' },
      flow: [{ path: ['buf', 'model'], kind: 'ce que lit le modèle' }],
      metrics: { Tour: '2', Messages: '4' } },
    { name: 'La réponse part', text: 'L\'utilisateur reçoit « Paris », cette fois appuyé sur une recherche et pas sur la seule mémoire du modèle. Toute la boucle : lire la liste, appeler un outil, ajouter le résultat, recommencer.',
      show: ['user', 'buf', 'model', 'tool'], rows: list(U, CALL, SEEN, ANSWER), cells: { buf: { '3,0': 'ok' } }, cut: ['user>model'], badge: { user: 'Paris' },
      flow: [{ path: ['buf', 'user'], kind: 'résultat' }] },
    { name: 'Et s\'il ne s\'arrête jamais ?', text: 'Un modèle peut redemander un outil à chaque tour, sans fin. Le harness compte donc les tours et coupe à une limite (<i>turn budget</i>) : 12 par défaut dans le code du dépôt. Sans elle, rien n\'arrête une boucle qui tourne en rond.',
      show: ['user', 'buf', 'model', 'tool'], rows: list('…', 'A · search(…)', 'T · …', 'A · search(…)'), cells: { buf: { '3,0': 'hot' } }, cut: ['user>model'], state: { model: 'hot' }, badge: { model: 'tour 12 : coupé' },
      metrics: { Tour: ['12 / 12', 'bad'], Messages: '–', 'Appels d\'outil': '12' } },
  ],
}
}
