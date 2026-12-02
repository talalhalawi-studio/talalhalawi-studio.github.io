import { useEffect, useRef } from 'react'

// Keep buffered media attached when leaving view: pausing stops decoding without
// resetting playback or making a browser fetch the same file again on re-entry.
export default function useViewportVideo(ref, src, { paused = false, prepare = true } = {}) {
  const options = useRef({ paused, prepare })
  const refresh = useRef(null)
  options.current = { paused, prepare }
  useEffect(() => {
    const video = ref.current
    if (!video) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const actor = video.closest('.pale-still-actor, .hi-layer-journey-layer') || video.closest('figure')
    let near = false, pageNear = false, railNear = false, visible = false, loaded = false, pending = false, alive = true
    video.muted = video.defaultMuted = true
    video.controls = false
    video.setAttribute('webkit-playsinline', '')
    const sync = () => {
      if (!alive) return
      const allowed = !options.current.paused && !motion.matches
      if (!loaded && near && options.current.prepare && allowed) {
        loaded = true
        video.preload = 'metadata'
        video.src = src
        video.load()
      }
      if (!loaded) return
      // IntersectionObserver sees geometry, not opacity. Scroll compositions
      // overlap several actors in that geometry; invisible actors must not play.
      const shown = !actor || Number(actor.style.opacity || 1) > .02
      const modal = document.querySelector('dialog[open]')
      const play = (!modal || modal.contains(video)) && loaded && visible && shown && options.current.prepare && allowed && !document.hidden
      if (!play) { if (!video.paused) video.pause(); return }
      if (pending || !video.paused) return
      video.preload = 'auto'
      pending = true
      video.play().catch(() => {}).finally(() => { pending = false })
    }
    refresh.current = sync
    const camera = video.closest('.synthbody-camera-window')
    const upcoming = new IntersectionObserver(([entry]) => { pageNear = entry.isIntersecting; near = pageNear && (!camera || railNear); sync() }, { rootMargin: '300px 0px' })
    const horizontal = camera ? new IntersectionObserver(([entry]) => { railNear = entry.isIntersecting; near = pageNear && railNear; sync() }, { root: camera, rootMargin: '0px 100%' }) : null
    const onscreen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && entry.intersectionRatio > .01; sync() }, { threshold: [0, .01] })
    upcoming.observe(camera || video)
    horizontal?.observe(video)
    onscreen.observe(video)
    const changes = new MutationObserver(sync)
    if (actor) changes.observe(actor, { attributes: true, attributeFilter: ['style'] })
    for (const event of ['loadeddata', 'canplay']) video.addEventListener(event, sync)
    document.addEventListener('visibilitychange', sync)
    document.addEventListener('portfolio:media-dialog', sync)
    document.addEventListener('pointerdown', sync, { passive: true })
    motion.addEventListener('change', sync)
    return () => {
      alive = false
      refresh.current = null
      upcoming.disconnect(); horizontal?.disconnect(); onscreen.disconnect(); changes.disconnect()
      for (const event of ['loadeddata', 'canplay']) video.removeEventListener(event, sync)
      document.removeEventListener('visibilitychange', sync)
      document.removeEventListener('portfolio:media-dialog', sync)
      document.removeEventListener('pointerdown', sync)
      motion.removeEventListener('change', sync)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [ref, src])
  useEffect(() => { refresh.current?.() }, [paused, prepare])
}
