// The scene of the lesson: the three steps that turn a sentence into units a model can count: tokenizer, stemmer, lemmatizer.
// Everything is the repo's lesson's: the sentence « The cats weren't running at 3pm. », its regex tokenizer (letters with an inner
// apostrophe | digits | any other sign), step 1a of the Porter stemmer (sses -> ss, ies -> i, ss -> ss, s -> nothing, first match wins)
// and its lemma table keyed by (word, POS) with its fallback (VERB: drop « ing », NOUN: drop the final « s »). The table shown is an
// extract of 5 of its 10 lines. Every output was recomputed with a few lines of Python written from those rules.
// The picture: a word is a token (a chip), a set of rules or a dictionary is a table between brackets, an arrow goes from a word to what it becomes.
// Blue = the rule or line being read, green = a right output, red = a trap.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const WORDS = ['The', 'cats', 'weren\'t', 'running', 'at', '3', 'pm', '.']
const PAIRS = [['cats', 'cat'], ['caress', 'caress'], ['ponies', 'poni'], ['ran', 'run'], ['running', 'running'], ['watched', 'watched']]
const nodes = {
  sent: { at: px(0, 110), kind: 'token', text: 'The cats weren\'t running at 3pm.' },
  pat: { at: px(0, 310), kind: 'matrix', cw: 120, rows: [['motif', 'exemple'], ['1. lettres', 'weren\'t'], ['2. chiffres', '3'], ['3. autre signe', '.']], label: 'les 3 motifs' },
  rul: { at: px(0, 310), kind: 'matrix', cw: 120, rows: [['le mot finit par', 'il devient'], ['…sses', '…ss'], ['…ies', '…i'], ['…ss', '…ss'], ['…s', '…']], label: 'Porter, étape 1a' },
  lem: { at: px(0, 310), kind: 'matrix', cw: 84, rows: [['mot', 'POS', 'lemma'], ['ran', 'VERB', 'run'], ['running', 'VERB', 'run'], ['better', 'ADJ', 'good'], ['cats', 'NOUN', 'cat'], ['were', 'VERB', 'be']], label: 'table (extrait)' },
}
WORDS.forEach((word, n) => { nodes['t' + n] = { at: px(-150 + (n % 4) * 100, n < 4 ? 70 : 150), kind: 'token', text: word } })
PAIRS.forEach(([from, to], n) => { nodes['w' + n] = { at: px(-95, 100), kind: 'token', text: from }; nodes['s' + n] = { at: px(95, 100), kind: 'token', text: to } })
const ALL = WORDS.map((_, n) => 't' + n)
const pair = (n, table, result) => ({ show: ['w' + n, 's' + n, table], state: { ['s' + n]: result } })
window.SCENE = {
  nodes,
  links: PAIRS.map((_, n) => ['w' + n, 's' + n]),
  metrics: ['Outil', 'Entrée', 'Sortie'],
  legend: { 'la règle lue': '#1d5fbf', 'bon résultat': '#2e7d32', 'piège': '#c4242a' },
  steps: [
    { name: 'Le modèle lit des nombres', text: 'Un modèle ne lit pas « The cats weren\'t running at 3pm. » : il lit des nombres. Avant lui, il faut découper le texte en unités, les <i>tokens</i>, puis décider si « run », « running » et « ran » comptent pour le même mot. Trois outils font ce travail : le <i>tokenizer</i>, le <i>stemmer</i> et le <i>lemmatizer</i>.',
      show: ['sent'],
      metrics: { Outil: '–', 'Entrée': '1 phrase', Sortie: '–' } },
    { name: 'Tokenizer : trois motifs', text: 'Le tokenizer du dépôt avance dans le texte en essayant trois motifs, dans cet ordre : une suite de lettres (avec une apostrophe au milieu si des lettres la suivent) ; une suite de chiffres ; sinon, n\'importe quel autre signe, tout seul. Les espaces ne donnent rien. Sur notre phrase : <b>8 tokens</b>.',
      show: [...ALL, 'pat'],
      metrics: { Outil: 'tokenizer', Sortie: '8 tokens' } },
    { name: 'Ce que les motifs décident', text: '« weren\'t » reste entier : le motif 1 a prévu l\'apostrophe. « 3pm » se coupe en « 3 » et « pm », parce qu\'un motif prend les chiffres et un autre les lettres. Le point devient un token à lui seul. Une adresse comme https://example.com éclaterait en 7 morceaux : pour la garder entière, on ajoute un motif avant les trois autres.',
      show: [...ALL, 'pat'], state: { t2: 'ok', t5: 'hot', t6: 'hot' }, badge: { t2: 'reste entier', t5: '3pm coupé' }, cells: { pat: { '1,*': 'ok', '2,*': 'hot' } },
      metrics: { 'Entrée': '3pm', Sortie: ['3 + pm', 'bad'] } },
    { name: 'Stemmer : couper la fin', text: 'Un <i>stemmer</i> coupe la fin des mots avec des règles, sans rien comprendre. Voici la première étape du stemmer de Porter : quatre règles lues de haut en bas, la première qui convient gagne. « cats » ne finit ni par sses, ni par ies, ni par ss : la dernière règle enlève le s. Résultat : <b>cat</b>, le <i>stem</i>.',
      ...pair(0, 'rul', 'ok'), cells: { rul: { '4,*': 'on' } },
      metrics: { Outil: 'stemmer', 'Entrée': 'cats', Sortie: ['cat', 'good'] } },
    { name: 'L\'ordre des règles', text: '« caress » finit par s, mais aussi par ss. La règle ss est lue <b>avant</b> la règle s : elle garde le mot tel quel, et on s\'arrête là. Si la règle s passait d\'abord, on obtiendrait « cares ». Dans un stemmer, l\'ordre des règles compte plus que chaque règle prise seule.',
      ...pair(1, 'rul', 'ok'), cells: { rul: { '3,*': 'on' } },
      metrics: { 'Entrée': 'caress', Sortie: ['caress', 'good'] } },
    { name: 'Un stem n\'est pas un mot', text: '« ponies » finit par ies : la règle donne <b>poni</b>, qui n\'existe pas en anglais. Un stem sert à regrouper des mots, pas à être lu. Et aucune règle de fin de mot ne ramènera « ran » à « run » : il n\'y a rien à couper. Rapide, brutal, sans dictionnaire : c\'est la force et la limite du stemmer.',
      ...pair(2, 'rul', 'hot'), cells: { rul: { '2,*': 'on' } },
      metrics: { 'Entrée': 'ponies', Sortie: ['poni', 'bad'] } },
    { name: 'Lemmatizer : le dictionnaire', text: 'Un <i>lemmatizer</i> ramène un mot à sa forme du dictionnaire, le <i>lemma</i>, en consultant une table. La clé est le mot <b>et</b> sa nature grammaticale, le <i>POS tag</i> (<i>part of speech</i> : VERB pour un verbe, NOUN pour un nom, ADJ pour un adjectif). (ran, VERB) est dans la table : <b>run</b>. De même (better, ADJ) donne « good ».',
      ...pair(3, 'lem', 'ok'), badge: { w3: 'VERB' }, cells: { lem: { '1,*': 'on' } },
      metrics: { Outil: 'lemmatizer', 'Entrée': 'ran + VERB', Sortie: ['run', 'good'] } },
    { name: 'Sans la bonne étiquette', text: 'Même mot, autre étiquette : (running, NOUN) n\'est pas dans la table, qui ne connaît que (running, VERB). La règle de secours du dépôt n\'enlève que le s final d\'un NOUN : « running » ressort <b>inchangé</b>. Or, sans étiqueteur, le code du dépôt marque tout NOUN. Sans POS tags justes, les verbes sont traités comme des noms.',
      ...pair(4, 'lem', 'hot'), badge: { w4: 'NOUN' }, cells: { lem: { '2,1': 'hot' } },
      metrics: { 'Entrée': 'running + NOUN', Sortie: ['running', 'bad'] } },
    { name: 'Hors de la table', text: '(watched, VERB) n\'est pas dans la table. La règle de secours, pour un VERB, n\'enlève que « ing » : « watched » ressort inchangé lui aussi. Une table de dix lignes ne va pas loin : les vrais outils, NLTK avec le dictionnaire WordNet ou spaCy, embarquent un dictionnaire entier et les règles de la langue.',
      ...pair(5, 'lem', 'hot'), badge: { w5: 'VERB' },
      metrics: { 'Entrée': 'watched + VERB', Sortie: ['watched', 'bad'] } },
  ],
}
}
