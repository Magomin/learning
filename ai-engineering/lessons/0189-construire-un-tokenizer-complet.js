// The scene of the lesson: what a real tokenizer puts around BPE. From the repo's lesson: the five stages (normalise with NFKC, take the special
// tokens out, pre-tokenize with GPT-2's pattern, BPE inside each chunk, numbers), in the order of its code (encode(): the special tokens are split
// off BEFORE the pre-tokenizer; its diagram draws them after BPE); the base vocabulary of 256 bytes, a new number per merge from 256, then one per
// special token; the ChatGPT chat template; 15 trillion tokens at 1 million per second = 174 days, at 100 million = 1.7 days (15e12 ÷ 1e6 ÷ 86 400 = 173.6).
// Invented example, computed here with my own lines (the repo's code was read, not run): the corpus « le film, le fil, le fils », 4 merges,
// the special token <|begin|> and the text « <|begin|>le ﬁlm » written with the ligature ﬁ (U+FB01).
// Chunks: le | ␣film | , | ␣le | ␣fil | , | ␣le | ␣fils. Pairs: l·e 3, ␣·f 3, f·i 3, i·l 3, ␣·l 2, l·m 1, l·s 1 (a tie goes to the first pair met).
// Merges: 256 = le, 257 = ␣f, 258 = ␣fi, 259 = ␣fil ; <|begin|> = 260. « ﬁlm » is the bytes 239 172 129 108 109, « film » 102 105 108 109.
// « <|begin|>le ﬁlm » is 17 bytes → 260, 256, 259, 109. Without NFKC: 260, 256, 32, 239, 172, 129, 108, 109 (8 numbers).
// ␣ stands for the space. Blue is what the step reads, green a result, red a trap.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const piece = (text, c, r) => ({ at: P(c, r), kind: 'token', text })
const STAGES = ['normer', 'spéciaux', 'pré-couper', 'fusionner', 'numéros']
const stage = (...n) => ({ stages: Object.fromEntries(n.map((k) => [`0,${k}`, 'on'])) })
window.SCENE = {
  nodes: {
    stages: { at: P(0, 0.4), kind: 'matrix', cw: 84, rows: [STAGES] },
    raw: piece('<|begin|>le ﬁlm', 0, 2.5),
    lig: piece('ﬁlm', -1.1, 2.5), plain: piece('film', 1.1, 2.5),
    bytes: { at: P(0, 5.6), kind: 'matrix', cw: 64, rows: [['texte', 'octets', '', '', '', ''], ['ﬁlm', 239, 172, 129, 108, 109], ['film', 102, 105, '', 108, 109]], label: 'le même mot, en octets' },
    corpus: piece('le film, le fil, le fils', 0, 2.5),
    c1: piece('le', -1.5, 4.2), c2: piece('␣film', -0.5, 4.2), c3: piece(',', 0.5, 4.2), c4: piece('␣le', 1.5, 4.2),
    c5: piece('␣fil', -1.5, 5.6), c6: piece(',', -0.5, 5.6), c7: piece('␣le', 0.5, 5.6), c8: piece('␣fils', 1.5, 5.6),
    pairs: { at: P(0, 6.7), kind: 'matrix', cw: 70, rows: [['l e', 3, '␣ f', 3], ['f i', 3, 'i l', 3], ['␣ l', 2, 'l m', 1]], label: 'chaque paire et son compte' },
    merges: { at: P(0, 7.9), kind: 'matrix', cw: 96, rows: [['numéro', 'fusion', 'donne'], [256, 'l + e', 'le'], [257, '␣ + f', '␣f'], [258, '␣f + i', '␣fi'], [259, '␣fi + l', '␣fil']], label: 'fusions apprises, dans l\'ordre' },
    word: piece('␣film', 0, 2.3), fil: piece('␣fil', -0.5, 3.9), m: piece('m', 0.5, 3.9),
    begin: piece('<|begin|>', 0, 2.7), spelt: piece('< | b e g i n | >', 0, 4.6),
    vocab: { at: P(0, 7.2), kind: 'matrix', cw: 80, rows: [['octets', 'fusions', 'spécial', 'total'], [256, 4, 1, 261]], label: 'le vocabulaire' },
    clean: piece('<|begin|>le film', 0, 2.5),
    e1: piece('<|begin|>', -1.45, 4.5), e2: piece('le', -0.3, 4.5), e3: piece('␣fil', 0.6, 4.5), e4: piece('m', 1.5, 4.5),
    ids: { at: P(0, 6.4), kind: 'matrix', cw: 64, rows: [[260, 256, 259, 109]], label: 'ce que le modèle reçoit' },
    msg: { at: P(0, 3.2), kind: 'matrix', cw: 110, rows: [['role', 'content'], ['user', 'Hello']], label: 'le message, côté API' },
    t1: piece('<|im_start|>', -1.8, 5.6), t2: piece('user ↵ Hello', 0, 5.6), t3: piece('<|im_end|>', 1.7, 5.6),
    llm: { at: P(0, 6.2), kind: 'server', color: 'blue', label: 'Modèle (LLM)' },
    speed: { at: P(0, 7.2), kind: 'chart', w: 7, h: 4.4, x: [0.3, 2.7], y: [0, 215], ticks: { y: [50, 100, 150] }, axes: { y: 'jours pour 15 000 milliards de tokens' } },
  },
  legend: { 'ce que l\'étape lit': '#1d5fbf', 'résultat': '#2e7d32', 'piège': '#c4242a' },
  metrics: ['Étape', 'Entrée', 'Sortie'],
  steps: [
    { name: 'BPE seul ne suffit pas', text: 'Tu sais apprendre des fusions BPE sur des octets (<i>bytes</i>) : 256 symboles de départ, donc jamais de morceau inconnu. Un vrai tokenizer enchaîne cinq étapes : normer le texte, sortir les tokens spéciaux, pré-couper, fusionner (BPE), donner les numéros. On suit un texte inventé de bout en bout : « &lt;|begin|&gt;le ﬁlm », <b>17 octets</b>, où « ﬁ » est une ligature, un seul caractère qui dessine f et i collés.',
      show: ['stages', 'raw', 'llm'], badge: { raw: '17 octets', llm: 'ne lit que des numéros' },
      metrics: { 'Étape': 'les cinq', 'Entrée': '<|begin|>le ﬁlm', Sortie: '?' } },
    { name: 'Normer : une seule écriture', text: 'La ligature « ﬁ » pèse 3 octets, 239 172 129, alors que f puis i en font 2, 102 et 105. Pour l\'œil c\'est le même mot ; pour BPE ce sont deux suites sans rien en commun avant le l. La <i>normalisation</i> <b>NFKC</b> (une règle d\'Unicode) ramène chaque caractère « de compatibilité » à son écriture courante : ﬁ devient f + i. On l\'applique à l\'entraînement comme à l\'usage.',
      show: ['stages', 'lig', 'plain', 'bytes'], cells: { ...stage(0), bytes: { '1,1': 'hot', '1,2': 'hot', '1,3': 'hot', '2,1': 'ok', '2,2': 'ok' } }, state: { lig: 'hot', plain: 'ok' }, badge: { lig: 'ligature : 5 octets', plain: 'après NFKC : 4' },
      metrics: { 'Étape': '1 · normer', 'Entrée': 'ﬁlm', Sortie: ['film', 'good'] } },
    { name: 'Pré-couper : des murs entre les mots', text: 'Passons à l\'entraînement, sur le corpus inventé « le film, le fil, le fils ». Avant BPE, une expression régulière (celle de GPT-2) coupe le texte en bouts : un mot <b>avec l\'espace qui le précède</b>, ou un signe de ponctuation. On obtient 8 bouts. L\'espace (noté ␣) reste collé au mot qui suit : « le » en début de texte et « ␣le » au milieu sont deux bouts différents.',
      show: ['stages', 'corpus', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], cells: stage(2), state: { c1: 'on', c4: 'on', c7: 'on' }, badge: { corpus: 'le corpus', c1: 'sans espace', c4: 'avec' },
      metrics: { 'Étape': '3 · pré-couper', 'Entrée': 'le corpus', Sortie: '8 bouts' } },
    { name: 'BPE compte dans chaque bout', text: 'BPE compte les paires de voisins <b>à l\'intérieur</b> de chaque bout, jamais à cheval sur deux. « l e » : 1 fois dans « le », 2 fois dans les « ␣le » = 3. « ␣ f », « f i », « i l » : 3 chacune. La paire « e ␣ », entre « le » et « ␣film », n\'est pas comptée : aucune fusion ne collera la fin d\'un mot au début du suivant. À égalité, le code du dépôt prend la première paire rencontrée : « l e ».',
      show: ['stages', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'pairs'], at: { c1: P(-1.5, 2.5), c2: P(-0.5, 2.5), c3: P(0.5, 2.5), c4: P(1.5, 2.5), c5: P(-1.5, 3.9), c6: P(-0.5, 3.9), c7: P(0.5, 3.9), c8: P(1.5, 3.9) }, cells: { ...stage(3), pairs: { '0,0': 'on', '0,1': 'on' } }, state: { c1: 'on', c4: 'on', c7: 'on' },
      metrics: { 'Étape': '4 · fusionner', 'Entrée': '8 bouts', Sortie: 'l + e → le' } },
    { name: 'Quatre fusions, quatre numéros', text: 'Les octets occupent les numéros 0 à 255. Chaque fusion prend le suivant : <b>256</b> = le, 257 = ␣f, 258 = ␣fi, 259 = ␣fil. On s\'arrête à 4 fusions (un choix). « ␣film » s\'écrit maintenant en 2 numéros : 259 puis 109, l\'octet de m. Cette liste ordonnée est tout ce que le tokenizer a appris.',
      show: ['stages', 'word', 'fil', 'm', 'merges'], cells: { ...stage(3, 4), merges: { '4,*': 'ok' } }, state: { word: 'on', fil: 'ok', m: 'ok' }, badge: { fil: '259', m: '109' },
      metrics: { 'Étape': '4 · fusionner', 'Entrée': '␣film', Sortie: ['259, 109', 'good'] } },
    { name: 'Un token spécial ne se coupe pas', text: 'Un <i>special token</i> est une balise de structure : début de texte, fin, changement de tour. On lui réserve un numéro à la suite, ici <b>260</b>, et le vocabulaire fait 256 + 4 + 1 = 261 lignes. À l\'usage, on le repère <b>avant</b> tout le reste, par comparaison exacte, et on le remplace par son numéro. Passé dans BPE, « &lt;|begin|&gt; » deviendrait 9 octets quelconques et le modèle n\'y verrait plus de balise.',
      show: ['stages', 'begin', 'spelt', 'vocab'], cells: { ...stage(1), vocab: { '*,2': 'on', '*,3': 'ok' } }, state: { begin: 'ok', spelt: 'hot' }, badge: { begin: '260, entier', spelt: 'par BPE : 9 numéros' },
      metrics: { 'Étape': '2 · spéciaux', 'Entrée': '<|begin|>', Sortie: ['260', 'good'] } },
    { name: 'Le texte entier, de bout en bout', text: 'On encode « &lt;|begin|&gt;le ﬁlm ». Normer : ﬁ → fi. Spéciaux : &lt;|begin|&gt; → 260. Pré-couper le reste : « le », « ␣film ». Fusionner : « le » → 256 ; « ␣film » → 259, 109. Résultat : <b>260, 256, 259, 109</b>, 4 numéros pour 17 octets. Sans la première étape, « ␣ﬁlm » resterait 6 octets qu\'aucune fusion ne reconnaît : 8 numéros, et un mot que le modèle n\'a jamais vu écrit ainsi.',
      show: ['stages', 'clean', 'e1', 'e2', 'e3', 'e4', 'ids'], cells: { ...stage(0, 1, 2, 3, 4), ids: { '0,*': 'ok' } }, state: { e1: 'ok', e2: 'ok', e3: 'ok', e4: 'ok' }, badge: { clean: 'après NFKC', e1: '260', e2: '256', e3: '259', e4: '109' },
      metrics: { 'Étape': 'les cinq', 'Entrée': '17 octets', Sortie: ['4 numéros', 'good'] } },
    { name: 'Chat template : le format exact', text: 'Un modèle de chat ne lit pas la liste de messages de l\'API : il lit une seule suite de tokens. Le <i>chat template</i> fait la conversion avec des tokens spéciaux. Format ChatGPT cité par le dépôt : &lt;|im_start|&gt;, le rôle, un retour à la ligne (↵), le contenu, &lt;|im_end|&gt;. Llama 3 utilise d\'autres balises. Le modèle n\'a vu que <b>son</b> format : un retour à la ligne oublié, et il répond n\'importe quoi sans afficher d\'erreur.',
      show: ['stages', 'msg', 't1', 't2', 't3'], cells: { ...stage(1), msg: { '1,*': 'on' } }, state: { t1: 'ok', t3: 'ok' }, badge: { t1: 'spécial', t2: 'texte normal', t3: 'spécial' },
      metrics: { 'Étape': 'chat template', 'Entrée': '1 message', Sortie: 'une suite' } },
    { name: 'La vitesse décide du langage', text: 'Le dépôt compte : 15 000 milliards de tokens à préparer pour un grand modèle. À 1 million de tokens par seconde (du Python rapide) : 15 000 000 secondes, soit <b>174 jours</b>. À 100 millions par seconde (du Rust) : <b>1,7 jour</b>. On écrit donc le tokenizer en Python pour comprendre, et on utilise en vrai une bibliothèque compilée, comme tiktoken.',
      show: ['speed'], chart: { speed: [{ bar: [1, 173.6], label: '174 jours', color: 'red' }, { bar: [2, 1.74], label: '1,7 jour', color: 'green' }, { text: [1, -16], label: 'Python' }, { text: [2, -16], label: 'Rust' }] },
      metrics: { 'Étape': 'vitesse', 'Entrée': '15 000 milliards', Sortie: ['1,7 jour', 'good'] } },
  ],
}
}
