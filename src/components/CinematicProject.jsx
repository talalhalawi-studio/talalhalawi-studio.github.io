import { Link } from 'react-router-dom'
import NextProject from './NextProject'
import ProjectOverlap from './ProjectOverlap'
import ProjectIntroduction from './ProjectIntroduction'
import SynthbodyLoops from './SynthbodyLoops'
import SynthbodyWorld from './SynthbodyWorld'
import './HiddenInfrastructure.css'
import './ThePale.css'

export default function CinematicProject({ project, next, videoId, tags, children }) {
  const documentation = (
    <section className={`pale-documentation${project.slug === 'synthbody-exe' ? ' pale-documentation--synth' : ''}`} aria-label="Project documentation">
          {!['synthbody-exe', 'the-pale', 'buddha-animation'].includes(project.slug) && <>
          <div className="pale-tools eyebrow">{project.tools.join(' / ').toUpperCase()}</div>
          {project.sections.map((section) => (
            <section className="pale-text-section" key={section.heading}>
              <h3>{section.heading.toUpperCase()}</h3>
              <p>{section.text}</p>
            </section>
          ))}
          </>}
          {(project.walkthrough || project.externalLink) && <div className="case-links">
            {project.walkthrough && <a href={project.walkthrough} target="_blank" rel="noreferrer">FULL WALKTHROUGH ↗</a>}
            {project.externalLink && <a href={project.externalLink} target="_blank" rel="noreferrer">VISIT PROJECT ↗</a>}
          </div>}
          <NextProject project={next} />
        </section>
  )
  return (
    <article className={`hi-page pale-page${project.slug === 'synthbody-exe' ? ' synthbody-page' : ''}`}>
      <div className="hi-top eyebrow">
        <Link to="/work">← ALL PROJECTS</Link>
        <span>{project.number} / {project.title.toUpperCase()}</span>
      </div>
      <header className="hi-opening">
        <h1>{project.title.toUpperCase()}</h1>
        <p className="hi-project-formats">{tags}</p>
      </header>
      <ProjectOverlap releaseOnArrival={project.slug === 'synthbody-exe'} opening={(
        <section className="hi-trailer" aria-labelledby="project-trailer-title">
          <h2 id="project-trailer-title">TRAILER</h2>
          <div className="hi-film hi-film--vimeo">
            {videoId ? <iframe
              src={`https://player.vimeo.com/video/${videoId}?autoplay=0&dnt=1&title=0&byline=0&portrait=0`}
              title={`${project.title} — Trailer`}
              loading="lazy"
              allow="fullscreen; picture-in-picture; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            /> : <div className="buddha-trailer-placeholder"><span>TRAILER / COMING SOON</span></div>}
          </div>
          {videoId && <a className="hi-vimeo-link eyebrow" href={`https://vimeo.com/${videoId}`} target="_blank" rel="noreferrer">WATCH ON VIMEO ↗</a>}
        </section>
      )}>
        <ProjectIntroduction project={project} />
        {children}
        {project.slug !== 'synthbody-exe' && documentation}
      </ProjectOverlap>
      {project.slug === 'synthbody-exe' && <>
        <SynthbodyLoops><SynthbodyWorld /></SynthbodyLoops>
        {documentation}
      </>}
    </article>
  )
}
