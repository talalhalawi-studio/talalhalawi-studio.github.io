import { build } from 'vite'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { pagesAssets } from './pages-assets.mjs'
const { files, size } = await pagesAssets()
// New pathname when cover content changes avoids stale CDN 404s after domain changes.
const covers = new Set(files.filter(file => /\/cover[^/]*\.mp4$/.test(file) || file === 'media/home/opening-high-quality.mp4'))
const hash = createHash('sha256')
for (const file of [...covers].sort()) hash.update(await readFile(path.join('public', file)))
const version = hash.digest('hex').slice(0, 12)
await build({ publicDir: false, define: { 'import.meta.env.VITE_COVER_VERSION': JSON.stringify(version) }, build: { outDir: 'dist-pages', emptyOutDir: true } })
for (const file of [...files, 'live-preview.js']) {
  const publishedFile = covers.has(file) ? file.replace(/\.mp4$/, `.${version}.mp4`) : file
  const output = path.join('dist-pages', publishedFile)
  await mkdir(path.dirname(output), { recursive: true })
  await copyFile(path.join('public', file), output)
}
await writeFile('dist-pages/.nojekyll', '')
// Restore BrowserRouter URLs after GitHub Pages redirects a direct/deep link.
await writeFile('dist-pages/404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Talal Halawi</title><script>location.replace('/?__portfolio_path='+encodeURIComponent(location.pathname+location.search+location.hash))</script></head><body><a href="/">Return to portfolio</a></body></html>`)
console.log(`Pages build includes ${(size / 1024 ** 2).toFixed(1)} MiB of unchanged media.`)
