// The shell around every page: the sidebar drawn from course.js, the phone menu, the quizzes,
// which lessons are finished (kept in this browser), and the home page's blocks.
(() => {
  const root = new URL('..', document.currentScript.src).href
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag)
    for (const k in attrs) node.setAttribute(k, attrs[k])
    node.append(...children)
    return node
  }

  const lessons = COURSE.flatMap((subject) => subject.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({
    ...lesson, subject, chapter, id: `${subject.id}/${lesson.file}`, href: `${root}${subject.id}/lessons/${lesson.file}.html`,
  }))))
  const here = lessons.find((lesson) => location.href.split(/[?#]/)[0] === lesson.href)

  // shortcut: progress lives in this browser only, so the phone and the PC each keep their own; sync it when that hurts.
  const KEY = 'learning:done'
  const done = new Set(JSON.parse(localStorage.getItem(KEY) || '[]'))
  const nextUp = () => lessons.find((lesson) => !done.has(lesson.id))

  const MARK = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 2 20 6.5v9L11 20 2 15.5v-9z" fill="#fff" stroke="#0a0a0a" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 6.5 11 11l9-4.5M11 11v9" fill="none" stroke="#0a0a0a" stroke-width="1.5" stroke-linejoin="round"/><path d="M11 11v9l9-4.5v-9z" fill="#0a0a0a"/></svg>'
  const brand = () => { const a = el('a', { class: 'brand', href: `${root}index.html` }); a.innerHTML = `${MARK}<span>Learning</span>`; return a }

  const sidebar = el('aside', { class: 'sidebar', id: 'sidebar', 'aria-label': 'Leçons' })
  const drawSidebar = () => {
    sidebar.replaceChildren(brand())
    COURSE.forEach((subject) => {
      const mine = lessons.filter((lesson) => lesson.subject === subject)
      if (!mine.length) return
      sidebar.append(el('h2', {}, subject.name), el('ul', {}, ...mine.map((lesson) => {
        const a = el('a', { href: lesson.href }, el('span', {}, lesson.title))
        if (lesson === here) a.setAttribute('aria-current', 'page')
        if (done.has(lesson.id)) a.append(el('span', { class: 'done' }, 'Terminée'))
        return el('li', {}, a)
      })))
    })
    const finished = lessons.filter((lesson) => done.has(lesson.id)).length
    sidebar.append(el('p', { class: 'tally' }, `${finished} sur ${lessons.length} leçons terminées`))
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
    const after = lessons[lessons.indexOf(here) + 1]
    const left = quizzes.filter((quiz) => !quiz.classList.contains('done')).length
    onward.replaceChildren(
      el('span', {}, left ? `Encore ${left} question${left > 1 ? 's' : ''} pour terminer la leçon.` : 'Leçon terminée.'),
      after ? el('a', { class: 'button', href: after.href }, `${after.title} →`) : el('a', { class: 'button', href: `${root}index.html` }, 'Retour à l\'accueil'),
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

  const home = document.querySelector('[data-home]')
  if (!home) return
  const finished = lessons.filter((lesson) => done.has(lesson.id)).length
  const next = nextUp() || lessons[0]
  home.querySelector('.lede').textContent = finished === lessons.length
    ? `Les ${lessons.length} leçons écrites sont terminées. La suivante s'écrit avec /teach.`
    : `${lessons.length} leçons écrites, ${finished} terminée${finished > 1 ? 's' : ''}. La prochaine : ${next.title}.`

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
    const mine = lessons.filter((lesson) => lesson.subject === subject)
    const empty = subject.chapters.filter((chapter) => !chapter.lessons.length).map((chapter) => chapter.name)
    const stage = el('div', { class: 'picture', 'aria-hidden': 'true' })
    if (mine.length) queue = queue.then(() => picture(mine[0], stage))
    return el('section', { class: 'panel' },
      stage,
      el('header', {}, el('h2', {}, subject.name), el('span', {}, `${mine.length} leçon${mine.length > 1 ? 's' : ''}`)),
      el('ul', {}, ...mine.map((lesson) => el('li', {}, el('a', { href: lesson.href }, lesson.title, el('span', {}, done.has(lesson.id) ? 'Terminée' : lesson.chapter.name))))),
      el('p', { class: 'later' }, `Chapitres encore sans leçon : ${empty.join(', ')}.`),
      el('p', { class: 'source' }, 'Sources : ', ...subject.sources.flatMap(([name, url], n) => [n ? ', ' : '', el('a', { href: url }, name)])))
  }))
})()
