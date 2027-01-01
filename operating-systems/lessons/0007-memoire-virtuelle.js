// The scene of the lesson: the example of OSTEP, chapter 18. A 64-byte address space in 4 pages of 16 bytes, a 128-byte physical memory in 8 frames,
// pages 0 to 3 placed in frames 3, 7, 5 and 2, and the virtual address 21 translated to the physical address 117.
// P(u, v, z) places a node by its position on screen: u to the right, v downward, z up. Back row: the frames. Middle: the page table. Front: the address space.
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (u, v, z = 0) => [(v + u) / 2, (v - u) / 2, z]
const FRAME_OF = [3, 7, 5, 2], COLOR = ['blue', 'green', 'yellow', 'red'], RANGE = ['0 à 15', '16 à 31', '32 à 47', '48 à 63']
const nodes = {}
for (let i = 0; i < 8; i++) nodes['f' + i] = { at: P((i - 3.5) * 1.9, 0), kind: 'cell', size: 0.85, color: 'grey', text: String(i), label: i === 0 ? 'frame 0' : i === 7 ? 'frame 7' : '' }
FRAME_OF.forEach((frame, i) => {
  nodes['q' + i] = { at: P((frame - 3.5) * 1.9, 0, 0.51), kind: 'cell', size: 0.85, color: COLOR[i], text: String(i) }
  nodes['t' + i] = { at: P((i - 1.5) * 1.9, 5), kind: 'cell', size: 0.85, text: String(frame), label: 'page ' + i }
  nodes['p' + i] = { at: P((i - 1.5) * 1.9, 11.5), kind: 'cell', size: 0.85, color: COLOR[i], text: String(i), label: RANGE[i] }
})
const F = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 'f' + i), PAGES = ['p0', 'p1', 'p2', 'p3'], PLACED = ['q0', 'q1', 'q2', 'q3']
const FREE = { f0: 'OS', f1: 'libre', f4: 'libre', f6: 'libre' }
window.SCENE = {
  nodes,
  metrics: ['Adresse virtuelle', 'Page et offset', 'Adresse physique'],
  legend: { 'traduction': '#1d5fbf' },
  steps: [
    { name: 'Une mémoire à soi, en apparence', text: "Le programme voit 64 octets de mémoire, numérotés de 0 à 63, comme s'il était seul : c'est son <b>address space</b>. La machine, elle, a 128 octets de mémoire physique, à partager avec l'OS et les autres programmes. Où mettre ces 64 octets ?",
      show: [...F, ...PAGES], state: { f0: 'off' }, badge: { f0: 'OS' },
      metrics: { 'Adresse virtuelle': '–', 'Page et offset': '–', 'Adresse physique': '–' } },
    { name: 'Découper en pages', text: "L'address space est coupé en 4 <b>pages</b> de 16 octets. La mémoire physique est coupée en cases de la même taille, les <i>frames</i> : 8 ici. N'importe quelle page tient dans n'importe quel frame.",
      show: [...F, ...PAGES], state: { f0: 'off' }, badge: { f0: 'OS' } },
    { name: 'Chaque page dans un frame libre', text: "L'OS a rangé la page 0 dans le frame 3, la page 1 dans le 7, la page 2 dans le 5, la page 3 dans le 2. Ni dans l'ordre, ni côte à côte : il prend les frames libres là où ils sont.",
      show: [...F, ...PAGES, ...PLACED], state: { f0: 'off' }, badge: FREE },
    { name: 'La page table', text: "Pour s'y retrouver, l'OS tient une <b>page table</b> par process : une ligne par page, qui donne le numéro du frame où elle se trouve. Page 0 → 3, page 1 → 7, page 2 → 5, page 3 → 2.",
      state: { f0: 'off', t0: 'on', t1: 'on', t2: 'on', t3: 'on' }, badge: FREE },
    { name: "Le programme lit l'adresse 21", text: "21 est une adresse <b>virtuelle</b>. On la coupe en deux : 21 = 1 × 16 + 5. C'est donc la page 1, et dans cette page l'octet numéro 5 (l'<i>offset</i>).",
      state: { f0: 'off', p1: 'on' }, badge: { p1: 'adresse 21' },
      metrics: { 'Adresse virtuelle': '21', 'Page et offset': 'page 1, offset 5' } },
    { name: 'La table donne le frame', text: "La ligne de la page 1 dit : frame 7. Le matériel fait cette lecture à chaque accès mémoire, sans que le programme le sache.",
      state: { f0: 'off', p1: 'on', t1: 'on' }, badge: { p1: 'adresse 21', t1: 'frame 7' }, flow: [{ path: ['p1', 't1', 'f7'], kind: 'traduction' }] },
    { name: 'Adresse physique : 117', text: "Le frame 7 commence à l'octet 7 × 16 = 112. L'offset ne change pas : 112 + 5 = 117. C'est là que se trouve réellement l'octet que le programme appelle 21.",
      state: { f0: 'off', p1: 'on', t1: 'on', q1: 'ok' }, badge: { p1: 'adresse 21', q1: '117' },
      metrics: { 'Adresse physique': ['117', 'good'] } },
    { name: 'Un autre process, une autre table', text: "Un second process a lui aussi une adresse 21, mais sa propre page table, qui pointe vers d'autres frames. Aucune adresse qu'il peut écrire ne mène aux frames 2, 3, 5 ou 7 : chacun est isolé des autres.",
      state: { f0: 'off', q0: 'ok', q1: 'ok', q2: 'ok', q3: 'ok', f1: 'on', f4: 'on', f6: 'on' }, badge: { f0: 'OS', f1: 'libre', f4: 'libre', f6: 'libre' },
      metrics: { 'Adresse virtuelle': '–', 'Page et offset': '–', 'Adresse physique': '–' } },
  ],
}
}
