// The scene of the lesson. The 16 priority levels, their names (1, 2, 5, 6, 8), the default level 16, NULL and Relinquish_Default
// are those a public manufacturer's BACnet guide gives; the damper, the three writers and their values are an invented example.
// Q(px, py) places a node by its position on screen, in pixels of the drawing. The priority array is a table of 16 rows under a header (level, value, who wrote it);
// a row is tinted by its state only: ok = the row that wins, on = occupied but beaten. Only the link of what feeds the output is kept (the array, or Relinquish_Default). The three writers of step 1 stand where the table comes next.
{
const Q = (px, py) => [(py / 22 + px / 38.1) / 2, (py / 22 - px / 38.1) / 2]
// the table with the rows that are written: { level: [value, writer] }
const table = (written = {}, notes = {}) => [['niveau', 'valeur', 'écrit par'], ...Array.from({ length: 16 }, (_, i) => [String(i + 1), ...(written[i + 1] || ['NULL', notes[i + 1] || ''])])]
const WRITERS = ['sec', 'op', 'hor'], ARRAY = ['pa', 'pv'], ALL = ['pa', 'rd', 'pv']
window.SCENE = {
  nodes: {
    sec: { at: Q(0, -400), kind: 'panel', color: 'red', size: 0.9, label: 'Sécurité incendie' },
    op: { at: Q(0, -235), kind: 'person', color: 'blue', label: 'Opérateur' },
    hor: { at: Q(0, -55), kind: 'controller', color: 'yellow', size: 0.9, label: 'Programme horaire' },
    pa: { at: Q(0, 0), kind: 'matrix', cw: 84, rows: table() },
    pv: { at: Q(233, -265), kind: 'damper', color: 'grey', label: 'Present_Value' },
    rd: { at: Q(233, -60), kind: 'matrix', cw: 70, rows: [['0 %']], label: 'Relinquish_Default' },
  },
  links: [['sec', 'pv'], ['op', 'pv'], ['hor', 'pv'], ['pa', 'pv'], ['rd', 'pv']],
  metrics: ['Case qui gagne', 'Present_Value', 'Cases occupées'],
  legend: { 'case qui gagne': '#8fd6a3', 'occupée, mais battue': '#9dbfee' },
  steps: [
    { name: 'Trois mains sur un registre', text: "Un registre d'air neuf est commandé par un objet Analog Output : le programme horaire veut 60 %, l'opérateur veut le forcer à 100 % pour un essai, la sécurité incendie veut 0 %. Si la dernière écriture gagne, l'horaire efface le forçage de l'opérateur à son prochain passage.",
      show: [...WRITERS, 'pv'], state: { pv: 'hot' }, badge: { sec: '0 %', op: '100 %', hor: '60 %', pv: '?' },
      metrics: { 'Case qui gagne': '–', 'Present_Value': ['?', 'bad'], 'Cases occupées': '–' } },
    { name: 'Seize cases', text: "BACnet ne garde pas une seule valeur commandée, mais un tableau de <b>16 cases</b>, le <i>priority array</i>. La case 1 est la plus prioritaire, la 16 la moins prioritaire. Une case vide vaut <b>NULL</b> : personne ne commande à ce niveau.",
      show: ARRAY, rows: { pa: table({}, { 1: '↑ forte', 16: '↓ faible' }) },
      metrics: { 'Present_Value': '–', 'Cases occupées': '0' } },
    { name: 'Tout est vide', text: "Quand les 16 cases sont à NULL, la sortie prend la valeur de la propriété <b>Relinquish_Default</b> : la position de repos choisie à la mise en service. Ici 0 %, registre fermé.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '0 %' }, cells: { rd: { '0,0': 'ok' } }, cut: ['pa>pv'],
      metrics: { 'Case qui gagne': 'aucune', 'Present_Value': '0 %' } },
    { name: "L'horaire écrit", text: "Le programme horaire écrit 60 % avec le service WriteProperty, sans préciser de priorité. Dans ce cas c'est la case <b>16</b> qui reçoit la valeur. C'est la seule case occupée, donc elle gagne.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '60 %' }, rows: { pa: table({ 16: ['60 %', 'horaire'] }) }, cells: { pa: { '16,*': 'ok' } }, cut: ['rd>pv'],
      metrics: { 'Case qui gagne': '16', 'Present_Value': '60 %', 'Cases occupées': '1' } },
    { name: "L'opérateur force", text: "L'opérateur écrit 100 % en priorité <b>8</b>, le niveau <i>Manual Operator</i>. La règle tient en une ligne : la sortie suit la case occupée la plus prioritaire. La case 16 garde son 60 %, mais il ne compte plus.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 8: ['100 %', 'opérateur'], 16: ['60 %', 'horaire'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Case qui gagne': '8', 'Present_Value': '100 %', 'Cases occupées': '2' } },
    { name: "L'horaire réécrit", text: "Le soir, l'horaire écrit 30 % dans sa case 16. La valeur est bien enregistrée, mais la case 8 est toujours occupée : le registre reste à 100 %. Le forçage de l'opérateur n'est pas effacé.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 8: ['100 %', 'opérateur'], 16: ['30 %', 'horaire'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'] },
    { name: 'La sécurité passe devant', text: "Alarme incendie : l'automatisme de sécurité écrit 0 % en priorité <b>2</b>, <i>Automatic Life-Safety</i>. La case 2 est au-dessus de la 8 : le registre se ferme, quoi qu'aient demandé l'opérateur et l'horaire.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '0 %' }, rows: { pa: table({ 2: ['0 %', 'sécurité'], 8: ['100 %', 'opérateur'], 16: ['30 %', 'horaire'] }) }, cells: { pa: { '2,*': 'ok', '8,*': 'on', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Case qui gagne': '2', 'Present_Value': '0 %', 'Cases occupées': '3' } },
    { name: 'La sécurité rend la main', text: "L'alarme est levée. La sécurité n'écrit pas une nouvelle valeur : elle écrit <b>NULL</b> dans la case 2, ce qui la vide. La case occupée la plus prioritaire redevient la 8, et le registre revient à 100 %.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 2: ['NULL', 'sécurité'], 8: ['100 %', 'opérateur'], 16: ['30 %', 'horaire'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Case qui gagne': '8', 'Present_Value': '100 %', 'Cases occupées': '2' } },
    { name: "L'oubli classique", text: "L'essai est fini. Si l'opérateur écrit 30 % en priorité 8, la case reste occupée et l'horaire ne reprend jamais la main. Il doit écrire NULL en 8, rendre la main (<i>relinquish</i>) : alors la case 16 gagne, et le registre suit de nouveau l'horaire.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '30 %' }, rows: { pa: table({ 8: ['NULL', 'opérateur'], 16: ['30 %', 'horaire'] }) }, cells: { pa: { '16,*': 'ok' } }, cut: ['rd>pv'],
      metrics: { 'Case qui gagne': '16', 'Present_Value': '30 %', 'Cases occupées': '1' } },
  ],
}
}
