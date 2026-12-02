import useViewportVideo from '../hooks/useViewportVideo'
import { useRef, useState } from 'react'
import PaleStillSequence from './PaleStillSequence'
import MediaZoom from './MediaZoom'
import { labArchive } from '../data/labArchive'
import './LabArchive.css'

const asset = (path) => `${window.portfolioAssetBase || ''}${path}`

function LabMedia({ item, prepare }) {
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  useViewportVideo(video, asset(item.src), { prepare })
  return (
    <>
    <MediaZoom src={asset(item.src)} poster={item.poster ? asset(item.poster) : undefined} type={item.type} aspectRatio="16 / 9" description={item.alt} className="lab-media-open" dialogClassName="lab-media-lightbox">
      {item.type === 'video' ? (
        <span className="lab-loop-preview">
          <img src={asset(item.poster)} alt="" aria-hidden="true" loading="lazy" decoding="async" width="1920" height="1080" />
          <video ref={video} poster={asset(item.poster)} muted loop playsInline preload="none" onPlaying={() => setPlaying(true)} style={{ opacity: playing ? 1 : 0 }} aria-label={item.alt} />
        </span>
      ) : <img src={asset(item.src)} alt={item.alt} loading="lazy" decoding="async" width="1920" height="1080" />}
    </MediaZoom>
    {item.tags?.length > 0 && <p className="lab-media-tags">{item.tags.join(' / ')}</p>}
    </>
  )
}

export default function LabArchive() {
  return <PaleStillSequence stills={labArchive} labels={labArchive.map((item) => item.label)} renderMedia={(item, playback) => <LabMedia item={item} prepare={playback.visibleNearby} />} description="Lab experiments and visual studies" />
}
