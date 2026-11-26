import { useEffect, useRef } from 'react'
import './VesselDestruction.css'

const asset = path => `${window.portfolioAssetBase || ''}/media/buddha/${path}`
const clamp = value => Math.max(0, Math.min(1, value))

export default function VesselDestruction() {
  const root = useRef(null)
  const canvas = useRef(null)
  const controller = useRef(null)
  useEffect(() => {
    const section = root.current
    const surface = canvas.current
    const context = surface.getContext('2d', { alpha: false })
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    // Decode in a detached video; only the canvas is displayed, so browsers
    // cannot place a play button over this scroll-controlled visual.
    const video = document.createElement('video')
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.preload = 'auto'
    let alive = true
    let loaded = false
    let frame = 0
    let travel = innerHeight * 1.8
    let progress = 0
    const duration = () => Math.max(0, (video.duration || 0) - 1 / 24)
    const draw = () => {
      if (!alive || video.readyState < 2) return
      context.drawImage(video, 0, 0, surface.width, surface.height)
      surface.style.opacity = '1'
    }
    const seek = () => {
      if (!loaded || preference.matches || !Number.isFinite(video.duration)) return
      const time = progress * duration()
      if (!video.seeking && Math.abs(video.currentTime - time) > 1 / 48) video.currentTime = time
      else if (!video.seeking) draw()
    }
    const seeked = () => { draw(); seek() }
    const update = () => {
      frame = 0
      progress = clamp(-section.getBoundingClientRect().top / travel)
      seek()
    }
    const schedule = () => { if (!frame && !preference.matches) frame = requestAnimationFrame(update) }
    const measure = () => {
      travel = innerHeight * 1.8
      section.classList.toggle('vessel-destruction--scroll', !preference.matches)
      section.style.height = preference.matches ? '' : `${innerHeight + travel}px`
      surface.style.opacity = preference.matches ? '0' : surface.style.opacity
      schedule()
    }
    const ready = () => { draw(); schedule() }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || loaded || preference.matches) return
      loaded = true
      video.src = asset('disintegration-scrub.mp4')
      video.load()
    }, { rootMargin: '600px 0px' })
    observer.observe(section)
    video.addEventListener('loadeddata', ready)
    video.addEventListener('seeked', seeked)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    preference.addEventListener('change', measure)
    controller.current = direction => {
      const next = clamp(progress + direction * .1)
      window.scrollTo({ top: scrollY + section.getBoundingClientRect().top + next * travel, behavior: preference.matches ? 'instant' : 'smooth' })
    }
    measure()
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      video.removeEventListener('loadeddata', ready)
      video.removeEventListener('seeked', seeked)
      video.removeAttribute('src')
      video.load()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      preference.removeEventListener('change', measure)
      controller.current = null
    }
  }, [])
  return <section ref={root} className="vessel-destruction" aria-label="Buddha disintegration controlled by scrolling">
    <div className="vessel-destruction-stage">
      <div className="vessel-destruction-artwork" tabIndex={0} role="region" aria-label="Scroll down to disintegrate the Buddha, or up to reverse. Left and right arrow keys also advance the sequence." onKeyDown={event => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        controller.current?.(event.key === 'ArrowRight' ? 1 : -1)
      }}>
        <img src={asset('study-01.jpg')} alt="Buddha sculpture before disintegration" width="1920" height="1080" loading="lazy" decoding="async" />
        <canvas ref={canvas} width="1920" height="1080" role="img" aria-label="Buddha sculpture progressively disintegrating as you scroll" />
      </div>
    </div>
  </section>
}
