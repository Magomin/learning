// The scene of the lesson: the same search (the last value, 52) in a sorted array of 8, by a linear scan then by halving,
// and the two worst-case counts as n doubles: n for the scan, floor(log2 n) + 1 for halving. The array's values are an invented example.
// The array is a one-row matrix, in the middle of the frame while it is searched; for the counts it moves to the top, above a chart of bars,
// and arrays of 16 and 32 empty cells of the same width take its place.
{
  // a place from its offset on screen, in px, from the chart's bottom centre
  const px = (sx, sy) => [sx / 76.21 + sy / 44, sy / 44 - sx / 76.21]
  const V = [3, 7, 12, 18, 24, 31, 45, 52], TOP = px(0, -195), MID = px(0, -110)
  const tint = (state, ...cells) => Object.fromEntries(cells.map((c) => [`0,${c}`, state]))
  // the two bars of one size: the scan's count, then the halving's
  const bars = (x, n, halves) => [{ bar: [x - 0.42, n], width: 0.8, color: 'yellow', label: String(n) }, { bar: [x + 0.42, halves], width: 0.8, color: 'grey', label: String(halves) }, { text: [x, -4.5], label: 'n = ' + n }]
  window.SCENE = {
    nodes: {
      arr: { at: TOP, kind: 'matrix', rows: [V], label: '8 cases' },
      a16: { at: TOP, kind: 'matrix', cw: 19, rows: [Array(16).fill('□')], label: '16 cases' },
      a32: { at: TOP, kind: 'matrix', cw: 19, rows: [Array(16).fill('□'), Array(16).fill('□')], label: '32 cases' },
      counts: { at: [0, 0], kind: 'chart', w: 7, h: 3, x: [0, 9], y: [0, 36], ticks: { y: [8, 16, 32] }, grid: true, axes: { y: 'comparaisons' } },
    },
    metrics: ['Taille n', 'Parcours linéaire', 'Par moitiés'],
    legend: { 'comparée': '#cfe0f7', 'écartée sans la regarder': '#ffd0c9', 'trouvée': '#cdeed6', 'parcours linéaire': '#f6e3a6', 'par moitiés': '#e4e4e4' },
    steps: [
      { name: 'Le problème', text: `Un tableau <b>trié</b> de 8 cases, et on cherche 52. Chronométrer ne dit rien : ça dépend de la machine. On compte donc les <b>comparaisons</b>, et surtout comment ce compte grandit quand le tableau grandit.`,
        show: ['arr'], at: { arr: MID }, metrics: { 'Taille n': '8', 'Parcours linéaire': '–', 'Par moitiés': '–' } },
      { name: 'Case après case', text: `Le <b>parcours linéaire</b> regarde chaque case depuis la gauche. 52 est tout au bout, c'est le pire cas : 8 cases, 8 comparaisons.`,
        show: ['arr'], at: { arr: MID }, cells: { arr: { ...tint('on', 0, 1, 2, 3, 4, 5, 6), ...tint('ok', 7) } }, badge: { arr: '8e comparaison' }, metrics: { 'Parcours linéaire': '8' } },
      { name: 'Par moitiés : le milieu', text: `Autre méthode : on regarde la case du milieu, 18. Le tableau est trié et 18 &lt; 52 : tout ce qui est à gauche est trop petit aussi. Une comparaison, quatre cases éliminées.`,
        show: ['arr'], at: { arr: MID }, cells: { arr: { ...tint('hot', 0, 1, 2), ...tint('on', 3) } }, badge: { arr: '18 < 52' }, metrics: { 'Par moitiés': '1' } },
      { name: 'Encore la moitié', text: `Il reste 4 cases. Le milieu de ce reste est 31, encore trop petit : il ne reste que 2 cases.`,
        show: ['arr'], at: { arr: MID }, cells: { arr: { ...tint('hot', 0, 1, 2, 4), ...tint('on', 3, 5) } }, badge: { arr: '31 < 52' }, metrics: { 'Par moitiés': '2' } },
      { name: 'Et encore', text: `Le milieu des 2 cases restantes est 45, trop petit. Il ne reste qu'une case.`,
        show: ['arr'], at: { arr: MID }, cells: { arr: { ...tint('hot', 0, 1, 2, 4), ...tint('on', 3, 5, 6) } }, badge: { arr: '45 < 52' }, metrics: { 'Par moitiés': '3' } },
      { name: 'Trouvé en 4', text: `La dernière case est 52. Quatre comparaisons au lieu de huit : 8 → 4 → 2 → 1, on ne peut couper 8 en deux que trois fois, plus une comparaison pour la case qui reste.`,
        show: ['arr'], at: { arr: MID }, cells: { arr: { ...tint('hot', 0, 1, 2, 4), ...tint('on', 3, 5, 6), ...tint('ok', 7) } }, badge: { arr: '52 = 52' }, metrics: { 'Par moitiés': '4' } },
      { name: 'Les deux comptes', text: `On pose les deux comptes côte à côte, pour n = 8 : une barre de hauteur 8 pour le parcours linéaire, une de hauteur 4 pour les moitiés. La différence est petite. Pour l'instant.`,
        show: ['arr', 'counts'], chart: { counts: bars(1.5, 8, 4) } },
      { name: 'Le tableau double', text: `Avec 16 cases, le parcours linéaire double aussi : 16 comparaisons. Les moitiés n'en demandent qu'<b>une de plus</b>, 5 : la première comparaison ramène 16 cases à 8, et on connaît la suite.`,
        show: ['a16', 'counts'], chart: { counts: [...bars(1.5, 8, 4), ...bars(4.5, 16, 5)] },
        metrics: { 'Taille n': '16', 'Parcours linéaire': '16', 'Par moitiés': '5' } },
      { name: 'Il double encore', text: `32 cases : 32 contre 6. Le premier compte grandit <b>comme n</b>, on écrit O(n). Le second gagne 1 à chaque doublement, il grandit comme log₂ n : O(log n). Pour un million de cases : 1 000 000 contre 20.`,
        show: ['a32', 'counts'], chart: { counts: [...bars(1.5, 8, 4), ...bars(4.5, 16, 5), ...bars(7.5, 32, 6)] },
        metrics: { 'Taille n': '32', 'Parcours linéaire': ['32', 'bad'], 'Par moitiés': ['6', 'good'] } },
    ],
  }
}
