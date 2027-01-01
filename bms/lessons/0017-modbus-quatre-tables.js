// The scene of the lesson. The four tables, their size and access, the function codes and the exception response follow the Modbus application protocol specification;
// the device (an air handling unit controller), its four points and their values are an invented example.
// Q(px, py) places a node by its position on screen, in pixels of the drawing. The master and the slave on top, joined by the bus.
// Under the slave, what it holds: first the manufacturer's list of four points (step 1), then its four tables as one table,
// a column per access and a block of rows per size, with the function codes that read and write each table under its name.
{
const Q = (px, py) => [(py / 22 + px / 38.1) / 2, (py / 22 - px / 38.1) / 2]
// the tables with the codes of the first n of them written, in the order the lesson meets them: Discrete Inputs, Coils, Input Registers, Holding Registers
const tables = (n) => [
  ['', 'lire seul', 'lire, écrire'],
  ['1 bit', 'Discrete Inputs', 'Coils'],
  ['lit', n > 0 ? '02' : '', n > 1 ? '01' : ''],
  ['écrit', n > 0 ? 'aucun' : '', n > 1 ? '05 · 15' : ''],
  ['16 bits', 'Input Registers', 'Holding Registers'],
  ['lit', n > 2 ? '04' : '', n > 3 ? '03' : ''],
  ['écrit', n > 2 ? 'aucun' : '', n > 3 ? '06 · 16' : ''],
]
const ALL = ['m', 'sl', 'tab']
window.SCENE = {
  nodes: {
    m: { at: Q(-110, 0), kind: 'controller', color: 'blue', label: 'Maître' },
    sl: { at: Q(110, 0), kind: 'controller', color: 'green', label: 'Esclave' },
    pts: { at: Q(0, 260), kind: 'matrix', cw: 210, rows: [['défaut ventilateur'], ['commande de marche'], ['température mesurée'], ['consigne']], label: "Table du fabricant de l'esclave" },
    tab: { at: Q(0, 320), kind: 'matrix', cw: 152, rows: tables(4), label: "Les quatre tables de l'esclave" },
  },
  links: [['m', 'sl', 'both']],
  metrics: ['Table', 'Contenu', 'Codes fonction'],
  legend: { lecture: '#1d5fbf', 'écriture': '#2e7d32', refus: '#c4242a' },
  steps: [
    { name: 'Quatre points, où sont-ils ?', text: "La table du fabricant d'un régulateur de centrale d'air liste un défaut ventilateur, une commande de marche, une température mesurée et une consigne. Tu connais le code 03, qui lit des registres. Mais le 03 ne voit qu'une partie de l'appareil : un esclave Modbus range ses données dans <b>quatre tables</b>.",
      show: ['m', 'sl', 'pts'], badge: { m: '03 ?' }, state: { m: 'hot' },
      metrics: { Table: '–', Contenu: '–', 'Codes fonction': '–' } },
    { name: 'Deux questions, quatre tables', text: "Deux questions trient tout : la donnée est-elle un seul <b>bit</b> ou un mot de <b>16 bits</b>, et le maître peut-il seulement la lire ou aussi l'écrire ? Deux réponses fois deux réponses : quatre tables, rangées ici en deux colonnes et deux étages.",
      show: ALL, rows: { tab: tables(0) },
      metrics: { Table: 'les quatre' } },
    { name: 'Discrete Inputs', text: "Un bit, en lecture seule : ce que l'appareil constate en tout ou rien, ici le contact de défaut du ventilateur. Le code fonction <b>02</b> (<i>Read Discrete Inputs</i>) lit cette table, et aucun code n'y écrit.",
      show: ALL, badge: { m: '02', sl: 'défaut ventilateur : 0' }, rows: { tab: tables(1) }, cells: { tab: { '1,1': 'on', '2,1': 'on', '3,1': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lecture' }],
      metrics: { Table: 'Discrete Inputs', Contenu: '1 bit · lire seul', 'Codes fonction': '02' } },
    { name: 'Coils', text: "Un bit aussi, mais que le maître peut écrire : une commande tout ou rien, ici la marche du ventilateur. <b>01</b> lit des coils, <b>05</b> en écrit un seul (FF 00 pour ON, 00 00 pour OFF) et 15 en écrit plusieurs d'un coup.",
      show: ALL, badge: { m: '05', sl: 'marche : ON' }, rows: { tab: tables(2) }, cells: { tab: { '1,2': 'on', '2,2': 'on', '3,2': 'on' } },
      flow: [{ path: ['m', 'sl'], kind: 'écriture' }],
      metrics: { Table: 'Coils', Contenu: '1 bit · lire, écrire', 'Codes fonction': '01 · 05 · 15' } },
    { name: 'Input Registers', text: "Un mot de 16 bits, en lecture seule : une mesure, ici la température de soufflage. Le code <b>04</b> (<i>Read Input Registers</i>) la lit. Comme pour les Discrete Inputs, rien ne permet d'y écrire.",
      show: ALL, badge: { m: '04', sl: 'soufflage : 215' }, rows: { tab: tables(3) }, cells: { tab: { '4,1': 'on', '5,1': 'on', '6,1': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lecture' }],
      metrics: { Table: 'Input Registers', Contenu: '16 bits · lire seul', 'Codes fonction': '04' } },
    { name: 'Holding Registers', text: "Un mot de 16 bits que le maître peut écrire : un réglage, ici la consigne. C'est la table de la leçon précédente : <b>03</b> lit, <b>06</b> écrit un registre, 16 en écrit plusieurs.",
      show: ALL, badge: { m: '06', sl: 'consigne : 220' }, cells: { tab: { '4,2': 'on', '5,2': 'on', '6,2': 'on' } },
      flow: [{ path: ['m', 'sl'], kind: 'écriture' }],
      metrics: { Table: 'Holding Registers', Contenu: '16 bits · lire, écrire', 'Codes fonction': '03 · 06 · 16' } },
    { name: 'Même numéro, autre case', text: "Chaque table a sa propre numérotation, qui part de 0 dans le message. L'adresse 0 existe donc quatre fois. C'est le code fonction qui choisit la table : 04 à l'adresse 0 rend la mesure, 03 à la même adresse rend la consigne.",
      show: ALL, badge: { m: 'adresse 0 ?', sl: '04 → 215 · 03 → 220' }, cells: { tab: { '4,1': 'on', '5,1': 'on', '4,2': 'on', '5,2': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lecture' }],
      metrics: { Table: 'selon le code', Contenu: 'adresse 0', 'Codes fonction': '04 ou 03' } },
    { name: "L'esclave refuse", text: "Le maître demande avec 04 une adresse que cette table ne contient pas. L'esclave répond quand même, par une <b>exception</b> : le code fonction augmenté de 80 en hexadécimal (04 devient 84), puis le code 02, <i>Illegal Data Address</i>. Ce n'est pas une panne du bus : la question vise la mauvaise case.",
      show: ALL, state: { m: 'hot' }, badge: { m: 'reçu : 84 02', sl: 'adresse inconnue' }, cells: { tab: { '4,1': 'hot', '5,1': 'hot' } },
      flow: [{ path: ['sl', 'm'], kind: 'refus' }],
      metrics: { Table: 'Input Registers', Contenu: ['exception 02', 'bad'], 'Codes fonction': '04 → 84' } },
  ],
}
}
