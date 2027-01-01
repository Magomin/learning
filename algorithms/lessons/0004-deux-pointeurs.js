// The scene of the lesson: two pointers closing in on the pair that sums to 10 in the sorted array [1, 3, 4, 6, 8, 11, 15] (an invented example).
// Six sums are computed: 16, 12, 9, 11, 9, 10. The array is a one-row matrix; i and j are chips that move above the cell they point at.
{
  const V = [1, 3, 4, 6, 8, 11, 15]
  // a place from its offset on screen, in px, from the array's bottom centre
  const px = (sx, sy) => [sx / 76.21 + sy / 44, sy / 44 - sx / 76.21]
  const over = (n) => px(-138 + 46 * n, -42)
  // what the picture shows when the pointers are on i and j
  const look = (i, j, found) => ({
    cells: { arr: Object.fromEntries(V.map((_, n) => [`0,${n}`, n < i || n > j ? 'hot' : n === i || n === j ? (found ? 'ok' : 'on') : undefined]).filter(([, s]) => s)) },
    at: { i: over(i), j: over(j) },
  })
  window.SCENE = {
    nodes: {
      arr: { at: [0, 0], kind: 'matrix', cw: 46, rows: [V] },
      i: { at: over(0), kind: 'token', size: 0.85, text: 'i', color: 'blue' },
      j: { at: over(6), kind: 'token', size: 0.85, text: 'j', color: 'blue' },
    },
    metrics: ['Paire regardée', 'Somme', 'Sommes calculées'],
    legend: { 'sous un pointeur': '#cfe0f7', 'éliminée': '#ffd0c9', 'la paire': '#cdeed6' },
    steps: [
      { name: 'Le problème', text: `Un tableau <b>trié</b> de 7 valeurs. Deux d'entre elles font-elles 10 ? Essayer toutes les paires, c'est 21 sommes pour 7 valeurs, et ça grandit comme n². Le tri permet de n'en calculer qu'une poignée.`,
        show: ['arr'], metrics: { 'Paire regardée': '–', Somme: '–', 'Sommes calculées': '0' } },
      { name: 'Un pointeur à chaque bout', text: `<i>i</i> part de la plus petite valeur, <i>j</i> de la plus grande. 1 + 15 = 16, trop grand. Or 1 est le plus petit partenaire possible pour 15 : avec n'importe quel autre ce serait pire. <b>15 est éliminé.</b>`,
        ...look(0, 6), metrics: { 'Paire regardée': '1 + 15', Somme: '16', 'Sommes calculées': '1' } },
      { name: 'Trop grand : j recule', text: `j recule d'une case. 1 + 11 = 12, encore trop grand : 11 est éliminé pour la même raison.`,
        ...look(0, 5), metrics: { 'Paire regardée': '1 + 11', Somme: '12', 'Sommes calculées': '2' } },
      { name: 'j recule encore', text: `1 + 8 = 9, trop petit cette fois. Or 8 est le plus grand partenaire encore possible pour 1 : avec un autre ce serait encore plus petit. <b>1 est éliminé.</b>`,
        ...look(0, 4), metrics: { 'Paire regardée': '1 + 8', Somme: '9', 'Sommes calculées': '3' } },
      { name: 'Trop petit : i avance', text: `i avance d'une case. 3 + 8 = 11, trop grand : c'est j qui recule.`,
        ...look(1, 4), metrics: { 'Paire regardée': '3 + 8', Somme: '11', 'Sommes calculées': '4' } },
      { name: 'j recule', text: `3 + 6 = 9, trop petit : c'est i qui avance. À chaque somme, une valeur sort du jeu pour de bon.`,
        ...look(1, 3), metrics: { 'Paire regardée': '3 + 6', Somme: '9', 'Sommes calculées': '5' } },
      { name: 'Trouvé : 4 + 6', text: `4 + 6 = 10. Six sommes au lieu de 21. Au pire les deux pointeurs se rejoignent après avoir éliminé chaque valeur une fois : le temps grandit comme n, O(n).`,
        ...look(2, 3, true), metrics: { 'Paire regardée': '4 + 6', Somme: ['10', 'good'], 'Sommes calculées': '6' } },
    ],
  }
}
