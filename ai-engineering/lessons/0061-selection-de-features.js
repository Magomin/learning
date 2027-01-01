// The scene of the lesson. An invented example: 8 mails (4 spams, 4 normal) and 5 features worth 0 or 1: « @ » (in every mail),
// « gratuit », « promo » (equal to gratuit on 7 mails of 8), « lien », « pair » (sent on an even day: noise).
// The methods are the repo's: variance threshold, mutual information (natural log), RFE on a logistic regression, L1 by soft threshold.
// Recomputed here. Variances: 0 · 0,234 · 0,25 · 0,25 · 0,25. Mutual information: gratuit 0,380 (terms 0,235 − 0,115 + 0,260), promo 0,131, lien 0,131, pair 0.
// RFE, logistic regression from zero weights, learning rate 0,1, 300 steps: round 1 weights 1,97 · 0,25 · 1,08 · 0,03 (pair goes),
// round 2 weights 1,97 · 0,29 · 1,07 (promo goes). L1, same training with alpha 0,05: 1,55 · 0 · 0,56 · 0.
// Matrices and bar charts at the same place, one shown per step. red = removed, green = kept, blue = what the step looks at.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const MAILS = [[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 0, 1], [1, 1, 1, 1, 0, 1], [1, 1, 0, 0, 1, 1], [1, 1, 1, 0, 0, 0], [1, 0, 0, 1, 1, 0], [1, 0, 0, 0, 1, 0], [1, 0, 0, 0, 0, 0]]
const fr = (v) => String(v).replace('.', ',')
// one bar per feature, its name under the axis; a null value is a feature already removed
const bars = (top, list) => list.flatMap(([name, value, color], i) => [
  ...(value == null ? [] : [{ bar: [i + 1, value], color, label: fr(value) }]),
  { text: [i + 1, -top * 0.09], label: name, color: value == null ? 'grey' : 'ink' }])
