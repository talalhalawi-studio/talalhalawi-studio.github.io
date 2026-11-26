import { useEffect, useRef, useState } from 'react'
import './SynthbodyLoops.css'
import MediaZoom from './MediaZoom'
import PaleStillSequence from './PaleStillSequence'

function Loop({ number }) {
  const video = useRef(null)
  const isScene = typeof number === 'string' && number.startsWith('scene-')
  const isStrip = typeof number === 'string' && number.startsWith('strip')
  const filename = number === 'introduction' ? 'introduction-loop' : number === 'modscrap' ? 'modscrap' : isScene ? `camera-${number}` : number === 'strip-3' ? 'gameplay-strip-3-four-blocks' : number === 'strip-2' ? 'gameplay-strip-2-four-blocks' : number === 'strip' ? 'gameplay-strip-four-blocks' : number === 3 ? 'loop-3-trimmed' : `loop-${number}`
  const aspectRatio = number === 'introduction' ? '756 / 491' : isScene ? '28 / 17' : isStrip ? '112 / 17' : undefined
  const base = `${window.portfolioAssetBase || ''}/media/synthbody/${filename}-web`
  useEffect(() => {
    const element = video.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    element.muted = true
    element.defaultMuted = true
    let visible = false
    const sync = () => {
      if (visible && !preference.matches && !document.hidden) element.play().catch(() => {})
      else element.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }, { threshold: 0, rootMargin: '150px 0px' })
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
  const preview = <video ref={video} style={aspectRatio ? { aspectRatio } : undefined} src={`${base}.mp4`} poster={`${base}.jpg`} muted loop playsInline preload="metadata" aria-label={`SYNTHBODY.EXE gameplay loop ${number}`} />
  if (isScene || isStrip) return <div className={`synthbody-loop${isScene ? ' synthbody-camera-scene' : ' synthbody-strip'}`}>{preview}</div>
  return (
    <MediaZoom src={`${base}.mp4`} poster={`${base}.jpg`} type="video" description={`SYNTHBODY.EXE gameplay loop ${number}`} aspectRatio={aspectRatio} className="synthbody-loop">
      {preview}
    </MediaZoom>
  )
}

function StripJourney() {
  const root = useRef(null)
  const track = useRef([])
  const windowRef = useRef([])
  const travel = useRef(1)
  const approach = useRef(0)
  const [scene, setScene] = useState(0)
  useEffect(() => {
    const section = root.current
    const composition = section.querySelector('.synthbody-camera-composition')
    const rails = track.current
    const viewports = windowRef.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastTime = 0
    let current = 0
    let measured = false
    let active = 0
    let alive = true
    // Extend the same pan through arrival, the centred sticky hold, and departure.
    const target = () => Math.max(0, Math.min(1, (approach.current - section.getBoundingClientRect().top) / (travel.current + approach.current * 2)))
    const paint = (now) => {
      frame = 0
      if (!alive || preference.matches || document.hidden) return
      const sectionTop = section.getBoundingClientRect().top
      const arrivalDistance = window.innerHeight * .55
      const arrival = Math.max(0, Math.min(1, sectionTop / arrivalDistance))
      // Ease vertical velocity to zero before the native sticky hold begins.
      const arrivalOffset = sectionTop > 0 && sectionTop < arrivalDistance
        ? arrivalDistance * (arrival * arrival * (2 - arrival) - arrival)
        : 0
      composition.style.setProperty('--camera-arrival-offset', `${arrivalOffset}px`)
      const wanted = target()
      const delta = Math.min(48, lastTime ? now - lastTime : 16)
      lastTime = now
      current += (wanted - current) * (1 - Math.exp(-delta / 110))
      if (Math.abs(wanted - current) < .0001) current = wanted
      rails.forEach((rail, index) => {
        rail.style.transform = `translate3d(${-current * viewports[index].getBoundingClientRect().width * 5}px, 0, 0)`
        viewports[index].scrollLeft = 0
      })
      const next = Math.round(current * 5)
      if (next !== active) { active = next; setScene(next) }
      if (Math.abs(wanted - current) > .0001) frame = requestAnimationFrame(paint)
    }
    const schedule = () => {
      if (!frame && !preference.matches) {
        lastTime = 0
        frame = requestAnimationFrame(paint)
      }
    }
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = 0
      if (preference.matches) {
        section.classList.remove('synthbody-camera--scroll')
        section.style.removeProperty('--camera-height')
        rails.forEach(rail => { rail.style.transform = 'none' })
        composition.style.removeProperty('--camera-arrival-offset')
        return
      }
      section.classList.add('synthbody-camera--scroll')
      travel.current = window.innerHeight * 6.6
      approach.current = (window.innerHeight + viewports[0].offsetHeight) / 2
      section.style.setProperty('--camera-height', `${window.innerHeight + travel.current}px`)
      if (!measured) { current = target(); measured = true }
      schedule()
    }
    const observer = new ResizeObserver(measure)
    viewports.forEach(viewport => observer.observe(viewport))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    preference.addEventListener('change', measure)
    const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0 } else schedule() }
    document.addEventListener('visibilitychange', visibility)
    measure()
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      preference.removeEventListener('change', measure)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  const seek = (index) => {
    const destination = Math.max(0, Math.min(5, index))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      windowRef.current.forEach(viewport => viewport.scrollTo({ left: viewport.getBoundingClientRect().width * destination }))
      setScene(destination)
      return
    }
    const top = window.scrollY + root.current.getBoundingClientRect().top
    window.scrollTo({ top: top - approach.current + (travel.current + approach.current * 2) * destination / 5, behavior: 'smooth' })
  }
  return (
    <div ref={root} className="synthbody-camera">
      <div className="synthbody-camera-stage">
        <div className="synthbody-camera-composition">
          <div className="synthbody-camera-pair">
            {[0, 1].map(half => (
              <div key={half} ref={element => { windowRef.current[half] = element }} className="synthbody-camera-window" tabIndex={0} role="region"
                aria-label={`Gameplay scenes ${half * 6 + 1} to ${half * 6 + 6}. Scroll down to pan right, or use the left and right arrow keys.`}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                    event.preventDefault()
                    seek(scene + (event.key === 'ArrowRight' ? 1 : -1))
                  }
                }}
                >
                <div ref={element => { track.current[half] = element }} className="synthbody-camera-track">
                  {Array.from({ length: 6 }, (_, index) => <Loop key={index} number={`scene-${String(half * 6 + index + 1).padStart(2, '0')}`} />)}
                </div>
              </div>
            ))}
          </div>
          <nav className="synthbody-camera-navigation" aria-label="Gameplay scenes">
            <div>
              <button onClick={() => seek(scene - 1)} disabled={scene === 0} aria-label="Previous gameplay scene">←</button>
              <button onClick={() => seek(scene + 1)} disabled={scene === 5} aria-label="Next gameplay scene">→</button>
            </div>
          </nav>
        </div>
      </div>
    </div>
  )
}

export default function SynthbodyLoops({ children }) {
  return (
    <section className="synthbody-loops" aria-label="SYNTHBODY.EXE gameplay scenes">
      <div className="synthbody-introduction-loop"><Loop number="introduction" /></div>
      <StripJourney />
      {children}
      <PaleStillSequence stills={[{ number: 3 }, { number: 4 }, { number: 'modscrap' }, { number: 5 }]} labels={['DREAMSTREAM', 'EMOTIONCHIP', 'MODSCRAP', 'NEUROMARKET']} renderMedia={(item) => <Loop number={item.number} />} description="SYNTHBODY.EXE gameplay animations" />
    </section>
  )
}
