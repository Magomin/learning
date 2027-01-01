# learning

Matthieu's lessons, one folder per subject, published at https://magomin.github.io/learning/ so he opens them on his phone. The repo is public: nothing from Cad&Lan, no name of a client, no private note goes in here (those stay in `cadlan-hub`).

## Layout

- `index.html`: the one page that lists every subject, its chapters, and each lesson under its chapter.
- `assets/`: what every lesson shares. `style.css`, `quiz.js` (quizzes), `scene.js` and `scene.css` (stepped isometric scenes; `demo.html` is the worked example).
- `<subject>/`: one `/teach` workspace per subject (`system-design/`, `operating-systems/`, `algorithms/`, and each new thing he wants to learn). Its `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `learning-records/`, `lessons/` and `reference/` live there.

## Where this differs from the teach skill

- `/teach` is launched from a subject's folder, never from the root.
- Components are shared by all subjects: a lesson links `../../assets/…`, and a new reusable component goes in the root `assets/`, not in the subject's own folder. A change to `scene.js` or `scene.css` is copied back to `cadlan-hub/setup/claude/skills/teach/kit/`.
- A lesson starts with `<meta name="viewport" content="width=device-width, initial-scale=1">` and a link back to `../../index.html`: it is read on a phone.
- A new lesson gets its line in `index.html`, under its chapter. A new subject gets its `<section>` there, and its link in the `<nav>`.
- The three first subjects each name a free course as primary source (in `index.html`). Their chapter lists are the map; a lesson is written for Matthieu's mission, in his words, never copied from those sites.

## Shipping

Lessons and their assets are text: committed and pushed straight to `main`, which publishes them (GitHub Pages, from the root of `main`). Done when the lesson opens at its `magomin.github.io/learning/…` address.
