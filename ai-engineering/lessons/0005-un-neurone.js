// The scene of the lesson: one perceptron. The weights [1, 1] with bias −1.5 (AND) and bias −0.5 (OR) are the hand-wired neurons
// of the repo's lesson, as are the step function (1 when z ≥ 0) and the learning rule w = w + lr × error × x.
// The single update of the last step (learning rate 0.1) is computed here from that rule.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
window.SCENE = {
  nodes: {
    x1: { at: P(0, 0), kind: 'cell', color: 'blue', text: 'x₁' },
    x2: { at: P(0, 2.5), kind: 'cell', color: 'blue', text: 'x₂' },
    w1: { at: P(1.7, 0), kind: 'cell', color: 'yellow', text: 'w₁' },
    w2: { at: P(1.7, 2.5), kind: 'cell', color: 'yellow', text: 'w₂' },
    b: { at: P(1.7, 5), kind: 'cell', color: 'yellow', text: 'b' },
    sum: { at: P(3.6, 2.5), text: 'Σ' },
    act: { at: P(5.4, 2.5), text: 'step' },
    out: { at: P(7.1, 2.5), kind: 'cell', text: 'ŷ' },
  },
  links: [['x1', 'w1'], ['x2', 'w2'], ['w1', 'sum'], ['w2', 'sum'], ['b', 'sum'], ['sum', 'act'], ['act', 'out']],
  metrics: ['Entrées', 'z = Σ + b', 'Sortie'],
  steps: [
    { name: 'Décider avec des nombres', text: 'On veut une machine qui répond 1 seulement quand ses deux entrées valent 1 (la porte logique AND), avec rien d\'autre que des multiplications et une addition. Voici un <i>perceptron</i> : deux <i>weights</i>, un <i>bias</i>, une somme, une <i>activation</i>.',
      badge: { w1: '1', w2: '1', b: '−1,5' },
      metrics: { 'Entrées': '–', 'z = Σ + b': '–', Sortie: '–' } },
    { name: 'Chaque entrée × son poids', text: 'Les entrées arrivent : x₁ = 1, x₂ = 1. Chacune est multipliée par son <b>poids</b>, qui dit combien elle compte : 1 × 1 = 1 et 1 × 1 = 1.',
      badge: { x1: '1', x2: '1', w1: '1 × 1 = 1', w2: '1 × 1 = 1', b: '−1,5' }, state: { w1: 'on', w2: 'on' }, flow: [['x1', 'w1'], ['x2', 'w2']],
      metrics: { 'Entrées': '1, 1' } },
    { name: 'La somme, plus le biais', text: 'On additionne les produits et le <b>biais</b> : z = 1 + 1 + (−1,5) = <b>0,5</b>. La somme des produits, c\'est le produit scalaire des entrées et des poids.',
      badge: { x1: '1', x2: '1', w1: '1', w2: '1', b: '−1,5', sum: 'z = 0,5' }, state: { sum: 'on' }, flow: [['w1', 'sum'], ['w2', 'sum'], ['b', 'sum']],
      metrics: { 'z = Σ + b': '0,5' } },
    { name: 'L\'activation tranche', text: 'La fonction <i>step</i> transforme z en décision : 1 si z ≥ 0, sinon 0. Ici 0,5 ≥ 0 : le neurone répond <b>1</b>. Correct : 1 AND 1 = 1.',
      badge: { x1: '1', x2: '1', w1: '1', w2: '1', b: '−1,5', sum: 'z = 0,5', out: '1' }, state: { act: 'on', out: 'ok' }, flow: [['sum', 'act', 'out']],
      metrics: { Sortie: ['1', 'good'] } },
    { name: 'Une seule entrée à 1', text: 'Maintenant x₂ = 0. Son produit tombe à 0 : z = 1 + 0 − 1,5 = <b>−0,5</b>, négatif, donc sortie <b>0</b>. Une entrée seule ne suffit pas à dépasser le biais : c\'est bien AND.',
      badge: { x1: '1', x2: '0', w1: '1', w2: '1', b: '−1,5', sum: 'z = −0,5', out: '0' }, state: { x2: 'off', out: 'ok' },
      metrics: { 'Entrées': '1, 0', 'z = Σ + b': '−0,5', Sortie: ['0', 'good'] } },
    { name: 'Changer le biais change la règle', text: 'Mêmes poids, mêmes entrées (1, 0), mais biais <b>−0,5</b> : z = 1 + 0 − 0,5 = <b>0,5</b>, sortie 1. Le neurone est devenu la porte OR. Le biais règle le seuil : combien il faut d\'entrée pour que le neurone s\'allume.',
      badge: { x1: '1', x2: '0', w1: '1', w2: '1', b: '−0,5', sum: 'z = 0,5', out: '1' }, state: { x2: 'off', b: 'on', out: 'on' },
      metrics: { 'z = Σ + b': '0,5', Sortie: '1' } },
    { name: 'Apprendre : corriger l\'erreur', text: 'Pour AND, ce 1 est faux. Erreur = attendu − prédit = 0 − 1 = −1. Chaque poids bouge de <i>learning rate</i> × erreur × son entrée, avec un learning rate de 0,1 : w₁ = 1 + 0,1 × (−1) × 1 = <b>0,9</b> ; w₂ ne bouge pas, son entrée valait 0 ; b = −0,5 − 0,1 = <b>−0,6</b>. Apprendre, c\'est répéter ça jusqu\'à ne plus se tromper.',
      badge: { x1: '1', x2: '0', w1: '1 → 0,9', w2: '1', b: '−0,5 → −0,6' }, state: { x2: 'off', w1: 'hot', b: 'hot' }, flow: [['out', 'act', 'sum', 'w1'], ['sum', 'b']],
      metrics: { 'z = Σ + b': '–', Sortie: '–' } },
  ],
}
}
