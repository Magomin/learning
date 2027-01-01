// The scene of the lesson: a matrix as a sum of layers, A = σ₁ u₁ v₁ᵀ + σ₂ u₂ v₂ᵀ + σ₃ u₃ v₃ᵀ (the « outer product form » of the repo's lesson).
// An invented example, built here from its layers: A = [[8, 4, 6, 2], [6, 2, 8, 4], [2, 6, 4, 8], [4, 8, 2, 6]], read as the marks of four people for four films.
// σ = 20, 8, 4; u₁ = (½, ½, ½, ½), u₂ = (½, ½, −½, −½), u₃ = (½, −½, −½, ½); v₁ = (½, ½, ½, ½), v₂ = (½, −½, ½, −½), v₃ = (½, ½, −½, −½): all of length 1, perpendicular two by two.
// Layers: 5 everywhere, ±2, ±1. Two layers give [[7, 3, 7, 3], [7, 3, 7, 3], [3, 7, 3, 7], [3, 7, 3, 7]], ±1 away from A in each of the 16 cells: error √16 = 4 = σ₃.
// One layer: error √(8² + 4²) = 8.94. Shares of σ²: 400, 64, 16 of 480 = 83 %, 13 %, 3 %. Check: A @ v₁ = (10, 10, 10, 10) = 20 × u₁.
// The image of step 8 (800 × 600, k × 1401 numbers: 70 050 for k = 50, 14 010 for k = 10) is the repo's.
// Tints: blue the numbers at work, green a cell equal to A's, red a cell that differs from A's.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const SIG = [20, 8, 4], H = 0.5
const U = [[H, H, H, H], [H, H, -H, -H], [H, -H, -H, H]], V = [[H, H, H, H], [H, -H, H, -H], [H, H, -H, -H]]
const layer = (k) => U[k].map((u) => V[k].map((v) => SIG[k] * u * v))
const sum = (n) => U[0].map((_, i) => V[0].map((_, j) => SIG.slice(0, n).reduce((t, s, k) => t + s * U[k][i] * V[k][j], 0)))
const col = (list) => list.map((x) => [x])
const A = sum(3)
// one layer on screen: u down the left, v along the top, and the cell [i][j] worked out in the step's text
const build = (k, i, j, how) => ({ show: ['A', 'u', 'v', 'L'], rows: { u: col(U[k]), v: [V[k]], L: layer(k) },
  cells: { u: { [i + ',0']: 'on' }, v: { ['0,' + j]: 'on' }, L: { [i + ',' + j]: 'on' } }, badge: { L: how, u: 'u' + '₁₂₃'[k], v: 'v' + '₁₂₃'[k] } })
