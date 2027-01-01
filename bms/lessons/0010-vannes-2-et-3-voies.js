// The scene of the lesson. The port names (A, B, AB), the two uses (mixing, diverting) and the DN 25 valve of Kvs 10 come from the Siemens VVF42/VXF42 data sheet.
// The temperatures (70 °C, 40 °C, 55 °C) and the even split at mid-stroke are an invented example; 5 m³/h is our calculation with Kuphaldt's formula.
// The valve is three cells: A and AB on the main axis (x), B on the far side (-y), so that a closed B never covers A or AB. The diverting step swaps the three outer nodes for three others at the same places, so the arrows point the other way.
{
  const VALVE = ['a', 'b', 'ab']
  const MIX = ['depart', 'retour', 'batterie', ...VALVE]
  const DIVERT = ['entree', 's1', 's2', ...VALVE]
  const TWO = ['depart', 'batterie', 'a', 'ab']
  window.SCENE = {
    nodes: {
      depart: { at: [-3.6, 0], kind: 'cylinder', size: 0.8, color: 'red', label: 'Départ chaud' },
      s1: { at: [-3.6, 0], kind: 'cylinder', size: 0.8, color: 'grey', label: 'Sortie 1' },
      a: { at: [0, 0], kind: 'cell', size: 1.1, text: 'A' },
      ab: { at: [1.1, 0], kind: 'cell', size: 1.1, text: 'AB' },
      b: { at: [1.1, -1.1], kind: 'cell', size: 1.1, text: 'B' },
      batterie: { at: [4.6, 0], dims: [1.1, 1.4, 0.9], color: 'grey', label: 'Batterie' },
      entree: { at: [4.6, 0], kind: 'cylinder', size: 0.8, color: 'red', label: 'Arrivée' },
      retour: { at: [1.1, -4.4], kind: 'cylinder', size: 0.8, color: 'blue', label: 'Retour' },
      s2: { at: [1.1, -4.4], kind: 'cylinder', size: 0.8, color: 'grey', label: 'Sortie 2' },
    },
    links: [['depart', 'a'], ['ab', 'batterie'], ['retour', 'b'], ['entree', 'ab'], ['a', 's1'], ['b', 's2']],
    metrics: ['Voie A', 'Voie B', 'Voie AB'],
    legend: { 'eau chaude': '#c4242a', 'eau de retour': '#1d5fbf', 'eau mélangée': '#8e44ad' },
    steps: [
      { name: 'Trois orifices', text: "Une <b>vanne 3 voies</b> a trois orifices : A, B et AB. AB est la voie commune : ce qui passe par A et ce qui passe par B s'y retrouvent. Une seule tige, poussée par le servomoteur, règle le partage entre A et B.",
        show: MIX, badge: { depart: '70 °C', retour: '40 °C' },
        metrics: { 'Voie A': '–', 'Voie B': '–', 'Voie AB': '–' } },
      { name: 'Tout par A', text: "Montage en <b>mélange</b> : l'eau chaude arrive en A, l'eau déjà refroidie qui revient du circuit arrive en B, et le mélange sort par AB vers la batterie. Tige en bout de course : A grande ouverte, B fermée. La batterie reçoit l'eau du départ, à 70 °C.",
        show: MIX, state: { a: 'on', ab: 'on', b: 'off' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '70 °C' },
        flow: [{ path: ['depart', 'a', 'ab', 'batterie'], kind: 'eau chaude' }],
        metrics: { 'Voie A': '100 %', 'Voie B': '0 %', 'Voie AB': 'sort à 70 °C' } },
      { name: 'À mi-course', text: "La tige se place à mi-course : A se referme pendant que B s'ouvre d'autant. Moitié d'eau à 70 °C, moitié à 40 °C : il sort de l'eau à 55 °C. Le débit dans la batterie reste le même, c'est sa température qui change.",
        show: MIX, state: { a: 'on', ab: 'on', b: 'on' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '55 °C' },
        flow: [{ path: ['depart', 'a', 'ab'], kind: 'eau chaude' }, { path: ['retour', 'b', 'ab'], kind: 'eau de retour' }, { path: ['ab', 'batterie'], kind: 'eau mélangée' }],
        metrics: { 'Voie A': '50 %', 'Voie B': '50 %', 'Voie AB': 'sort à 55 °C' } },
      { name: 'Tout par B', text: "À l'autre bout de la course, A est fermée et B grande ouverte. La batterie ne reçoit plus que sa propre eau de retour, qui tourne en rond : plus aucune chaleur n'arrive du départ.",
        show: MIX, state: { a: 'off', ab: 'on', b: 'on' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '40 °C' },
        flow: [{ path: ['retour', 'b', 'ab', 'batterie'], kind: 'eau de retour' }],
        metrics: { 'Voie A': '0 %', 'Voie B': '100 %', 'Voie AB': 'sort à 40 °C' } },
      { name: 'En répartition', text: "Le même corps de vanne peut se monter à l'envers, en <b>répartition</b> : l'eau entre par AB et la tige la partage entre A et B. Rien ne se mélange, un débit se divise en deux. Le fabricant lu ici donne le mélange comme usage préféré.",
        show: DIVERT, state: { a: 'on', ab: 'on', b: 'on' },
        flow: [{ path: ['entree', 'ab', 'a', 's1'], kind: 'eau chaude' }, { path: ['entree', 'ab', 'b', 's2'], kind: 'eau chaude' }],
        metrics: { 'Voie A': '50 %', 'Voie B': '50 %', 'Voie AB': 'entrée' } },
      { name: 'Deux voies', text: "Une <b>vanne 2 voies</b> n'a que le passage direct : pas de voie B. En se refermant elle étrangle le passage, comme un robinet. C'est donc le <b>débit</b> qui varie, et l'eau qui arrive à la batterie reste à 70 °C.",
        show: TWO, state: { a: 'on', ab: 'on' }, badge: { depart: '70 °C', batterie: '70 °C' },
        flow: [{ path: ['depart', 'a', 'ab', 'batterie'], kind: 'eau chaude' }],
        metrics: { 'Voie A': '60 %', 'Voie B': 'absente', 'Voie AB': 'sort à 70 °C' } },
      { name: 'Le Kvs', text: "Le <b>Kvs</b> dit ce qu'une vanne laisse passer grande ouverte : des m³/h d'eau, quand la pression diffère de 1 bar entre son entrée et sa sortie. Exemple de catalogue : une vanne DN 25 de Kvs 10 laisse passer 10 m³/h sous 1 bar.",
        show: TWO, state: { a: 'on', ab: 'on' }, badge: { a: 'Δp 1 bar', batterie: '10 m³/h' },
        flow: [{ path: ['depart', 'a', 'ab', 'batterie'], kind: 'eau chaude' }],
        metrics: { 'Voie A': '100 %', 'Voie AB': '10 m³/h' } },
      { name: 'Moins de pression', text: "Le Kvs n'est pas un débit maximal : le débit suit la racine carrée de la différence de pression. Sous 0,25 bar, la même vanne grande ouverte ne passe que 10 × √0,25 = 5 m³/h. Et dès qu'elle se referme, son Kv descend sous le Kvs.",
        show: TWO, state: { a: 'on', ab: 'on' }, badge: { a: 'Δp 0,25 bar', batterie: '5 m³/h' },
        flow: [{ path: ['depart', 'a', 'ab', 'batterie'], kind: 'eau chaude' }],
        metrics: { 'Voie AB': '5 m³/h' } },
    ],
  }
}
