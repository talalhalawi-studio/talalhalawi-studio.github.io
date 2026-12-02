import { useEffect, useRef, useState } from 'react'
import './SynthbodyWorld.css'

export default function MediaZoom({ src, description, type = 'image', poster, className = '', dialogClassName = '', aspectRatio, openDuration = 700, children }) {
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)
  const trigger = useRef(null)
  const viewport = useRef(null)
  const artwork = useRef(null)
  const animations = useRef([])
  const closing = useRef(false)
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (!open) return
    const element = dialog.current
    const source = trigger.current.getBoundingClientRect()
    const previousOverflow = document.body.style.overflow
    element.showModal()
    document.dispatchEvent(new Event('portfolio:media-dialog'))
    element.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'
    viewport.current.scrollLeft = (viewport.current.scrollWidth - viewport.current.clientWidth) / 2
    viewport.current.scrollTop = (viewport.current.scrollHeight - viewport.current.clientHeight) / 2
    if (!reduced()) {
      const destination = artwork.current.getBoundingClientRect()
      animations.current = [artwork.current.animate([
        { transform: `translate(${source.left + source.width / 2 - destination.left - destination.width / 2}px, ${source.top + source.height / 2 - destination.top - destination.height / 2}px) scale(${source.width / destination.width})`, opacity: .7 },
        { transform: 'none', opacity: 1 },
      ], { duration: openDuration, easing: 'cubic-bezier(.22,1,.36,1)' })]
    }
    return () => {
      animations.current.forEach(animation => animation.cancel())
      animations.current = []
      closing.current = false
      element.classList.remove('is-returning')
      if (trigger.current) trigger.current.style.visibility = ''
      element.close()
      document.dispatchEvent(new Event('portfolio:media-dialog'))
      document.body.style.overflow = previousOverflow
      trigger.current?.focus({ preventScroll: true })
    }
  }, [open])
  const close = () => {
    if (closing.current) return
    if (reduced()) { setOpen(false); return }
    closing.current = true
    const currentTransform = getComputedStyle(artwork.current).transform
    const currentOpacity = getComputedStyle(artwork.current).opacity
    animations.current.forEach(animation => animation.cancel())
    const destination = trigger.current.getBoundingClientRect()
    const origin = artwork.current.getBoundingClientRect()
    const x = destination.left + destination.width / 2 - origin.left - origin.width / 2
    const y = destination.top + destination.height / 2 - origin.top - origin.height / 2
    const scale = destination.width / origin.width
    const preview = trigger.current.querySelector('video')
    const enlarged = artwork.current.querySelector('video')
    if (preview && enlarged && enlarged.readyState >= 2) preview.currentTime = enlarged.currentTime
    trigger.current.style.visibility = 'hidden'
    dialog.current.classList.add('is-returning')
    const retreat = artwork.current.animate([
      { transform: currentTransform, opacity: currentOpacity },
      { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 1 },
    ], { duration: 900, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'forwards' })
    const controls = dialog.current.querySelector('.synthbody-world-close').animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 200, fill: 'forwards' },
    )
    animations.current = [retreat, controls]
    retreat.finished.then(() => setOpen(false)).catch(() => {})
  }
  return (
    <>
      <button ref={trigger} className={`synthbody-world-open ${className}`} onClick={() => setOpen(true)} aria-label={`Enlarge ${description}`} aria-haspopup="dialog">
        {children}
      </button>
      <dialog ref={dialog} tabIndex={-1} className={`synthbody-world-lightbox ${dialogClassName}${type === 'video' ? ' synthbody-world-lightbox--video' : ''}`} aria-label={description} onCancel={(event) => { event.preventDefault(); close() }} onClick={(event) => { if (event.target === event.currentTarget) close() }}>
        {open && <>
          <button className="synthbody-world-close" onClick={close} aria-label="Close enlarged media">EXIT <span aria-hidden="true">×</span></button>
          <div ref={viewport} className="synthbody-world-viewport" tabIndex={0} role="region" aria-label="Enlarged artwork, scroll to explore" onClick={(event) => { if (event.target === event.currentTarget) close() }}>
            <div ref={artwork} className={`synthbody-world-lightbox-content${type === 'video' ? ' synthbody-world-lightbox-content--video' : ''}`}>
              {type === 'video' ? <video style={aspectRatio ? { aspectRatio } : undefined} src={src} poster={poster} muted loop playsInline autoPlay={!reduced()} aria-label={description} onLoadedMetadata={(event) => {
                const preview = trigger.current.querySelector('video')
                if (preview) event.currentTarget.currentTime = preview.currentTime
              }} /> : <img src={src} alt={description} />}
            </div>
          </div>
        </>}
      </dialog>
    </>
  )
}
