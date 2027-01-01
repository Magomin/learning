// The scene of the lesson. The speeds (1500 and 750 tr/min) are our calculation with the formula of Kuphaldt (ch. 28.2) for a 4-pole motor; the 0-10 V = 0-50 Hz scale and the 5 V order are an invented example.
// Two rows. Bottom: the mains, the motor, the fan and the damper that brakes its air, left to right. Top: the drive's three stages, which the power climbs into and comes down from, and the controller on their right.
// The direct wire from the mains to the motor exists for the first two steps only, with the damper; every later step cuts it.
{
  const DIRECT = ['reseau', 'moteur', 'ventilo']
  const BRAKED = [...DIRECT, 'registre']
  const DRIVEN = [...DIRECT, 'red', 'bus', 'ond', 'auto']
  const cut = ['reseau>moteur']
  window.SCENE = {
    nodes: {
      reseau: { at: [-2.25, 2.25], kind: 'panel', size: 0.8, color: 'red', label: 'Réseau' },
      red: { at: [-6.5, -2], kind: 'relay', size: 1.1, color: 'grey', label: 'Redresseur' },
      bus: { at: [-5.1, -3.4], kind: 'tank', size: 0.6, color: 'grey', label: 'Bus' },
      ond: { at: [-3.5, -5], kind: 'relay', size: 1.1, color: 'grey', label: 'Onduleur' },
      moteur: { at: [-0.75, 0.75], kind: 'motor', turn: true, size: 0.9, color: 'green', label: 'Moteur' },
      ventilo: { at: [0.75, -0.75], kind: 'fan', size: 0.8, color: 'blue', label: 'Ventilateur' },
      registre: { at: [2.25, -2.25], kind: 'damper', size: 0.8, color: 'grey', label: 'Registre' },
      auto: { at: [-1.9, -6.6], kind: 'controller', size: 0.8, color: 'yellow', label: 'Automate' },
    },
    links: [['reseau', 'red'], ['red', 'bus'], ['bus', 'ond'], ['ond', 'moteur'], ['moteur', 'ventilo'], ['auto', 'ond'], ['reseau', 'moteur'], ['ventilo', 'registre']],
    metrics: ['Ordre', 'Fréquence au moteur', 'Vitesse'],
    legend: { 'alternatif 50 Hz': '#c4242a', continu: '#555555', 'alternatif réglé': '#2e7d32', ordre: '#b7791f' },
    steps: [
      { name: 'Toujours à fond', text: "Branché directement sur le réseau, un moteur ne connaît qu'une vitesse : la sienne, à fond. Pour souffler moins d'air, il faudrait freiner l'air avec un registre pendant que le moteur pousse toujours autant. C'est conduire l'accélérateur au plancher en réglant sa vitesse au frein.",
        show: BRAKED, state: { registre: 'hot' }, badge: { moteur: '50 Hz', ventilo: '100 %', registre: 'freine' },
        flow: [{ path: ['reseau', 'moteur'], kind: 'alternatif 50 Hz' }],
        metrics: { Ordre: '–', 'Fréquence au moteur': '50 Hz', Vitesse: '1500 tr/min' } },
      { name: 'La fréquence fixe la vitesse', text: "Dans un moteur à courant alternatif, un champ magnétique tourne et entraîne le rotor. Sa vitesse vaut 120 × fréquence ÷ nombre de pôles : 1500 tr/min à 50 Hz pour 4 pôles, le rotor suivant un peu moins vite. Les pôles sont fixés à la fabrication : il ne reste que la <b>fréquence</b> à changer.",
        show: BRAKED, state: { moteur: 'on' }, badge: { moteur: '50 Hz', ventilo: '100 %' },
        flow: [{ path: ['reseau', 'moteur'], kind: 'alternatif 50 Hz' }] },
      { name: 'Redresser', text: "Un <b>variateur de fréquence</b> (<i>variable-frequency drive</i>, VFD) s'intercale entre le réseau et le moteur. Premier étage, le <b>redresseur</b> : des diodes transforment l'alternatif 50 Hz du réseau en courant continu.",
        show: [...DIRECT, 'red'], cut, state: { red: 'on' }, badge: { red: 'AC → DC' },
        flow: [{ path: ['reseau', 'red'], kind: 'alternatif 50 Hz' }],
        metrics: { 'Fréquence au moteur': '–', Vitesse: '–' } },
      { name: 'Lisser', text: "Deuxième étage, le <b>bus continu</b> : un condensateur lisse le courant redressé, qui ondule encore. Il en sort une tension continue stable, la réserve dans laquelle le dernier étage va tailler.",
        show: [...DIRECT, 'red', 'bus'], cut, state: { bus: 'on' }, badge: { bus: 'DC lissé' },
        flow: [{ path: ['reseau', 'red'], kind: 'alternatif 50 Hz' }, { path: ['red', 'bus'], kind: 'continu' }] },
      { name: 'Redécouper', text: "Troisième étage, l'<b>onduleur</b> : des transistors ouvrent et ferment le continu très vite, avec des impulsions plus ou moins larges, pour reconstruire un courant alternatif. La fréquence de cet alternatif est celle que le variateur choisit, et non plus celle du réseau.",
        show: [...DIRECT, 'red', 'bus', 'ond'], cut, state: { ond: 'on' }, badge: { moteur: '0 à 50 Hz' },
        flow: [{ path: ['reseau', 'red'], kind: 'alternatif 50 Hz' }, { path: ['red', 'bus', 'ond'], kind: 'continu' }, { path: ['ond', 'moteur'], kind: 'alternatif réglé' }],
        metrics: { 'Fréquence au moteur': '0 à 50 Hz' } },
      { name: "L'ordre de l'automate", text: "L'automate dit au variateur quelle vitesse il veut, par une sortie AO. Ici 5 V sur 10 : le variateur fabrique du 25 Hz et le champ ne tourne plus qu'à 750 tr/min. Il baisse la tension dans la même proportion que la fréquence, pour que le courant dans le moteur reste correct.",
        show: DRIVEN, cut, state: { auto: 'on', ond: 'on', moteur: 'on' }, badge: { auto: '5 V', moteur: '25 Hz', ventilo: '50 %' },
        flow: [{ path: ['auto', 'ond'], kind: 'ordre' }, { path: ['ond', 'moteur'], kind: 'alternatif réglé' }],
        metrics: { Ordre: '5 V', 'Fréquence au moteur': '25 Hz', Vitesse: '750 tr/min' } },
      { name: 'Démarrer en douceur', text: "Le variateur ne saute pas d'une fréquence à l'autre : il limite l'accélération et monte en <b>rampe</b>. Le moteur démarre en douceur au lieu de bondir de l'arrêt à la pleine vitesse, ce qui use moins la mécanique.",
        show: DRIVEN, cut, state: { auto: 'on', ond: 'on', moteur: 'on' }, badge: { auto: '5 V', moteur: '0 → 25 Hz', ventilo: '0 → 50 %' },
        flow: [{ path: ['auto', 'ond'], kind: 'ordre' }, { path: ['ond', 'moteur'], kind: 'alternatif réglé' }],
        metrics: { 'Fréquence au moteur': 'en rampe', Vitesse: 'monte' } },
      { name: 'Il se protège seul', text: "Le variateur surveille ce qu'il envoie. Trop de courant ou de tension : il coupe de lui-même et se met en défaut. Pour cela il faut lui avoir saisi la plaque du moteur (tension, courant, fréquence, vitesse). L'ordre de l'automate est toujours là, mais le ventilateur est arrêté.",
        show: DRIVEN, cut, state: { auto: 'on', ond: 'hot', moteur: 'off', ventilo: 'off' }, badge: { auto: '5 V', moteur: 'défaut', ventilo: 'arrêt' },
        flow: [{ path: ['auto', 'ond'], kind: 'ordre' }],
        metrics: { 'Fréquence au moteur': ['0 Hz', 'bad'], Vitesse: ['0 tr/min', 'bad'] } },
    ],
  }
}
