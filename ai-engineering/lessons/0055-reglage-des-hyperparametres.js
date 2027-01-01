// The scene of the lesson. The grid is the one of the repo's lesson: learning rate 0.01, 0.1, 1 × max depth 3, 5, 7, nine trainings.
// The score is an invented example where only the learning rate matters: score = 90 − 20 × (u − 1.5)², u being the number of
// ×10 steps above 0.001 (0.001 → 0, 0.01 → 1, 0.1 → 2, 1 → 3). The nine random draws are invented too; every score is computed from that line.
// Top plot: where each trial sits (learning rate, max depth). Bottom plot: the score against the learning rate alone, on the same axis.
// The « search that learns » step passes a curve through three trials and tries its top: a hand-sized stand-in for the repo's Gaussian process.
// Hyperband's figures (81 settings, a third kept, epochs tripled) are the repo's; 405 and 6 561 are computed here.
// Colours: blue the grid, green the random draws, yellow the search that learns, red what is wasted, grey the truth the search cannot see.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const score = (u) => 90 - 20 * (u - 1.5) ** 2
const GRID = [1, 2, 3].flatMap((u) => [3, 5, 7].map((d) => [u, d]))
const RAND = [[0.3, 6], [2.6, 3], [1.4, 7], [0.8, 4], [2.1, 8], [1.7, 5], [2.9, 2], [1.1, 6], [0.5, 4]]
const LEARN = [[0, 5], [1, 5], [2, 5]]
// the learning rates written under an axis, one ×10 step apart
const scale = (y, below) => [[0, '0,001', y], [1, '0,01', y], [2, '0,1', y], [3, '1', y], [1.5, 'learning rate', below]].map(([u, label, at]) => ({ text: [u, at], label, color: 'grey' }))
const TRUTH = { fn: score, color: 'grey' }
const trials = (list, color) => list.map(([u, d]) => ({ dot: [u, d], color, r: 5 }))
// the same trials seen from below: only their learning rate counts
const drops = (list, color) => [...new Set(list.map(([u]) => u))].map((u) => ({ seg: [[u, 1], [u, 9]], dash: true, color }))
const scores = (list, color) => [...new Set(list.map(([u]) => u))].map((u) => ({ dot: [u, score(u)], color, r: 5 }))
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const BOTH = ['plane', 'byLr']
window.SCENE = {
  nodes: {
    plane: { at: [0, 0], kind: 'chart', w: 8, h: 3.6, x: [-0.3, 3.3], y: [1, 9], ticks: { y: [3, 5, 7] }, axes: { y: 'max depth' }, draw: scale(0.1, -1.4) },
    byLr: { at: [5.3, 5.3], kind: 'chart', w: 8, h: 3.6, x: [-0.3, 3.3], y: [30, 98], ticks: { y: [45, 85] }, axes: { y: 'score' }, draw: scale(23, 9.5) },
    rounds: { at: [2.6, 2.6], kind: 'chart', w: 8, h: 5, x: [0.4, 5.6], y: [0, 95], axes: { y: 'réglages en course' },
      draw: [...[81, 27, 9, 3, 1].map((n, k) => ({ bar: [k + 1, n], label: String(n), color: 'grey' })), ...['1 epoch', '3', '9', '27', '81 epochs'].map((label, k) => say(k + 1, -9, label, 'grey'))] },
  },
  metrics: ['Essais', 'Learning rates testés', 'Meilleur score'],
  steps: [
    { name: 'Deux boutons, neuf essais', text: 'Un <i>hyperparameter</i> est un réglage choisi <b>avant</b> l\'entraînement : le <i>learning rate</i> (la taille du pas), la profondeur maximale d\'un arbre (<i>max depth</i>). Le modèle ne l\'apprend pas, c\'est toi qui l\'essaies, et chaque essai coûte un entraînement complet. Tu en as neuf. En bas, un exemple inventé, que la recherche ne voit pas : le score ne dépend que du learning rate, avec un sommet à 90 vers 0,03.',
      show: BOTH, chart: { plane: [say(1.5, 5, 'où placer 9 essais ?', 'ink')], byLr: [TRUTH, { dot: [1.5, 90], color: 'grey', r: 4 }, say(1.5, 93, 'sommet : 90', 'grey')] },
      metrics: { Essais: '0 / 9', 'Learning rates testés': '0', 'Meilleur score': '–' } },
    { name: 'La grille : toutes les combinaisons', text: 'Le <i>grid search</i> prend quelques valeurs par réglage et les croise toutes. Ici celles du dépôt : learning rate 0,01, 0,1 et 1 ; max depth 3, 5 et 7. 3 × 3 = <b>9 entraînements</b>. Avec six réglages de cinq valeurs, ce serait 5 × 5 × 5 × 5 × 5 × 5 = 15 625.',
      show: BOTH, chart: { plane: trials(GRID, 'blue'), byLr: [TRUTH] },
      metrics: { Essais: '9 / 9', 'Learning rates testés': '–', 'Meilleur score': '–' } },
    { name: 'Vue d\'en bas : trois colonnes', text: 'Seul le learning rate compte ici, et la grille n\'en a essayé que <b>trois</b>, chacun trois fois. On compte en crans de ×10 au-dessus de 0,001 : 0,01 est à 1 cran, 0,1 à 2, 1 à 3. Le score inventé vaut 90 − 20 × (crans − 1,5)² : 85, 85 et 45. Six essais sur neuf n\'ont rien appris de neuf, et le sommet est passé entre deux colonnes.',
      show: BOTH, chart: { plane: [...drops(GRID, 'blue'), ...trials(GRID, 'blue')], byLr: [TRUTH, ...scores(GRID, 'blue'), say(1, 73, '85', 'blue'), say(2, 73, '85', 'blue'), say(2.85, 37, '45', 'blue', 'end')] },
      metrics: { 'Learning rates testés': ['3', 'bad'], 'Meilleur score': '85' } },
    { name: 'Au hasard : neuf points épars', text: 'Le <i>random search</i> garde le même budget mais tire chaque essai au hasard dans la plage : un learning rate et une profondeur, neuf fois. Plus de lignes ni de colonnes.',
      show: BOTH, chart: { plane: trials(RAND, 'green'), byLr: [TRUTH] },
      metrics: { Essais: '9 / 9', 'Learning rates testés': '–', 'Meilleur score': '–' } },
    { name: 'Vue d\'en bas : neuf colonnes', text: 'Les neuf tirages ont neuf learning rates différents. L\'un est tombé à 0,025, soit 1,4 cran : 90 − 20 × (1,4 − 1,5)² = <b>89,8</b>. Même coût que la grille, et le réglage qui compte est exploré trois fois plus finement. C\'est pour ça que le hasard bat la grille dès qu\'un ou deux réglages seulement pèsent, ce qui est le cas courant.',
      show: BOTH, chart: { plane: [...drops(RAND, 'green'), ...trials(RAND, 'green')], byLr: [TRUTH, ...scores(RAND, 'green'), say(1.4, 96, '89,8', 'green', 'end')] },
      metrics: { 'Learning rates testés': ['9', 'good'], 'Meilleur score': ['89,8', 'good'] } },
    { name: 'Tirer le cran, pas la valeur', text: 'Piège : tirer le learning rate directement entre 0,001 et 1. La tranche de 0,1 à 1 couvre 0,9 sur 0,999 de la plage : <b>90 %</b> des tirages y tombent, là où le score s\'effondre, et presque aucun près de 0,03. On tire donc le nombre de crans (échelle <i>log</i>) : chaque tranche de ×10 reçoit alors un tiers des essais.',
      show: BOTH, chart: { plane: [{ area: [[2, 1], [3, 1], [3, 9], [2, 9]], color: 'red' }, say(2.5, 5.6, '90 % des', 'red'), say(2.5, 4, 'tirages directs', 'red')], byLr: [{ area: [[2, 30], [3, 30], [3, 98], [2, 98]], color: 'red' }, TRUTH, { dot: [1.5, 90], color: 'grey', r: 4 }, say(1.5, 76, 'le sommet', 'grey')] },
      metrics: { Essais: '–', 'Learning rates testés': '–', 'Meilleur score': '–' } },
    { name: 'Une recherche qui lit ses résultats', text: 'Le hasard ne regarde jamais ses scores. L\'optimisation bayésienne, si : après trois essais (45, 85, 85), elle fait passer par eux une courbe bon marché, le <i>surrogate</i>, et place le quatrième essai là où cette courbe promet le plus, à 1,5 cran, soit 0,03 : score <b>90</b> en quatre entraînements. Le vrai outil (Optuna) ajoute à la courbe son incertitude, pour aller voir aussi les zones jamais essayées.',
      show: BOTH, chart: { plane: [...trials(LEARN, 'yellow'), { dot: [1.5, 5], color: 'yellow', r: 7 }, say(1.5, 6.6, 'essai 4', 'yellow')],
        byLr: [{ fn: score, color: 'yellow', dash: true }, ...scores(LEARN, 'yellow'), { dot: [1.5, 90], color: 'yellow', r: 7 }, say(1.5, 96, 'essai 4 : 90', 'yellow'), say(0.85, 80, '85', 'yellow', 'end'), say(2.15, 80, '85', 'yellow', 'start')] },
      metrics: { Essais: '4', 'Learning rates testés': '4', 'Meilleur score': ['90', 'good'] } },
    { name: 'Arrêter tôt les mauvais', text: 'Dernière économie : ne pas finir un essai mal parti. <i>Hyperband</i> lance 81 réglages pour 1 <i>epoch</i> (un passage sur les données), garde le meilleur tiers, 27, et leur donne 3 epochs ; puis 9 réglages à 9 epochs, 3 à 27, 1 à 81. Chaque tour coûte 81 epochs : 5 × 81 = <b>405</b>, contre 81 × 81 = 6 561 si les 81 allaient au bout. Seize fois moins.',
      show: ['rounds'],
      metrics: { Essais: '81 réglages', 'Learning rates testés': '–', 'Meilleur score': '405 epochs' } },
  ],
}
}
