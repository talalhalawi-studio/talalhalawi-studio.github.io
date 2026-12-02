import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export function CoverVideo({ src, poster, className = '', playbackControl = false }) {
  const ref = useRef(null)
  const [backgroundPlaying, setBackgroundPlaying] = useState(false)
  const base = window.portfolioAssetBase || ''
  const publishedSrc = import.meta.env.VITE_COVER_VERSION
    ? src.replace(/\.mp4$/, `.${import.meta.env.VITE_COVER_VERSION}.mp4`)
    : src
  const videoSrc = `${base}${publishedSrc}`
  useLayoutEffect(() => {
    const video = ref.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    video.muted = true
    video.defaultMuted = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.controls = false
    video.disablePictureInPicture = true
    video.autoplay = !preference.matches
    // Safari must see a muted inline video before resource selection starts.
    // Keep it rendered from the first frame; don't gate visibility on playing.
    const initialBounds = video.getBoundingClientRect()
    let visible = initialBounds.bottom > 0 && initialBounds.top < window.innerHeight
    const loadSource = () => {
      if (preference.matches) return
      if (video.getAttribute('src') === videoSrc) return
      video.preload = 'auto'
      video.setAttribute('src', videoSrc)
      video.load()
    }
    if (playbackControl || visible) loadSource()
    let disposed = false
    let recoveryFrame = 0
    let playRequest = null
    let retryTimer = 0
    let retryCount = 0
    // Opt-in diagnostic view; absent from the normal portfolio experience.
    const diagnostic = playbackControl && new URLSearchParams(location.search).has('autoplay-check')
      ? document.createElement('pre') : null
    let playbackFailure = ''
    const report = (status) => {
      if (!diagnostic || disposed) return
      diagnostic.textContent = `AUTOPLAY CHECK\n${status}\n${playbackFailure}\nPaused: ${video.paused} / Ready: ${video.readyState}\nMuted: ${video.muted} / Inline: ${video.playsInline}\nReduced motion: ${preference.matches}\nPage visible: ${!document.hidden}`
    }
    if (diagnostic) {
      diagnostic.style.cssText = 'position:fixed;z-index:2147483647;bottom:20px;left:20px;padding:16px;background:#fff;color:#111;font:12px/1.6 monospace;pointer-events:none;white-space:pre-wrap;max-width:90vw'
      document.body.append(diagnostic)
    }
    const showVideo = () => { if (!disposed && playbackControl) setBackgroundPlaying(true); report('PLAYING') }
    const showPoster = () => { if (!disposed && playbackControl) setBackgroundPlaying(false) }
    const sync = () => {
      if (disposed) return
      if (visible && !preference.matches && !document.hidden) {
        loadSource()
        if (video.paused && !playRequest) {
          report('Requesting automatic playback…')
          playRequest = video.play().catch(error => {
            if (error.name !== 'AbortError') playbackFailure = `${error.name}: ${error.message}`
            report('Playback request rejected')
            // Resource readiness can interrupt Safari's initial request. Retry
            // briefly without waiting for a click; browser policy still applies.
            if (retryCount < 3 && visible && !document.hidden) {
              retryCount += 1
              clearTimeout(retryTimer)
              retryTimer = setTimeout(sync, 250 * retryCount)
            }
          }).finally(() => { playRequest = null })
        }
        else if (video.readyState >= 2) showVideo()
      } else {
        video.pause()
        report('Paused by visibility or reduced-motion preference')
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
    // Call play inside the gesture itself; scheduling it in rAF can lose
    // Safari's user activation when automatic playback has been blocked.
    const resumeFromGesture = () => {
      if (!video.paused) return
      sync()
    }
    const warmup = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadSource()
    }, { rootMargin: '400px' })
    warmup.observe(video)
    window.addEventListener('scroll', recover, { passive: true })
    window.addEventListener('pageshow', sync)
    document.addEventListener('pointerdown', resumeFromGesture, { passive: true })
    document.addEventListener('touchend', resumeFromGesture, { passive: true })
    document.addEventListener('keydown', resumeFromGesture)
    window.addEventListener('focus', sync)
    video.addEventListener('pause', recover)
    video.addEventListener('playing', showVideo)
    video.addEventListener('pause', showPoster)
    video.addEventListener('error', showPoster)
    video.addEventListener('loadeddata', sync)
    video.addEventListener('loadedmetadata', sync)
    video.addEventListener('canplay', sync)
    document.addEventListener('visibilitychange', sync)
    preference.addEventListener('change', sync)
    sync()
    return () => {
      disposed = true
      diagnostic?.remove()
      clearTimeout(retryTimer)
      cancelAnimationFrame(recoveryFrame)
      observer.disconnect()
      warmup.disconnect()
      window.removeEventListener('scroll', recover)
      window.removeEventListener('pageshow', sync)
      document.removeEventListener('pointerdown', resumeFromGesture)
      document.removeEventListener('touchend', resumeFromGesture)
      document.removeEventListener('keydown', resumeFromGesture)
      window.removeEventListener('focus', sync)
      video.removeEventListener('pause', recover)
      video.removeEventListener('playing', showVideo)
      video.removeEventListener('pause', showPoster)
      video.removeEventListener('error', showPoster)
      video.removeEventListener('loadeddata', sync)
      video.removeEventListener('loadedmetadata', sync)
      video.removeEventListener('canplay', sync)
      document.removeEventListener('visibilitychange', sync)
      preference.removeEventListener('change', sync)
      video.pause()
    }
  }, [videoSrc, playbackControl])
  return <>
    <video ref={ref} className={`cover-background-video ${className}`} controlsList="nodownload nofullscreen noremoteplayback" disableRemotePlayback tabIndex={-1} poster={`${base}${poster}`} autoPlay={!window.matchMedia('(prefers-reduced-motion: reduce)').matches} muted loop playsInline controls={false} disablePictureInPicture preload={playbackControl ? 'auto' : 'none'} aria-hidden="true" />
    {playbackControl && !backgroundPlaying && <img className={className} src={`${base}${poster}`} alt="" aria-hidden="true" fetchPriority="high" />}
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
          <div className="project-cover-link">
            <div className="project-cover-background" aria-hidden="true">
              {project.coverVideo ? <CoverVideo src={project.coverVideo} poster={project.coverPoster} /> : project.coverImage && <img src={project.coverImage} alt="" loading="lazy" />}
            </div>
            <div className="project-cover-caption">
              {project.coverTitleImage && <Link className="pale-cover-number" to={`/project/${project.slug}`} aria-label={`View ${project.title}`}>PROJECT {['ONE', 'TWO', 'THREE', 'FOUR'][index]}<span className="pale-cover-baseline" aria-hidden="true" /></Link>}
              {project.coverTitleImage && <Link className="cover-project-view" to={`/project/${project.slug}`} aria-label={`View ${project.title}`}>VIEW PROJECT <span aria-hidden="true">↗</span></Link>}
              <div className="project-cover-heading">
                <h3 className={project.coverTitleImage ? 'project-cover-title--image' : undefined} aria-label={project.coverTitleImage ? project.title : undefined}>
                  {project.coverTitleImage ? <>
                    <span className="project-cover-title-metrics" aria-hidden="true">{project.title}</span>
                    <span className="project-cover-title-frame"><img className="project-cover-title-art" src={`${window.portfolioAssetBase || ''}${project.coverTitleImage}`} alt="" aria-hidden="true" loading="lazy" decoding="async" /></span>
                  </> : project.title}
                </h3>
                {project.coverTags && !project.coverTitleImage && <p className="project-cover-tags">{project.coverTags}</p>}
              </div>
              {!project.coverTitleImage && <div className="project-cover-controls">
                <Link className="project-cover-index" to={`/project/${project.slug}`}>PROJECT {['ONE', 'TWO', 'THREE', 'FOUR'][index] || index + 1}</Link>
                <Link className="project-cover-action" to={`/project/${project.slug}`} aria-label={`View ${project.title}`}>VIEW PROJECT <span aria-hidden="true">↗</span></Link>
              </div>}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
