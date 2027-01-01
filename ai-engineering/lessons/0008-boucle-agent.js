// The scene of the lesson: the agent loop. The question, the tool call search("capital of France") and its result are the
// ReAct example of the repo's lesson; max_turns = 12 is the default of its code/main.py.
// The message buffer is a pile of cells: U = user, A = assistant (the model), T = tool result.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const BUF = P(2.4, 1.7)
const msg = (n, color, text) => ({ at: [...BUF, 0.15 + n * 0.6], kind: 'cell', color, text })
window.SCENE = {
  nodes: {
    user: { at: P(0, 1.7), kind: 'crowd', size: 0.8, label: 'Utilisateur' },
    buf: { at: BUF, kind: 'slab', color: 'grey', label: 'Messages' },
    m1: msg(0, 'blue', 'U'), m2: msg(1, 'yellow', 'A'), m3: msg(2, 'green', 'T'), m4: msg(3, 'yellow', 'A'),
    model: { at: P(5, 0.2), color: 'blue', label: 'Modèle (LLM)' },
    tool: { at: P(6.9, 2.9), color: 'yellow', label: 'Outil : search' },
  },
  links: [['user', 'model'], ['user', 'buf'], ['buf', 'model', 'both'], ['model', 'tool'], ['tool', 'buf']],
  metrics: ['Tour', 'Messages', 'Appels d\'outil'],
  legend: { 'ce que lit le modèle': '#1d5fbf', 'appel d\'outil': '#b7791f', 'résultat': '#2e7d32' },
  steps: [
    { name: 'Un modèle seul', text: 'On demande la capitale de la France à un <i>LLM</i> seul. Il répond de mémoire et s\'arrête. Il ne peut ni lire un fichier, ni chercher, ni vérifier : si sa mémoire est fausse ou périmée, il se trompe avec aplomb.',
      show: ['user', 'model'], state: { model: 'hot' }, badge: { model: 'répond de mémoire' }, flow: [{ path: ['user', 'model'], kind: 'ce que lit le modèle' }],
      metrics: { Tour: '–', Messages: '–', 'Appels d\'outil': '0' } },
    { name: 'La question entre dans la liste', text: 'Un agent garde tout dans une liste de messages qui grandit (<i>message buffer</i>). Premier message : la question de l\'utilisateur (U).',
      show: ['user', 'buf', 'm1', 'model', 'tool'], cut: ['user>model'], flow: [{ path: ['user', 'buf'], kind: 'ce que lit le modèle' }],
      metrics: { Tour: '0', Messages: '1' } },
    { name: 'Le modèle demande un outil', text: 'Le modèle lit toute la liste. Au lieu de répondre, il écrit un <i>tool call</i> : « exécute search("capital of France") ». Ce n\'est que du texte structuré, ajouté à la liste (A) ; le modèle lui-même n\'exécute rien.',
      show: ['user', 'buf', 'm1', 'm2', 'model', 'tool'], cut: ['user>model'], state: { model: 'on' }, badge: { model: 'search("capital of France")' },
      flow: [{ path: ['buf', 'model'], kind: 'ce que lit le modèle' }],
      metrics: { Tour: '1', Messages: '2' } },
    { name: 'Le programme exécute l\'outil', text: 'Le programme autour du modèle (le <i>harness</i>) repère le tool call, lance le vrai outil avec ces arguments et attend son résultat.',
      show: ['user', 'buf', 'm1', 'm2', 'model', 'tool'], cut: ['user>model'], state: { tool: 'on' }, badge: { tool: 'search en cours' },
      flow: [{ path: ['model', 'tool'], kind: 'appel d\'outil' }],
      metrics: { 'Appels d\'outil': '1' } },
    { name: 'Le résultat revient dans la liste', text: 'Le résultat, « Paris is the capital of France », est ajouté à la liste comme un message de plus (T) : l\'<i>observation</i>. Une erreur de l\'outil y entrerait de la même façon, pour que le modèle puisse la lire et réagir.',
      show: ['user', 'buf', 'm1', 'm2', 'm3', 'model', 'tool'], cut: ['user>model'], state: { m3: 'ok' }, badge: { tool: 'Paris is the capital…' },
      flow: [{ path: ['tool', 'buf'], kind: 'résultat' }],
      metrics: { Messages: '3' } },
    { name: 'Encore un tour', text: 'Le modèle relit <b>toute</b> la liste, observation comprise. Cette fois il n\'écrit aucun tool call : il donne la réponse. Un tour sans tool call est une <i>stop condition</i> : la boucle s\'arrête.',
      show: ['user', 'buf', 'm1', 'm2', 'm3', 'm4', 'model', 'tool'], cut: ['user>model'], state: { model: 'ok' }, badge: { model: 'réponse : Paris' },
      flow: [{ path: ['buf', 'model'], kind: 'ce que lit le modèle' }],
      metrics: { Tour: '2', Messages: '4' } },
    { name: 'La réponse part', text: 'L\'utilisateur reçoit « Paris », cette fois appuyé sur une recherche et pas sur la seule mémoire du modèle. Toute la boucle : lire la liste, appeler un outil, ajouter le résultat, recommencer.',
      show: ['user', 'buf', 'm1', 'm2', 'm3', 'm4', 'model', 'tool'], cut: ['user>model'], state: { m4: 'ok' }, badge: { user: 'Paris' },
      flow: [{ path: ['buf', 'user'], kind: 'résultat' }] },
    { name: 'Et s\'il ne s\'arrête jamais ?', text: 'Un modèle peut redemander un outil à chaque tour, sans fin. Le harness compte donc les tours et coupe à une limite (<i>turn budget</i>) : 12 par défaut dans le code du dépôt. Sans elle, rien n\'arrête une boucle qui tourne en rond.',
      show: ['user', 'buf', 'm1', 'm2', 'm3', 'm4', 'model', 'tool'], cut: ['user>model'], state: { model: 'hot' }, badge: { model: 'tour 12 : coupé' },
      metrics: { Tour: ['12 / 12', 'bad'], Messages: '–', 'Appels d\'outil': '12' } },
  ],
}
}
