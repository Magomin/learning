# learning

Matthieu's lessons, every subject in one site, published at https://magomin.github.io/learning/ so he opens them on his phone. The repo is public: nothing from Cad&Lan, no client's name, no private note goes in here (those stay in `cadlan-hub`).

## Layout

- `index.html`: the home. One card per subject, with its lessons and its sources, and the next lesson to take.
- `assets/course.js`: every subject, chapter and lesson. The sidebar and the home are drawn from it: a lesson missing from it cannot be reached.
- `assets/app.js`, `assets/app.css`: the shell (sidebar, phone menu), the quizzes, and which lessons are finished (kept in the browser).
- `assets/scene.js`, `assets/scene.css`: the stepped isometric scenes.
- `<subject>/`: one `/teach` workspace per subject (`system-design/`, `operating-systems/`, `algorithms/`, and each new thing he wants to learn), with its `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `learning-records/` and `reference/`.
- `<subject>/lessons/NNNN-name.html` with its scene's data in `NNNN-name.js` (it sets `window.SCENE`; the home reuses it as the subject's picture).

## Where this differs from the teach skill

- `/teach` is launched from a subject's folder, never from the root.
- A new lesson is a copy of an existing one (`algorithms/lessons/0001-parentheses-equilibrees.html` and `.js`): the same page structure, the shared assets linked as `../../assets/…`, no stylesheet or script of its own. A component a second lesson would reuse goes in the root `assets/`.
- A new lesson gets its line in `assets/course.js`, under its chapter, with a `pitch` (one sentence) and `preview` (the step its picture freezes on). A new subject gets its entry there, with its chapters and sources.
- A lesson is written for Matthieu's mission, in French, in his words. The free courses named as sources are read, cited and linked; their text and pictures are never copied.
- Each answer of a quiz has the same number of words. A figure in a scene comes from the cited source, or the lesson says it is an invented example.
- A change to `scene.js` or `scene.css` is copied back to `cadlan-hub/setup/claude/skills/teach/kit/`.
- The look is one decision, recorded at the top of `assets/app.css` (style `achromatic-ledger` of the `design-taste-frontend` skill): no colour in the chrome, colour only in the scenes. A page that needs another look goes through that skill, not around it.

## Checking and shipping

Open the lesson in a browser before showing it, at desktop and phone width, and walk every step: `python -m http.server` from the root, then `…/lessons/NNNN-name.html#4` opens on step 4. Overlapping labels and crossing lines show only there.

Lessons and their assets are committed and pushed straight to `main`, which publishes them (GitHub Pages, from the root of `main`). Done when the lesson opens at its `magomin.github.io/learning/…` address and is listed on the home.
