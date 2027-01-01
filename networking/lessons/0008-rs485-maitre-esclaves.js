// The scene of the lesson: one RS-485 pair running from device to device, a master and three slaves, as Modbus RTU uses it.
// The devices and the register values are an invented example; the two frames are real Modbus RTU frames, their CRC computed.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const CALL = [{ path: ['m', 's1', 's2', 's3'], kind: 'demande du maître' }]
  window.SCENE = {
    nodes: {
      m: { at: P(-6.3, 0), color: 'blue', label: 'Automate maître' },
      s1: { at: P(-2.1, 0), color: 'green', label: 'Compteur, adresse 1' },
      s2: { at: P(2.1, 0), color: 'green', label: 'Variateur, adresse 2' },
      s3: { at: P(6.3, 0), color: 'green', label: 'Sonde, adresse 3' },
    },
    links: [['m', 's1', 'both'], ['s1', 's2', 'both'], ['s2', 's3', 'both']],
    metrics: ['Qui parle', 'Adresse appelée'],
    legend: { 'demande du maître': '#1d5fbf', 'réponse de l\'esclave': '#2e7d32', 'signaux mélangés': '#c4242a' },
    steps: [
      { name: 'Une paire pour tous', text: 'En <b>RS-485</b>, tous les appareils sont branchés sur la même paire de fils, qui passe de l\'un à l\'autre. Ce que l\'un émet, tous l\'entendent. Si le compteur et la sonde parlent en même temps, leurs signaux se mélangent et plus personne ne comprend rien.',
        state: { s1: 'hot', s3: 'hot' }, badge: { s2: 'illisible' },
        flow: [{ path: ['s1', 's2'], kind: 'signaux mélangés' }, { path: ['s3', 's2'], kind: 'signaux mélangés' }],
        metrics: { 'Qui parle': ['deux à la fois', 'bad'], 'Adresse appelée': '–' } },
      { name: 'Un maître, des esclaves', text: 'La règle de Modbus RTU : un seul <b>maître</b> sur la ligne, et des <b>esclaves</b> qui ne parlent jamais sans avoir été interrogés. Chaque esclave porte une adresse unique, de 1 à 247, réglée sur l\'appareil.',
        state: { m: 'on' }, badge: { s1: 'se tait', s2: 'se tait', s3: 'se tait' },
        metrics: { 'Qui parle': 'personne' } },
      { name: 'Le maître appelle le 2', text: 'Le maître émet une trame : <b>02</b> 03 00 00 00 02 C4 38. Le premier octet est l\'adresse visée, 03 la fonction « lire des registres », puis lesquels (2 registres à partir du 0), et deux octets de contrôle, le CRC. Toute la ligne la reçoit.',
        state: { m: 'on' }, badge: { m: 'pour le 2' }, flow: CALL,
        metrics: { 'Qui parle': 'le maître', 'Adresse appelée': '2' } },
      { name: 'Chacun lit l\'adresse', text: 'Le compteur et la sonde lisent « 02 » : ce n\'est pas leur adresse, ils restent muets. Le variateur reconnaît la sienne, vérifie le CRC, et prépare sa réponse.',
        state: { s1: 'off', s2: 'on', s3: 'off' }, badge: { s1: 'pas moi', s2: 'c\'est moi', s3: 'pas moi' },
        metrics: { 'Qui parle': 'personne' } },
      { name: 'Le 2 répond', text: 'Le variateur émet : <b>02</b> 03 04 00 D7 00 00 79 0B. Son adresse, la fonction, 4 octets de données (le premier registre vaut 00 D7, soit 215), le CRC. La réponse parcourt toute la paire : le maître la prend, les deux autres l\'entendent et l\'ignorent.',
        state: { s2: 'on', m: 'ok' }, badge: { s2: 'registre = 215' },
        flow: [{ path: ['s2', 's1', 'm'], kind: 'réponse de l\'esclave' }, { path: ['s2', 's3'], kind: 'réponse de l\'esclave' }],
        metrics: { 'Qui parle': 'l\'esclave 2' } },
      { name: 'Au suivant', text: 'Un silence d\'au moins 3,5 caractères marque la fin de la trame. Le maître appelle ensuite le 3, puis le 1, et recommence : c\'est le <i>polling</i>. Un esclave qui a quelque chose d\'urgent ne peut pas le dire : il attend son tour.',
        state: { m: 'on', s3: 'on' }, badge: { m: 'pour le 3', s3: 'c\'est moi' }, flow: CALL,
        metrics: { 'Qui parle': 'le maître', 'Adresse appelée': '3' } },
      { name: 'Un esclave muet', text: 'Le compteur est éteint. Le maître l\'appelle, rien ne revient : il attend tout son délai de réponse avant de passer au suivant. Chaque appareil absent coûte ce délai à chaque tour, et toute la ligne ralentit.',
        state: { m: 'hot', s1: 'off' }, badge: { m: 'pour le 1… rien', s1: 'éteint' }, flow: CALL,
        metrics: { 'Qui parle': ['personne', 'bad'], 'Adresse appelée': '1' } },
      { name: 'Les règles du câble', text: 'Pour que la ligne marche : la même vitesse et la même parité sur tous les appareils, une adresse différente pour chacun, un câble qui va d\'un appareil au suivant sans étoile, et une résistance de <b>terminaison</b> à chaque bout de la ligne, nulle part ailleurs.',
        state: { m: 'ok', s1: 'ok', s2: 'ok', s3: 'ok' }, badge: { m: 'terminaison', s3: 'terminaison' },
        metrics: { 'Qui parle': 'personne', 'Adresse appelée': '–' } },
    ],
  }
}
