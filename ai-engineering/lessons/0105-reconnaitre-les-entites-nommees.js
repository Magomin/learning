// The scene of the lesson: named entity recognition. The sentence « The New York City mayor visited OpenAI . », its two entities
// (New York City = GPE, OpenAI = ORG) and the dictionary lists (OpenAI is in the ORG list, no word of « New York City » is in the GPE list)
// are those of the repo's code/main.py; « Bank of America Tower » is the repo's example of a nested entity.
// Invented for this lesson: the model's prediction that stops at « New York », and the lone I-ORG on « OpenAI ». Their scores are computed
// from them: 7 labels right out of 8 = 87,5 % ; 1 exact entity out of 2 predicted and 2 true = precision 1/2, recall 1/2, F1 50 %.
// Each word is a token with its BIO label as badge; the entities read back are a matrix; the two scores are bars; the allowed pairs of labels a matrix.
// Blue = a place (GPE), green = an organisation (ORG), red = an error. P(column, row): a place on screen.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const WORDS = ['The', 'New', 'York', 'City', 'mayor', 'visited', 'OpenAI', '.'], NESTED = ['Bank', 'of', 'America', 'Tower']
const nodes = {}
WORDS.forEach((text, n) => { nodes['t' + n] = { at: P((n % 4) * 1.6, n < 4 ? 0 : 2.3), kind: 'token', text } })
NESTED.forEach((text, n) => { nodes['n' + n] = { at: P(n * 1.6, 0), kind: 'token', text } })
nodes.spans = { at: P(2.4, 5.6), kind: 'matrix', cw: 190, rows: [['entité', 'type'], ['', ''], ['', '']], label: 'Entités relues' }
nodes.score = { at: P(2.4, 6.5), kind: 'chart', w: 6, h: 2.8, x: [0, 3], y: [0, 100], ticks: { y: [50, 100] }, axes: { y: '%' } }
nodes.pairs = { at: P(2.4, 6.9), kind: 'matrix', cw: 80, rows: [['↓ puis →', 'O', 'I-GPE', 'I-ORG'], ['O', 'oui', 'non', 'non'], ['B-GPE', 'oui', 'oui', 'non'], ['I-GPE', 'oui', 'oui', 'non'], ['B-ORG', 'oui', 'non', 'oui']], label: 'Suites permises' }
const T = WORDS.map((_, n) => 't' + n), N = NESTED.map((_, n) => 'n' + n)
const tags = (ids, list) => Object.fromEntries(ids.map((id, n) => [id, list[n]]))
const GOLD = ['O', 'B-GPE', 'I-GPE', 'I-GPE', 'O', 'O', 'B-ORG', 'O']
const place = { t1: 'on', t2: 'on', t3: 'on' }, org = { t6: 'ok' }
const found = (a, b) => ({ spans: [['entité', 'type'], a, b] })
window.SCENE = {
  nodes,
  metrics: ['Entités vraies', 'Entités exactes', 'F1 par entité'],
  legend: { 'lieu (GPE)': '#1d5fbf', 'organisation (ORG)': '#2e7d32', 'erreur': '#c4242a' },
  steps: [
    { name: 'Des noms dans une phrase', text: 'La <i>Named Entity Recognition</i> (NER) sort d\'un texte les noms propres et dit leur type. Ici il y en a deux : « New York City », un lieu (type GPE, une ville ou un pays), et « OpenAI », une organisation (ORG). La difficulté : un nom peut tenir en plusieurs mots.',
      show: T, state: { ...place, ...org },
      metrics: { 'Entités vraies': '2', 'Entités exactes': '–', 'F1 par entité': '–' } },
    { name: 'Un label par mot : BIO', text: 'On ramène le problème à un choix par mot (par <i>token</i>). <b>B</b>-GPE : ce mot commence un lieu. <b>I</b>-GPE : il continue le lieu ouvert juste avant. <b>O</b> : il est hors de toute entité. C\'est le codage BIO (<i>Begin, Inside, Outside</i>).',
      show: T, state: { ...place, ...org }, badge: tags(T, GOLD) },
    { name: 'Relire les entités', text: 'On relit de gauche à droite. Un B ouvre une entité ; un I du même type l\'allonge ; tout autre label la ferme. On retrouve « New York City » et « OpenAI ». Le B sert à séparer deux noms collés : B-GPE, B-GPE fait deux lieux, pas un lieu de deux mots.',
      show: [...T, 'spans'], state: { ...place, ...org }, badge: tags(T, GOLD), rows: found(['New York City', 'GPE'], ['OpenAI', 'ORG']), cells: { spans: { '1,*': 'on', '2,*': 'ok' } } },
    { name: 'Première idée : un dictionnaire', text: 'Le plus simple : une liste de noms connus par type (un <i>gazetteer</i>). Dans celle du dépôt, « OpenAI » est rangé en ORG : trouvé. Mais ni « New », ni « York », ni « City » n\'y figurent : le lieu est manqué. Un nom absent de la liste n\'existe pas, et « Apple » serait ORG même dans une recette de tarte.',
      show: [...T, 'spans'], state: { t1: 'hot', t2: 'hot', t3: 'hot', ...org }, badge: tags(T, ['O', 'O', 'O', 'O', 'O', 'O', 'B-ORG', 'O']), rows: found(['OpenAI', 'ORG'], ['–', '–']), cells: { spans: { '1,*': 'ok' } },
      metrics: { 'Entités exactes': ['1 sur 2', 'bad'] } },
    { name: 'Un modèle qui lit des indices', text: 'Un modèle appris choisit le label de chaque mot d\'après des indices : la majuscule, la forme du mot (« OpenAI » → XxxxXX), le mot d\'avant, celui d\'après. Il trouve des noms jamais vus. Exemple inventé : il s\'arrête un mot trop tôt et rend « New York » au lieu de « New York City ».',
      show: [...T, 'spans'], state: { t1: 'on', t2: 'on', t3: 'hot', ...org }, badge: tags(T, ['O', 'B-GPE', 'I-GPE', 'O', 'O', 'O', 'B-ORG', 'O']), rows: found(['New York', 'GPE'], ['OpenAI', 'ORG']), cells: { spans: { '1,*': 'hot', '2,*': 'ok' } },
      metrics: { 'Entités exactes': ['1 sur 2', 'bad'] } },
    { name: 'Noter par entité, pas par mot', text: '7 labels sur 8 sont justes : 87,5 %. Mais une entité ne compte que si ses bords et son type sont exacts. Le modèle en propose 2, dont 1 exacte : précision 1/2. Il y en avait 2 vraies, 1 retrouvée : rappel 1/2. Le F1, qui résume les deux, vaut <b>50 %</b>. La note par mot flatte le modèle.',
      show: [...T, 'score'], state: { t1: 'on', t2: 'on', t3: 'hot', ...org }, badge: tags(T, ['O', 'B-GPE', 'I-GPE', 'O', 'O', 'O', 'B-ORG', 'O']),
      chart: { score: [{ bar: [0.9, 87.5], label: '87,5 %' }, { bar: [2.1, 50], label: '50 %' }, { text: [0.9, -16], label: 'par mot' }, { text: [2.1, -16], label: 'par entité' }] },
      metrics: { 'F1 par entité': ['50 %', 'bad'] } },
    { name: 'Les suites interdites', text: 'Un modèle qui choisit chaque label seul peut écrire O puis I-ORG : une suite sans B, que la relecture ignore. « OpenAI » est perdu. Un <i>CRF</i> ajoute un score à chaque paire de labels voisins et choisit la meilleure suite entière : il apprend que « O puis I-ORG » ne se voit jamais. Un B, lui, est toujours permis.',
      show: [...T, 'pairs'], state: { ...place, t6: 'hot' }, badge: tags(T, ['O', 'B-GPE', 'I-GPE', 'I-GPE', 'O', 'O', 'I-ORG', 'O']), cells: { pairs: { '1,3': 'hot' } },
      metrics: { 'Entités exactes': ['1 sur 2', 'bad'], 'F1 par entité': '–' } },
    { name: 'Ce que BIO ne peut pas écrire', text: '« Bank of America Tower » est un bâtiment (FAC) et contient « Bank of America », une organisation. Le mot « Bank » devrait porter B-FAC et B-ORG à la fois. Un seul label par mot : BIO ne sait pas écrire deux entités emboîtées (<i>nested</i>). Il faut alors un modèle qui note des morceaux de phrase entiers.',
      show: [...N, 'spans'], badge: tags(N, ['B-FAC', 'I-FAC', 'I-FAC', 'I-FAC']), rows: found(['Bank of America Tower', 'FAC'], ['Bank of America', 'ORG']), cells: { spans: { '2,*': 'hot' } },
      metrics: { 'Entités vraies': '2', 'Entités exactes': ['1 sur 2', 'bad'] } },
  ],
}
}
