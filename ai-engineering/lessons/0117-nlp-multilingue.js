// The scene of the lesson: one model for many languages, and how what it learns in English serves a language with no labelled data.
// From the repo's lesson: « English has billions of labeled examples, Urdu thousands, Maithili almost none » (step 1, bars on a scale of powers of ten,
// heights illustrative), the piece « anti » shared by English and Italian, the sentences « The cat is sleeping. », « Le chat dort. », « The dog is barking. »,
// zero-shot then few-shot with 100 to 500 examples (95 to 98 % of the English baseline), a Hindi sentence needing 3 to 5 times the tokens of English,
// and the toy of its code: three traits per language (word order, script, family), likeness = identical traits / 3, simulated accuracy = 45 % + 45 % × likeness.
// Recomputed here with my own lines (the repo's code was read, not run): target Marathi: Hindi 3/3, English 0/3; target Urdu: Hindi 2/3 → 75 %, Arabic 1/3 → 60 %, English 0/3 → 45 %.
// Invented examples: the words antivirus / antigelo, their cut and the numbers of the vocabulary table; the three 2-D sentence vectors of length 1
// (0,8 ; 0,6), (0,6 ; 0,8), (0,96 ; −0,28), cosines 0,96 and 0,60; every point of the classification plot and its two lines x + y = 1 and x + y = 0,8;
// the sentence of 4 words cut in 5 tokens (English) and 16 (Hindi); the four accuracies 94, 90, 86, 50 and their mean 80.
// Blue is what was learnt or labelled in English, green what works, red what fails or costs.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const bars = (list, under) => list.flatMap(([name, value, color, label], k) => [{ bar: [k + 1, value], label, color }, say(k + 1, under, name, 'ink')])
const EN_POS = [[0.7, 0.8], [0.9, 0.5], [0.6, 0.6], [0.85, 0.85]], EN_NEG = [[0.2, 0.3], [0.4, 0.2], [0.1, 0.6], [0.3, 0.45]]
const HI_POS = [[0.75, 0.6], [0.55, 0.75], [0.3, 0.6]], HI_NEG = [[0.25, 0.15], [0.45, 0.3], [0.15, 0.4]]
const english = [...EN_POS, ...EN_NEG].map((p) => ({ dot: p, color: 'blue', r: 4 }))
// the Hindi sentences, judged by the line x + y = limit: green on its right side, red on the wrong one
const hindi = (limit) => [...HI_POS.map((p) => ({ dot: p, r: 8, color: p[0] + p[1] > limit ? 'green' : 'red' })), ...HI_NEG.map((p) => ({ dot: p, r: 8, color: p[0] + p[1] < limit ? 'green' : 'red' }))]
const line = (limit, color) => ({ seg: [[0, limit], [limit, 0]], dash: true, color })
const SIDES = [say(0.98, 0.93, 'positif', 'ink', 'end'), say(0.03, 0.03, 'négatif', 'ink', 'start')]
const CAT = { arrow: [[0, 0], [0.8, 0.6]], color: 'blue' }, CHAT = { arrow: [[0, 0], [0.6, 0.8]], color: 'green' }, DOG = { arrow: [[0, 0], [0.96, -0.28]], color: 'grey' }
const HEAD = ['langue', 'ordre', 'écriture', 'famille']
window.SCENE = {
  nodes: {
    data: { at: P(0, 6.4), kind: 'chart', w: 7, h: 5, x: [0.4, 3.6], y: [0, 12.5], axes: { y: 'exemples étiquetés' } },
    en: { at: P(-1, 1), kind: 'token', text: 'antivirus' }, it: { at: P(1, 1), kind: 'token', text: 'antigelo' },
    virus: { at: P(-1.3, 2.8), kind: 'token', text: 'virus' }, anti: { at: P(0, 2.8), kind: 'token', text: 'anti' }, gelo: { at: P(1.3, 2.8), kind: 'token', text: 'gelo' },
    vocab: { at: P(0, 6), kind: 'matrix', cw: 90, rows: [['morceau', 'numéro'], ['anti', 17], ['virus', 52], ['gelo', 83]], label: 'un seul vocabulaire' },
    space: { at: P(0, 6.4), kind: 'chart', w: 7, h: 6.3, x: [-0.3, 1.3], y: [-0.5, 0.95], label: 'l\'espace des phrases' },
    cls: { at: P(0, 6.4), kind: 'chart', w: 6, h: 6, x: [0, 1], y: [0, 1], label: 'chaque point : une phrase' },
    feat: { at: P(0, 3), kind: 'matrix', cw: 84, rows: [HEAD, ['ourdou', 'SOV', 'arabe', 'indienne'], ['hindi', 'SOV', 'devanagari', 'indienne'], ['arabe', 'VSO', 'arabe', 'sémitique'], ['anglais', 'SVO', 'latine', 'germanique']], label: 'trois traits par langue' },
    acc: { at: P(0, 7.1), kind: 'chart', w: 6, h: 2.6, x: [0.4, 3.6], y: [0, 135], axes: { y: 'exactitude simulée' } },
    tax: { at: P(0, 6.4), kind: 'chart', w: 6, h: 5, x: [0.3, 2.7], y: [0, 19], axes: { y: 'tokens pour 4 mots' } },
    perf: { at: P(0, 6.4), kind: 'chart', w: 7.5, h: 5, x: [0.4, 4.6], y: [0, 110], axes: { y: 'exactitude (%)' } },
  },
  legend: { 'appris en anglais': '#1d5fbf', 'ça marche': '#2e7d32', 'ça rate ou ça coûte': '#c4242a' },
  metrics: ['Langue source', 'Langue cible', 'Résultat'],
  steps: [
    { name: 'Les exemples manquent presque partout', text: 'Pour entraîner un classifieur, il faut des exemples <b>étiquetés</b> : des phrases avec la bonne réponse. L\'anglais en a des milliards, l\'ourdou des milliers, le maïthili presque aucun (les barres sont à l\'échelle des puissances de dix). Un modèle par langue est donc impossible pour la plupart des langues. L\'idée de cette leçon : <b>un seul modèle</b>, entraîné sur beaucoup de langues à la fois.',
      show: ['data'], chart: { data: bars([['anglais', 9, 'blue', 'des milliards'], ['ourdou', 3, 'grey', 'des milliers'], ['maïthili', 0.3, 'red', 'presque rien']], -0.9) },
      metrics: { 'Langue source': 'anglais', 'Langue cible': 'ourdou, maïthili…', 'Résultat': '?' } },
    { name: 'Un seul vocabulaire', text: 'Première pièce : le <i>tokenizer</i> (l\'outil qui coupe le texte en morceaux numérotés) est appris sur le texte de toutes les langues mélangées. Le même morceau sert donc à plusieurs langues : « anti » porte le même numéro dans l\'anglais « antivirus » et dans l\'italien « antigelo » (antigel). Découpe et numéros inventés pour l\'exemple.',
      show: ['en', 'it', 'virus', 'anti', 'gelo', 'vocab'], state: { anti: 'ok' }, badge: { en: 'anglais', it: 'italien', anti: 'le même' }, cells: { vocab: { '1,*': 'ok' } },
      metrics: { 'Langue source': '–', 'Langue cible': '–', 'Résultat': '1 vocabulaire' } },
    { name: 'Un seul espace', text: 'Deuxième pièce : le modèle donne à chaque phrase un vecteur, son <i>embedding</i>. Entraîné sur toutes les langues, il place deux traductions presque au même endroit. Exemple inventé, vecteurs de longueur 1, donc le cosinus se calcule en multipliant case par case puis en additionnant : « The cat is sleeping. » (0,8 ; 0,6) et « Le chat dort. » (0,6 ; 0,8) donnent 0,48 + 0,48 = <b>0,96</b>. Avec « The dog is barking. » (0,96 ; −0,28) : 0,768 − 0,168 = <b>0,60</b>.',
      show: ['space'], chart: { space: [DOG, say(0.5, -0.42, 'The dog is barking.', 'grey'), CAT, say(0.84, 0.5, 'The cat is sleeping.', 'blue', 'start'), CHAT, say(0.6, 0.86, 'Le chat dort.', 'green'), say(0.86, 0.72, 'cosinus 0,96', 'green', 'start'), say(0.66, 0.1, 'cosinus 0,60', 'grey', 'start')] },
      metrics: { 'Résultat': ['cosinus 0,96', 'good'] } },
    { name: 'Zero-shot : appris en anglais, servi en hindi', text: 'On fait le <i>fine-tuning</i> (on continue l\'entraînement sur sa tâche) avec des avis anglais étiquetés, les petits points bleus. Le modèle apprend une frontière, ici inventée : positif si x + y &gt; 1. Les phrases hindi (gros points) tombent dans le même espace : elles sont classées sans un seul exemple hindi étiqueté. C\'est le <i>zero-shot</i> (zéro exemple de la cible). Ici 5 sur 6 sont justes ; l\'avis positif en (0,3 ; 0,6) fait 0,9 : raté.',
      show: ['cls'], chart: { cls: [line(1, 'blue'), ...SIDES, ...english, ...hindi(1)] }, badge: { cls: '0,3 + 0,6 = 0,9 : sous 1' },
      metrics: { 'Langue source': 'anglais', 'Langue cible': 'hindi', 'Résultat': ['5 sur 6', 'bad'] } },
    { name: 'Few-shot : quelques exemples de la cible', text: 'On ajoute 100 à 500 phrases hindi étiquetées et on reprend le fine-tuning, doucement : c\'est le <i>few-shot</i> (peu d\'exemples). La frontière se déplace un peu, ici à x + y &gt; 0,8 : l\'avis en (0,3 ; 0,6) passe du bon côté, 6 sur 6. D\'après le dépôt, on atteint ainsi 95 à 98 % du score obtenu en anglais. C\'est le levier le moins cher du multilingue.',
      show: ['cls'], chart: { cls: [line(1, 'grey'), line(0.8, 'green'), ...SIDES, ...english, ...hindi(0.8)] }, badge: { cls: '0,9 dépasse 0,8' },
      metrics: { 'Résultat': ['6 sur 6', 'good'] } },
    { name: 'Quelle langue source ?', text: 'Par habitude on prend l\'anglais comme langue source du fine-tuning. Mais une langue <b>proche</b> de la cible transmet mieux. Le code du dépôt en fait un jouet : trois traits par langue (ordre des mots, SOV voulant dire sujet, objet, verbe ; écriture ; famille), et la ressemblance = traits identiques ÷ 3. Cible marathi : le hindi a les trois traits, <b>3/3 = 1</b> ; l\'anglais aucun, <b>0</b>.',
      show: ['feat'], rows: { feat: [HEAD, ['marathi', 'SOV', 'devanagari', 'indienne'], ['hindi', 'SOV', 'devanagari', 'indienne'], ['anglais', 'SVO', 'latine', 'germanique']] },
      cells: { feat: { '2,1': 'ok', '2,2': 'ok', '2,3': 'ok' } }, badge: { feat: 'hindi 3/3 · anglais 0/3' },
      metrics: { 'Langue source': 'hindi', 'Langue cible': 'marathi', 'Résultat': ['ressemblance 1', 'good'] } },
    { name: 'Cible ourdou : on compte', text: 'Cible ourdou (SOV, écriture arabe, famille indienne). Hindi : ordre et famille identiques, <b>2/3 = 0,67</b>. Arabe : seule l\'écriture, <b>1/3 = 0,33</b>. Anglais : <b>0</b>. Le jouet simule ensuite l\'exactitude : 45 % + 45 % × ressemblance, soit 75 %, 60 % et 45 %. Ce n\'est pas une mesure ; la règle pratique, elle, est réelle : essaie d\'abord la grande langue la plus proche, puis compare avec l\'anglais.',
      show: ['feat', 'acc'], cells: { feat: { '2,1': 'ok', '2,3': 'ok', '3,2': 'ok' } },
      chart: { acc: bars([['hindi', 75, 'green', '75 %'], ['arabe', 60, 'grey', '60 %'], ['anglais', 45, 'blue', '45 %']], -22) },
      metrics: { 'Langue source': 'hindi', 'Langue cible': 'ourdou', 'Résultat': ['ressemblance 0,67', 'good'] } },
    { name: 'L\'impôt du tokenizer', text: 'Le vocabulaire partagé a surtout vu de l\'anglais, du français, du chinois. Une langue peu présente est donc hachée menu. Exemple inventé : une phrase de 4 mots fait 5 tokens en anglais (1,25 token par mot) et 16 en hindi (4 par mot), soit 3,2 fois plus ; le dépôt annonce 3 à 5 fois. Dans une fenêtre de 4 000 tokens tiennent 3 200 mots anglais, mais 1 000 mots hindi. Plus de données ne répare pas un mauvais découpage.',
      show: ['tax'], chart: { tax: bars([['anglais', 5, 'blue', '5 tokens'], ['hindi', 16, 'red', '16 tokens']], -1.6) },
      metrics: { 'Langue source': '–', 'Langue cible': 'hindi', 'Résultat': ['3,2 fois plus', 'bad'] } },
    { name: 'Mesurer langue par langue', text: 'Dernier piège : la moyenne. Exemple inventé : 94 % en anglais, 90 % en français, 86 % en hindi, 50 % en amharique. La moyenne vaut (94 + 90 + 86 + 50) ÷ 4 = <b>80 %</b>, un chiffre présentable qui cache une langue où le modèle ne vaut rien. On mesure donc chaque langue à part, sur des phrases mises de côté.',
      show: ['perf'], chart: { perf: [...bars([['anglais', 94, 'blue', '94'], ['français', 90, 'green', '90'], ['hindi', 86, 'green', '86'], ['amharique', 50, 'red', '50']], -9), { seg: [[0.4, 80], [4.6, 80]], dash: true, color: 'ink' }, say(4.55, 100, 'moyenne 80 %', 'ink', 'end')] },
      metrics: { 'Langue cible': 'amharique', 'Résultat': ['moyenne 80 %', 'bad'] } },
  ],
}
}
