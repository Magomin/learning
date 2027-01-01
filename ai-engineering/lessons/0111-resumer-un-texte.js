// The scene of the lesson: extractive summarization with TextRank, then ROUGE, then what a rewritten summary can get wrong.
// The formulas are those of the repo's code/main.py: similarity = shared words / (ln(n1 + 1) + ln(n2 + 1)), n the number of distinct words;
// scores start at 1, new score = 0.15 + 0.85 × sum of the shares received, stop when no score moves by 1e-4; ROUGE-n = n-grams of the reference found / n-grams of the reference.
// The article (four sentences cut down to their keywords), the reference and the rewritten summary are an INVENTED example; every figure is recomputed from those formulas:
// similarities 0.334 (S1–S2), 0.588 (S1–S3), 0.629 (S2–S3); after one round 0.855, 0.897, 1.248, 0.15; after 15 rounds 0.902, 0.937, 1.160, 0.15;
// summary S2 + S3: ROUGE-1 5/6, ROUGE-2 2/5; the rewritten summary with « plus » for « moins »: ROUGE-1 5/6, ROUGE-2 3/5.
// The article is a list between brackets, the similarities a matrix, the graph its sentences as tokens with the weights on the links, the scores bars, the model a server.
// Blue: what is being computed. Green: kept in the summary, or found in it. Red: missing or false.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const S = ['pompe chauffe bureau hiver', 'pompe consomme courant', 'bureau consomme moins courant hiver', 'facture baisse']
const ART = S.map((s, k) => [`S${k + 1} · ${s}`])
const HEAD = ['', 'S1', 'S2', 'S3', 'S4']
const ONE = [HEAD, ['S1', '', '', '0,59', ''], ['S2', '', '', '', ''], ['S3', '0,59', '', '', ''], ['S4', '', '', '', '']]
const SIM = [HEAD, ['S1', '–', '0,33', '0,59', '0'], ['S2', '0,33', '–', '0,63', '0'], ['S3', '0,59', '0,63', '–', '0'], ['S4', '0', '0', '0', '–']]
const GRAPH = ['s1', 's2', 's3', 's4']
const fr = (v) => v.toFixed(2).replace('.', ',')
const bars = (values, kept = []) => [
  { seg: [[0.4, 1], [4.6, 1]], dash: true, color: 'grey' }, { text: [4.6, 1.08], label: 'départ : 1', color: 'grey', anchor: 'end' },
  ...values.map((v, k) => ({ bar: [k + 1, v], width: 0.55, label: fr(v), color: kept.includes(k) ? 'green' : k === 2 && !kept.length ? 'blue' : 'white' })),
  ...values.map((v, k) => ({ text: [k + 1, -0.3], label: 'S' + (k + 1), color: 'grey' })),
]
const REF = ['bureau', 'consomme', 'moins', 'hiver', 'grâce', 'pompe']
const CMP = [['référence', 'dans résumé', 'paire ?'], ...REF.map((w, k) => [w, k === 4 ? 'non' : 'oui', ['', 'oui', 'oui', 'non', 'non', 'non'][k]])]
const FLIP = [['référence', 'réécrit', 'paire ?'], ...REF.map((w, k) => [w, k === 2 ? 'plus' : w, ['', 'oui', 'non', 'non', 'oui', 'oui'][k]])]
window.SCENE = {
  nodes: {
    art: { at: G(0, 2.8), kind: 'matrix', cw: 350, rows: ART, label: 'Article (mots-clés)' },
    sum: { at: G(0, 2.1), kind: 'matrix', cw: 350, rows: [[S[1]], [S[2]]], label: 'Résumé : S2 puis S3' },
    s1: { at: G(-3, 0.9), kind: 'token', text: 'S1', size: 1.3 },
    s2: { at: G(3, 0.9), kind: 'token', text: 'S2', size: 1.3 },
    s3: { at: G(0, 3.3), kind: 'token', text: 'S3', size: 1.3 },
    s4: { at: G(3.4, 3.6), kind: 'token', text: 'S4', size: 1.3 },
    bart: { at: G(0, 1.7), kind: 'server', color: 'grey', label: 'Modèle (BART)' },
    sim: { at: G(0, 7.8), kind: 'matrix', cw: 52, rows: ONE, label: 'Similarités' },
    score: { at: G(0, 7.8), kind: 'chart', w: 7, h: 3, x: [0.4, 4.6], y: [0, 1.5], ticks: { y: [0.5, 1] } },
    cmp: { at: G(0, 8.3), kind: 'matrix', cw: 112, rows: CMP },
  },
  links: [['s1', 's2', 'both', '0,33'], ['s1', 's3', 'both', '0,59'], ['s2', 's3', 'both', '0,63']],
  metrics: ['Note de S3', 'ROUGE-1', 'ROUGE-2'],
  steps: [
    { name: 'Quatre phrases, en garder deux', text: 'Exemple inventé : un article de quatre phrases, réduites ici à leurs mots-clés. Tu veux un résumé de deux phrases. Deux façons : <b>extractive</b>, choisir des phrases de l\'article et les recopier telles quelles ; <b>abstractive</b>, faire écrire un texte neuf par un modèle. On commence par choisir : il faut donc une note par phrase.',
      show: ['art'],
      metrics: { 'Note de S3': '–', 'ROUGE-1': '–', 'ROUGE-2': '–' } },
    { name: 'Deux phrases se ressemblent-elles ?', text: 'On compte les mots que deux phrases partagent, puis on divise pour ne pas avantager les phrases longues : <b>similarité = mots communs / (ln(n1 + 1) + ln(n2 + 1))</b>. n1 et n2 sont le nombre de mots différents de chaque phrase, ln la touche de la calculatrice. S1 (4 mots) et S3 (5 mots) partagent « bureau » et « hiver » : 2 / (ln 5 + ln 6) = 2 / 3,40 = <b>0,59</b>.',
      show: ['art', 'sim'], cells: { art: { '0,0': 'on', '2,0': 'on' }, sim: { '1,3': 'on', '3,1': 'on' } } },
    { name: 'Toutes les paires', text: 'Même calcul pour chaque paire. S1–S2 : un seul mot commun, « pompe », 1 / (ln 5 + ln 4) = <b>0,33</b>. S2–S3 : « consomme » et « courant », 2 / (ln 4 + ln 6) = <b>0,63</b>. S4, « facture baisse », ne partage aucun mot avec les autres : sa ligne ne contient que des 0.',
      show: ['art', 'sim'], rows: { sim: SIM }, cells: { art: { '3,0': 'hot' }, sim: { '4,*': 'hot', '*,4': 'hot' } } },
    { name: 'Un graphe de phrases', text: 'Ce tableau se lit comme un graphe : chaque phrase est un point, chaque similarité non nulle un lien qui porte ce poids. S3 tient les deux liens les plus forts, S4 n\'en a aucun. L\'idée de <i>TextRank</i> : une phrase compte si elle ressemble à d\'autres phrases qui comptent, comme <i>PageRank</i> classait une page web d\'après les pages qui pointent vers elle.',
      show: [...GRAPH, 'sim'], rows: { sim: SIM }, cells: { sim: { '3,1': 'on', '3,2': 'on', '1,3': 'on', '2,3': 'on' } }, state: { s3: 'on', s4: 'hot' }, badge: { s4: 'aucun lien' } },
    { name: 'Un tour de vote', text: 'Chaque phrase part avec la note 1 et la distribue à ses voisines, au prorata du poids des liens. S1 a deux liens, 0,33 et 0,59 : elle envoie à S3 la part 0,59 / 0,92 = 0,64. S2 lui envoie 0,63 / 0,96 = 0,65. Nouvelle note de S3 : <b>0,15 + 0,85 × (0,64 + 0,65) = 1,25</b>. Le 0,85 (<i>damping</i>) et le 0,15 donné d\'office sont les réglages habituels de PageRank. S4 ne reçoit rien : elle reste à 0,15.',
      show: [...GRAPH, 'score'], state: { s3: 'on' }, lit: ['s1>s3', 's2>s3'], link: { 's1>s2': '', 's1>s3': 'part 0,64', 's2>s3': 'part 0,65' },
      chart: { score: bars([0.855, 0.897, 1.248, 0.15]) },
      metrics: { 'Note de S3': '1,25' } },
    { name: 'On répète, puis on choisit', text: 'On refait ce tour avec les nouvelles notes, jusqu\'à ce qu\'elles ne bougent presque plus : ici 15 tours. S3 : 1,16. S2 : 0,94. S1 : 0,90. S4 : 0,15. On garde les deux meilleures, S3 et S2, remises dans l\'ordre de l\'article : « pompe consomme courant. bureau consomme moins courant hiver. » Chaque mot vient de l\'article : un résumé extractif ne peut rien inventer.',
      show: [...GRAPH, 'score'], state: { s2: 'ok', s3: 'ok' },
      chart: { score: bars([0.902, 0.937, 1.16, 0.15], [1, 2]) },
      metrics: { 'Note de S3': ['1,16', 'good'] } },
    { name: 'Noter le résumé : ROUGE', text: 'On compare le résumé à un résumé de référence écrit par une personne : « bureau consomme moins hiver grâce pompe ». <i>ROUGE-1</i> : la part des mots de la référence qu\'on retrouve dans le résumé, 5 sur 6 = <b>0,83</b> (« grâce » manque). <i>ROUGE-2</i> fait pareil avec les paires de mots voisins (chaque mot avec celui du dessus) : 2 sur 5 = <b>0,40</b>, seules « bureau consomme » et « consomme moins » y sont.',
      show: ['sum', 'cmp'], cells: { cmp: { '1,1': 'ok', '2,1': 'ok', '3,1': 'ok', '4,1': 'ok', '5,1': 'hot', '6,1': 'ok', '2,2': 'ok', '3,2': 'ok', '4,2': 'hot', '5,2': 'hot', '6,2': 'hot' } },
      metrics: { 'ROUGE-1': '5/6 = 0,83', 'ROUGE-2': '2/5 = 0,40' } },
    { name: 'Réécrire, et le piège', text: 'Un résumé abstractif est écrit mot après mot par un modèle entraîné sur des paires article-résumé (BART, T5, Pegasus). Il est plus fluide, mais il peut affirmer ce que l\'article ne dit pas. Ici il écrit « bureau consomme <b>plus</b> hiver grâce pompe » : le sens est inversé. Pourtant ROUGE-1 reste à 5/6 = 0,83 et ROUGE-2 monte à 3/5 = 0,60. ROUGE compte des mots, pas la vérité : il faut un contrôle des faits en plus.',
      show: ['bart', 'cmp'], rows: { cmp: FLIP }, state: { bart: 'hot' }, badge: { bart: '« consomme plus »' },
      cells: { cmp: { '3,1': 'hot', '2,2': 'ok', '3,2': 'hot', '4,2': 'hot', '5,2': 'ok', '6,2': 'ok' } },
      metrics: { 'Note de S3': '–', 'ROUGE-1': ['5/6 = 0,83', 'bad'], 'ROUGE-2': ['3/5 = 0,60', 'bad'] } },
  ],
}
}
