// The scene of the lesson. The resistances come from the linear formula and the 0.00385 coefficient given by Kuphaldt (ch. 21.3); the 2 Ω of wire and the 50 kΩ thermistor are his example.
// Steps 1 to 5: one sensing element at a time, wired to the controller's input; the wire's 2 Ω are written on it.
// Steps 6 to 9: the four places where a sensor is mounted, two by two, and the sensor drawn where it goes at the place the step speaks of.
{
  // P(h, v): h across the screen, v down it (at = the place whose x − y is h and x + y is v).
  const P = (h, v, z = 0, dx = 0, dy = 0) => [(v + h) / 2 + dx, (v - h) / 2 + dy, z]
  const PLACES = ['tuyau', 'gaine', 'piece', 'facade']
  const only = (id) => [id, 'ai']
  const posed = (...ids) => [...PLACES, ...ids]
  window.SCENE = {
    nodes: {
      pt100: { at: P(-2.8, 5), kind: 'sensor', color: 'yellow', label: 'PT100' },
      pt1000: { at: P(-2.8, 5), kind: 'sensor', color: 'yellow', label: 'PT1000' },
      ntc: { at: P(-2.8, 5), kind: 'sensor', color: 'yellow', label: 'NTC' },
      ai: { at: P(2.8, 5), kind: 'controller', color: 'green', label: 'Entrada AI' },
      // no pipe and no duct among the models: two plain solids, each seen cut at its near end
      tuyau: { at: P(-2.3, 0), dims: [2.4, 0.7, 0.7], color: 'grey', label: 'Tubería' },
      gaine: { at: P(2.3, 0), dims: [2.2, 1.1, 1.1], color: 'grey', label: 'Conducto' },
      piece: { at: P(-2.3, 10), kind: 'room', color: 'grey', label: 'Sala' },
      facade: { at: P(2.3, 10), kind: 'building', color: 'grey', label: 'Fachada' },
      // the sensor at each place: its stem hangs in the cut end of the pipe and of the duct
      surTuyau: { at: P(-2.3, 0, 0.3, 1.24), kind: 'sensor', size: 0.8, color: 'yellow' },
      surGaine: { at: P(2.3, 0, 0.64, 1.14), kind: 'sensor', size: 0.8, color: 'yellow' },
      capillaire: { at: P(2.3, 0, 0.5, 1.13), dims: [0.05, 0.95, 0.05], color: 'yellow' },
      // drawn after the room (its first place is in front of it), then hung on the back wall by the step
      auMur: { at: P(-2.3, 10, 0, 0.5, 0.5), kind: 'thermostat', size: 0.5, color: 'yellow' },
      dehors: { at: P(2.3, 10, 0.45, 0.74, 0.225), kind: 'thermostat', turn: true, size: 0.6, color: 'yellow' },
      soleil: { at: P(-0.2, 10, 2.5), kind: 'neuron', size: 0.8, color: 'yellow', label: 'Sol' }, // no sun among the models: a yellow sphere
    },
    links: [['pt100', 'ai'], ['pt1000', 'ai'], ['ntc', 'ai']],
    metrics: ['Elemento', 'Resistencia leída', 'Error del cable'],
    legend: { medida: '#1d5fbf' },
    steps: [
      { name: 'Una resistencia', text: "Una sonda de temperatura pasiva no es más que una <b>resistencia</b> cuyo valor cambia con la temperatura. El controlador mide ohmios y de ahí deduce grados. Todo depende, pues, del elemento que hay en la punta del cable.",
        show: only('pt100'),
        metrics: { 'Elemento': '–', 'Resistencia leída': '–', 'Error del cable': '–' } },
      { name: 'PT100', text: "<b>PT100</b>: platino (Pt), 100 Ω a 0 °C. Su resistencia sube unos 0,385 Ω por grado, casi en línea recta. A 20 °C vale 107,7 Ω.",
        show: only('pt100'), state: { pt100: 'on', ai: 'on' }, badge: { pt100: '107,7 Ω', ai: '20 °C' },
        flow: [{ path: ['pt100', 'ai'], kind: 'medida' }],
        metrics: { 'Elemento': 'PT100', 'Resistencia leída': '107,7 Ω', 'Error del cable': '–' } },
      { name: 'El cable también cuenta', text: "El cable tiene su propia resistencia, y el controlador la lee junto con la de la sonda. Con 2 Ω de cable, ve 109,7 Ω y muestra 25,2 °C. Cinco grados de error por dos ohmios de nada: una PT100 cambia demasiado poco por grado.",
        show: only('pt100'), state: { ai: 'hot' }, badge: { pt100: '107,7 Ω', ai: '25,2 °C' }, link: { 'pt100>ai': '+ 2 Ω' },
        flow: [{ path: ['pt100', 'ai'], kind: 'medida' }],
        metrics: { 'Resistencia leída': ['109,7 Ω', 'bad'], 'Error del cable': ['5,2 °C', 'bad'] } },
      { name: 'PT1000', text: "<b>PT1000</b>: el mismo platino, pero 1000 Ω a 0 °C. Todo es diez veces mayor: 3,85 Ω por grado, 1077 Ω a 20 °C. Los mismos 2 Ω de cable ya solo causan medio grado de error.",
        show: only('pt1000'), state: { pt1000: 'on', ai: 'ok' }, badge: { pt1000: '1077 Ω', ai: '20,5 °C' }, link: { 'pt1000>ai': '+ 2 Ω' },
        flow: [{ path: ['pt1000', 'ai'], kind: 'medida' }],
        metrics: { 'Elemento': 'PT1000', 'Resistencia leída': '1079 Ω', 'Error del cable': '0,5 °C' } },
      { name: 'NTC', text: "<b>NTC</b>, <i>negative temperature coefficient</i>: un termistor, cuya resistencia <b>baja</b> cuando la temperatura sube. Vale decenas de miles de ohmios: 2 Ω de cable sobre 50 000 Ω solo pesan un 0,004 %. A cambio, su curva no es recta, y cada fabricante tiene la suya.",
        show: only('ntc'), state: { ntc: 'on', ai: 'ok' }, badge: { ntc: '50 000 Ω' }, link: { 'ntc>ai': '+ 2 Ω' },
        flow: [{ path: ['ntc', 'ai'], kind: 'medida' }],
        metrics: { 'Elemento': 'NTC', 'Resistencia leída': '50 002 Ω', 'Error del cable': 'despreciable' } },
      { name: 'En una tubería', text: "Falta colocar bien la sonda. En el agua, se mete en una <b>vaina</b>: toda su longitud activa debe estar sumergida, de cara al sentido de la corriente. Después de un punto donde se mezclan dos aguas, se dejan de 10 a 15 diámetros de tubería antes de la sonda, para que la mezcla tenga tiempo de hacerse.",
        show: posed('surTuyau'), state: { tuyau: 'on' }, badge: { surTuyau: '10 a 15 × d' },
        metrics: { 'Elemento': 'PT1000', 'Resistencia leída': '–', 'Error del cable': '–' } },
      { name: 'En un conducto', text: "En el aire, toda la varilla debe estar dentro del flujo. Justo después de una batería o de unas compuertas de mezcla, el aire circula en capas de temperaturas distintas: una sonda de varilla solo lee una. Ahí se pone una <b>sonda de promedio</b>, un capilar largo tendido a lo ancho del conducto.",
        show: posed('surGaine', 'capillaire'), state: { gaine: 'on' }, badge: { surGaine: 'de promedio' } },
      { name: 'En una sala', text: "La sonda de ambiente se coloca a 1,5 m del suelo, a 50 cm como mínimo de la pared vecina, en una pared interior. Nunca al sol, encima de un radiador, detrás de una cortina ni al lado de una puerta: mediría otra cosa que la sala.",
        show: posed('auMur'), state: { piece: 'on' }, badge: { auMur: 'a 1,5 m' }, at: { auMur: P(-2.3, 10, 0.45, -0.45, -0.83) } },
      { name: 'En el exterior', text: "La sonda exterior no debe recibir el sol directo, ni el calor que sube de una ventana o de una rejilla de ventilación situada debajo. Tampoco debe ir bajo el alero. La fachada que hay que elegir depende de la instalación.",
        show: posed('dehors', 'soleil'), state: { facade: 'on' }, badge: { facade: 'sin sol' } },
    ],
  }
}
