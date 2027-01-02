// The scene of the lesson. The resistances come from the linear formula and the 0.00385 coefficient given by Kuphaldt (ch. 21.3); the 2 Ω of wire and the 50 kΩ thermistor are his example.
// Steps 1 to 9 show the machine (the .3d.js beside this file): the probe cut open in its pipe, its cable and the controller; then the long pipe after a mixing point. Without 3D they keep their flat drawing.
// Invented, and said in the lesson: water at 20 and 50 °C, room at 20 °C, 70 and 30 °C mixed in equal parts, and how fast the layers fade (done by 10 diameters, the handbook's minimum). read() repeats the few formulas of the .3d.js: it also works when 3D does not load.
// Cable: 0.0175 Ω·mm²/m both ways in 1 mm² of copper, 0.035 Ω per metre of cable; 57 m make the 2 Ω of the example.
// Steps 10 to 12: the four places where a sensor is mounted, two by two, and the sensor drawn where it goes at the place the step speaks of.
{
  // P(h, v): h across the screen, v down it (at = the place whose x − y is h and x + y is v).
  const P = (h, v, z = 0, dx = 0, dy = 0) => [(v + h) / 2 + dx, (v - h) / 2 + dy, z]
  const PLACES = ['tuyau', 'gaine', 'piece', 'facade']
  const only = (id) => [id, 'ai']
  const posed = (...ids) => [...PLACES, ...ids]
  const fix = (v, n = 1) => v.toFixed(n).replace('.', ',')
  const look = ({ r0, ntc, m, t, pull, mix, d }) => {
    const cable = m * 0.035, felt = mix ? 50 + 20 * Math.exp(-((d / 4.2) ** 1.5)) * Math.tanh(3 * 0.35) : t + (20 - t) * pull
    return { cable, felt, off: ntc ? cable / 2000 : cable / (r0 * 0.00385), ohms: ntc ? 50000 + cable : r0 * (1 + 0.00385 * felt) + cable }
  }
  const NEAR = { r0: 100, ntc: 0, m: 0, t: 20, pull: 0, mix: 0, d: 2, bench: 1 }, LONG = { ...NEAR, m: 57 }
  window.SCENE = {
    machine: {
      file: '0009-sondes-de-temperature.3d.js',
      start: NEAR,
      controls: [{ id: 'm', label: 'Cable', min: 0, max: 110, unit: 'm' }, { id: 'r0', label: 'Platino a 0 °C', min: 100, max: 1000, step: 900, unit: 'Ω' }, { id: 'd', label: 'Tras la mezcla', min: 1, max: 12, unit: 'd' }],
      read: (p) => {
        const { felt, off, ohms, cable } = look(p)
        return { tags: { cable: p.m && p.bench && !p.mix ? `+ ${fix(cable)} Ω` : '', slice: p.mix ? `Corte a ${p.d} d` : '' },
          metrics: { 'Elemento': p.ntc ? 'NTC' : `PT${p.r0}`, 'El controlador lee': `${p.ntc ? `50 00${Math.round(ohms - 50000)}` : fix(ohms)} Ω → ${fix(felt + off)} °C`, 'Error del cable': p.ntc ? 'despreciable' : `${fix(off)} °C` } }
      },
    },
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
    metrics: ['Elemento', 'El controlador lee', 'Error del cable'],
    legend: { elemento: '#e8641f', cable: '#0f8b8d', 'agua fría': '#1d5fbf', 'agua mezclada': '#8e44ad', 'agua caliente': '#c4242a' },
    steps: [
      { name: 'Una resistencia', text: "Una sonda de temperatura pasiva no es más que una <b>resistencia</b> cuyo valor cambia con la temperatura. El controlador mide ohmios y de ahí deduce grados. Todo depende, pues, del elemento que hay en la punta del cable.",
        show: only('pt100'), machine: { set: { ...NEAR, bench: 0 }, zoom: 1.35, target: [-1.95, -0.78, 0], tags: { element: 'Elemento', wires: 'Dos hilos', pocket: 'Vaina', head: 'Cabezal' } },
        metrics: { 'Elemento': '–', 'El controlador lee': '–', 'Error del cable': '–' } },
      { name: 'PT100', text: "<b>PT100</b>: platino (Pt), 100 Ω a 0 °C. Su resistencia sube unos 0,385 Ω por grado, casi en línea recta. A 20 °C vale 107,7 Ω.",
        machine: { set: NEAR, tags: { element: '107,7 Ω', rule: 'Regla de grados' } },
        show: only('pt100'), state: { pt100: 'on', ai: 'on' }, badge: { pt100: '107,7 Ω', ai: '20 °C' },
        flow: [{ path: ['pt100', 'ai'], kind: 'cable' }],
        metrics: { 'Elemento': 'PT100', 'El controlador lee': '107,7 Ω → 20 °C', 'Error del cable': '–' } },
      { name: 'El cable también cuenta', text: "El cable tiene su propia resistencia, y el controlador la lee junto con la de la sonda. Con 2 Ω de cable, ve 109,7 Ω y muestra 25,2 °C. Cinco grados de error por dos ohmios de nada: una PT100 cambia demasiado poco por grado. Son 57 m de cable de 1 mm²: la corriente va y vuelve, así que cuentan dos veces. Muévelo y mira cuántas marcas cubre el trozo del cable.",
        machine: { set: LONG, tags: { element: '20 °C' } },
        show: only('pt100'), state: { ai: 'hot' }, badge: { pt100: '107,7 Ω', ai: '25,2 °C' }, link: { 'pt100>ai': '+ 2 Ω' },
        flow: [{ path: ['pt100', 'ai'], kind: 'cable' }],
        metrics: { 'El controlador lee': '109,7 Ω → 25,2 °C', 'Error del cable': '5,2 °C' } },
      { name: 'PT1000', text: "<b>PT1000</b>: el mismo platino, pero 1000 Ω a 0 °C. Todo es diez veces mayor: 3,85 Ω por grado, 1077 Ω a 20 °C. Los mismos 2 Ω de cable ya solo causan medio grado de error. En la regla, el trozo del cable no ha cambiado: son las marcas las que se han separado.",
        machine: { set: { ...LONG, r0: 1000 }, tags: { element: '20 °C' } },
        show: only('pt1000'), state: { pt1000: 'on', ai: 'ok' }, badge: { pt1000: '1077 Ω', ai: '20,5 °C' }, link: { 'pt1000>ai': '+ 2 Ω' },
        flow: [{ path: ['pt1000', 'ai'], kind: 'cable' }],
        metrics: { 'Elemento': 'PT1000', 'El controlador lee': '1079 Ω → 20,5 °C', 'Error del cable': '0,5 °C' } },
      { name: 'NTC', text: "<b>NTC</b>, <i>negative temperature coefficient</i>: un termistor, cuya resistencia <b>baja</b> cuando la temperatura sube. Vale decenas de miles de ohmios: 2 Ω de cable sobre 50 000 Ω solo pesan un 0,004 %. A cambio, su curva no es recta, y cada fabricante tiene la suya. En la regla, la marca del grado siguiente ya ni cabe.",
        machine: { set: { ...LONG, ntc: 1 }, tags: { element: '20 °C' } },
        show: only('ntc'), state: { ntc: 'on', ai: 'ok' }, badge: { ntc: '50 000 Ω' }, link: { 'ntc>ai': '+ 2 Ω' },
        flow: [{ path: ['ntc', 'ai'], kind: 'cable' }],
        metrics: { 'Elemento': 'NTC', 'El controlador lee': '50 002 Ω → 20 °C', 'Error del cable': 'despreciable' } },
      { name: 'En una tubería', text: "Falta colocar bien la sonda. En el agua, se mete en una <b>vaina</b>: toda su longitud activa debe estar sumergida, de cara al sentido de la corriente. Aquí el agua está a 50 °C y el elemento toma su temperatura.",
        machine: { set: { ...LONG, r0: 1000, t: 50 }, tags: { element: 'Elemento: 50 °C', flow: 'Corriente →' } },
        show: posed('surTuyau'), state: { tuyau: 'on' }, badge: { surTuyau: '50 °C' },
        metrics: { 'Elemento': 'PT1000', 'El controlador lee': '1194,5 Ω → 50,5 °C', 'Error del cable': '0,5 °C' } },
      { name: 'Medio fuera', text: "La misma sonda, sin empujar hasta el fondo de la vaina. La mitad del elemento ya no está en el agua, sino a la altura de la pared del tubo, y se enfría hacia los 20 °C de la sala: lee unos 35 °C. Ni el cable ni el controlador tienen la culpa. Mueve el cable: no arregla nada.",
        machine: { set: { ...LONG, r0: 1000, t: 50, pull: 0.5 }, tags: { element: '35 °C', room: 'Sala: 20 °C', water: 'Agua: 50 °C' } },
        show: posed('surTuyau'), state: { tuyau: 'hot' }, badge: { surTuyau: '35 °C' },
        metrics: { 'El controlador lee': '1136,7 Ω → 35,5 °C' } },
      { name: 'Después de una mezcla', text: "Después de un punto donde se mezclan dos aguas, se dejan de 10 a 15 diámetros de tubería (<b>d</b>) antes de la sonda, para que la mezcla tenga tiempo de hacerse. Aquí, agua a 70 °C y agua a 30 °C a partes iguales: debería salir a 50 °C. A 2 diámetros, la caliente todavía va por arriba, y la sonda lee esa capa.",
        machine: { set: { ...LONG, r0: 1000, mix: 1, d: 2 }, slider: 'd', tags: { hot: '70 °C', cold: '30 °C' } },
        show: posed('surTuyau'), state: { tuyau: 'on' }, badge: { surTuyau: '10 a 15 × d' },
        metrics: { 'El controlador lee': '1237,8 Ω → 61,8 °C' } },
      { name: 'Te toca', text: "La mezcla sale a 50 °C y la pantalla marca más de 66 °C. El cuadro está a 57 m de la sonda: el cable no se puede acortar. Hay <b>dos errores</b> que se suman. Encuéntralos, y antes de tocar nada di cuántos grados le debes a cada uno.",
        machine: { set: { ...LONG, mix: 1, d: 2 }, goal: { text: 'Objetivo: menos de 1 °C de error, con 57 m de cable.', test: (p) => { const { felt, off } = look(p); return p.m >= 57 && Math.abs(felt + off - 50) < 1 }, done: 'Conseguido. Una sonda a 10 diámetros o más lee la mezcla y no una capa, y con 1000 Ω el cable ya solo pesa medio grado.' }, tags: { hot: '70 °C', cold: '30 °C' } },
        show: posed('surTuyau'), state: { tuyau: 'on' }, badge: { surTuyau: '2 × d' },
        metrics: { 'Elemento': 'PT100', 'El controlador lee': '125,6 Ω → 66,4 °C', 'Error del cable': '5,2 °C' } },
      { name: 'En un conducto', text: "En el aire, toda la varilla debe estar dentro del flujo. Justo después de una batería o de unas compuertas de mezcla, el aire circula en capas de temperaturas distintas: una sonda de varilla solo lee una. Ahí se pone una <b>sonda de promedio</b>, un capilar largo tendido a lo ancho del conducto.",
        metrics: { 'Elemento': 'PT1000', 'El controlador lee': '–', 'Error del cable': '–' },
        show: posed('surGaine', 'capillaire'), state: { gaine: 'on' }, badge: { surGaine: 'de promedio' } },
      { name: 'En una sala', text: "La sonda de ambiente se coloca a 1,5 m del suelo, a 50 cm como mínimo de la pared vecina, en una pared interior. Nunca al sol, encima de un radiador, detrás de una cortina ni al lado de una puerta: mediría otra cosa que la sala.",
        show: posed('auMur'), state: { piece: 'on' }, badge: { auMur: 'a 1,5 m' }, at: { auMur: P(-2.3, 10, 0.45, -0.45, -0.83) } },
      { name: 'En el exterior', text: "La sonda exterior no debe recibir el sol directo, ni el calor que sube de una ventana o de una rejilla de ventilación situada debajo. Tampoco debe ir bajo el alero. La fachada que hay que elegir depende de la instalación.",
        show: posed('dehors', 'soleil'), state: { facade: 'on' }, badge: { facade: 'sin sol' } },
    ],
  }
}
