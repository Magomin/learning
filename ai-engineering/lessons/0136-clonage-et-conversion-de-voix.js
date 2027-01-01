// The scene of the lesson: a voice is split into what is said and who says it; cloning and conversion both swap the « who ».
// From the repo: cloning = text + 5 s of a reference voice, conversion = someone's recording + another's voice, both through a speaker embedding;
// SECS = the cosine between the target's embedding and the clone's, above 0.70 most listeners cannot tell; an echoing reference spoils the clone;
// the consent gate (a signed record, and the reference must be the voice that signed), the watermark (its toy code shifts each sample by ±0.003 for a bit 1 or 0;
// SilentCipher and PerTh hide 16 to 32 bits that survive an MP3), the EU AI Act (August 2026) and California AB 2905 as the repo states them.
// Invented example, recomputed here: embeddings of 2 numbers, all of length 1. Alice (0.6, 0.8), Bob (−0.6, 0.8), the clone (0.8, 0.6), the failed clone (1, 0).
// SECS clone = 0.6 × 0.8 + 0.8 × 0.6 = 0.96. Failed clone = 0.6 × 1 + 0.8 × 0 = 0.6. The 0.70 limit is an angle of 45.6° around Alice's arrow.
// Watermark on 4 invented samples 0.2, −0.1, 0.05, 0.3 with the bits 1, 0, 1, 1: 0.203, −0.103, 0.053, 0.303. The consent record's lines are invented too.
// Top of the picture: the people, the text and the model. Below, one picture per step at the same place:
// wav (a voice in time, shape drawn by hand), emb (the embeddings as arrows), log (the consent record), wm (the watermark on 4 samples).
// Blue is Alice's voice, yellow Bob's, green the audio the model produces and what passes a check, red a failure or a refusal, grey the 0.70 limit.
// P(x, y): a place on screen, in grid units. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const K = Math.cos(Math.PI / 6) * 2
const P = (sx, sy) => [sy + sx / K, sy - sx / K]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// a voice drawn by hand: the syllables (what is said) shape the height, the pitch (who speaks) is the fast wave inside
const voice = (syllables, pitch) => (t) => Math.abs(Math.sin(Math.PI * syllables * t)) ** 0.7 * (0.65 * Math.sin(2 * Math.PI * pitch * t) + 0.3 * Math.sin(2 * Math.PI * pitch * 2.4 * t + 1))
const sound = (f, color) => ({ curve: Array.from({ length: 801 }, (_, i) => [i / 800, 1.45 + f(i / 800)]), color })
const arrow = (v, color) => ({ arrow: [[0, 0], v], color })
const HALF = Math.acos(0.7), MID = Math.atan2(0.8, 0.6)
const limit = [MID - HALF, MID + HALF].map((a) => ({ seg: [[0, 0], [1.08 * Math.cos(a), 1.08 * Math.sin(a)]], dash: true, color: 'grey' }))
const ALICE = [arrow([0.6, 0.8], 'blue'), say(0.64, 0.96, 'Alice (0,6 ; 0,8)', 'blue', 'start')]
const CLONE = [arrow([0.8, 0.6], 'green'), say(0.88, 0.6, 'clone (0,8 ; 0,6)', 'green', 'start')]
const ZONE = [...limit, say(1.12, 0.22, 'limite 0,70', 'grey', 'start')]
const RECORD = [['voix', 'Alice'], ['usage', 'assistant vocal'], ['signature', 'valide'], ['référence reçue', 'Alice']]
window.SCENE = {
  nodes: {
    alice: { at: P(-4, -9), kind: 'person', size: 1.6, color: 'blue', label: 'Alice' },
    bob: { at: P(4, -9), kind: 'person', size: 1.6, color: 'yellow', label: 'Bob' },
    txt: { at: P(3, -9.3), kind: 'token', text: 'arrose les plantes', label: 'texte' },
    ask: { at: P(4, -9), kind: 'laptop', size: 1.3, label: 'Demandeur' },
    tts: { at: P(0, -4.9), kind: 'server', size: 0.85, label: 'Modèle' },
    wav: { at: P(0, 0), kind: 'chart', w: 10, h: 3.2, x: [-0.02, 1.02], y: [0, 2.9], axes: { x: 'temps' }, label: 'le son' },
    emb: { at: P(0, 0), kind: 'chart', w: 10, h: 4.64, x: [-1.05, 1.9], y: [-0.25, 1.12], ticks: { x: [-1, 1], y: [1] }, label: 'une voix = une flèche' },
    log: { at: P(0, -0.3), kind: 'matrix', cw: 150, rows: RECORD, label: 'fiche d\'accord' },
    wm: { at: P(0, -0.3), kind: 'matrix', cw: 78, rows: [['mesure', 0.2, -0.1, 0.05, 0.3], ['bit', 1, 0, 1, 1], ['ajout', '+0,003', '−0,003', '+0,003', '+0,003'], ['marqué', 0.203, -0.103, 0.053, 0.303]], label: 'watermark : 4 bits cachés' },
  },
  links: [['alice', 'tts'], ['txt', 'tts'], ['bob', 'tts'], ['ask', 'tts']],
  metrics: ['Les mots de', 'La voix de', 'Contrôle'],
  steps: [
    { name: 'Une voix porte deux choses', text: 'Alice enregistre une phrase. Dans ce son il y a <b>ce qui est dit</b> (les mots, le contenu) et <b>qui le dit</b> (le timbre, ce qui fait reconnaître Alice). Le clonage et la conversion de voix reposent sur la même idée : séparer ces deux parts, puis recoller le contenu de l\'un avec la voix de l\'autre.',
      show: ['alice', 'wav'], flow: [['alice', 'wav']], chart: { wav: [sound(voice(5, 34), 'blue'), say(0.02, 2.68, 'quoi : « arrose les plantes »', 'ink', 'start'), say(1, 2.68, 'qui : Alice', 'blue', 'end')] },
      metrics: { 'Les mots de': 'Alice', 'La voix de': 'Alice', 'Contrôle': '–' } },
    { name: 'Qui parle : une flèche', text: 'Rappel : un <i>speaker encoder</i> (encodeur de locuteur) est un réseau qui écoute quelques secondes de voix et rend une liste de nombres, le <i>speaker embedding</i>. Deux extraits de la même personne donnent presque la même liste, quoi qu\'elle dise. Exemple inventé, avec 2 nombres pour pouvoir dessiner : Alice (0,6 ; 0,8), Bob (−0,6 ; 0,8).',
      show: ['alice', 'bob', 'emb'], chart: { emb: [...ALICE, arrow([-0.6, 0.8], 'yellow'), say(-0.64, 0.96, 'Bob (−0,6 ; 0,8)', 'yellow', 'end')] },
      metrics: { 'Les mots de': '–', 'La voix de': 'Alice, Bob' } },
    { name: 'Cloner : un texte, sa voix', text: 'Le <b>clonage</b> part d\'un texte. Le modèle de synthèse vocale (TTS) reçoit les mots à dire <b>et</b> la flèche d\'Alice, tirée de 5 secondes de sa voix. Il rend la phrase avec son timbre, sans aucun entraînement sur elle : c\'est le <i>zero-shot</i>. Avec 5 à 30 minutes d\'enregistrement on peut en plus ajuster le modèle (<i>fine-tuning</i>) : le clone devient indiscernable.',
      show: ['alice', 'txt', 'tts', 'wav'], cut: ['bob>tts', 'ask>tts'], link: { 'alice>tts': '5 s de voix', 'txt>tts': 'les mots' }, flow: [['alice', 'tts'], ['txt', 'tts']], state: { tts: 'ok' },
      chart: { wav: [sound(voice(5, 34), 'green'), say(0.5, 2.68, '« arrose les plantes », voix d\'Alice', 'green')] },
      metrics: { 'Les mots de': 'un texte', 'La voix de': 'Alice' } },
    { name: 'Convertir : ses mots, une autre voix', text: 'La <b>conversion de voix</b> part d\'un enregistrement. Bob dit la phrase ; un modèle de reconnaissance en tire le contenu, son par son, sans le timbre de Bob. On resynthétise ce contenu avec la flèche d\'Alice : on entend Alice dire ce que Bob a dit, à son rythme à lui. Aucun texte tapé.',
      show: ['alice', 'bob', 'tts', 'wav'], cut: ['txt>tts', 'ask>tts'], link: { 'alice>tts': 'sa voix', 'bob>tts': 'ses mots' }, flow: [['alice', 'tts'], ['bob', 'tts']], state: { tts: 'ok' },
      chart: { wav: [sound(voice(3, 34), 'green'), say(0.5, 2.68, 'les mots de Bob, voix d\'Alice', 'green')] },
      metrics: { 'Les mots de': 'Bob', 'La voix de': 'Alice' } },
    { name: 'Mesurer le clone : SECS', text: 'Le clone ressemble-t-il à Alice ? On le repasse dans le speaker encoder : il donne (0,8 ; 0,6). Le <i>SECS</i> (<i>speaker embedding cosine similarity</i>) est le cosinus entre les deux flèches. Elles ont toutes une longueur 1, donc on multiplie nombre par nombre et on additionne : 0,6 × 0,8 + 0,8 × 0,6 = <b>0,96</b>. Au-dessus de 0,70, la plupart des auditeurs ne font plus la différence.',
      show: ['emb'], chart: { emb: [...ZONE, ...ALICE, ...CLONE, say(-1, 0.45, 'SECS = 0,96', 'green', 'start')] },
      metrics: { 'Les mots de': '–', 'Contrôle': ['SECS = 0,96', 'good'] } },
    { name: 'Un clone raté', text: 'Même modèle, mais les 5 secondes d\'Alice ont été prises dans une salle qui résonne. Le clone donne (1 ; 0) : SECS = 0,6 × 1 + 0,8 × 0 = <b>0,6</b>, sous la limite. L\'écho ruine un clone : on enregistre près du micro, dans une pièce sourde. Autres pièges du dépôt : une transcription de la référence qui ne colle pas mot pour mot, et une référence joyeuse qui rend tout joyeux.',
      show: ['emb'], chart: { emb: [...ZONE, ...ALICE, ...CLONE, arrow([1, 0], 'red'), say(1.06, -0.14, 'clone raté (1 ; 0)', 'red', 'start'), say(-1, 0.45, 'SECS = 0,6', 'red', 'start')] },
      metrics: { 'Contrôle': ['SECS = 0,6 < 0,70', 'bad'] } },
    { name: 'Avant de cloner : l\'accord', text: 'Cinq secondes suffisent pour la voix de n\'importe qui : c\'est une aide (voix d\'assistance, doublage) et une arme (arnaques au téléphone, faux discours). Le dépôt met donc une <i>consent gate</i> (barrière de consentement) devant le modèle : pas de synthèse sans une fiche d\'accord signée par la personne, gardée dans un registre qu\'on ne peut pas modifier en douce.',
      show: ['alice', 'ask', 'tts', 'log'], cut: ['txt>tts', 'bob>tts'], flow: [['ask', 'tts']], badge: { alice: 'a signé', tts: 'accord vérifié' }, state: { tts: 'ok' }, cells: { log: { '2,*': 'ok', '3,*': 'ok' } },
      metrics: { 'Les mots de': 'un texte', 'La voix de': 'Alice', 'Contrôle': ['accord valide', 'good'] } },
    { name: 'La voix n\'est pas celle qui a signé', text: 'La gate vérifie deux choses : la signature de la fiche, et que la voix de référence est bien celle de la personne qui a signé. Ici quelqu\'un joint la fiche d\'Alice à 5 secondes de la voix de Bob, trouvées en ligne. La signature est bonne, la voix ne correspond pas : <b>refus</b>, rien n\'est synthétisé.',
      show: ['bob', 'ask', 'tts', 'log'], at: { bob: P(-4, -9) }, cut: ['txt>tts', 'bob>tts', 'alice>tts'], flow: [['ask', 'tts']], badge: { bob: 'n\'a rien signé', tts: 'refusé' }, state: { tts: 'hot' },
      rows: { log: [...RECORD.slice(0, 3), ['référence reçue', 'Bob']] }, cells: { log: { '2,*': 'ok', '0,*': 'hot', '3,*': 'hot' } },
      metrics: { 'La voix de': 'Bob', 'Contrôle': ['refusé', 'bad'] } },
    { name: 'Après : signer le son', text: 'Chaque clone autorisé sort avec un <i>watermark</i> (filigrane) : des bits cachés dans le son, par exemple le numéro de la fiche d\'accord. Version jouet du code du dépôt : +0,003 sur une mesure pour un bit 1, −0,003 pour un bit 0, inaudible. Les vrais (SilentCipher, PerTh) cachent 16 à 32 bits qui survivent à un MP3. Selon le dépôt, l\'AI Act européen (août 2026) et la loi californienne AB 2905 l\'exigent.',
      show: ['tts', 'wm'], flow: [['tts', 'wm']], badge: { tts: 'clone marqué' }, state: { tts: 'ok' }, cells: { wm: { '3,*': 'ok' } },
      metrics: { 'La voix de': 'Alice', 'Contrôle': ['bits 1 0 1 1 cachés', 'good'] } },
  ],
}
}
