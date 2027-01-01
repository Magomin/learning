// The scene of the lesson: one pure note followed from the microphone to its spectrum, then what sampling can and cannot see.
// Invented example, recomputed here: a 1000 Hz sine of height 1, sampled at sr = 8000 Hz during 1 ms, so N = 8 samples
// sin(2π·1000·n/8000) = 0, 0.71, 1, 0.71, 0, −0.71, −1, −0.71. Its DFT lengths are [0, 4, 0, 0, 0, 0, 0, 4]: bin 1 = 1 × 8000 / 8 = 1000 Hz.
// Nyquist = 8000 / 2 = 4000 Hz: cos at 4000 Hz gives +1, −1, +1… A 7000 Hz sine at 8000 Hz gives 0, −0.71, −1, −0.71, 0, 0.71, 1, 0.71,
// the samples of −sin at 1000 Hz, and the same DFT lengths: it is read 8000 − 7000 = 1000 Hz (the repo's own run: 7000 Hz at 10 000 Hz reads 3000 Hz).
// A 1500 Hz sine on N = 8 falls between bins: lengths 1.5, 2.85, 2.41, 0.85, 0.67 for k = 0…4; on N = 16 (bins of 500 Hz) bin 3 holds 8 and the others 0.
// From the repo: t = n / sr, bin k = k × sr / N, Nyquist = sr / 2, 10 s at 16 kHz = 160 000 samples, a 1024-sample FFT at 16 kHz = 15.6 Hz per bin.
// Top of the picture: the phone (its microphone), then the array of samples. Below, one plot per step at the same place:
// wave (height against time), spec (the 8 bins, in kHz), fine (the 16-sample spectrum).
// Blue is the real sound, green what the computer holds (samples, bins), red a frequency that is read but was never played, grey the mirror half.
// P(x, y): a place on screen, in grid units. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const K = Math.cos(Math.PI / 6) * 2
const P = (sx, sy) => [sy + sx / K, sy - sx / K]
const r2 = (v) => Math.round(v * 100) / 100 + 0
const tone = (khz, f = Math.sin, sign = 1) => (t) => sign * f(2 * Math.PI * khz * t)
// the time plot is drawn O higher, so its time axis sits under the wave instead of through it; ZERO is the level 0 and the two heights ±1
const O = 1.35
const line = (f, color, dash) => ({ curve: Array.from({ length: 401 }, (_, i) => [i / 400, f(i / 400) + O]), color, dash })
const samples = (f) => Array.from({ length: 8 }, (_, n) => r2(f(n / 8)))
const dots = (f) => samples(f).flatMap((v, n) => [{ seg: [[n / 8, O], [n / 8, v + O]], color: 'green' }, { dot: [n / 8, v + O], color: 'green', r: 5 }])
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const ZERO = [{ seg: [[0, O], [1.04, O]], color: 'grey' }, say(-0.045, O + 1, '1', 'ink', 'end'), say(-0.045, O, '0', 'ink', 'end'), say(-0.045, O - 1, '−1', 'ink', 'end')]
const table = (f) => ({ arr: [['n', 0, 1, 2, 3, 4, 5, 6, 7], ['t (ms)', ...Array.from({ length: 8 }, (_, n) => n / 8)], ['x[n]', ...samples(f)]] })
// the 8 bins at their frequency in kHz: the first half in its colour, the mirror half in grey
const bins = (mags, color = 'green') => mags.map((m, k) => ({ bar: [k, m], width: 0.62, color: k > 4 ? 'grey' : color, label: String(m).replace('.', ',') }))
// the dashed line stands on bin 4 = sr / 2 and starts above that bin's label
const nyq = (top) => [{ seg: [[4, top * 0.13], [4, top]], dash: true, color: 'grey' }]
const A = tone(1), HIGH = tone(7), EDGE = tone(4, Math.cos)
const BLANK = [['n', '', '', '', '', '', '', '', ''], ['t (ms)', '', '', '', '', '', '', '', ''], ['x[n]', '', '', '', '', '', '', '', '']]
window.SCENE = {
  nodes: {
    mic: { at: P(0, -6.9), kind: 'phone', size: 1.5, label: 'Micro' },
    arr: { at: P(0, -6), kind: 'matrix', cw: 49, rows: BLANK, label: 'la waveform : 8 mesures' },
    wave: { at: P(0, 0), kind: 'chart', w: 10, h: 4.6, x: [-0.03, 1.32], y: [0, 2.7], ticks: { x: [0, 0.25, 0.5, 0.75, 1] }, axes: { x: 'temps (ms)', y: 'hauteur' }, draw: ZERO, label: 'le son dans le temps' },
    spec: { at: P(0, 0), kind: 'chart', w: 10, h: 4.6, x: [-0.6, 7.6], y: [0, 5.6], ticks: { x: [0, 1, 2, 3, 4, 5, 6, 7] }, axes: { y: 'longueur de X[k]' }, label: 'le spectre : 8 cases, en kHz' },
    fine: { at: P(0, 0), kind: 'chart', w: 10, h: 4.6, x: [-0.6, 7.6], y: [0, 11.2], ticks: { x: [0, 1, 2, 3, 4, 5, 6, 7] }, axes: { y: 'longueur de X[k]' }, label: 'le spectre : 16 mesures, en kHz' },
  },
  links: [['mic', 'wave']],
  metrics: ['Son joué', 'Cadence sr', 'Ce qu\'on lit'],
  steps: [
    { name: 'Le son est une courbe', text: 'Un son, c\'est la pression de l\'air qui monte et descend. Le micro la suit et en fait une tension : une courbe continue. Exemple inventé pour toute la leçon : une note pure de <b>1000 Hz</b> (1000 allers-retours par seconde), donc un aller-retour complet en 1 milliseconde.',
      show: ['mic', 'wave'], flow: [['mic', 'wave']], chart: { wave: [line(A, 'blue'), say(0.74, 2.45, 'un aller-retour = 1 ms', 'blue', 'start')] },
      metrics: { 'Son joué': '1000 Hz', 'Cadence sr': '–', 'Ce qu\'on lit': '–' } },
    { name: 'Mesurer 8000 fois par seconde', text: 'L\'ordinateur ne stocke pas une courbe : il note sa hauteur à intervalles réguliers. Cette cadence est le <i>sample rate</i> (taux d\'échantillonnage, noté sr). Avec <b>sr = 8000 Hz</b>, une mesure toutes les 1 / 8000 s = 0,125 ms : sur notre milliseconde, <b>8 mesures</b> (<i>samples</i>).',
      show: ['wave'], chart: { wave: [line(A, 'blue'), ...dots(A), say(0.25, 2.52, '1', 'green'), say(0.1, 2.2, '0,71', 'green', 'end'), say(0.4, 2.2, '0,71', 'green', 'start'), say(0.75, 0.1, '−1', 'green')] },
      metrics: { 'Cadence sr': '8000 Hz', 'Ce qu\'on lit': '8 mesures' } },
    { name: 'La waveform est un tableau', text: 'Ce qui reste, c\'est une liste de nombres entre −1 et 1 : la <i>waveform</i>. La mesure numéro n a été prise à <b>t = n / sr</b> : la n° 2 à 2 / 8000 s = 0,25 ms, et elle vaut 1. Dix secondes à 16 000 Hz font 10 × 16 000 = 160 000 nombres. La courbe, elle, a disparu.',
      show: ['arr', 'wave'], rows: table(A), cells: { arr: { '*,3': 'ok' } }, chart: { wave: [...dots(A), say(0.27, 2.47, 'n = 2', 'green', 'start')] },
      metrics: { 'Ce qu\'on lit': 't = 0,25 ms' } },
    { name: 'Du tableau au spectre', text: 'Rappel : la transformée de Fourier (<i>DFT</i>) prend N mesures et rend, pour chaque case k (<i>bin</i>), la longueur de X[k] : combien le signal contient de l\'onde qui fait k tours sur les N mesures. Ici une seule case utile est pleine : k = 1. En hertz : <b>k × sr / N</b> = 1 × 8000 / 8 = <b>1000 Hz</b>. Les cases 5, 6, 7 sont le miroir des cases 3, 2, 1.',
      show: ['arr', 'spec'], rows: table(A), chart: { spec: [...bins([0, 4, 0, 0, 0, 0, 0, 4]), say(1.45, 5.1, '1 × 8000 / 8 = 1000 Hz', 'green', 'start'), say(6, 2.4, 'miroir', 'grey')] },
      metrics: { 'Ce qu\'on lit': ['case 1 = 1000 Hz', 'good'] } },
    { name: 'Nyquist : deux mesures par tour', text: 'Pour voir une onde, il faut au moins deux mesures par aller-retour : une en haut, une en bas. La fréquence la plus haute qu\'on peut lire est donc <b>sr / 2</b>, la fréquence de <i>Nyquist</i> : 8000 / 2 = <b>4000 Hz</b>. Une note de 4000 Hz est tout juste vue : ses mesures alternent +1, −1.',
      show: ['arr', 'wave'], rows: table(EDGE), chart: { wave: [line(EDGE, 'blue'), ...dots(EDGE)] },
      metrics: { 'Son joué': '4000 Hz', 'Ce qu\'on lit': 'limite 4000 Hz' } },
    { name: 'Au-dessus : les mesures mentent', text: 'Joue maintenant une note de <b>7000 Hz</b>, au-dessus de Nyquist, toujours mesurée 8000 fois par seconde. Les 8 mesures : 0, −0,71, −1, −0,71, 0, 0,71, 1, 0,71. Ce sont celles de la note de 1000 Hz, retournées. Par ces points passe aussi une onde lente (en rouge) : le tableau ne peut pas dire laquelle des deux a été jouée.',
      show: ['arr', 'wave'], rows: table(HIGH), cells: { arr: { '2,*': 'hot' } }, chart: { wave: [line(HIGH, 'blue'), line(tone(1, Math.sin, -1), 'red', true), ...dots(HIGH)] },
      metrics: { 'Son joué': '7000 Hz', 'Ce qu\'on lit': '?' } },
    { name: 'Le fantôme dans le spectre', text: 'La DFT de ces mesures remplit la case 1 : elle lit <b>1000 Hz</b>, une note jamais jouée. C\'est l\'<i>aliasing</i>. Pour un son entre sr / 2 et sr : fréquence lue = <b>sr − fréquence jouée</b> = 8000 − 7000. Le dépôt fait le même essai : 7000 Hz mesuré à 10 000 Hz se lit 3000 Hz. Parade : un filtre passe-bas retire tout ce qui dépasse sr / 2 <b>avant</b> de mesurer, ou avant de réduire la cadence.',
      show: ['arr', 'spec'], rows: table(HIGH), cells: { arr: { '2,*': 'hot' } }, chart: { spec: [...nyq(5.6), say(4.12, 4.2, 'Nyquist', 'grey', 'start'), ...bins([0, 4, 0, 0, 0, 0, 0, 4], 'red'), say(1.45, 5.1, 'lu : 1000 Hz', 'red', 'start'), { arrow: [[6.6, 2.6], [1.45, 2.6]], color: 'red' }, say(7.5, 5.1, 'joué : 7000 Hz', 'blue', 'end')] },
      metrics: { 'Ce qu\'on lit': ['lu 1000 Hz', 'bad'] } },
    { name: 'Entre deux cases', text: 'Chaque case couvre <b>sr / N</b> hertz : ici 8000 / 8 = 1000 Hz. Une note de 1500 Hz tombe entre la case 1 et la case 2 : son énergie s\'étale sur toutes les cases (1,5 puis 2,85, 2,41, 0,85 et 0,67). On voit qu\'il y a un son entre 1000 et 2000 Hz, pas lequel.',
      show: ['spec'], chart: { spec: [...bins([1.5, 2.85, 2.41, 0.85, 0.67, 0.85, 2.41, 2.85]), say(2.5, 4.75, 'une case = 1000 Hz', 'green', 'start')] },
      metrics: { 'Son joué': '1500 Hz', 'Ce qu\'on lit': 'case de 1000 Hz' } },
    { name: 'Écouter plus longtemps', text: 'Prends N = 16 mesures, soit 2 ms : les cases sont espacées de 8000 / 16 = <b>500 Hz</b>, et 1500 Hz tombe pile sur la case 3 (3 × 500). Plus la tranche mesurée est longue, plus la lecture des fréquences est fine. Une FFT de 1024 mesures à 16 000 Hz donne 16 000 / 1024 = <b>15,6 Hz</b> par case.',
      show: ['fine'], chart: { fine: [...nyq(11.2), say(4.12, 6, 'Nyquist', 'grey', 'start'), ...[0, 0, 0, 8, 0, 0, 0, 0, 0].map((m, k) => ({ bar: [k / 2, m], width: 0.3, color: 'green', label: String(m) })), say(1.75, 9.6, '3 × 500 = 1500 Hz', 'green', 'start')] },
      metrics: { 'Ce qu\'on lit': ['case de 500 Hz', 'good'] } },
  ],
}
}
