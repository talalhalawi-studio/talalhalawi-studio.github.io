import { useEffect, useRef } from 'react'

export default function ProjectOverlap({ opening, children, releaseOnArrival = false }) {
  const transition = useRef(null)
  useEffect(() => {
    const root = transition.current
    const trailer = root.querySelector('.hi-trailer-stage')
    const film = root.querySelector('.hi-film')
    const runway = root.querySelector('.hi-narrative-runway')
    const foreground = root.querySelector('.hi-narrative-foreground')
    const page = root.closest('article')
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const paint = () => {
      frame = 0
      if (preference.matches) {
        foreground.style.position = ''
        foreground.style.transform = 'none'
        runway.style.height = ''
        runway.style.paddingTop = ''
        runway.style.marginTop = ''
        trailer.style.top = ''
        if (releaseOnArrival) page?.style.setProperty('--project-overlap-tail', '0px')
        return
      }
      const openingHeight = trailer.offsetHeight
      const viewportHeight = window.innerHeight
      const stageBounds = trailer.getBoundingClientRect()
      const filmBounds = film.getBoundingClientRect()
      const filmCentreInStage = filmBounds.top - stageBounds.top + filmBounds.height / 2
      const pinTop = viewportHeight / 2 - filmCentreInStage
      // Hold the actual player at screen centre; the foreground is poised at
      // the bottom edge at that same scroll position, without an empty lead-in.
      trailer.style.top = `${pinTop}px`
      runway.style.marginTop = `${viewportHeight - pinTop - openingHeight}px`
      const extra = window.innerHeight * .65
      const contentHeight = foreground.offsetHeight
      const tail = releaseOnArrival ? Math.max(0, viewportHeight + Math.max(0, pinTop) - contentHeight) : 0
      runway.style.height = `${contentHeight + tail + extra}px`
      if (releaseOnArrival) page?.style.setProperty('--project-overlap-tail', `${tail}px`)
      const top = runway.getBoundingClientRect().top
      const entry = Math.max(0, Math.min(1, (viewportHeight - top) / (viewportHeight + extra)))
      // Match the incoming scene's final speed to ordinary page scrolling.
      const eased = releaseOnArrival
        ? entry + .65 * (entry ** 3 - entry ** 2)
        : 1 - (1 - entry) ** 1.5
      const desiredTop = viewportHeight * (1 - eased)
      runway.style.paddingTop = releaseOnArrival && entry >= 1 ? `${extra}px` : ''
      foreground.style.position = releaseOnArrival && entry >= 1 ? 'relative' : ''
      foreground.style.transform = releaseOnArrival && entry >= 1
        ? 'none'
        : entry < 1
        ? `translate3d(0, ${desiredTop - Math.max(0, top)}px, 0)`
        : 'none'
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint) }
    const observer = new ResizeObserver(schedule)
    observer.observe(foreground)
    observer.observe(trailer)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    preference.addEventListener('change', schedule)
    paint()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      preference.removeEventListener('change', schedule)
    }
  }, [releaseOnArrival])
  return (
    <div className="hi-trailer-transition" ref={transition}>
      <div className="hi-trailer-stage">{opening}</div>
      <div className="hi-narrative-runway">
        <div className="hi-narrative-foreground">{children}</div>
      </div>
    </div>
  )
}
