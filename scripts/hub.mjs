import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const hub = resolve(process.env.HUB_DIR ?? '../APP_mail')
const php = resolve(hub, 'packages/hub-php')
if (!existsSync(php)) {
  console.error(`Nie ma folderu ${php}. Ustaw HUB_DIR na folder repozytorium APP_mail.`)
  process.exit(1)
}
const strona = resolve(php, 'rozmowa')
const maile = resolve(php, 'app/rozmowy')
rmSync(strona, { recursive: true, force: true })
execFileSync('npx', ['vite', 'build', '--mode', 'hub', '--outDir', strona, '--emptyOutDir'], { stdio: 'inherit', shell: process.platform === 'win32' })
const admin = resolve(php, 'kalendarz')
rmSync(admin, { recursive: true, force: true })
execFileSync('npx', ['vite', 'build', '--mode', 'admin', '--outDir', admin, '--emptyOutDir'], { stdio: 'inherit', shell: process.platform === 'win32' })
renameSync(resolve(admin, 'admin.html'), resolve(admin, 'index.html'))
mkdirSync(resolve(strona, 'mail'), { recursive: true })
mkdirSync(maile, { recursive: true })
for (const plik of ['rafal.png', 'ok.png', 'zegar.png', 'odwolana.png']) copyFileSync(`maile/grafiki/${plik}`, resolve(strona, 'mail', plik))
copyFileSync('src/assets/Satoshi-Medium.woff2', resolve(strona, 'mail/satoshi.woff2'))
writeFileSync(resolve(strona, 'mail/.htaccess'), '<IfModule mod_headers.c>\nHeader always set Access-Control-Allow-Origin "*"\n</IfModule>\n')
for (const plik of ['szablon.html', 'szablon.txt', 'tresci.json']) copyFileSync(`maile/${plik}`, resolve(maile, plik))
execFileSync('npx', ['vitest', 'run', 'maile/wzorzec.test.ts'], { stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, WZORZEC: resolve(hub, 'packages/hub/test/maile-wzorzec.json') } })
