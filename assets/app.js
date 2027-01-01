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

  // shortcut: progress lives in this browser only, so the phone and the PC each keep their own; sync it when that hurts.
  const KEY = 'learning:done'
  const done = new Set(JSON.parse(localStorage.getItem(KEY) || '[]'))
  const status = (lesson) => (done.has(lesson.id) ? 'Terminée' : '')

  const MARK = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 2 20 6.5v9L11 20 2 15.5v-9z" fill="#fff" stroke="#0a0a0a" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 6.5 11 11l9-4.5M11 11v9" fill="none" stroke="#0a0a0a" stroke-width="1.5" stroke-linejoin="round"/><path d="M11 11v9l9-4.5v-9z" fill="#0a0a0a"/></svg>'
  const brand = () => { const a = el('a', { class: 'brand', href: `${root}index.html` }); a.innerHTML = `${MARK}<span>Learning</span>`; return a }

  const tick = (lesson) => (done.has(lesson.id) ? el('span', { class: 'tick on', role: 'img', 'aria-label': 'Terminée' }) : el('span', { class: 'tick' }))

  // The sidebar: the subjects, and under the one being read its chapters; a chapter opens on its lessons.
  const sidebar = el('aside', { class: 'sidebar', id: 'sidebar', 'aria-label': 'Leçons' })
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
    sidebar.append(el('p', { class: 'tally' }, `${finished} sur ${plural(lessons.length, 'leçon')} terminée${finished > 1 ? 's' : ''}`))
  }
  drawSidebar()

  // No icon file: without this line every first visit asks the server for one it does not have.
  document.head.append(el('link', { rel: 'icon', href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' fill='%23111'/%3E%3Cpath d='M5 3v10h6' fill='none' stroke='%23fff' stroke-width='2'/%3E%3C/svg%3E" }))
  const menu = el('button', { type: 'button', 'aria-controls': 'sidebar', 'aria-expanded': 'false' }, 'Menu')
  menu.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open')
    menu.setAttribute('aria-expanded', String(open))
    menu.textContent = open ? 'Fermer' : 'Menu'
    if (open) sidebar.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'center' })
  })
  document.body.prepend(el('header', { class: 'topbar' }, brand(), menu), sidebar)

  const stage = here && document.getElementById('scene')
  if (stage) {
    localStorage.setItem('learning:last', here.subject.id)
    const onward = stage.querySelector('.scene-nav .next'), back = stage.querySelector('.scene-nav .back'), recap = document.querySelector('.after')
    const atEnd = () => stage.querySelector('.scene-steps li:last-child').classList.contains('here')
    const label = () => { if (recap && atEnd()) { onward.disabled = false; onward.textContent = 'Vérifie ce que tu as retenu ↓' } }
    let wasAtEnd = false
    stage.addEventListener('click', () => { wasAtEnd = atEnd() }, true)
    onward.addEventListener('click', () => { if (wasAtEnd && recap) recap.scrollIntoView({ behavior: 'smooth' }) })
    stage.addEventListener('scene:step', (event) => { history.replaceState(null, '', `#${event.detail.step + 1}`); label() })
    label()
    document.addEventListener('keydown', (event) => {
      if (stage.contains(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === 'ArrowRight' && !atEnd()) onward.click()
      if (event.key === 'ArrowLeft') back.click()
    })
  }

  // A quiz: <div class="quiz"> with buttons, the right one carrying data-right, and a <p class="why">.
  const quizzes = [...document.querySelectorAll('.quiz')]
  const onward = document.querySelector('.onward')
  const drawOnward = () => {
    if (!onward || !here) return
    const mine = of(here.subject), after = mine[mine.indexOf(here) + 1]
    const left = quizzes.filter((quiz) => !quiz.classList.contains('done')).length
    const card = (lesson, label, cls) => el('a', { class: cls, href: lesson.href }, el('small', {}, label), el('b', {}, lesson.title))
    const before = mine[mine.indexOf(here) - 1]
    onward.replaceChildren(
      el('span', {}, done.has(here.id) || !left ? 'Leçon terminée.' : `Encore ${plural(left, 'question')} pour terminer la leçon.`),
      before ? card(before, '← Leçon précédente', 'prev') : el('i'),
      after ? card(after, 'Leçon suivante →', 'next') : el('a', { class: 'next', href: `${root}${here.subject.id}/index.html` }, el('small', {}, 'Dernière leçon écrite'), el('b', {}, 'Retour au programme')),
    )
  }
  quizzes.forEach((quiz) => quiz.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => {
    if (quiz.classList.contains('done')) return
    // a wrong answer is struck out and the question stays open: a lesson is finished on three right answers, not three clicks
    if (!button.hasAttribute('data-right')) { button.classList.add('wrong'); button.disabled = true; return }
    quiz.classList.add('done')
    button.classList.add('right')
    if (here && quizzes.every((each) => each.classList.contains('done'))) {
      done.add(here.id)
      localStorage.setItem(KEY, JSON.stringify([...done]))
      drawSidebar()
    }
    drawOnward()
  })))
  drawOnward()

  // A lesson says where it sits: its subject (a link back to the programme), its chapter, its rank.
  if (here) document.querySelector('.canvas').classList.add('lesson')
  if (here && document.querySelector('.crumb')) document.querySelector('.crumb').replaceChildren(
    el('a', { href: `${root}index.html` }, 'Learning'), ' › ', el('a', { href: `${root}${here.subject.id}/index.html` }, here.subject.name),
    ` › ${here.chapter.name} · Leçon ${here.n} sur ${of(here.subject).length}`)

  // A subject's page: one block per chapter that has lessons, in order; the chapters still to write come last, folded.
  if (subjectPage && hereSubject) {
    const mine = of(hereSubject), finished = mine.filter((lesson) => done.has(lesson.id)).length
    document.title = `${hereSubject.name} · Learning`
    subjectPage.querySelector('h1').textContent = hereSubject.name
    const lede = subjectPage.querySelector('.lede')
    lede.textContent = hereSubject.about
    lede.after(el('div', { class: 'meter' }, el('div', {}, el('i', { style: `width:${mine.length ? 100 * finished / mine.length : 0}%` })), `${finished} sur ${plural(mine.length, 'leçon')} terminée${finished > 1 ? 's' : ''}`))
    const next = mine.find((lesson) => !done.has(lesson.id))
    const bar = subjectPage.querySelector('.next-up')
    if (next) bar.append(el('p', {}, el('small', {}, `${finished ? 'Continuer' : 'Commencer'} · leçon ${next.n}, ${next.chapter.name}`), el('b', {}, next.title), next.pitch), el('a', { class: 'button', href: next.href }, finished ? 'Continuer' : 'Commencer'))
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
          (chapter.planned || []).length ? el('details', { class: 'planned' }, el('summary', {}, `${chapter.planned.length} à venir dans ce chapitre`), planned(chapter)) : '')
      }),
      later.length ? el('section', { class: 'panel later' }, el('h2', {}, 'Chapitres à venir'),
        ...later.map((chapter) => (chapter.planned || []).length
          ? el('details', { class: 'planned' }, el('summary', {}, el('span', {}, chapter.name), el('span', {}, plural(chapter.planned.length, 'leçon'))), planned(chapter))
          : el('p', {}, chapter.name))) : '')
    subjectPage.querySelector('.sources').append('Sources : ', ...hereSubject.sources.flatMap(([name, url], n) => [n ? ', ' : '', el('a', { href: url }, name)]))
  }

  if (!home) return
  const finished = lessons.filter((lesson) => done.has(lesson.id)).length
  const last = localStorage.getItem('learning:last')
  const next = lessons.find((lesson) => lesson.subject.id === last && !done.has(lesson.id)) || lessons.find((lesson) => !done.has(lesson.id)) || lessons[0]
  home.querySelector('.lede').textContent = finished === lessons.length
    ? `Les ${lessons.length} leçons écrites sont terminées.`
    : `${plural(lessons.length, 'leçon')} dans ${COURSE.length} matières, ${finished} terminée${finished > 1 ? 's' : ''}.`
  home.querySelector('.next-up').append(
    el('p', {}, el('b', {}, next.title), ` · ${next.subject.name}, ${next.chapter.name}. ${next.pitch}`),
    el('a', { class: 'button', href: next.href }, finished === lessons.length ? 'Revoir la leçon' : 'Commencer la leçon'),
  )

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
