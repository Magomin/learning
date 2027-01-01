// The scene of the lesson: scoring a RAG answer with an LLM as judge. From the repo's lesson and its code/main.py: the answer « June 29th, 2007. »
// against the reference « June 29, 2007. », the question « When was the first iPhone released? », the four passages of context, the four RAG
// metrics, the five evaluation steps of its G-Eval example, the price of about 0,003 dollar per scored case, the threshold rho 0,7 and the
// CI gate at 0,85 per case.
// Recomputed here: word F1 of « June 29th 2007 » against « June 29 2007 » = 2 words shared out of 3 on each side = 0,67 (the repo writes « ~75% »,
// a figure this lesson does not use); faithfulness 3 claims out of 4 = 0,75; context precision 2 passages out of 4 = 0,5; context recall 1.
// Invented for this lesson: the three-sentence answer and its price claim, the five answers A–E with their human and judge scores
// (ranks differ by 1, 1, 0, 1, 1, so rho = 1 − 6 × 4 / (5 × 24) = 0,8), and the ten scores of the last step (nine at 0,93, one at 0,13, mean 0,85).
// Each word is a token; the case, the answer, its claims, the rubric and the ranks are matrices; the judge is a server, the retrieved context a database;
// the scores are bars, the judge against the human is a cloud of points. Blue = what the step looks at, green = backed or right, red = not backed or failed.
// P(pixels across, row down): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (px, r) => [px / 76.2 + r, r - px / 76.2]
const nodes = {}
;[['a', ['June', '29th', '2007'], 0], ['g', ['June', '29', '2007'], 2.2]].forEach(([id, texts, r]) => texts.forEach((text, n) => { nodes[id + n] = { at: P((n - 1) * 84, r), kind: 'token', text } }))
const WORDS = ['a0', 'a1', 'a2', 'g0', 'g1', 'g2']
nodes.em = { at: P(0, 7.2), kind: 'chart', w: 6, h: 2.8, x: [0, 4], y: [0, 100], ticks: { y: [50, 100] } }
nodes.case = { at: P(0, 3.4), kind: 'matrix', cw: 310, rows: [['Q · When was the first iPhone released?'], ['C · Apple released it on June 29, 2007'], ['R · June 29th, 2007.']], label: 'Le cas à noter' }
nodes.judge = { at: P(0, 7.6), kind: 'server', label: 'LLM juge' }
nodes.ans = { at: P(0, 2.6), kind: 'matrix', cw: 370, rows: [['The first iPhone was released on June 29, 2007.'], ['Steve Jobs announced it in January 2007.'], ['It cost 499 dollars.']], label: 'Réponse du système' }
nodes.ctx = { at: P(0, 1.6), kind: 'database', label: 'Contexte retrouvé' }
const CLAIMS = ['released June 29, 2007', 'announced by Jobs', 'announced Jan. 2007', 'cost 499 dollars']
const claims = (...found) => [['affirmation', found.length ? 'dans le contexte ?' : ''], ...CLAIMS.map((c, n) => [c, found[n] || ''])]
nodes.claims = { at: P(0, 7.6), kind: 'matrix', cw: 195, rows: claims(), label: 'Réponse découpée' }
nodes.four = { at: P(0, 5.5), kind: 'matrix', cw: 140, rows: [['métrique', 'elle compare', 'ici'], ['faithfulness', 'réponse / contexte', '0,75'], ['answer relevance', 'réponse / question', 'haute'], ['context precision', 'passages utiles', '2 sur 4'], ['context recall', 'réf. / contexte', '1']], label: 'Les quatre notes d\'un RAG' }
nodes.rubric = { at: P(0, 3.6), kind: 'matrix', cw: 290, rows: [['1 · lire la référence'], ['2 · lire la réponse'], ['3 · lister ses affirmations'], ['4 · appuyée par la référence ?'], ['5 · note = part appuyée']], label: 'Étapes de notation' }
const PTS = [['A', 1, 0.9], ['B', 0.8, 0.95], ['C', 0.5, 0.6], ['D', 0.3, 0.2], ['E', 0, 0.4]]
nodes.cal = { at: P(0, 7), kind: 'chart', w: 6, h: 5, x: [-0.08, 1.15], y: [-0.08, 1.15], ticks: { x: [0.5, 1], y: [0.5, 1] }, axes: { x: 'note de l\'humain', y: 'note du juge' } }
nodes.ranks = { at: P(0, 6), kind: 'matrix', cw: 62, rows: [['', 'humain', 'juge', 'rang h', 'rang j', 'd²'], ['A', '1,0', '0,9', 5, 4, 1], ['B', '0,8', '0,95', 4, 5, 1], ['C', '0,5', '0,6', 3, 3, 0], ['D', '0,3', '0,2', 2, 1, 1], ['E', '0,0', '0,4', 1, 2, 1]], label: 'Rang 1 = la moins bonne' }
nodes.tail = { at: P(0, 6.5), kind: 'chart', w: 7, h: 4, x: [0.3, 10.7], y: [0, 1.15], ticks: { y: [0.5, 1] }, label: 'Faithfulness de 10 cas, du meilleur au pire' }
const TAIL = [...Array.from({ length: 9 }, (_, n) => ({ bar: [n + 1, 0.93], color: 'green' })), { bar: [10, 0.13], color: 'red', label: '0,13' }]
window.SCENE = {
  nodes,
  links: [['case', 'judge'], ['rubric', 'judge'], ['ans', 'claims'], ['ctx', 'claims']],
  metrics: ['Méthode', 'Note', 'Accord juge / humain'],
  legend: { 'ce qu\'on regarde': '#1d5fbf', 'appuyé ou juste': '#2e7d32', 'non appuyé ou raté': '#c4242a' },
  steps: [
    { name: 'Deux mesures qui ne lisent pas le sens', text: `Le système répond « June 29th, 2007 », la référence dit « June 29, 2007 ». <i>Exact match</i> (EM : le texte est-il identique ?) : 0 %. Le F1 sur les mots compte 2 mots communs sur 3 de chaque côté : 67 %. Un humain mettrait 100 % : c'est la même date. Il faut une mesure qui lit le sens.`,
      show: [...WORDS, 'em'], state: { a0: 'ok', a2: 'ok', g0: 'ok', g2: 'ok', a1: 'hot', g1: 'hot' }, badge: { a1: 'réponse', g1: 'référence' },
      chart: { em: [{ bar: [0.8, 0], label: '0 %' }, { bar: [2, 66.7], label: '67 %' }, { bar: [3.2, 100], label: '100 %', color: 'green' }, { text: [0.8, -16], label: 'EM' }, { text: [2, -16], label: 'F1' }, { text: [3.2, -16], label: 'humain' }] },
      metrics: { 'Méthode': 'exact match, F1', Note: ['0 et 0,67', 'bad'], 'Accord juge / humain': '–' } },
    { name: 'Un LLM comme juge', text: `Relire à la main ne tient pas : des milliers de cas, à refaire à chaque changement du système. On confie donc la note à un second LLM, le juge (<i>LLM-as-judge</i>). Il reçoit la question (Q), le contexte (C), la réponse (R) et une consigne de notation, la <i>rubric</i>, et rend une note entre 0 et 1. Le dépôt compte environ 0,003 dollar par cas : 1 000 cas pour 3 dollars.`,
      show: ['case', 'judge'], state: { judge: 'on' }, badge: { judge: 'note : 0 à 1' }, flow: [{ path: ['case', 'judge'], kind: 'ce qu\'on regarde' }],
      metrics: { 'Méthode': 'LLM juge', Note: '0 à 1' } },
    { name: 'Découper la réponse en affirmations', text: `Un système RAG va chercher des passages (le contexte), puis un LLM rédige la réponse à partir d'eux. La <i>faithfulness</i> (fidélité) demande : la réponse dit-elle seulement ce que le contexte dit ? Premier temps : un LLM découpe la réponse en affirmations simples, une par fait. Ici trois phrases donnent quatre affirmations (exemple inventé).`,
      show: ['ans', 'claims'], cut: ['ctx>claims'], rows: { claims: claims() }, cells: { claims: { '*,0': 'on' } }, flow: [{ path: ['ans', 'claims'], kind: 'ce qu\'on regarde' }],
      metrics: { 'Méthode': 'faithfulness', Note: '–' } },
    { name: 'Faithfulness : 3 sur 4', text: `Second temps : chaque affirmation est confrontée au contexte par un modèle <i>NLI</i>, qui dit si un texte entraîne une phrase. Trois y sont. Le prix n'y est nulle part. Faithfulness = 3 / 4 = <b>0,75</b>. Que le prix soit vrai ou faux ne change rien : cette note mesure l'appui sur le contexte, pas la vérité. Une affirmation sans appui est une hallucination possible.`,
      show: ['ctx', 'claims'], badge: { ctx: '4 passages' }, rows: { claims: claims('oui', 'oui', 'oui', 'non') }, cells: { claims: { '1,*': 'ok', '2,*': 'ok', '3,*': 'ok', '4,*': 'hot' } }, flow: [{ path: ['ctx', 'claims'], kind: 'appuyé ou juste' }],
      metrics: { Note: ['0,75', 'bad'] } },
    { name: 'Les quatre notes d\'un RAG', text: `RAGAS range quatre notes. Deux jugent la réponse : faithfulness, et <i>answer relevance</i> (répond-elle à la question posée ?). Deux jugent la recherche : <i>context precision</i>, la part des passages retrouvés qui servent (ici 2 sur 4 : 0,5), et <i>context recall</i>, ce que la référence demande et que le contexte contient (ici tout : 1). Une mauvaise note désigne ainsi l'étage en panne.`,
      show: ['four'], cells: { four: { '1,*': 'on', '2,*': 'on' } },
      metrics: { 'Méthode': 'RAGAS', Note: '4 notes' } },
    { name: 'G-Eval : ton propre critère', text: `Pour un critère que RAGAS n'a pas, G-Eval : tu écris le critère et les étapes que le juge doit suivre, une à une. Des étapes écrites donnent des notes plus stables qu'un simple « note de 0 à 1 ». Sur « June 29th, 2007 » : une affirmation, appuyée par la référence, donc <b>1,0</b>, là où exact match disait 0. DeepEval lance ces notes comme des tests.`,
      show: ['rubric', 'judge'], state: { judge: 'ok' }, badge: { judge: 'note : 1,0' }, flow: [{ path: ['rubric', 'judge'], kind: 'ce qu\'on regarde' }],
      metrics: { 'Méthode': 'G-Eval', Note: ['1,0', 'good'] } },
    { name: 'Le juge est-il d\'accord avec un humain ?', text: `Un juge a ses travers : il préfère les réponses longues, ou celles d'un modèle de sa famille. Avant de croire ses notes, on note soi-même un lot de réponses (le dépôt en demande 100) et on compare. Ici 5 réponses, A à E (exemple inventé) : un point par réponse. Sur la diagonale, juge et humain donnent la même note.`,
      show: ['cal'], chart: { cal: [{ seg: [[0, 0], [1.1, 1.1]], dash: true, color: 'grey' }, { text: [0.62, 0.4], label: 'pointillé : même note', color: 'grey', anchor: 'start' }, ...PTS.map(([label, x, y]) => ({ dot: [x, y], color: 'blue', label }))] },
      metrics: { 'Méthode': 'calibration', Note: '–' } },
    { name: 'Spearman : comparer les deux classements', text: `On classe les 5 réponses selon l'humain, puis selon le juge, et on prend d, l'écart entre les deux rangs de chaque réponse. Le <i>rho</i> de Spearman vaut 1 − 6 × (somme des d²) / (n × (n² − 1)). Ici la somme vaut 4 et n = 5 : 1 − 24 / 120 = <b>0,8</b>. À 1 les classements sont identiques. Sous 0,7, dit le dépôt, la rubric est à revoir.`,
      show: ['ranks'], cells: { ranks: { '*,5': 'on' } },
      metrics: { 'Accord juge / humain': ['rho 0,8', 'good'] } },
    { name: 'La moyenne cache la panne', text: `Dix cas notés (exemple inventé) : neuf à 0,93, un à 0,13. Moyenne : <b>0,85</b>, rassurante, alors qu'une réponse sur dix est presque toute inventée. Regarde toujours les pires cas. Le dépôt en fait un barrage : un test lancé à chaque modification du code exige 0,85 pour <b>chaque</b> cas, et bloque ici.`,
      show: ['tail'], chart: { tail: [...TAIL, { seg: [[0.3, 0.85], [10.7, 0.85]], dash: true, color: 'ink' }, { text: [10.7, 1.09], label: 'pointillé : moyenne et seuil, 0,85', anchor: 'end' }] },
      metrics: { 'Méthode': 'barrage par cas', Note: ['pire cas 0,13', 'bad'] } },
  ],
}
}
