// The subjects, in the order Matthieu ranked them. Each one lists its own chapters and lessons in <id>/subject.js.
window.COURSE = []
;(() => {
  const root = new URL('..', document.currentScript.src).href
  // document.write keeps these in order and ahead of the scripts that follow this one, with no build step.
  for (const id of ["ai-engineering", "system-design", "algorithms", "operating-systems", "networking", "bms"]) document.write(`<script src="${root}${id}/subject.js"><\/script>`)
})()
