// The scene of the lesson. The temperatures, the rule (30 % of valve per degree of gap) and the 21 °C setpoint are an invented example.
// The cycle is folded in two rows: the sensor, the copy of the inputs and the program on top; under them, the valve below the sensor and the copy of the outputs below the program, which carries its name above so that the link down crosses no label.
// The two memories and the program are tables: what the controller holds at this instant, and the two lines it runs from top to bottom.
{
const P = (h, v) => [(v + h) / 2, (v - h) / 2] // h across the screen, v down it
const RULE = [['écart', '21 − mesure'], ['vanne', 'écart × 30']]
// what the three tables hold at a step: the input copy, the output copy, and the program's two lines (the bare rule when it is not running)
const mem = (e, out, gap) => ({ ein: [['sonde', e + ' °C']], eout: [['vanne', out + ' %']], prog: gap ? [['écart', `21 − ${e} = ${gap} °C`], ['vanne', `${gap} × 30 = ${gap * 30} %`]] : RULE })
window.SCENE = {
  nodes: {
    sonde: { at: P(-5.4, 0), kind: 'sensor', size: 0.9, color: 'yellow', label: 'Sonde' },
    ein: { at: P(-1.6, 0), kind: 'matrix', cw: 62, rows: [['sonde', '20 °C']], label: 'Mémoire E' },
    prog: { at: P(4.4, 0), kind: 'matrix', cw: 104, rows: RULE },
    eout: { at: P(4.4, 9), kind: 'matrix', cw: 62, rows: [['vanne', '30 %']], label: 'Mémoire S' },
    vanne: { at: P(-5.4, 9), kind: 'valve', size: 0.75, color: 'grey', label: 'Vanne' },
  },
  links: [['sonde', 'ein'], ['ein', 'prog'], ['prog', 'eout'], ['eout', 'vanne']],
  metrics: ['Cycle', 'Temps du cycle', 'Vanne'],
  steps: [
    { name: 'Un ordinateur pressé', text: "La sonde vient de passer de 20 à 19 °C ; la vanne est encore à 30 %, réglée quand il faisait 20 °C. L'automate ne regarde pas la sonde en continu : il répète sans fin trois gestes, toujours dans le même ordre.",
      state: { sonde: 'hot' }, rows: mem(20, 30), badge: { prog: 'Programme', sonde: '19 °C', vanne: '30 %' },
      metrics: { Cycle: 'n° 1', 'Temps du cycle': '–', Vanne: '30 %' } },
    { name: '1. Lire les entrées', text: "Premier geste : l'automate lit toutes ses entrées d'un coup et range les valeurs dans sa mémoire des entrées (E). C'est une photo du terrain à cet instant.",
      rows: mem(19, 30), cells: { ein: { '0,*': 'on' } }, badge: { prog: 'Programme', sonde: '19 °C', vanne: '30 %' },
      flow: [['sonde', 'ein']],
      metrics: { 'Temps du cycle': 'lecture' } },
    { name: '2. Exécuter le programme', text: "Deuxième geste : le programme s'exécute de haut en bas, sur la photo. Ici : consigne 21 °C, mesure 19 °C, écart 2 °C, et 30 % de vanne par degré. Résultat : 60 %, rangé dans la mémoire des sorties (S), pas encore sur la borne.",
      rows: mem(19, 60, 2), cells: { prog: { '0,*': 'on', '1,*': 'on' } }, badge: { prog: 'Programme', sonde: '19 °C', vanne: '30 %' },
      flow: [['ein', 'prog', 'eout']],
      metrics: { 'Temps du cycle': 'programme' } },
    { name: 'La sonde bouge entre-temps', text: "Pendant que le programme tourne, la sonde passe à 18 °C. Le programme ne le voit pas : il travaille sur la photo prise au début du cycle.",
      state: { sonde: 'hot' }, rows: mem(19, 60, 2), cells: { prog: { '0,*': 'on', '1,*': 'on' } }, badge: { prog: 'Programme', sonde: '18 °C', vanne: '30 %' },
      metrics: { 'Temps du cycle': 'programme' } },
    { name: '3. Écrire les sorties', text: "Troisième geste : l'automate recopie sa mémoire des sorties sur les bornes. La vanne reçoit enfin son ordre : 60 %.",
      state: { vanne: 'on' }, rows: mem(19, 60), cells: { eout: { '0,*': 'on' } }, badge: { prog: 'Programme', sonde: '18 °C', vanne: '60 %' },
      flow: [['eout', 'vanne']],
      metrics: { 'Temps du cycle': 'écriture', Vanne: '60 %' } },
    { name: 'Et on recommence', text: "Nouveau cycle, nouvelle photo : cette fois l'automate lit 18 °C. Un cycle dure de quelques millisecondes à une seconde selon l'automate, donc ce retard ne se sent pas sur une température, qui met des minutes à changer.",
      rows: mem(18, 60), cells: { ein: { '0,*': 'on' } }, badge: { prog: 'Programme', sonde: '18 °C', vanne: '60 %' },
      flow: [['sonde', 'ein']],
      metrics: { Cycle: 'n° 2', 'Temps du cycle': 'lecture' } },
    { name: 'Le cycle 2 corrige', text: "Programme : écart 3 °C, donc 90 %. Écriture : la vanne passe à 90 %. Une sortie ne change qu'à la fin d'un cycle, et toujours d'après les entrées lues à son début.",
      state: { vanne: 'on' }, rows: mem(18, 90, 3), cells: { eout: { '0,*': 'on' } }, badge: { prog: 'Programme', sonde: '18 °C', vanne: '90 %' },
      flow: [['ein', 'prog', 'eout', 'vanne']],
      metrics: { 'Temps du cycle': 'écriture', Vanne: '90 %' } },
  ],
}
}
