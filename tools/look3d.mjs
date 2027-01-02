// node tools/look3d.mjs <subject>/<file> [steps=all] [width=1100] [turn in radians=0] [first slider shown, 0 to 1]   (from the repo root)
// The lesson page in Edge with the graphics card, one picture per step, in .context/3d/. Needs the visualize skill's puppeteer-core (cadlan-hub).
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { pathToFileURL } from 'node:url'
const { launch } = await import(pathToFileURL(join(homedir(), 'Workspace/cadlan-hub/setup/claude/skills/visualize/scripts/lib/browser.mjs')))
const [lessons, steps = 'all', width = '1100', turn = '0', slide] = process.argv.slice(2), root = resolve('.')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const server = createServer((req, res) => {
  const file = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (!file.startsWith(root) || !existsSync(file) || !extname(file)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(readFileSync(file))
}).listen(0, '127.0.0.1')
await new Promise((done) => server.once('listening', done))
mkdirSync('.context/3d', { recursive: true })
const browser = await launch({ webgl: true })
let bad = 0
await Promise.all(lessons.split(',').map(async (lesson) => {
  const page = await browser.newPage(), [subject, file] = lesson.split('/')
  page.on('pageerror', (e) => { bad++; console.log(lesson, 'ERROR', e.message) }); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) { bad++; console.log(lesson, m.text()) } })
  await page.setViewport({ width: Number(width), height: 900, deviceScaleFactor: 1 })
  await page.goto(`http://127.0.0.1:${server.address().port}/${subject}/lessons/${file}.html`, { waitUntil: 'load' })
  await page.waitForSelector('.scene.is-3d', { timeout: 15000 }).catch(() => { bad++; console.log(lesson, 'stayed flat') })
  const count = await page.$$eval('.scene-steps button', (b) => b.length), box = await page.$('.scene-grid')
  for (const n of steps === 'all' ? Array.from({ length: count }, (_, i) => i) : steps.split(',').map(Number)) {
    await page.evaluate((i, t) => { document.querySelectorAll('.scene-steps button')[i].click(); if (t) document.querySelector('.scene').view3d.turnTo(t, 0.15) }, n, Number(turn))
    if (slide) await page.evaluate((v) => { const i = document.querySelector('.scene-play:not(.idle) label:not([hidden]) input'); if (i) { i.value = Number(i.min) + v * (i.max - i.min); i.dispatchEvent(new Event('input')) } }, Number(slide))
    await new Promise((done) => setTimeout(done, 1500))
    await box.screenshot({ path: `.context/3d/${subject}-${file.slice(0, 4)}-${n + 1}${width === '1100' ? '' : `-${width}`}${slide ? `-at${slide}` : ''}.png` })
  }
  await page.close()
}))
await browser.close(); server.close(); console.log(bad ? `${bad} problems` : 'no error'); process.exitCode = bad ? 1 : 0
