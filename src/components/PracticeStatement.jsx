import { useEffect, useRef, useState } from 'react'
import { practiceSlides } from '../data/practiceSlides'
import './PracticeStatement.css'

const count = practiceSlides.length
const copies = count * 3
const wrap = (value, period = count) => ((value % period) + period) % period
const relative = (index, progress) =>
  wrap(index - progress + copies / 2, copies) - copies / 2
const actors = Array.from({ length: copies }, (_, index) => ({
  index,
  slide: practiceSlides[index % count],
}))
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const smooth = (value) => {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}
const inverseSmooth = (value) => {
  let low = 0,
    high = 1
  for (let iteration = 0; iteration < 24; iteration += 1) {
    const mid = (low + high) / 2
    if (smooth(mid) < value) low = mid
    else high = mid
  }
  return (low + high) / 2
}

// A stationary light field: the entire middle band is white. Both outer
// thirds use the same smoothstep falloff, mirrored around the exact centre.
const fadeStops = [
  ...Array.from({ length: 25 }, (_, index) => (index * 100) / 72),
  50,
  ...Array.from({ length: 25 }, (_, index) => 100 - ((24 - index) * 100) / 72),
].map((percent) => {
  const distance = Math.abs(percent - 50)
  const t = clamp((distance - 100 / 6) / (100 / 3), 0, 1)
  const opacity = (1 - t * t * (3 - 2 * t)) ** 3.25
  return `rgba(0, 0, 0, ${opacity.toFixed(6)}) ${percent.toFixed(6)}%`
})
const textLightMask = `linear-gradient(to bottom, ${fadeStops.join(', ')})`

