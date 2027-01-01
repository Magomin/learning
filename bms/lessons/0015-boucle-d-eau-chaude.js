// The scene of the lesson. From the cited source (energieplus): boiler water at 90 °C, a 90/70 regime in deep winter,
// and the mixing example 90 °C + 50 °C giving 70 °C. The valve positions and the last step's temperatures are an invented example.
// P(u, v) is a place u across the screen and v down it. The flow pipe is the top row (v = 0), the return pipe the bottom row (v = 5);
// c1, c2 are the pipe's corners, and te the tee where the valve's second inlet leaves the return.
{
const P = (u, v) => [(u + v) / 2, (v - u) / 2]
const LOOP = ['chaud', 'v3v', 'pompe', 'sonde', 'emet', 'c1', 'te', 'c2', 'chaud']
const SHORT = ['te', 'v3v', 'pompe', 'sonde', 'emet', 'c1', 'te']
const PIPES = ['chaud', 'emet', 'c1', 'te', 'c2']
window.SCENE = {
  nodes: {
    chaud: { at: P(0, 0), kind: 'boiler', color: 'red', label: 'Chaudière' },
    v3v: { at: P(3.6, 0), kind: 'valve3', color: 'grey', label: 'Vanne 3 voies' },
    pompe: { at: P(6.2, 0), kind: 'pump', color: 'green', label: 'Pompe' },
    sonde: { at: P(8.4, 0), kind: 'sensor', color: 'yellow', label: 'Sonde départ' },
    emet: { at: P(12, 0), kind: 'radiator', color: 'red', size: 1.2, label: 'Émetteurs' },
    c1: { at: P(7, 5), kind: 'cell', size: 0.25, color: 'grey' },
    te: { at: P(-1.4, 5), kind: 'cell', size: 0.4, color: 'blue', label: 'Retour' },
    c2: { at: P(-5, 5), kind: 'cell', size: 0.25, color: 'grey' },
  },
  links: [['chaud', 'emet'], ['emet', 'c1'], ['c1', 'te'], ['te', 'c2'], ['c2', 'chaud'], ['te', 'v3v']],
  legend: { 'eau de chaudière': '#d9534f', 'eau de retour': '#4a7fd1' },
  metrics: ['Départ vers les émetteurs', 'Retour', 'Vanne côté chaudière'],
  steps: [
    { name: 'La chaleur est ailleurs', text: "La chaudière fabrique de l'eau à 90 °C dans un local technique. Les pièces à chauffer sont à l'autre bout du bâtiment, avec leurs <b>émetteurs</b> : radiateurs, planchers chauffants, batteries chaudes de CTA. Il faut porter la chaleur de l'une aux autres.",
      show: ['chaud', 'emet'], cut: ['chaud>emet'], state: { emet: 'off' }, badge: { chaud: '90 °C' },
      metrics: { 'Départ vers les émetteurs': '–', Retour: '–', 'Vanne côté chaudière': '–' } },
    { name: 'Départ et retour', text: "Deux tuyaux forment une boucle fermée. Le <b>départ</b> amène l'eau chaude aux émetteurs ; elle y laisse sa chaleur et revient par le <b>retour</b>, plus froide, se faire réchauffer. C'est toujours la même eau qui tourne.",
      show: PIPES, badge: { chaud: '90 °C', te: '70 °C' },
      metrics: { 'Départ vers les émetteurs': '90 °C', Retour: '70 °C' } },
    { name: 'La pompe', text: "Seule, l'eau ne bouge pas. Une <b>pompe</b> (<i>circulateur</i>) crée la différence de pression qui la pousse dans la boucle. La GTB commande sa marche et vérifie qu'elle tourne vraiment.",
      show: [...PIPES, 'pompe'], state: { pompe: 'on' }, badge: { chaud: '90 °C', te: '70 °C', pompe: 'marche' },
      flow: [{ path: LOOP, kind: 'eau de chaudière' }] },
    { name: 'Mi-saison : trop chaud', text: "Dehors il fait doux, et les émetteurs reçoivent toujours de l'eau à 90 °C : ils donnent bien plus que ce que les pièces perdent. Il faut de l'eau moins chaude au départ, sans toucher à la chaudière.",
      show: [...PIPES, 'pompe'], state: { emet: 'hot' }, badge: { chaud: '90 °C', emet: 'surchauffe', pompe: 'marche' },
      flow: [{ path: LOOP, kind: 'eau de chaudière' }],
      metrics: { 'Départ vers les émetteurs': ['90 °C', 'bad'] } },
    { name: 'La vanne trois voies', text: "Une <b>vanne trois voies</b> mélangeuse a deux entrées et une sortie. Elle prend une part d'eau de chaudière à 90 °C et une part d'eau de retour à 50 °C : à moitié-moitié, il sort 70 °C. Plus elle se ferme côté chaudière, plus le départ est tiède.",
      show: [...PIPES, 'pompe', 'v3v'], state: { v3v: 'on' }, badge: { chaud: '90 °C', v3v: '50 %', te: '50 °C' },
      flow: [{ path: LOOP, kind: 'eau de chaudière' }, { path: ['te', 'v3v'], kind: 'eau de retour' }],
      metrics: { 'Départ vers les émetteurs': ['70 °C', 'good'], Retour: '50 °C', 'Vanne côté chaudière': '50 %' } },
    { name: 'La sonde de départ', text: "Juste après le mélange, une sonde plongée dans le tuyau <b>mesure</b> la température de départ. La boucle est fermée : l'automate compare à la consigne, celle que donne la loi d'eau, et corrige la vanne.",
      state: { sonde: 'ok', v3v: 'on' }, badge: { chaud: '90 °C', v3v: '50 %', sonde: '70 °C', te: '50 °C' },
      flow: [{ path: LOOP, kind: 'eau de chaudière' }, { path: ['te', 'v3v'], kind: 'eau de retour' }] },
    { name: 'Vanne fermée', text: "Plus besoin de chaleur : la vanne se ferme côté chaudière. La pompe tourne toujours, mais l'eau des émetteurs repasse par le retour sans voir la chaudière, et tiédit peu à peu. Côté chaudière, plus rien ne circule : certaines chaudières ne le supportent pas.",
      show: ['chaud', 'v3v', 'pompe', 'sonde', 'emet', 'c1', 'te'], state: { chaud: 'hot', sonde: 'ok' }, badge: { chaud: 'sans débit', v3v: '0 %', sonde: '30 °C', te: '28 °C' },
      flow: [{ path: SHORT, kind: 'eau de retour' }],
      metrics: { 'Départ vers les émetteurs': '30 °C', Retour: '28 °C', 'Vanne côté chaudière': '0 %' } },
  ],
}
}
