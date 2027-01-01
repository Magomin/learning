// The scene of the lesson: the string "([])" read left to right, and the stack beside it.
// Each character is a chip, in a row; the stack is a column between brackets on the right, its chips piled from the bottom.
{
  // a place from its offset on screen, in px; a higher layer is drawn over a lower one
  const px = (sx, sy, layer = 0) => [sx / 76.21 + sy / 44 + layer, sy / 44 - sx / 76.21 + layer, layer]
  const char = (n, text) => ({ at: px(-150 + 48 * n, -15), kind: 'token', text })
  const piled = (n, text) => ({ at: px(95, -1 - 30 * n, 9), kind: 'token', size: 0.9, text }) // the n-th place of the stack, from the bottom
window.SCENE = {
  nodes: {
    i1: char(0, '('), i2: char(1, '['), i3: char(2, ']'), i4: char(3, ')'),
    j1: char(1, '('), j2: char(2, ']'),
    pile: { at: px(95, 0), kind: 'matrix', cw: 50, rows: [[''], ['']], label: 'Pile' },
    s1: piled(0, '('), s2: piled(1, '['),
  },
  legend: { 'caractère lu': '#cfe0f7', 'paire fermée': '#cdeed6', 'rejeté': '#ffd0c9' },
  metrics: ['Caractère lu', 'Taille de la pile', 'Verdict'],
  steps: [
    { name: 'Le problème', text: 'Chaque fermante doit fermer la <b>dernière ouvrante encore ouverte</b>, et du même type. « ([]) » est correct ; « ([)] » ne l\'est pas, même s\'il a autant d\'ouvrantes que de fermantes.',
      show: ['i1', 'i2', 'i3', 'i4', 'pile'],
      metrics: { 'Caractère lu': '–', 'Taille de la pile': '0', Verdict: '–' } },
    { name: 'On lit ( : on empile', text: 'Une ouvrante ne peut pas être jugée tout de suite : on ne sait pas encore ce qui la fermera. On la pose sur la <b>pile</b> et on continue.',
      show: ['i1', 'i2', 'i3', 'i4', 'pile', 's1'], state: { i1: 'on' },
      metrics: { 'Caractère lu': '(', 'Taille de la pile': '1' } },
    { name: 'On lit [ : on empile', text: 'Deuxième ouvrante, posée par-dessus la première. Le sommet de la pile est toujours la dernière ouvrante encore ouverte : c\'est elle qui doit être fermée en premier.',
      show: ['i1', 'i2', 'i3', 'i4', 'pile', 's1', 's2'], state: { i1: 'off', i2: 'on' },
      metrics: { 'Caractère lu': '[', 'Taille de la pile': '2' } },
    { name: 'On lit ] : on dépile', text: 'Une fermante : on regarde le sommet. C\'est « [ », du même type que « ] ». La paire est bonne, on retire le sommet.',
      show: ['i1', 'i2', 'i3', 'i4', 'pile', 's1'], state: { i1: 'off', i2: 'ok', i3: 'ok' },
      metrics: { 'Caractère lu': ']', 'Taille de la pile': '1' } },
    { name: 'On lit ) : on dépile', text: 'Le sommet est maintenant « ( », qui correspond à « ) ». On le retire aussi.',
      show: ['i1', 'i2', 'i3', 'i4', 'pile'], state: { i1: 'ok', i2: 'ok', i3: 'ok', i4: 'ok' },
      metrics: { 'Caractère lu': ')', 'Taille de la pile': '0' } },
    { name: 'Pile vide : correct', text: 'Toute la chaîne est lue et la pile est vide : chaque ouvrante a trouvé sa fermante. Une seule lecture de gauche à droite a suffi.',
      show: ['i1', 'i2', 'i3', 'i4', 'pile'], state: { i1: 'ok', i2: 'ok', i3: 'ok', i4: 'ok' },
      metrics: { 'Caractère lu': 'fin', Verdict: ['équilibrée', 'good'] } },
    { name: 'Contre-exemple : ( ]', text: 'Autre chaîne : « (] ». On empile « ( », puis on lit « ] » : le sommet est « ( », pas du même type. On rejette tout de suite, sans lire la suite.',
      show: ['j1', 'j2', 'pile', 's1'], state: { j1: 'off', j2: 'hot', s1: 'hot' },
      metrics: { 'Caractère lu': ']', 'Taille de la pile': '1', Verdict: ['rejetée', 'bad'] } },
  ],
}
}
