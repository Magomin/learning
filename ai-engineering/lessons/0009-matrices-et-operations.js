// The scene of the lesson: W @ x + b. W = [[1, 2, 3], [4, 5, 6]] is the 2x3 matrix of the repo's lesson;
// x = [2, 0, 1] and b = [1, -4] are invented here. W @ x = [5, 14], computed in the steps.
// The picture: W and the vectors as numbers between brackets. x lies above W so each of its numbers faces a column;
// the row at work and x are tinted, their three products are the row under W, and each sum lands beside its row.
// P(column, row): a place on screen, columns to the right and rows downwards.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const CW = 46, BASE = ['x', 'W']
const row = (r) => ({ x: { '0,*': 'on' }, W: { [r + ',*']: 'on' } })
const col = (id, c, label) => ({ at: P(c, 3), kind: 'matrix', cw: CW, rows: id === 'b' ? [[1], [-4]] : id === 'z' ? [[6], [10]] : [[5], [14]], label })
window.SCENE = {
  nodes: {
    x: { at: P(0, 0.6), kind: 'matrix', cw: CW, rows: [[2, 0, 1]], label: 'x' },
    W: { at: P(0, 3), kind: 'matrix', cw: CW, rows: [[1, 2, 3], [4, 5, 6]], label: 'W' },
    prod: { at: P(0, 5.7), kind: 'matrix', cw: CW, rows: [[2, 0, 3]], label: 'ligne × x, position par position' },
    y: col('y', 2.1, 'W @ x'), b: col('b', 3.7, 'b'), z: col('z', 5.3, 'W @ x + b'),
  },
  links: [['W', 'y', false, '='], ['y', 'b', false, '+'], ['b', 'z', false, '=']],
  metrics: ['Ligne de W', 'Calcul', 'Sortie'],
  steps: [
    { name: 'Une grille et une liste', text: 'Dans le code d\'un réseau tu liras <code>weights @ input</code>. <b>W</b> est une <i>matrix</i> : une grille de 2 lignes et 3 colonnes. <b>x</b> est un <i>vector</i> de 3 nombres. Question : que fait ce @ ?',
      show: BASE,
      metrics: { 'Ligne de W': '–', Calcul: '–', Sortie: '–' } },
    { name: 'Ligne 1 : trois produits', text: 'On prend la première ligne de W, [1, 2, 3], et on la met en face de x = [2, 0, 1]. Position par position : 1 × 2 = <b>2</b>, 2 × 0 = <b>0</b>, 3 × 1 = <b>3</b>.',
      show: [...BASE, 'prod'], cells: { ...row(0), prod: { '0,*': 'on' } }, badge: { prod: '1 × 2, 2 × 0, 3 × 1' },
      metrics: { 'Ligne de W': '[1, 2, 3]', Calcul: '2, 0, 3' } },
    { name: 'Ligne 1 : la somme, 5', text: '2 + 0 + 3 = <b>5</b>. C\'est le <i>dot product</i> de la ligne 1 avec x. Il devient la première case de la sortie.',
      show: [...BASE, 'prod', 'y'], cells: { ...row(0), prod: { '0,*': 'on' }, y: { '0,0': 'ok' } }, rows: { y: [[5], ['?']] }, badge: { prod: '2 + 0 + 3 = 5' },
      metrics: { Calcul: '2 + 0 + 3', Sortie: '[5, ?]' } },
    { name: 'Ligne 2 : trois produits', text: 'Même geste avec la deuxième ligne, [4, 5, 6], et le <b>même</b> x : 4 × 2 = <b>8</b>, 5 × 0 = <b>0</b>, 6 × 1 = <b>6</b>. Le 5 ne compte pas : il tombe en face d\'un 0.',
      show: [...BASE, 'prod', 'y'], cells: { ...row(1), prod: { '0,*': 'on' } }, rows: { y: [[5], ['?']], prod: [[8, 0, 6]] }, badge: { prod: '4 × 2, 5 × 0, 6 × 1' },
      metrics: { 'Ligne de W': '[4, 5, 6]', Calcul: '8, 0, 6' } },
    { name: 'Ligne 2 : la somme, 14', text: '8 + 0 + 6 = <b>14</b>, deuxième case de la sortie. W @ x = [5, 14] : <b>un dot product par ligne</b> de W, rien de plus.',
      show: [...BASE, 'prod', 'y'], cells: { ...row(1), prod: { '0,*': 'on' }, y: { '1,0': 'ok' } }, rows: { prod: [[8, 0, 6]] }, badge: { prod: '8 + 0 + 6 = 14' },
      metrics: { Calcul: '8 + 0 + 6', Sortie: ['[5, 14]', 'good'] } },
    { name: 'Les shapes : 3 entrent, 2 sortent', text: 'W a 3 colonnes : elle attend un x de 3 nombres. Elle a 2 lignes : elle rend 2 nombres. On l\'écrit (2 × 3) @ (3) → (2). Dans le dépôt, une layer de 784 entrées et 128 sorties a une W de 128 × 784.',
      show: [...BASE, 'y'], badge: { x: '3 nombres', y: '2 nombres' },
      metrics: { 'Ligne de W': '2 lignes', Calcul: '(2 × 3) @ (3)' } },
    { name: 'Un x trop court : erreur', text: 'Si x n\'a que 2 nombres, le 3 et le 6 de W n\'ont personne en face : le produit n\'existe pas. C\'est le <i>shape mismatch</i> que PyTorch t\'affichera. La règle : colonnes de W = taille de x.',
      show: BASE, rows: { x: [[2, 0, '?']] }, cells: { x: { '0,2': 'hot' }, W: { '*,2': 'hot' } }, badge: { x: '3 × ? et 6 × ?' },
      metrics: { Calcul: '(2 × 3) @ (2)', Sortie: ['erreur', 'bad'] } },
    { name: 'Plus le bias : une layer', text: 'Retour au bon x. On ajoute un <i>bias</i> b = [1, −4], case par case : 5 + 1 = <b>6</b> et 14 − 4 = <b>10</b>. W @ x + b est tout le calcul d\'une <i>dense layer</i> (une couche de réseau) ; le dépôt lui ajoute ensuite une activation.',
      show: [...BASE, 'y', 'b', 'z'], cells: { z: { '*,0': 'ok' } },
      metrics: { 'Ligne de W': '–', Calcul: '[5, 14] + [1, −4]', Sortie: ['[6, 10]', 'good'] } },
  ],
}
}
