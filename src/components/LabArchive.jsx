import { useEffect, useRef, useState } from 'react'
import PaleStillSequence from './PaleStillSequence'
import MediaZoom from './MediaZoom'
import { labArchive } from '../data/labArchive'
import './LabArchive.css'

const asset = (path) => `${window.portfolioAssetBase || ''}${path}`

function LabMedia({ item }) {
  const video = useRef(null)
  const [load, setLoad] = useState(false)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const element = video.current
    if (!element) return
    element.muted = true
    element.defaultMuted = true
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const sync = () => {
      if (visible && !preference.matches && !document.hidden) element.play().catch(() => {})
      else element.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) setLoad(true)
      sync()
    }, { threshold: .01 })
    observer.observe(element)
    element.addEventListener('loadeddata', sync)
    element.addEventListener('canplay', sync)
    preference.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      element.removeEventListener('loadeddata', sync)
      element.removeEventListener('canplay', sync)
      preference.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      element.pause()
    }
  }, [load])
  return (
    <>
    <MediaZoom src={asset(item.src)} poster={item.poster ? asset(item.poster) : undefined} type={item.type} aspectRatio="16 / 9" description={item.alt} className="lab-media-open" dialogClassName="lab-media-lightbox">
      {item.type === 'video' ? (
        <span className="lab-loop-preview">
          <img src={asset(item.poster)} alt="" aria-hidden="true" loading="lazy" decoding="async" width="1920" height="1080" />
          <video ref={video} src={load ? asset(item.src) : undefined} poster={asset(item.poster)} muted loop playsInline preload={load ? 'auto' : 'none'} onPlaying={() => setPlaying(true)} style={{ opacity: playing ? 1 : 0 }} aria-label={item.alt} />
        </span>
      ) : <img src={asset(item.src)} alt={item.alt} loading="lazy" decoding="async" width="1920" height="1080" />}
    </MediaZoom>
    {item.tags?.length > 0 && <p className="lab-media-tags">{item.tags.join(' / ')}</p>}
    </>
  )
}

export default function LabArchive() {
  return <PaleStillSequence stills={labArchive} labels={labArchive.map((item) => item.label)} renderMedia={(item) => <LabMedia item={item} />} description="Lab experiments and visual studies" />
}
