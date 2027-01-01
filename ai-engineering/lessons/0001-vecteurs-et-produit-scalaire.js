// The scene of the lesson. a = [1, 2, 3] and b = [4, 5, 6] are the example of the repo's lesson (a · b = 32, cosine 0.9746);
// c and d are invented here to show a zero and a negative result.
// P(column, row): a place on screen, columns to the right and rows downwards.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const row = (prefix, r, color, texts) => Object.fromEntries(texts.map((text, n) => [prefix + (n + 1), { at: P(n * 1.15, r), kind: 'cell', color, text }]))
const A = ['a1', 'a2', 'a3', 'ha'], B = ['b1', 'b2', 'b3', 'hb'], C = ['c1', 'c2', 'c3', 'hc'], D = ['d1', 'd2', 'd3', 'hd']
window.SCENE = {
  nodes: {
    ha: { at: P(-1.5, 0), kind: 'cell', color: 'grey', text: 'a' },
    hb: { at: P(-1.5, 1.9), kind: 'cell', color: 'grey', text: 'b' },
    hc: { at: P(-1.5, 1.9), kind: 'cell', color: 'grey', text: 'c' },
    hd: { at: P(-1.5, 1.9), kind: 'cell', color: 'grey', text: 'd' },
    hx: { at: P(-1.5, 3.8), kind: 'cell', color: 'grey', text: '×' },
    ...row('a', 0, 'white', ['1', '2', '3']),
    ...row('b', 1.9, 'yellow', ['4', '5', '6']),
    ...row('c', 1.9, 'yellow', ['2', '−1', '0']),
    ...row('d', 1.9, 'yellow', ['−4', '−5', '−6']),
    ...row('p', 3.8, 'white', ['4', '10', '18']),
    ...row('q', 3.8, 'white', ['2', '−2', '0']),
    ...row('r', 3.8, 'white', ['−4', '−10', '−18']),
    s1: { at: P(4.3, 3.8), color: 'green', text: '32', label: 'a · b' },
    s2: { at: P(4.3, 3.8), color: 'grey', text: '0', label: 'a · c' },
    s3: { at: P(4.3, 3.8), color: 'red', text: '−32', label: 'a · d' },
  },
  metrics: ['Calcul', 'Produit scalaire', 'Lecture'],
  steps: [
    { name: 'Deux listes de nombres', text: 'Un <i>vector</i> est une liste de nombres : un mot, une image, un utilisateur deviennent chacun une liste. Voici <b>a</b> et <b>b</b>. Question : se ressemblent-ils ? Il faut un seul nombre pour le dire.',
      show: [...A, ...B],
      metrics: { Calcul: '–', 'Produit scalaire': '–', Lecture: '–' } },
    { name: 'Première paire : 1 × 4', text: 'On prend les deux nombres à la même position et on les multiplie. Première position : 1 × 4 = <b>4</b>.',
      show: [...A, ...B, 'hx', 'p1'], state: { a1: 'on', b1: 'on', p1: 'on' },
      metrics: { Calcul: '1 × 4 = 4' } },
    { name: 'Deuxième paire : 2 × 5', text: 'Même geste à la deuxième position : 2 × 5 = <b>10</b>. Chaque position travaille seule, sans regarder les autres.',
      show: [...A, ...B, 'hx', 'p1', 'p2'], state: { a2: 'on', b2: 'on', p2: 'on' },
      metrics: { Calcul: '2 × 5 = 10' } },
    { name: 'Troisième paire : 3 × 6', text: 'Dernière position : 3 × 6 = <b>18</b>. On a maintenant un produit par position.',
      show: [...A, ...B, 'hx', 'p1', 'p2', 'p3'], state: { a3: 'on', b3: 'on', p3: 'on' },
      metrics: { Calcul: '3 × 6 = 18' } },
    { name: 'On additionne : 32', text: '4 + 10 + 18 = <b>32</b>. Ce total est le <i>dot product</i> (produit scalaire), noté a · b. Il est grand et positif : là où a est grand, b l\'est aussi. Les deux vecteurs pointent du même côté.',
      show: [...A, ...B, 'hx', 'p1', 'p2', 'p3', 's1'], state: { s1: 'ok' },
      metrics: { Calcul: '4 + 10 + 18', 'Produit scalaire': ['32', 'good'], Lecture: 'même côté' } },
    { name: 'Un autre vecteur : 0', text: 'On remplace b par <b>c</b> = [2, −1, 0]. Les produits valent 2, −2 et 0 : ils s\'annulent. Un produit scalaire nul dit que les deux vecteurs sont <b>perpendiculaires</b> : ils n\'ont rien en commun.',
      show: [...A, ...C, 'hx', 'q1', 'q2', 'q3', 's2'],
      metrics: { Calcul: '2 − 2 + 0', 'Produit scalaire': '0', Lecture: 'perpendiculaires' } },
    { name: 'Le vecteur opposé : −32', text: 'Maintenant <b>d</b> = [−4, −5, −6], l\'exact opposé de b. Chaque produit change de signe : −4 − 10 − 18 = <b>−32</b>. Négatif : les deux vecteurs pointent dans des sens opposés.',
      show: [...A, ...D, 'hx', 'r1', 'r2', 'r3', 's3'], state: { s3: 'hot' },
      metrics: { Calcul: '−4 − 10 − 18', 'Produit scalaire': ['−32', 'bad'], Lecture: 'sens opposés' } },
    { name: 'Sans la longueur : 0,97', text: 'Retour à b. 32 dépend aussi de la longueur des vecteurs : doubler b doublerait le résultat. On divise donc par les deux longueurs, |a| = √14 ≈ 3,74 et |b| = √77 ≈ 8,77 : 32 / (3,74 × 8,77) ≈ <b>0,97</b>. C\'est la <i>cosine similarity</i>, entre −1 et 1 : ici presque la même direction.',
      show: [...A, ...B, 'hx', 'p1', 'p2', 'p3', 's1'], state: { s1: 'ok' }, badge: { s1: '32 / (3,74 × 8,77) ≈ 0,97' },
      metrics: { Calcul: '32 / 32,83', 'Produit scalaire': '32', Lecture: 'cosinus 0,97' } },
  ],
}
}
