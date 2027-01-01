// The scene of the lesson: why a bag of words cannot read « not good », and the NOT_ marking that repairs it.
// From the repo's lesson: the rule (after not, no, never… prefix every token with NOT_ until the next punctuation), its example
// « not good at all . but funny » → not NOT_good NOT_at NOT_all . but funny, the two classifiers (Naive Bayes with +1 smoothing,
// logistic regression with epochs 500, lr 0.05, l2 0.01) and the repo's own ten training reviews with its test « this movie was not good ».
// Invented example, small enough to redo by hand: four training reviews, « good movie » and « not bad » positive, « bad movie » and « not good » negative.
// Recomputed here with my own few lines (the repo's code was read, not run):
//   plain counts: both classes hold good, bad, movie, not once each, so every review gets the same score on both sides;
//   with NOT_: 6 words, 4 tokens per class, P = (count + 1) / (4 + 6); « not good » → 0.5 × 0.2 × 0.1 = 0.010 positive, 0.5 × 0.2 × 0.2 = 0.020 negative;
//   logistic regression on the same four reviews: weights good +1.54, bad −1.54, NOT_good −1.54, NOT_bad +1.54, movie 0, not 0, bias 0; sigmoid(−1.54) = 0.176;
//   the repo's run: 44 words, 26 positive tokens, 25 negative; « this movie was not good » keeps this (1, 0), movie (1, 0), not (0, 1):
//   ln 0.5 + 2 ln(2/70) + ln(1/70) = −12.05 positive, ln 0.5 + 2 ln(1/69) + ln(2/69) = −12.70 negative, so it answers positive, which is wrong.
// The last step is invented too: 100 reviews, 80 positive, a model that always answers positive: accuracy 0.80, F1 0.889 and 0, macro-F1 0.444.
// Green leans positive, red leans negative, blue is the review being classified, yellow a token marked by the negation, grey a word never seen.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const word = (text, c, r, color) => ({ at: P(c, r), kind: 'token', text, color })
const under = (names, y) => names.map((label, k) => ({ text: [k + 1, y], label, color: 'grey' }))
const W = [['good', 1.54, 'green'], ['NOT_good', -1.54, 'red'], ['NOT_bad', 1.54, 'green'], ['bad', -1.54, 'red'], ['movie', 0, 'grey'], ['not', 0, 'grey']]
// a word sits across the axis from its bar, and a negative weight is written under its bar: nothing piles up on the axis
const weights = W.flatMap(([name, w, color], k) => [{ bar: [k + 1, w], label: w > 0 ? '+1,54' : w ? '' : '0', color }, { text: [k + 1, w < 0 ? 0.3 : -0.4], label: name, color: 'ink' }, ...(w < 0 ? [{ text: [k + 1, w - 0.4], label: '−1,54', color: 'ink' }] : [])])
const TRAIN = ['p1', 'p2', 'p3', 'p4', 'n1', 'n2', 'n3', 'n4'], RULE = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7'], RUN = ['s1', 's2', 's3', 's4', 's5']
window.SCENE = {
  nodes: {
    p1: word('good', -1.6, 1, 'green'), p2: word('movie', -0.72, 1, 'green'), p3: word('not', 0.6, 1, 'green'), p4: word('bad', 1.4, 1, 'green'),
    n1: word('bad', -1.6, 2.8, 'red'), n2: word('movie', -0.72, 2.8, 'red'), n3: word('not', 0.6, 2.8, 'red'), n4: word('good', 1.4, 2.8, 'red'),
    q1: word('not', -0.55, 2, 'blue'), q2: word('good', 0.3, 2, 'blue'), q3: word('NOT_good', 0.55, 2, 'yellow'),
    bag: { at: P(0, 6.2), kind: 'matrix', cw: 92, rows: [['mot', 'positif', 'négatif'], ['good', 1, 1], ['bad', 1, 1], ['movie', 1, 1], ['not', 1, 1]], label: 'comptes par classe' },
    r1: word('not', -1.84, 1.6, 'blue'), r2: word('NOT_good', -0.78, 1.6, 'yellow'), r3: word('NOT_at', 0.45, 1.6, 'yellow'), r4: word('NOT_all', 1.63, 1.6, 'yellow'),
    r5: word('.', -0.8, 3.4, 'blue'), r6: word('but', -0.05, 3.4, 'blue'), r7: word('funny', 0.8, 3.4, 'blue'),
    bag2: { at: P(0, 6.4), kind: 'matrix', cw: 92, rows: [['mot', 'positif', 'négatif'], ['good', 1, 0], ['bad', 0, 1], ['movie', 1, 1], ['not', 1, 1], ['NOT_good', 0, 1], ['NOT_bad', 1, 0]], label: 'comptes après marquage' },
    nb: { at: P(0, 7), kind: 'chart', w: 6, h: 3.8, x: [0.4, 2.6], y: [0, 0.027], axes: { y: 'score Naive Bayes' }, draw: under(['positif', 'négatif'], -0.0035) },
    lr: { at: P(0, 7), kind: 'chart', w: 8, h: 4.2, x: [0.4, 6.6], y: [-2.5, 2.5], axes: { y: 'poids appris' } },
    s1: word('this', -0.9, 1.6, 'green'), s2: word('movie', 0, 1.6, 'green'), s3: word('was', 0.9, 1.6, 'grey'), s4: word('not', -0.75, 3.4, 'red'), s5: word('NOT_good', 0.4, 3.4, 'grey'),
    conf: { at: P(0, 2.6), kind: 'matrix', cw: 92, rows: [['', 'prédit +', 'prédit −'], ['vrai +', 80, 0], ['vrai −', 20, 0]], label: '100 avis, réponse toujours « + »' },
    score: { at: P(0, 6.9), kind: 'chart', w: 6, h: 2.8, x: [0.4, 2.6], y: [0, 1.2], draw: under(['accuracy', 'macro-F1'], -0.17) },
  },
  legend: { positif: '#cfe8cf', 'négatif': '#f4c4bb', 'avis à classer': '#c9dcf4', 'marqué NOT_': '#f6e3a6' },
  metrics: ['Positif', 'Négatif', 'Verdict'],
  steps: [
    { name: 'Quatre avis pour apprendre', text: 'L\'analyse de sentiment range un avis en positif ou négatif. Recette classique : compter les mots de l\'avis sans garder leur ordre (le <i>bag of words</i>, sac de mots), puis laisser un classifieur apprendre de quel côté penche chaque mot. Exemple inventé, quatre avis : « good movie » et « not bad » sont positifs, « bad movie » et « not good » négatifs.',
      show: TRAIN, badge: { p1: 'positifs', n1: 'négatifs' },
      metrics: { Positif: '2 avis', 'Négatif': '2 avis', Verdict: '–' } },
    { name: 'Le sac de mots ne voit rien', text: 'On compte chaque mot dans chaque classe. Les avis positifs contiennent good, movie, not, bad : une fois chacun. Les négatifs aussi. Les deux colonnes sont <b>identiques</b> : aucun classifieur ne peut trancher, et « not good » sort à 50 / 50. Le sens tenait dans l\'ordre « not » puis « good », et le sac l\'a jeté.',
      show: ['q1', 'q2', 'bag'], badge: { q2: '50 / 50' },
      metrics: { Positif: '50 %', 'Négatif': '50 %', Verdict: ['indécis', 'bad'] } },
    { name: 'Marquer la négation', text: 'Le remède du dépôt tient en une règle, le <i>negation scoping</i> : après un mot de négation (not, no, never…), on colle <b>NOT_</b> devant chaque mot, jusqu\'à la prochaine ponctuation. « not good at all . but funny » devient not NOT_good NOT_at NOT_all . but funny. Le point ferme la portée : « funny » reste intact.',
      show: RULE, badge: { r1: 'ouvre', r5: 'ferme' },
      metrics: { Positif: '–', 'Négatif': '–', Verdict: '–' } },
    { name: 'Recompter : les colonnes se séparent', text: 'On marque les quatre avis, puis on recompte. « not bad » donne not, NOT_bad ; « not good » donne not, NOT_good. Il y a maintenant 6 mots différents, et <b>NOT_good</b> n\'existe que du côté négatif, <b>NOT_bad</b> que du côté positif. « good » et « NOT_good » sont deux mots distincts : le classifieur peut leur donner des sens opposés.',
      show: ['bag2'], cells: { bag2: { '1,*': 'ok', '6,*': 'ok', '2,*': 'hot', '5,*': 'hot' } },
      metrics: { Positif: '4 mots', 'Négatif': '4 mots', Verdict: '–' } },
    { name: 'Naive Bayes tranche', text: '<i>Naive Bayes</i> multiplie la part de la classe (2 avis sur 4 : 0,5) par la probabilité de chaque mot dans cette classe, (compte + 1) / (4 mots de la classe + 6 mots différents). « not good » est devenu not, NOT_good. Positif : 0,5 × 2/10 × 1/10 = <b>0,010</b>. Négatif : 0,5 × 2/10 × 2/10 = <b>0,020</b>. Négatif gagne, deux contre un.',
      show: ['q1', 'q3', 'nb'], chart: { nb: [{ bar: [1, 0.01], label: '0,010', color: 'green' }, { bar: [2, 0.02], label: '0,020', color: 'red' }] },
      metrics: { Positif: '0,010', 'Négatif': ['0,020', 'good'], Verdict: ['négatif', 'good'] } },
    { name: 'Logistic regression : un poids par mot', text: 'La <i>logistic regression</i> apprend un poids par mot : positif s\'il pousse vers « positif », négatif sinon. Entraînée sur les quatre avis marqués, elle trouve +1,54 pour good et NOT_bad, −1,54 pour bad et NOT_good, 0 pour movie et not, qui sont des deux côtés. « not good » : 0 + (−1,54) = −1,54, et la <i>sigmoid</i> (qui ramène un score entre 0 et 1) donne <b>18 %</b> de positif.',
      show: ['q1', 'q3', 'lr'], chart: { lr: weights },
      metrics: { Positif: '18 %', 'Négatif': ['82 %', 'good'], Verdict: ['négatif', 'good'] } },
    { name: 'Le piège : un mot jamais vu', text: 'Le code du dépôt s\'entraîne sur dix avis de films, et « good » n\'y figure dans aucun. Son test « this movie was not good » devient this movie was not NOT_good : « was » et « NOT_good » sont inconnus, donc ignorés. Restent this et movie (vus dans un avis positif) contre not (négatif) : −12,05 contre −12,70 en somme de logarithmes, il répond <b>positif</b>. Marquer ne sert que si le mot marqué a été vu : il faut des milliers d\'avis.',
      show: RUN, badge: { s5: 'jamais vu : ignoré' },
      metrics: { Positif: '−12,05', 'Négatif': '−12,70', Verdict: ['positif : faux', 'bad'] } },
    { name: '80 % de bonnes réponses, modèle inutile', text: 'Dernier piège, la mesure. Exemple inventé : 100 avis dont 80 positifs, et un modèle qui répond toujours « positif ». <i>Accuracy</i> (part de bonnes réponses) : 80 %. Mais son <i>F1</i> (qui mêle précision et rappel) vaut 0,89 sur les positifs et <b>0</b> sur les négatifs, qu\'il ne trouve jamais. Le <i>macro-F1</i> fait la moyenne des deux classes : (0,89 + 0) / 2 = <b>0,44</b>.',
      show: ['conf', 'score'], cells: { conf: { '2,1': 'hot' } }, chart: { score: [{ bar: [1, 0.8], label: '80 %', color: 'grey' }, { bar: [2, 0.444], label: '0,44', color: 'grey' }] },
      metrics: { Positif: 'F1 0,89', 'Négatif': ['F1 0', 'bad'], Verdict: ['macro-F1 0,44', 'bad'] } },
  ],
}
}
