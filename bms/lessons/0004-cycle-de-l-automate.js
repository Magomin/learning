// The scene of the lesson. The temperatures, the rule (30 % of valve per degree of gap) and the 21 °C setpoint are an invented example.
// The cycle is folded in two rows: the sensor, the copy of the inputs and the program on top; under them, the copy of the outputs and the valve, which sits below the sensor.
{
const P = (h, v) => [(v + h) / 2, (v - h) / 2] // h across the screen, v down it
window.SCENE = {
  nodes: {
    sonde: { at: P(-3.4, 0), kind: 'sensor', size: 0.9, color: 'yellow', label: 'Sonde' },
    ein: { at: P(0, 0), kind: 'cell', color: 'blue', text: 'E', label: 'Mémoire E' },
    prog: { at: P(3.4, 0), color: 'grey', label: 'Programme' },
    eout: { at: P(0, 8), kind: 'cell', color: 'green', text: 'S', label: 'Mémoire S' },
    vanne: { at: P(-3.4, 8), kind: 'valve', size: 0.75, color: 'grey', label: 'Vanne' },
  },
  links: [['sonde', 'ein'], ['ein', 'prog'], ['prog', 'eout'], ['eout', 'vanne']],
  metrics: ['Cycle', 'Temps du cycle', 'Vanne'],
  steps: [
    { name: 'Un ordinateur pressé', text: "La sonde vient de passer de 20 à 19 °C ; la vanne est encore à 30 %, réglée quand il faisait 20 °C. L'automate ne regarde pas la sonde en continu : il répète sans fin trois gestes, toujours dans le même ordre.",
      state: { sonde: 'hot' }, badge: { sonde: '19 °C', ein: '20 °C', eout: '30 %', vanne: '30 %' },
      metrics: { Cycle: 'n° 1', 'Temps du cycle': '–', Vanne: '30 %' } },
    { name: '1. Lire les entrées', text: "Premier geste : l'automate lit toutes ses entrées d'un coup et range les valeurs dans sa mémoire des entrées (E). C'est une photo du terrain à cet instant.",
      state: { ein: 'on' }, badge: { sonde: '19 °C', ein: '19 °C', eout: '30 %', vanne: '30 %' },
      flow: [['sonde', 'ein']],
      metrics: { 'Temps du cycle': 'lecture' } },
    { name: '2. Exécuter le programme', text: "Deuxième geste : le programme s'exécute de haut en bas, sur la photo. Ici : consigne 21 °C, mesure 19 °C, écart 2 °C, et 30 % de vanne par degré. Résultat : 60 %, rangé dans la mémoire des sorties (S), pas encore sur la borne.",
      state: { prog: 'on' }, badge: { sonde: '19 °C', ein: '19 °C', prog: '2 °C × 30 = 60 %', eout: '60 %', vanne: '30 %' },
      flow: [['ein', 'prog', 'eout']],
      metrics: { 'Temps du cycle': 'programme' } },
    { name: 'La sonde bouge entre-temps', text: "Pendant que le programme tourne, la sonde passe à 18 °C. Le programme ne le voit pas : il travaille sur la photo prise au début du cycle.",
      state: { prog: 'on', sonde: 'hot' }, badge: { sonde: '18 °C', ein: '19 °C', eout: '60 %', vanne: '30 %' },
      metrics: { 'Temps du cycle': 'programme' } },
    { name: '3. Écrire les sorties', text: "Troisième geste : l'automate recopie sa mémoire des sorties sur les bornes. La vanne reçoit enfin son ordre : 60 %.",
      state: { eout: 'on', vanne: 'on' }, badge: { sonde: '18 °C', ein: '19 °C', eout: '60 %', vanne: '60 %' },
      flow: [['eout', 'vanne']],
      metrics: { 'Temps du cycle': 'écriture', Vanne: '60 %' } },
    { name: 'Et on recommence', text: "Nouveau cycle, nouvelle photo : cette fois l'automate lit 18 °C. Un cycle dure de quelques millisecondes à une seconde selon l'automate, donc ce retard ne se sent pas sur une température, qui met des minutes à changer.",
      state: { ein: 'on' }, badge: { sonde: '18 °C', ein: '18 °C', eout: '60 %', vanne: '60 %' },
      flow: [['sonde', 'ein']],
      metrics: { Cycle: 'n° 2', 'Temps du cycle': 'lecture' } },
    { name: 'Le cycle 2 corrige', text: "Programme : écart 3 °C, donc 90 %. Écriture : la vanne passe à 90 %. Une sortie ne change qu'à la fin d'un cycle, et toujours d'après les entrées lues à son début.",
      state: { vanne: 'on' }, badge: { sonde: '18 °C', ein: '18 °C', prog: '3 °C × 30 = 90 %', eout: '90 %', vanne: '90 %' },
      flow: [['ein', 'prog', 'eout', 'vanne']],
      metrics: { 'Temps du cycle': 'écriture', Vanne: '90 %' } },
  ],
}
}
