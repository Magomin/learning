// The scene of the lesson: 12 keys (their hash, 0 to 11) and the servers that hold them. An invented miniature; the counts of moved keys are exact for it.
// A key is a chip with its hash, a server its model with its letter. A key takes the colour of the server that holds it: A blue (state on), B green (ok), D red (hot), C white (no state). Here a state is an owner, not an alarm.
// Steps 1 and 2 lay everything out as columns, one per server (hash % N). From step 3 on, everything sits on a ring that faces the reader: key n at 15° + 30° × n,
// a server at a multiple of 60°, just outside the circle of keys, and a growing angle turns clockwise on screen. The ring itself is the arrows from key to key; they are cut while the keys stand in columns.
// px(x, y): a place on screen in pixels of the drawing, from the centre of the ring.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const px = (x, y) => [x / 76 + y / 44, y / 44 - x / 76]
const ring = (deg, r, down) => px(r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180) + down)
const KEYS = Array.from({ length: 12 }, (_, n) => 'k' + n)
const RING = KEYS.map((id, n) => [id, KEYS[(n + 1) % 12]]), NO_RING = RING.map(([a, b]) => a + '>' + b)
const columns = (servers) => Object.fromEntries([
  ...['a', 'b', 'c', 'd'].slice(0, servers).map((id, c) => [id, px((c - (servers - 1) / 2) * 66, -70)]),
  ...KEYS.map((id, n) => [id, px((n % servers - (servers - 1) / 2) * 66, -22 + 38 * Math.floor(n / servers))]),
])
const COLOR = { a: 'on', b: 'ok', d: 'hot' }
// owners('bbbbccccaaaa'): the state of each key, from the letter of its server.
const owners = (letters) => Object.fromEntries([...letters].flatMap((s, n) => (COLOR[s] ? [['k' + n, COLOR[s]]] : [])))
const server = (deg, color, text) => ({ at: ring(deg, 172, 20), kind: 'server', color, text, size: 0.55 })
window.SCENE = {
  nodes: {
    a: server(0, 'blue', 'A'), b: server(120, 'green', 'B'), c: server(240, 'white', 'C'), d: server(60, 'red', 'D'),
    a2: server(180, 'blue', 'A'), b2: server(240, 'green', 'B'), d2: server(300, 'red', 'D'),
    ...Object.fromEntries(KEYS.map((id, n) => [id, { at: ring(15 + 30 * n, 112, 16), kind: 'token', color: 'white', text: String(n) }])),
  },
  links: RING,
  metrics: ['Règle', 'Clés déplacées', 'Clés sur le plus chargé'],
  legend: { 'clé chez A': '#9dbfee', 'chez B': '#9ad4a6', 'chez D': '#f2a497', 'chez C : blanche': '#d4d4d4' },
  steps: [
    { name: 'hash(clé) % 3', text: "12 clés à ranger sur 3 serveurs. Règle simple : le numéro du serveur est <code>hash(clé) % 3</code>, le reste de la division par 3. Chaque clé prend la couleur de son serveur : 4 chacun. Tout va bien tant que ce 3 ne change pas.",
      show: ['a', 'b', 'c', ...KEYS], at: columns(3), cut: NO_RING, state: owners('abcabcabcabc'),
      metrics: { 'Règle': 'hash % 3', 'Clés déplacées': '–', 'Clés sur le plus chargé': '4' } },
    { name: 'Un 4ᵉ serveur : presque tout bouge', text: "On ajoute D, la règle devient <code>hash(clé) % 4</code>. Le reste de la division change pour presque toutes les clés : seules 0, 1 et 2 gardent leur serveur. Les 9 autres sont des données à recopier, ou des cache miss.",
      show: ['a', 'b', 'c', 'd', ...KEYS], at: columns(4), cut: NO_RING, state: owners('abcdabcdabcd'),
      metrics: { 'Règle': 'hash % 4', 'Clés déplacées': ['9 sur 12', 'bad'], 'Clés sur le plus chargé': '3' } },
    { name: 'Tout poser sur un anneau', text: "On revient à 3 serveurs et on change de règle. Le hash ne donne plus un numéro de serveur mais une <b>position sur un cercle</b>, pour les clés comme pour les serveurs.",
      show: ['a', 'b', 'c', ...KEYS],
      metrics: { 'Règle': 'anneau', 'Clés déplacées': '–', 'Clés sur le plus chargé': '–' } },
    { name: 'Le premier serveur en tournant', text: "Une clé appartient au <b>premier serveur rencontré</b> en tournant dans le sens des aiguilles d'une montre. Les clés 0 à 3 arrivent chez B, 4 à 7 chez C, 8 à 11 chez A.",
      show: ['a', 'b', 'c', ...KEYS], state: owners('bbbbccccaaaa'),
      flow: [['k0', 'k1', 'k2', 'k3', 'b'], ['k4', 'k5', 'k6', 'k7', 'c'], ['k8', 'k9', 'k10', 'k11', 'a']],
      metrics: { 'Clés sur le plus chargé': '4' } },
    { name: 'D arrive : seules 2 clés bougent', text: "D se pose entre les clés 1 et 2. Les clés 0 et 1 le rencontrent maintenant avant B : elles seules changent de couleur. A et C ne sont pas touchés : l'arrivée d'un serveur ne concerne que son voisin.",
      show: ['a', 'b', 'c', 'd', ...KEYS], state: owners('ddbbccccaaaa'),
      flow: [['k0', 'k1', 'd']],
      metrics: { 'Clés déplacées': ['2 sur 12', 'good'] } },
    { name: 'C tombe : tout va chez son voisin', text: "C disparaît. Ses 4 clés continuent de tourner jusqu'au serveur suivant, A, qui se retrouve avec 8 clés sur 12. Peu de clés bougent, mais elles tombent toutes sur le même voisin.",
      show: ['a', 'b', 'd', ...KEYS], state: owners('ddbbaaaaaaaa'),
      flow: [['k4', 'k5', 'k6', 'k7', 'k8', 'k9', 'k10', 'k11', 'a']],
      metrics: { 'Clés déplacées': '4 sur 12', 'Clés sur le plus chargé': ['8', 'bad'] } },
    { name: 'Chaque serveur à plusieurs endroits', text: "Remède : chaque serveur occupe <b>plusieurs positions</b> sur l'anneau (<i>virtual nodes</i>), ici deux. Les parts s'égalisent à 4 clés, et les voisins d'un serveur ne sont plus toujours le même.",
      show: ['a', 'b', 'd', 'a2', 'b2', 'd2', ...KEYS], state: owners('ddbbaabbddaa'),
      metrics: { 'Clés déplacées': '–', 'Clés sur le plus chargé': ['4', 'good'] } },
  ],
}
}
