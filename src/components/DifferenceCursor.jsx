import { useEffect } from 'react'
import './DifferenceCursor.css'
import { createCursorMediaMosh } from './cursorMediaMosh'

export function DifferenceCursor() {
  useEffect(() => {
    const desktop = matchMedia('(hover: hover) and (pointer: fine) and (not (any-pointer: coarse))')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const overlay = document.createElement('div')
    overlay.className = 'difference-cursor'
    overlay.setAttribute('aria-hidden', 'true')
    const region = document.createElement('span')
    region.className = 'cursor-scan-region'
    const windowPane = document.createElement('span')
    windowPane.className = 'cursor-scan-window'
    region.append(windowPane)
    const pixels = document.createElement('canvas')
    pixels.className = 'cursor-mosh-pixels'
    pixels.hidden = true
    region.append(pixels)
    const mosh = createCursorMediaMosh(pixels, reduced)
    for (const corner of ['tl', 'tr', 'bl', 'br']) {
      const bracket = document.createElement('span')
      bracket.className = `cursor-scan-corner cursor-scan-corner--${corner}`
      region.append(bracket)
    }
    const lockFill = document.createElement('span')
    lockFill.className = 'cursor-lock-fill'
    region.append(lockFill)
    overlay.append(region)
    document.body.append(overlay)
    let frame = 0, previousTime = 0, previousX = 0, previousY = 0
    let stretchX = 0, stretchY = 0, lastFrame = 0
    let displayX = 0, displayY = 0
    let hovering = false
    const updateHover = target => {
      const interactive = target?.closest?.('a[href],button,summary,select,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]')
      const next = Boolean(interactive && !interactive.matches(':disabled') && !interactive.closest('[aria-disabled="true"],[inert]'))
      if (next !== hovering) {
        hovering = next
        overlay.classList.toggle('is-locked', next)
      }
    }
    const paint = () => {
      overlay.style.transform = `translate3d(${displayX}px, ${displayY}px, 0)`
      // Sample at the visual square, so the image stays aligned as it settles.
      mosh.point(displayX, displayY)
    }
    const deform = time => {
      const delta = Math.min(time - lastFrame, 50)
      const decay = Math.exp(-delta / 150)
      lastFrame = time
      stretchX *= decay
      stretchY *= decay
      const follow = 1 - Math.exp(-delta / 140)
      displayX += (previousX - displayX) * follow
      displayY += (previousY - displayY) * follow
      const distance = Math.hypot(previousX - displayX, previousY - displayY)
      // A short, bounded sense of weight; never a long trailing cursor.
      if (distance > 24) {
        displayX = previousX + (displayX - previousX) * 24 / distance
        displayY = previousY + (displayY - previousY) * 24 / distance
      }
      const settled = Math.max(Math.abs(stretchX), Math.abs(stretchY)) < .002 && distance < .05
      if (settled) { displayX = previousX; displayY = previousY }
      region.style.transform = settled ? '' : `scale(${1 + stretchX}, ${1 + stretchY})`
      paint()
      frame = settled ? 0 : requestAnimationFrame(deform)
    }
    const hide = () => {
      mosh.stop()
      cancelAnimationFrame(frame)
      frame = previousTime = 0
      stretchX = stretchY = 0
      region.style.transform = ''
      overlay.hidden = true
      hovering = false
      overlay.classList.remove('is-locked')
      document.documentElement.classList.remove('difference-cursor-active')
    }
    hide()
    const playerFrames = new Set()
    const place = () => {
      document.querySelectorAll('iframe').forEach(player => {
        if (!playerFrames.has(player)) {
          player.addEventListener('mouseenter', hide)
          player.addEventListener('pointerenter', hide)
          playerFrames.add(player)
        }
      })
      const dialogs = document.querySelectorAll('dialog[open]')
      const parent = dialogs[dialogs.length - 1] || document.body
      if (overlay.parentNode !== parent) parent.append(overlay)
    }
    const move = event => {
      if (!desktop.matches || event.pointerType !== 'mouse' || event.target.closest?.('iframe')) { hide(); return }
      const now = performance.now()
      updateHover(event.target)
      if (previousTime && event.type === 'pointermove' && !reduced.matches) {
        const elapsed = Math.max(now - previousTime, 8)
        const speedX = Math.abs(event.clientX - previousX) / elapsed
        const speedY = Math.abs(event.clientY - previousY) / elapsed
        stretchX = Math.min(speedX * .04, .065) - Math.min(speedY * .018, .035)
        stretchY = Math.min(speedY * .04, .065) - Math.min(speedX * .018, .035)
      }
      previousTime = now
      previousX = event.clientX
      previousY = event.clientY
      if (overlay.hidden || reduced.matches) {
        displayX = previousX
        displayY = previousY
        paint()
      } else if (!frame) {
        lastFrame = now
        frame = requestAnimationFrame(deform)
      }
      overlay.hidden = false
      document.documentElement.classList.add('difference-cursor-active')
    }
    const leave = event => {
      if (!event.relatedTarget || event.relatedTarget.closest?.('iframe')) hide()
    }
    const enterFrame = event => {
      if (event.target instanceof HTMLIFrameElement) hide()
    }
    const visibility = () => { if (document.hidden) hide() }
    const hover = event => {
      if (event.target.closest?.('iframe')) { hide(); return }
      if (desktop.matches && event.pointerType === 'mouse') updateHover(event.target)
    }
    const refreshMedia = () => {
      if (overlay.hidden) return
      const target = document.elementFromPoint(previousX, previousY)
      if (target instanceof HTMLIFrameElement) { hide(); return }
      mosh.point(displayX, displayY)
      updateHover(target)
    }
    const observer = new MutationObserver(place)
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'], childList: true })
    place()
    document.addEventListener('pointerenter', enterFrame, true)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerover', hover, { passive: true })
    window.addEventListener('pointerout', leave, { passive: true })
    window.addEventListener('blur', hide)
    window.addEventListener('scroll', refreshMedia, { passive: true, capture: true })
    window.addEventListener('resize', refreshMedia, { passive: true })
    document.addEventListener('visibilitychange', visibility)
    desktop.addEventListener('change', hide)
    reduced.addEventListener('change', hide)
    return () => {
      observer.disconnect()
      playerFrames.forEach(player => {
        player.removeEventListener('mouseenter', hide)
        player.removeEventListener('pointerenter', hide)
      })
      document.removeEventListener('pointerenter', enterFrame, true)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', hover)
      window.removeEventListener('pointerout', leave)
      window.removeEventListener('blur', hide)
      window.removeEventListener('scroll', refreshMedia, true)
      window.removeEventListener('resize', refreshMedia)
      document.removeEventListener('visibilitychange', visibility)
      desktop.removeEventListener('change', hide)
      reduced.removeEventListener('change', hide)
      hide()
      overlay.remove()
    }
  }, [])
  return null
}
