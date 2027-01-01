// The scene of the lesson: one chatbot that routes each message to rules, to a FAQ or to an LLM agent, as the hybrid_respond of the repo's code/main.py does.
// From the repo: the ELIZA-style rules (3 of its 5 are shown) and their answers to « I feel tired » and « The sky is blue »; the four FAQ questions;
// the score (Jaccard: shared words ÷ distinct words of both) and its threshold 0.3; the five danger words; the four messages of its run and their routes
// (reset password → faq at 1.00, cancel my order → rule, what's the weather like → agent, I want a refund → rule).
// Recomputed here with the same formulas: « what's the weather like » scores 0, 0, 1/9 = 0.11, 0 (its words: what, s, the, weather, like).
// Invented here: the message « how can i reset my password », which scores 5/7 = 0.71, 3/9 = 0.33, 0, 1/10 = 0.10 against the four questions.
// The repo's agent is a stub: the bot's line for the weather message and the wording of the confirmation are descriptions, not outputs.
// The user is a person, the chatbot and the LLM are servers, the FAQ a database; the conversation, the rule table and the danger words are matrices, the scores bars.
// Blue is what is being read, green an answer found, red a failure or a risk.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const talk = (user, bot = '') => ({ chat: [['U · ' + user], [bot && 'B · ' + bot]] })
const RULES = [['motif, au début', 'réponse du bot'], ['my name is (X)', 'Nice to meet you, X.'], ['i feel (X)', 'Why do you feel X?'], ['(tout le reste)', 'Tell me more about that.']]
const bars = (values, best) => values.map((v, k) => ({ bar: [k + 1, v], label: v ? v.toFixed(2).replace('.', ',') : '0', color: k === best ? 'green' : 'white' }))
const say = (x, y, label, color = 'grey') => ({ text: [x, y], label, color, anchor: 'end' })
const BASE = ['chat', 'user', 'bot'], ALL = [...BASE, 'danger', 'faq', 'llm']
window.SCENE = {
  nodes: {
    chat: { at: G(0, 1.6), kind: 'matrix', cw: 320, rows: [[''], ['']] },
    user: { at: G(-2.7, 3.9), kind: 'person', size: 1.8, label: 'Utilisateur' },
    bot: { at: G(2.3, 4), kind: 'server', label: 'Chatbot' },
    rules: { at: G(0, 8.7), kind: 'matrix', cw: 184, rows: RULES, label: '3 des 5 règles du dépôt, lues dans l\'ordre' },
    scores: { at: G(0, 9.6), kind: 'chart', w: 7.6, h: 3.4, x: [0.4, 5.3], y: [0, 1.2], ticks: { y: [0.3, 1] }, axes: { y: 'score' },
      draw: [{ seg: [[0.4, 0.3], [5.3, 0.3]], dash: true, color: 'red' }, say(5.3, 0.37, 'seuil', 'red'),
        ...['password', 'cancel', 'return', 'arrive'].map((label, k) => ({ text: [k + 1, k % 2 ? -0.23 : -0.1], label, color: 'ink' }))] },
    danger: { at: G(-2.9, 10.3), kind: 'matrix', cw: 84, rows: [['delete'], ['cancel'], ['charge'], ['refund'], ['transfer']], label: 'Mots à risque' },
    faq: { at: G(0.2, 9.2), kind: 'database', color: 'green', label: 'FAQ' },
    llm: { at: G(3, 9.5), kind: 'server', color: 'blue', label: 'Agent LLM' },
  },
  links: [['user', 'bot', 'both'], ['bot', 'danger'], ['bot', 'faq'], ['bot', 'llm']],
  metrics: ['Route', 'Meilleur score FAQ', 'Seuil'],
  legend: { message: '#1d5fbf', 'réponse': '#2e7d32', 'action à risque': '#c4242a' },
  steps: [
    { name: 'Répondre à une phrase', text: 'Quelqu\'un écrit « I feel tired ». Un <i>chatbot</i> doit comprendre ce qu\'on lui veut, répondre, et parfois agir (annuler une commande, rembourser). Quatre familles ont été inventées l\'une après l\'autre, chacune pour réparer le pire défaut de la précédente. On suit des messages à travers elles.',
      show: BASE, rows: talk('I feel tired'), cells: { chat: { '0,0': 'on' } }, flow: [{ path: ['user', 'bot'], kind: 'message' }],
      metrics: { Route: '–', 'Meilleur score FAQ': '–', Seuil: '–' } },
    { name: 'Des règles : ELIZA, 1966', text: 'Première famille : une table écrite à la main. Le bot lit les règles dans l\'ordre ; la première dont le motif colle au début du message gagne. Ce que (X) attrape est recollé dans la réponse : « I feel tired » colle à « i feel (X) » avec X = tired, d\'où « Why do you feel tired? ». Aucune compréhension : un miroir.',
      show: [...BASE, 'rules'], rows: talk('I feel tired', 'Why do you feel tired?'), cells: { chat: { '1,0': 'ok' }, rules: { '2,*': 'ok' } }, flow: [{ path: ['bot', 'user'], kind: 'réponse' }],
      metrics: { Route: 'règle 2' } },
    { name: 'Hors des règles, plus rien', text: '« The sky is blue » ne colle à aucun motif : il tombe sur la dernière règle, celle qui attrape tout, et reçoit « Tell me more about that. ». Ajouter des règles couvre plus de phrases, jamais toutes : ALICE, en 1995, en comptait environ 40 000 écrites à la main, et chacune est à entretenir.',
      show: [...BASE, 'rules'], rows: talk('The sky is blue', 'Tell me more about that.'), cells: { chat: { '1,0': 'hot' }, rules: { '3,*': 'hot' } }, state: { bot: 'hot' },
      metrics: { Route: ['règle fourre-tout', 'bad'] } },
    { name: 'Chercher dans une FAQ', text: 'Deuxième famille, le <i>retrieval</i> : on garde des questions avec leur réponse déjà écrite, et on cherche la plus proche du message. Ici la proximité est le score de Jaccard : mots en commun ÷ mots différents des deux phrases. « how can i reset my password » contre « how do i reset my password » : 5 en commun, 7 en tout, <b>0,71</b>. Le bot rend la réponse rangée avec cette question.',
      show: [...BASE, 'scores'], rows: talk('how can i reset my password', 'Go to Settings > Security…'), cells: { chat: { '1,0': 'ok' } },
      chart: { scores: bars([5 / 7, 3 / 9, 0, 1 / 10], 0) },
      metrics: { Route: ['FAQ', 'good'], 'Meilleur score FAQ': '5/7 = 0,71', Seuil: '0,3' } },
    { name: 'Le seuil : savoir se taire', text: '« what\'s the weather like » ne partage qu\'un mot, « what », avec une seule des quatre questions : 1 ÷ 9 = <b>0,11</b>. Sous le seuil de 0,3, le bot ne rend rien. C\'est le réglage qui compte : sans seuil, il répondrait par la politique de retour à une question sur la météo. Une FAQ n\'invente rien, mais ne sait que ce qu\'on y a rangé.',
      show: [...BASE, 'scores'], rows: talk('what\'s the weather like', '(rien : score trop bas)'), cells: { chat: { '1,0': 'hot' } },
      chart: { scores: [...bars([0, 0, 1 / 9, 0], -1), say(5.3, 1, 'meilleur score : 0,11 < 0,3', 'red')] },
      metrics: { Route: ['aucune réponse', 'bad'], 'Meilleur score FAQ': ['1/9 = 0,11', 'bad'] } },
    { name: 'Générer : du seq2seq à l\'agent', text: 'Troisième famille : un réseau de neurones écrit la réponse mot à mot. Fluide, mais souvent vague ou hors sujet : les bots de 2016-2019 ont déçu. Quatrième, celle d\'aujourd\'hui : un <i>LLM</i> dans une boucle d\'agent, qui appelle des outils (ici, un service météo) et relit leur résultat avant de répondre. Il traite ce que personne n\'a prévu.',
      show: ALL, rows: talk('what\'s the weather like', 'réponse écrite par le LLM'), cells: { chat: { '1,0': 'on' } }, state: { llm: 'on' }, badge: { llm: 'appelle un outil' },
      flow: [{ path: ['bot', 'llm'], kind: 'message' }],
      metrics: { Route: 'agent LLM', 'Meilleur score FAQ': '0,11' } },
    { name: 'Ce qui casse, on le garde aux règles', text: 'Un LLM peut affirmer avoir fait une action qu\'il n\'a pas faite, ou obéir à un texte glissé dans un document qu\'il lit (<i>prompt injection</i>). Donc « cancel my order » ne lui arrive jamais : le mot « cancel » est dans la liste à risque, et le message part vers un déroulé fixe qui demande confirmation. Ce test passe avant tous les autres.',
      show: ALL, rows: talk('cancel my order', 'confirmation demandée'), cells: { chat: { '1,0': 'ok' }, danger: { '1,0': 'hot' } }, state: { llm: 'hot' }, badge: { llm: 'jamais pour ça' },
      flow: [{ path: ['bot', 'danger'], kind: 'action à risque' }],
      metrics: { Route: 'règles', 'Meilleur score FAQ': 'pas calculé' } },
    { name: 'Le routeur, dans l\'ordre', text: 'Un chatbot en production combine donc tout. <b>1</b> : un mot à risque ? Règles. <b>2</b> : sinon, un score FAQ d\'au moins 0,3 ? La réponse rangée. <b>3</b> : sinon, l\'agent LLM. Les quatre messages du dépôt : « how do i reset my password » part en FAQ (score 1), « cancel my order » et « I want a refund » aux règles, « what\'s the weather like » à l\'agent.',
      show: ALL, rows: talk('I want a refund', 'confirmation demandée'), cells: { chat: { '1,0': 'ok' }, danger: { '3,0': 'hot' } }, link: { 'bot>danger': '1', 'bot>faq': '2', 'bot>llm': '3' },
      flow: [{ path: ['bot', 'danger'], kind: 'action à risque' }],
      metrics: { Route: 'règles', 'Meilleur score FAQ': '–' } },
  ],
}
}
