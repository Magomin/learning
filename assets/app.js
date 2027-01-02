// The shell around every page: the sidebar drawn from the subjects, the phone menu, the quizzes,
// which lessons are finished (kept in this browser), and the blocks of the home and of a subject's page.
(() => {
  const root = new URL('..', document.currentScript.src).href
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag)
    for (const k in attrs) node.setAttribute(k, attrs[k])
    node.append(...children)
    return node
  }
  const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`

  const some = (n, one, many) => `${n} ${n === 1 ? one : many}`
  const tally = (n, all) => t(`${n} sur ${plural(all, 'leçon')} terminée${n > 1 ? 's' : ''}`, `${n} de ${some(all, 'lección terminada', 'lecciones terminadas')}`)

  const lessons = COURSE.flatMap((subject) => subject.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({
    ...lesson, subject, chapter, id: `${subject.id}/${lesson.file}`, href: `${root}${subject.id}/lessons/${lesson.file}.html`,
  }))))
  const of = (subject) => lessons.filter((lesson) => lesson.subject === subject)
  COURSE.forEach((subject) => of(subject).forEach((lesson, n) => { lesson.n = n + 1 }))
  const page = location.href.split(/[?#]/)[0]
  const here = lessons.find((lesson) => page === lesson.href)
  const home = document.querySelector('[data-home]')
  const subjectPage = document.querySelector('[data-subject]')
  const hereSubject = here?.subject || COURSE.find((subject) => subject.id === subjectPage?.dataset.subject)

  // A subject with lang: 'es' has its pages in Spanish, shell included; the home stays in French.
  const t = (fr, es) => (hereSubject?.lang === 'es' ? es : fr)

  // Progress is the set of finished lessons, kept in this browser. It moves to another device as a link:
  // index.html#p=bms:1.4;algorithms:2 (each lesson by the number its file starts with), which the home adds to what is already there.
  // shortcut: no account and no server, so two devices agree only after the link is opened; sync it when that hurts.
  const KEY = 'learning:done'
  const done = new Set(JSON.parse(localStorage.getItem(KEY) || '[]'))
  const save = () => localStorage.setItem(KEY, JSON.stringify([...done]))
  const count = (list) => list.filter((lesson) => done.has(lesson.id)).length
  const carry = () => `${root}index.html#p=` + COURSE.filter((subject) => count(of(subject)))
    .map((subject) => `${subject.id}:${of(subject).filter((lesson) => done.has(lesson.id)).map((lesson) => parseInt(lesson.file)).join('.')}`).join(';')
  // pasted over the home already open, the link only changes the hash: read it again
  if (home) addEventListener('hashchange', () => { if (location.hash.startsWith('#p=')) location.reload() })
  if (home && location.hash.startsWith('#p=')) {
    decodeURIComponent(location.hash.slice(3)).split(';').forEach((part) => {
      const [id, numbers = ''] = part.split(':')
      numbers.split('.').forEach((n) => { const lesson = lessons.find((each) => each.subject.id === id && parseInt(each.file) === +n); if (lesson) done.add(lesson.id) })
    })
    save()
    history.replaceState(null, '', location.pathname)
  }

  // Spaced review: a finished lesson's questions come back 1, 3 then 7 days later; three reviews without a slip and it is mastered.
  // A slip sends it back to tomorrow. REVIEW holds { lesson id: [reviews passed, day it is due] }; a finished lesson with no entry is due now.
  // shortcut: the link to another device carries the finished lessons, not these dates; there, every carried lesson is due at once.
  const REVIEW = 'learning:review', GAPS = [1, 3, 7]
  const review = JSON.parse(localStorage.getItem(REVIEW) || '{}')
  const day = (ahead = 0) => new Date(Date.now() + ahead * 864e5).toLocaleDateString('sv') // 2027-01-01, in his own time zone
  const passed = (lesson) => (review[lesson.id] || [0])[0]
  const mastered = (lesson) => done.has(lesson.id) && passed(lesson) >= GAPS.length
  const due = (lesson) => done.has(lesson.id) && !mastered(lesson) && (review[lesson.id]?.[1] || '') <= day()
  const plan = (lesson, n) => { review[lesson.id] = [n, day(GAPS[n] || 0)]; localStorage.setItem(REVIEW, JSON.stringify(review)) }

  // Where he stands is read from the finished lessons alone: a level every 5 lessons, six medals for the whole course,
  // and three per subject (a first lesson, half of those written, all of them).
  const PER_LEVEL = 5
  const GLYPH = {
    flag: '<path d="M6 21V4h11l-2.5 4 2.5 4H6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.2 6L12 16.7 6.5 19.6l1.2-6L3.2 9.4l6.1-.8z"/>',
    'ai-engineering': '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2.5"/><circle cx="19" cy="12" r="2"/><path d="m6.6 7.3 3.5 3M6.6 16.7l3.5-3M14.5 12H17"/>',
    'system-design': '<rect x="4" y="4" width="16" height="6" rx="1"/><rect x="4" y="14" width="16" height="6" rx="1"/><path d="M7.5 7h.01M7.5 17h.01M12 10v4"/>',
    algorithms: '<circle cx="12" cy="5" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="m11 7-4 9M13 7l4 9"/>',
    'operating-systems': '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
    networking: '<path d="M4 9h15l-3-3M20 15H5l3 3"/>',
    bms: '<path d="M6 21V4h12v17M3 21h18M10 21v-4h4v4M9.5 8h.01M14.5 8h.01M9.5 12h.01M14.5 12h.01"/>',
  }
  const figure = (n) => `<text x="12" y="16" text-anchor="middle">${n}</text>`
  const level = () => ({ n: 1 + Math.floor(count(lessons) / PER_LEVEL), into: count(lessons) % PER_LEVEL })
  const TIERS = t(['Découverte', 'Mi-parcours', 'Terminé'], ['Inicio', 'A mitad', 'Terminado'])
  const tiers = (subject) => {
    const mine = of(subject), n = count(mine)
    return [1, Math.ceil(mine.length / 2), mine.length].map((need, tier) => ({ name: `${subject.name}${t(' :', ':')} ${TIERS[tier]}`, how: `${Math.min(n, need)}/${need}`, glyph: GLYPH[subject.id] || GLYPH.star, got: mine.length > 0 && n >= need }))
  }
  const written = () => COURSE.filter((subject) => of(subject).length)
  const awards = () => {
    const n = count(lessons), all = lessons.length
    const at = (need, name, glyph) => ({ name, how: `${Math.min(n, need)}/${need}`, glyph, got: n >= need })
    return [
      at(1, t('Premier pas', 'Primer paso'), GLYPH.flag), at(10, t('Dix leçons', 'Diez lecciones'), figure(10)), at(25, t('Vingt-cinq leçons', 'Veinticinco lecciones'), figure(25)), at(50, t('Cinquante leçons', 'Cincuenta lecciones'), figure(50)),
      { name: t("Tour d'horizon", 'Vista general'), how: `${written().filter((subject) => count(of(subject))).length}/${written().length} matières`, glyph: GLYPH.compass, got: all > 0 && written().every((subject) => count(of(subject))) },
      { name: t('Programme complet', 'Programa completo'), how: `${n}/${all}`, glyph: GLYPH.star, got: all > 0 && n === all },
    ]
  }
  const medal = (award) => {
    const m = el('span', { class: `medal${award.got ? ' got' : ''}` })
    m.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path class="hex" d="M24 3 42 13.5v21L24 45 6 34.5v-21z"/><g transform="translate(12 12)">${award.glyph}</g></svg>`
    return m
  }
  const card = (award, ...more) => el('li', award.got ? { class: 'got' } : {}, medal(award), el('b', {}, award.name), el('small', {}, award.got ? t('Obtenu', 'Conseguida') : award.how), ...more)
  const earned = () => [`${t('Niveau', 'Nivel')} ${level().n}`, ...[...awards(), ...COURSE.flatMap(tiers)].filter((award) => award.got).map((award) => award.name)]
  const status = (lesson) => (done.has(lesson.id) ? 'Terminée' : '')

  const MARK = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 2 20 6.5v9L11 20 2 15.5v-9z" fill="#fff" stroke="#0a0a0a" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 6.5 11 11l9-4.5M11 11v9" fill="none" stroke="#0a0a0a" stroke-width="1.5" stroke-linejoin="round"/><path d="M11 11v9l9-4.5v-9z" fill="#0a0a0a"/></svg>'
  const brand = () => { const a = el('a', { class: 'brand', href: `${root}index.html` }); a.innerHTML = `${MARK}<span>Learning</span>`; return a }

  const tick = (lesson) => (done.has(lesson.id) ? el('span', { class: 'tick on', role: 'img', 'aria-label': t('Terminée', 'Terminada') }) : el('span', { class: 'tick' }))

  // The sidebar: the subjects, and under the one being read its chapters; a chapter opens on its lessons.
  const sidebar = el('aside', { class: 'sidebar', id: 'sidebar', 'aria-label': t('Leçons', 'Lecciones') })
  const drawSidebar = () => {
    const open = new Set([...sidebar.querySelectorAll('details[open]')].map((d) => d.dataset.id))
    sidebar.replaceChildren(brand())
    COURSE.forEach((subject) => {
      const mine = of(subject)
      const top = el('a', { class: 'subject', href: `${root}${subject.id}/index.html` }, el('span', {}, subject.name), el('span', { class: 'count' }, `${mine.filter((lesson) => done.has(lesson.id)).length}/${mine.length}`))
      if (subject === hereSubject) top.setAttribute('aria-current', subjectPage ? 'page' : 'true')
      sidebar.append(top)
      if (subject !== hereSubject) return
      sidebar.append(el('div', { class: 'tree' }, ...subject.chapters.filter((chapter) => chapter.lessons.length).map((chapter) => {
        const own = mine.filter((lesson) => lesson.chapter === chapter)
        const box = el('details', { 'data-id': chapter.name }, el('summary', {}, el('span', {}, chapter.name), el('span', { class: 'count' }, `${own.filter((lesson) => done.has(lesson.id)).length}/${own.length}`)),
          el('ul', {}, ...own.map((lesson) => {
            const a = el('a', { href: lesson.href }, el('span', { class: 'n' }, String(lesson.n)), el('span', {}, lesson.title), tick(lesson))
            if (lesson === here) a.setAttribute('aria-current', 'page')
            return el('li', {}, a)
          })))
        if (chapter === here?.chapter || open.has(chapter.name)) box.open = true
        return box
      })))
    })
    const finished = lessons.filter((lesson) => done.has(lesson.id)).length
    sidebar.append(el('p', { class: 'tally' }, `${t('Niveau', 'Nivel')} ${level().n} · ${tally(finished, lessons.length)}`))
  }
  drawSidebar()

  // No icon file: without this line every first visit asks the server for one it does not have.
  document.head.append(el('link', { rel: 'icon', href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' fill='%23111'/%3E%3Cpath d='M5 3v10h6' fill='none' stroke='%23fff' stroke-width='2'/%3E%3C/svg%3E" }))
  const menu = el('button', { type: 'button', 'aria-controls': 'sidebar', 'aria-expanded': 'false' }, 'Menu')
  menu.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open')
    menu.setAttribute('aria-expanded', String(open))
    menu.textContent = open ? t('Fermer', 'Cerrar') : 'Menu'
    if (open) sidebar.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'center' })
  })
  document.body.prepend(el('header', { class: 'topbar' }, brand(), menu), sidebar)

  const stage = here && document.getElementById('scene')
  if (stage) {
    localStorage.setItem('learning:last', here.subject.id)
    const onward = stage.querySelector('.scene-nav .next'), back = stage.querySelector('.scene-nav .back'), recap = document.querySelector('.after')
    const atEnd = () => stage.querySelector('.scene-steps li:last-child').classList.contains('here')
    const label = () => { if (recap && atEnd()) { onward.disabled = false; onward.textContent = t('Vérifie ce que tu as retenu ↓', 'Comprueba lo que recuerdas ↓') } }
    let wasAtEnd = false
    stage.addEventListener('click', () => { wasAtEnd = atEnd() }, true)
    onward.addEventListener('click', () => { if (wasAtEnd && recap) recap.scrollIntoView({ behavior: 'smooth' }) })
    stage.addEventListener('scene:step', (event) => {
      history.replaceState(null, '', `#${event.detail.step + 1}`)
      localStorage.setItem('learning:at', JSON.stringify([here.id, event.detail.step + 1]))
      label()
    })
    label()
    document.addEventListener('keydown', (event) => {
      if (stage.contains(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === 'ArrowRight' && !atEnd()) onward.click()
      if (event.key === 'ArrowLeft') back.click()
    })
  }

  // A quiz: <div class="quiz"> with buttons, the right one carrying data-right, and a <p class="why">.
  // A lesson holds a reserve of questions and asks three: its first three at the first reading, three drawn at random at each review,
  // so that a review is not passed by knowing the three questions by heart.
  const SHOWN = 3, shuffled = (list) => list.map((item) => [Math.random(), item]).sort(([x], [y]) => x - y).map(([, item]) => item)
  const reserve = [...document.querySelectorAll('.quiz')]
  const quizzes = here && done.has(here.id) ? shuffled(reserve).slice(0, SHOWN) : reserve.slice(0, SHOWN)
  reserve.forEach((quiz) => { if (!quizzes.includes(quiz)) quiz.remove() })
  // the answers change place at each visit, so a review is not passed by remembering where the right one was
  quizzes.forEach((quiz) => shuffled([...quiz.querySelectorAll('button')]).forEach((button) => quiz.querySelector('.why').before(button)))
  let slipped = false, verdict = ''
  // A review starts from memory: the scene and « À retenir » are put away, he writes what he recalls, answers,
  // and they come back beside his own words once the three answers are in.
  const reviewing = here && due(here) && document.querySelector('.after .keep')
  if (reviewing) {
    document.body.classList.add('reviewing')
    document.querySelector('.after').prepend(el('section', { class: 'panel recall' }, el('h2', {}, t('Révision : de mémoire d\'abord', 'Repaso: primero, de memoria')),
      el('p', {}, t('Écris en quelques lignes ce que tu retiens de cette leçon, puis réponds aux questions. La scène et « À retenir » reviennent ensuite, pour comparer.',
        'Escribe en unas líneas lo que recuerdas de esta lección y responde a las preguntas. La escena y «Para recordar» vuelven después, para comparar.')),
      el('textarea', { rows: '7', 'aria-label': t('Ce que tu retiens de cette leçon', 'Lo que recuerdas de esta lección') })))
  }
  if (here && new URLSearchParams(location.search).has('revue')) addEventListener('load', () => quizzes[0]?.scrollIntoView())
  const onward = document.querySelector('.onward')
  const drawOnward = () => {
    if (!onward || !here) return
    const mine = of(here.subject), after = mine[mine.indexOf(here) + 1]
    const left = quizzes.filter((quiz) => !quiz.classList.contains('done')).length
    const card = (lesson, label, cls) => el('a', { class: cls, href: lesson.href }, el('small', {}, label), el('b', {}, lesson.title))
    const before = mine[mine.indexOf(here) - 1]
    onward.replaceChildren(
      el('span', {}, left && due(here) ? t(`À réviser : ${plural(left, 'question')}.`, `Por repasar: ${some(left, 'pregunta', 'preguntas')}.`)
        : verdict || (done.has(here.id) || !left ? t('Leçon terminée.', 'Lección terminada.') : t(`Encore ${plural(left, 'question')} pour terminer la leçon.`, `Te ${left === 1 ? 'queda' : 'quedan'} ${some(left, 'pregunta', 'preguntas')} para terminar la lección.`))),
      before ? card(before, t('← Leçon précédente', '← Lección anterior'), 'prev') : el('i'),
      after ? card(after, t('Leçon suivante →', 'Lección siguiente →'), 'next') : el('a', { class: 'next', href: `${root}${here.subject.id}/index.html` }, el('small', {}, t('Dernière leçon écrite', 'Última lección escrita')), el('b', {}, t('Retour au programme', 'Volver al programa'))),
    )
  }
  quizzes.forEach((quiz) => quiz.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => {
    if (quiz.classList.contains('done')) return
    // a wrong answer is struck out and the question stays open: a lesson is finished on three right answers, not three clicks
    if (!button.hasAttribute('data-right')) { button.classList.add('wrong'); button.disabled = true; slipped = true; return }
    quiz.classList.add('done')
    button.classList.add('right')
    if (here && due(here) && quizzes.every((each) => each.classList.contains('done'))) {
      const n = slipped ? 0 : passed(here) + 1
      plan(here, n)
      document.body.classList.remove('reviewing')
      verdict = slipped ? t('Une erreur : la leçon revient demain.', 'Un error: la lección vuelve mañana.')
        : n >= GAPS.length ? t('Leçon maîtrisée : trois révisions sans erreur.', 'Lección dominada: tres repasos sin errores.')
        : t(`Révision réussie : la prochaine dans ${GAPS[n]} jours.`, `Repaso superado: el próximo, dentro de ${GAPS[n]} días.`)
    }
    if (here && !done.has(here.id) && quizzes.every((each) => each.classList.contains('done'))) {
      const before = earned()
      done.add(here.id)
      save()
      plan(here, 0)
      verdict = t('Leçon terminée. Ses questions reviennent demain.', 'Lección terminada. Sus preguntas vuelven mañana.')
      drawSidebar()
      // what this lesson has just unlocked, said once
      const fresh = earned().filter((name) => !before.includes(name))
      if (fresh.length) {
        const toast = el('p', { class: 'toast', role: 'status' }, el('small', {}, t('Débloqué', 'Desbloqueado')), ...fresh.map((name) => el('b', {}, name)))
        document.body.append(toast)
        setTimeout(() => toast.remove(), 8000)
      }
    }
    drawOnward()
  })))
  drawOnward()

  // A lesson says where it sits: its subject (a link back to the programme), its chapter, its rank.
  if (here) document.querySelector('.canvas').classList.add('lesson')
  if (here && document.querySelector('.crumb')) document.querySelector('.crumb').replaceChildren(
    el('a', { href: `${root}index.html` }, 'Learning'), ' › ', el('a', { href: `${root}${here.subject.id}/index.html` }, here.subject.name),
    ` › ${here.chapter.name} · ${t('Leçon', 'Lección')} ${here.n} ${t('sur', 'de')} ${of(here.subject).length}`)

  // A subject's page: one block per chapter that has lessons, in order; the chapters still to write come last, folded.
  if (subjectPage && hereSubject) {
    const mine = of(hereSubject), finished = mine.filter((lesson) => done.has(lesson.id)).length
    document.title = `${hereSubject.name} · Learning`
    subjectPage.querySelector('h1').textContent = hereSubject.name
    const lede = subjectPage.querySelector('.lede')
    lede.textContent = hereSubject.about
    lede.after(el('div', { class: 'meter' }, el('div', {}, el('i', { style: `width:${mine.length ? 100 * finished / mine.length : 0}%` })), tally(finished, mine.length)),
      mine.length ? el('ul', { class: 'medals' }, ...tiers(hereSubject).map((award, tier) => card({ ...award, name: TIERS[tier] }))) : '')
    const next = mine.find((lesson) => !done.has(lesson.id))
    const bar = subjectPage.querySelector('.next-up'), begin = finished ? t('Continuer', 'Continuar') : t('Commencer', 'Empezar')
    if (next) bar.append(el('p', {}, el('small', {}, `${begin} · ${t('leçon', 'lección')} ${next.n}, ${next.chapter.name}`), el('b', {}, next.title), next.pitch), el('a', { class: 'button', href: next.href }, begin))
    else bar.remove()
    // planned: lessons still to write, a title or [title, where to read it meanwhile]
    const planned = (chapter) => el('ul', {}, ...(chapter.planned || []).map((item) => el('li', {}, Array.isArray(item) ? el('a', { href: (hereSubject.plannedBase || '') + item[1], target: '_blank', rel: 'noopener' }, `${item[0]} ↗`) : item)))
    const later = hereSubject.chapters.filter((chapter) => !chapter.lessons.length)
    subjectPage.querySelector('.chapters').append(
      ...hereSubject.chapters.filter((chapter) => chapter.lessons.length).map((chapter) => {
        const own = mine.filter((lesson) => lesson.chapter === chapter)
        return el('section', { class: 'panel chapter' },
          el('header', {}, el('h2', {}, chapter.name), el('span', {}, `${own.filter((lesson) => done.has(lesson.id)).length}/${own.length}`)),
          el('ol', {}, ...own.map((lesson) => el('li', {}, el('a', { href: lesson.href }, tick(lesson), el('span', { class: 'n' }, String(lesson.n)), el('span', { class: 'what' }, el('b', {}, lesson.title), lesson.pitch))))),
          (chapter.planned || []).length ? el('details', { class: 'planned' }, el('summary', {}, `${chapter.planned.length} ${t('à venir dans ce chapitre', 'por venir en este capítulo')}`), planned(chapter)) : '')
      }),
      later.length ? el('section', { class: 'panel later' }, el('h2', {}, t('Chapitres à venir', 'Capítulos por venir')),
        ...later.map((chapter) => (chapter.planned || []).length
          ? el('details', { class: 'planned' }, el('summary', {}, el('span', {}, chapter.name), el('span', {}, t(plural(chapter.planned.length, 'leçon'), some(chapter.planned.length, 'lección', 'lecciones')))), planned(chapter))
          : el('p', {}, chapter.name))) : '')
    subjectPage.querySelector('.sources').append(t('Sources : ', 'Fuentes: '), ...hereSubject.sources.flatMap(([name, url], n) => [n ? ', ' : '', el('a', { href: url }, name)]))
  }

  if (!home) return
  const finished = lessons.filter((lesson) => done.has(lesson.id)).length
  const last = localStorage.getItem('learning:last')
  // the lesson he left half-way comes first, at the step he left it on
  const [leftId, leftStep] = JSON.parse(localStorage.getItem('learning:at') || '[]')
  const left = lessons.find((lesson) => lesson.id === leftId && !done.has(lesson.id) && leftStep > 1)
  const next = left || lessons.find((lesson) => lesson.subject.id === last && !done.has(lesson.id)) || lessons.find((lesson) => !done.has(lesson.id)) || lessons[0]
  home.querySelector('.lede').textContent = finished === lessons.length
    ? `Les ${lessons.length} leçons écrites sont terminées.`
    : `${plural(lessons.length, 'leçon')} dans ${COURSE.length} matières, ${finished} terminée${finished > 1 ? 's' : ''}.`
  home.querySelector('.next-up').append(
    el('p', {}, el('b', {}, next.title), ` · ${next.subject.name}, ${next.chapter.name}. ${next.pitch}`),
    el('a', { class: 'button', href: left ? `${left.href}#${leftStep}` : next.href }, left ? `Reprendre à l'étape ${leftStep}` : finished === lessons.length ? 'Revoir la leçon' : 'Commencer la leçon'),
  )

  const toReview = lessons.filter(due)
  // put in place once the progress panel below is there, so that it sits above it
  if (toReview.length) queueMicrotask(() => home.querySelector('.next-up').after(el('section', { class: 'panel review' },
    el('header', {}, el('h2', {}, 'À réviser aujourd\'hui'), el('span', {}, plural(toReview.length, 'leçon'))),
    el('ul', {}, ...toReview.map((lesson) => el('li', {}, el('a', { href: `${lesson.href}?revue` }, lesson.title, el('span', {}, `${lesson.subject.name} · révision ${passed(lesson) + 1} sur ${GAPS.length}`))))))))

  // Where he stands: the level, the medals of the whole course, one medal per subject with its three tiers as pips, and the link that carries it all to another device.
  const { n: lv, into } = level()
  const link = el('button', { type: 'button' }, 'Copier le lien pour un autre appareil')
  const saved = el('p', { class: 'saved' }, 'Ta progression est enregistrée dans ce navigateur : elle est là quand tu reviens. ', link)
  link.addEventListener('click', () => {
    const shown = () => { const box = el('input', { readonly: '', value: carry(), 'aria-label': 'Lien de ta progression' }); saved.replaceChildren('La copie a été refusée par le navigateur. Copie ce lien à la main et ouvre-le sur l\'autre appareil : ', box); box.select() }
    if (!navigator.clipboard) return shown()
    navigator.clipboard.writeText(carry()).then(() => { link.textContent = 'Lien copié : ouvre-le sur l\'autre appareil' }, shown)
  })
  home.querySelector('.next-up').after(el('section', { class: 'panel progress' },
    el('div', { class: 'level' }, el('small', {}, 'Niveau'), el('b', {}, String(lv)),
      el('div', { class: 'meter' }, el('div', {}, el('i', { style: `width:${100 * into / PER_LEVEL}%` })), finished === lessons.length ? 'Tout est terminé' : `${plural(PER_LEVEL - into, 'leçon')} avant le niveau ${lv + 1}`),
      el('p', {}, `${lessons.filter(mastered).length} sur ${finished} maîtrisée${lessons.filter(mastered).length > 1 ? 's' : ''} (trois révisions sans erreur)`)),
    el('div', {},
      el('ul', { class: 'medals' }, ...awards().map((award) => card(award))),
      el('ul', { class: 'medals' }, ...written().map((subject) => {
        const three = tiers(subject), got = three.filter((tier) => tier.got).length
        return card({ ...three[0], name: subject.name, how: `${count(of(subject))}/${of(subject).length}`, got: got > 0 },
          el('span', { class: 'pips', role: 'img', 'aria-label': got ? TIERS[got - 1] : 'Pas commencé' }, ...three.map((tier) => el('i', tier.got ? { class: 'on' } : {}))))
      })),
      saved)))

  // Each subject's card carries the scene of its first lesson, frozen on its telling step.
  // The scene files all set window.SCENE, so they are loaded one after the other.
  const picture = (lesson, into) => new Promise((resolve) => {
    const data = el('script', { src: `${root}${lesson.subject.id}/lessons/${lesson.file}.js` })
    data.addEventListener('load', () => { const still = scene(into, SCENE); still.go(lesson.preview || 0); still.fit(); into.removeAttribute('tabindex'); resolve() })
    data.addEventListener('error', resolve)
    document.head.append(data)
  })
  let queue = Promise.resolve()
  home.querySelector('.subjects').append(...COURSE.map((subject) => {
    const mine = of(subject), all = `${root}${subject.id}/index.html`
    const stage = el('a', { class: 'picture', href: all, 'aria-label': subject.name })
    if (mine.length) queue = queue.then(() => picture(mine[0], stage))
    const count = mine.filter((lesson) => done.has(lesson.id)).length
    return el('section', { class: 'panel' },
      stage,
      el('header', {}, el('h2', {}, el('a', { href: all }, subject.name)), el('span', {}, mine.length ? `${count}/${mine.length}` : 'à venir')),
      el('p', { class: 'about' }, subject.about),
      el('ul', {}, ...mine.slice(0, 4).map((lesson) => el('li', {}, el('a', { href: lesson.href }, lesson.title, el('span', {}, status(lesson) || lesson.chapter.name))))),
      el('p', { class: 'source' }, el('a', { href: all }, mine.length > 4 ? `Les ${mine.length} leçons et le programme` : 'Tout le programme')))
  }))
})()
