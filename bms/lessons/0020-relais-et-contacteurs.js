// The scene of the lesson: a controller's digital output drives a relay, whose contact drives a contactor, which feeds a fan motor;
// an auxiliary contact reports back to a digital input, and a thermal overload drops the contactor.
// The mechanism follows Kuphaldt, Lessons In Electric Circuits (relays, contactors, motor control); the voltages (24 V, 230 V, 400 V) are an invented example.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The command chain along the top row; the power goes down the right side to the corner c, then to the motor;
// the feedback goes from the contactor through the auxiliary contact back to the controller's input. The thermal overload stands on the power line, at c; its link to the contactor is the contact in series with the coil.
{
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
const CMD = ['do', 'rel', 'km', 'c', 'mot'], ALL = [...CMD, 'ol', 'aux', 'di']
window.SCENE = {
  nodes: {
    do: { at: P(0, 0), kind: 'controller', color: 'blue', size: 0.9, label: 'Sortie DO' },
    rel: { at: P(3.5, 0), kind: 'relay', color: 'yellow', size: 0.9, label: 'Relais' },
    km: { at: P(7, 0), kind: 'contactor', color: 'yellow', size: 1.1, label: 'Contacteur' },
    c: { at: P(7, 11), kind: 'cell', size: 0.25, color: 'grey' },
    ol: { at: P(7, 11), kind: 'relay', size: 0.8, color: 'grey', label: 'Relais thermique' },
    mot: { at: P(3.5, 11), kind: 'motor', size: 1.1, color: 'grey', label: 'Moteur' },
    aux: { at: P(4.2, 4.4), kind: 'relay', size: 0.6, color: 'grey', label: 'Auxiliaire' },
    di: { at: P(0, 11), kind: 'controller', color: 'blue', size: 0.9, label: 'Entrée DI' },
  },
  links: [['do', 'rel'], ['rel', 'km'], ['km', 'c'], ['c', 'mot'], ['km', 'aux'], ['aux', 'di'], ['ol', 'km']],
  metrics: ['Sortie DO', 'Contacteur', 'Moteur', 'Retour DI'],
  legend: { '24 V': '#1d5fbf', '230 V': '#b7791f', '400 V': '#c4242a', 'retour de marche': '#2e7d32' },
  steps: [
    { name: 'Une sortie trop faible', text: "L'automate décide de démarrer le ventilateur : sa sortie DO passe à 1. Mais cette sortie ne fournit qu'un petit courant en 24 V, alors que le moteur demande du 400 V triphasé sous plusieurs ampères : impossible de les brancher l'un sur l'autre.",
      show: ['do', 'mot'], state: { do: 'on', mot: 'hot' }, badge: { do: '24 V, petit courant', mot: '400 V triphasé' },
      metrics: { 'Sortie DO': '1', Contacteur: '–', Moteur: ['arrêté', 'bad'], 'Retour DI': '–' } },
    { name: 'Le relais', text: "Un <b>relais</b>, c'est une bobine et un contact. Le petit courant de la sortie traverse la bobine, qui devient un aimant et attire une pièce mobile : le contact se ferme. Un petit signal en commande un plus gros, en tout ou rien.",
      show: ['do', 'rel', 'mot'], state: { do: 'on', rel: 'on' }, badge: { rel: 'bobine alimentée' },
      flow: [{ path: ['do', 'rel'], kind: '24 V' }] },
    { name: 'Deux circuits séparés', text: "La bobine et le contact ne se touchent pas électriquement : le relais <b>isole</b> les deux circuits. Côté bobine, le 24 V continu de l'automate. Côté contact, un autre circuit, ici en 230 V alternatif, que l'automate ne voit jamais.",
      show: CMD, state: { do: 'on', rel: 'on' }, badge: { rel: 'contact fermé' },
      flow: [{ path: ['do', 'rel'], kind: '24 V' }, { path: ['rel', 'km'], kind: '230 V' }] },
    { name: 'Le contacteur', text: "Un <b>contacteur</b> est un gros relais fait pour la puissance. Sa bobine reçoit le 230 V que le relais lui envoie, et ses trois contacts de puissance se ferment ensemble, un par phase. Le moteur tourne.",
      show: CMD, state: { do: 'on', rel: 'on', km: 'on', mot: 'ok' }, badge: { km: '3 contacts fermés' },
      flow: [{ path: ['rel', 'km'], kind: '230 V' }, { path: ['km', 'c', 'mot'], kind: '400 V' }],
      metrics: { Contacteur: 'collé', Moteur: ['tourne', 'good'] } },
    { name: 'Normalement ouvert', text: "L'état « normal » d'un contact est celui qu'il a bobine non alimentée. Les contacts de puissance sont <b>normalement ouverts</b> (NO). Si l'automate s'éteint ou si un fil de commande se coupe, la bobine retombe et le moteur s'arrête tout seul.",
      show: CMD, state: { do: 'off', rel: 'off', km: 'off', mot: 'off' }, badge: { do: 'éteint', km: 'contacts ouverts' },
      metrics: { 'Sortie DO': '0', Contacteur: 'retombé', Moteur: 'arrêté' } },
    { name: 'Le contact auxiliaire', text: "Le contacteur porte aussi un petit <b>contact auxiliaire</b>, actionné par la même pièce mobile que les contacts de puissance. On le câble sur une entrée DI : l'automate sait ainsi que le contacteur a vraiment collé, pas seulement qu'il l'a demandé.",
      show: [...CMD, 'aux', 'di'], state: { do: 'on', rel: 'on', km: 'on', mot: 'ok', aux: 'on', di: 'ok' }, badge: { di: 'retour : 1' },
      flow: [{ path: ['km', 'c', 'mot'], kind: '400 V' }, { path: ['km', 'aux', 'di'], kind: 'retour de marche' }],
      metrics: { 'Sortie DO': '1', Contacteur: 'collé', Moteur: ['tourne', 'good'], 'Retour DI': '1' } },
    { name: 'La surcharge', text: "Entre le contacteur et le moteur, un <b>relais thermique</b> chauffe comme le moteur. En surcharge, il ouvre un contact normalement fermé, câblé en série avec la bobine du contacteur : le contacteur retombe. La sortie DO est toujours à 1 mais le retour est à 0 : l'automate lève un défaut.",
      show: ALL, state: { do: 'on', rel: 'on', ol: 'hot', km: 'off', mot: 'off', di: 'hot' }, badge: { di: 'retour : 0' }, lit: ['ol>km'], link: { 'ol>km': 'déclenché' },
      flow: [{ path: ['do', 'rel'], kind: '24 V' }],
      metrics: { Contacteur: ['retombé', 'bad'], Moteur: ['arrêté', 'bad'], 'Retour DI': ['0', 'bad'] } },
  ],
}
}
