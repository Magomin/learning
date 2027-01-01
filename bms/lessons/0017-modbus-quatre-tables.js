// The scene of the lesson. The four tables, their size and access, the function codes and the exception response follow the Modbus application protocol specification;
// the device (an air handling unit controller), its four points and their values are an invented example.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The master on top, the four tables in a row, each table's function codes under it.
{
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
const T = ['di', 'co', 'ir', 'hr'], ALL = ['m', ...T]
window.SCENE = {
  nodes: {
    m: { at: P(0, 0), kind: 'controller', color: 'blue' }, // named by a badge: a label would sit on the wires to the tables
    di: { at: P(-5.7, 6.2), kind: 'cell', size: 1.3, color: 'grey', text: '1 bit', label: 'Discrete Inputs' },
    co: { at: P(-1.9, 6.2), kind: 'cell', size: 1.3, color: 'yellow', text: '1 bit', label: 'Coils' },
    ir: { at: P(1.9, 6.2), kind: 'cell', size: 1.3, color: 'grey', text: '16 bits', label: 'Input Registers' },
    hr: { at: P(5.7, 6.2), kind: 'cell', size: 1.3, color: 'yellow', text: '16 bits', label: 'Holding Registers' },
    f02: { at: P(-5.7, 12), kind: 'cell', size: 0.85, color: 'blue', text: '02', label: 'lire' },
    f01: { at: P(-2.9, 12), kind: 'cell', size: 0.85, color: 'blue', text: '01', label: 'lire' },
    f05: { at: P(-0.9, 12), kind: 'cell', size: 0.85, color: 'green', text: '05', label: 'écrire' },
    f04: { at: P(1.9, 12), kind: 'cell', size: 0.85, color: 'blue', text: '04', label: 'lire' },
    f03: { at: P(4.7, 12), kind: 'cell', size: 0.85, color: 'blue', text: '03', label: 'lire' },
    f06: { at: P(6.7, 12), kind: 'cell', size: 0.85, color: 'green', text: '06', label: 'écrire' },
  },
  links: [['m', 'di', 'both'], ['m', 'co', 'both'], ['m', 'ir', 'both'], ['m', 'hr', 'both']],
  metrics: ['Table', 'Contenu', 'Function codes'],
  legend: { lecture: '#1d5fbf', 'écriture': '#2e7d32', refus: '#c4242a' },
  steps: [
    { name: 'Quatre points, où sont-ils ?', text: "La table du fabricant d'un régulateur de centrale d'air liste un défaut ventilateur, une commande de marche, une température mesurée et une consigne. Tu connais le code 03, qui lit des registres. Mais le 03 ne voit qu'une partie de l'appareil : un esclave Modbus range ses données dans <b>quatre tables</b>.",
      show: ['m'], badge: { m: 'maître : 03 ?' }, state: { m: 'hot' },
      metrics: { Table: '–', Contenu: '–', 'Function codes': '–' } },
    { name: 'Deux questions, quatre tables', text: "Deux questions trient tout : la donnée est-elle un seul <b>bit</b> ou un mot de <b>16 bits</b>, et le maître peut-il seulement la lire (en gris) ou aussi l'écrire (en jaune) ? Deux réponses fois deux réponses : quatre tables.",
      show: ALL, badge: { m: 'maître' },
      metrics: { Table: 'les quatre' } },
    { name: 'Discrete Inputs', text: "Un bit, en lecture seule : ce que l'appareil constate en tout ou rien, ici le contact de défaut du ventilateur. Le code fonction <b>02</b> (<i>Read Discrete Inputs</i>) lit cette table, et aucun code n'y écrit.",
      show: [...ALL, 'f02'], state: { di: 'on', f02: 'on' }, badge: { m: 'maître', di: 'défaut ventilateur : 0' },
      flow: [{ path: ['di', 'm'], kind: 'lecture' }],
      metrics: { Table: 'Discrete Inputs', Contenu: '1 bit · lire seul', 'Function codes': '02' } },
    { name: 'Coils', text: "Un bit aussi, mais que le maître peut écrire : une commande tout ou rien, ici la marche du ventilateur. <b>01</b> lit des coils, <b>05</b> en écrit un seul (FF 00 pour ON, 00 00 pour OFF) et 15 en écrit plusieurs d'un coup.",
      show: [...ALL, 'f02', 'f01', 'f05'], state: { co: 'on', f01: 'on', f05: 'on' }, badge: { m: 'maître', co: 'marche : ON' },
      flow: [{ path: ['m', 'co'], kind: 'écriture' }],
      metrics: { Table: 'Coils', Contenu: '1 bit · lire, écrire', 'Function codes': '01 · 05 · 15' } },
    { name: 'Input Registers', text: "Un mot de 16 bits, en lecture seule : une mesure, ici la température de soufflage. Le code <b>04</b> (<i>Read Input Registers</i>) la lit. Comme pour les Discrete Inputs, rien ne permet d'y écrire.",
      show: [...ALL, 'f02', 'f01', 'f05', 'f04'], state: { ir: 'on', f04: 'on' }, badge: { m: 'maître', ir: 'soufflage : 215' },
      flow: [{ path: ['ir', 'm'], kind: 'lecture' }],
      metrics: { Table: 'Input Registers', Contenu: '16 bits · lire seul', 'Function codes': '04' } },
    { name: 'Holding Registers', text: "Un mot de 16 bits que le maître peut écrire : un réglage, ici la consigne. C'est la table de la leçon précédente : <b>03</b> lit, <b>06</b> écrit un registre, 16 en écrit plusieurs.",
      show: [...ALL, 'f02', 'f01', 'f05', 'f04', 'f03', 'f06'], state: { hr: 'on', f03: 'on', f06: 'on' }, badge: { m: 'maître', hr: 'consigne : 220' },
      flow: [{ path: ['m', 'hr'], kind: 'écriture' }],
      metrics: { Table: 'Holding Registers', Contenu: '16 bits · lire, écrire', 'Function codes': '03 · 06 · 16' } },
    { name: 'Même numéro, autre case', text: "Chaque table a sa propre numérotation, qui part de 0 dans le message. L'adresse 0 existe donc quatre fois. C'est le code fonction qui choisit la table : 04 à l'adresse 0 rend la mesure, 03 à la même adresse rend la consigne.",
      show: [...ALL, 'f02', 'f01', 'f05', 'f04', 'f03', 'f06'], state: { ir: 'on', hr: 'on', f04: 'on', f03: 'on' }, badge: { m: 'adresse 0 ?', ir: '04 → 215', hr: '03 → 220' },
      flow: [{ path: ['ir', 'm'], kind: 'lecture' }, { path: ['hr', 'm'], kind: 'lecture' }],
      metrics: { Table: 'selon le code', Contenu: 'adresse 0', 'Function codes': '04 ou 03' } },
    { name: "L'esclave refuse", text: "Le maître demande avec 04 une adresse que cette table ne contient pas. L'esclave répond quand même, par une <b>exception</b> : le code fonction augmenté de 80 en hexadécimal (04 devient 84), puis le code 02, <i>Illegal Data Address</i>. Ce n'est pas une panne du bus : la question vise la mauvaise case.",
      show: [...ALL, 'f02', 'f01', 'f05', 'f04', 'f03', 'f06'], state: { ir: 'hot', m: 'hot', f04: 'hot' }, badge: { m: 'reçu : 84 02', ir: 'adresse inconnue' },
      flow: [{ path: ['ir', 'm'], kind: 'refus' }],
      metrics: { Table: 'Input Registers', Contenu: ['exception 02', 'bad'], 'Function codes': '04 → 84' } },
  ],
}
}
