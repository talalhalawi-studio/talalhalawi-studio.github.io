import { useEffect, useRef, useState } from 'react'
import MediaZoom from './MediaZoom'

const asset = path => `${window.portfolioAssetBase || ''}${path}`

export default function VesselLoop({ media, paused, playbackActive = true, prepare = true, description, className = 'pale-title-loop', zoomable = true, openDuration, dialogClassName = 'pale-still-lightbox pale-title-lightbox' }) {
  const root = useRef(null)
  const video = useRef(null)
  const options = useRef({ paused, playbackActive, prepare })
  const refresh = useRef(null)
  const [hasFrame, setHasFrame] = useState(false)

  useEffect(() => {
    const element = video.current
    let near = false
    let visible = false
    let loaded = false
    let requested = false
    let alive = true
    let intent = 0
    let releaseTimer = 0
    element.muted = true
    element.defaultMuted = true
    element.controls = false
    element.setAttribute('webkit-playsinline', '')
    const sync = () => {
      const current = options.current
      // Only the actual sequence items can preload. Repeated visual copies
      // retain their posters and never create additional decoder streams.
      if (near && current.prepare && !current.paused && !loaded) {
        loaded = true
        element.preload = 'metadata'
        element.src = asset(media.src)
        element.load()
      }
      clearTimeout(releaseTimer)
      if (loaded && (!near || !current.prepare || current.paused)) {
        // Release decoded surfaces and buffered data after the media leaves
        // the preload window; a short grace period avoids scroll-edge churn.
        releaseTimer = setTimeout(() => {
          loaded = false
          requested = false
          intent++
          element.pause()
          element.removeAttribute('src')
          element.load()
          if (alive) setHasFrame(false)
        }, 900)
      }
      const shouldPlay = loaded && visible && current.playbackActive && !current.paused && !document.hidden
      if (!shouldPlay) {
        intent++
        requested = false
        if (!element.paused) element.pause()
        return
      }
      if (requested) return
      element.preload = 'auto'
      requested = true
      const attempt = ++intent
      element.play().catch(() => {
        if (alive && attempt === intent) requested = false
      })
    }
    refresh.current = sync
    const preloadObserver = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; sync() }, { rootMargin: '500px 0px', threshold: 0 })
    const playbackObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && entry.intersectionRatio > .01; sync() }, { threshold: [0, .01] })
    preloadObserver.observe(root.current)
    playbackObserver.observe(root.current)
    element.addEventListener('loadeddata', sync)
    element.addEventListener('canplay', sync)
    document.addEventListener('visibilitychange', sync)
    // Retry only after a trusted gesture if a browser has blocked muted autoplay.
    document.addEventListener('pointerdown', sync, { passive: true })
    return () => {
      alive = false
      intent++
      clearTimeout(releaseTimer)
      refresh.current = null
      preloadObserver.disconnect()
      playbackObserver.disconnect()
      element.removeEventListener('loadeddata', sync)
      element.removeEventListener('canplay', sync)
      document.removeEventListener('visibilitychange', sync)
      document.removeEventListener('pointerdown', sync)
      element.pause()
      element.removeAttribute('src')
      element.load()
    }
  }, [media.src])

  useEffect(() => {
    options.current = { paused, playbackActive, prepare }
    refresh.current?.()
  }, [paused, playbackActive, prepare])

  const preview = <span className="pale-loop-preview" style={{ aspectRatio: '16 / 9' }}>
    <img src={asset(media.poster)} alt="" aria-hidden="true" width="1920" height="1080" loading="lazy" decoding="async" />
    <video ref={video} className="vessel-loop-video" style={{ opacity: hasFrame && !paused ? 1 : 0 }} poster={asset(media.poster)} muted loop playsInline controls={false} disablePictureInPicture disableRemotePlayback controlsList="nodownload nofullscreen noremoteplayback" preload="none" width="1920" height="1080" aria-label={description} onPlaying={() => setHasFrame(true)} />
  </span>
  return <div ref={root} className={className}>
    {zoomable ? <MediaZoom openDuration={openDuration} src={asset(media.src)} poster={asset(media.poster)} type="video" aspectRatio="16 / 9" description={description} className="pale-still-open" dialogClassName={`${dialogClassName} vessel-loop-dialog`}>{preview}</MediaZoom> : preview}
  </div>
}
