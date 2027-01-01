// The scene of the lesson: the same search (the last value, 52) in a sorted array of 8, by a linear scan then by halving,
// and the two worst-case counts as n doubles: n for the scan, floor(log2 n) + 1 for halving. The array's values are an invented example.
// The cells sit on the line x + y = 0 (horizontal on screen); the bars stand in front of them, on x + y = 8.5, their height the count / 16.
{
  const cell = (i) => [1.15 * i, -1.15 * i], bar = (d) => [(8.5 + d) / 2, (8.5 - d) / 2]
  const V = [3, 7, 12, 18, 24, 31, 45, 52], C = V.map((_, i) => 'c' + i)
  const off = (n) => Object.fromEntries(C.slice(0, n).map((id) => [id, 'off']))
  const nodes = {}
  V.forEach((v, i) => { nodes['c' + i] = { at: cell(i), kind: 'cell', text: String(v) } })
  ;[[8, 4, 2], [16, 5, 8], [32, 6, 14]].forEach(([n, halves, d]) => {
    nodes['l' + n] = { at: bar(d), dims: [0.9, 0.9, n / 16], color: 'blue', label: 'n = ' + n }
    nodes['h' + n] = { at: bar(d + 1.9), dims: [0.9, 0.9, halves / 16], color: 'green' }
  })
  window.SCENE = {
    nodes,
    metrics: ['Taille n', 'Parcours linéaire', 'Par moitiés'],
    legend: { 'parcours linéaire': '#c9dcf4', 'par moitiés': '#cfe8cf' },
    steps: [
      { name: 'Le problème', text: `Un tableau <b>trié</b> de 8 cases, et on cherche 52. Chronométrer ne dit rien : ça dépend de la machine. On compte donc les <b>comparaisons</b>, et surtout comment ce compte grandit quand le tableau grandit.`,
        show: C, metrics: { 'Taille n': '8', 'Parcours linéaire': '–', 'Par moitiés': '–' } },
      { name: 'Case après case', text: `Le <b>parcours linéaire</b> regarde chaque case depuis la gauche. 52 est tout au bout, c'est le pire cas : 8 cases, 8 comparaisons.`,
        show: C, state: { ...off(7), c7: 'ok' }, badge: { c7: '8e' }, metrics: { 'Parcours linéaire': '8' } },
      { name: 'Par moitiés : le milieu', text: `Autre méthode : on regarde la case du milieu, 18. Le tableau est trié et 18 &lt; 52 : tout ce qui est à gauche est trop petit aussi. Une comparaison, quatre cases éliminées.`,
        show: C, state: { ...off(3), c3: 'on' }, badge: { c3: '18 < 52' }, metrics: { 'Par moitiés': '1' } },
      { name: 'Encore la moitié', text: `Il reste 4 cases. Le milieu de ce reste est 31, encore trop petit : il ne reste que 2 cases.`,
        show: C, state: { ...off(5), c5: 'on' }, badge: { c5: '31 < 52' }, metrics: { 'Par moitiés': '2' } },
      { name: 'Et encore', text: `Le milieu des 2 cases restantes est 45, trop petit. Il ne reste qu'une case.`,
        show: C, state: { ...off(6), c6: 'on' }, badge: { c6: '45 < 52' }, metrics: { 'Par moitiés': '3' } },
      { name: 'Trouvé en 4', text: `La dernière case est 52. Quatre comparaisons au lieu de huit : 8 → 4 → 2 → 1, on ne peut couper 8 en deux que trois fois, plus une comparaison pour la case qui reste.`,
        show: C, state: { ...off(7), c7: 'ok' }, badge: { c7: '52 = 52' }, metrics: { 'Par moitiés': '4' } },
      { name: 'Les deux comptes', text: `On pose les deux comptes côte à côte, pour n = 8 : une barre de hauteur 8 pour le parcours linéaire, une de hauteur 4 pour les moitiés. La différence est petite. Pour l'instant.`,
        show: [...C, 'l8', 'h8'], badge: { l8: '8', h8: '4' } },
      { name: 'Le tableau double', text: `Avec 16 cases, le parcours linéaire double aussi : 16 comparaisons. Les moitiés n'en demandent qu'<b>une de plus</b>, 5 : la première comparaison ramène 16 cases à 8, et on connaît la suite.`,
        show: [...C, 'l8', 'h8', 'l16', 'h16'], badge: { l8: '8', h8: '4', l16: '16', h16: '5' },
        metrics: { 'Taille n': '16', 'Parcours linéaire': '16', 'Par moitiés': '5' } },
      { name: 'Il double encore', text: `32 cases : 32 contre 6. Le premier compte grandit <b>comme n</b>, on écrit O(n). Le second gagne 1 à chaque doublement, il grandit comme log₂ n : O(log n). Pour un million de cases : 1 000 000 contre 20.`,
        show: [...C, 'l8', 'h8', 'l16', 'h16', 'l32', 'h32'], badge: { l8: '8', h8: '4', l16: '16', h16: '5', l32: '32', h32: '6' },
        metrics: { 'Taille n': '32', 'Parcours linéaire': ['32', 'bad'], 'Par moitiés': ['6', 'good'] } },
    ],
  }
}
