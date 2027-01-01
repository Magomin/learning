// The scene of the lesson: Docker for AI. From the repo's lesson and its code/Dockerfile and code/docker-compose.yml (read, not run):
// the versions (PyTorch 2.3 / 2.1 on the two PCs, the image nvidia/cuda:12.4.1-devel of about 4 GB, python3.12, torch 2.6.0),
// the 14 GB of a 7-billion-parameter model in fp16, the ports 8888 and 6333, the services ai-dev and qdrant.
// The four layers are a shortened Dockerfile (the repo's has one FROM and six RUN), and their build times (5, 2, 6, 2 minutes)
// are an invented example: 5 + 2 + 6 + 2 = 15, 6 + 2 = 8.
// The image is drawn as what it is, a list of layers between brackets; the PCs, the registry, the containers and the folder are their models.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const FROM = 'FROM cuda:12.4.1-devel · 5 min', APT = 'RUN apt : python3.12 · 2 min', TORCH = 'RUN pip : torch 2.6.0 · 6 min', LIBS = 'RUN pip : jupyter · 2 min'
const image = (...lines) => ({ img: lines.map((l) => [l]) })
window.SCENE = {
  nodes: {
    pc: { at: P(0.2, 0.3), kind: 'laptop', size: 1.5, label: 'Ton PC' },
    pc2: { at: P(3.4, 0.3), kind: 'laptop', size: 1.5, label: 'PC du collègue' },
    hub: { at: P(3.4, 0.2), kind: 'cloud', size: 1.3, color: 'grey', label: 'Registre d\'images' },
    img: { at: P(0.4, 5.6), kind: 'matrix', cw: 262, rows: [[FROM], [APT], [TORCH], [LIBS]], label: 'Image ai-dev (4 couches)' },
    box: { at: P(3.6, 3.1), kind: 'server', color: 'blue', label: 'Conteneur ai-dev' },
    qdrant: { at: P(6.1, 3.1), kind: 'database', color: 'blue', label: 'Conteneur qdrant' },
    models: { at: P(3.6, 7.9), kind: 'database', color: 'yellow', label: 'Dossier models (PC)' },
  },
  links: [['hub', 'img'], ['img', 'box'], ['pc', 'box'], ['box', 'models', 'both'], ['box', 'qdrant']],
  metrics: ['Durée du build', 'Couches refaites', 'Modèle sur le PC'],
  legend: { 'image': '#b7791f', 'fichiers du modèle': '#2e7d32', 'requête réseau': '#1d5fbf' },
  steps: [
    { name: '« Ça marche chez moi »', text: 'Tu entraînes un modèle sur ton PC avec Python 3.12, PyTorch 2.3 (la librairie des réseaux de neurones) et CUDA 12.4 (la couche qui fait calculer une carte graphique NVIDIA). Ton collègue a Python 3.10, PyTorch 2.1 et CUDA 11.8 : ton modèle plante chez lui. Le code est le même. C\'est tout ce qui l\'entoure qui diffère.',
      show: ['pc', 'pc2'], state: { pc: 'ok', pc2: 'hot' }, badge: { pc: 'PyTorch 2.3', pc2: 'PyTorch 2.1 : plante' },
      metrics: { 'Durée du build': '–', 'Couches refaites': '–', 'Modèle sur le PC': '–' } },
    { name: 'La recette : un Dockerfile', text: 'Docker emballe le code <b>avec</b> son entourage. Tu écris la recette dans un fichier texte, le <i>Dockerfile</i>. <code>FROM</code> nomme le point de départ, ici un Linux où CUDA 12.4.1 est déjà installé ; chaque <code>RUN</code> lance une commande d\'installation. Le résultat s\'appelle une <i>image</i> : un modèle figé, qu\'on ne modifie plus. Ici quatre lignes, une version courte du Dockerfile du dépôt.',
      show: ['pc', 'img'], badge: { pc: 'Dockerfile' } },
    { name: 'Le build empile des couches', text: '<code>docker build -t ai-dev .</code> exécute la recette de haut en bas. Chaque ligne produit une couche (<i>layer</i>) posée sur la précédente. La première fois tout est à faire : l\'image de départ, environ 4 Go, descend d\'un registre en ligne, puis PyTorch. Avec les durées inventées de cet exemple : 5 + 2 + 6 + 2 = 15 minutes.',
      show: ['pc', 'hub', 'img'], cells: { img: { '*,0': 'hot' } }, state: { pc: 'on' }, badge: { pc: 'docker build', hub: '≈ 4 Go' },
      flow: [{ path: ['hub', 'img'], kind: 'image' }],
      metrics: { 'Durée du build': '15 min', 'Couches refaites': '4 / 4' } },
    { name: 'Le cache', text: 'Tu ajoutes flask à la dernière ligne et tu relances le build. Docker compare chaque ligne à celle du build d\'avant. Les trois premières n\'ont pas bougé : il reprend leurs couches toutes faites, c\'est le <i>cache</i> (en vert). Seule la dernière est refaite (en rouge) : 2 minutes au lieu de 15.',
      show: ['pc', 'img'], rows: image(FROM, APT, TORCH, 'RUN pip : jupyter, flask · 2 min'), cells: { img: { '0,0': 'ok', '1,0': 'ok', '2,0': 'ok', '3,0': 'hot' } }, state: { pc: 'on' }, badge: { pc: '+ flask' },
      metrics: { 'Durée du build': ['2 min', 'good'], 'Couches refaites': '1 / 4' } },
    { name: 'Une ligne changée refait la suite', text: 'Tu changes maintenant la version de PyTorch, à la troisième ligne. Sa couche est refaite, et <b>toutes celles d\'après</b> aussi, puisque chacune est posée sur la précédente : 6 + 2 = 8 minutes. La règle à retenir : ce qui change rarement en haut du Dockerfile, ce qui change souvent en bas.',
      show: ['pc', 'img'], rows: image(FROM, APT, 'RUN pip : torch 2.7.0 · 6 min', LIBS), cells: { img: { '0,0': 'ok', '1,0': 'ok', '2,0': 'hot', '3,0': 'hot' } }, state: { pc: 'on' }, badge: { pc: 'torch 2.7.0' },
      metrics: { 'Durée du build': ['8 min', 'bad'], 'Couches refaites': '2 / 4' } },
    { name: 'Le conteneur : l\'image qui tourne', text: '<code>docker run --rm -it ai-dev</code> démarre un <i>container</i> : un programme lancé à partir de l\'image, isolé, avec ses propres fichiers. Il emprunte le noyau du système hôte au lieu d\'en démarrer un comme une machine virtuelle : il part en quelques secondes. Ton collègue construit la même image avec le même Dockerfile et obtient les mêmes versions que toi.',
      show: ['pc', 'img', 'box'], rows: image(FROM, APT, TORCH, LIBS), cells: { img: { '*,0': 'ok' } }, cut: ['pc>box'], state: { box: 'ok' }, badge: { pc: 'docker run', box: 'PyTorch 2.6.0' },
      flow: [{ path: ['img', 'box'], kind: 'image' }],
      metrics: { 'Durée du build': '–', 'Couches refaites': '–' } },
    { name: 'Le volume garde le modèle', text: 'Un modèle de 7 milliards de paramètres, à 2 octets chacun (le format fp16), pèse 14 Go. Téléchargé dans le conteneur, il disparaît avec lui : <code>--rm</code> le supprime à l\'arrêt. Un <i>volume</i> branche un dossier du PC dans le conteneur. Dans PowerShell : <code>-v ${HOME}\\models:/models</code>. Le modèle vit sur ton disque ; tu peux refaire l\'image et relancer le conteneur sans rien retélécharger.',
      show: ['pc', 'img', 'box', 'models'], cells: { img: { '*,0': 'ok' } }, cut: ['pc>box'], state: { models: 'ok' }, badge: { pc: '-v …:/models', box: '/models', models: '14 Go' },
      flow: [{ path: ['box', 'models'], kind: 'fichiers du modèle' }],
      metrics: { 'Modèle sur le PC': ['14 Go', 'good'] } },
    { name: 'Le port ouvre une porte', text: 'Le conteneur a aussi son propre réseau : Jupyter (les carnets de code qu\'on ouvre dans un navigateur) y écoute sur le port 8888, mais ton navigateur ne le voit pas. <code>-p 8888:8888</code> relie un port du PC, à gauche, à un port du conteneur, à droite. Tu ouvres alors <code>localhost:8888</code> sur ton PC. Dans le conteneur, le serveur doit écouter sur <code>0.0.0.0</code>, c\'est-à-dire accepter ce qui vient du dehors.',
      show: ['pc', 'box', 'models'], state: { box: 'on' }, badge: { pc: 'localhost:8888', box: 'Jupyter :8888' },
      flow: [{ path: ['pc', 'box'], kind: 'requête réseau' }] },
    { name: 'Deux conteneurs : Compose', text: 'Une vraie application d\'IA, c\'est plusieurs conteneurs. Ici ai-dev et qdrant, une base de données vectorielle : elle range des textes sous forme de listes de nombres pour les retrouver par leur sens. Le fichier <code>docker-compose.yml</code> les décrit tous les deux ; <code>docker compose up -d</code> les démarre ensemble, <code>docker compose down</code> les arrête. Compose les met sur un même réseau où chacun répond à son nom : ai-dev appelle <code>http://qdrant:6333</code>.',
      show: ['pc', 'box', 'qdrant', 'models'], cut: ['pc>box'], state: { box: 'on', qdrant: 'on' }, badge: { pc: 'compose up -d', box: 'http://qdrant:6333', qdrant: ':6333' },
      flow: [{ path: ['box', 'qdrant'], kind: 'requête réseau' }] },
  ],
}
}
