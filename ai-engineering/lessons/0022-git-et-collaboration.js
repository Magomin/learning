// The scene of the lesson: git. The four places, the commands (git add, git commit -m "Add perceptron implementation",
// git push origin main, git checkout -b, git merge) and the ignored model files (.pt, .pth, .safetensors) are those of the repo's lesson.
// The files perceptron.py and model.pt, the commit names c1 to c4 (a real one is a long code of letters and digits) and the branch
// name shortened to « experiment » are an invented example.
// The working directory is the laptop, the staging area a list between brackets, the local repo a store, GitHub a cloud;
// a commit is a chip, and a branch the label above it.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const PLACES = ['pc', 'stage', 'repo', 'hub']
const list = (...files) => ({ stage: [0, 1].map((n) => [files[n] || '']) })
window.SCENE = {
  nodes: {
    pc: { at: P(0.2, 0.6), kind: 'laptop', size: 1.5, label: 'Dossier de travail' },
    stage: { at: P(3.9, 1.3), kind: 'matrix', cw: 150, rows: [[''], ['']], label: 'Staging area' },
    repo: { at: P(3.9, 7.8), kind: 'database', label: 'Dépôt local (.git)' },
    hub: { at: P(0.2, 7.6), kind: 'cloud', size: 1.3, color: 'grey', label: 'GitHub (remote)' },
    c1: { at: P(0.2, 4), kind: 'token', text: 'c1' },
    c2: { at: P(1.5, 4), kind: 'token', text: 'c2' },
    c3: { at: P(2.8, 4), kind: 'token', text: 'c3' },
    c4: { at: P(4.1, 2.7), kind: 'token', color: 'blue', text: 'c4' },
  },
  links: [['pc', 'stage', false, 'git add'], ['stage', 'repo', false, 'git commit'], ['repo', 'hub', false, 'git push'], ['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4']],
  metrics: ['Commits sur le PC', 'Commits sur GitHub', 'main est sur'],
  legend: { 'ce qui avance': '#1d5fbf' },
  steps: [
    { name: 'Quatre endroits', text: 'Git garde l\'historique de ton code. Il le fait passer par quatre endroits : ton dossier de travail, la <i>staging area</i> (la liste de ce qui partira dans le prochain enregistrement), le dépôt local (l\'historique, rangé dans le dossier caché .git) et GitHub, une copie en ligne qu\'on appelle le <i>remote</i>. Ici l\'historique compte déjà deux enregistrements, c1 et c2.',
      show: PLACES, badge: { repo: 'c1 c2', hub: 'c1 c2' },
      metrics: { 'Commits sur le PC': '2', 'Commits sur GitHub': '2', 'main est sur': 'c2' } },
    { name: 'Tu modifies un fichier', text: 'Tu écris perceptron.py dans ton dossier. Pour git, rien n\'est encore gardé : <code>git status</code> signale le fichier, c\'est tout. Si tu l\'effaces maintenant, il est perdu.',
      show: PLACES, state: { pc: 'hot' }, badge: { pc: 'perceptron.py', repo: 'c1 c2', hub: 'c1 c2' } },
    { name: 'git add : choisir', text: '<code>git add perceptron.py</code> inscrit le fichier, tel qu\'il est à cet instant, sur la liste du prochain enregistrement. Tu choisis ainsi ce qui part et ce qui attend. Une retouche faite après devra être ajoutée à son tour.',
      show: PLACES, rows: list('perceptron.py'), cells: { stage: { '0,0': 'on' } }, badge: { pc: 'perceptron.py', repo: 'c1 c2', hub: 'c1 c2' },
      flow: [{ path: ['pc', 'stage'], kind: 'ce qui avance' }] },
    { name: '.gitignore : ce qui ne part jamais', text: 'L\'entraînement a aussi écrit model.pt, un <i>checkpoint</i> : les poids du modèle, un gros fichier que ton code sait refabriquer. Une ligne <code>*.pt</code> dans le fichier .gitignore dit à git d\'ignorer tout nom qui finit par .pt. Le fichier reste dans ton dossier et n\'entre jamais dans la liste.',
      show: PLACES, rows: list('perceptron.py'), cells: { stage: { '0,0': 'on' } }, state: { pc: 'on' }, badge: { pc: 'model.pt : ignoré', repo: 'c1 c2', hub: 'c1 c2' } },
    { name: 'git commit : la photo', text: '<code>git commit -m "Add perceptron implementation"</code> enregistre ce qui est sur la liste dans un <i>commit</i> : une photo de tout le projet à cet instant, avec ton message. C\'est c3, rangé dans le dépôt local, et la liste se vide. Mais c3 n\'existe encore que sur ton PC.',
      show: PLACES, state: { repo: 'ok', hub: 'hot' }, badge: { repo: 'c1 c2 c3', hub: 'c1 c2' },
      flow: [{ path: ['stage', 'repo'], kind: 'ce qui avance' }],
      metrics: { 'Commits sur le PC': '3', 'Commits sur GitHub': ['2', 'bad'], 'main est sur': 'c3' } },
    { name: 'git push : la copie en ligne', text: '<code>git push origin main</code> envoie à GitHub les commits qu\'il n\'a pas encore. <i>origin</i> est le nom donné au remote, main celui de la branche envoyée. Maintenant c3 survit à une panne de ton disque.',
      show: PLACES, state: { repo: 'ok', hub: 'ok' }, badge: { repo: 'c1 c2 c3', hub: 'c1 c2 c3' },
      flow: [{ path: ['repo', 'hub'], kind: 'ce qui avance' }],
      metrics: { 'Commits sur GitHub': ['3', 'good'] } },
    { name: 'Une branche est une étiquette', text: 'Voici l\'historique lui-même : trois commits à la suite, et une étiquette, main, posée sur le dernier. Une <i>branch</i> n\'est que cela. <code>git checkout -b experiment</code> pose une seconde étiquette sur le même commit et t\'y place : rien n\'est copié.',
      show: ['c1', 'c2', 'c3'], state: { c3: 'on' }, badge: { c3: 'main · experiment' } },
    { name: 'Un commit sur la branche', text: 'Tu essaies une idée et tu fais un commit : c4. L\'étiquette de la branche où tu te trouves, experiment, avance avec lui. main n\'a pas bougé : si l\'idée est mauvaise, main est intact.',
      show: ['c1', 'c2', 'c3', 'c4'], state: { c4: 'on' }, badge: { c3: 'main', c4: 'experiment' },
      flow: [{ path: ['c3', 'c4'], kind: 'ce qui avance' }],
      metrics: { 'Commits sur le PC': '4', 'Commits sur GitHub': '3' } },
    { name: 'git merge : ramener l\'essai', text: 'L\'idée est bonne. <code>git checkout main</code> te replace sur main, puis <code>git merge experiment</code> y ramène le travail de la branche. Ici main n\'a rien reçu entre-temps : son étiquette avance simplement jusqu\'à c4. Si main avait eu ses propres commits, git aurait créé un commit qui réunit les deux lignes.',
      show: ['c1', 'c2', 'c3', 'c4'], state: { c4: 'ok' }, badge: { c4: 'main · experiment' },
      metrics: { 'main est sur': ['c4', 'good'] } },
  ],
}
}
