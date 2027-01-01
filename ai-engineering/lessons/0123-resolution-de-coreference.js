// The scene of the lesson: coreference resolution. The scoring rule is that of the repo's code/main.py (its toy pronoun resolver):
// +1 if the pronoun and the candidate have the same number, +1 if their genders agree (or one is unknown), −2 if they clash,
// and −2 per sentence between them; the candidates are the names and noun phrases before the pronoun; a tie goes to the first candidate.
// The repo's rule also has a tiny term per word of distance (0,01): it is left out here, it changes no result of this scene.
// Invented for this lesson: the two small texts (« Ada Stone leads the company. She hired Tom Reed. It pays him well. » and
// « Ada Stone thanked Eva Park. She had helped. »), hence every score, computed from the rule; and the three bars of the last step (0,2 / 0,7 / 0,1).
// Each mention is a token, a link goes from a pronoun to its antecedent, the scores of the candidates are a matrix, the entities a matrix, the learned scores bars.
// Blue = the pronoun being resolved, green = the antecedent chosen, red = an error. P(column, row): a place on screen.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const LINKS = [['she', 'ada'], ['it', 'comp'], ['him', 'tom'], ['xs', 'xa'], ['xs', 'xe']]
const only = (...keep) => LINKS.map(([a, b]) => `${a}>${b}`).filter((l) => !keep.includes(l))
const DOC = ['ada', 'comp', 'she', 'tom', 'it', 'him'], HARD = ['xa', 'xe', 'xs']
const HEAD = ['candidat', 'nombre', 'genre', 'écart', 'score']
const table = (...rows) => ({ tab: [HEAD, ...rows, ...Array(3 - rows.length).fill(['', '', '', '', ''])] })
window.SCENE = {
  nodes: {
    ada: { at: P(0.4, 0), kind: 'token', text: 'Ada Stone' },
    comp: { at: P(2.4, 0), kind: 'token', text: 'the company' },
    she: { at: P(0.4, 2.3), kind: 'token', text: 'She' },
    tom: { at: P(3.3, 2.3), kind: 'token', text: 'Tom Reed' },
    it: { at: P(0.8, 4.6), kind: 'token', text: 'It' },
    him: { at: P(3.1, 4.6), kind: 'token', text: 'him' },
    xa: { at: P(0.4, 0), kind: 'token', text: 'Ada Stone' },
    xe: { at: P(3.1, 0), kind: 'token', text: 'Eva Park' },
    xs: { at: P(1.75, 2.6), kind: 'token', text: 'She' },
    tab: { at: P(1.85, 8.1), kind: 'matrix', cw: 76, rows: [HEAD, ['', '', '', '', ''], ['', '', '', '', ''], ['', '', '', '', '']], label: 'Score des candidats' },
    ent: { at: P(1.85, 8.1), kind: 'matrix', cw: 170, rows: [['entité', 'ses mentions'], ['1', 'Ada Stone, She'], ['2', 'the company, It'], ['3', 'Tom Reed, him']], label: 'Les clusters' },
    bars: { at: P(1.85, 7.6), kind: 'chart', w: 7, h: 3, x: [0, 3], y: [0, 1], ticks: { y: [0.5, 1] }, axes: { y: 'score appris' } },
  },
  links: LINKS,
  metrics: ['Mentions', 'Entités', 'Liens justes'],
  legend: { 'pronom à résoudre': '#1d5fbf', 'antécédent choisi': '#2e7d32', 'erreur': '#c4242a' },
  steps: [
    { name: 'Six mentions, deux noms', text: 'Texte inventé : « Ada Stone leads the company. She hired Tom Reed. It pays him well. » Six morceaux de texte désignent quelqu\'un ou quelque chose : ce sont des <i>mentions</i>. La NER (leçon sur les entités nommées) ne repère que les noms propres : 2 mentions sur 6. Tout ce que le texte dit de « She », « It » et « him » lui échappe.',
      show: DOC, cut: only(), badge: { ada: 'PER', tom: 'PER' },
      metrics: { Mentions: '6', 'Entités': '–', 'Liens justes': '–' } },
    { name: 'Trois sortes de mentions', text: 'Une mention est un nom propre (« Ada Stone »), un groupe nominal (« the company ») ou un pronom (« She », « It », « him »). La <i>coreference resolution</i> (résolution de coréférence) relie toutes les mentions qui désignent la même chose du monde réel. Ici il y a trois choses : une femme, une entreprise, un homme.',
      show: DOC, cut: only(), badge: { ada: 'nom', tom: 'nom', comp: 'groupe nominal', she: 'pronom', it: 'pronom', him: 'pronom' },
      metrics: { 'Entités': '3' } },
    { name: 'Qui peut être « She » ?', text: 'On prend les pronoms un par un. Pour « She », les <i>candidats</i> sont les noms et groupes nominaux placés avant lui : « Ada Stone » et « the company ». « Tom Reed » vient après : il est hors jeu. La mention d\'avant à laquelle un pronom renvoie s\'appelle son <i>antécédent</i>.',
      show: DOC, cut: only(), state: { she: 'on' }, badge: { she: '?', ada: 'candidat', comp: 'candidat' } },
    { name: 'Un score par candidat', text: 'La règle du dépôt note chaque candidat. Même nombre (singulier, pluriel) : +1. Même genre : +1, genres contraires : −2. Et −2 par phrase d\'écart. « Ada Stone » : +1 +1 −2 = <b>0</b>. « the company » est neutre, « She » féminin : +1 −2 −2 = <b>−3</b>. Le meilleur score gagne : She → Ada Stone.',
      show: [...DOC, 'tab'], cut: only('she>ada'), lit: ['she>ada'], state: { she: 'on', ada: 'ok' }, badge: { ada: '0', comp: '−3' },
      rows: table(['Ada', '+1', '+1', '−2', '0'], ['company', '+1', '−2', '−2', '−3']), cells: { tab: { '1,*': 'ok' } },
      metrics: { 'Liens justes': '1 sur 1' } },
    { name: 'L\'accord bat la proximité', text: '« It » est neutre, en phrase 3. « Tom Reed » est le plus proche (1 phrase), mais masculin : +1 −2 −2 = −3. « the company » est à 2 phrases, mais neutre : +1 +1 −4 = <b>−2</b>. « Ada Stone » : +1 −2 −4 = −5. L\'entreprise gagne d\'un point : le genre pèse plus qu\'une phrase d\'écart.',
      show: [...DOC, 'tab'], cut: only('she>ada', 'it>comp'), lit: ['it>comp'], state: { it: 'on', comp: 'ok' }, badge: { ada: '−5', comp: '−2', tom: '−3' },
      rows: table(['Ada', '+1', '−2', '−4', '−5'], ['company', '+1', '+1', '−4', '−2'], ['Tom', '+1', '−2', '−2', '−3']), cells: { tab: { '2,*': 'ok' } },
      metrics: { 'Liens justes': '2 sur 2' } },
    { name: 'Des liens aux clusters', text: '« him » donne 0 à « Tom Reed » et −5 aux deux autres : troisième lien. On regroupe ensuite tout ce qui est relié, de proche en proche : chaque groupe est un <i>cluster</i>, c\'est-à-dire une entité. Six mentions, trois entités. Ce que le texte dit de « She » est maintenant rangé sous Ada Stone.',
      show: [...DOC, 'ent'], cut: only('she>ada', 'it>comp', 'him>tom'), badge: { ada: 'entité 1', comp: 'entité 2', tom: 'entité 3' },
      metrics: { 'Liens justes': ['3 sur 3', 'good'] } },
    { name: 'Là où la règle casse', text: 'Autre texte inventé : « Ada Stone thanked Eva Park. She had helped. » Les deux femmes ont le même score : +1 +1 −2 = 0. À égalité, la règle prend la première, Ada Stone. Or celle qu\'on remercie est celle qui a aidé : Eva Park. Le genre et la distance ne suffisent pas, il faut le sens de la phrase.',
      show: [...HARD, 'tab'], cut: only('xs>xa'), lit: ['xs>xa'], state: { xs: 'on', xa: 'hot' }, badge: { xa: '0', xe: '0' },
      rows: table(['Ada', '+1', '+1', '−2', '0'], ['Eva', '+1', '+1', '−2', '0']), cells: { tab: { '1,*': 'hot' } },
      metrics: { Mentions: '3', 'Entités': '2', 'Liens justes': ['0 sur 1', 'bad'] } },
    { name: 'Un score appris', text: 'Les modèles actuels gardent la même recherche mais apprennent le score sur des textes annotés. Pour chaque mention, un réseau note chaque mention d\'avant, plus le choix « aucun antécédent », d\'après le sens des mots autour. Barres inventées pour l\'exemple : 0,7 pour Eva Park, 0,2 pour Ada Stone, 0,1 pour « aucun ». Le lien va vers Eva Park.',
      show: [...HARD, 'bars'], cut: only('xs>xe'), lit: ['xs>xe'], state: { xs: 'on', xe: 'ok' },
      chart: { bars: [{ bar: [0.5, 0.2], label: '0,2' }, { bar: [1.5, 0.7], color: 'green', label: '0,7' }, { bar: [2.5, 0.1], label: '0,1' }, { text: [0.5, -0.17], label: 'Ada Stone' }, { text: [1.5, -0.17], label: 'Eva Park' }, { text: [2.5, -0.17], label: 'aucun' }] },
      metrics: { 'Liens justes': ['1 sur 1', 'good'] } },
  ],
}
}
