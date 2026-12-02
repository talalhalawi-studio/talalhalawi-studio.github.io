import { useEffect, useRef, useState } from 'react'
import MediaZoom from './MediaZoom'
import './PaleStillSequence.css'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const smooth = (value) => { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t) }
const wrap = (value, count) => ((value % count) + count) % count
const asset = (path) => `${window.portfolioAssetBase || ''}${path}`
const labels = ['MACHINE INTERACTION', 'SYMBOL INTERFACE', 'SCULPTURAL ENVIRONMENT']

export default function PaleStillSequence({ stills, labels: topicLabels = labels, renderMedia, description = 'Project stills', neighborOpacity = .18, optimizeUpdates = true }) {
  const subjects = topicLabels
  const root = useRef(null)
  const frame = useRef(null)
  const controller = useRef(null)
  const [active, setActive] = useState(0)
  const count = stills.length
  const actors = Array.from({ length: count * 3 }, (_, index) => ({ index, still: stills[index % count] }))
  useEffect(() => {
    const section = root.current
    const stage = frame.current
    const images = [...stage.querySelectorAll('.pale-still-actor')]
    const topics = [...stage.querySelectorAll('.pale-still-topic')]
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced = preference.matches
    let alive = true
    let raf = 0
    let last = 0
    let current = 0
    let target = 0
    let step = innerHeight * .42
    let hold = innerHeight * .06
    let slot = 400
    let labelStep = 50
    let dominant = 0
    const phase = (distance) => {
      let remaining = Math.max(0, distance)
      for (let index = 0; index < count; index++) {
        if (remaining <= hold || index === count - 1) return index
        remaining -= hold
        if (remaining <= step) return index + smooth(remaining / step)
        remaining -= step
      }
      return count - 1
    }
    const style = (element, property, value) => {
      if (!optimizeUpdates || element.style[property] !== value) element.style[property] = value
    }
    const attribute = (element, name, value) => {
      if (!optimizeUpdates || element.getAttribute(name) !== value) element.setAttribute(name, value)
    }
    const tab = (element, value) => {
      if (!optimizeUpdates || element.tabIndex !== value) element.tabIndex = value
    }
    const paint = () => {
      images.forEach((image, index) => {
        const distance = wrap(index - current + images.length / 2, images.length) - images.length / 2
        const away = Math.abs(distance)
        const focus = 1 - smooth(away)
        const curve = Math.sin(distance * Math.PI / 18) / Math.sin(Math.PI / 18)
        if (!optimizeUpdates || reduced || away < 1.7) style(image, 'transform', reduced ? '' : `translate(-50%, -50%) translate3d(0, ${curve * slot}px, ${-Math.min(away * away, 4) * 8}px) rotateX(${-12 * Math.tanh(distance * .804719)}deg) scale(${1 - .04 * smooth(away)})`)
        style(image, 'opacity', reduced ? '' : String(away <= 1 ? neighborOpacity + (1 - neighborOpacity) * focus : neighborOpacity * (1 - smooth((away - 1) / .6))))
        style(image, 'pointerEvents', reduced || away < .5 ? '' : 'none')
        attribute(image, 'aria-hidden', String(reduced ? index >= count : away >= .5))
        if (optimizeUpdates) attribute(image, 'data-visual-active', String(!reduced && away < 1.7))
        tab(image.querySelector('button'), reduced ? (index < count ? 0 : -1) : (away < .5 ? 0 : -1))
        const label = topics[index]
        if (!optimizeUpdates || reduced || away < 1.7) style(label, 'transform', reduced ? '' : `translateY(-50%) translate3d(0, ${curve * labelStep}px, 0)`)
        style(label, 'opacity', reduced ? '' : String(away <= 1 ? .1 + .9 * focus : .1 * (1 - smooth((away - 1) / .7))))
        style(label, 'visibility', away > 1.7 ? 'hidden' : '')
        tab(label, away < 1.05 ? 0 : -1)
        attribute(label, 'aria-hidden', String(away > 1.7))
        if (away < .5) attribute(label, 'aria-current', 'true')
        else if (!optimizeUpdates || label.hasAttribute('aria-current')) label.removeAttribute('aria-current')
      })
      const next = clamp(Math.round(current), 0, count - 1)
      if (dominant !== next) { dominant = next; setActive(next) }
    }
    const tick = (time) => {
      const dt = last ? Math.min(50, time - last) : 16
      last = time
      current += (target - current) * (1 - Math.exp(-dt / 110))
      if (Math.abs(target - current) < .0002) current = target
      paint()
      if (alive && current !== target) raf = requestAnimationFrame(tick)
      else { raf = 0; last = 0 }
    }
    const scroll = () => {
      if (reduced || !alive) return
      const nextTarget = phase(-section.getBoundingClientRect().top)
      if (optimizeUpdates && nextTarget === target && current === target) return
      target = nextTarget
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const measure = () => {
      if (!alive) return
      section.classList.toggle('pale-still-sequence--animated', !reduced)
      step = innerHeight * .42
      hold = innerHeight * .06
      section.style.height = reduced ? '' : `${stage.offsetHeight + step * (count - 1) + hold * count}px`
      const image = images[0].querySelector('img, video')
      slot = image.offsetHeight + 32
      labelStep = Math.max(...topics.map((topic) => topic.offsetHeight)) + 22
      if (reduced) { current = target = 0; paint() }
      else { if (optimizeUpdates) paint(); scroll() }
    }
    const seek = (index) => {
      const next = clamp(index, 0, count - 1)
      const top = scrollY + section.getBoundingClientRect().top
      window.scrollTo({ top: top + next * (step + hold) + hold / 2, behavior: reduced ? 'instant' : 'smooth' })
    }
    controller.current = { select: seek, move: (direction) => seek(Math.round(target) + direction) }
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    observer.observe(images[0].querySelector('img, video'))
    const change = () => { reduced = preference.matches; measure() }
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', measure)
    preference.addEventListener('change', change)
    document.fonts.ready.then(() => { if (alive) measure() })
    measure()
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', measure)
      preference.removeEventListener('change', change)
      controller.current = null
    }
  }, [count, neighborOpacity, optimizeUpdates])
  return (
    <section className="pale-still-sequence" ref={root} aria-label={description}>
      <div className="pale-still-wheel-frame" ref={frame} onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return
        if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        if (event.key === 'Home') controller.current?.select(0)
        else if (event.key === 'End') controller.current?.select(count - 1)
        else controller.current?.move(['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1)
      }}>
        <nav className="pale-still-topics" aria-label="Image subjects">
          {actors.map(({ index }) => <button key={index} className="pale-still-topic" onClick={() => controller.current?.select(index % count)}>{subjects[index % count]}</button>)}
        </nav>
        <div className="pale-still-wheel-field">
          {actors.map(({ index, still }) => (
            <figure className="pale-still-actor" key={index} data-copy={index >= count}>
              {renderMedia ? renderMedia(still, { active: index === active, nearby: index < count && Math.abs(index - active) <= 1, visibleNearby: Math.min(wrap(index - active, count * 3), wrap(active - index, count * 3)) <= 1 }) : <MediaZoom src={asset(still.src)} description={still.alt} className="pale-still-open" dialogClassName="pale-still-lightbox">
                <img src={asset(still.src)} alt={still.alt} width={still.width} height={still.height} loading="lazy" decoding="async" />
              </MediaZoom>}
              <figcaption>{subjects[index % count]}</figcaption>
            </figure>
          ))}
        </div>
        <p className="pale-still-status" role="status" aria-live="polite">{subjects[active]}</p>
      </div>
    </section>
  )
}
