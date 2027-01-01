// The scene of the lesson: the 256 addresses 192.168.10.0 to 192.168.10.255 laid out as a strip, cut into blocks by the mask.
// One unit along the strip is 40 addresses, so a device with last number n stands beside the strip at x = n / 40: the PC and A in front, B behind.
// The addresses are an invented example in a private range (RFC 1918).
{
  const block = (from, to, color) => ({ at: [(from + to + 1) / 80, 0], dims: [(to - from + 1) / 40 - 0.1, 1.6, 0.2], color, text: `.${from} à .${to}` })
  const device = (n, kind, label, y = 3) => ({ at: [n / 40, y], kind, size: 0.7, color: 'grey', label })
  const BASE = ['lo', 'hi', 'pc', 'a'], ALL = [...BASE, 'b']
  window.SCENE = {
    nodes: {
      lo: { at: [-0.6, 0], kind: 'slab', size: 0.3, color: 'ink' },
      hi: { at: [6.8, 0], kind: 'slab', size: 0.3, color: 'ink', label: '192.168.10.255' },
      n0: block(0, 255, 'grey'),
      n24: block(0, 255, 'blue'),
      h0: block(0, 127, 'blue'), h1: block(128, 255, 'yellow'),
      q0: block(0, 63, 'blue'), q1: block(64, 127, 'grey'), q2: block(128, 191, 'grey'), q3: block(192, 255, 'yellow'),
      pc: device(5, 'laptop', 'PC .5'),
      b: device(60, 'controller', 'B .60', -3),
      a: device(200, 'controller', 'A .200', 3.5),
    },
    metrics: ['Masque', 'Adresses par bloc', 'PC et A : même réseau ?'],
    steps: [
      { name: 'Voisin, ou pas ?', text: 'Le PC 192.168.10.5 veut écrire à l\'automate A, 192.168.10.200. Avant d\'envoyer quoi que ce soit il doit trancher : A est-il sur mon réseau (je lui parle directement) ou ailleurs (je confie le paquet à la <i>passerelle</i> : le routeur par lequel on sort du réseau) ? L\'adresse seule ne le dit pas.',
        show: [...BASE, 'n0'], state: { pc: 'hot' }, badge: { pc: 'A voisin ?' },
        metrics: { Masque: '?', 'Adresses par bloc': '?', 'PC et A : même réseau ?': '?' } },
      { name: 'Le masque /24', text: 'Une adresse IP fait 32 bits, écrits en 4 nombres de 0 à 255. Un <i>bit</i> est un chiffre qui ne vaut que 0 ou 1 ; huit bits à la suite écrivent un nombre de 0 à 255. Le <b>masque</b> dit combien de bits, depuis la gauche, nomment le réseau ; le reste nomme la machine. <b>/24</b>, qui s\'écrit aussi 255.255.255.0 : les trois premiers nombres sont le réseau, soit un seul bloc de 256 adresses.',
        show: [...BASE, 'n24'],
        metrics: { Masque: '/24', 'Adresses par bloc': '256' } },
      { name: 'Même bloc, même réseau', text: 'Le PC applique son masque aux deux adresses et ne garde que la partie réseau : 192.168.10.0 pour lui, 192.168.10.0 pour A. C\'est la même : A est un voisin, le PC lui parle directement.',
        show: [...BASE, 'n24'], state: { pc: 'ok', a: 'ok' }, badge: { pc: 'réseau .0', a: 'réseau .0' },
        metrics: { 'PC et A : même réseau ?': ['oui', 'good'] } },
      { name: 'Un bit de plus : /25', text: 'Avec <b>/25</b> (255.255.255.128), le réseau prend un bit de plus et le bloc se coupe en deux moitiés de 128 adresses. Le PC est dans la première, A dans la seconde : pour le PC, A n\'est plus un voisin.',
        show: [...BASE, 'h0', 'h1'], state: { a: 'hot' }, badge: { pc: 'réseau .0', a: 'réseau .128' },
        metrics: { Masque: '/25', 'Adresses par bloc': '128', 'PC et A : même réseau ?': ['non', 'bad'] } },
      { name: 'Encore un : /26', text: 'Avec <b>/26</b> (255.255.255.192), quatre blocs de 64. Le PC et l\'automate B (.60) sont dans le premier ; A est dans le dernier, qui commence à .192.',
        show: [...ALL, 'q0', 'q1', 'q2', 'q3'], state: { a: 'hot', b: 'ok' }, badge: { pc: 'réseau .0', b: 'réseau .0', a: 'réseau .192' },
        metrics: { Masque: '/26', 'Adresses par bloc': '64' } },
      { name: 'Le calcul, sans dessin', text: 'Taille du bloc : 256 − 192 = 64. Les blocs commencent donc à 0, 64, 128 et 192 ; 200 tombe dans celui de 192. En binaire c\'est la même chose : 200 = 1100 1000, le masque 192 = 1100 0000, on garde les bits où le masque vaut 1 : 1100 0000 = 192.',
        show: [...ALL, 'q0', 'q1', 'q2', 'q3'], state: { q3: 'on', a: 'on' }, badge: { a: '200 → 192' } },
      { name: 'Deux adresses réservées', text: 'Dans chaque bloc, la première adresse nomme le réseau (.192) et la dernière sert à écrire à tout le bloc, c\'est son <i>broadcast</i> (.255). Aucune des deux ne se donne à une machine : il en reste 64 − 2 = 62, de .193 à .254.',
        show: [...ALL, 'q0', 'q1', 'q2', 'q3'], state: { q3: 'on', a: 'on' }, badge: { a: '62 machines' } },
      { name: 'Le piège : deux masques', text: 'Chacun décide avec <b>son</b> masque. Le PC réglé en /24 croit A voisin et lui écrit directement. A, réglé en /26, calcule que .5 n\'est pas dans son bloc : sa réponse part vers sa passerelle, ou nulle part s\'il n\'en a pas. Un sens marche, l\'autre non.',
        show: [...ALL, 'q0', 'q1', 'q2', 'q3'], state: { pc: 'ok', a: 'hot' }, badge: { pc: '/24 : voisin', a: '/26 : ailleurs' },
        metrics: { Masque: ['/24 et /26', 'bad'], 'Adresses par bloc': '–', 'PC et A : même réseau ?': ['désaccord', 'bad'] } },
    ],
  }
  // The strip's first address is written above its marker, clear of the devices standing in front of it.
  SCENE.steps.forEach((step) => { step.badge = { lo: '192.168.10.0', ...step.badge } })
}
