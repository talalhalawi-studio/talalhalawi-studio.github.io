import { useEffect, useRef, useState } from 'react'
import MediaZoom from './MediaZoom'
import PaleStillSequence from './PaleStillSequence'
import { paleWorldStills, paleInteractionSequences, paleInstallation, paleTitleLoop } from '../data/paleArchive'
import './PaleArchive.css'

const asset = (path) => `${window.portfolioAssetBase || ''}${path}`

function InteractionPair({ sequence, paused }) {
  const root = useRef(null)
  const gameplay = useRef(null)
  const system = useRef(null)
  const [load, setLoad] = useState(false)
  useEffect(() => {
    const videos = [gameplay.current, system.current].filter(Boolean)
    let visible = false
    let alive = true
    const stop = () => videos.forEach((video) => video.pause())
    const play = () => {
      if (!alive || !visible || paused || document.hidden || videos.some((video) => video.readyState < 3)) return
      if (videos.length === 2 && Math.abs(videos[0].currentTime - videos[1].currentTime) > .12) videos[1].currentTime = videos[0].currentTime
      videos.forEach((video) => video.play().catch(() => {}))
    }
    const restart = () => {
      stop()
      videos.forEach((video) => { video.currentTime = 0 })
      play()
    }
    const align = () => {
      if (videos.length === 2 && !videos[0].paused && Math.abs(videos[0].currentTime - videos[1].currentTime) > .12) videos[1].currentTime = videos[0].currentTime
    }
    const visibility = () => { if (document.hidden) stop(); else play() }
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setLoad(true); preload.disconnect() }
    }, { rootMargin: '250px' })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .1
      if (visible) play(); else stop()
    }, { threshold: [0, .1] })
    preload.observe(root.current)
    observer.observe(root.current)
    videos.forEach((video) => {
      video.addEventListener('canplay', play)
      video.addEventListener('ended', restart)
      video.addEventListener('waiting', stop)
    })
    gameplay.current?.addEventListener('timeupdate', align)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      alive = false
      preload.disconnect()
      observer.disconnect()
      videos.forEach((video) => {
        video.removeEventListener('canplay', play)
        video.removeEventListener('ended', restart)
        video.removeEventListener('waiting', stop)
      })
      gameplay.current?.removeEventListener('timeupdate', align)
      document.removeEventListener('visibilitychange', visibility)
      stop()
    }
  }, [paused, load])
  const fields = sequence.system ? [
    { ref: gameplay, src: sequence.gameplay, poster: sequence.gameplayPoster, label: 'GAMEPLAY', className: 'pale-pair-game' },
    { ref: system, src: sequence.system, poster: sequence.systemPoster, label: 'BEHAVIOURAL DATA', className: 'pale-pair-system' },
  ] : [{ ref: gameplay, src: sequence.gameplay, poster: sequence.gameplayPoster, label: 'INSTALLATION', className: 'pale-pair-game' }]
  return (
    <div className={`pale-interaction-pair${sequence.system ? '' : ' pale-interaction-pair--single'}`} ref={root}>
      {fields.map((field) => (
        <figure className={field.className} key={field.label}>
          <video ref={field.ref} src={load ? asset(field.src) : undefined} poster={field.poster ? asset(field.poster) : undefined} muted playsInline preload={load ? 'auto' : 'none'} aria-label={`${field.label.toLowerCase()} ${sequence.id || ''}`} />
        </figure>
      ))}
    </div>
  )
}

export function PaleLoop({ paused, zoomable = true, media = paleTitleLoop, description = 'The Pale animated title', className = 'pale-title-loop', dialogClassName = 'pale-still-lightbox pale-title-lightbox' }) {
  const video = useRef(null)
  const [hasFrame, setHasFrame] = useState(false)
  useEffect(() => {
    const element = video.current
    element.muted = true
    element.defaultMuted = true
    let visible = false
    const sync = () => {
      if (visible && !paused && !document.hidden) element.play().catch(() => {})
      else element.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }, { threshold: .05 })
    observer.observe(element)
    element.addEventListener('loadeddata', sync)
    element.addEventListener('canplay', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      element.removeEventListener('loadeddata', sync)
      element.removeEventListener('canplay', sync)
      document.removeEventListener('visibilitychange', sync)
      element.pause()
    }
  }, [paused])
  const Wrapper = zoomable ? MediaZoom : 'div'
  const wrapperProps = zoomable ? { src: asset(media.src), poster: asset(media.poster), type: 'video', aspectRatio: media.aspectRatio || '16 / 9', description, className: 'pale-still-open', dialogClassName } : { className: 'pale-loop-static' }
  return (
    <section className={className} aria-label={description}>
      <Wrapper {...wrapperProps}>
        <span className="pale-loop-preview" style={{ aspectRatio: media.aspectRatio || '16 / 9' }}>
          <img src={asset(media.poster)} alt="" aria-hidden="true" decoding="async" />
          <video ref={video} style={{ opacity: hasFrame ? 1 : 0 }} src={asset(media.src)} poster={asset(media.poster)} muted loop playsInline autoPlay={!paused} preload="metadata" onPlaying={() => setHasFrame(true)} aria-label={description} />
        </span>
      </Wrapper>
    </section>
  )
}

export default function PaleArchive() {
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = (event) => { if (event.matches) setPaused(true) }
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  return (
    <div className="pale-archive">
      <PaleLoop paused={paused} />
      <section className="pale-parallel" aria-labelledby="pale-parallel-title">
        <div className="pale-parallel-editorial">
          <header className="pale-parallel-heading">
            <span className="pale-system-label">01 / BEHAVIOURAL CAPTURE</span>
            <h2 id="pale-parallel-title">GAMEPLAY / PARALLEL SYSTEM</h2>
          </header>
          <div className="pale-parallel-copy">
            <div className="pale-parallel-concept">
              <p>Running alongside the game, a parallel system visualises player behaviour, including navigation choices, object collection, machine interactions, problem-solving time and responses to prompts.</p>
              <p>These actions are translated into data points within an expanding network, gradually constructing a behavioural profile of the player.</p>
            </div>
            <div className="pale-parallel-connection">
              <p>Unreal Engine and TouchDesigner are connected through OSC (Open Sound Control), enabling communication between the game and its visualisation system.</p>
              <p className="pale-system-path">UNREAL ENGINE → OSC → TOUCHDESIGNER</p>
            </div>
          </div>
        </div>
        <div className="pale-sequences">
          {paleInteractionSequences.map((sequence) => <InteractionPair key={sequence.id} sequence={sequence} paused={paused} />)}
        </div>
      </section>
      <PaleStillSequence stills={paleWorldStills} labels={['MACHINE 01', 'MACHINE 02', 'MACHINE 03']} />
      {paleInstallation && <section className="pale-installation-documentation" aria-labelledby="pale-installation-title">
        <h2 id="pale-installation-title">INSTALLATION</h2>
        <PaleLoop media={paleInstallation} paused={paused} description="The Pale installation documentation" className="pale-installation-loop" dialogClassName="pale-still-lightbox pale-installation-lightbox" />
      </section>}
    </div>
  )
}
