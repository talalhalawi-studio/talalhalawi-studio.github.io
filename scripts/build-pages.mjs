import { build } from 'vite'
import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pagesAssets } from './pages-assets.mjs'
const { files, size } = await pagesAssets()
await build({ publicDir: false, build: { outDir: 'dist-pages', emptyOutDir: true } })
for (const file of [...files, 'live-preview.js']) {
  const output = path.join('dist-pages', file)
  await mkdir(path.dirname(output), { recursive: true })
  await copyFile(path.join('public', file), output)
}
await writeFile('dist-pages/.nojekyll', '')
// Restore BrowserRouter URLs after GitHub Pages redirects a direct/deep link.
await writeFile('dist-pages/404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Talal Halawi</title><script>location.replace('/?__portfolio_path='+encodeURIComponent(location.pathname+location.search+location.hash))</script></head><body><a href="/">Return to portfolio</a></body></html>`)
console.log(`Pages build includes ${(size / 1024 ** 2).toFixed(1)} MiB of unchanged media.`)
