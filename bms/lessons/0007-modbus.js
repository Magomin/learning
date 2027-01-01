// The scene of the lesson. The frame follows the Modbus specifications (address, function code 03, starting address, quantity, CRC);
// the devices, their addresses, register 100 and its value 215 are an invented example.
// The four devices share one pair of wires, drawn as a chain going down to the right (master, then slaves 1, 2, 3).
// Under them, the message as a table of one row of bytes with the name of each part under it: req is the master's question, ans the slave's answer.
{
const BUS = ['m', 's1', 's2', 's3'], ALONG = ['m', 's1', 's2', 's3'], BACK = ['s3', 's2', 's1', 'm']
const PARTS = ['adresse', 'fonction', 'registre', 'combien', 'contrôle'], BYTES = ['03', '03', '00 63', '00 01', 'CRC']
// the question with its first n parts written
const req = (n) => [BYTES.map((b, i) => (i < n ? b : '')), PARTS.map((p, i) => (i < n ? p : ''))]
window.SCENE = {
  nodes: {
    m: { at: [0, 0], kind: 'controller', color: 'blue', label: 'Automate' },
    s1: { at: [3, 0], kind: 'meter', color: 'grey', label: 'Compteur 1' },
    s2: { at: [6, 0], kind: 'drive', color: 'grey', size: 0.9, label: 'Variateur 2' },
    s3: { at: [9, 0], kind: 'sensor', color: 'grey', label: 'Sonde 3' },
    req: { at: [10.2, 5.7], kind: 'matrix', cw: 84, rows: req(5), label: 'La question du maître' },
    ans: { at: [10.2, 5.7], kind: 'matrix', cw: 84, rows: [['03', '03', '02', '00 D7', 'CRC'], ['adresse', 'fonction', 'nb octets', 'valeur', 'contrôle']], label: "La réponse de l'esclave 3" },
  },
  links: [['m', 's1', 'both'], ['s1', 's2', 'both'], ['s2', 's3', 'both']],
  metrics: ['Qui parle', 'Message', 'Valeur lue'],
  legend: { question: '#1d5fbf', 'réponse': '#2e7d32', 'sans réponse': '#c4242a' },
  steps: [
    { name: 'Trois appareils, deux fils', text: "Un compteur, un variateur et une sonde, de trois marques, branchés sur la même paire de fils que l'automate. Si tous parlent quand ils veulent, les messages se mélangent. <b>Modbus</b> fixe qui parle, et comment.",
      show: BUS,
      metrics: { 'Qui parle': '–', Message: '–', 'Valeur lue': '–' } },
    { name: 'Un seul maître', text: "Un seul appareil a le droit de commencer : le <b>maître</b> (<i>master</i>), ici l'automate. Les autres sont des <b>esclaves</b> (<i>slaves</i>) : ils ne parlent jamais sans qu'on leur demande, et jamais entre eux.",
      show: BUS, state: { m: 'on' }, badge: { m: 'maître', s1: 'esclave', s2: 'esclave', s3: 'esclave' },
      metrics: { 'Qui parle': 'le maître' } },
    { name: "L'adresse", text: "Chaque esclave a une adresse unique, de 1 à 247. Le message du maître commence par elle. Tous les esclaves le reçoivent ; seul le n° 3 se sent concerné.",
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maître' }, rows: { req: req(1) }, cells: { req: { '0,0': 'on' } },
      flow: [{ path: ALONG, kind: 'question' }],
      metrics: { Message: 'question' } },
    { name: 'Le code fonction', text: "Ensuite, un <b>octet</b> dit quoi faire : le <b>code fonction</b>. Un octet est un nombre de 0 à 255, écrit ici en hexadécimal (en base 16) : deux signes pris parmi 0 à 9 et A à F. 03 veut dire « lis-moi des registres » (<i>read holding registers</i>). 06 en écrit un ; 01 lit des bits.",
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maître' }, rows: { req: req(2) }, cells: { req: { '0,1': 'on' } },
      flow: [{ path: ALONG, kind: 'question' }] },
    { name: 'Quel registre, combien', text: "Un esclave range ses valeurs dans des cases numérotées, les <b>registres</b>. Chacune fait 16 bits, soit deux octets : un nombre de 0 à 65 535. Le maître donne la première case (00 63 en hexadécimal, soit 99) et le nombre de cases (1). Piège : le message compte à partir de 0, donc 99 désigne le registre n° 100.",
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maître' }, rows: { req: req(4) }, cells: { req: { '0,2': 'on', '0,3': 'on' } },
      flow: [{ path: ALONG, kind: 'question' }] },
    { name: 'Le contrôle', text: "Pour finir, deux octets calculés à partir de tout le message : le <b>CRC</b>. Celui qui reçoit refait le calcul ; un résultat différent veut dire que le message a été abîmé en route.",
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maître' }, cells: { req: { '0,4': 'on' } },
      flow: [{ path: ALONG, kind: 'question' }] },
    { name: "L'esclave 3 répond", text: "La réponse a la même forme : son adresse, le même code fonction, le nombre d'octets qui suivent (2, un registre), la valeur, et son propre CRC.",
      show: [...BUS, 'ans'], state: { s3: 'on' }, badge: { m: 'maître', s3: 'esclave' },
      flow: [{ path: BACK, kind: 'réponse' }],
      metrics: { 'Qui parle': "l'esclave 3", Message: 'réponse' } },
    { name: 'Lire la valeur', text: "00 D7 en hexadécimal, c'est 215. Modbus transporte un nombre, sans unité ni virgule. C'est la table de registres du fabricant qui dit : « registre 100, température en dixièmes de degré ». Donc 21,5 °C.",
      show: [...BUS, 'ans'], state: { m: 'ok' }, badge: { m: '215 → 21,5 °C' }, cells: { ans: { '*,3': 'ok' } },
      metrics: { 'Valeur lue': ['21,5 °C', 'good'] } },
    { name: 'Un esclave muet', text: "Le maître passe au suivant : c'est l'interrogation à tour de rôle (<i>polling</i>). Le compteur n° 1 est débranché : pas de réponse. Le maître attend un délai fixé (<i>time-out</i>), note l'erreur et continue sa tournée.",
      show: [...BUS, 'req'], state: { s1: 'off', m: 'hot' }, badge: { s1: 'pas de réponse', m: 'time-out' }, rows: { req: [['01', '03', '…', '…', 'CRC'], PARTS] }, cells: { req: { '0,0': 'hot' } },
      flow: [{ path: ['m', 's1'], kind: 'sans réponse' }],
      metrics: { 'Qui parle': 'le maître', Message: ['sans réponse', 'bad'], 'Valeur lue': '–' } },
  ],
}
}