const plot = (n, top, ticks, title) => ({ at: [0, 0], kind: 'chart', w: 9, h: 5.5, x: [0.3, n + 0.7], y: [0, top], ticks: { y: ticks }, draw: [{ text: [n + 0.65, top * 0.95], label: title, anchor: 'end' }] })
window.SCENE = {
  nodes: {
    data: { at: [0, 0], kind: 'matrix', cw: 66, rows: [['@', 'gratuit', 'promo', 'lien', 'pair', 'spam'], ...MAILS], label: 'une ligne par mail, 1 = oui' },
    vari: plot(5, 0.32, [0.1, 0.2, 0.3], 'variance de chaque colonne'),
    tab: { at: [0, 0], kind: 'matrix', cw: 74, size: 1.25, rows: [['', 'spam', 'normal', 'total'], ['gratuit', 4, 1, 5], ['sans', 0, 3, 3], ['total', 4, 4, 8]], label: '« gratuit » contre la cible, en nombre de mails' },
    mi: plot(4, 0.46, [0.1, 0.2, 0.3, 0.4], 'mutual information avec la cible'),
    wts: plot(4, 2.4, [0.5, 1, 1.5, 2], 'taille du poids appris, sans son signe'),
  },
  metrics: ['Méthode', 'Features gardées', 'Entraînements'],
  steps: [
    { name: 'Cinq features, huit mails', text: 'Huit mails, un exemple inventé : 4 spams, 4 normaux. Pour chacun, cinq <i>features</i> (les mesures qu\'on donne au modèle), qui valent 1 ou 0 : le mail contient un @, le mot « gratuit », le mot « promo », un lien, et il est parti un jour pair. La dernière colonne est la cible à prédire. Plus de features ne veut pas dire mieux : celles qui ne disent rien ralentissent le modèle et l\'aident à apprendre du bruit.',
      show: ['data'], cells: { data: { '*,5': 'on' } },
      metrics: { 'Méthode': '–', 'Features gardées': '5', 'Entraînements': '0' } },
    { name: 'Variance : la colonne qui ne bouge pas', text: 'Premier tri, le plus bête. La <b>variance</b> d\'une colonne est la moyenne des (valeur − moyenne)². La colonne @ vaut 1 partout : moyenne 1, tous les écarts à 0, variance <b>0</b>. Une colonne qui ne change jamais ne peut pas distinguer un spam d\'un mail normal : on la retire, sans même regarder la cible.',
      show: ['data'], cells: { data: { '*,0': 'hot' } },
      metrics: { 'Méthode': 'variance', 'Features gardées': '4' } },
    { name: 'Le bruit aussi varie', text: '« gratuit » vaut 1 dans 5 mails sur 8 : moyenne 0,625, variance (5 × 0,375² + 3 × 0,625²) / 8 = <b>0,23</b>. Les trois autres valent 1 une fois sur deux : 0,25. La plus haute variance va donc aussi à « pair », qui n\'a aucun rapport avec le spam. Ce filtre enlève les colonnes mortes, rien de plus : pour la suite il faut regarder la cible.',
      show: ['vari'], chart: { vari: bars(0.32, [['@', 0, 'red'], ['gratuit', 0.23, 'blue'], ['promo', 0.25, 'blue'], ['lien', 0.25, 'blue'], ['pair', 0.25, 'blue']]) } },
    { name: 'Mutual information : compter les cases', text: 'La <i>mutual information</i> (MI) mesure ce qu\'une feature apprend sur la cible. On compte les mails dans chaque case, puis on additionne, case par case : p(case) × ln(p(case) / (p(ligne) × p(colonne))), où p est une part des 8 mails et ln le logarithme de la calculatrice. Case « gratuit et spam » : 0,5 × ln(0,5 / (0,625 × 0,5)) = 0,5 × ln 1,6 = <b>0,235</b>. Avec les autres cases : 0,235 − 0,115 + 0,260 = <b>0,38</b>.',
      show: ['tab'], cells: { tab: { '1,1': 'on' } },
      metrics: { 'Méthode': 'mutual information' } },
    { name: 'Classer par score', text: 'Même calcul pour chaque feature. « pair » tombe à <b>0</b> : il y a autant de jours pairs chez les spams que chez les normaux, chaque case vaut p(ligne) × p(colonne), et ln 1 = 0. « promo » et « lien » sont à égalité, 0,13. C\'est une méthode <i>filter</i> : aucun modèle à entraîner, mais chaque colonne est notée seule. Elle ne voit pas que « promo » répète « gratuit » sur 7 mails sur 8.',
      show: ['mi'], chart: { mi: bars(0.46, [['gratuit', 0.38, 'green'], ['promo', 0.13, 'blue'], ['lien', 0.13, 'blue'], ['pair', 0, 'red']]) },
      metrics: { 'Features gardées': 'gratuit + ?' } },
    { name: 'RFE : entraîner, retirer la plus faible', text: '<b>RFE</b> (<i>recursive feature elimination</i>) est une méthode <i>wrapper</i> : elle demande son avis à un modèle. On entraîne une régression logistique sur les 4 features, puis on lit la taille de chaque poids, sans son signe : un poids proche de 0 veut dire que le modèle se sert peu de la feature. « pair » a le plus petit, <b>0,03</b> : on la retire.',
      show: ['wts'], chart: { wts: bars(2.4, [['gratuit', 1.97, 'blue'], ['promo', 0.25, 'blue'], ['lien', 1.08, 'blue'], ['pair', 0.03, 'red']]) },
      metrics: { 'Méthode': 'RFE, tour 1', 'Features gardées': '3', 'Entraînements': '1' } },
    { name: 'RFE, tour 2 : « promo » tombe', text: 'On réentraîne sur les 3 restantes : les poids bougent, car chaque feature est jugée à côté des autres. « promo » pèse <b>0,29</b> contre 1,07 pour « lien » : à côté de « gratuit », elle n\'apporte presque rien de neuf. RFE tranche là où la MI hésitait. Le prix : un entraînement par feature retirée.',
      show: ['wts'], chart: { wts: bars(2.4, [['gratuit', 1.97, 'green'], ['promo', 0.29, 'red'], ['lien', 1.07, 'green'], ['pair', null]]) },
      metrics: { 'Méthode': 'RFE, tour 2', 'Features gardées': 'gratuit, lien', 'Entraînements': '2' } },
    { name: 'L1 : le modèle trie tout seul', text: 'Méthode <i>embedded</i> : le tri se fait pendant l\'entraînement. La régularisation <b>L1</b> ajoute à la loss une amende, alpha × la somme des tailles des poids. En pratique, à chaque pas, chaque poids est tiré vers 0 d\'une petite quantité fixe, et celui qui est plus petit que cette quantité tombe à <b>0 pile</b>. Ici, alpha = 0,05 : « promo » et « pair » finissent à 0 en un seul entraînement.',
      show: ['wts'], chart: { wts: bars(2.4, [['gratuit', 1.55, 'green'], ['promo', 0, 'red'], ['lien', 0.56, 'green'], ['pair', 0, 'red']]) },
      metrics: { 'Méthode': 'L1', 'Features gardées': 'gratuit, lien', 'Entraînements': '1' } },
  ],
}
}
