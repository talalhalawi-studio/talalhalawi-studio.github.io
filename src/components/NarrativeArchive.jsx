import { useEffect, useRef, useState } from 'react'
import { hiddenInfrastructureChapters as chapters } from '../data/hiddenInfrastructureChapters'
import MediaZoom from './MediaZoom'
import HiddenTranscript from './HiddenTranscript'
import './HiddenDescent.css'

const asset = (path) => `${window.portfolioAssetBase || ''}${path}`

function ChapterLoop({ chapter }) {
  const video = useRef(null)
  useEffect(() => {
    const element = video.current
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const sync = () => {
      if (visible && !preference.matches && !document.hidden) element.play().catch(() => {})
      else element.pause()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }, { threshold: .05 })
    observer.observe(element)
    element.addEventListener('loadeddata', sync)
    element.addEventListener('canplay', sync)
    preference.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      element.pause()
      element.removeEventListener('loadeddata', sync)
      element.removeEventListener('canplay', sync)
      preference.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return <MediaZoom src={asset(chapter.media.src)} poster={asset(chapter.media.poster)} type="video" description={`${chapter.title.toLowerCase()} environment animation`} className="hi-chapter-loop" dialogClassName="hi-render-lightbox">
    <video ref={video} src={asset(chapter.media.src)} poster={asset(chapter.media.poster)} muted loop playsInline preload="metadata" aria-label={`${chapter.title.toLowerCase()} environment animation`} />
  </MediaZoom>
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const smooth = (value) => { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t) }
const layers = chapters.slice(1)

export default function NarrativeArchive() {
  const root = useRef(null)
  const controller = useRef(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    const section = root.current
    const actors = [...section.querySelectorAll('.hi-layer-journey-layer')]
    const indicator = section.querySelector('.hi-layer-journey-indicator')
    const rail = section.querySelector('.hi-layer-journey-line')
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastTime = 0
    let current = 0
    let target = 0
    let selected = 0
    let step = innerHeight * 1.05
    let alive = true
    const paint = () => {
      actors.forEach((actor, index) => {
        const distance = index - current
        const away = Math.abs(distance)
        actor.style.opacity = String(1 - smooth(away))
        actor.style.transform = `translate3d(0, calc(-50% + ${distance * innerHeight * .42}px), 0) scale(${1 - .065 * Math.min(1, away)})`
        actor.style.pointerEvents = away < .5 ? '' : 'none'
        actor.setAttribute('aria-hidden', String(away >= .5))
        actor.querySelector('button').tabIndex = away < .5 ? 0 : -1
      })
      indicator.style.transform = `translateY(${current / 2 * Math.max(0, rail.offsetHeight - 16)}px)`
      const next = clamp(Math.round(current), 0, 2)
      if (next !== selected) { selected = next; setActive(next) }
    }
    const tick = (time) => {
      frame = 0
      if (!alive || preference.matches) return
      const dt = lastTime ? Math.min(50, time - lastTime) : 16
      lastTime = time
      current += (target - current) * (1 - Math.exp(-dt / 125))
      if (Math.abs(current - target) < .0002) current = target
      paint()
      if (current !== target) frame = requestAnimationFrame(tick)
      else lastTime = 0
    }
    const scroll = () => {
      if (preference.matches) return
      target = clamp(-section.getBoundingClientRect().top / step, 0, 2)
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const measure = () => {
      step = innerHeight * 1.05
      section.classList.toggle('hi-layer-journey--animated', !preference.matches)
      section.style.height = preference.matches ? '' : `${innerHeight + step * 2}px`
      if (preference.matches) {
        cancelAnimationFrame(frame); frame = 0
        actors.forEach(actor => {
          actor.style.opacity = ''; actor.style.transform = ''; actor.style.pointerEvents = ''
          actor.removeAttribute('aria-hidden'); actor.querySelector('button').tabIndex = 0
        })
      } else scroll()
    }
    controller.current = (index) => {
      if (preference.matches) actors[index].scrollIntoView({ block: 'center' })
      else window.scrollTo({ top: scrollY + section.getBoundingClientRect().top + step * index, behavior: 'smooth' })
    }
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', measure)
    preference.addEventListener('change', measure)
    measure()
    return () => {
      alive = false; cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', measure)
      preference.removeEventListener('change', measure)
      controller.current = null
    }
  }, [])
  return <section className="hi-layer-journey-archive" id="hi-narrative" aria-label="Hidden Infrastructure narrative">
    <div className="hi-layer-journey-entry">
      <ChapterLoop chapter={chapters[0]} />
    </div>
    <HiddenTranscript />
    <div className="hi-layer-journey" ref={root}>
      <div className="hi-layer-journey-stage">
        <div className="hi-layer-journey-environments">
          {layers.map(chapter => <figure className="hi-layer-journey-layer" key={chapter.number}>
            <ChapterLoop chapter={chapter} />
            <figcaption>{chapter.title}</figcaption>
          </figure>)}
        </div>
        <nav className="hi-layer-journey-index" aria-label="Infrastructure layers">
          <div className="hi-layer-journey-line" aria-hidden="true"><span className="hi-layer-journey-indicator" /></div>
          {layers.map((chapter, index) => <button key={chapter.number} aria-current={index === active ? 'step' : undefined} onClick={() => controller.current?.(index)}>{chapter.title}</button>)}
        </nav>
        <p className="hi-layer-journey-status" role="status" aria-live="polite">{layers[active].title}</p>
      </div>
    </div>
  </section>
}
