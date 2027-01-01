// The scene of the lesson. The terminals Y1, Y2 and U, the 120 s stroke and the 75 % = 90 s example come from the Siemens SAX documentation (CE1P4040en).
// The 6 V order and the 2 V feedback of the last step are an invented example.
// The controller is a column of five terminals on the left of the screen; each actuator stands to the right of its own terminals, so its badge has nothing above it but air. A voltage or a time is written on its wire.
{
// P(h, v): h across the screen, v down it (at = the place whose x − y is h and x + y is v).
const P = (h, v) => [(v + h) / 2, (v - h) / 2]
window.SCENE = {
  nodes: {
    do1: { at: P(0, 0), kind: 'cell', size: 1.1, text: 'DO1' },
    do2: { at: P(0, 5), kind: 'cell', size: 1.1, text: 'DO2' },
    do3: { at: P(0, 10), kind: 'cell', size: 1.1, text: 'DO3' },
    ao: { at: P(0, 15), kind: 'cell', size: 1.1, text: 'AO' },
    ai: { at: P(0, 20), kind: 'cell', size: 1.1, text: 'AI', label: 'Automate' },
    tor: { at: P(4.6, -0.5), kind: 'valve', size: 0.8, color: 'grey', label: 'Tout ou rien' },
    trois: { at: P(4.6, 9), kind: 'valve', size: 0.8, color: 'grey', label: '3 points' },
    mod: { at: P(4.6, 18.5), kind: 'valve', size: 0.8, color: 'grey', label: '0-10 V' },
  },
  links: [['do1', 'tor'], ['do2', 'trois', false, 'Y1'], ['do3', 'trois', false, 'Y2'], ['ao', 'mod'], ['mod', 'ai', false, 'U']],
  metrics: ['Ordre', 'Position réelle', 'Position connue par'],
  legend: { ordre: '#2e7d32', retour: '#1d5fbf' },
  steps: [
    { name: 'Un moteur, trois langages', text: "Un <b>servomoteur</b> est un petit moteur électrique qui, par un train d'engrenages, pousse lentement la tige d'une vanne. Reste à lui dire où aller. Il existe trois façons de le lui dire, et elles n'occupent pas les mêmes points sur l'automate.",
      metrics: { Ordre: '–', 'Position réelle': '–', 'Position connue par': '–' } },
    { name: 'Tout ou rien', text: "Le plus simple : une seule sortie DO. Sous tension, le servomoteur va jusqu'au bout de sa course ; il n'y a pas de position intermédiaire. L'automate ne sait que ce qu'il a ordonné, sauf si des contacts de fin de course lui confirment « ouvert » ou « fermé ».",
      state: { do1: 'on', tor: 'on' }, badge: { tor: 'ouvert' },
      flow: [{ path: ['do1', 'tor'], kind: 'ordre' }],
      metrics: { Ordre: 'ouvre', 'Position réelle': '100 %', 'Position connue par': "l'ordre seul" } },
    { name: '3 points : ouvrir', text: "Ici, deux sorties DO pour un seul servomoteur : DO2 et DO3. DO2 alimente sa borne <b>Y1</b> : tant que DO2 est sous tension, le moteur avance dans le sens de l'ouverture, à vitesse constante.",
      state: { do2: 'on', trois: 'on' }, badge: { trois: "s'ouvre…" },
      flow: [{ path: ['do2', 'trois'], kind: 'ordre' }],
      metrics: { Ordre: 'Y1', 'Position réelle': 'monte', 'Position connue par': '–' } },
    { name: '3 points : fermer', text: "DO3 alimente l'autre borne, <b>Y2</b> : le moteur tourne dans l'autre sens et la vanne se referme, à la même vitesse.",
      state: { do3: 'on', trois: 'on' }, badge: { trois: 'se ferme…' },
      flow: [{ path: ['do3', 'trois'], kind: 'ordre' }],
      metrics: { Ordre: 'Y2', 'Position réelle': 'descend' } },
    { name: '3 points : rester', text: "Aucune des deux sorties sous tension : le servomoteur <b>reste où il est</b>. Ouvrir, fermer, rester : ce sont les trois « points ». C'est ce troisième état qui permet de s'arrêter à n'importe quelle ouverture.",
      badge: { trois: 'immobile' },
      metrics: { Ordre: 'aucun', 'Position réelle': 'tenue' } },
    { name: 'Compter les secondes', text: "L'automate ne voit pas la tige : il <b>calcule</b> sa position avec le temps. Si la course complète dure 120 s, alimenter Y1 pendant 90 s depuis la fermeture amène la vanne à 75 %. De petits écarts s'ajoutent à chaque mouvement : la position calculée n'est pas une mesure.",
      state: { do2: 'on', trois: 'on' }, badge: { trois: '75 %' }, link: { 'do2>trois': 'Y1, 90 s' },
      flow: [{ path: ['do2', 'trois'], kind: 'ordre' }],
      metrics: { Ordre: 'Y1, 90 s', 'Position réelle': '75 %', 'Position connue par': 'un calcul de temps' } },
    { name: '0-10 V', text: "Le servomoteur <b>modulant</b> reçoit une sortie AO. La tension dit directement la position voulue, en ligne droite : 0 V, fermé ; 10 V, ouvert ; 6 V, 60 % de la course. C'est le servomoteur lui-même qui se place et s'arrête au bon endroit.",
      state: { ao: 'on', mod: 'on' }, badge: { mod: '60 %' }, link: { 'ao>mod': '6 V' },
      flow: [{ path: ['ao', 'mod'], kind: 'ordre' }],
      metrics: { Ordre: '6 V', 'Position réelle': '60 %', 'Position connue par': "l'ordre seul" } },
    { name: 'Retour de position', text: "Certains servomoteurs ont une borne de plus, <b>U</b> : ils renvoient une tension 0-10 V proportionnelle à la course réellement parcourue. Câblée sur une entrée AI, elle donne à l'automate la position mesurée, et plus seulement celle qu'il a demandée.",
      state: { ao: 'on', mod: 'on', ai: 'on' }, badge: { mod: '60 %' }, link: { 'ao>mod': '6 V', 'mod>ai': 'U = 6 V' },
      flow: [{ path: ['ao', 'mod'], kind: 'ordre' }, { path: ['mod', 'ai'], kind: 'retour' }],
      metrics: { 'Position connue par': 'une mesure' } },
    { name: 'La vanne coince', text: "L'automate demande toujours 6 V, mais le retour reste à 2 V : la vanne est bloquée à 20 %. Sans retour de position, il croirait la vanne à 60 %. Avec, il peut comparer l'ordre et le retour, et lever une alarme.",
      state: { ao: 'on', mod: 'hot', ai: 'hot' }, badge: { mod: '20 %' }, link: { 'ao>mod': '6 V', 'mod>ai': 'U = 2 V' },
      flow: [{ path: ['ao', 'mod'], kind: 'ordre' }, { path: ['mod', 'ai'], kind: 'retour' }],
      metrics: { 'Position réelle': ['20 %', 'bad'] } },
  ],
}
}
