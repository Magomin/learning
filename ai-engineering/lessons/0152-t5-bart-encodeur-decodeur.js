// The scene of the lesson: an encoder-decoder followed on one translation, then how T5 and BART build their training pairs from one sentence.
// From the repo's lesson: the encoder runs once and the decoder cross-attends to the same encoder output at every step, the 5 000-token article
// summarised in 200 tokens, T5's span corruption (15 % of the tokens, spans of 3 on average, one sentinel per span, the target = the spans only),
// the closing sentinel (its code/main.py), BART's noises and its target = the whole original, the prefix « translate English to French: », Whisper.
// Invented here: « the cat sleeps » → « le chat dort », the cross-attention weights, the sentence « le chat gris dort sur le canapé » and its two spans
// (3 tokens out of 7, far more than 15 %, so that it shows). The sentinels are written <A>, <B>, <C> for <extra_id_0>, <extra_id_1>, <extra_id_2>.
// Computed here: 100 tokens × 15 % = 15 removed, 15 / 3 = 5 spans, input 100 − 15 + 5 = 90, target 15 + 5 + 1 = 21.
// A word is a token, the encoder and the decoder are servers (as in the Whisper lesson), the cross-attention weights a matrix whose first row and
// first column name the tokens, and a training pair a table read downwards: one line per token of the sentence.
// Blue is what the encoder reads, green what the decoder writes, red what was removed from the text.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const SRC = ['s1', 's2', 's3'], BASE = [...SRC, 'enc', 'dec'], READ = { s1: 'on', s2: 'on', s3: 'on' }
const CROSS = [['', 'the', 'cat', 'sleeps'], ['le', '80 %', '15 %', '5 %'], ['chat', '10 %', '80 %', '10 %'], ['dort', '5 %', '15 %', '80 %']]
const SENTENCE = ['le', 'chat', 'gris', 'dort', 'sur', 'le', 'canapé']
const pair = (input, target) => [['phrase', 'entrée', 'cible'], ...SENTENCE.map((w, n) => [w, input[n], target[n]])]
const T5_IN = ['le', 'chat', '<A>', 'dort', '<B>', '', 'canapé'], T5_OUT = ['', '', '<A> gris', '', '<B> sur', 'le', '<C>']
const BART_IN = ['le', 'chat', '<mask>', 'dort', '<mask>', '', 'canapé']
const REMOVED = { '3,0': 'hot', '5,0': 'hot', '6,0': 'hot', '3,1': 'on', '5,1': 'on' }
const column = (rows) => Object.fromEntries(rows.map((r) => [`${r},2`, 'ok']))
window.SCENE = {
  nodes: {
    task: { at: G(0, -1.15), kind: 'token', text: 'translate English to French:' },
    s1: { at: G(-2, 0), kind: 'token', text: 'the' },
    s2: { at: G(0, 0), kind: 'token', text: 'cat' },
    s3: { at: G(2.1, 0), kind: 'token', text: 'sleeps' },
    enc: { at: G(-2, 3.6), kind: 'server', color: 'blue', label: 'Encodeur' },
    dec: { at: G(2, 3.6), kind: 'server', color: 'green', label: 'Décodeur' },
    o1: { at: G(-2.5, 6.2), kind: 'token', text: 'le' },
    o2: { at: G(-0.95, 6.2), kind: 'token', text: 'chat' },
    o3: { at: G(0.65, 6.2), kind: 'token', text: 'dort' },
    o4: { at: G(2.25, 6.2), kind: 'token', text: '</s>' },
    cross: { at: G(0, 4.3), kind: 'matrix', cw: 62, rows: CROSS, label: 'poids de cross-attention' },
    t5: { at: G(0, 6.3), kind: 'matrix', cw: 96, rows: pair(T5_IN, T5_OUT), label: 'une paire d\'entraînement T5' },
    bart: { at: G(0, 6.3), kind: 'matrix', cw: 96, rows: pair(BART_IN, SENTENCE), label: 'une paire d\'entraînement BART' },
  },
  links: [['s1', 'enc'], ['s2', 'enc'], ['s3', 'enc'], ['enc', 'dec'], ['dec', 'o3']],
  metrics: ['Passes encodeur', 'Passes décodeur', 'Tokens à écrire'],
  legend: { 'ce que l\'encodeur lit': '#1d5fbf', 'ce que le décodeur écrit': '#2e7d32', 'ce qui est retiré': '#c4242a' },
  steps: [
    { name: 'Un texte entre, un autre sort', text: 'Traduire, résumer, transcrire : un texte entre, un autre sort. Un GPT n\'a qu\'une seule suite de tokens. Le transformer d\'origine (2017) a deux piles : un <i>encoder</i> qui lit la source, un <i>decoder</i> qui écrit la sortie. T5 et BART (2019) gardent les deux. Exemple inventé pour la scène : traduire « the cat sleeps ».',
      show: BASE,
      metrics: { 'Passes encodeur': '–', 'Passes décodeur': '–', 'Tokens à écrire': '–' } },
    { name: 'L\'encodeur lit tout, une fois', text: 'L\'encodeur lit les trois tokens d\'un coup, sans masque : chaque token regarde à sa gauche et à sa droite, comme dans BERT. Il en sort un vecteur par token de la source, ici <b>3 vecteurs</b>. Il ne tournera plus : ces 3 vecteurs servent jusqu\'au bout.',
      show: BASE, state: { ...READ, enc: 'on' }, badge: { enc: '3 vecteurs' }, flow: [{ path: ['s2', 'enc', 'dec'], kind: 'ce que l\'encodeur lit' }],
      metrics: { 'Passes encodeur': '1' } },
    { name: 'Le décodeur écrit un token', text: 'Le décodeur écrit comme un GPT : un token par passe, chaque token ne regardant que ceux déjà écrits (<i>causal mask</i>). Mais chacun de ses blocs a une étape de plus, la <i>cross-attention</i> : avant de choisir « le », il va chercher de l\'information dans les 3 vecteurs de l\'encodeur.',
      show: [...BASE, 'o1'], state: { dec: 'ok', o1: 'ok' }, badge: { enc: '3 vecteurs', dec: 'passe 1' }, flow: [{ path: ['enc', 'dec', 'o1'], kind: 'ce que le décodeur écrit' }],
      metrics: { 'Passes décodeur': '1' } },
    { name: 'Cross-attention : où regarde-t-il ?', text: 'Pour écrire « chat », le décodeur pose une question (<i>query</i>) ; les vecteurs de l\'encodeur fournissent les <i>keys</i> et les <i>values</i>, le calcul de la leçon sur l\'attention. Une ligne du tableau = un token qu\'il écrit, une colonne = un token de la source. Ici (poids inventés) « chat » met <b>80 %</b> sur « cat ». C\'est la seule porte par où la source entre dans le décodeur.',
      show: ['o1', 'o2', 'cross'], state: { o1: 'ok', o2: 'ok' },
      rows: { cross: [...CROSS.slice(0, 3), ['…', '', '', '']] }, cells: { cross: { '2,2': 'on' } },
      metrics: { 'Passes décodeur': '2' } },
    { name: 'Une passe contre quatre', text: 'Puis « dort », puis le token de fin &lt;/s&gt; : <b>4 passes</b> du décodeur, toujours sur les mêmes 3 vecteurs. L\'encodeur, lui, n\'a tourné qu\'une fois. Pour un article de 5 000 tokens résumé en 200, c\'est 1 passe d\'encodeur et 200 de décodeur : garder la sortie de l\'encodeur en mémoire est un gain gratuit.',
      show: [...BASE, 'o1', 'o2', 'o3', 'o4'], state: { dec: 'ok', o1: 'ok', o2: 'ok', o3: 'ok', o4: 'ok' }, badge: { enc: '1 passe', dec: '4 passes' },
      metrics: { 'Passes décodeur': '4' } },
    { name: 'T5 : trouer le texte', text: 'Comment entraîner les deux piles sans traductions toutes faites ? T5 prend un texte quelconque et en retire des morceaux (<i>span corruption</i>) : ici « gris » et « sur le », en rouge. Dans l\'entrée, chaque morceau, quelle que soit sa longueur, devient un seul token repère, une <i>sentinel</i> : &lt;A&gt;, &lt;B&gt; (T5 les écrit &lt;extra_id_0&gt;, &lt;extra_id_1&gt;). L\'entrée passe de 7 à 6 tokens.',
      show: ['t5'], rows: { t5: pair(T5_IN, SENTENCE.map(() => '')) }, cells: { t5: REMOVED },
      metrics: { 'Passes encodeur': '–', 'Passes décodeur': '–' } },
    { name: 'La cible : seulement les trous', text: 'Le décodeur ne réécrit pas la phrase : seulement les morceaux retirés, chacun annoncé par sa sentinelle, plus une sentinelle de fin. Sa cible : « &lt;A&gt; gris &lt;B&gt; sur le &lt;C&gt; », <b>6 tokens</b>. Le vrai T5 retire 15 % du texte, par morceaux de 3 tokens en moyenne (ici bien plus, pour que ça se voie) : sur 100 tokens, 15 retirés en 5 morceaux, une entrée de 90 tokens et une cible de 21 seulement.',
      show: ['t5'], cells: { t5: { ...REMOVED, ...column([3, 5, 6, 7]) } },
      metrics: { 'Tokens à écrire': '6' } },
    { name: 'BART : abîmer, puis tout réécrire', text: 'BART joue au même jeu avec d\'autres dégâts : masquer ou supprimer des tokens, remplacer un morceau entier par un seul &lt;mask&gt; sans dire sa longueur, mélanger l\'ordre des phrases. Et sa cible est <b>toute</b> la phrase d\'origine : 7 tokens à écrire ici, 100 sur un texte de 100 là où T5 en écrit 21. Plus cher, mais le décodeur s\'exerce à produire un texte entier.',
      show: ['bart'], cells: { bart: { ...REMOVED, ...column([1, 2, 3, 4, 5, 6, 7]) } },
      metrics: { 'Tokens à écrire': '7' } },
    { name: 'Tout est du texte', text: 'Une fois pré-entraîné, T5 traite toute tâche comme « texte → texte », et la tâche s\'écrit dans l\'entrée : « translate English to French: the cat sleeps ». Change ce préfixe et le même modèle fait autre chose. Aujourd\'hui l\'encodeur-décodeur tient là où l\'entrée n\'est pas de la même nature que la sortie (Whisper : du son vers du texte) et en traduction ; pour la conversation, les GPT ont pris la place.',
      show: [...BASE, 'task', 'o1', 'o2', 'o3', 'o4'], state: { task: 'on', ...READ, o1: 'ok', o2: 'ok', o3: 'ok', o4: 'ok' }, badge: { task: 'la tâche, dans l\'entrée' },
      metrics: { 'Passes encodeur': '1', 'Passes décodeur': '4', 'Tokens à écrire': '–' } },
  ],
}
}
