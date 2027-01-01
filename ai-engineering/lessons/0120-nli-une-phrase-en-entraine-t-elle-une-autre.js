// The scene of the lesson: natural language inference (NLI), a premise t and a hypothesis h, three labels.
// From the repo's lesson and its code/main.py: the pairs (« A cat is sleeping on the couch. » with its three hypotheses,
// « The stock market rallied today. » / « Stocks went up today. »), the toy rule (share of the hypothesis's content words found in
// the premise ; 0,5 or more → entailment, unless a negation sits on one side only → contradiction), the input [CLS] t [SEP] h [SEP],
// the zero-shot text with its four labels and its template « This example is about {label}. », the 0,5 threshold of the faithfulness check.
// Recomputed here with the rule rewritten (the repo's code was not run): overlaps 1/2 and 1/4, and 10 of the repo's 12 pairs right.
// Invented here, as examples: the three scores of the real model (3,1 ; 0,9 ; −1,2 → softmax 88,9 % · 9,9 % · 1,2 %),
// the four entailment probabilities of the zero-shot step, and the whole faithfulness example (passage, three claims, 0,97 · 0,88 · 0,06).
// The picture: the pair is a matrix of two lines, every word a token, every probability a bar.
// One colour per label through the scene: green = entailment, red = contradiction, blue = neutral.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const pct = (v) => `${Math.round(v * 100)} %`
const word = (at, text) => ({ at, kind: 'token', text })
const T = 't · A cat is sleeping on the couch.', H1 = 'h · There is a cat in the room.', H2 = 'h · There is no cat in the room.', H3 = 'h · The dog chased the ball.'
const SCORES = [3.1, 0.9, -1.2], TOTAL = SCORES.reduce((sum, v) => sum + Math.exp(v), 0), NLI = SCORES.map((v) => Math.exp(v) / TOTAL)
// the four label tokens sit side by side; the bars of the zero-shot chart stand under them (x in screen points)
const ZX = [43, 132.5, 226, 336.5], ZS = [0.94, 0.02, 0.21, 0.08], CLAIMS = [0.97, 0.88, 0.06]
const BARS = { kind: 'chart', h: 2.8, y: [0, 1.1], ticks: { y: [0.5, 1] } }
window.SCENE = {
  nodes: {
    pairs: { at: P(0, 4.6), kind: 'matrix', cw: 280, rows: [[T], [H1], [''], ['']], label: 'prémisse t, hypothèse h' },
    ent: word(P(-1.57, 7.6), 'entailment'), con: word(P(0.17, 7.6), 'contradiction'), neu: word(P(1.73, 7.6), 'neutral'),
    pc1: word(P(-1.15, 2.4), 'cat'), pc2: word(P(0, 2.4), 'sleeping'), pc3: word(P(1.15, 2.4), 'couch'),
    hc1: word(P(-1.15, 5.2), 'cat'), hc2: word(P(0, 5.2), 'room'), hneg: word(P(1.15, 5.2), 'no'),
    q1: word(P(-1.8, 2.4), 'stock'), q2: word(P(-0.6, 2.4), 'market'), q3: word(P(0.6, 2.4), 'rallied'), q4: word(P(1.8, 2.4), 'today'),
    g1: word(P(-1.8, 5.2), 'stocks'), g2: word(P(-0.6, 5.2), 'went'), g3: word(P(0.6, 5.2), 'up'), g4: word(P(1.8, 5.2), 'today'),
    input: { at: P(0, 1.6), kind: 'matrix', cw: 70, rows: [['[CLS]', 'prémisse', '[SEP]', 'hypothèse', '[SEP]']], label: 'une seule entrée' },
    enc: { at: P(0, 4.7), kind: 'server', color: 'white', label: 'Encoder (DeBERTa…)' },
    nli: { ...BARS, at: P(0, 9.6), w: 7.6, x: [0.5, 3.5], label: 'softmax sur 3 étiquettes' },
    z1: word(P(-2.01, 6.6), 'finance'), z2: word(P(-0.84, 6.6), 'sports'), z3: word(P(0.39, 6.6), 'politics'), z4: word(P(1.85, 6.6), 'technology'),
    zs: { ...BARS, at: P(0, 10.6), w: 8.9, x: [0, 392], label: 'P(entailment) par étiquette' },
    faith: { ...BARS, at: P(0, 9.2), w: 5.2, x: [0.5, 3.5], label: 'P(entailment) par affirmation' },
  },
  links: [['pc1', 'hc1'], ['q4', 'g4']],
  metrics: ['Verdict', 'Recouvrement', 'P(entailment)'],
  legend: { entailment: '#2e7d32', contradiction: '#c4242a', neutral: '#1d5fbf' },
  steps: [
    { name: 'Deux textes, une question', text: 'La <i>natural language inference</i> (NLI) reçoit deux textes : une <b>prémisse</b> t et une <b>hypothèse</b> h. La question : quelqu\'un qui lit t conclurait-il que h est vraie ? Ici oui : un chat dort sur le canapé, donc il y a un chat dans la pièce. L\'étiquette est <i>entailment</i> (t entraîne h). On juge comme un lecteur ordinaire, pas comme un logicien.',
      show: ['pairs', 'ent', 'con', 'neu'], cells: { pairs: { '1,0': 'ok' } }, state: { ent: 'ok' },
      metrics: { Verdict: ['entailment', 'good'], Recouvrement: '–', 'P(entailment)': '–' } },
    { name: 'Trois étiquettes, pas deux', text: 'Même prémisse, deux autres hypothèses. « There is no cat in the room » : t l\'exclut, c\'est une <i>contradiction</i>. « The dog chased the ball » : t n\'en dit rien, ni pour ni contre, c\'est <i>neutral</i>. Toute la tâche tient là : deux textes en entrée, une étiquette parmi trois en sortie.',
      show: ['pairs', 'ent', 'con', 'neu'], rows: { pairs: [[T], [H1], [H2], [H3]] }, cells: { pairs: { '1,0': 'ok', '2,0': 'hot', '3,0': 'on' } }, state: { ent: 'ok', con: 'hot', neu: 'on' },
      metrics: { Verdict: '3 possibles' } },
    { name: 'Un jouet à la main : compter les mots communs', text: 'Le code du dépôt fait un classifieur jouet. Il retire les mots vides (a, is, the, there, in, on…) et garde les <b>mots pleins</b>. Prémisse : cat, sleeping, couch. Hypothèse : cat, room. Le recouvrement est la part des mots pleins de h qu\'on retrouve dans t : « cat » oui, « room » non, donc 1 sur 2 = <b>0,5</b>. Règle : à 0,5 ou plus, entailment.',
      show: ['pc1', 'pc2', 'pc3', 'hc1', 'hc2', 'ent', 'con', 'neu'], state: { pc1: 'ok', hc1: 'ok', ent: 'ok' }, badge: { pc3: 'prémisse', hc2: 'hypothèse', ent: 'le jouet' },
      metrics: { Verdict: 'entailment', Recouvrement: '1 sur 2' } },
    { name: 'Une négation d\'un seul côté', text: 'Deuxième hypothèse : « There is <b>no</b> cat in the room ». Les mots pleins sont les mêmes, le recouvrement reste 0,5. Mais le jouet cherche aussi les mots de négation (not, no, never, nobody…) : il y en a un dans h et aucun dans t. Recouvrement suffisant et négation d\'un seul côté : <i>contradiction</i>.',
      show: ['pc1', 'pc2', 'pc3', 'hc1', 'hc2', 'hneg', 'ent', 'con', 'neu'], state: { pc1: 'ok', hc1: 'ok', hneg: 'hot', con: 'hot' }, badge: { pc3: 'prémisse', hneg: 'négation', con: 'le jouet' },
      metrics: { Verdict: 'contradiction' } },
    { name: 'Le jouet casse dès que les mots changent', text: '« The stock market rallied today » et « Stocks went up today » : pour un lecteur, entailment. Le jouet, lui, compte : « stocks » n\'est pas « stock », « went » et « up » sont absents, seul « today » est commun. 1 sur 4 = <b>0,25</b>, sous 0,5 : il répond neutral. Sur les 12 paires du dépôt il en réussit 10 et rate 2, deux entailments dits avec d\'autres mots. Compter des mots ne lit pas le sens.',
      show: ['q1', 'q2', 'q3', 'q4', 'g1', 'g2', 'g3', 'g4', 'ent', 'con', 'neu'], state: { q4: 'ok', g4: 'ok', neu: 'on' }, badge: { q1: 'prémisse', g1: 'hypothèse', neu: 'le jouet', ent: 'un lecteur' },
      metrics: { Verdict: ['neutral : faux', 'bad'], Recouvrement: '1 sur 4' } },
    { name: 'Le vrai modèle lit les deux phrases ensemble', text: 'Un vrai modèle NLI est un <i>transformer encoder</i> (BERT, RoBERTa, DeBERTa) : un réseau où chaque mot regarde tous les autres. On lui donne la paire en une seule entrée, [CLS] prémisse [SEP] hypothèse [SEP]. Du vecteur de [CLS] sortent trois scores, ici inventés : 3,1 ; 0,9 ; −1,2. <i>Softmax</i> (e<sup>score</sup> divisé par le total, e ≈ 2,718) : 22,20 sur 24,96, soit <b>89 %</b> pour entailment. Il a lu « went up » comme « rallied ».',
      show: ['input', 'enc', 'nli'], flow: [{ path: ['input', 'enc', 'nli'] }],
      chart: { nli: [{ bar: [1, NLI[0]], color: 'green', label: pct(NLI[0]) }, { bar: [2, NLI[1]], color: 'blue', label: pct(NLI[1]) }, { bar: [3, NLI[2]], color: 'red', label: pct(NLI[2]) },
        { text: [1, -0.12], label: 'entailment' }, { text: [2, -0.12], label: 'neutral' }, { text: [3, -0.12], label: 'contradiction' }] },
      metrics: { Verdict: ['entailment', 'good'], Recouvrement: '–', 'P(entailment)': '89 %' } },
    { name: 'Classer sans exemples : zero-shot', text: 'Premier usage. Tu veux ranger un texte dans un thème, sans aucun exemple étiqueté (<i>zero-shot</i>). Chaque thème devient une hypothèse : « This example is about finance. », puis sports, politics, technology. Le modèle NLI donne P(entailment) pour chacune (chiffres inventés ici) et tu gardes la plus haute : <b>finance</b>, 94 %. Aucun entraînement : la phrase-gabarit fait tout, et la changer change les résultats.',
      show: ['pairs', 'z1', 'z2', 'z3', 'z4', 'zs'], rows: { pairs: [['t · The stock market rallied after the'], ['central bank cut interest rates.'], ['h · This example is about finance.'], ['h · This example is about sports. …']] },
      cells: { pairs: { '2,0': 'ok' } }, state: { z1: 'ok' }, chart: { zs: ZS.map((v, n) => ({ bar: [ZX[n], v], width: 56, color: n ? 'grey' : 'green', label: pct(v) })) },
      metrics: { Verdict: 'finance', 'P(entailment)': '94 %' } },
    { name: 'Vérifier une réponse : la fidélité', text: 'Second usage. Un chatbot répond à partir d\'un passage retrouvé (<i>RAG</i>). Découpe sa réponse en affirmations ; le passage est t, chaque affirmation est h. Exemple inventé : 97 % et 88 % passent le seuil de 0,5, « Inflation fell » reste à 6 % : le passage n\'en dit rien. Fidélité = 2 affirmations soutenues sur 3 = <b>0,67</b>, et la troisième est une hallucination probable.',
      show: ['pairs', 'faith'], rows: { pairs: [['t · The bank cut rates. Stocks rallied.'], ['1 · The bank cut rates.'], ['2 · Stocks went up.'], ['3 · Inflation fell.']] },
      cells: { pairs: { '1,0': 'ok', '2,0': 'ok', '3,0': 'on' } },
      chart: { faith: [...CLAIMS.map((v, n) => ({ bar: [n + 1, v], color: v > 0.5 ? 'green' : 'blue', label: pct(v) })), ...CLAIMS.map((v, n) => ({ text: [n + 1, -0.12], label: `n° ${n + 1}` })),
        { seg: [[0.5, 0.5], [3.5, 0.5]], dash: true, color: 'ink' }, { text: [3, 0.6], label: 'seuil 0,5' }] },
      metrics: { Verdict: 'fidélité 2 sur 3', 'P(entailment)': '97 % · 88 % · 6 %' } },
  ],
}
}
