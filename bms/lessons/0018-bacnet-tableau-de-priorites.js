// The scene of the lesson. The 16 priority levels, their names (1, 2, 5, 6, 8), the default level 16, NULL and Relinquish_Default
// are those a public manufacturer's BACnet guide gives; the damper, the three writers and their values are an invented example.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. Slots 1 to 8 in a first row, 9 to 16 in a second, the output under them.
{
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
const NAMED = { 1: 'red', 2: 'red', 5: 'yellow', 6: 'yellow', 8: 'blue' }
const nodes = {}, SLOTS = []
for (let n = 1; n <= 16; n++) {
  nodes['s' + n] = { at: P(((n - 1) % 8 - 3.5) * 2.1, n <= 8 ? 0 : 6.5), kind: 'cell', size: 0.9, color: NAMED[n] || 'white', text: String(n) }
  SLOTS.push('s' + n)
}
nodes.rd = { at: P(-3.5, 14), kind: 'cell', size: 1.2, color: 'grey', text: '0 %', label: 'Relinquish_Default' }
nodes.pv = { at: P(3.5, 14), kind: 'damper', size: 0.8, color: 'green', label: 'AO 1 · Present_Value' }
const ARRAY = [...SLOTS, 'pv'], ALL = [...SLOTS, 'rd', 'pv']
window.SCENE = {
  nodes,
  metrics: ['Case qui gagne', 'Present_Value', 'Cases occupées'],
  legend: { 'valeur retenue': '#2e7d32' },
  steps: [
    { name: 'Trois mains sur un registre', text: "Un registre d'air neuf est commandé par un objet Analog Output : le programme horaire veut 60 %, l'opérateur veut le forcer à 100 % pour un essai, la sécurité incendie veut 0 %. Si la dernière écriture gagne, l'horaire efface le forçage de l'opérateur à son prochain passage.",
      show: ['pv'], at: { pv: P(0, 7) }, state: { pv: 'hot' }, badge: { pv: '60 % ? 100 % ? 0 % ?' },
      metrics: { 'Case qui gagne': '–', 'Present_Value': ['?', 'bad'], 'Cases occupées': '–' } },
    { name: 'Seize cases', text: "BACnet ne garde pas une seule valeur commandée, mais un tableau de <b>16 cases</b>, le <i>priority array</i>. La case 1 est la plus prioritaire, la 16 la moins prioritaire. Une case vide vaut <b>NULL</b> : personne ne commande à ce niveau.",
      show: ARRAY, badge: { s1: 'la plus forte', s16: 'la plus faible' },
      metrics: { 'Present_Value': '–', 'Cases occupées': '0' } },
    { name: 'Tout est vide', text: "Quand les 16 cases sont à NULL, la sortie prend la valeur de la propriété <b>Relinquish_Default</b> : la position de repos choisie à la mise en service. Ici 0 %, registre fermé.",
      show: ALL, state: { rd: 'ok', pv: 'ok' }, badge: { pv: '0 %' },
      flow: [{ path: ['rd', 'pv'], kind: 'valeur retenue' }],
      metrics: { 'Case qui gagne': 'aucune', 'Present_Value': '0 %' } },
    { name: "L'horaire écrit", text: "Le programme horaire écrit 60 % avec le service WriteProperty, sans préciser de priorité. Dans ce cas c'est la case <b>16</b> qui reçoit la valeur. C'est la seule case occupée, donc elle gagne.",
      show: ALL, state: { s16: 'ok', pv: 'ok' }, badge: { s16: 'horaire : 60 %', pv: '60 %' },
      flow: [{ path: ['s16', 'pv'], kind: 'valeur retenue' }],
      metrics: { 'Case qui gagne': '16', 'Present_Value': '60 %', 'Cases occupées': '1' } },
    { name: "L'opérateur force", text: "L'opérateur écrit 100 % en priorité <b>8</b>, le niveau <i>Manual Operator</i>. La règle tient en une ligne : la sortie suit la case occupée la plus prioritaire. La case 16 garde son 60 %, mais il ne compte plus.",
      show: ALL, state: { s8: 'ok', s16: 'on', pv: 'ok' }, badge: { s8: 'opérateur : 100 %', s16: '60 %', pv: '100 %' },
      flow: [{ path: ['s8', 'pv'], kind: 'valeur retenue' }],
      metrics: { 'Case qui gagne': '8', 'Present_Value': '100 %', 'Cases occupées': '2' } },
    { name: "L'horaire réécrit", text: "Le soir, l'horaire écrit 30 % dans sa case 16. La valeur est bien enregistrée, mais la case 8 est toujours occupée : le registre reste à 100 %. Le forçage de l'opérateur n'est pas effacé.",
      show: ALL, state: { s8: 'ok', s16: 'on', pv: 'ok' }, badge: { s8: '100 %', s16: 'horaire : 30 %', pv: '100 %' },
      flow: [{ path: ['s8', 'pv'], kind: 'valeur retenue' }] },
    { name: 'La sécurité passe devant', text: "Alarme incendie : l'automatisme de sécurité écrit 0 % en priorité <b>2</b>, <i>Automatic Life-Safety</i>. La case 2 est au-dessus de la 8 : le registre se ferme, quoi qu'aient demandé l'opérateur et l'horaire.",
      show: ALL, state: { s2: 'ok', s8: 'on', s16: 'on', pv: 'ok' }, badge: { s2: 'sécurité : 0 %', s8: '100 %', s16: '30 %', pv: '0 %' },
      flow: [{ path: ['s2', 'pv'], kind: 'valeur retenue' }],
      metrics: { 'Case qui gagne': '2', 'Present_Value': '0 %', 'Cases occupées': '3' } },
    { name: 'La sécurité rend la main', text: "L'alarme est levée. La sécurité n'écrit pas une nouvelle valeur : elle écrit <b>NULL</b> dans la case 2, ce qui la vide. La case occupée la plus prioritaire redevient la 8, et le registre revient à 100 %.",
      show: ALL, state: { s8: 'ok', s16: 'on', pv: 'ok' }, badge: { s2: 'NULL', s8: '100 %', s16: '30 %', pv: '100 %' },
      flow: [{ path: ['s8', 'pv'], kind: 'valeur retenue' }],
      metrics: { 'Case qui gagne': '8', 'Present_Value': '100 %', 'Cases occupées': '2' } },
    { name: "L'oubli classique", text: "L'essai est fini. Si l'opérateur écrit 30 % en priorité 8, la case reste occupée et l'horaire ne reprend jamais la main. Il doit écrire NULL en 8, rendre la main (<i>relinquish</i>) : alors la case 16 gagne, et le registre suit de nouveau l'horaire.",
      show: ALL, state: { s16: 'ok', pv: 'ok' }, badge: { s8: 'NULL', s16: 'horaire : 30 %', pv: '30 %' },
      flow: [{ path: ['s16', 'pv'], kind: 'valeur retenue' }],
      metrics: { 'Case qui gagne': '16', 'Present_Value': '30 %', 'Cases occupées': '1' } },
  ],
}
}
