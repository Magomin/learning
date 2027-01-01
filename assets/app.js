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

  const sidebar = el('aside', { class: 'sidebar', id: 'sidebar', 'aria-label': 'Leçons' })
  const drawSidebar = () => {
    const open = new Set([...sidebar.querySelectorAll('details[open]')].map((d) => d.dataset.id))
    sidebar.replaceChildren(brand())
    COURSE.forEach((subject) => {
      const mine = of(subject)
      const top = el('a', { href: `${root}${subject.id}/index.html` }, 'Tout le programme')
      if (subjectPage && subject === hereSubject) top.setAttribute('aria-current', 'page')
      const list = el('ul', {}, el('li', {}, top))
      subject.chapters.filter((chapter) => chapter.lessons.length).forEach((chapter) => {
        list.append(el('li', { class: 'chapter' }, chapter.name))
        mine.filter((lesson) => lesson.chapter === chapter).forEach((lesson) => {
          const a = el('a', { href: lesson.href }, el('span', {}, lesson.title))
          if (lesson === here) a.setAttribute('aria-current', 'page')
          if (done.has(lesson.id)) a.append(el('span', { class: 'done' }, 'Terminée'))
          list.append(el('li', {}, a))
        })
      })
      const finished = mine.filter((lesson) => done.has(lesson.id)).length
      const box = el('details', { 'data-id': subject.id }, el('summary', {}, el('span', {}, subject.name), el('span', { class: 'done' }, `${finished}/${mine.length}`)), list)
      if (subject === hereSubject || open.has(subject.id)) box.open = true
      sidebar.append(box)
    })
    const finished = lessons.filter((lesson) => done.has(lesson.id)).length
    sidebar.append(el('p', { class: 'tally' }, `${finished} sur ${plural(lessons.length, 'leçon')} terminée${finished > 1 ? 's' : ''}`))
  }
  drawSidebar()

  const menu = el('button', { type: 'button', 'aria-controls': 'sidebar', 'aria-expanded': 'false' }, 'Menu')
  menu.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open')
    menu.setAttribute('aria-expanded', String(open))
    menu.textContent = open ? 'Fermer' : 'Menu'
  })
  document.body.prepend(el('header', { class: 'topbar' }, brand(), menu), sidebar)

  // A quiz: <div class="quiz"> with buttons, the right one carrying data-right, and a <p class="why">.
  const quizzes = [...document.querySelectorAll('.quiz')]
  const onward = document.querySelector('.onward')
  const drawOnward = () => {
    if (!onward || !here) return
    const mine = of(here.subject), after = mine[mine.indexOf(here) + 1]
    const left = quizzes.filter((quiz) => !quiz.classList.contains('done')).length
    onward.replaceChildren(
      el('span', {}, left ? `Encore ${plural(left, 'question')} pour terminer la leçon.` : 'Leçon terminée.'),
      after ? el('a', { class: 'button', href: after.href }, `${after.title} →`) : el('a', { class: 'button', href: `${root}${here.subject.id}/index.html` }, 'Retour au programme'),
    )
  }
  quizzes.forEach((quiz) => quiz.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => {
    if (quiz.classList.contains('done')) return
    quiz.classList.add('done')
    button.classList.add(button.hasAttribute('data-right') ? 'right' : 'wrong')
    quiz.querySelector('button[data-right]').classList.add('right')
    if (here && quizzes.every((each) => each.classList.contains('done'))) {
      done.add(here.id)
      localStorage.setItem(KEY, JSON.stringify([...done]))
      drawSidebar()
    }
    drawOnward()
  })))
  drawOnward()

  // A subject's page: every chapter, its lessons, and the chapters that have none yet.
  if (subjectPage && hereSubject) {
    const mine = of(hereSubject), finished = mine.filter((lesson) => done.has(lesson.id)).length
    document.title = `${hereSubject.name} · Learning`
    subjectPage.querySelector('h1').textContent = hereSubject.name
    subjectPage.querySelector('.lede').textContent = `${hereSubject.about} ${plural(mine.length, 'leçon')}, ${finished} terminée${finished > 1 ? 's' : ''}.`
    const next = mine.find((lesson) => !done.has(lesson.id))
    const bar = subjectPage.querySelector('.next-up')
    if (next) bar.append(el('p', {}, el('b', {}, next.title), ` · ${next.chapter.name}. ${next.pitch}`), el('a', { class: 'button', href: next.href }, finished ? 'Continuer' : 'Commencer'))
    else bar.remove()
    // planned: lessons still to write, a title or [title, where to read it meanwhile]
    subjectPage.querySelector('.chapters').append(...hereSubject.chapters.map((chapter) => el('section', { class: chapter.lessons.length ? '' : 'empty' },
      el('h2', {}, chapter.name),
      el('div', {},
        chapter.lessons.length ? el('ul', {}, ...mine.filter((lesson) => lesson.chapter === chapter).map((lesson) => el('li', {}, el('a', { href: lesson.href }, el('b', {}, lesson.title), el('span', {}, lesson.pitch), el('i', {}, status(lesson)))))) : '',
        (chapter.planned || []).length ? el('details', chapter.planned.length > 12 ? { class: 'planned' } : { class: 'planned', open: '' }, el('summary', {}, `${chapter.planned.length} à venir`),
          el('ul', {}, ...chapter.planned.map((item) => el('li', {}, Array.isArray(item) ? el('a', { href: (hereSubject.plannedBase || '') + item[1] }, item[0]) : item)))) : '',
        chapter.lessons.length || (chapter.planned || []).length ? '' : el('p', {}, 'Pas encore de leçon.')))))
    subjectPage.querySelector('.sources').append('Sources : ', ...hereSubject.sources.flatMap(([name, url], n) => [n ? ', ' : '', el('a', { href: url }, name)]))
  }

  if (!home) return
  const finished = lessons.filter((lesson) => done.has(lesson.id)).length
  const next = lessons.find((lesson) => !done.has(lesson.id)) || lessons[0]
  home.querySelector('.lede').textContent = finished === lessons.length
    ? `Les ${lessons.length} leçons écrites sont terminées.`
    : `${plural(lessons.length, 'leçon')} dans ${COURSE.length} matières, ${finished} terminée${finished > 1 ? 's' : ''}. La prochaine : ${next.title}.`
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
