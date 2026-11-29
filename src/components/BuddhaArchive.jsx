import { useEffect, useState } from 'react'
import PaleStillSequence from './PaleStillSequence'
import VesselLoop from './VesselLoop'
import './PaleArchive.css'
import './BuddhaArchive.css'

const title = { src: '/media/buddha/title-loop-hq.mp4', poster: '/media/buddha/title-loop.jpg' }
const clip = name => ({ src: `/media/buddha/${name}-hq.mp4`, poster: `/media/buddha/${name}.jpg` })
// Existing studies followed by the passage sequence.
const media = [
  { ...clip('study-02'), label: 'DESCENT' },
  { ...clip('study-03'), label: 'PASSAGE' },
  { ...clip('passage'), label: 'THRESHOLD' },
]

const transformation = [
  { ...clip('stillness'), label: '01 / STILLNESS' },
  { ...clip('study-04'), label: '02 / ACTIVATION' },
  { ...clip('study-01'), label: '03 / DISINTEGRATION' },
]

function SculpturalTransformation({ paused }) {
  return <section className="vessel-transformation" aria-label="Sculptural transformation">
    <div className="vessel-transformation-sequence">
      {transformation.map(item => <figure key={item.src}>
        <VesselLoop openDuration={1200} dialogClassName="pale-still-lightbox" media={item} paused={paused} description={`Vessel — ${item.label.slice(5).toLowerCase()}`} className="vessel-study-loop" />
        <figcaption>{item.label}</figcaption>
      </figure>)}
    </div>
  </section>
}

export default function BuddhaArchive() {
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setPaused(preference.matches)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  return <div className="buddha-archive">
    <VesselLoop media={title} paused={paused} description="Vessel animated title" />
    <PaleStillSequence
      optimizeUpdates
      stills={media}
      labels={media.map(item => item.label)}
      renderMedia={(item, playback) => <VesselLoop media={item} paused={paused} playbackActive={playback.active} prepare={playback.nearby} description={`Vessel — ${item.label.toLowerCase()}`} className="vessel-study-loop" dialogClassName="pale-still-lightbox" />}
      description="Vessel animation studies"
    />
    <SculpturalTransformation paused={paused} />
  </div>
}
