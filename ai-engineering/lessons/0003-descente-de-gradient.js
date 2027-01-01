// The scene of the lesson. An invented example: the loss L(w) = (w − 3)², its slope 2(w − 3), and the rule of the repo's lesson,
// w = w − lr × gradient. Every figure is computed from those three lines.
// The bars are the loss at w = 0, 0.75, …, 6; the ball sits on the curve at the current w.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const H = 0.3 // one unit of loss is 0.3 high
const ball = (w) => [...P(w, 0), (w - 3) ** 2 * H]
const bars = {}
for (let n = 0; n <= 8; n++) {
  const w = n * 0.75
  bars['bar' + n] = { at: P(w, 0), dims: [0.62, 0.62, Math.max((w - 3) ** 2 * H, 0.04)], color: 'grey' }
}
bars.bar0.label = 'w = 0'
bars.bar4.label = 'w = 3'
bars.bar8.label = 'w = 6'
window.SCENE = {
  nodes: { ...bars, ball: { at: ball(0), kind: 'cell', size: 0.45, color: 'red' } },
  metrics: ['Learning rate', 'w', 'Loss'],
  steps: [
    { name: 'Perdu sur la courbe', text: 'La <i>loss</i> dit à quel point le modèle se trompe ; elle dépend du poids w. Ici L(w) = (w − 3)², un exemple inventé. On est à w = 0, loss 9. Le modèle ne voit pas la courbe entière : il ne connaît que l\'endroit où il se tient.',
      badge: { ball: 'w = 0' },
      metrics: { 'Learning rate': '–', w: '0', Loss: ['9', 'bad'] } },
    { name: 'La pente sous les pieds', text: 'Ce qu\'on peut calculer sur place, c\'est la pente, le <i>gradient</i> : 2 × (w − 3) = 2 × (0 − 3) = <b>−6</b>. Négatif : la loss descend quand w augmente. On ira donc vers la droite, à l\'opposé du signe.',
      badge: { ball: 'pente −6' }, state: { ball: 'hot' } },
    { name: 'Un pas : w = 1,5', text: 'La règle tient en une ligne : w ← w − <i>learning rate</i> × gradient. Avec un learning rate de 0,25 : 0 − 0,25 × (−6) = <b>1,5</b>. La loss tombe de 9 à 2,25.',
      at: { ball: ball(1.5) }, badge: { ball: 'w = 1,5' },
      metrics: { 'Learning rate': '0,25', w: '1,5', Loss: '2,25' } },
    { name: 'Deuxième pas : w = 2,25', text: 'Nouvelle pente : 2 × (1,5 − 3) = −3. Nouveau pas : 1,5 − 0,25 × (−3) = <b>2,25</b>. Le pas a rétréci tout seul, de 1,5 à 0,75, parce que la pente s\'aplatit près du fond.',
      at: { ball: ball(2.25) }, badge: { ball: 'w = 2,25' },
      metrics: { w: '2,25', Loss: '0,5625' } },
    { name: 'Troisième pas : w = 2,625', text: 'Pente −1,5, pas de 0,375 : w = <b>2,625</b>, loss 0,14. À chaque pas la distance au fond (w = 3) est divisée par deux. On s\'arrête quand la loss ne bouge presque plus.',
      at: { ball: ball(2.625) }, badge: { ball: 'w = 2,625' }, state: { ball: 'ok' },
      metrics: { w: '2,625', Loss: ['0,14', 'good'] } },
    { name: 'Pas trop grand : on saute', text: 'On repart de w = 0 avec un learning rate de <b>1</b>. Le pas vaut 1 × 6 = 6 : on saute par-dessus le fond et on atterrit à w = 6, de l\'autre côté. La loss vaut toujours 9 : rien gagné.',
      at: { ball: ball(6) }, badge: { ball: 'w = 6' }, state: { ball: 'hot' },
      metrics: { 'Learning rate': ['1', 'bad'], w: '6', Loss: ['9', 'bad'] } },
    { name: 'Et on revient', text: 'À w = 6 la pente vaut +6 : le pas suivant ramène à 6 − 1 × 6 = <b>0</b>. Puis 6, puis 0, sans fin. Un learning rate encore plus grand ferait pire : chaque saut irait plus loin que le précédent.',
      at: { ball: ball(0) }, badge: { ball: 'retour à w = 0' }, state: { ball: 'hot' },
      metrics: { w: '0' } },
    { name: 'Pas trop petit : on rampe', text: 'Learning rate de <b>0,01</b> : le premier pas vaut 0,01 × 6 = 0,06. La loss passe de 9 à 8,64. Ça descend, mais il faudra une centaine de pas (103) pour arriver là où 0,25 arrivait en trois.',
      at: { ball: ball(0.06) }, badge: { ball: 'w = 0,06' },
      metrics: { 'Learning rate': '0,01', w: '0,06', Loss: '8,64' } },
  ],
}
}
