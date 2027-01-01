// The scene of the lesson. An invented example: the loss L(w) = (w − 3)², its slope 2(w − 3), and the rule of the repo's lesson,
// w = w − lr × gradient. Every figure is computed from those three lines.
// The scene is one plot of that curve; the point is the current w, the dashed line its slope, the arrows the steps taken.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const L = (w) => (w - 3) ** 2
const at = (w, color, label) => ({ dot: [w, L(w)], color, label })
const slope = (w) => ({ seg: [[w - 0.8, L(w) - 0.8 * 2 * (w - 3)], [w + 0.8, L(w) + 0.8 * 2 * (w - 3)]], dash: true, color: 'red' })
const hop = (from, to, color = 'blue') => ({ arrow: [[from, L(from)], [to, L(to)]], color })
const was = (w) => ({ dot: [w, L(w)], color: 'grey', r: 4 })
window.SCENE = {
  nodes: {
    plot: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-0.6, 6.6], y: [0, 10], ticks: { x: [0, 1.5, 3, 4.5, 6], y: [3, 6, 9] }, axes: { x: 'poids w', y: 'loss' },
      draw: [{ fn: L, color: 'ink' }] },
  },
  metrics: ['Learning rate', 'w', 'Loss'],
  steps: [
    { name: 'Perdu sur la courbe', text: 'La <i>loss</i> dit à quel point le modèle se trompe ; elle dépend du poids w. Ici L(w) = (w − 3)², un exemple inventé. On est à w = 0, loss 9. Le modèle ne voit pas la courbe entière : il ne connaît que l\'endroit où il se tient.',
      chart: { plot: [at(0, 'red', 'w = 0, loss 9')] },
      metrics: { 'Learning rate': '–', w: '0', Loss: ['9', 'bad'] } },
    { name: 'La pente sous les pieds', text: 'Ce qu\'on peut calculer sur place, c\'est la pente, le <i>gradient</i> : 2 × (w − 3) = 2 × (0 − 3) = <b>−6</b>. Négatif : la loss descend quand w augmente. On ira donc vers la droite, à l\'opposé du signe.',
      chart: { plot: [slope(0), at(0, 'red', 'pente −6')] } },
    { name: 'Un pas : w = 1,5', text: 'La règle tient en une ligne : w ← w − <i>learning rate</i> × gradient. Avec un learning rate de 0,25 : 0 − 0,25 × (−6) = <b>1,5</b>. La loss tombe de 9 à 2,25.',
      chart: { plot: [was(0), hop(0, 1.5), at(1.5, 'blue', 'w = 1,5')] },
      metrics: { 'Learning rate': '0,25', w: '1,5', Loss: '2,25' } },
    { name: 'Deuxième pas : w = 2,25', text: 'Nouvelle pente : 2 × (1,5 − 3) = −3. Nouveau pas : 1,5 − 0,25 × (−3) = <b>2,25</b>. Le pas a rétréci tout seul, de 1,5 à 0,75, parce que la pente s\'aplatit près du fond.',
      chart: { plot: [was(0), hop(0, 1.5), was(1.5), hop(1.5, 2.25), at(2.25, 'blue', 'w = 2,25')] },
      metrics: { w: '2,25', Loss: '0,5625' } },
    { name: 'Troisième pas : w = 2,625', text: 'Pente −1,5, pas de 0,375 : w = <b>2,625</b>, loss 0,14. À chaque pas la distance au fond (w = 3) est divisée par deux. On s\'arrête quand la loss ne bouge presque plus.',
      chart: { plot: [was(0), hop(0, 1.5), was(1.5), hop(1.5, 2.25), was(2.25), hop(2.25, 2.625), at(2.625, 'green', 'w = 2,625')] },
      metrics: { w: '2,625', Loss: ['0,14', 'good'] } },
    { name: 'Pas trop grand : on saute', text: 'On repart de w = 0 avec un learning rate de <b>1</b>. Le pas vaut 1 × 6 = 6 : on saute par-dessus le fond et on atterrit à w = 6, de l\'autre côté. La loss vaut toujours 9 : rien gagné.',
      chart: { plot: [was(0), hop(0, 6, 'red'), { dot: [6, L(6)], color: 'red' }, { text: [5.8, 9.5], label: 'w = 6, loss 9', color: 'red', anchor: 'end' }] },
      metrics: { 'Learning rate': ['1', 'bad'], w: '6', Loss: ['9', 'bad'] } },
    { name: 'Et on revient', text: 'À w = 6 la pente vaut +6 : le pas suivant ramène à 6 − 1 × 6 = <b>0</b>. Puis 6, puis 0, sans fin. Un learning rate encore plus grand ferait pire : chaque saut irait plus loin que le précédent.',
      chart: { plot: [was(6), hop(6, 0, 'red'), at(0, 'red', 'retour à w = 0')] },
      metrics: { w: '0' } },
    { name: 'Pas trop petit : on rampe', text: 'Learning rate de <b>0,01</b> : le premier pas vaut 0,01 × 6 = 0,06. La loss passe de 9 à 8,64. Ça descend, mais il faudra une centaine de pas (103) pour arriver là où 0,25 arrivait en trois.',
      chart: { plot: [was(0), at(0.06, 'blue', 'w = 0,06')] },
      metrics: { 'Learning rate': '0,01', w: '0,06', Loss: '8,64' } },
  ],
}
}