export default function PracticeStatement() {
  const root = useRef(null)
  const frame = useRef(null)
  const controller = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const section = root.current
    const element = frame.current
    const textStage = element.querySelector('.statement-text-stage')
    const imageStage = element.querySelector('.statement-images')
    const labelStage = element.querySelector('.statement-labels')
    const textActors = [...element.querySelectorAll('.statement-slide')]
    const imageActors = [...element.querySelectorAll('.statement-image')]
    const labelActors = [
      ...element.querySelectorAll('.statement-labels button'),
    ]
    const progressBars = [
      ...element.querySelectorAll('.statement-progress span'),
    ]
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = preference.matches
    let alive = true
    let animation = 0
    let lastTime = 0
    let target = 0
    let current = 0
    let dominant = 0
    let arrivalTarget = 0
    let arrivalCurrent = 0
    let narrow = window.innerWidth <= 600
    let step = window.innerHeight * 0.42
    let hold = window.innerHeight * 0.06
    let travel = step * (count - 1) + hold * count
    let pinned = false
    const opening = section.previousElementSibling?.classList.contains('hero')
      ? section.previousElementSibling
      : null
    let openingHeight = opening?.offsetHeight || 0
    let arrivalExtra = 0
    let slot = 176
    let large = 86
    let small = 44
    let imageStep = 81
    let labelStep = 50

    // Brief reading intervals let each paragraph settle without a long scroll dead zone.
    // Keep the two continuous transitions and finish on paragraph three.
    const phaseAtDistance = (distance) => {
      let remaining = clamp(distance, 0, travel)
      for (let index = 0; index < count; index += 1) {
        if (remaining <= hold || index === count - 1) return index
        remaining -= hold
        if (remaining <= step) return index + smooth(remaining / step)
        remaining -= step
      }
      return count - 1
    }
    const distanceAtPhase = (phase) => {
      const index = Math.round(phase)
      if (Math.abs(phase - index) < 0.0001)
        return index * (hold + step) + hold / 2
      const lower = Math.floor(phase)
      return (
        (lower + 1) * hold + lower * step + inverseSmooth(phase - lower) * step
      )
    }

    const paint = () => {
      const reduced = reducedMotion
      element.style.transform = opening && pinned && !reduced && Math.abs(arrivalCurrent) > .01
        ? `translate3d(0, ${arrivalCurrent}px, 0)`
        : 'none'
      const front = wrap(Math.round(current))
      const angle = Math.PI / 18
      const curve = (distance) => Math.sin(distance * angle) / Math.sin(angle)
      actors.forEach(({ index }) => {
        const distance = relative(index, current)
        const away = Math.abs(distance)
        const focus = 1 - smooth(away)
        const depth = reduced ? 0 : -Math.min(away * away, 4) * 8
        const rotation = reduced ? 0 : -12 * Math.tanh(distance * 0.804719)
        const scale = reduced ? 1 : 1 - 0.04 * smooth(away)
        const text = textActors[index]
        text.style.transform = `translateY(-50%) translate3d(0, ${curve(distance) * slot}px, ${depth}px) rotateX(${rotation}deg) scale(${scale})`
        // Visibility comes exclusively from the viewport's spatial mask.
        text.style.opacity = '1'
        text.setAttribute('aria-hidden', String(away > 0.5))

        const image = imageActors[index]
        const imageSize = small + (large - small) * focus
        // Scale from a fixed square so its measured layout never changes mid-scroll.
        image.style.transform =
          narrow
            ? `translate(-50%, -50%) translate3d(${curve(distance) * imageStep}px, 0, 0) scale(${imageSize / large})`
            : `translateY(-50%) translate3d(0, ${curve(distance) * imageStep}px, 0) scale(${imageSize / large})`
        image.style.opacity = String(
          away <= 1
            ? 0.18 + 0.82 * focus
            : 0.18 * (1 - smooth((away - 1) / 0.6)),
        )
        image.tabIndex = away <= 1.05 ? 0 : -1
        image.setAttribute('aria-hidden', String(away > 1.6))
        if (away < 0.5) image.setAttribute('aria-current', 'true')
        else image.removeAttribute('aria-current')

        const label = labelActors[index]
        const labelOpacity =
          away <= 1 ? 0.1 + 0.9 * focus : 0.1 * (1 - smooth((away - 1) / 0.7))
        label.style.transform = `translateY(-50%) translate3d(0, ${curve(distance) * labelStep}px, 0)`
        label.style.opacity = String(labelOpacity)
        label.tabIndex = away <= 1.05 ? 0 : -1
        label.setAttribute('aria-hidden', String(away > 1.7))
        if (away < 0.5) label.setAttribute('aria-current', 'true')
        else label.removeAttribute('aria-current')
      })
      progressBars.forEach((bar, index) => {
        bar.style.transform = `translateX(${(wrap(current) - index * count) * 100}%)`
      })
      if (front !== dominant) {
        dominant = front
        setActive(front)
      }
    }

    const tick = (time) => {
      const dt = lastTime ? Math.min(50, time - lastTime) : 16
      lastTime = time
      current = reducedMotion
        ? target
        : current + (target - current) * (1 - Math.exp(-dt / 110))
      if (Math.abs(target - current) < 0.0002) current = target
      arrivalCurrent = reducedMotion ? arrivalTarget
        : arrivalCurrent + (arrivalTarget - arrivalCurrent) * (1 - Math.exp(-dt / 100))
      if (Math.abs(arrivalTarget - arrivalCurrent) < .01) arrivalCurrent = arrivalTarget
      paint()
      if ((current !== target || arrivalCurrent !== arrivalTarget) && alive) animation = requestAnimationFrame(tick)
      else {
        animation = 0
        lastTime = 0
      }
    }
    const schedule = () => {
      if (!animation && alive) animation = requestAnimationFrame(tick)
    }
    const scroll = () => {
      if (reducedMotion) return
      // Read geometry once before writing transforms in the next animation frame.
      const top = section.getBoundingClientRect().top
      target = phaseAtDistance(-top - arrivalExtra)
      if (opening && pinned) {
        const entry = clamp((openingHeight - top) / (openingHeight + arrivalExtra), 0, 1)
        arrivalTarget = entry < 1 ? openingHeight * (1 - smooth(entry)) - Math.max(0, top) : 0
      } else arrivalTarget = 0
      schedule()
    }
    const measure = () => {
      if (!alive) return
      narrow = window.innerWidth <= 600
      const largest = Math.max(
        ...textActors.map((actor) => actor.querySelector('p').scrollHeight),
      )
      element.style.setProperty(
        '--copy-slot',
        `${Math.max(176, largest + 34)}px`,
      )
      const textHeight = textStage.getBoundingClientRect().height
      slot = textHeight / 3
      const metrics = imageStage
        .querySelector('.statement-image-metrics')
        .getBoundingClientRect()
      large = metrics.height
      small = metrics.width
      imageStep = large / 2 + small / 2 + (window.innerWidth <= 600 ? 12 : 16)
      const labelHeights = labelActors.map((label) => label.offsetHeight)
      labelStep = Math.max(...labelHeights) + 22
      imageStage.style.setProperty('--image-step', `${imageStep}px`)
      labelStage.style.setProperty('--label-step', `${labelStep}px`)
      step = window.innerHeight * 0.42
      hold = window.innerHeight * 0.06
      travel = step * (count - 1) + hold * count
      pinned = !reducedMotion
      openingHeight = opening?.offsetHeight || 0
      arrivalExtra = pinned && opening ? window.innerHeight * 0.65 : 0
      section.classList.toggle('statement-scroll-section--pinned', pinned)
      section.style.height = pinned
        ? `${element.offsetHeight + travel + arrivalExtra}px`
        : ''
      if (reducedMotion) {
        target = Math.round(current)
        current = target
        arrivalTarget = 0
        arrivalCurrent = 0
        paint()
      } else scroll()
    }

    // Arrows, labels and photos seek the same native scroll coordinates.
    const seek = (value) => {
      const destination = clamp(value, 0, count - 1)
      if (reducedMotion) {
        target = destination
        current = destination
        paint()
        return
      }
      const start =
        window.scrollY + section.getBoundingClientRect().top + arrivalExtra
      window.scrollTo({
        top: start + distanceAtPhase(destination),
        behavior: 'smooth',
      })
    }
    controller.current = {
      move: (direction) => seek(Math.round(target) + direction),
      select: (index) => seek(index),
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', measure)
    const preferenceChanged = (event) => {
      reducedMotion = event.matches
      measure()
    }
    preference.addEventListener('change', preferenceChanged)
    document.fonts.ready.then(() => {
      if (alive) measure()
    })
    measure()
    return () => {
      alive = false
      cancelAnimationFrame(animation)
      observer.disconnect()
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', measure)
      preference.removeEventListener('change', preferenceChanged)
      controller.current = null
    }
  }, [])

  const keyboard = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (
      ![
        'ArrowRight',
        'ArrowDown',
        'ArrowLeft',
        'ArrowUp',
        'Home',
        'End',
      ].includes(event.key)
    )
      return
    event.preventDefault()
    if (event.key === 'Home') controller.current?.select(0)
    else if (event.key === 'End') controller.current?.select(count - 1)
    else
      controller.current?.move(
        ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1,
      )
  }

  return (
    <section
      ref={root}
      className="statement-scroll-section"
      id="practice-approach"
      aria-label="Designer statement"
    >
      <div
        ref={frame}
        className="statement-editorial statement-editorial--wheel"
        role="region"
        aria-roledescription="carousel"
        aria-label="Designer statement carousel"
        tabIndex={0}
        onKeyDown={keyboard}
      >
        <p className="statement-corner statement-corner--label">BASED IN EINDHOVEN, THE NETHERLANDS</p>
        <div
          className="statement-corner statement-corner--counter"
          aria-hidden="true"
        >
          {String(active + 1).padStart(3, '0')}
          <span> / {String(count).padStart(3, '0')}</span>
        </div>
        <nav
          className="statement-images"
          aria-label="Statement image navigation"
        >
          {actors.map(({ index, slide }) => (
            <button
              key={index}
              className="statement-image"
              onClick={() => controller.current?.select(index % count)}
              aria-label={`Show ${slide.title.toLowerCase()}`}
              tabIndex={-1}
            >
              <img
                src={`${window.portfolioAssetBase || ''}${slide.image}`}
                alt=""
                loading="lazy"
              />
            </button>
          ))}
          <span className="statement-image-metrics" aria-hidden="true" />
        </nav>
        <div className="statement-text-stage">
          <div
            className="statement-divider statement-divider--top"
            aria-hidden="true"
          />
          <div
            className="statement-divider statement-divider--bottom"
            aria-hidden="true"
          />
          <div
            className="statement-text-field"
            style={{ maskImage: textLightMask, WebkitMaskImage: textLightMask }}
          >
            {actors.map(({ index, slide }) => (
              <div key={index} className="statement-slide" aria-hidden="true">
                <p>{slide.text}</p>
              </div>
            ))}
          </div>
        </div>
        <nav className="statement-labels" aria-label="Statement topics">
          {actors.map(({ index, slide }) => (
            <button
              key={index}
              onClick={() => controller.current?.select(index % count)}
              tabIndex={-1}
            >
              <span>{slide.subtitle}</span>
            </button>
          ))}
        </nav>
        <div className="statement-progress" aria-hidden="true">
          <span />
          <span />
        </div>
        <p
          className="statement-screen-reader"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          Statement {active + 1} of {count}: {practiceSlides[active].title}
        </p>
      </div>
    </section>
  )
}
