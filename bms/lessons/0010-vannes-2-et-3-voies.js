// The scene of the lesson. The port names (A, B, AB), the two uses (mixing, diverting) and the DN 25 valve of Kvs 10 come from the Siemens VVF42/VXF42 data sheet.
// The temperatures (70 °C, 40 °C, 55 °C) and the even split at mid-stroke are an invented example; 5 m³/h is our calculation with Kuphaldt's formula.
// The 3-way valve is its model: port A towards the boiler, AB towards the coil, B towards the return; each pipe carries its port's name, and the pipe of a closed port is not drawn.
// The coil's return pipe passes under the valve: part of it feeds B. The diverting step swaps the three outer nodes for three others at the same places, so the arrows point the other way.
// The 2-way valve of the last steps is another node at the same place.
{
  const MIX = ['depart', 'retour', 'batterie', 'vanne']
  const DIVERT = ['entree', 's1', 's2', 'vanne']
  const TWO = ['depart', 'batterie', 'v2']
  window.SCENE = {
    nodes: {
      depart: { at: [-4.4, 0], kind: 'boiler', size: 0.62, color: 'red', label: 'Départ' },
      s1: { at: [-4.4, 0], kind: 'radiator', color: 'grey', label: 'Sortie 1' },
      vanne: { at: [0, 0], kind: 'valve3', color: 'grey', label: '3 voies' },
      v2: { at: [0, 0], kind: 'valve', color: 'grey', label: '2 voies' },
      batterie: { at: [4.4, 0], kind: 'coil', color: 'grey', label: 'Batterie' },
      entree: { at: [4.4, 0], kind: 'pump', color: 'red', label: 'Arrivée' },
      retour: { at: [0, 4.4], kind: 'cylinder', size: 0.7, color: 'blue', label: 'Retour' }, // a pipe: no model
      s2: { at: [0, 4.4], kind: 'radiator', color: 'grey', label: 'Sortie 2' },
    },
    links: [['depart', 'vanne', false, 'A'], ['vanne', 'batterie', false, 'AB'], ['retour', 'vanne', false, 'B'], ['batterie', 'retour'],
      ['entree', 'vanne', false, 'AB'], ['vanne', 's1', false, 'A'], ['vanne', 's2', false, 'B'], ['depart', 'v2'], ['v2', 'batterie']],
    metrics: ['Voie A', 'Voie B', 'Voie AB'],
    legend: { 'eau chaude': '#c4242a', 'eau de retour': '#1d5fbf', 'eau mélangée': '#8e44ad' },
    steps: [
      { name: 'Trois orifices', text: "Une <b>vanne 3 voies</b> a trois orifices : A, B et AB. AB est la voie commune : ce qui passe par A et ce qui passe par B s'y retrouvent. Une seule tige, poussée par le servomoteur, règle le partage entre A et B.",
        show: MIX, badge: { depart: '70 °C', retour: '40 °C' },
        metrics: { 'Voie A': '–', 'Voie B': '–', 'Voie AB': '–' } },
      { name: 'Tout par A', text: "Montage en <b>mélange</b> : l'eau chaude arrive en A, l'eau déjà refroidie qui revient du circuit arrive en B, et le mélange sort par AB vers la batterie. Tige en bout de course : A grande ouverte, B fermée. La batterie reçoit l'eau du départ, à 70 °C.",
        show: MIX, cut: ['retour>vanne'], state: { vanne: 'on' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '70 °C' },
        flow: [{ path: ['depart', 'vanne', 'batterie'], kind: 'eau chaude' }, { path: ['batterie', 'retour'], kind: 'eau de retour' }],
        metrics: { 'Voie A': '100 %', 'Voie B': '0 %', 'Voie AB': 'sort à 70 °C' } },
      { name: 'À mi-course', text: "La tige se place à mi-course : A se referme pendant que B s'ouvre d'autant. Moitié d'eau à 70 °C, moitié à 40 °C : il sort de l'eau à 55 °C. Le débit dans la batterie reste le même, c'est sa température qui change.",
        show: MIX, state: { vanne: 'on' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '55 °C' },
        flow: [{ path: ['depart', 'vanne'], kind: 'eau chaude' }, { path: ['batterie', 'retour', 'vanne'], kind: 'eau de retour' }, { path: ['vanne', 'batterie'], kind: 'eau mélangée' }],
        metrics: { 'Voie A': '50 %', 'Voie B': '50 %', 'Voie AB': 'sort à 55 °C' } },
      { name: 'Tout par B', text: "À l'autre bout de la course, A est fermée et B grande ouverte. La batterie ne reçoit plus que sa propre eau de retour, qui tourne en rond : plus aucune chaleur n'arrive du départ.",
        show: MIX, cut: ['depart>vanne'], state: { vanne: 'on' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '40 °C' },
        flow: [{ path: ['retour', 'vanne', 'batterie', 'retour'], kind: 'eau de retour' }],
        metrics: { 'Voie A': '0 %', 'Voie B': '100 %', 'Voie AB': 'sort à 40 °C' } },
      { name: 'En répartition', text: "Le même corps de vanne peut se monter à l'envers, en <b>répartition</b> : l'eau entre par AB et la tige la partage entre A et B. Rien ne se mélange, un débit se divise en deux. Le fabricant lu ici donne le mélange comme usage préféré.",
        show: DIVERT, state: { vanne: 'on' },
        flow: [{ path: ['entree', 'vanne', 's1'], kind: 'eau chaude' }, { path: ['entree', 'vanne', 's2'], kind: 'eau chaude' }],
        metrics: { 'Voie A': '50 %', 'Voie B': '50 %', 'Voie AB': 'entrée' } },
      { name: 'Deux voies', text: "Une <b>vanne 2 voies</b> n'a que le passage direct : pas de voie B. En se refermant elle étrangle le passage, comme un robinet. C'est donc le <b>débit</b> qui varie, et l'eau qui arrive à la batterie reste à 70 °C.",
        show: TWO, state: { v2: 'on' }, badge: { depart: '70 °C', batterie: '70 °C' },
        flow: [{ path: ['depart', 'v2', 'batterie'], kind: 'eau chaude' }],
        metrics: { 'Voie A': '60 %', 'Voie B': 'absente', 'Voie AB': 'sort à 70 °C' } },
      { name: 'Le Kvs', text: "Le <b>Kvs</b> dit ce qu'une vanne laisse passer grande ouverte : des m³/h d'eau, quand la pression diffère de 1 bar entre son entrée et sa sortie. Exemple de catalogue : une vanne DN 25 de Kvs 10 laisse passer 10 m³/h sous 1 bar.",
        show: TWO, state: { v2: 'on' }, badge: { v2: 'Δp 1 bar', batterie: '10 m³/h' },
        flow: [{ path: ['depart', 'v2', 'batterie'], kind: 'eau chaude' }],
        metrics: { 'Voie A': '100 %', 'Voie AB': '10 m³/h' } },
      { name: 'Moins de pression', text: "Le Kvs n'est pas un débit maximal : le débit suit la racine carrée de la différence de pression. Sous 0,25 bar, la même vanne grande ouverte ne passe que 10 × √0,25 = 5 m³/h. Et dès qu'elle se referme, son Kv descend sous le Kvs.",
        show: TWO, state: { v2: 'on' }, badge: { v2: 'Δp 0,25 bar', batterie: '5 m³/h' },
        flow: [{ path: ['depart', 'v2', 'batterie'], kind: 'eau chaude' }],
        metrics: { 'Voie AB': '5 m³/h' } },
    ],
  }
}
