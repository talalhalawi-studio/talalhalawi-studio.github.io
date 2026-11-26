import MediaZoom from './MediaZoom'

const description = 'SYNTHBODY.EXE world narrative: an underground society of artificial memories and synthetic bodies, paired with a diagram tracing identity’s construction and collapse. The narrative ends: They die alone.'

export default function SynthbodyWorld() {
  const image = `${window.portfolioAssetBase || ''}/media/synthbody/narrative.png`
  return (
    <section className="synthbody-world" aria-labelledby="synthbody-narrative-title">
      <h2 id="synthbody-narrative-title">NARRITIVE</h2>
      <MediaZoom src={image} description={description}>
        <img src={image} alt={description} loading="lazy" />
      </MediaZoom>
    </section>
  )
}
