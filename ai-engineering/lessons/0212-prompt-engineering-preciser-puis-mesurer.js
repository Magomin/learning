// The scene of the lesson: one task (a mail announcing a maintenance) asked with a vague prompt, then with a precise one, then scored.
// From the repo's lesson: every ambiguity is a point where the model guesses; what to specify (role, format, length, audience, what to include
//   and exclude); the system message against the user message and the name each API gives it (instructions, system, system_instruction);
//   structured outputs for a reply a program reads; the score of its code (score_response: reply within the word limit 0 or 1, share of the
//   required keywords found, no forbidden phrase 0 or 1, composite = their mean, rounded to 3 places); running each test several times;
//   contradictory instructions, one rule per failed test, a starting budget under 500 tokens.
// Invented here: the task, both prompts, every reply and its word count (no model was run), the criteria (80 words, four required words,
//   two forbidden phrases), the five scores of each prompt, and the bars of step 4, which are a picture of the idea, measured by nobody.
// Computed here: (0 + 1/4 + 0) ÷ 3 = 0.083; (1 + 3/4 + 1) ÷ 3 = 0.917; vague runs 0.083, 0.417, 0.083, 0.75, 0.25, mean 0.317;
//   precise runs 1, 0.917, 1, 1, 0.917, mean 0.967.
// The picture: the prompt as what it is, lines of text between brackets; the person and the model as their models; replies and scores as bars and points.
// Red = the vague prompt (or a rule that contradicts another), green = the precise prompt.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const PLOT = { at: P(0, 5.6), kind: 'chart', w: 8, h: 5 }
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const VAGUE = 'Annonce une maintenance par mail.'
const ROLE = 'Tu es au support d\'un hébergeur web.', TASK = 'Mail : maintenance mardi, 22 h à 23 h.', WHO = 'Pour des clients non techniciens.', FORM = '80 mots au plus. Le mail seul.', BAN = 'Jamais « Cher client », pas de jargon.'
const lines = (...l) => l.map((t) => [t])
const pair = (x, a, b, la, lb) => [{ bar: [x - 0.2, a], color: 'red', width: 0.36, label: la }, { bar: [x + 0.2, b], color: 'green', width: 0.36, label: lb }]
const RUNS_V = [0.083, 0.417, 0.083, 0.75, 0.25], RUNS_P = [1, 0.917, 1, 1, 0.917]
window.SCENE = {
  nodes: {
    user: { at: P(-2.8, 2.8), kind: 'person', size: 1.8, label: 'Toi' },
    model: { at: P(2.8, 3), kind: 'server', color: 'blue', label: 'Modèle' },
    prompt: { at: P(0, 4), kind: 'matrix', cw: 300, rows: lines(VAGUE, '', '', '', ''), label: 'Le prompt' },
    sys: { at: P(-0.7, 3.2), kind: 'matrix', cw: 300, rows: lines(ROLE, WHO, FORM, BAN), label: 'System message' },
    usr: { at: P(-0.7, 5), kind: 'matrix', cw: 300, rows: lines(TASK), label: 'User message' },
    len: { ...PLOT, x: [0.3, 6.4], y: [-0.22, 1.15], ticks: { y: [0.5, 1] }, label: 'longueur de la réponse (image inventée)' },
    score: { ...PLOT, x: [0.4, 3.6], y: [-0.3, 1.75], ticks: { y: [0.5, 1] }, label: 'trois contrôles sur une réponse' },
    runs: { ...PLOT, x: [0.4, 5.9], y: [0, 1.28], ticks: { x: [1, 2, 3, 4, 5], y: [0.5, 1] }, axes: { x: 'essai', y: 'score' }, label: 'le même prompt, cinq essais' },
  },
  links: [['user', 'prompt'], ['prompt', 'model'], ['sys', 'model'], ['usr', 'model']],
  metrics: ['Mots de la réponse', 'Score', 'Essais'],
  legend: { 'prompt vague': '#c4242a', 'prompt précis': '#2e7d32' },
  steps: [
    { name: 'Un prompt vague', text: 'Tu tiens le support d\'un hébergeur web (exemple inventé, comme toutes les réponses de cette leçon). Tu écris au modèle : « Annonce une maintenance par mail. » Il rend 140 mots qui commencent par « Cher client », s\'excusent trois fois et ne donnent ni le jour ni l\'heure. Le modèle n\'est pas en cause : il a suivi, à la lettre, une consigne qui ne disait presque rien.',
      show: ['user', 'prompt', 'model'], cells: { prompt: { '0,0': 'hot' } }, badge: { model: '140 mots' }, flow: [{ path: ['user', 'prompt', 'model'], kind: 'prompt vague' }],
      metrics: { 'Mots de la réponse': ['140', 'bad'], Score: '–', Essais: '1' } },
    { name: 'Ce que tu n\'as pas dit, il le devine', text: 'Rappel : un LLM tire chaque token dans une distribution de probabilités. Tout ce que le prompt laisse ouvert est un endroit où il tire au sort : quelle longueur, pour qui, quel jour, quel ton. Parfois il tombe juste, parfois non. Reformuler vingt minutes la même phrase, c\'est relancer les dés sans en retirer un seul.',
      show: ['user', 'prompt', 'model'], rows: { prompt: lines(VAGUE, 'quelle longueur ?', 'pour qui ?', 'quel jour, quelle heure ?', 'quel ton, quels mots ?') }, cells: { prompt: { '1,0': 'hot', '2,0': 'hot', '3,0': 'hot', '4,0': 'hot' } }, badge: { model: 'il devine' },
      metrics: { 'Mots de la réponse': '?' } },
    { name: 'Remplir les blancs', text: 'Un prompt précis répond d\'avance à ces questions. Le <b>rôle</b> (« tu es au support… ») tire le modèle vers les textes de ce métier. Puis la <b>tâche</b> avec ses faits, le <b>public</b>, le <b>format</b> et la longueur, et ce qu\'il faut <b>exclure</b>. Un exemple de la sortie voulue aide encore. Même modèle, mêmes réglages : 62 mots, le jour et l\'heure dedans, pas de « Cher client ».',
      show: ['user', 'prompt', 'model'], rows: { prompt: lines(ROLE, TASK, WHO, FORM, BAN) }, cells: { prompt: { '*,0': 'ok' } }, badge: { model: '62 mots' }, flow: [{ path: ['user', 'prompt', 'model'], kind: 'prompt précis' }],
      metrics: { 'Mots de la réponse': ['62', 'good'] } },
    { name: 'Moins de réponses possibles', text: 'Ce qui a changé, c\'est l\'éventail des réponses que le prompt autorise. « Annonce une maintenance » accepte aussi bien 50 mots que 500 : le modèle s\'étale. « 80 mots au plus » en élimine la plupart. Moins de sorties valables, donc plus de chances de tomber sur celle que tu veux. Les barres sont une image inventée de cette idée, personne ne les a mesurées.',
      show: ['len'], chart: { len: [...pair(1, 0.15, 0.9), ...pair(2, 0.2, 0.1), ...pair(3, 0.3, 0), ...pair(4, 0.2, 0), ...pair(5, 0.15, 0),
        ...['50', '100', '150', '300', '500'].map((t, i) => say(i + 1, -0.1, t)), say(5.95, -0.1, 'mots'), say(2.6, 0.95, 'vague : étalé', 'red', 'start'), say(1.5, 0.75, 'précis : serré', 'green', 'start')] },
      metrics: { 'Mots de la réponse': '62' } },
    { name: 'Où ranger chaque morceau', text: 'Une requête a deux places. Le <i>system message</i> porte ce qui vaut pour toute la conversation : rôle, règles, format ; le modèle est entraîné à lui donner la priorité. Le <i>user message</i> porte la tâche du moment. Le nom change selon l\'API : <code>instructions</code> chez OpenAI, <code>system</code> chez Anthropic, <code>system_instruction</code> chez Gemini. Et si un programme doit lire la réponse, on demande à l\'API des <i>structured outputs</i> : un schéma JSON qu\'elle impose.',
      show: ['sys', 'usr', 'model'], cells: { sys: { '*,0': 'ok' }, usr: { '0,0': 'ok' } }, lit: ['sys>model', 'usr>model'], badge: { model: 'lit les deux' } },
    { name: 'Mesurer au lieu de juger à l\'œil', text: 'Pour savoir si un prompt est meilleur, le code du dépôt note chaque réponse par des contrôles simples. Ici trois : tient-elle en 80 mots (1 ou 0) ; quelle part des mots exigés contient-elle (« maintenance », « mardi », « 22 h », « 23 h ») ; évite-t-elle les formules interdites (1 ou 0). Le score est leur moyenne. Réponse vague : (0 + 1/4 + 0) ÷ 3 = <b>0,083</b>. Réponse précise, où « 23 h » manque : (1 + 3/4 + 1) ÷ 3 = <b>0,917</b>.',
      show: ['score'], chart: { score: [...pair(1, 0, 1, '0', '1'), ...pair(2, 0.25, 0.75, '1/4', '3/4'), ...pair(3, 0, 1, '0', '1'), say(1, -0.15, '≤ 80 mots'), say(2, -0.15, 'mots exigés'), say(3, -0.15, 'rien d\'interdit'),
        say(0.5, 1.6, 'vague : (0 + 0,25 + 0) ÷ 3 = 0,083', 'red', 'start'), say(0.5, 1.4, 'précis : (1 + 0,75 + 1) ÷ 3 = 0,917', 'green', 'start')] },
      metrics: { 'Mots de la réponse': '140 → 62', Score: ['0,083 → 0,917', 'good'] } },
    { name: 'Cinq essais, pas un', text: 'Une réponse seule ne prouve rien : le modèle tire au sort, donc le même prompt ne rend pas deux fois le même texte. On lance chaque prompt plusieurs fois et on compare les moyennes. Ici, le prompt vague fait 0,083 ; 0,417 ; 0,083 ; <b>0,75</b> ; 0,25 : moyenne 0,317. Le précis : moyenne 0,967. Si tu n\'avais vu que l\'essai 4, tu aurais cru le prompt vague presque bon. On mesure le prompt, pas un coup de chance.',
      show: ['runs'], chart: { runs: [{ seg: [[0.4, 0.317], [5.4, 0.317]], dash: true, color: 'red' }, say(5.85, 0.38, 'moyenne 0,317', 'red', 'end'), { seg: [[0.4, 0.967], [5.4, 0.967]], dash: true, color: 'green' }, say(5.85, 1.13, 'moyenne 0,967', 'green', 'end'),
        ...RUNS_V.map((s, i) => ({ dot: [i + 1, s], color: 'red' })), ...RUNS_P.map((s, i) => ({ dot: [i + 1, s], color: 'green' })), say(4, 0.62, 'coup de chance', 'red')] },
      metrics: { 'Mots de la réponse': '–', Score: '0,317 → 0,967', Essais: '5' } },
    { name: 'Une règle par échec, et pas deux qui se contredisent', text: 'Le piège inverse : empiler des règles. « Sois bref » et « couvre tous les cas » ne peuvent pas être suivies ensemble ; le modèle en choisit une, au hasard. Et une règle écrite pour un cas rare, un modèle récent l\'applique partout. Le dépôt conseille de partir sous 500 tokens de system message et de n\'ajouter une règle que lorsqu\'un test échoue, en disant pourquoi elle existe.',
      show: ['sys', 'usr', 'model'], rows: { sys: lines(ROLE, FORM, 'Sois bref.', 'Couvre tous les cas possibles.') }, cells: { sys: { '2,0': 'hot', '3,0': 'hot' } }, lit: ['sys>model', 'usr>model'], badge: { model: 'il en choisit une' },
      metrics: { Score: '–', Essais: '–' } },
  ],
}
}
