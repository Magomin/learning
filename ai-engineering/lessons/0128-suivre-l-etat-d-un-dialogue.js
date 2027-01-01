// The scene of the lesson: dialogue state tracking, the slot table a booking bot keeps in sync turn after turn.
// From the repo's lesson and its code/main.py: the four slots (cuisine, area, price, people), the first dialogue and its four turns, its expected final state
// {italian, north, moderate, 4}, the update rule (a slot is rewritten only when its extractor finds a value in the turn), the extractors (lists of words,
// the cuisines tried in the order italian, chinese, indian, thai) and Joint Goal Accuracy. The states after each turn are recomputed here by applying those rules by hand.
// INVENTED for the example: the tracker of step 6 that misses the correction (JGA 2/4 = 50 %, slots right 14/16 = 87,5 %), the sentence
// « Not Italian, Chinese instead. » of step 7 (the repo's rule answers italian), and the 10 tokens per turn of step 8 (10 + 20 + 30 + 40 = 100).
// The picture: the user, the bot and the LLM are their models, what the user says a line between brackets, each word an extractor spots a token, the state a matrix
// (its first row is the header). Blue: what this turn writes. Green: right. Red: wrong.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const TURNS = ['I want a cheap restaurant in the north.', 'Italian food please.', 'Actually make it moderate pricing.', 'For four people.']
const table = (cuisine, area, price, people) => [['slot', 'valeur'], ['cuisine', cuisine], ['area', area], ['price', price], ['people', people]]
const said = (text) => [[text]]
const JGA = [['tour', 'price prédit', 'attendu', 'fiche juste ?'], ['1', 'cheap', 'cheap', 'oui'], ['2', 'cheap', 'cheap', 'oui'], ['3', 'cheap', 'moderate', 'non'], ['4', 'cheap', 'moderate', 'non']]
window.SCENE = {
  nodes: {
    user: { at: G(-5, 4.6), kind: 'person', size: 1.8, label: 'Utilisateur' },
    bot: { at: G(-1.4, 4.8), kind: 'server', color: 'grey', label: 'Bot' },
    say: { at: G(-2.6, 2.8), kind: 'matrix', cw: 300, rows: said(''), label: 'ce que dit l\'utilisateur' },
    cheap: { at: G(-4, 4.8), kind: 'token', text: 'cheap', color: 'blue', label: '→ price' },
    north: { at: G(-1.2, 4.8), kind: 'token', text: 'north', color: 'blue', label: '→ area' },
    ital: { at: G(-2.6, 4.8), kind: 'token', text: 'Italian', color: 'blue', label: '→ cuisine' },
    moder: { at: G(-2.6, 4.8), kind: 'token', text: 'moderate', color: 'blue', label: '→ price' },
    four: { at: G(-2.6, 4.8), kind: 'token', text: 'four people', color: 'blue', label: '→ people' },
    state: { at: G(4.2, 5.4), kind: 'matrix', cw: 100, rows: table('–', '–', '–', '–'), label: 'State : la fiche du bot' },
    score: { at: G(0, 5.4), kind: 'matrix', cw: 96, rows: JGA, label: 'un tracker qui rate la correction' },
    hist: { at: G(-2.6, 3.4), kind: 'matrix', cw: 340, rows: TURNS.map((t, k) => [(k + 1) + ' · ' + t]), label: 'tout l\'historique, relu à chaque tour' },
    llm: { at: G(-2.6, 6.3), kind: 'server', color: 'grey', label: 'LLM + schéma' },
  },
  links: [['user', 'bot', 'both'], ['bot', 'state'], ['hist', 'llm'], ['llm', 'state']],
  metrics: ['Tour', 'Ce tour écrit', 'Slots remplis'],
  steps: [
    { name: 'La fiche du bot', text: 'Un bot qui réserve un restaurant ne peut rien lancer tant qu\'il n\'a pas quatre valeurs : le type de cuisine, le quartier, le prix, le nombre de personnes. Chacune est un <i>slot</i> : une case avec un nom, que le programme de réservation attend. L\'ensemble des cases est le <i>state</i> (l\'état) du dialogue. Le tenir à jour tour après tour, c\'est le <i>dialogue state tracking</i> (DST). Au départ tout est vide.',
      show: ['user', 'bot', 'state'], flow: [{ path: ['user', 'bot'] }],
      metrics: { Tour: '0', 'Ce tour écrit': '–', 'Slots remplis': '0 / 4' } },
    { name: 'Tour 1 : deux slots', text: 'L\'utilisateur dit : « I want a cheap restaurant in the north. » Le tracker à règles du dépôt a un <b>extracteur</b> par slot : une liste de mots à chercher dans la phrase. Celui de price trouve « cheap », celui de area trouve « north ». Ceux de cuisine et de people ne trouvent rien : leurs cases restent vides.',
      show: ['say', 'cheap', 'north', 'state'], rows: { say: said(TURNS[0]), state: table('–', 'north', 'cheap', '–') }, cells: { state: { '2,1': 'on', '3,1': 'on' } },
      metrics: { Tour: '1', 'Ce tour écrit': 'area, price', 'Slots remplis': '2 / 4' } },
    { name: 'Tour 2 : le reste ne bouge pas', text: '« Italian food please. » Seul l\'extracteur de cuisine trouve un mot. La règle de mise à jour tient en une ligne : <b>un slot n\'est réécrit que si ce tour en parle</b>. Area et price gardent donc north et cheap, alors que la phrase ne les répète pas. Un tracker qui repartirait d\'une fiche vide à chaque tour perdrait le quartier ici.',
      show: ['say', 'ital', 'state'], rows: { say: said(TURNS[1]), state: table('italian', 'north', 'cheap', '–') }, cells: { state: { '1,1': 'on' } },
      metrics: { Tour: '2', 'Ce tour écrit': 'cuisine', 'Slots remplis': '3 / 4' } },
    { name: 'Tour 3 : il se corrige', text: '« Actually make it moderate pricing. » L\'utilisateur change d\'avis. L\'extracteur de price trouve « moderate » : la nouvelle valeur <b>écrase</b> l\'ancienne, cheap disparaît. Elle ne s\'ajoute pas à côté, et les trois autres cases ne sont pas touchées. Le nombre de slots remplis ne change pas : 3.',
      show: ['say', 'moder', 'state'], rows: { say: said(TURNS[2]), state: table('italian', 'north', 'moderate', '–') }, cells: { state: { '3,1': 'on' } },
      metrics: { Tour: '3', 'Ce tour écrit': 'price (écrasé)', 'Slots remplis': '3 / 4' } },
    { name: 'Tour 4 : la fiche est pleine', text: '« For four people. » L\'extracteur de people cherche un nombre, en chiffres ou en lettres, suivi de « people » ou « guests » : il rend 4. La fiche vaut {italian, north, moderate, 4}, exactement ce que l\'utilisateur voulait. Le bot peut lancer la réservation. Un seul slot faux et il réservait la mauvaise table.',
      show: ['say', 'four', 'state'], rows: { say: said(TURNS[3]), state: table('italian', 'north', 'moderate', '4') }, cells: { state: { '1,1': 'ok', '2,1': 'ok', '3,1': 'ok', '4,1': 'ok' } },
      badge: { state: 'réservation lancée' },
      metrics: { Tour: '4', 'Ce tour écrit': 'people', 'Slots remplis': ['4 / 4', 'good'] } },
    { name: 'Noter un tracker : JGA', text: 'La note habituelle est la <i>Joint Goal Accuracy</i> (JGA) : la part des tours où <b>toute</b> la fiche est juste. C\'est tout ou rien. Exemple inventé : un tracker rate la correction du tour 3 et garde cheap. Tours 3 et 4 faux, car l\'erreur reste dans la fiche : JGA = 2 / 4 = <b>50 %</b>. Pourtant 14 cases sur 16 sont justes, soit 87,5 %. La JGA est sévère parce que la réservation l\'est aussi.',
      show: ['score'], cells: { score: { '1,3': 'ok', '2,3': 'ok', '3,3': 'hot', '4,3': 'hot', '3,1': 'hot', '4,1': 'hot' } },
      metrics: { Tour: '1 à 4', 'Ce tour écrit': 'cases justes : 14 / 16', 'Slots remplis': ['JGA : 2 / 4', 'bad'] } },
    { name: 'Là où les règles cassent', text: 'Phrase inventée : « Not Italian, Chinese instead. » L\'extracteur du dépôt essaie ses cuisines dans l\'ordre (italian, chinese, indian, thai) et rend la première dont un mot est dans la phrase : <b>italian</b>. Il ne lit pas le « Not ». Les règles marchent tant que l\'utilisateur parle comme prévu ; elles ne comprennent ni la négation, ni « the first one », ni un nom de restaurant jamais vu.',
      show: ['say', 'ital', 'state'], rows: { say: said('Not Italian, Chinese instead.'), state: table('italian', 'north', 'moderate', '4') }, cells: { state: { '1,1': 'hot' } }, state: { ital: 'hot' },
      metrics: { Tour: '5', 'Ce tour écrit': ['cuisine : italian', 'bad'], 'Slots remplis': '4 / 4' } },
    { name: 'Laisser un LLM réécrire la fiche', text: 'Aujourd\'hui on donne tout l\'historique à un <i>LLM</i> et on lui demande la fiche <b>entière</b>, dans un format imposé (un schéma : chaque slot, ses valeurs permises). Comme il relit tout, une correction ou un « Not » se règle tout seul. Le prix : relire grandit à chaque tour. Avec 10 tokens par tour (inventé), 4 tours coûtent 10 + 20 + 30 + 40 = 100 tokens lus, pas 40. Là où une erreur coûte cher (banque, santé), on garde des règles pour vérifier.',
      show: ['hist', 'llm', 'state'], rows: { state: table('italian', 'north', 'moderate', '4') }, cells: { state: { '1,1': 'ok', '2,1': 'ok', '3,1': 'ok', '4,1': 'ok' }, hist: { '2,0': 'on' } },
      state: { llm: 'ok' }, flow: [{ path: ['hist', 'llm'] }, { path: ['llm', 'state'] }],
      metrics: { Tour: '1 à 4', 'Ce tour écrit': 'toute la fiche', 'Slots remplis': ['4 / 4', 'good'] } },
  ],
}
}
