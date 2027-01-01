// The scene of the lesson: a hash table of 5 buckets with h(key) = key mod 5, keys 12, 20, 9, 17 (17 collides with 12), then 22 and 27.
// The keys are an invented example. The buckets are a matrix of one column, numbered 0 to 4; each bucket's chain is a row of chips to its right.
{
  // a place from its offset on screen, in px, from the table's bottom centre
  const px = (sx, sy) => [sx / 76.21 + sy / 44, sy / 44 - sx / 76.21]
  const chain = (i, k) => px(60 + 46 * k, -121 + 30 * i) // the k-th key of bucket i; k = -2 waits on the left of the table
  const nodes = { tab: { at: [0, 0], kind: 'matrix', rows: [[0], [1], [2], [3], [4]], label: 'cases' } }
  const key = (value, i, k) => { nodes['k' + value] = { at: chain(i, k), kind: 'token', size: 0.9, color: 'yellow', text: String(value) } }
  key(12, 2, 0); key(17, 2, 1); key(22, 2, 2); key(27, 2, 3); key(20, 0, 0); key(9, 4, 0)
  const B = ['tab']
  window.SCENE = {
    nodes,
    metrics: ['Clé', 'Case = clé mod 5', 'Plus longue chaîne'],
    legend: { 'case calculée, clé comparée': '#cfe0f7', 'trouvée ou accrochée': '#cdeed6', 'collision': '#ffd0c9' },
    steps: [
      { name: 'Le problème', text: `Retrouver une clé parmi n sans les parcourir toutes. L'idée : un tableau de 5 cases (<i>buckets</i>) et une <b>fonction de hachage</b> qui calcule, à partir de la clé elle-même, la case où elle va. Ici : le reste de la division par 5.`,
        show: B, metrics: { Clé: '–', 'Case = clé mod 5': '–', 'Plus longue chaîne': '0' } },
      { name: 'Insérer 12', text: `12 = 2 × 5 + 2 : le reste est 2. La clé 12 va dans la case 2, sans regarder les autres cases.`,
        show: [...B, 'k12'], cells: { tab: { '2,0': 'on' } }, badge: { tab: '12 mod 5 = 2' },
        metrics: { Clé: '12', 'Case = clé mod 5': '2', 'Plus longue chaîne': '1' } },
      { name: 'Insérer 20', text: `20 = 4 × 5 + 0 : case 0.`,
        show: [...B, 'k12', 'k20'], cells: { tab: { '0,0': 'on' } }, badge: { tab: '20 mod 5 = 0' },
        metrics: { Clé: '20', 'Case = clé mod 5': '0' } },
      { name: 'Insérer 9', text: `9 = 1 × 5 + 4 : case 4. Trois clés, trois cases différentes : chacune se retrouve en un seul calcul.`,
        show: [...B, 'k12', 'k20', 'k9'], cells: { tab: { '4,0': 'on' } }, badge: { tab: '9 mod 5 = 4' },
        metrics: { Clé: '9', 'Case = clé mod 5': '4' } },
      { name: 'Collision', text: `17 = 3 × 5 + 2 : case 2 aussi, et elle est déjà prise par 12. Deux clés différentes qui tombent dans la même case, c'est une <b>collision</b>. Avec plus de clés possibles que de cases, c'est inévitable.`,
        show: [...B, 'k12', 'k20', 'k9', 'k17'], at: { k17: chain(2, -2.65) }, cells: { tab: { '2,0': 'hot' } }, state: { tab: 'hot', k12: 'hot', k17: 'hot' }, badge: { tab: '17 mod 5 = 2' },
        metrics: { Clé: '17', 'Case = clé mod 5': ['2', 'bad'] } },
      { name: 'Le chaînage', text: `La solution la plus simple : chaque case contient une petite liste, la <b>chaîne</b>. 17 s'accroche derrière 12. On ne refuse rien, on ne déplace rien.`,
        show: [...B, 'k12', 'k20', 'k9', 'k17'], cells: { tab: { '2,0': 'on' } }, state: { k17: 'ok' },
        metrics: { 'Case = clé mod 5': '2', 'Plus longue chaîne': '2' } },
      { name: 'Chercher 17 : la case', text: `Pour retrouver 17, on refait le même calcul : 17 mod 5 = 2. On va droit à la case 2. Les cases 0 et 4, et leurs clés, ne sont même pas regardées.`,
        show: [...B, 'k12', 'k20', 'k9', 'k17'], cells: { tab: { '2,0': 'on' } }, state: { k20: 'off', k9: 'off' }, badge: { tab: '17 mod 5 = 2' } },
      { name: 'Chercher 17 : la chaîne', text: `Dans la case 2, on suit la chaîne : 12, ce n'est pas elle ; 17, trouvé. Deux comparaisons, et elles ne dépendent que de la longueur de cette chaîne, pas du nombre total de clés.`,
        show: [...B, 'k12', 'k20', 'k9', 'k17'], cells: { tab: { '2,0': 'on' } }, state: { k20: 'off', k9: 'off', k12: 'on', k17: 'ok' } },
      { name: 'La limite', text: `On insère 22 et 27 : reste 2 tous les deux. La case 2 porte quatre clés, et y chercher revient à parcourir une liste. Une table reste rapide tant que les chaînes restent courtes : assez de cases, et une fonction qui répartit bien.`,
        show: [...B, 'k12', 'k20', 'k9', 'k17', 'k22', 'k27'], cells: { tab: { '2,0': 'hot' } }, state: { k12: 'hot', k17: 'hot', k22: 'hot', k27: 'hot' },
        metrics: { Clé: '27', 'Case = clé mod 5': '2', 'Plus longue chaîne': ['4', 'bad'] } },
    ],
  }
}
