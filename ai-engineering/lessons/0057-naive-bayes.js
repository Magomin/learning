// The scene of the lesson: the worked example of the repo's lesson. Two classes, three words. Counts in the training mails:
// spam free 80, money 60, meeting 10 (150 words); normal free 5, money 10, meeting 100 (115 words); 40 % of the mails are spam.
// The mail to classify is « free free money ». With Laplace smoothing (+1 per count, +3 per total): 81/153, 61/153, 11/153 and 6/118, 11/118, 101/118.
// Recomputed here: products without smoothing 0.0455 and 0.0000986 (461 times less); with smoothing 0.0447 and 0.000145; sums of natural logs −3.108 and −8.841
// (the repo prints −3.109 and −8.838, from rounded terms); share of spam 0.0447 / (0.0447 + 0.000145) = 99.7 %.
// The step « Un zéro tue tout » is an invented what-if: free never seen in a normal mail (0, 10, 100 out of 110).
// Each class's word probabilities are bars; the mail is three tokens; red is spam, green is normal, blue the mail being read, grey a word the mail does not hold.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const under = (names, y, x = (k) => k + 1) => names.map((label, k) => ({ text: [x(k), y], label, color: 'grey' }))
// One chart, a pair of bars per word: the spam bar on the left (dx −0.2), the normal one on the right.
const bars = (values, labels, color, used = [0, 1, 2]) => values.map((v, k) => ({ bar: [k + (color === 'red' ? 0.8 : 1.2), v], width: 0.34, label: labels[k], color: used.includes(k) ? color : 'grey' }))
// On a bar, the count alone; its total is written once, in the class's colour, at the top of the chart.
const top = (label, color, y = 1.5) => ({ text: [2, y], label, color })
const SPAM = [...bars([80 / 150, 60 / 150, 10 / 150], ['80', '60', '10'], 'red'), top('spam : sur 150 mots', 'red')], NORMAL = [...bars([5 / 115, 10 / 115, 100 / 115], ['5', '10', '100'], 'green'), top('normal : sur 115 mots', 'green', 1.27)]
const SPAM1 = [81 / 153, 61 / 153, 11 / 153], NORMAL1 = [6 / 118, 11 / 118, 101 / 118]
const MAIL = ['w1', 'w2', 'w3'], READ = { w1: 'on', w2: 'on', w3: 'on' }
window.SCENE = {
  nodes: {
    w1: { at: P(-1.05, 0), kind: 'token', text: 'free', color: 'blue' },
    w2: { at: P(0, 0), kind: 'token', text: 'free', color: 'blue' },
    w3: { at: P(1.05, 0), kind: 'token', text: 'money', color: 'blue' },
    words: { at: P(0, 5.6), kind: 'chart', w: 8, h: 4.2, x: [0.45, 3.55], y: [0, 1.75], ticks: { y: [0.5, 1] }, axes: { y: 'P(mot | classe)' }, draw: under(['free', 'money', 'meeting'], -0.1) },
    verdict: { at: P(0, 5.6), kind: 'chart', w: 6, h: 4.2, x: [0.4, 2.6], y: [0, 1.3], ticks: { y: [0.5, 1] }, axes: { y: 'probabilité' }, draw: under(['spam', 'normal'], -0.1) },
    logs: { at: P(0, 5.6), kind: 'chart', w: 6, h: 4.2, x: [0.4, 2.6], y: [-10.5, 3.5], ticks: { y: [-3, -6, -9] }, axes: { y: 'somme des ln' } },
  },
  legend: { spam: '#f4c4bb', normal: '#cfe8cf', 'le mail': '#c9dcf4' },
  metrics: ['Score spam', 'Score normal', 'Verdict'],
  steps: [
    { name: 'Un mail, deux classes', text: 'Un mail arrive : « free free money ». Spam ou normal ? Avant de le lire, on sait seulement que 40 % des mails d\'entraînement sont des spams : c\'est le <i>prior</i>. Le théorème de Bayes dit comment les mots le corrigent : score d\'une classe = P(classe) × P(mots | classe), la probabilité de voir ces mots dans un mail de cette classe. Le plus haut score gagne.',
      show: [...MAIL, 'verdict'], chart: { verdict: [{ bar: [1, 0.4], label: '40 %', color: 'red' }, { bar: [2, 0.6], label: '60 %', color: 'green' }] },
      metrics: { 'Score spam': '0,4', 'Score normal': '0,6', Verdict: 'pas encore lu' } },
    { name: 'Compter les mots des spams', text: 'L\'entraînement n\'est qu\'un comptage. Dans tous les spams : « free » 80 fois, « money » 60, « meeting » 10, soit 150 mots. Donc P(free | spam) = 80 / 150 = <b>0,533</b>, P(money | spam) = 0,400, P(meeting | spam) = 0,067. Ces barres sont tout ce que le modèle sait d\'un spam.',
      show: [...MAIL, 'words'], chart: { words: SPAM },
      metrics: { 'Score spam': '–', 'Score normal': '–', Verdict: '–' } },
    { name: 'Et ceux des mails normaux', text: 'Même comptage dans les mails normaux : « free » 5 fois, « money » 10, « meeting » 100, soit 115 mots. P(free | normal) = 5 / 115 = <b>0,043</b>, P(money | normal) = 0,087, P(meeting | normal) = 0,870. Les deux profils sont à l\'opposé.',
      show: [...MAIL, 'words'], chart: { words: [...SPAM, ...NORMAL] },
      metrics: { 'Score spam': '–', 'Score normal': '–', Verdict: '–' } },
    { name: 'L\'hypothèse naïve : multiplier', text: 'Pour la probabilité du mail entier, on fait comme si chaque mot tombait sans regarder les autres : on <b>multiplie</b>, un facteur par mot du mail. Spam : 0,4 × 0,533 × 0,533 × 0,400 = <b>0,0455</b>. Normal : 0,6 × 0,043 × 0,043 × 0,087 = <b>0,0001</b>. « meeting » n\'est pas dans le mail : il ne compte pas. Spam gagne, plus de 400 fois plus haut.',
      show: [...MAIL, 'words'], state: READ,
      chart: { words: [...bars([80 / 150, 60 / 150, 10 / 150], ['0,533', '0,400', ''], 'red', [0, 1]), ...bars([5 / 115, 10 / 115, 100 / 115], ['0,043', '0,087', ''], 'green', [0, 1]),
        top('0,4 × 0,533 × 0,533 × 0,400 = 0,0455', 'red'), top('0,6 × 0,043 × 0,043 × 0,087 = 0,0001', 'green', 1.27)] },
      metrics: { 'Score spam': ['0,0455', 'good'], 'Score normal': '0,0001', Verdict: 'spam' } },
    { name: 'Un zéro tue tout', text: 'Et si « free » n\'avait <b>jamais</b> été vu dans un mail normal ? 0 sur 110 mots : probabilité 0. Le score normal de notre mail tombe à 0,6 × 0 × 0 × … = 0. Pire : un mail « free meeting meeting meeting », à l\'évidence une invitation, ne pourrait plus être classé normal. Un seul mot jamais vu efface tous les autres indices.',
      show: [...MAIL, 'words'],
      chart: { words: [...SPAM, ...bars([0, 10 / 110, 100 / 110], ['0', '10', '100'], 'green'), top('normal : sur 110 mots, score × 0 = 0', 'green', 1.27)] },
      metrics: { 'Score spam': '–', 'Score normal': ['0', 'bad'], Verdict: ['faussé', 'bad'] } },
    { name: 'Laplace : +1 à chaque compte', text: 'Le remède, le <i>Laplace smoothing</i> : ajouter 1 à chaque compte, donc 3 au total puisqu\'il y a 3 mots. Avec les vrais comptes : P(free | spam) = (80 + 1) / (150 + 3) = <b>0,529</b> ; P(free | normal) = (5 + 1) / (115 + 3) = <b>0,051</b>. Un mot jamais vu vaudrait 1 / 118 : petit, mais plus jamais zéro.',
      show: [...MAIL, 'words'], chart: { words: [...bars(SPAM1, ['81', '61', '11'], 'red'), top('spam : sur 150 + 3 mots', 'red'), ...bars(NORMAL1, ['6', '11', '101'], 'green'), top('normal : sur 115 + 3 mots', 'green', 1.27)] },
      metrics: { 'Score spam': '–', 'Score normal': '–', Verdict: '–' } },
    { name: 'Additionner des logarithmes', text: 'Un vrai mail a des centaines de mots : le produit de centaines de nombres sous 1 finit arrondi à 0 par l\'ordinateur. On additionne donc leurs logarithmes (la touche ln) : le plus grand produit garde la plus grande somme. Spam : ln 0,4 + 2 × ln 0,529 + ln 0,399 = −0,92 − 1,27 − 0,92 = <b>−3,11</b>. Normal : −0,51 − 5,96 − 2,37 = <b>−8,84</b>. Le moins négatif gagne.',
      show: [...MAIL, 'logs'], state: READ,
      chart: { logs: [{ bar: [1, -3.108], label: '−3,11', color: 'red' }, { bar: [2, -8.841], label: '−8,84', color: 'green' }, { text: [1, -4.1], label: 'spam', color: 'grey' }, { text: [2, -9.85], label: 'normal', color: 'grey' }] },
      metrics: { 'Score spam': ['−3,11', 'good'], 'Score normal': '−8,84', Verdict: 'spam' } },
    { name: 'Bon gagnant, certitude gonflée', text: 'En probabilité : les deux produits lissés valent 0,0447 et 0,000145, et la part du spam est 0,0447 / (0,0447 + 0,000145) = <b>99,7 %</b>. Le gagnant est fiable, ce chiffre non : « free » et « money » vont souvent ensemble, et le modèle compte deux fois le même indice. C\'est le prix de l\'hypothèse naïve : un bon classement, des probabilités trop sûres.',
      show: [...MAIL, 'verdict'], chart: { verdict: [{ bar: [1, 0.9968], label: '99,7 %', color: 'red' }, { bar: [2, 0.0032], label: '0,3 %', color: 'green' }] },
      metrics: { 'Score spam': ['99,7 %', 'good'], 'Score normal': '0,3 %', Verdict: 'spam' } },
  ],
}
}
