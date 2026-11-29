const intersects = (a, b) => a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom
const transparent = color => color === 'transparent' || /rgba\([^)]*,\s*0\)/.test(color)

function appearance(element) {
  let opacity = 1
  let filter = 'none'
  for (let node = element; node && node !== document.documentElement; node = node.parentElement) {
    const style = getComputedStyle(node)
    if (style.visibility === 'hidden' || style.display === 'none') return null
    opacity *= Number(style.opacity)
    if (opacity < .04) return null
    if (filter === 'none' && style.filter !== 'none') filter = style.filter
  }
  return { opacity, filter }
}

// A tiny local reconstruction, not a full-page screenshot. Read the scene only
// once per cursor frame, including media excluded from pointer hit-testing.
export function sampleCursorScene(context, x, y) {
  const area = { left: x - 16, top: y - 16, right: x + 16, bottom: y + 16 }
  const hits = document.elementsFromPoint(x, y).filter(node => !node.closest('.difference-cursor'))
  if (!hits.length || hits[0].tagName === 'IFRAME') return null
  const front = hits[0]
  let background = '#000'
  let surface = null
  for (let node = front; node; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor
    if (!transparent(color)) {
      background = color
      // An opaque foreground surface occludes media in earlier sections, even
      // when that media remains in the viewport behind a sticky overlap.
      const alpha = color.startsWith('rgba(') ? Number(color.slice(color.lastIndexOf(',') + 1, -1)) : 1
      if (alpha === 1 && appearance(node)?.opacity === 1) surface = node
      break
    }
  }
  context.filter = 'none'
  context.globalAlpha = 1
  context.fillStyle = background
  context.fillRect(0, 0, 64, 64)
  let sampled = false
  let source = front
  for (const hit of hits) {
    if (surface && hit !== surface && !surface.contains(hit)) continue
    if (hit.matches('html,body,main')) continue
    const candidates = hit.matches('video,img,canvas') ? [hit] : [...hit.querySelectorAll('video,img,canvas')]
    let chosen = null
    for (const element of candidates) {
      if (element.closest('.difference-cursor')) continue
      const rect = element.getBoundingClientRect()
      if (!intersects(rect, area) || x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) continue
      const look = appearance(element)
      if (!look) continue
      const sw = element.videoWidth || element.naturalWidth || (element.tagName === 'CANVAS' ? element.width : 0)
      const sh = element.videoHeight || element.naturalHeight || (element.tagName === 'CANVAS' ? element.height : 0)
      if (!sw || !sh || (element.tagName === 'VIDEO' && element.readyState < 2)) continue
      if (!chosen || look.opacity >= chosen.look.opacity) chosen = { element, rect, look, sw, sh }
    }
    if (!chosen) continue
    const { element, rect, look, sw, sh } = chosen
    const style = getComputedStyle(element)
    const fit = style.objectFit
    let scale = fit === 'cover' ? Math.max(rect.width / sw, rect.height / sh) : Math.min(rect.width / sw, rect.height / sh)
    if (fit === 'scale-down') scale = Math.min(1, scale)
    const width = fit === 'fill' ? rect.width : sw * (fit === 'none' ? 1 : scale)
    const height = fit === 'fill' ? rect.height : sh * (fit === 'none' ? 1 : scale)
    const positions = style.objectPosition.split(' ')
    const offset = (value, space) => value?.endsWith('%') ? space * parseFloat(value) / 100 : parseFloat(value) || 0
    const left = rect.left + offset(positions[0], rect.width - width)
    const top = rect.top + offset(positions[1] || '50%', rect.height - height)
    if (x < left || x > left + width || y < top || y > top + height) continue
    context.save()
    context.beginPath()
    context.rect((rect.left - area.left) * 2, (rect.top - area.top) * 2, rect.width * 2, rect.height * 2)
    context.clip()
    context.filter = look.filter
    context.globalAlpha = look.opacity
    context.drawImage(element, (left - area.left) * 2, (top - area.top) * 2, width * 2, height * 2)
    context.restore()
    sampled = true
    source = element
    break
  }

  // Reconstruct just intersecting glyphs at their DOM-measured positions. This
  // extends feedback to statements, headings and links without capturing a page.
  if (!front.matches('html,body,main,video,img,canvas')) {
    const walker = document.createTreeWalker(front, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    let node, visited = 0
    context.save()
    context.scale(2, 2)
    while ((node = walker.nextNode()) && visited++ < 100) {
      if (!node.textContent.trim() || node.parentElement.closest('script,style,.difference-cursor')) continue
      range.selectNodeContents(node)
      if (![...range.getClientRects()].some(rect => intersects(rect, area))) continue
      const style = getComputedStyle(node.parentElement)
      const look = appearance(node.parentElement)
      if (!look) continue
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      context.fillStyle = style.color
      context.globalAlpha = look.opacity
      context.textBaseline = 'alphabetic'
      const metrics = context.measureText('Mg')
      const ascent = metrics.fontBoundingBoxAscent ?? parseFloat(style.fontSize) * .8
      const descent = metrics.fontBoundingBoxDescent ?? parseFloat(style.fontSize) * .2
      const text = node.textContent
      for (const word of text.matchAll(/\S+/g)) {
        range.setStart(node, word.index)
        range.setEnd(node, word.index + word[0].length)
        if (![...range.getClientRects()].some(rect => intersects(rect, area))) continue
        for (let index = word.index; index < word.index + word[0].length; index++) {
          range.setStart(node, index)
          range.setEnd(node, index + 1)
          const rect = range.getBoundingClientRect()
          if (!intersects(rect, area)) continue
          let glyph = text[index]
          if (style.textTransform === 'uppercase') glyph = glyph.toUpperCase()
          else if (style.textTransform === 'lowercase') glyph = glyph.toLowerCase()
          const baseline = rect.top + (rect.height - ascent - descent) / 2 + ascent
          context.fillText(glyph, rect.left - area.left, baseline - area.top)
          sampled = true
        }
      }
    }
    context.restore()
    range.detach()
  }
  return sampled ? source : null
}
