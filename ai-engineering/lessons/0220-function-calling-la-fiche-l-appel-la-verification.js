// The scene of the lesson: one function call followed from the question to the answer, then an error, two calls at once and the guards.
// From the repo's lesson and its code (read, not run): the question about the weather in Tokyo and the invented « around 15 degrees »,
// the tool get_weather (city: string, required; units: celsius or fahrenheit), the checks of validate_tool_arguments in their order
// (known tool, required present, type, enum), Tokyo = 18 °C cloudy humidity 72 and London = 12 °C rainy in its table,
// the error CITY_NOT_FOUND with its suggestions (the known cities that start with the first three letters: « Toky » gives tokyo, redone by hand),
// UNKNOWN_TOOL for a tool that is not registered, FORBIDDEN for the path ../etc/passwd, max_iterations = 5.
// Invented here: the ids c1 and c2, the tool name delete_user, and the count of calls to the model (2 for one tool round, 3 for two rounds).
// The picture: the user, your code (a laptop), the model (a server) and the weather service (a cloud) as their models;
// the card is the text that travels or that your code reads at that step, one line per row.
// Blue = what the model reads or writes, yellow = the call to the tool, green = a result or a check that passes, red = refused or failed.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const card = (...lines) => ({ card: [0, 1, 2, 3].map((n) => [lines[n] || '']) })
const rows = (tint, ...list) => Object.fromEntries(list.map((r) => [`${r},0`, tint]))
const ALL = ['user', 'app', 'model', 'api', 'card'], CUT = ['user>model']
window.SCENE = {
  nodes: {
    user: { at: P(0, 0), kind: 'person', size: 1.6, label: 'Utilisateur' },
    app: { at: P(1.9, 0), kind: 'laptop', size: 1.3, label: 'Ton code' },
    model: { at: P(3.9, 0), kind: 'server', color: 'blue', size: 0.9, label: 'Modèle' },
    api: { at: P(3.9, 2.6), kind: 'cloud', color: 'yellow', size: 1.2, label: 'Météo' },
    card: { at: P(0.8, 4.6), kind: 'matrix', cw: 310, rows: [[''], [''], [''], ['']], label: 'Ce qui circule' },
  },
  links: [['user', 'model'], ['user', 'app'], ['app', 'model', 'both'], ['app', 'api', 'both']],
  metrics: ['Appels au modèle', 'Appels d\'outil', 'Vérification'],
  legend: { 'ce que lit le modèle': '#1d5fbf', 'appel d\'outil': '#b7791f', 'résultat': '#2e7d32' },
  steps: [
    { name: 'Le modèle seul invente', text: 'Tu demandes : « Quel temps fait-il à Tokyo ? » Un <i>LLM</i> ne fait qu\'écrire du texte, et ce qu\'il a appris date de plusieurs mois. Il répond donc quelque chose comme « environ 15 °C, vu la saison » : un chiffre inventé. Pour le vrai chiffre, il faut interroger un service météo, et ça, seul du code peut le faire.',
      show: ['user', 'model'], state: { model: 'hot' }, badge: { model: '« environ 15 °C »' }, flow: [{ path: ['user', 'model'], kind: 'ce que lit le modèle' }],
      metrics: { 'Appels au modèle': '1', 'Appels d\'outil': '0', 'Vérification': '–' } },
    { name: 'La fiche de l\'outil', text: 'Ton code envoie au modèle la question <b>et</b> la fiche de chaque outil (<i>tool definition</i>), écrite en JSON Schema : un nom, une description, et pour chaque argument son type, ses valeurs permises (<i>enum</i>) et s\'il est obligatoire (<i>required</i>). Ici <b>get_weather</b> : city est un texte obligatoire, units vaut celsius ou fahrenheit. Le modèle lit la description pour décider quand appeler : c\'est un prompt, elle doit être précise.',
      show: ALL, cut: CUT, rows: card('name : get_weather', 'description : météo d\'une ville', 'city : string, obligatoire', 'units : celsius | fahrenheit'), cells: { card: rows('on', 0, 1, 2, 3) },
      flow: [{ path: ['user', 'app', 'model'], kind: 'ce que lit le modèle' }],
      metrics: { 'Appels au modèle': '1', 'Appels d\'outil': '0', 'Vérification': '–' } },
    { name: 'Le modèle écrit un appel', text: 'Comme dans <a href="0008-boucle-agent.html">la boucle d\'un agent</a>, le modèle ne répond pas : il écrit un <i>tool call</i>. C\'est du JSON, rien de plus : le nom de l\'outil, les arguments, et un identifiant (ici c1, inventé). Le modèle <b>n\'exécute rien</b> : il déclare une intention, et c\'est ton code qui la reçoit.',
      show: ALL, cut: CUT, rows: card('tool call · id : c1', 'name : get_weather', 'arguments : { city : "Tokyo" }'), cells: { card: rows('on', 0, 1, 2) }, state: { model: 'on' }, badge: { model: 'get_weather("Tokyo")' },
      flow: [{ path: ['model', 'app'], kind: 'appel d\'outil' }] },
    { name: 'Ton code vérifie d\'abord', text: 'Ces arguments sortent d\'un modèle : on les vérifie contre la fiche <b>avant</b> d\'exécuter, dans l\'ordre du code du dépôt. L\'outil est-il connu ? Chaque argument obligatoire est-il là ? Chaque argument a-t-il le bon type ? Sa valeur est-elle dans l\'enum ? Ici tout passe. Avec { city : "Tokyo", units : "kelvin" }, refus : kelvin n\'est pas dans l\'enum. Avec { }, refus : city manque.',
      show: ALL, cut: CUT, rows: card('outil get_weather : connu', 'city : présent', 'city : "Tokyo" est un string', 'units : absent, facultatif'), cells: { card: rows('ok', 0, 1, 2, 3) }, state: { app: 'on' }, badge: { app: '4 contrôles' },
      metrics: { 'Vérification': ['4 sur 4', 'good'] } },
    { name: 'L\'outil s\'exécute', text: 'Ton code appelle maintenant la vraie fonction, get_weather("Tokyo"), qui interroge le service météo. Le résultat est un objet JSON : 18 °C, nuageux, 72 % d\'humidité (la table du dépôt). Il est rangé dans la conversation avec l\'identifiant c1 de l\'appel auquel il répond.',
      show: ALL, cut: CUT, rows: card('résultat · id : c1', 'temp_c : 18', 'condition : "cloudy"', 'humidity : 72'), cells: { card: rows('ok', 0, 1, 2, 3) }, state: { api: 'ok' },
      flow: [{ path: ['app', 'api'], kind: 'appel d\'outil' }, { path: ['api', 'app'], kind: 'résultat' }],
      metrics: { 'Appels d\'outil': '1' } },
    { name: 'Le modèle rédige', text: 'Ton code rappelle le modèle avec toute la conversation : la question, son tool call, le résultat. Cette fois il a le vrai chiffre et rédige : « Il fait 18 °C et le ciel est nuageux à Tokyo. » Deux appels au modèle, un appel d\'outil : c\'est le tour complet du <i>function calling</i>.',
      show: ALL, cut: CUT, rows: card('question : temps à Tokyo ?', 'tool call c1 : get_weather("Tokyo")', 'résultat c1 : 18, cloudy', 'réponse : 18 °C, nuageux'), cells: { card: { ...rows('on', 0, 1, 2), ...rows('ok', 3) } }, state: { model: 'ok' }, badge: { user: '18 °C, nuageux' },
      flow: [{ path: ['app', 'model'], kind: 'ce que lit le modèle' }, { path: ['model', 'app', 'user'], kind: 'résultat' }],
      metrics: { 'Appels au modèle': '2' } },
    { name: 'Une erreur est un résultat', text: 'Le modèle écrit « Toky ». La vérification passe (c\'est bien un texte), mais le service ne connaît pas cette ville. L\'outil ne plante pas : il renvoie un résultat d\'erreur avec un code et, ici, les villes connues qui commencent par les trois premières lettres, « tok » : tokyo. Le modèle lit ce message, corrige et rappelle avec "Tokyo". Une réponse vide ou un « ça a échoué » ne lui aurait rien appris.',
      show: ALL, cut: CUT, rows: card('tool call : { city : "Toky" }', 'error : true', 'code : CITY_NOT_FOUND', 'suggestions : [ "tokyo" ]'), cells: { card: { ...rows('on', 0), ...rows('hot', 1, 2, 3) } }, state: { api: 'hot' }, badge: { model: 'nouvel appel : "Tokyo"' },
      flow: [{ path: ['api', 'app', 'model'], kind: 'résultat' }],
      metrics: { 'Appels au modèle': '3', 'Appels d\'outil': '2', 'Vérification': '–' } },
    { name: 'Deux appels d\'un coup', text: '« Quel temps à Tokyo et à Londres ? » Le modèle peut écrire <b>deux</b> tool calls dans la même réponse (<i>parallel function calling</i>). Ton code exécute les deux, si possible en même temps, et renvoie les deux résultats, chacun avec l\'identifiant de son appel : c\'est ce qui permet de les apparier. Le modèle est appelé 2 fois au lieu de 3.',
      show: ALL, cut: CUT, rows: card('c1 : get_weather("Tokyo")', 'c2 : get_weather("London")', 'résultat c1 : 18, cloudy', 'résultat c2 : 12, rainy'), cells: { card: { ...rows('on', 0, 1), ...rows('ok', 2, 3) } }, state: { api: 'ok' }, badge: { model: '2 tool calls' },
      flow: [{ path: ['model', 'app', 'api'], kind: 'appel d\'outil' }, { path: ['api', 'app'], kind: 'résultat' }],
      metrics: { 'Appels au modèle': ['2 au lieu de 3', 'good'], 'Appels d\'outil': '2' } },
    { name: 'Les garde-fous', text: 'C\'est le modèle qui choisit quoi exécuter : ton code borne ce choix. Seuls les outils enregistrés existent (une liste fermée) : un autre nom revient en erreur UNKNOWN_TOOL. Chaque outil refuse ce qui sort de son rôle : lire « ../etc/passwd » revient FORBIDDEN. Et la boucle compte ses tours : 5 au plus dans le code du dépôt. Jamais d\'outil « exécute n\'importe quelle fonction » ni de SQL écrit par le modèle envoyé tel quel.',
      show: ALL, cut: CUT, rows: card('delete_user(…) : UNKNOWN_TOOL', 'lire "../etc/passwd" : FORBIDDEN', 'units : "kelvin" : hors enum', 'tour 6 : coupé (maximum 5)'), cells: { card: rows('hot', 0, 1, 2, 3) }, state: { app: 'hot' }, badge: { app: 'refuse' },
      metrics: { 'Appels au modèle': '–', 'Appels d\'outil': ['0', 'good'], 'Vérification': ['4 refus', 'bad'] } },
  ],
}
}
