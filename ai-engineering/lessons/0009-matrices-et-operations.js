// The scene of the lesson: W @ x + b. W = [[1, 2, 3], [4, 5, 6]] is the 2x3 matrix of the repo's lesson;
// x = [2, 0, 1] and b = [1, -4] are invented here. W @ x = [5, 14], computed in the steps.
// P(column, row): a place on screen, columns to the right and rows downwards.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const row = (prefix, r, color, texts) => Object.fromEntries(texts.map((text, n) => [prefix + (n + 1), { at: P(n * 1.15, r), kind: 'cell', color, text }]))
const X = ['hx', 'x1', 'x2', 'x3'], W = ['hw', 'u1', 'u2', 'u3', 'v1', 'v2', 'v3']
const ON1 = { x1: 'on', x2: 'on', x3: 'on', u1: 'on', u2: 'on', u3: 'on' }, ON2 = { x1: 'on', x2: 'on', x3: 'on', v1: 'on', v2: 'on', v3: 'on' }
window.SCENE = {
  nodes: {
    hx: { at: P(-1.5, 0), kind: 'cell', color: 'grey', text: 'x' },
    hw: { at: P(-1.5, 1.9), kind: 'cell', color: 'grey', text: 'W' },
    hm: { at: P(-1.5, 5), kind: 'cell', color: 'grey', text: '×' },
    ...row('x', 0, 'yellow', ['2', '0', '1']),
    ...row('u', 1.9, 'white', ['1', '2', '3']),
    ...row('v', 3.05, 'white', ['4', '5', '6']),
    ...row('p', 5, 'white', ['2', '0', '3']),
    ...row('q', 5, 'white', ['8', '0', '6']),
    y1: { at: P(4.4, 1.9), kind: 'cell', color: 'green', text: '5' },
    y2: { at: P(4.4, 3.05), kind: 'cell', color: 'green', text: '14', label: 'W @ x' },
    b1: { at: P(5.9, 1.9), kind: 'cell', color: 'blue', text: '1' },
    b2: { at: P(5.9, 3.05), kind: 'cell', color: 'blue', text: '−4', label: 'b' },
    z1: { at: P(7.4, 1.9), kind: 'cell', color: 'green', text: '6' },
    z2: { at: P(7.4, 3.05), kind: 'cell', color: 'green', text: '10', label: 'W @ x + b' },
  },
  metrics: ['Ligne de W', 'Calcul', 'Sortie'],
  steps: [
    { name: 'Une grille et une liste', text: 'Dans le code d\'un réseau tu liras <code>weights @ input</code>. <b>W</b> est une <i>matrix</i> : une grille de 2 lignes et 3 colonnes. <b>x</b> est un <i>vector</i> de 3 nombres. Question : que fait ce @ ?',
      show: [...X, ...W],
      metrics: { 'Ligne de W': '–', Calcul: '–', Sortie: '–' } },
    { name: 'Ligne 1 : trois produits', text: 'On prend la première ligne de W, [1, 2, 3], et on la met en face de x = [2, 0, 1]. Position par position : 1 × 2 = <b>2</b>, 2 × 0 = <b>0</b>, 3 × 1 = <b>3</b>.',
      show: [...X, ...W, 'hm', 'p1', 'p2', 'p3'], state: ON1,
      metrics: { 'Ligne de W': '[1, 2, 3]', Calcul: '2, 0, 3' } },
    { name: 'Ligne 1 : la somme, 5', text: '2 + 0 + 3 = <b>5</b>. C\'est le <i>dot product</i> de la ligne 1 avec x. Il devient la première case de la sortie.',
      show: [...X, ...W, 'hm', 'p1', 'p2', 'p3', 'y1'], state: { ...ON1, y1: 'ok' },
      metrics: { Calcul: '2 + 0 + 3', Sortie: '[5, ?]' } },
    { name: 'Ligne 2 : trois produits', text: 'Même geste avec la deuxième ligne, [4, 5, 6], et le <b>même</b> x : 4 × 2 = <b>8</b>, 5 × 0 = <b>0</b>, 6 × 1 = <b>6</b>. Le 5 ne compte pas : il tombe en face d\'un 0.',
      show: [...X, ...W, 'hm', 'q1', 'q2', 'q3', 'y1'], state: ON2,
      metrics: { 'Ligne de W': '[4, 5, 6]', Calcul: '8, 0, 6' } },
    { name: 'Ligne 2 : la somme, 14', text: '8 + 0 + 6 = <b>14</b>, deuxième case de la sortie. W @ x = [5, 14] : <b>un dot product par ligne</b> de W, rien de plus.',
      show: [...X, ...W, 'hm', 'q1', 'q2', 'q3', 'y1', 'y2'], state: { ...ON2, y2: 'ok' },
      metrics: { Calcul: '8 + 0 + 6', Sortie: ['[5, 14]', 'good'] } },
    { name: 'Les shapes : 3 entrent, 2 sortent', text: 'W a 3 colonnes : elle attend un x de 3 nombres. Elle a 2 lignes : elle rend 2 nombres. On l\'écrit (2 × 3) @ (3) → (2). Dans le dépôt, une layer de 784 entrées et 128 sorties a une W de 128 × 784.',
      show: [...X, ...W, 'y1', 'y2'], badge: { x2: '3 nombres', y1: '2 nombres' },
      metrics: { 'Ligne de W': '2 lignes', Calcul: '(2 × 3) @ (3)' } },
    { name: 'Un x trop court : erreur', text: 'Si x n\'a que 2 nombres, le 3 et le 6 de W n\'ont personne en face : le produit n\'existe pas. C\'est le <i>shape mismatch</i> que PyTorch t\'affichera. La règle : colonnes de W = taille de x.',
      show: ['hx', 'x1', 'x2', ...W], state: { u3: 'hot', v3: 'hot' }, badge: { u3: '3 × ? et 6 × ?' },
      metrics: { Calcul: '(2 × 3) @ (2)', Sortie: ['erreur', 'bad'] } },
    { name: 'Plus le bias : une layer', text: 'Retour au bon x. On ajoute un <i>bias</i> b = [1, −4], case par case : 5 + 1 = <b>6</b> et 14 − 4 = <b>10</b>. W @ x + b est tout le calcul d\'une <i>dense layer</i> ; le dépôt lui ajoute ensuite une activation.',
      show: [...X, ...W, 'y1', 'y2', 'b1', 'b2', 'z1', 'z2'], state: { z1: 'ok', z2: 'ok' },
      metrics: { 'Ligne de W': '–', Calcul: '[5, 14] + [1, −4]', Sortie: ['[6, 10]', 'good'] } },
  ],
}
}
