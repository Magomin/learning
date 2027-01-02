// The scene of the lesson: getting typed data out of a model, and checking it. One extraction followed from start to finish.
// From the repo's lesson: the sentence about the Sony WH-1000XM5 ($348.00, in stock) and the JSON the program wants,
// « Respond in JSON » valid about 9 times in 10 with its three failures (markdown fences, a preamble, a bracket closed early),
// the product schema (product string, price number >= 0, in_stock boolean, categories optional array), the validator's test cases
// (price 10.0 passes ; −5.0 ; no price ; "ten") and its error messages, the 3 attempts of extract_with_retry, the four levels
// (prompt, JSON mode, schema mode, constrained decoding), and the invented price 299.99 that every schema lets through.
// Invented here: the failed first attempt of step 6 ("price": "$348", no in_stock), whose two errors are the ones the repo's
// validator would give, in its order ; and the count of step 7, which assumes the attempts are independent.
// Recomputed: 1 − 0,1² = 99 % ; 1 − 0,1³ = 99,9 % ; for 1 000 requests 1 000 + 100 + 10 = 1 110 calls and 1 left invalid.
// The picture: the model is a server, the program a laptop, what travels between them a list of lines between brackets ;
// the schema, the checks and the levels are tables (first row = header) ; the success after 1, 2, 3 attempts is bars.
// Red = refused or broken, green = accepted, blue = the errors sent back to the model.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const out = (...lines) => ({ out: [0, 1, 2, 3, 4].map((n) => [lines[n] || '']) })
const TABLE = { at: P(0, 6.4), kind: 'matrix' }
const under = (x, y, label) => ({ text: [x, y], label })
const CHECKS = [['champ', 'valeur reçue', 'validateur'], ['product', '"Sony WH-…"', 'string : ok'], ['price', '348.0', '≥ 0 : ok'], ['in_stock', 'true', 'boolean : ok']]
window.SCENE = {
  nodes: {
    model: { at: P(0, 0.6), kind: 'server', color: 'blue', label: 'Modèle (LLM)' },
    out: { ...TABLE, cw: 350, rows: [[''], [''], [''], [''], ['']], label: 'ce que le modèle renvoie' },
    schema: { ...TABLE, cw: 96, rows: [['champ', 'type', 'règle', 'requis'], ['product', 'string', '–', 'oui'], ['price', 'number', '≥ 0', 'oui'], ['in_stock', 'boolean', '–', 'oui'], ['categories', 'array', '–', 'non']], label: 'le JSON Schema, en tableau' },
    checks: { ...TABLE, cw: 128, rows: CHECKS, label: 'le validateur, champ par champ' },
    cases: { ...TABLE, cw: 192, rows: [['sortie reçue', 'erreur du validateur'], ['price: 10.0', 'aucune'], ['price: −5.0', 'less than minimum 0'], ['(pas de price)', 'required field missing'], ['price: "ten"', 'expected number']], label: 'quatre sorties, un même schéma' },
    levels: { ...TABLE, cw: 192, rows: [['niveau', 'ce qui est garanti'], ['prompt seul', 'rien (≈ 9 fois sur 10)'], ['JSON mode', 'du JSON qui se lit'], ['schema mode', 'tes champs, tes types'], ['constrained decoding', 'le moyen du schema mode']], label: 'quatre niveaux de garantie' },
    tries: { at: P(0, 6.4), kind: 'chart', w: 8, h: 4.4, x: [0.5, 3.5], y: [0, 100], ticks: { y: [50, 100] }, label: '% de demandes avec une sortie valide' },
    prog: { at: P(0, 9.5), kind: 'laptop', label: 'Ton programme' },
  },
  links: [['model', 'out'], ['out', 'prog']],
  metrics: ['Niveau', 'Sortie', 'Ton programme'],
  legend: { 'refusé ou cassé': '#c4242a', 'accepté': '#2e7d32', 'erreurs renvoyées': '#1d5fbf' },
  steps: [
    { name: 'Une phrase juste, inutilisable', text: 'Tu demandes à un <i>LLM</i> d\'extraire le produit, le prix et la disponibilité d\'un texte. Il répond par une phrase, et elle est juste. Mais ton programme de stock ne lit pas des phrases : il veut un objet <i>JSON</i> (des champs nommés, chacun avec un type), ici {"product": "Sony WH-1000XM5", "price": 348.0, "in_stock": true}.',
      show: ['model', 'out', 'prog'], rows: out('The product is the Sony WH-1000XM5', 'headphones, which cost $348.00 and', 'are currently in stock.'), cells: { out: { '0,0': 'hot', '1,0': 'hot', '2,0': 'hot' } }, state: { prog: 'hot' }, badge: { prog: 'veut du JSON' }, flow: [{ path: ['model', 'out', 'prog'], kind: 'refusé ou cassé' }],
      metrics: { Niveau: 'aucun', Sortie: 'une phrase', 'Ton programme': ['ne lit rien', 'bad'] } },
    { name: '« Respond in JSON » : 9 fois sur 10', text: 'Tu ajoutes « réponds en JSON » au prompt. D\'après le dépôt, ça marche environ 9 fois sur 10. Le reste du temps le modèle ajoute une phrase d\'annonce, entoure le JSON de ``` comme dans un chat, ou ferme une accolade trop tôt. Le JSON est là, mais ton parseur lit la première ligne et plante.',
      show: ['model', 'out', 'prog'], rows: out('Here\'s the JSON:', '```json', '{"product": "Sony WH-1000XM5",', '"price": 348.0, "in_stock": true}', '```'), cells: { out: { '0,0': 'hot', '1,0': 'hot', '4,0': 'hot' } }, state: { prog: 'hot' }, badge: { prog: 'le parseur plante' }, flow: [{ path: ['model', 'out', 'prog'], kind: 'refusé ou cassé' }],
      metrics: { Niveau: 'prompt seul', Sortie: 'JSON emballé', 'Ton programme': ['plante 1 fois sur 10', 'bad'] } },
    { name: 'Le contrat : un JSON Schema', text: 'Avant de corriger, il faut dire ce qui est attendu. Un <i>JSON Schema</i> est ce contrat, écrit lui-même en JSON : pour chaque champ, son type, ses règles, et s\'il est obligatoire. Ici quatre champs, dont trois requis ; le prix est un nombre qui ne descend pas sous 0. En Python, on écrit une classe <i>Pydantic</i> et elle produit ce schéma.',
      show: ['schema', 'prog'], badge: { prog: 'écrit le contrat' },
      metrics: { Niveau: '–', Sortie: '–', 'Ton programme': 'fixe le schéma' } },
    { name: 'Le validateur compare, champ par champ', text: 'Un validateur parcourt la sortie avec le schéma à côté. D\'abord les champs requis : sont-ils tous là ? Puis chaque champ présent : a-t-il le bon type, respecte-t-il sa règle ? Il ne s\'arrête pas à la première faute : il rend la liste de toutes les erreurs. Ici la liste est vide : la sortie passe.',
      show: ['checks', 'prog'], cells: { checks: { '1,2': 'ok', '2,2': 'ok', '3,2': 'ok' } }, state: { prog: 'ok' }, badge: { prog: '0 erreur' },
      metrics: { Sortie: 'objet complet', 'Ton programme': ['accepte', 'good'] } },
    { name: 'Trois sorties qu\'il refuse', text: 'Les cas de test du dépôt, sur le seul champ price. Un prix de −5.0 est bien un nombre, mais sous le minimum. Un objet sans price : champ requis manquant. Un prix "ten" : un nombre était attendu, c\'est un texte (« expected number, got str »). Les trois sont du JSON parfaitement valide : seul le schéma les arrête.',
      show: ['cases', 'prog'], cells: { cases: { '1,*': 'ok', '2,*': 'hot', '3,*': 'hot', '4,*': 'hot' } }, badge: { prog: '1 acceptée, 3 refusées' },
      metrics: { Sortie: '4 objets JSON', 'Ton programme': '1 accepté sur 4' } },
    { name: 'Relancer, avec les erreurs', text: 'Une sortie refusée n\'est pas perdue : tu renvoies au modèle sa sortie et la liste des erreurs, et tu redemandes. Exemple inventé : au premier essai, le prix est un texte et in_stock manque, deux erreurs ; au second, tout passe. La bibliothèque Instructor fait cette boucle pour toi. Le code du dépôt s\'arrête à 3 essais.',
      show: ['model', 'out', 'prog'], rows: out('1 · {"product": "Sony WH-1000XM5",', '"price": "$348"}', '.in_stock: required field missing', '.price: expected number, got str', '2 · {…, "price": 348.0, "in_stock": true}'), cells: { out: { '0,0': 'hot', '1,0': 'hot', '2,0': 'on', '3,0': 'on', '4,0': 'ok' } }, state: { prog: 'ok' }, badge: { prog: 'essai 2 : accepté' }, flow: [{ path: ['prog', 'out', 'model'], kind: 'erreurs renvoyées' }],
      metrics: { Niveau: 'prompt + relance', Sortie: 'valide au 2ᵉ essai', 'Ton programme': ['accepte', 'good'] } },
    { name: 'Ce que la relance rapporte et coûte', text: 'Si un essai est valide 9 fois sur 10 et que les essais ne dépendent pas l\'un de l\'autre (hypothèse d\'ici), rater deux fois arrive dans 0,1 × 0,1 = 1 % des cas : <b>99 %</b> de réussite en 2 essais, <b>99,9 %</b> en 3. Le prix, pour 1 000 demandes : 1 000 + 100 + 10 = <b>1 110 appels</b>, un temps de réponse doublé ou triplé pour les malchanceuses, et 1 demande qui échoue quand même.',
      show: ['tries'], chart: { tries: [{ bar: [1, 90], label: '90 %' }, { bar: [2, 99], color: 'green', label: '99 %' }, { bar: [3, 99.9], color: 'green', label: '99,9 %' }, under(1, -7, '1 essai'), under(2, -7, '2 essais'), under(3, -7, '3 essais')] },
      metrics: { Sortie: '999 sur 1 000', 'Ton programme': '1 110 appels' } },
    { name: 'Mieux : que l\'API garantisse', text: 'Au-dessus du prompt, l\'API peut s\'engager. <i>JSON mode</i> : la sortie se lit toujours comme du JSON, mais rien ne dit que tes champs y sont. <i>Schema mode</i> : tu envoies ton schéma, la sortie le respecte. Le moyen, c\'est le <i>constrained decoding</i> : à chaque token, ceux qui casseraient le schéma sont interdits (leçon « Sorties structurées : le constrained decoding »). Plus de relance pour la forme.',
      show: ['levels'], cells: { levels: { '1,*': 'hot', '3,*': 'ok', '4,*': 'ok' } },
      metrics: { Niveau: 'schema mode', Sortie: 'toujours conforme', 'Ton programme': ['1 appel', 'good'] } },
    { name: 'Ce qu\'aucun schéma ne voit', text: 'Le texte dit 348 dollars et le modèle écrit 299.99. C\'est un nombre, il est positif : le validateur passe, le schema mode aussi. Un schéma vérifie la <b>forme</b>, jamais que la valeur est vraie. Pour ça il faut comparer à des réponses écrites à la main, sur un jeu d\'exemples.',
      show: ['checks', 'prog'], rows: { checks: [CHECKS[0], CHECKS[1], ['price', '299.99', '≥ 0 : ok'], CHECKS[3]] }, cells: { checks: { '1,2': 'ok', '2,1': 'hot', '2,2': 'ok', '3,2': 'ok' } }, state: { prog: 'ok' }, badge: { prog: '0 erreur, prix faux' },
      metrics: { Niveau: 'n\'importe lequel', Sortie: ['prix inventé', 'bad'], 'Ton programme': 'accepte quand même' } },
  ],
}
}
