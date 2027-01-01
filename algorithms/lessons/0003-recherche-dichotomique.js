// The scene of the lesson: binary search in a sorted array of 9 (an invented example), first for 56 (a hit in 3 comparisons),
// then for 10 (a miss in 4). The cells sit on the line x + y = 0 (horizontal on screen); each carries its index under it.
{
  const V = [2, 5, 8, 12, 16, 23, 38, 56, 72], C = V.map((_, i) => 'c' + i)
  const off = (...ranges) => Object.fromEntries(ranges.flatMap(([a, b]) => C.slice(a, b + 1)).map((id) => [id, 'off']))
  const nodes = {}
  V.forEach((v, i) => { nodes['c' + i] = { at: [1.15 * i, -1.15 * i], kind: 'cell', text: String(v), label: String(i) } })
  window.SCENE = {
    nodes,
    metrics: ['Cible', 'Intervalle [lo, hi]', 'Comparaisons'],
    steps: [
      { name: 'Le problème', text: `Un tableau <b>trié</b> de 9 valeurs, numérotées de 0 à 8. On cherche 56. En lisant de gauche à droite, il faudrait 8 comparaisons. Le tri permet de faire beaucoup mieux.`,
        metrics: { Cible: '56', 'Intervalle [lo, hi]': '–', Comparaisons: '0' } },
      { name: 'On regarde le milieu', text: `Deux bornes : <i>lo</i> = 0 et <i>hi</i> = 8. Le milieu est <i>mid</i> = (0 + 8) / 2 = 4, qui contient 16. Or 16 &lt; 56 : la cible ne peut être qu'à droite de mid.`,
        state: { c4: 'on' }, badge: { c0: 'lo', c4: 'mid', c8: 'hi' },
        metrics: { 'Intervalle [lo, hi]': '[0, 8]', Comparaisons: '1' } },
      { name: 'lo passe à droite de mid', text: `On jette les cases 0 à 4 en posant lo = mid + 1 = 5. Nouveau milieu : (5 + 8) / 2 = 6, division entière. La case 6 contient 38, encore trop petit.`,
        state: { ...off([0, 4]), c6: 'on' }, badge: { c5: 'lo', c6: 'mid', c8: 'hi' },
        metrics: { 'Intervalle [lo, hi]': '[5, 8]', Comparaisons: '2' } },
      { name: 'Trouvé à l\'indice 7', text: `lo = 7, hi = 8, mid = (7 + 8) / 2 = 7. La case 7 contient 56 : on renvoie l'indice 7. Trois comparaisons pour 9 valeurs.`,
        state: { ...off([0, 6]), c7: 'ok' }, badge: { c7: 'lo mid', c8: 'hi' },
        metrics: { 'Intervalle [lo, hi]': '[7, 8]', Comparaisons: ['3', 'good'] } },
      { name: 'Et une valeur absente ?', text: `On recommence en cherchant 10, qui n'est pas dans le tableau. lo = 0, hi = 8, mid = 4 : 16 > 10, donc cette fois la cible ne peut être qu'à gauche.`,
        state: { c4: 'on' }, badge: { c0: 'lo', c4: 'mid', c8: 'hi' },
        metrics: { Cible: '10', 'Intervalle [lo, hi]': '[0, 8]', Comparaisons: '1' } },
      { name: 'hi passe à gauche de mid', text: `On jette les cases 4 à 8 en posant hi = mid − 1 = 3. Milieu : (0 + 3) / 2 = 1. La case 1 contient 5 &lt; 10 : à droite.`,
        state: { ...off([4, 8]), c1: 'on' }, badge: { c0: 'lo', c1: 'mid', c3: 'hi' },
        metrics: { 'Intervalle [lo, hi]': '[0, 3]', Comparaisons: '2' } },
      { name: 'L\'intervalle rétrécit', text: `lo = 2, hi = 3, mid = (2 + 3) / 2 = 2. La case 2 contient 8 &lt; 10 : encore à droite.`,
        state: { ...off([0, 1], [4, 8]), c2: 'on' }, badge: { c2: 'lo mid', c3: 'hi' },
        metrics: { 'Intervalle [lo, hi]': '[2, 3]', Comparaisons: '3' } },
      { name: 'Une seule case', text: `lo = hi = mid = 3. La case 3 contient 12 > 10 : à gauche, donc hi = mid − 1 = 2.`,
        state: { ...off([0, 2], [4, 8]), c3: 'on' }, badge: { c3: 'lo mid hi' },
        metrics: { 'Intervalle [lo, hi]': '[3, 3]', Comparaisons: '4' } },
      { name: 'lo dépasse hi : absent', text: `lo = 3 et hi = 2 : les bornes se sont croisées, l'intervalle est vide. 10 n'est pas dans le tableau, et on le sait en 4 comparaisons. La boucle tourne <b>tant que lo ≤ hi</b>.`,
        state: off([0, 8]), badge: { c2: 'hi', c3: 'lo' },
        metrics: { 'Intervalle [lo, hi]': ['vide', 'bad'] } },
    ],
  }
}
