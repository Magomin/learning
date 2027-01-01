// The scene of the lesson: a binary search tree of 7 keys (an invented example), a search for 60 (3 comparisons), the insertion of 65 (3 comparisons, then a new leaf),
// and the chain that inserting 10, 20, 30, 40 in sorted order builds. Each key is a chip, the root at the top; a comparison is a yellow chip beside the key it is made with.
{
  // a place from its offset on screen, in px, from the root
  const px = (sx, sy) => [sx / 76.21 + sy / 44, sy / 44 - sx / 76.21]
  const T = ['n50', 'n30', 'n70', 'n20', 'n40', 'n60', 'n80'], CHAIN = ['k10', 'k20', 'k30', 'k40']
  const key = (sx, sy, text) => ({ at: px(sx, sy), kind: 'token', text })
  const test = (sx, sy, text) => ({ at: px(sx, sy), kind: 'token', size: 0.9, color: 'yellow', text })
  window.SCENE = {
    nodes: {
      n50: key(0, 0, '50'),
      n30: key(-64, 70, '30'), n70: key(64, 70, '70'),
      n20: key(-96, 140, '20'), n40: key(-32, 140, '40'), n60: key(32, 140, '60'), n80: key(96, 140, '80'),
      n65: key(64, 210, '65'),
      k10: key(-72, 0, '10'), k20: key(-24, 70, '20'), k30: key(24, 140, '30'), k40: key(72, 210, '40'),
      c1: test(72, -2, '60 > 50'), c2: test(136, 68, '60 < 70'), c3: test(32, 180, '60 = 60'), c4: test(32, 180, '65 > 60'),
    },
    legend: { 'comparé': '#cfe0f7', 'trouvé, ajouté': '#cdeed6', 'trop de niveaux': '#ffd0c9' },
    links: [['n50', 'n30'], ['n50', 'n70'], ['n30', 'n20'], ['n30', 'n40'], ['n70', 'n60'], ['n70', 'n80'], ['n60', 'n65'], ['k10', 'k20'], ['k20', 'k30'], ['k30', 'k40']],
    metrics: ['Opération', 'Nœud regardé', 'Comparaisons'],
    steps: [
      { name: 'Le problème', text: `Sept clés rangées dans un <b>arbre binaire de recherche</b>. Une seule règle, vraie à chaque nœud : tout ce qui est à sa gauche est plus petit, tout ce qui est à sa droite est plus grand. On cherche 60.`,
        show: T, metrics: { Opération: 'chercher 60', 'Nœud regardé': '–', Comparaisons: '0' } },
      { name: 'À la racine', text: `On part toujours de la racine. 60 > 50 : d'après la règle, 60 ne peut être qu'à droite. Tout le sous-arbre gauche (30, 20, 40) est écarté sans être regardé.`,
        show: [...T, 'c1'], state: { n50: 'on', n30: 'off', n20: 'off', n40: 'off' },
        metrics: { 'Nœud regardé': '50', Comparaisons: '1' } },
      { name: 'Un niveau plus bas', text: `Même question au nœud 70. 60 &lt; 70 : à gauche. Le nœud 80 est écarté à son tour.`,
        show: [...T, 'c2'], state: { n70: 'on', n30: 'off', n20: 'off', n40: 'off', n80: 'off' },
        metrics: { 'Nœud regardé': '70', Comparaisons: '2' } },
      { name: 'Trouvé', text: `60 = 60. Trois comparaisons pour sept clés : une par niveau de l'arbre. Le coût d'une recherche, c'est la <b>hauteur</b> de l'arbre, pas son nombre de clés.`,
        show: [...T, 'c3'], state: { n60: 'ok', n30: 'off', n20: 'off', n40: 'off', n80: 'off' },
        metrics: { 'Nœud regardé': '60', Comparaisons: ['3', 'good'] } },
      { name: 'Insérer 65 : on descend', text: `Insérer commence comme chercher. 65 > 50 : à droite. 65 &lt; 70 : à gauche. 65 > 60 : à droite, mais 60 n'a pas d'enfant droit. La descente s'arrête sur une place vide.`,
        show: [...T, 'c4'], state: { n50: 'on', n70: 'on', n60: 'on' },
        metrics: { Opération: 'insérer 65', 'Nœud regardé': '60', Comparaisons: '3' } },
      { name: 'On accroche là', text: `Cette place vide est exactement celle où une recherche de 65 viendrait le chercher : on y accroche le nouveau nœud. Aucun autre nœud n'a bougé, et la règle reste vraie partout.`,
        show: [...T, 'n65'], state: { n65: 'ok' },
        metrics: { 'Nœud regardé': '–' } },
      { name: 'Le piège : l\'ordre d\'arrivée', text: `Autre arbre, vide au départ, où l'on insère 10, 20, 30, 40 dans cet ordre. Chaque clé est plus grande que toutes les précédentes : toujours à droite. L'arbre devient une chaîne, et retrouver 40 coûte 4 comparaisons pour 4 clés.`,
        show: CHAIN, state: { k10: 'hot', k20: 'hot', k30: 'hot', k40: 'hot' },
        metrics: { Opération: 'chercher 40', Comparaisons: ['4', 'bad'] } },
    ],
  }
}
