import { readFile, writeFile } from 'node:fs/promises'
import { pagesAssets } from './pages-assets.mjs'
const { files, size } = await pagesAssets()
const marker = '# Generated published media allowlist (npm run prepare:pages)'
const current = (await readFile('.gitignore', 'utf8')).split(marker)[0].trimEnd()
await writeFile('.gitignore', `${current}\n\n${marker}\n/public/media/**\n!/public/media/**/\n${files.map(file => `!/public/${file}`).join('\n')}\n`)
console.log(`Ready: ${files.length} media files, ${(size / 1024 ** 2).toFixed(1)} MiB. Original files and unused exports remain local.`)
