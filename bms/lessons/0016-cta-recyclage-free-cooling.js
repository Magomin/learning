// The scene of the lesson. Every temperature and opening is an invented example; a mixed air temperature is computed from it
// (30 % of air at 5 °C with 70 % at 22 °C gives 17 °C), and the exchanger's 60 % sits inside the range the cited source gives for plates.
// P(u, v) is a place u across the screen and v down it. Top row (v = 0): the supply air, from outside to the room.
// Bottom row (v = 7): the return air, going back out. te is the tee where it splits between recycling and exhaust.
// With the exchanger, the exhaust air climbs from its damper through recup and leaves at rej2 (rej is then hidden).
{
const P = (u, v) => [(u + v) / 2, (v - u) / 2]
const SUPPLY = ['ext', 'ran', 'mel', 'bat', 'piece']
const BASE = ['ext', 'ran', 'bat', 'piece', 'rep', 'te', 'rrj', 'rej']
const MIX = [...BASE, 'mel', 'rrc']
const HEAT = ['ext', 'recup', 'rej2', 'ran', 'bat', 'piece', 'rep', 'te', 'rrj']
const OUT = ['piece', 'rep', 'te', 'rrj', 'rej'], BACK = ['piece', 'rep', 'te', 'rrc', 'mel'], CROSS = ['piece', 'rep', 'te', 'rrj', 'recup', 'rej2']
window.SCENE = {
  nodes: {
    rej2: { at: P(-0.2, -2.8), kind: 'cloud', color: 'grey', size: 0.8 },
    ext: { at: P(-2.4, 0), kind: 'cloud', color: 'blue', label: 'Air neuf' },
    recup: { at: P(2.6, 0), kind: 'exchanger', color: 'green', size: 0.9, label: 'Récupérateur' },
    ran: { at: P(5, 0), kind: 'damper', size: 0.8, color: 'grey', label: 'Registre neuf' },
    mel: { at: P(7.6, 0), kind: 'cell', size: 0.6, color: 'yellow', label: 'Mélange' },
    rrc: { at: P(3.05, 4.55), kind: 'damper', turn: true, size: 0.8, color: 'grey', label: 'Recyclage' },
    bat: { at: P(9.8, 0), kind: 'coil', size: 0.9, color: 'grey', label: 'Batteries' },
    piece: { at: P(13, 0), kind: 'room', size: 0.8, label: 'Pièce' },
    rej: { at: P(-4.6, 7), kind: 'cloud', color: 'grey', label: 'Air rejeté' },
    rrj: { at: P(-2, 7), kind: 'damper', size: 0.8, color: 'grey', label: 'Registre rejet' },
    te: { at: P(0.6, 7), kind: 'cell', size: 0.3, color: 'grey' },
    rep: { at: P(6, 7), kind: 'cell', size: 0.5, color: 'yellow', label: 'Reprise' },
  },
  links: [['ext', 'ran'], ['ran', 'mel'], ['mel', 'bat'], ['ran', 'bat'], ['bat', 'piece'], ['piece', 'rep'], ['rep', 'te'], ['te', 'rrj'], ['rrj', 'rej'], ['te', 'rrc'], ['rrc', 'mel'], ['rrj', 'recup'], ['recup', 'rej2']],
  metrics: ['Air neuf dans le soufflage', 'Air avant les batteries', 'Batteries'],
  steps: [
    { name: 'Tout air neuf', text: "Hiver, 5 °C dehors. La CTA ne souffle que de l'air neuf, qu'elle doit réchauffer de 5 à 18 °C. Pendant ce temps l'air repris dans la pièce, à 22 °C, part dehors : on jette de la chaleur qu'on vient de payer.",
      show: BASE, state: { bat: 'hot', rej: 'hot' }, badge: { ext: '5 °C', ran: '100 %', bat: 'chaud 55 %', rep: '22 °C', rrj: '100 %', rej: '22 °C jetés' },
      flow: [{ path: SUPPLY }, { path: OUT }],
      metrics: { 'Air neuf dans le soufflage': '100 %', 'Air avant les batteries': ['5 °C', 'bad'], Batteries: 'chaud 55 %' } },
    { name: 'Le recyclage', text: "On ajoute un troisième registre entre la reprise et le soufflage : une part de l'air repris retourne dans la machine. 30 % d'air à 5 °C avec 70 % d'air à 22 °C, cela donne un <b>air mélangé</b> à 17 °C. La batterie chaude n'a presque plus rien à faire.",
      show: MIX, state: { rrc: 'on', mel: 'ok' }, badge: { ext: '5 °C', ran: '30 %', rrc: '70 %', rrj: '30 %', mel: '17 °C', bat: 'chaud 5 %', rep: '22 °C' },
      flow: [{ path: SUPPLY }, { path: BACK }],
      metrics: { 'Air neuf dans le soufflage': '30 %', 'Air avant les batteries': ['17 °C', 'good'], Batteries: 'chaud 5 %' } },
    { name: 'Trois registres, un geste', text: "La GTB commande les trois registres ensemble. Quand l'air neuf s'ouvre, le recyclage se ferme d'autant, et le rejet suit l'air neuf : il sort autant d'air qu'il en entre. Avant l'arrivée des gens, on peut même tout recycler pour remonter le bâtiment en température.",
      show: MIX, state: { rrc: 'on', ran: 'off', rrj: 'off' }, badge: { ext: '5 °C', ran: '0 %', rrc: '100 %', rrj: '0 %', mel: '16 °C', bat: 'chaud 40 %', rep: '16 °C' },
      flow: [{ path: ['mel', 'bat', 'piece'] }, { path: BACK }],
      metrics: { 'Air neuf dans le soufflage': '0 %', 'Air avant les batteries': '16 °C', Batteries: 'chaud 40 %' } },
    { name: 'Free cooling', text: "Mi-saison : 13 °C dehors, mais la salle pleine monte à 24 °C et réclame du froid. L'air du dehors est ce froid, gratuit : la GTB ouvre l'air neuf en grand et ferme le recyclage. La vanne d'eau glacée reste fermée. C'est le <b>free cooling</b> (<i>economizer</i>).",
      show: MIX, state: { ran: 'ok', mel: 'ok', rrc: 'off' }, badge: { ext: '13 °C', ran: '100 %', rrc: '0 %', rrj: '100 %', mel: '13 °C', bat: 'fermées', rep: '24 °C' },
      flow: [{ path: SUPPLY }, { path: OUT }],
      metrics: { 'Air neuf dans le soufflage': '100 %', 'Air avant les batteries': ['13 °C', 'good'], Batteries: 'fermées' } },
    { name: "L'air neuf ne suffit plus", text: "Il fait 19 °C dehors : registre d'air neuf ouvert en grand, l'air mélangé reste trop chaud. Alors seulement la vanne d'eau glacée s'ouvre, pour finir le travail. Refroidir de l'air à 19 °C coûte moins que refroidir l'air repris à 24 °C.",
      show: MIX, state: { ran: 'ok', bat: 'on', rrc: 'off' }, badge: { ext: '19 °C', ran: '100 %', rrc: '0 %', rrj: '100 %', mel: '19 °C', bat: 'froid 30 %', rep: '24 °C' },
      flow: [{ path: SUPPLY }, { path: OUT }],
      metrics: { 'Air avant les batteries': '19 °C', Batteries: 'froid 30 %' } },
    { name: 'Trop chaud dehors', text: "Été, 30 °C dehors : l'air neuf est plus chaud que l'air repris. Le free cooling s'arrête. La GTB revient au minimum d'air neuf, celui qu'il faut pour respirer, et recycle l'air de la pièce, déjà refroidi.",
      show: MIX, state: { ext: 'hot', rrc: 'on', bat: 'on' }, badge: { ext: '30 °C', ran: '30 %', rrc: '70 %', rrj: '30 %', mel: '26 °C', bat: 'froid 70 %', rep: '24 °C' },
      flow: [{ path: SUPPLY }, { path: BACK }],
      metrics: { 'Air neuf dans le soufflage': '30 %', 'Air avant les batteries': '26 °C', Batteries: 'froid 70 %' } },
    { name: 'Le récupérateur', text: "Retour en hiver, dans un bâtiment où l'on ne veut pas resouffler l'air des autres. Un <b>récupérateur</b> fait se croiser l'air rejeté et l'air neuf sans les mélanger : la chaleur passe, pas l'air. Avec 60 % de rendement, l'air neuf entre à 5 °C et en sort à 15 °C.",
      show: HEAT, state: { recup: 'ok', bat: 'hot' }, badge: { ext: '5 °C', recup: '60 %', ran: '100 %', rrj: '100 %', bat: 'chaud 15 %', rep: '22 °C', rej2: 'rejeté à 12 °C' },
      flow: [{ path: SUPPLY }, { path: CROSS }],
      metrics: { 'Air neuf dans le soufflage': '100 %', 'Air avant les batteries': ['15 °C', 'good'], Batteries: 'chaud 15 %' } },
    { name: 'Le by-pass', text: "Mi-saison, la salle a trop chaud et dehors il fait 13 °C : réchauffer l'air neuf serait un contresens. Un volet de <b>by-pass</b> fait passer l'air à côté de l'échangeur. Il sert aussi par grand froid, quand l'échangeur givre.",
      show: HEAT, state: { recup: 'off', ran: 'ok' }, badge: { ext: '13 °C', recup: 'by-pass', ran: '100 %', rrj: '100 %', bat: 'fermées', rep: '24 °C', rej2: 'rejeté à 24 °C' },
      flow: [{ path: SUPPLY }, { path: CROSS }],
      metrics: { 'Air avant les batteries': '13 °C', Batteries: 'fermées' } },
  ],
}
}
