// The scene of the lesson: one sentence through a translation model, then its BLEU score worked by hand.
// From the repo's lesson and its code/main.py: the pipeline (NLLB-200, src_lang, the forced target-language token), and BLEU as
// clipped n-gram precisions for n = 1 to 4, their geometric mean, times the brevity penalty exp(1 − reference length / output length);
// chrF in the simplified form of that code (character n-grams 1 to 6, beta = 2).
// Invented here: the sentences. Source « the pump runs in the cellar . », reference « la pompe tourne dans la cave . » and the three
// outputs scored against it. Their figures are recomputed below with those formulas: precisions 6/7, 4/6, 2/5, 1/4 and BLEU 48.9;
// 2/7 then 0 for the repeated word; penalty 0.47 and BLEU 47.2 for the short output; chrF 71.7 (computed once in Python, a constant here).
// The picture: the source as a line of text, the model as a laptop, each output word as a token (green: found in the reference, red: not),
// the reference as a table of words right above them, the precisions as bars, the brevity penalty as a curve.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const REF = ['la', 'pompe', 'tourne', 'dans', 'la', 'cave', '.'], OUT = ['la', 'pompe', 'marche', 'dans', 'la', 'cave', '.']
const grams = (words, n) => words.slice(0, words.length - n + 1).map((_, i) => words.slice(i, i + n).join(' '))
// clipped precision: a word sequence of the output counts at most as often as it appears in the reference
const precision = (out, n) => {
  const left = {}
  grams(REF, n).forEach((g) => { left[g] = (left[g] || 0) + 1 })
  const all = grams(out, n)
  return [all.filter((g) => left[g]-- > 0).length, all.length]
}
const penalty = (length) => (length >= REF.length ? 1 : Math.exp(1 - REF.length / length))
const bleu = (out) => { const ps = [1, 2, 3, 4].map((n) => precision(out, n)); return ps.some(([hit]) => !hit) ? 0 : 100 * penalty(out.length) * Math.exp(ps.reduce((sum, [hit, all]) => sum + Math.log(hit / all), 0) / 4) }
const fr = (v, digits = 1) => v.toFixed(digits).replace('.', ',')
const bars = (out) => [1, 2, 3, 4].map((n) => { const [hit, all] = precision(out, n); return { bar: [n, hit / all], color: 'green', label: `${hit}/${all}` } })
const LA = Array(7).fill('la'), SHORT = REF.slice(0, 4), CHRF = 71.7
// seven places, folded in two rows; the reference's table has the same columns
const spot = (n, top) => P(1.1 * (n % 4) - 1.65, top + 0.9 * Math.floor(n / 4))
const CHART = { at: P(0, 7.4), kind: 'chart', w: 6.5, h: 2.4 }
const nodes = {
  src: { at: P(0, 0.3), kind: 'matrix', cw: 236, rows: [['the pump runs in the cellar .']], label: 'source (anglais)' },
  model: { at: P(-0.4, 3.0), kind: 'laptop', size: 1.5, color: 'blue', label: 'modèle (NLLB-200)' },
  lang: { at: P(1.9, 3.4), kind: 'token', color: 'yellow', text: 'fra_Latn' },
  ref: { at: P(0, 1.5), kind: 'matrix', cw: 84, rows: [REF.slice(0, 4), [...REF.slice(4), '']], label: 'référence (traduction humaine)' },
  tourne: { at: spot(2, 3.25), kind: 'token', color: 'white', text: 'tourne' },
  prec: { ...CHART, x: [0.5, 6.6], y: [0, 1.2], ticks: { x: [1, 2, 3, 4], y: [0.5, 1] }, label: 'précision, par taille de suite (en mots)' },
  bp: { ...CHART, x: [0, 9.5], y: [0, 1.2], ticks: { x: [2, 4, 7], y: [0.5, 1] }, label: 'pénalité selon le nombre de mots sortis',
    draw: [{ curve: Array.from({ length: 35 }, (_, i) => [1 + i / 4, penalty(1 + i / 4)]), color: 'ink' }, { seg: [[7, 0], [7, 1]], dash: true, color: 'grey' }, { text: [7.15, 0.2], label: 'référence', color: 'grey', anchor: 'start' }] },
  vs: { ...CHART, x: [0.3, 2.7], y: [0, 120], ticks: { y: [50, 100] }, label: 'la même sortie, deux barèmes' },
}
OUT.forEach((word, n) => { nodes['o' + n] = { at: spot(n, 3.25), kind: 'token', color: 'white', text: word } })
LA.forEach((word, n) => { nodes['la' + n] = { at: spot(n, 3.25), kind: 'token', color: 'white', text: word } })
const OUTS = OUT.map((_, n) => 'o' + n), LAS = LA.map((_, n) => 'la' + n)
const BELOW = Object.fromEntries(OUTS.map((id, n) => [id, spot(n, 6.2)]))
const FOUND = Object.fromEntries(OUTS.map((id, n) => [id, n === 2 ? 'hot' : 'ok']))
const MATCHED = { ref: { '0,0': 'ok', '0,1': 'ok', '0,3': 'ok', '1,0': 'ok', '1,1': 'ok', '1,2': 'ok' } }
const SCORE = bleu(OUT)
window.SCENE = {
  nodes,
  links: [['src', 'model'], ['lang', 'model']],
  metrics: ['Sortie', 'Mots retrouvés', 'BLEU'],
  legend: { 'retrouvé dans la référence': '#2e7d32', 'absent ou pénalisé': '#c4242a' },
  steps: [
    { name: 'Une phrase entre, une phrase sort', text: 'Un traducteur moderne est un transformer <i>encoder-decoder</i> entraîné sur des phrases déjà traduites (<i>parallel text</i>). L\'encoder lit la source ; le decoder écrit la traduction un morceau de mot après l\'autre, en regardant la source par attention. Exemple inventé pour cette leçon : on lui donne « the pump runs in the cellar . » et il sort « la pompe marche dans la cave . »',
      show: ['src', 'model', ...OUTS], at: BELOW, flow: [{ path: ['src', 'model'] }, { path: ['model', 'o1'] }],
      metrics: { Sortie: '7 mots', 'Mots retrouvés': '–', BLEU: '–' } },
    { name: 'Lui dire les deux langues', text: 'Un modèle comme NLLB-200 traduit entre 200 langues et ne devine pas lesquelles tu veux. Tu donnes la langue source au <i>tokenizer</i> (<code>src_lang="eng_Latn"</code>) et tu forces le premier token du décodeur : <code>fra_Latn</code>. Sans ce réglage, la sortie peut arriver dans une autre langue, fluide et fausse : c\'est l\'<i>off-target generation</i>.',
      show: ['src', 'model', 'lang', ...OUTS], at: BELOW, state: { lang: 'on' }, badge: { src: 'eng_Latn', lang: 'langue cible' } },
    { name: 'Compter les mots retrouvés', text: 'Pour noter la sortie, on la compare à une <b>référence</b>, la traduction d\'un humain : « la pompe tourne dans la cave . ». <i>BLEU</i> compte d\'abord les mots de la sortie présents dans la référence (le point compte pour un mot) : 6 sur 7, seul « marche » manque. Précision sur 1 mot : 6/7 ≈ <b>0,86</b>.',
      show: ['ref', ...OUTS, 'prec'], state: FOUND, cells: MATCHED, chart: { prec: bars(OUT).slice(0, 1) },
      metrics: { 'Mots retrouvés': '6 sur 7' } },
    { name: 'Puis les suites de 2, 3, 4 mots', text: 'Des mots seuls ne disent rien de l\'ordre. BLEU refait donc le compte sur les suites de mots voisins (<i>n-grams</i>). Suites de 2 : « la pompe », « dans la », « la cave », « cave . » sont dans la référence, « pompe marche » et « marche dans » non : <b>4/6</b>. Suites de 3 : <b>2/5</b>. Suites de 4 : <b>1/4</b>. Un seul mot différent casse toutes les suites qui passent par lui.',
      show: ['ref', ...OUTS, 'prec'], state: FOUND, cells: MATCHED, chart: { prec: bars(OUT) },
      metrics: { 'Mots retrouvés': '6/7, 4/6, 2/5, 1/4' } },
    { name: 'Le score : une moyenne géométrique', text: 'On multiplie les quatre précisions et on prend la racine quatrième : 6/7 × 4/6 × 2/5 × 1/4 ≈ 0,057, dont la racine quatrième vaut 0,49. BLEU = <b>48,9</b> sur 100. Une seule précision à zéro met tout à zéro. Repères du dépôt, mesurés sur tout un jeu de phrases : 30 utilisable, 40 bon, 50 exceptionnel ; moins d\'un point d\'écart, c\'est du bruit.',
      show: ['ref', ...OUTS, 'prec'], state: FOUND, cells: MATCHED,
      chart: { prec: [...bars(OUT), { seg: [[3.5, SCORE / 100], [6.6, SCORE / 100]], dash: true, color: 'ink' }, { text: [6.55, 0.62], label: 'BLEU ' + fr(SCORE), anchor: 'end' }] },
      metrics: { BLEU: fr(SCORE) } },
    { name: 'Tricher en répétant : le clipping', text: 'Une sortie « la la la la la la la » : ses 7 mots existent tous dans la référence. BLEU plafonne donc chaque mot à son nombre d\'apparitions dans la référence (<i>clipping</i>) : « la » y figure 2 fois, donc 2 retrouvés sur 7, soit 0,29. Et la suite « la la » n\'y existe pas : précision 0 dès les suites de 2 mots, BLEU = <b>0</b>.',
      show: ['ref', ...LAS, 'prec'], state: Object.fromEntries(LAS.map((id, n) => [id, n < 2 ? 'ok' : 'hot'])), cells: { ref: { '0,0': 'ok', '1,0': 'ok' } }, chart: { prec: bars(LA) },
      metrics: { Sortie: '7 fois « la »', 'Mots retrouvés': '2 sur 7', BLEU: [fr(bleu(LA), 0), 'bad'] } },
    { name: 'Tricher en s\'arrêtant tôt : la brevity penalty', text: 'Une sortie « la pompe tourne dans » : tout ce qu\'elle dit est juste, les quatre précisions valent 1. Mais la moitié de la phrase manque. BLEU multiplie donc par une pénalité quand la sortie (4 mots) est plus courte que la référence (7) : e<sup>1 − 7/4</sup> = e<sup>−0,75</sup> ≈ 0,47 (e ≈ 2,718). BLEU = <b>47,2</b>. Sortie aussi longue ou plus longue : pénalité 1, rien n\'est retiré.',
      show: ['ref', 'o0', 'o1', 'tourne', 'o3', 'bp'], state: { o0: 'ok', o1: 'ok', tourne: 'ok', o3: 'ok' }, cells: { ref: { '0,*': 'ok', '1,0': 'hot', '1,1': 'hot', '1,2': 'hot' } },
      chart: { bp: [{ dot: [4, penalty(4)], color: 'red' }, { text: [3.6, 0.58], label: fr(penalty(4), 2), color: 'red', anchor: 'end' }] },
      metrics: { Sortie: '4 mots sur 7', 'Mots retrouvés': '4 sur 4', BLEU: fr(bleu(SHORT)) } },
    { name: 'Ce que BLEU ne voit pas', text: 'Retour à la première sortie. « marche » et « tourne » disent la même chose, et BLEU a pourtant retiré la moitié des points : il compte des mots identiques, pas le sens. <i>chrF</i> fait le même compte sur des suites de lettres, plus indulgent (71,7 ici, formule simplifiée du dépôt). En production on ajoute une métrique apprise, COMET, ou un LLM qui juge, et on contrôle à part ce qu\'aucun score ne signale : contenu inventé, mauvaise langue, « tu » au lieu de « vous ».',
      show: ['ref', ...OUTS, 'vs'], state: FOUND, cells: MATCHED,
      chart: { vs: [{ bar: [1, SCORE], color: 'grey', label: 'BLEU ' + fr(SCORE), width: 0.7 }, { bar: [2, CHRF], color: 'grey', label: 'chrF ' + fr(CHRF), width: 0.7 }] },
      metrics: { Sortie: '7 mots', 'Mots retrouvés': '6 sur 7', BLEU: fr(SCORE) } },
  ],
}
}
