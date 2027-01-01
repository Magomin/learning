// The scene of the lesson: the example of OSTEP, chapter 18. A 64-byte address space in 4 pages of 16 bytes, a 128-byte physical memory in 8 frames,
// pages 0 to 3 placed in frames 3, 7, 5 and 2, and the virtual address 21 translated to the physical address 117.
// The picture: three tables. Top: the physical memory, one cell per frame (« frame : what it holds »), folded in two rows of 4. Middle: the page table. Bottom: the address space, one column per page.
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const frames = (free) => [['0 : OS', '1' + free, '2 : page 3', '3 : page 0'], ['4' + free, '5 : page 2', '6' + free, '7 : page 1']]
const CUT = [['0 : OS', 1, 2, 3], [4, 5, 6, 7]], PLACED = frames(' : libre'), OURS = { '0,2': 'ok', '0,3': 'ok', '1,1': 'ok', '1,3': 'ok' }
const MEMORY = ['phys', 'space']
window.SCENE = {
  nodes: {
    phys: { at: P(0, 0), kind: 'matrix', cw: 92, rows: PLACED, label: 'Mémoire physique : 8 frames' },
    table: { at: P(0, 5.7), kind: 'matrix', cw: 64, rows: [['page', 'frame'], [0, 3], [1, 7], [2, 5], [3, 2]], label: 'page table' },
    space: { at: P(0, 9.2), kind: 'matrix', cw: 76, rows: [['page 0', 'page 1', 'page 2', 'page 3'], ['0 à 15', '16 à 31', '32 à 47', '48 à 63']], label: 'Address space : 4 pages' },
  },
  metrics: ['Adresse virtuelle', 'Page et offset', 'Adresse physique'],
  legend: { 'traduction': '#1d5fbf' },
  steps: [
    { name: 'Une mémoire à soi, en apparence', text: "Le programme voit 64 octets de mémoire, numérotés de 0 à 63, comme s'il était seul : c'est son <b>address space</b>. La machine, elle, a 128 octets de mémoire physique, à partager avec l'OS et les autres programmes. Où mettre ces 64 octets ?",
      show: MEMORY, rows: { phys: [['128 octets : 0 à 127']], space: [['64 octets : 0 à 63']] },
      metrics: { 'Adresse virtuelle': '–', 'Page et offset': '–', 'Adresse physique': '–' } },
    { name: 'Découper en pages', text: "L'address space est coupé en 4 <b>pages</b> de 16 octets. La mémoire physique est coupée en cases de la même taille, les <i>frames</i> : 8 ici. N'importe quelle page tient dans n'importe quel frame.",
      show: MEMORY, rows: { phys: CUT } },
    { name: 'Chaque page dans un frame libre', text: "L'OS a rangé la page 0 dans le frame 3, la page 1 dans le 7, la page 2 dans le 5, la page 3 dans le 2. Ni dans l'ordre, ni côte à côte : il prend les frames libres là où ils sont.",
      show: MEMORY, cells: { phys: OURS } },
    { name: 'La page table', text: "Pour s'y retrouver, l'OS tient une <b>page table</b> par process : une ligne par page, qui donne le numéro du frame où elle se trouve. Page 0 → 3, page 1 → 7, page 2 → 5, page 3 → 2.",
      cells: { table: { '1,*': 'on', '2,*': 'on', '3,*': 'on', '4,*': 'on' } } },
    { name: "Le programme lit l'adresse 21", text: "21 est une adresse <b>virtuelle</b>. On la coupe en deux : 21 = 1 × 16 + 5. C'est donc la page 1, et dans cette page l'octet numéro 5 (l'<i>offset</i>).",
      cells: { space: { '*,1': 'on' } }, badge: { space: 'adresse 21' },
      metrics: { 'Adresse virtuelle': '21', 'Page et offset': 'page 1, offset 5' } },
    { name: 'La table donne le frame', text: "La ligne de la page 1 dit : frame 7. Le matériel fait cette lecture à chaque accès mémoire, sans que le programme le sache.",
      cells: { space: { '*,1': 'on' }, table: { '2,*': 'on' }, phys: { '1,3': 'on' } }, badge: { space: 'adresse 21', table: 'page 1 → frame 7' }, flow: [{ path: ['space', 'table', 'phys'], kind: 'traduction' }] },
    { name: 'Adresse physique : 117', text: "Le frame 7 commence à l'octet 7 × 16 = 112. L'offset ne change pas : 112 + 5 = 117. C'est là que se trouve réellement l'octet que le programme appelle 21.",
      cells: { space: { '*,1': 'on' }, table: { '2,*': 'on' }, phys: { '1,3': 'ok' } }, badge: { space: 'adresse 21', phys: 'octet 117, dans le frame 7' },
      metrics: { 'Adresse physique': ['117', 'good'] } },
    { name: 'Un autre process, une autre table', text: "Un second process a lui aussi une adresse 21, mais sa propre page table, qui pointe vers d'autres frames. Aucune adresse qu'il peut écrire ne mène aux frames 2, 3, 5 ou 7 : chacun est isolé des autres.",
      rows: { phys: frames(' : autre') }, cells: { phys: { ...OURS, '0,1': 'on', '1,0': 'on', '1,2': 'on' } },
      metrics: { 'Adresse virtuelle': '–', 'Page et offset': '–', 'Adresse physique': '–' } },
  ],
}
}
