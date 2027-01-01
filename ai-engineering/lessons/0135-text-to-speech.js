// The scene of the lesson: one character, « 6 », followed through the three stages of a TTS until it is 6600 audio samples.
// From the repo: the three stages (text frontend, acoustic model, vocoder), the sentence « … at 6 pm », normalise before phonemising,
// the durations per phoneme of its code/main.py (S 6, IH 5, K 5 frames) and its hop of 12.5 ms = 300 samples at 24 kHz, a mel of 80 bands,
// Tacotron 2 frame by frame against FastSpeech 2 in one pass (10 times faster), and the CER table (true voice 1.2 %, Kokoro 1.8 %, F5-TTS 2.1 %, VITS 3.1 %, XTTS v2 3.5 %).
// Recomputed here: « six » = S IH K S (its ARPAbet spelling; the repo's toy table gives the same for s, i, x), 6 + 5 + 5 + 6 = 22 frames,
// 22 × 12.5 = 275 ms, 22 × 80 = 1760 mel values, 22 × 300 = 6600 samples. S 0–75 ms, IH 75–137.5, K 137.5–200, S 200–275.
// Invented drawings, said so in the page: which mel cells are lit (S high, IH low, K a silence then a burst) and the shape of the waveform.
// Top of the picture: the text and its phonemes as tokens. Below, one picture per step at the same place:
// dur (frames per phoneme), mel (one column per frame), wav (the samples), cer (the check by an ASR).
// Blue is what the acoustic model predicts (durations, mel energy), green the audio samples, grey what is not made yet or the true voice, red the frame being waited for.
// P(x, y): a place on screen, in grid units. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const K = Math.cos(Math.PI / 6) * 2
const P = (sx, sy) => [sy + sx / K, sy - sx / K]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const PH = ['S', 'IH', 'K', 'S'], DUR = [6, 5, 5, 6], START = [0, 6, 11, 16]
// the mel: a header row, then 5 bands (high at the top) × 22 frames; which cells hold energy is an invented illustration
const HEAD = Array.from({ length: 22 }, (_, c) => (START.includes(c) ? PH[START.indexOf(c)] : ''))
const MEL = (upTo = 22, head = HEAD) => [head, ...Array.from({ length: 5 }, () => Array(22).fill(''))].map((row, r) => row.map((v, c) => (c < upTo || r === 0 ? v : '')))
const lit = (upTo = 22) => {
  const cells = {}
  for (let c = 0; c < upTo; c++) {
    const rows = c < 6 || c >= 16 ? [1, 2] : c < 11 ? [4, 5] : c >= 14 ? [2, 3] : []
    rows.forEach((r) => { cells[`${r},${c}`] = 'on' })
  }
  return cells
}
// the waveform, drawn by hand: a hiss for S, a regular wave for IH, a silence then a burst for K
const hiss = (t) => Math.sin(t * 12.9898) * Math.sin(t * 78.233) * Math.sin(t * 3.7)
const wave = (t) => t < 75 || t >= 200 ? 0.42 * hiss(t) : t < 137.5 ? Math.sin(Math.PI * (t - 75) / 62.5) * (0.7 * Math.sin(2 * Math.PI * t / 8) + 0.3 * Math.sin(2 * Math.PI * t / 2)) : t < 172 ? 0 : 0.9 * Math.exp(-(t - 172) / 9) * hiss(t * 1.7)
const sound = (color, dash) => ({ curve: Array.from({ length: 1101 }, (_, i) => [i / 4, 1.3 + wave(i / 4)]), color, dash })
const cuts = [75, 137.5, 200].map((t) => ({ seg: [[t, 0.1], [t, 2.5]], dash: true, color: 'grey' }))
const names = [37, 106, 169, 237].map((t, n) => say(t, 2.32, PH[n], 'blue'))
const TOK = ['txt', 'norm', 'p1', 'p2', 'p3', 'p4']
window.SCENE = {
  nodes: {
    txt: { at: P(-1.5, -9.2), kind: 'token', text: '6', label: 'texte' },
    norm: { at: P(1.5, -9.2), kind: 'token', text: 'six' },
    p1: { at: P(-3, -6.2), kind: 'token', text: 'S' },
    p2: { at: P(-1, -6.2), kind: 'token', text: 'IH' },
    p3: { at: P(1, -6.2), kind: 'token', text: 'K' },
    p4: { at: P(3, -6.2), kind: 'token', text: 'S' },
    dur: { at: P(0, 0), kind: 'chart', w: 10, h: 4.4, x: [0.2, 4.8], y: [-1.6, 8.6], axes: { y: 'trames' }, label: 'durée de chaque phonème' },
    mel: { at: P(0, -0.4), kind: 'matrix', cw: 19, rows: MEL(0), label: 'mel : 1 colonne = 1 trame' },
    wav: { at: P(0, 0), kind: 'chart', w: 10, h: 4.4, x: [-5, 280], y: [0, 2.6], ticks: { x: [75, 137.5, 200, 275] }, axes: { x: 'ms' }, label: 'la waveform : 6600 mesures' },
    cer: { at: P(0, 0), kind: 'chart', w: 10, h: 4.4, x: [0.2, 5.8], y: [-0.9, 4.6], ticks: { y: [1, 2, 3] }, axes: { y: 'CER (%)' }, label: 'erreurs relues par un ASR' },
  },
  links: [['txt', 'norm'], ['norm', 'p1'], ['norm', 'p2'], ['norm', 'p3'], ['norm', 'p4']],
  metrics: ['Étage', 'Ce qui sort', 'Compte'],
  steps: [
    { name: 'Du texte à 6600 nombres', text: 'Un <i>TTS</i> (<i>text-to-speech</i>, la synthèse vocale) reçoit du texte et doit rendre une <i>waveform</i> : la liste des hauteurs du son, ici 24 000 par seconde. Pour dire « 6 » en 275 ms, il faut inventer 6600 nombres à partir d\'un seul caractère. Personne ne fait ce saut d\'un coup : on passe par <b>trois étages</b>.',
      show: ['txt', 'wav'], chart: { wav: [sound('grey'), say(137, 2.35, '6600 nombres à produire', 'grey')] },
      metrics: { 'Étage': '–', 'Ce qui sort': '–', 'Compte': '1 caractère' } },
    { name: 'Étage 1 : écrire en toutes lettres', text: 'Le <i>text frontend</i> (l\'étage du texte) commence par <b>normaliser</b> : chiffres, dates et abréviations sont réécrits en mots. « 6 » devient « six ». Sans cela, « 2026 » peut sortir « two zero two six » et « Dr. » « drive » au lieu de « doctor ». Cette réécriture se fait <b>avant</b> tout le reste.',
      show: ['txt', 'norm'], flow: [['txt', 'norm']], badge: { norm: 'en mots' },
      metrics: { 'Étage': '1 · texte', 'Ce qui sort': '« six »', 'Compte': '1 mot' } },
    { name: 'Des lettres aux phonèmes', text: 'Les lettres ne disent pas les sons : « six » a 3 lettres et <b>4 sons</b>, car le x se prononce K puis S. Le frontend traduit donc le mot en <i>phonèmes</i>, les sons de base d\'une langue (39 en anglais dans l\'alphabet ARPAbet) : <b>S IH K S</b>. C\'est cette suite de sons, pas les lettres, que lit l\'étage suivant.',
      show: TOK, state: { p3: 'on', p4: 'on' }, link: { 'norm>p3': 'x', 'norm>p4': 'x' },
      metrics: { 'Ce qui sort': 'S IH K S', 'Compte': '4 phonèmes' } },
    { name: 'Étage 2 : combien dure chaque son', text: 'Le <b>modèle acoustique</b> décide d\'abord du rythme. Un <i>duration predictor</i> (prédicteur de durées) donne à chaque phonème un nombre entier de <b>trames</b> (<i>frames</i>), des tranches de 12,5 ms. Ici, avec les durées du code du dépôt : S 6, IH 5, K 5, S 6. Total 22 trames, soit 22 × 12,5 = <b>275 ms</b>.',
      show: [...TOK, 'dur'], chart: { dur: [...DUR.map((d, n) => ({ bar: [n + 1, d], width: 0.55, color: 'blue', label: String(d) })), ...PH.map((p, n) => say(n + 1, -1, p, 'blue')), say(4.7, 7.7, '6 + 5 + 5 + 6 = 22 trames', 'blue', 'end')] },
      metrics: { 'Étage': '2 · acoustique', 'Ce qui sort': '6, 5, 5, 6', 'Compte': '22 trames = 275 ms' } },
    { name: 'Une colonne de mel par trame', text: 'Rappel : un <i>mel spectrogram</i> est un tableau, une colonne par tranche de temps, qui dit combien d\'énergie il y a dans chaque bande de fréquences (graves en bas, aigus en haut). Le modèle acoustique en remplit une colonne par trame : 22 colonnes de 80 bandes, soit 22 × 80 = <b>1760 nombres</b>. Ici 5 bandes, cases allumées inventées : le S siffle dans l\'aigu, la voyelle IH est grave.',
      show: [...TOK, 'mel'], rows: { mel: MEL() }, cells: { mel: lit() },
      metrics: { 'Ce qui sort': 'mel 22 × 80', 'Compte': '1760 nombres' } },
    { name: 'Étage 3 : le vocoder', text: 'Le mel dit quelles fréquences sont présentes, pas la hauteur du son à chaque instant. Le <i>vocoder</i> (HiFi-GAN par exemple) est un réseau de neurones qui transforme chaque trame en mesures audio. À 24 000 mesures par seconde, une trame de 12,5 ms en vaut 0,0125 × 24 000 = <b>300</b>. Donc 22 × 300 = <b>6600 mesures</b> : le fichier son. (Forme dessinée à la main.)',
      show: [...TOK, 'wav'], chart: { wav: [...cuts, sound('green'), ...names, say(137, 0.3, '1 trame = 300 mesures', 'green')] },
      metrics: { 'Étage': '3 · vocoder', 'Ce qui sort': 'waveform', 'Compte': ['22 × 300 = 6600', 'good'] } },
    { name: 'Trame par trame, ou tout d\'un coup', text: 'Tacotron 2 (2017) est <i>autoregressive</i> : il écrit la trame 10 à partir des 9 précédentes, donc 22 calculs à la suite, et il dérape sur les longs textes. FastSpeech 2 (2020) connaît les durées d\'avance : il sait déjà que les colonnes 7 à 11 sont IH et les calcule <b>toutes en une passe</b>, environ 10 fois plus vite, avec un rythme un peu plus raide.',
      show: [...TOK, 'mel'], rows: { mel: MEL(9) }, cells: { mel: { ...lit(9), '*,9': 'hot' } }, badge: { mel: 'trame 10 : attend les 9 autres' }, state: { mel: 'hot' },
      metrics: { 'Étage': '2 · acoustique', 'Ce qui sort': 'Tacotron 2', 'Compte': ['22 calculs à la suite', 'bad'] } },
    { name: 'Vérifier : faire relire la voix', text: 'Pour savoir si la voix est compréhensible, on la fait transcrire par un <i>ASR</i> (reconnaissance vocale, Whisper) et on compte les caractères faux : le <i>CER</i> (<i>character error rate</i>). 2 caractères faux sur 100 = 2 %. Chiffres du dépôt : une vraie voix 1,2 %, Kokoro 1,8 %, F5-TTS 2,1 %. Le naturel, lui, se note de 1 à 5 par des auditeurs : le <i>MOS</i>.',
      show: ['cer'], chart: { cer: [...[1.2, 1.8, 2.1, 3.1, 3.5].map((v, n) => ({ bar: [n + 1, v], width: 0.6, color: n ? 'blue' : 'grey', label: String(v).replace('.', ',') })), ...['vraie voix', 'Kokoro', 'F5-TTS', 'VITS', 'XTTS v2'].map((m, n) => say(n + 1, -0.55, m, n ? 'blue' : 'grey'))] },
      metrics: { 'Étage': 'contrôle', 'Ce qui sort': 'CER', 'Compte': 'Kokoro : 1,8 %' } },
  ],
}
}
