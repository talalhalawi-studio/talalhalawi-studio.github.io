import { sampleCursorScene } from './cursorSceneSample'

// Sample only the small scene beneath the cursor, never capture the full page.
export function createCursorMediaMosh(canvas, reduced) {
  const size = 64
  canvas.width = canvas.height = size
  const output = canvas.getContext('2d', { alpha: false })
  const current = document.createElement('canvas')
  const history = document.createElement('canvas')
  current.width = current.height = history.width = history.height = size
  const fresh = current.getContext('2d', { alpha: false })
  const old = history.getContext('2d', { alpha: false })
  let source = null, active = false, x = 0, y = 0
  let frame = 0, lastTime = 0, count = 0, initialized = false
  let randomState = 391
  const random = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0
    return randomState / 4294967296
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    canvas.hidden = true
    initialized = false
    source = null
    active = false
  }
  const render = time => {
    frame = 0
    if (!active || reduced.matches) { stop(); return }
    if (time - lastTime >= 33) {
      lastTime = time
      try {
        const sampled = sampleCursorScene(fresh, x, y)
        if (sampled) {
          if (sampled !== source) initialized = false
          source = sampled
          output.globalAlpha = 1
          output.drawImage(current, 0, 0)
          if (initialized) {
            // Temporal macroblock feedback: retain displaced image information
            // from earlier frames instead of drawing a decorative glitch layer.
            for (let i = 0; i < 7; i++) {
              const bx = Math.floor(random() * 8) * 8
              const by = Math.floor(random() * 8) * 8
              const width = Math.min(size - bx, (1 + Math.floor(random() * 3)) * 8)
              const height = Math.min(size - by, (1 + Math.floor(random() * 2)) * 8)
              const dx = Math.max(0, Math.min(size - width, bx + Math.round((random() - .5) * 20)))
              output.globalAlpha = .8
              output.drawImage(history, bx, by, width, height, dx, by, width, height)
            }
          }
          output.globalAlpha = 1
          // Periodic fresh frames prevent a permanent smear from building up.
          if (count++ % 36 === 0) output.drawImage(current, 0, 0)
          old.drawImage(canvas, 0, 0)
          initialized = true
          canvas.hidden = false
        } else {
          canvas.hidden = true
          initialized = false
          source = null
        }
      } catch {
        canvas.hidden = true
        initialized = false
      }
    }
    frame = requestAnimationFrame(render)
  }
  const point = (px, py) => {
    if (reduced.matches) { stop(); return }
    if (Math.hypot(px - x, py - y) > 100) initialized = false
    x = px
    y = py
    active = true
    if (!frame) { lastTime = 0; frame = requestAnimationFrame(render) }
  }
  return { point, stop }
}
