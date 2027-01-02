// The scene of the lesson. From the cited example (energieplus): −9 °C outside gives 80 °C water, 15 °C gives 35 °C, slopes 1.9 and 1.4.
// The values in between are computed here: water = 35 + slope × (15 − outside) + shift.
// The scene is one plot: the outside temperature across, the water temperature up, the law as a line. Under it, the outdoor sensor that reads the first and the valve that makes the second.
// The plot's own x starts at 0 (the engine puts the vertical axis at x = 0): a temperature t is drawn at t + 11, and the figures under the axis are written as text.
{
const OUT = [-9, -3, 3, 9, 15]
const LAWS = {
  f: () => 80, // no law: the boiler's water all season
  b: (t) => 35 + (45 / 24) * (15 - t), // slope 1.9
  s: (t) => 35 + 1.4 * (15 - t), // slope lowered to 1.4
  d: (t) => 40 + (45 / 24) * (15 - t), // slope 1.9, shifted up by 5 °C
}
const P = (h, v) => [(v + h) / 2, (v - h) / 2] // h across the screen, v down it
const X = (t) => t + 11
const line = (law, color = 'blue', dash = false) => ({ seg: [[X(-9), LAWS[law](-9)], [X(15), LAWS[law](15)]], color, dash })
// a point of a law; side 'start' writes its water temperature above it on the right, 'end' under it on the left, 'under' under it on the right: where the line is not
const dot = (law, t, color = 'blue', side = 'start') => [{ dot: [X(t), LAWS[law](t)], color }, { text: [X(t) + (side === 'end' ? -0.7 : 0.7), LAWS[law](t) + (side === 'start' ? 4.5 : side === 'end' ? -5 : -11)], label: `${Math.round(LAWS[law](t))} °C`, anchor: side === 'end' ? 'end' : 'start', color }]
const dots = (law, color, ts = OUT) => ts.flatMap((t) => dot(law, t, color, t > 9 ? 'end' : 'start'))

window.SCENE = {
  nodes: {
    plot: { at: P(0, 0), kind: 'chart', w: 8, h: 5, x: [0, 28], y: [25, 100], ticks: { y: [40, 60, 80] }, axes: { y: 'agua, °C' },
      draw: [...OUT.map((t) => ({ text: [X(t), 20], label: `${t} °C`.replace('-', '−'), color: 'grey' })), { text: [X(3), 10.5], label: 'temperatura exterior' }] },
    sonde: { at: P(-2.6, 8.6), kind: 'sensor', color: 'yellow', label: 'Sonda exterior' },
    vanne: { at: P(2.6, 8.6), kind: 'valve3', color: 'grey', size: 0.8, label: 'Válvula 3 vías' },
  },
  legend: { 'curva de calefacción': '#1d5fbf', 'antes': '#9a9a9a', 'demasiado calor': '#c4242a', 'hoy': '#2e7d32' },
  metrics: ['Pendiente', 'Agua con −9 °C fuera', 'Agua con 15 °C fuera'],
  steps: [
    { name: 'La misma agua toda la temporada', text: "De izquierda a derecha, la temperatura de fuera; en altura, la del agua que va a los radiadores. Aquí sale a 80 °C tanto si hiela como si hace suave. Pero la instalación está dimensionada para el día más frío: el resto de la temporada tiene el doble de la potencia necesaria, y las salas se sobrecalientan.",
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'red'), ...dots('f', 'red', [-9, 3, 15])] },
      metrics: { Pendiente: '0', 'Agua con −9 °C fuera': '80 °C', 'Agua con 15 °C fuera': ['80 °C', 'bad'] } },
    { name: 'El día más frío', text: "Se conserva lo que funciona: el día más frío previsto, −9 °C en el ejemplo, hacen falta 80 °C para mantener las salas. Es el primer punto de la <b>curva de calefacción</b>; los demás días, en línea discontinua, quedan por decidir.",
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'grey', true), ...dot('b', -9)] },
      metrics: { Pendiente: '–', 'Agua con 15 °C fuera': '–' } },
    { name: 'El día en que se para', text: "Segundo punto: con 15 °C fuera, las personas, la iluminación y el sol casi bastan. Ya no se calienta, y el agua está en su mínimo, 35 °C. Este punto se llama <b>límite de calefacción</b>.",
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'grey', true), ...dot('b', -9), ...dot('b', 15, 'blue', 'end')] },
      metrics: { 'Agua con 15 °C fuera': '35 °C' } },
    { name: 'Una recta entre los dos', text: "Entre esos dos puntos, una recta. Su <b>pendiente</b>: (80 − 35) / (15 − (−9)) = 1,9. Cada grado que se pierde fuera añade 1,9 °C al agua: 46 °C cuando hace 9 °C, 58 °C cuando hace 3 °C.",
      show: ['plot', 'sonde'], chart: { plot: [line('b'), ...dots('b')] },
      metrics: { Pendiente: '1,9' } },
    { name: 'Demasiado calor en invierno: la pendiente', text: "Los ocupantes tienen demasiado calor cuando hiela, pero no en entretiempo. Se baja la pendiente, aquí a 1,4: la recta gira alrededor del punto suave. Con −9 °C el agua ya solo sale a 69 °C; con 15 °C no ha cambiado nada.",
      show: ['plot', 'sonde'], chart: { plot: [line('b', 'grey', true), ...dot('b', -9, 'grey'), line('s'), ...dot('s', -9, 'blue', 'under'), ...dot('s', 15, 'blue', 'end')] },
      metrics: { Pendiente: '1,4', 'Agua con −9 °C fuera': ['69 °C', 'good'] } },
    { name: 'Demasiado frío en entretiempo: el desplazamiento', text: "Otra queja: hace fresco en entretiempo. Se sube toda la recta, aquí 5 °C: es el <b>desplazamiento paralelo</b>. El invierno sube con el resto, a 85 °C, así que después se retoca la pendiente para devolverlo a su sitio.",
      show: ['plot', 'sonde'], chart: { plot: [line('b', 'grey', true), line('d'), ...dot('d', -9, 'red'), ...dot('d', 9), ...dot('d', 15, 'blue', 'end')] },
      metrics: { Pendiente: '1,9', 'Agua con −9 °C fuera': ['85 °C', 'bad'], 'Agua con 15 °C fuera': ['40 °C', 'good'] } },
    { name: 'Una consigna, no una orden', text: "La sonda exterior lee 3 °C: la curva de calefacción responde 58 °C. No toca ninguna válvula, <b>calcula una consigna</b>. Un lazo PI mide la temperatura de impulsión y ajusta la válvula de tres vías para mantener esos 58 °C.",
      state: { sonde: 'ok', vanne: 'ok' }, badge: { sonde: '3 °C', vanne: 'impulsión 58 °C' },
      chart: { plot: [line('b'), { seg: [[X(3), 25], [X(3), 58]], dash: true, color: 'green' }, { seg: [[0, 58], [X(3), 58]], dash: true, color: 'green' }, ...dot('b', 3, 'green')] },
      metrics: { 'Agua con −9 °C fuera': '80 °C', 'Agua con 15 °C fuera': '35 °C' } },
  ],
}
}
