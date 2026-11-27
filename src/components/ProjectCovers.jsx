import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export function CoverVideo({ src, poster, className = '', playbackControl = false }) {
  const ref = useRef(null)
  const manualPlayback = useRef(false)
  const [needsPlay, setNeedsPlay] = useState(false)
  useEffect(() => {
    const video = ref.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    video.muted = true
    video.defaultMuted = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.autoplay = !preference.matches
    let visible = false
    let disposed = false
    let recoveryFrame = 0
    const sync = () => {
      if (disposed) return
      if (visible && (!preference.matches || manualPlayback.current) && !document.hidden) {
        if (video.paused) video.play().then(() => { if (!disposed) setNeedsPlay(false) }).catch(error => { if (!disposed && error.name !== 'AbortError') setNeedsPlay(true) })
      } else {
        video.pause()
        if (visible && preference.matches && playbackControl) setNeedsPlay(true)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }, { threshold: 0.01 })
    observer.observe(video)
    const recover = () => {
      if (recoveryFrame || !video.paused) return
      recoveryFrame = requestAnimationFrame(() => { recoveryFrame = 0; sync() })
    }
    const warmup = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.preload = 'auto'
    }, { rootMargin: '400px' })
    warmup.observe(video)
    window.addEventListener('scroll', recover, { passive: true })
    window.addEventListener('pageshow', sync)
    document.addEventListener('pointerdown', recover, { passive: true })
    document.addEventListener('keydown', recover)
    video.addEventListener('pause', recover)
    video.addEventListener('loadeddata', sync)
    video.addEventListener('canplay', sync)
    document.addEventListener('visibilitychange', sync)
    preference.addEventListener('change', sync)
    return () => {
      disposed = true
      cancelAnimationFrame(recoveryFrame)
      observer.disconnect()
      warmup.disconnect()
      window.removeEventListener('scroll', recover)
      window.removeEventListener('pageshow', sync)
      document.removeEventListener('pointerdown', recover)
      document.removeEventListener('keydown', recover)
      video.removeEventListener('pause', recover)
      video.removeEventListener('loadeddata', sync)
      video.removeEventListener('canplay', sync)
      document.removeEventListener('visibilitychange', sync)
      preference.removeEventListener('change', sync)
      video.pause()
    }
  }, [src, playbackControl])
  const base = window.portfolioAssetBase || ''
  const publishedSrc = import.meta.env.VITE_COVER_VERSION
    ? src.replace(/\.mp4$/, `.${import.meta.env.VITE_COVER_VERSION}.mp4`)
    : src
  return <>
    <video ref={ref} className={className} src={`${base}${publishedSrc}`} poster={`${base}${poster}`} autoPlay={!window.matchMedia('(prefers-reduced-motion: reduce)').matches} muted loop playsInline preload={playbackControl ? 'auto' : 'metadata'} aria-hidden="true" />
    {playbackControl && needsPlay && <button className="hero-play-background" onClick={() => {
      manualPlayback.current = true
      ref.current.muted = true
      ref.current.play().then(() => setNeedsPlay(false)).catch(() => setNeedsPlay(true))
    }}>PLAY BACKGROUND</button>}
  </>
}

export default function ProjectCovers({ projects }) {
  const covers = useRef(null)
  useEffect(() => {
    const page = document.documentElement
    let frame = 0
    const update = () => {
      frame = 0
      const bounds = covers.current.getBoundingClientRect()
      page.classList.toggle('project-snap-active', bounds.top <= 1 && bounds.bottom >= window.innerHeight - 1)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    page.classList.add('project-snap-enabled')
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    update()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      page.classList.remove('project-snap-enabled', 'project-snap-active')
    }
  }, [])

  useEffect(() => {
    const artCovers = [...covers.current.querySelectorAll('.project-cover--art')]
    const cleanups = artCovers.map(cover => {
    const number = cover?.querySelector('.pale-cover-number')
    const baseline = cover?.querySelector('.pale-cover-baseline')
    const heading = cover?.querySelector('h3.project-cover-title--image')
    if (!number || !baseline || !heading) return
    const context = document.createElement('canvas').getContext('2d')
    let alive = true
    const align = () => {
      if (!alive) return
      const font = getComputedStyle(number)
      context.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`
      const metrics = context.measureText(number.textContent)
      const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
      const top = baseline.getBoundingClientRect().top - metrics.actualBoundingBoxAscent - heading.getBoundingClientRect().top
      cover.style.setProperty('--pale-letter-height', `${height}px`)
      cover.style.setProperty('--pale-letter-top', `${top}px`)

    }
    const observer = new ResizeObserver(align)
    observer.observe(number)
    window.addEventListener('resize', align)
    document.fonts.ready.then(align)
    align()
    return () => { alive = false; observer.disconnect(); window.removeEventListener('resize', align) }
    })
    return () => cleanups.forEach(cleanup => cleanup?.())
  }, [projects])

  return (
    <div className="project-covers" ref={covers}>
      {projects.map((project, index) => (
        <article className={`project-cover project-cover--${project.visual}${project.coverTitleImage ? ' project-cover--art' : ''}`} key={project.slug}>
          <Link className="project-cover-link" to={`/project/${project.slug}`} aria-label={`View ${project.title}`}>
            <div className="project-cover-background" aria-hidden="true">
              {project.coverVideo ? <CoverVideo src={project.coverVideo} poster={project.coverPoster} /> : project.coverImage && <img src={project.coverImage} alt="" loading="lazy" />}
            </div>
            <div className="project-cover-caption">
              {project.coverTitleImage && <span className="pale-cover-number">PROJECT {['ONE', 'TWO', 'THREE', 'FOUR'][index]}<span className="pale-cover-baseline" aria-hidden="true" /></span>}
              {project.coverTitleImage && <span className="cover-project-view">VIEW PROJECT <span aria-hidden="true">↗</span></span>}
              <div className="project-cover-heading">
                <h3 className={project.coverTitleImage ? 'project-cover-title--image' : undefined} aria-label={project.coverTitleImage ? project.title : undefined}>
                  {project.coverTitleImage ? <>
                    <span className="project-cover-title-metrics" aria-hidden="true">{project.title}</span>
                    <span className="project-cover-title-frame"><img className="project-cover-title-art" src={`${window.portfolioAssetBase || ''}${project.coverTitleImage}`} alt="" aria-hidden="true" loading="eager" decoding="async" /></span>
                  </> : project.title}
                </h3>
                {project.coverTags && !project.coverTitleImage && <p className="project-cover-tags">{project.coverTags}</p>}
              </div>
              {!project.coverTitleImage && <div className="project-cover-controls">
                <p className="project-cover-index">PROJECT {['ONE', 'TWO', 'THREE', 'FOUR'][index] || index + 1}</p>
                <span className="project-cover-action">VIEW PROJECT <span aria-hidden="true">↗</span></span>
              </div>}
            </div>
          </Link>
        </article>
      ))}
    </div>
  )
}
