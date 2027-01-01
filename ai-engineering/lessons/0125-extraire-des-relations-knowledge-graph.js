// The scene of the lesson: relation extraction, then the knowledge graph. The two sentences « Tim Cook became CEO of Apple in 2011. » and
// « Steve Jobs founded Apple in 1976. », the two patterns that read them (X became|is|was CEO of Y → P169, X founded Y → P112), the span kept
// with each triple and the check text[start:end] are those of the repo's code/main.py and docs. Spans recomputed here on the 71 characters of
// the two sentences put end to end: 0–28 and 38–62 (end excluded).
// Invented for this lesson: the sentence « Tim Cook leads Apple. » (no pattern of the repo reads it), the triple (Apple, based in, Cupertino)
// given as an LLM's output that the text does not support, and the lines « became CEO of » and « leads » of the mapping table
// (the repo's table has « is the CEO of » → P169 and « founded » → P112).
// Each word group is a token; a triple is a row of a matrix; the LLM is a server; the graph is tokens joined by links that carry the relation;
// the store is a database. Blue = an entity, green = backed by the text, red = an error (missed or made up).
// P(column, row): a place on screen, in pixels across and grid rows down. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (px, r) => [px / 76.2 + r, r - px / 76.2]
const nodes = {}, PX = {}
// a sentence as a row of tokens centred on the picture; returns their ids
const row = (id, texts, r) => {
  const wide = texts.map((t) => Math.max(44, t.length * 8.5 + 26)), total = wide.reduce((a, b) => a + b + 10, -10)
  let x = -total / 2
  return texts.map((text, n) => { PX[id + n] = x + wide[n] / 2; nodes[id + n] = { at: P(PX[id + n], r), kind: 'token', text }; x += wide[n] + 10; return id + n })
}
const A = row('a', ['Tim Cook', 'became CEO of', 'Apple', 'in 2011'], 0)
const B = row('b', ['Steve Jobs', 'founded', 'Apple', 'in 1976'], 2.3)
const C = row('c', ['Tim Cook', 'leads', 'Apple'], 2.3)
const HEAD = ['sujet', 'relation', 'objet', 'preuve']
const T1 = ['Tim Cook', 'CEO of', 'Apple'], T2 = ['Steve Jobs', 'founded', 'Apple'], T3 = ['Apple', 'based in', 'Cupertino'], NONE = ['', '', '', '']
nodes.tri = { at: P(0, 6.3), kind: 'matrix', cw: 100, rows: [HEAD, NONE, NONE, NONE], label: 'Triples' }
nodes.llm = { at: P(0, 3.9), kind: 'server', size: 0.75, label: 'LLM' }
nodes.canon = { at: P(0, 2.9), kind: 'matrix', cw: 150, rows: [['phrase lue', 'relation'], ['became CEO of', 'P169'], ['is the CEO of', 'P169'], ['leads', 'P169'], ['founded', 'P112']], label: 'Table de correspondance' }
nodes.gT = { at: P(-130, 1), kind: 'token', text: 'Tim Cook' }
nodes.gS = { at: P(130, 1), kind: 'token', text: 'Steve Jobs' }
nodes.gA = { at: P(0, 4.4), kind: 'token', text: 'Apple' }
nodes.store = { at: P(0, 8), kind: 'database', size: 0.9, label: 'Graphe stocké' }
// with the LLM in the picture the second sentence moves up under the first and the table goes down
const LOW = { tri: P(0, 8), ...Object.fromEntries(B.map((id) => [id, P(PX[id], 1.2)])) }, GRAPH = ['gT', 'gS', 'gA', 'store']
window.SCENE = {
  nodes,
  links: [['gT', 'gA', false, 'P169'], ['gS', 'gA', false, 'P112']],
  metrics: ['Triples extraits', 'Triples gardés', 'Noms de relation'],
  legend: { 'entité': '#1d5fbf', 'appuyé par le texte': '#2e7d32', 'erreur': '#c4242a' },
  steps: [
    { name: 'Des faits dans une phrase', text: `La <i>NER</i> (leçon sur les entités nommées) a déjà trouvé les noms propres : « Tim Cook », une personne, et « Apple », une organisation. Il manque ce qui les relie : qui est quoi pour qui. La <i>relation extraction</i> cherche ce lien dans les mots entre les deux.`,
      show: A, state: { a0: 'on', a2: 'on' }, badge: { a0: 'personne', a2: 'organisation' },
      metrics: { 'Triples extraits': '–', 'Triples gardés': '–', 'Noms de relation': '–' } },
    { name: 'Le triple', text: `Un fait s'écrit en trois cases : <b>sujet, relation, objet</b>. Ici (Tim Cook, CEO of, Apple). C'est un <i>triple</i>, l'unité de base : tout le texte va devenir une table de lignes comme celle-ci, qu'un programme peut trier et interroger.`,
      show: [...A, 'tri'], state: { a0: 'on', a2: 'on' }, badge: { a1: 'relation' }, rows: { tri: [['sujet', 'relation', 'objet', ''], [...T1, ''], NONE, NONE] }, cells: { tri: { '1,0': 'on', '1,2': 'on' } },
      metrics: { 'Triples extraits': '1' } },
    { name: 'Une règle écrite à la main', text: `Première méthode : un <i>pattern</i>, un moule de phrase. « X became CEO of Y » donne (X, CEO of, Y) ; « X founded Y » donne (X, founded, Y), avec X et Y qui commencent par une majuscule. La règle note aussi <b>où</b> elle a lu le fait : du caractère 0 au 28 pour le premier, du 38 au 62 pour le second. C'est la <i>provenance</i>, la preuve du triple.`,
      show: [...A, ...B, 'tri'], state: { a0: 'ok', a1: 'ok', a2: 'ok', b0: 'ok', b1: 'ok', b2: 'ok' }, rows: { tri: [HEAD, [...T1, '0–28'], [...T2, '38–62'], NONE] }, cells: { tri: { '1,*': 'ok', '2,*': 'ok' } },
      metrics: { 'Triples extraits': '2', 'Triples gardés': '2' } },
    { name: 'Même fait, autres mots', text: `« Tim Cook leads Apple. » dit la même chose, mais aucun moule ne contient « leads » : zéro triple. Une règle ne se trompe presque jamais sur ce qu'elle sort (bonne <i>precision</i>) et rate tout ce qui est tourné autrement (mauvais <i>recall</i>). Il faudrait un moule par tournure.`,
      show: [...A, ...C, 'tri'], state: { a0: 'ok', a1: 'ok', a2: 'ok', c0: 'hot', c1: 'hot', c2: 'hot' }, badge: { c1: 'aucun pattern' }, rows: { tri: [HEAD, [...T1, '0–28'], ['–', '–', '–', '–'], NONE] }, cells: { tri: { '1,*': 'ok', '2,*': 'hot' } },
      metrics: { 'Triples extraits': ['1 sur 2', 'bad'], 'Triples gardés': '1' } },
    { name: 'Un LLM lit tout, et en rajoute', text: `Deuxième méthode : on donne le texte à un LLM et on lui demande les triples. Il comprend toutes les tournures, sans moule. Mais il en écrit un troisième : (Apple, based in, Cupertino). C'est plausible, et même vrai dans le monde. Pourtant le texte ne le dit nulle part : le modèle l'a tiré de sa mémoire (exemple inventé).`,
      show: [...A, ...B, 'llm', 'tri'], at: LOW, rows: { tri: [['sujet', 'relation', 'objet', ''], [...T1, ''], [...T2, ''], [...T3, '']] },
      flow: [{ path: ['b1', 'llm'], kind: 'entité' }, { path: ['llm', 'tri'], kind: 'entité' }],
      metrics: { 'Triples extraits': '3', 'Triples gardés': '–' } },
    { name: 'Vérifier chaque triple dans le texte', text: `La parade : le LLM doit donner, pour chaque triple, les positions du passage qui le prouve. Puis un programme, pas le LLM, relit le texte à ces positions. Du 0 au 28 on lit bien « Tim Cook became CEO of Apple » : gardé. « Cupertino » ne figure nulle part dans les 71 caractères : rejeté. Un triple sans preuve n'entre pas.`,
      show: [...A, ...B, 'llm', 'tri'], at: LOW, state: { a0: 'ok', a1: 'ok', a2: 'ok', b0: 'ok', b1: 'ok', b2: 'ok' }, rows: { tri: [HEAD, [...T1, '0–28'], [...T2, '38–62'], [...T3, 'aucune']] }, cells: { tri: { '1,*': 'ok', '2,*': 'ok', '3,*': 'hot' } },
      metrics: { 'Triples gardés': ['2 sur 3', 'good'] } },
    { name: 'Un seul nom par relation', text: `« became CEO of », « is the CEO of », « leads » : trois écritures du même lien. Laissées telles quelles, une question sur l'une rate les deux autres. On ramène donc chaque tournure à un identifiant pris dans une liste fermée, ici ceux de Wikidata : P169 (« chief executive officer ») et P112 (« founded by »). C'est la <i>canonicalization</i> ; une tournure absente de la table est mise de côté.`,
      show: ['canon', 'tri'], at: { tri: P(0, 7.4) }, rows: { tri: [HEAD, ['Tim Cook', 'P169', 'Apple', '0–28'], ['Steve Jobs', 'P112', 'Apple', '38–62'], NONE] }, cells: { canon: { '1,*': 'on', '2,*': 'on', '3,*': 'on' }, tri: { '1,1': 'on', '2,1': 'on' } },
      metrics: { 'Triples gardés': '2', 'Noms de relation': ['4 → 2', 'good'] } },
    { name: 'Le graphe', text: `Chaque entité devient un nœud, chaque triple une flèche du sujet vers l'objet, qui porte le nom de la relation. Les deux phrases parlaient d'« Apple » : c'est <b>un seul</b> nœud, et c'est lui qui les relie. Ce réseau est un <i>knowledge graph</i>. Chaque flèche garde sa preuve, rangée avec elle.`,
      show: GRAPH, state: { gT: 'on', gS: 'on', gA: 'on' }, badge: { store: '2 triples + preuves' } },
    { name: 'Poser une question au graphe', text: `« Qui a fondé Apple ? » : on part du nœud Apple et on suit la flèche P112 jusqu'à son autre bout : Steve Jobs. Le graphe rend aussi la preuve, caractères 38 à 62, donc la phrase d'origine. Un système RAG sur graphe fait cela : il suit des flèches au lieu de chercher des passages qui se ressemblent.`,
      show: GRAPH, state: { gA: 'on', gS: 'ok' }, lit: ['gS>gA'], badge: { gS: 'réponse', store: 'preuve : 38–62' } },
  ],
}
}
