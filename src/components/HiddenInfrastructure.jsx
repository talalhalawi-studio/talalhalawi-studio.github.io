import { Link } from 'react-router-dom'
import MediaZoom from './MediaZoom'
import NextProject from './NextProject'
import NarrativeArchive from './NarrativeArchive'
import ProjectOverlap from './ProjectOverlap'
import ProjectIntroduction from './ProjectIntroduction'
import './HiddenInfrastructure.css'

const asset = (name) =>
  `${window.portfolioAssetBase || ''}/media/hidden-infrastructure/${name}`

export default function HiddenInfrastructure({ project, next }) {
  return (
    <article className="hi-page hidden-infrastructure-page">
      <div className="hi-top eyebrow">
        <Link to="/work">← ALL PROJECTS</Link>
        <span>{project.number} / HIDDEN INFRASTRUCTURE</span>
      </div>
      <header className="hi-opening">
        <h1>
          Hidden<span>Infrastructure</span>
        </h1>
        <p className="hi-project-formats">INTERACTIVE WEBSITE / REAL-TIME 3D ENVIRONMENTS / NARRATIVE VOICE-OVER</p>
      </header>

      <ProjectOverlap opening={(
      <section className="hi-trailer" aria-labelledby="hi-trailer-title">
        <h2 id="hi-trailer-title">TRAILER</h2>
        <div className="hi-film hi-film--vimeo">
          <iframe
            src="https://player.vimeo.com/video/1246916509?autoplay=0&dnt=1&title=0&byline=0&portrait=0"
            title="Hidden Infrastructure — Talal Halawi — Trailer"
            loading="lazy"
            allow="fullscreen; picture-in-picture; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <a
          className="hi-vimeo-link eyebrow"
          href="https://vimeo.com/1246916509"
          target="_blank"
          rel="noreferrer"
        >
          WATCH ON VIMEO ↗
        </a>
      </section>

      )}>
        <ProjectIntroduction project={project} />
        <NarrativeArchive />
      </ProjectOverlap>

      <section className="hi-installation" aria-labelledby="hi-installation-title">
        <h2 id="hi-installation-title">INSTALLATION</h2>
        <div className="hi-installation-pair">
          <figure className="hi-installation-primary">
            <MediaZoom src={asset('installation-1.jpg')} description="Hidden Infrastructure installation render, first view" className="hi-render-zoom" dialogClassName="hi-render-lightbox">
            <img
              src={asset('installation-1.jpg')}
              alt="Hidden Infrastructure installation render, first view"
              loading="lazy"
            />
            </MediaZoom>
          </figure>
          <figure className="hi-installation-secondary">
            <MediaZoom src={asset('installation-2.jpg')} description="Hidden Infrastructure installation render, second view" className="hi-render-zoom" dialogClassName="hi-render-lightbox">
            <img
              src={asset('installation-2.jpg')}
              alt="Hidden Infrastructure installation render, second view"
              loading="lazy"
            />
            </MediaZoom>
          </figure>
          <p className="hi-installation-shared-caption eyebrow">
            RENDER CONCEPT
          </p>
        </div>
      </section>
      <div className="project-next-area"><NextProject project={next} /></div>
    </article>
  )
}