window.SCENE = {
  nodes: {
    A: { at: P(-2.4, 0), kind: 'matrix', rows: A, label: 'A : les notes' },
    u: { at: P(-0.4, 0), kind: 'matrix', cw: 44, rows: col(U[0]), label: 'par personne' },
    v: { at: P(1.5, -4.1), kind: 'matrix', cw: 44, rows: [V[0]] },
    L: { at: P(1.5, 0), kind: 'matrix', cw: 44, rows: layer(0), label: 'une couche' },
    S: { at: P(1.5, 0), kind: 'matrix', cw: 44, rows: A, label: 'somme des couches' },
    vA: { at: P(-2.4, -4.1), kind: 'matrix', rows: [V[0]] },
    Av: { at: P(-0.4, 0), kind: 'matrix', rows: col([10, 10, 10, 10]), label: 'A @ v₁' },
    sig: { at: P(-0.4, 0), kind: 'chart', w: 6, h: 5, x: [0.3, 3.7], y: [0, 24], label: 'les singular values, triées' },
    store: { at: P(-0.4, 0), kind: 'chart', w: 6, h: 5, x: [0.3, 3.7], y: [0, 560], label: 'nombres à ranger (image du dépôt)' },
  },
  metrics: ['Couches gardées', 'Singular values', 'Erreur'],
  steps: [
    { name: 'Seize notes', text: 'Quatre personnes (les lignes) notent quatre films (les colonnes) sur 10 : un tableau inventé, 16 nombres. Ils ont l\'air sans ordre. La <b>SVD</b> (<i>singular value decomposition</i>) dit que <b>toute</b> matrice est une somme de couches très simples, rangées de la plus importante à la moins importante.',
      show: ['A'],
      metrics: { 'Couches gardées': '–', 'Singular values': '–', Erreur: '–' } },
    { name: 'Couche 1 : tout le monde met 5', text: 'Une couche, c\'est trois choses : un nombre par personne (la colonne <b>u</b>), un nombre par film (la ligne <b>v</b>), et un poids <b>σ</b> (sigma), la <i>singular value</i>. Chaque case = σ × u × v. Ici σ₁ = 20 : 20 × 0,5 × 0,5 = <b>5</b>, partout. La première couche dit : « la note moyenne est 5 ».',
      ...build(0, 0, 0, '20 × 0,5 × 0,5 = 5'),
      metrics: { 'Couches gardées': '1', 'Singular values': '20' } },
    { name: 'Couche 2 : un goût', text: 'σ₂ = 8. Cette fois u et v changent de signe. Personne 1, film 2 : 8 × 0,5 × (−0,5) = <b>−2</b>. Les personnes 1 et 2 aiment les films 1 et 3 (+2) et boudent les deux autres (−2) ; les personnes 3 et 4, l\'inverse. Une couche = un goût partagé.',
      ...build(1, 0, 1, '8 × 0,5 × (−0,5) = −2'),
      metrics: { 'Couches gardées': '2', 'Singular values': '20 · 8' } },
    { name: 'Couche 3 : un détail', text: 'σ₃ = 4 : un goût plus faible, qui ne déplace les notes que de 1. Personne 2, film 1 : 4 × (−0,5) × 0,5 = <b>−1</b>. Les σ sont toujours positifs ou nuls, et on les range du plus grand au plus petit : 20, 8, 4.',
      ...build(2, 1, 0, '4 × (−0,5) × 0,5 = −1'),
      metrics: { 'Couches gardées': '3', 'Singular values': '20 · 8 · 4' } },
    { name: 'Les trois ensemble : A', text: 'On additionne les couches, case par case. Personne 1, film 1 : 5 + 2 + 1 = <b>8</b>. Personne 2, film 2 : 5 − 2 − 1 = <b>2</b>. Les 16 cases retombent sur A, exactement. C\'est ce que la SVD écrit A = U Σ Vᵀ : les u en colonnes dans U, les σ dans Σ, les v en lignes dans Vᵀ.',
      show: ['A', 'S'], cells: { S: { '0,*': 'ok', '1,*': 'ok', '2,*': 'ok', '3,*': 'ok' }, A: { '0,0': 'on', '1,1': 'on' } }, badge: { S: '5 ± 2 ± 1' },
      metrics: { Erreur: ['0', 'good'] } },
    { name: 'Le poids de chaque couche', text: 'Ce qui compte, c\'est le carré des σ : 400, 64 et 16, total 480. La couche 1 porte 400 / 480 = <b>83 %</b> du tableau, la couche 2 : 13 %, la couche 3 : 3 %. Quand les σ chutent vite, peu de couches suffisent ; quand ils restent proches, il n\'y a rien à résumer.',
      show: ['sig'], chart: { sig: SIG.map((s, k) => ({ bar: [k + 1, s], color: 'blue', label: `σ${'₁₂₃'[k]} = ${s}` })) } },
    { name: 'Couper : garder deux couches', text: 'On jette la couche 3. Il reste 5 ± 2 : des 7 et des 3. Chaque case est à 1 de la vraie note. Erreur totale : racine de la somme des carrés des écarts, √(16 × 1²) = <b>4</b>, soit σ₃, le poids jeté. Avec une seule couche : √(8² + 4²) = 8,9. Aucune autre matrice à deux couches ne s\'approche plus de A.',
      show: ['A', 'S'], rows: { S: sum(2) }, cells: { S: { '0,*': 'hot', '1,*': 'hot', '2,*': 'hot', '3,*': 'hot' } }, badge: { S: 'écart de 1 partout' },
      metrics: { 'Couches gardées': '2 sur 3', Erreur: '4' } },
    { name: 'Pourquoi couper : la place', text: 'Une couche d\'un tableau m × n coûte m + n + 1 nombres. L\'image du dépôt, 800 × 600, c\'est <b>480 000</b> nombres ; avec k = 50 couches, 50 × 1 401 = <b>70 050</b>, soit 14,6 %, pour une image presque identique. Sur notre 4 × 4, deux couches coûtent 18 nombres pour 16 : ça ne paie que sur les grands tableaux.',
      show: ['store'], chart: { store: [{ bar: [1, 480], color: 'grey', label: '480 000' }, { bar: [2, 70.05], color: 'blue', label: '70 050' }, { bar: [3, 14.01], color: 'blue', label: '14 010' },
        { text: [1, -40], label: 'image' }, { text: [2, -40], label: 'k = 50' }, { text: [3, -40], label: 'k = 10' }] },
      metrics: { 'Couches gardées': '50', 'Singular values': '–', Erreur: '–' } },
    { name: 'D\'où sortent u, σ et v', text: 'Un test à la main : A @ v₁ = σ₁ × u₁. Ligne 1 : (8 + 4 + 6 + 2) × 0,5 = <b>10</b> = 20 × 0,5. A envoie chaque v sur son u, étiré de σ. Pour les trouver, on cherche les <i>eigenvectors</i> de Aᵀ @ A : ce sont les v, et leurs <i>eigenvalues</i> sont les σ² (400, 64, 16). En pratique : <code>np.linalg.svd(A)</code>.',
      show: ['A', 'vA', 'Av'], cells: { A: { '0,*': 'on' }, vA: { '0,*': 'on' }, Av: { '0,0': 'ok' } }, badge: { vA: 'v₁', Av: '= 20 × u₁' },
      metrics: { 'Couches gardées': '–', 'Singular values': '20 · 8 · 4' } },
  ],
}
}
