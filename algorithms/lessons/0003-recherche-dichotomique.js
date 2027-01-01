// The scene of the lesson: binary search in a sorted array of 9 (an invented example), first for 56 (a hit in 3 comparisons),
// then for 10 (a miss in 4). The array is a matrix of two rows, the values over their indices; lo, mid and hi are chips that move above the cell they point at.
{
  const V = [2, 5, 8, 12, 16, 23, 38, 56, 72]
  // a place from its offset on screen, in px, from the array's bottom centre
  const px = (sx, sy) => [sx / 76.21 + sy / 44, sy / 44 - sx / 76.21]
  const over = (i, row) => px(-152 + 38 * i, -72 - 36 * row) // above cell i: row 0 for mid, 1 for lo and hi, 2 for hi when lo stands on the same cell
  // what the picture shows: the cells thrown away, the cell compared (or found), and where the three pointers stand
  const look = (out, mid, lo, hi, found) => ({
    show: ['arr', ...(lo == null ? [] : ['lo', 'hi']), ...(mid == null ? [] : ['mid'])],
    cells: { arr: { ...Object.fromEntries(out.flatMap(([a, b]) => V.slice(a, b + 1).map((_, n) => [`0,${a + n}`, 'hot']))), ...(mid == null ? {} : { [`0,${mid}`]: found ? 'ok' : 'on' }) } },
    at: lo == null ? {} : { lo: over(lo, 1), hi: over(hi, lo === hi ? 2 : 1), ...(mid == null ? {} : { mid: over(mid, 0) }) },
  })
  window.SCENE = {
    nodes: {
      arr: { at: [0, 0], kind: 'matrix', rows: [V, V.map((_, i) => i)], label: 'en bas : les indices' },
      mid: { at: over(4, 0), kind: 'token', text: 'mid', color: 'blue' },
      lo: { at: over(0, 1), kind: 'token', size: 0.85, text: 'lo' },
      hi: { at: over(8, 1), kind: 'token', size: 0.85, text: 'hi' },
    },
    metrics: ['Cible', 'Intervalle [lo, hi]', 'Comparaisons'],
    legend: { 'case comparée (mid)': '#cfe0f7', 'cases jetées': '#ffd0c9', 'trouvée': '#cdeed6' },
    steps: [
      { name: 'Le problème', text: `Un tableau <b>trié</b> de 9 valeurs, numérotées de 0 à 8. On cherche 56. En lisant de gauche à droite, il faudrait 8 comparaisons. Le tri permet de faire beaucoup mieux.`,
        ...look([]), metrics: { Cible: '56', 'Intervalle [lo, hi]': '–', Comparaisons: '0' } },
      { name: 'On regarde le milieu', text: `Deux bornes : <i>lo</i> = 0 et <i>hi</i> = 8. Le milieu est <i>mid</i> = (0 + 8) / 2 = 4, qui contient 16. Or 16 &lt; 56 : la cible ne peut être qu'à droite de mid.`,
        ...look([], 4, 0, 8), metrics: { 'Intervalle [lo, hi]': '[0, 8]', Comparaisons: '1' } },
      { name: 'lo passe à droite de mid', text: `On jette les cases 0 à 4 en posant lo = mid + 1 = 5. Nouveau milieu : (5 + 8) / 2 = 6, division entière. La case 6 contient 38, encore trop petit.`,
        ...look([[0, 4]], 6, 5, 8), metrics: { 'Intervalle [lo, hi]': '[5, 8]', Comparaisons: '2' } },
      { name: 'Trouvé à l\'indice 7', text: `lo = 7, hi = 8, mid = (7 + 8) / 2 = 7. La case 7 contient 56 : on renvoie l'indice 7. Trois comparaisons pour 9 valeurs.`,
        ...look([[0, 6]], 7, 7, 8, true), metrics: { 'Intervalle [lo, hi]': '[7, 8]', Comparaisons: ['3', 'good'] } },
      { name: 'Et une valeur absente ?', text: `On recommence en cherchant 10, qui n'est pas dans le tableau. lo = 0, hi = 8, mid = 4 : 16 > 10, donc cette fois la cible ne peut être qu'à gauche.`,
        ...look([], 4, 0, 8), metrics: { Cible: '10', 'Intervalle [lo, hi]': '[0, 8]', Comparaisons: '1' } },
      { name: 'hi passe à gauche de mid', text: `On jette les cases 4 à 8 en posant hi = mid − 1 = 3. Milieu : (0 + 3) / 2 = 1. La case 1 contient 5 &lt; 10 : à droite.`,
        ...look([[4, 8]], 1, 0, 3), metrics: { 'Intervalle [lo, hi]': '[0, 3]', Comparaisons: '2' } },
      { name: 'L\'intervalle rétrécit', text: `lo = 2, hi = 3, mid = (2 + 3) / 2 = 2. La case 2 contient 8 &lt; 10 : encore à droite.`,
        ...look([[0, 1], [4, 8]], 2, 2, 3), metrics: { 'Intervalle [lo, hi]': '[2, 3]', Comparaisons: '3' } },
      { name: 'Une seule case', text: `lo = hi = mid = 3. La case 3 contient 12 > 10 : à gauche, donc hi = mid − 1 = 2.`,
        ...look([[0, 2], [4, 8]], 3, 3, 3), metrics: { 'Intervalle [lo, hi]': '[3, 3]', Comparaisons: '4' } },
      { name: 'lo dépasse hi : absent', text: `lo = 3 et hi = 2 : les bornes se sont croisées, l'intervalle est vide. 10 n'est pas dans le tableau, et on le sait en 4 comparaisons. La boucle tourne <b>tant que lo ≤ hi</b>.`,
        ...look([[0, 8]], null, 3, 2), metrics: { 'Intervalle [lo, hi]': ['vide', 'bad'] } },
    ],
  }
}
