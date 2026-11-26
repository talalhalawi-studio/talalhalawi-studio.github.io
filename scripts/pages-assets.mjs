import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'

// Literal media references plus the sequences whose paths are assembled in code.
export async function pagesAssets() {
  const files = new Set()
  async function scan(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name)
      if (entry.isDirectory()) await scan(file)
      else if (/\.(jsx?|css)$/.test(file)) {
        const source = await readFile(file, 'utf8')
        for (const match of source.matchAll(/\/media\/[\w/.-]+\.(?:mp4|webm|jpg|jpeg|png|webp|pdf)/g)) files.add(match[0].slice(1))
      }
    }
  }
  await scan('src')
  for (const name of ['title-loop', 'study-01', 'study-02', 'study-03', 'study-04', 'stillness', 'passage']) {
    files.add(`media/buddha/${name}-hq.mp4`)
    files.add(`media/buddha/${name}.jpg`)
  }
  for (const id of ['01', '02']) for (const type of ['gameplay', 'system']) for (const ext of ['mp4', 'jpg']) files.add(`media/the-pale/interaction/${type}-trio-${id}.${ext}`)
  for (const id of ['1', '2']) files.add(`media/hidden-infrastructure/installation-${id}.jpg`)
  const loops = ['introduction-loop', 'loop-3-trimmed', 'loop-4', 'loop-5', 'modscrap', ...Array.from({ length: 12 }, (_, index) => `camera-scene-${String(index + 1).padStart(2, '0')}`)]
  for (const name of loops) for (const ext of ['mp4', 'jpg']) files.add(`media/synthbody/${name}-web.${ext}`)
  let size = 0
  for (const file of files) {
    const info = await stat(path.join('public', file)).catch(() => { throw new Error(`Missing published media: ${file}`) })
    if (info.size >= 100 * 1024 * 1024) throw new Error(`File exceeds GitHub's file limit: ${file}`)
    size += info.size
  }
  if (size >= 950 * 1024 * 1024) throw new Error('Published media is too close to the GitHub Pages size limit.')
  return { files: [...files].sort(), size }
}
