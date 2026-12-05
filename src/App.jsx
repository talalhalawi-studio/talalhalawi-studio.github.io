import { useEffect } from 'react'
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Layout } from './components/Layout'
import Media from './components/Media'
import ProjectCovers, { CoverVideo } from './components/ProjectCovers'
import { contact, projects } from './data/projects'
import { practice } from './data/practice'
import HiddenInfrastructure from './components/HiddenInfrastructure'
import ThePale from './components/ThePale'
import CinematicProject from './components/CinematicProject'
import BuddhaArchive from './components/BuddhaArchive'
import ProjectIntroduction from './components/ProjectIntroduction'
import ProjectOverlap from './components/ProjectOverlap'
import PracticeStatement from './components/PracticeStatement'
import LabArchive from './components/LabArchive'
import NextProject from './components/NextProject'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function SectionHeading({ number, title, note }) {
  return <div className="section-heading"><span className="eyebrow"><span className="red">[{number}]</span> {title}</span>{note && <span className="section-note">{note}</span>}</div>
}

function Home() {
  return (
    <>
      <div className="home-opening">
      <section className="hero">
        <div className="avatar-stage"><CoverVideo playbackControl className="hero-background-image" src="/media/home/opening-high-quality.mp4" poster="/media/home/opening-latest.jpg" /></div>
        <span className="hero-panel-divider" aria-hidden="true" />
      </section>
      <PracticeStatement />
      </div>
      <section className="work-section" id="selected-work">
        <div className="section-title-row"><h2>SELECTED WORKS</h2><span className="work-count">PROJECTS<br />( 01 — {String(projects.length).padStart(2, '0')} )</span></div>
        <ProjectCovers projects={projects} />
      </section>
    </>
  )
}

function Work() {
  return <section className="page-section selected-work-page"><div className="page-heading"><h1>SELECTED WORKS</h1></div><ProjectCovers projects={projects} /></section>
}

function Project() {
  const { slug } = useParams()
  const index = projects.findIndex((project) => project.slug === slug)
  const project = projects[index]
  if (!project) return <NotFound />
  const next = projects[(index + 1) % projects.length]
  if (slug === 'synthbody-exe') return <CinematicProject project={project} next={next} videoId="1247335928" tags="2D GAME / INTERACTIVE FIGMA PROTOTYPE" />
  if (slug === 'buddha-animation') return <CinematicProject project={project} next={next} videoId="1250336832" tags="CGI / ANIMATION"><BuddhaArchive /></CinematicProject>
  if (slug === 'the-pale') return <ThePale project={project} next={next} />
  if (slug === 'hidden-infrastructure') return <HiddenInfrastructure project={project} next={next} />
  return (
    <article className="case-study">
      <div className="case-heading">
        <div className="case-topline"><Link to="/work">← ALL PROJECTS</Link><span>PROJECT / {project.number} — {String(projects.length).padStart(2, '0')}</span></div>
        <p className="eyebrow"><span className="red">[{project.number}]</span> {project.category}</p>
        <h1>{project.title}<span className="red">.</span></h1>
        <div className="case-intro"><p>{project.summary}</p><span>{project.year}</span></div>
      </div>
      <Media media={project.media} visual={project.visual} className="case-hero" />
      <ProjectIntroduction project={project} />
      <div className="case-body">
        <div className="case-meta"><div><span>ROLE</span><p>{project.role}</p></div><div><span>TOOLS</span><p>{project.tools.join(' / ')}</p></div><div><span>FORMAT</span><p>{project.format}</p></div></div>
        <div className="case-content">{project.sections.map((section, i) => <section className="case-text-section" key={section.heading}><span className="eyebrow">0{i + 1} / {section.heading.toUpperCase()}</span><p>{section.text}</p></section>)}
          {(project.walkthrough || project.externalLink) && <div className="case-links">{project.walkthrough && <a className="text-link" href={project.walkthrough} target="_blank" rel="noreferrer">FULL WALKTHROUGH ↗</a>}{project.externalLink && <a className="text-link" href={project.externalLink} target="_blank" rel="noreferrer">VISIT PROJECT ↗</a>}</div>}
        </div>
      </div>
      <NextProject project={next} />
    </article>
  )
}

function Lab() {
  return (
    <section className="page-section lab-page">
      <header className="secondary-heading">
        <div className="lab-heading-top secondary-kicker"><span>EXPERIMENTS / STUDIES</span><span>AN ONGOING COLLECTION</span></div>
        <h1>LAB</h1>
      </header>
      <LabArchive />
    </section>
  )
}

function About() {
  return (
    <article className="hi-page about-page about-editorial about-project-page" aria-labelledby="about-name">
      <ProjectOverlap opening={(
        <section className="hi-trailer about-opening" aria-labelledby="about-name">
          <h1 id="about-name">TALAL HALAWI</h1>
          <figure className="hi-film about-portrait">
            <img src={`${window.portfolioAssetBase || ''}/media/about/talal-halawi.jpg`} alt="Talal Halawi" width="1600" height="1064" decoding="async" />
          </figure>
        </section>
      )}>
        <div className="about-overlap-content">
          <div className="project-introduction--statement about-main-statement">
            <div className="project-introduction-copy">
              {[practice.about.introduction, ...practice.about.practice].map((paragraph) => <p className="about-editorial-lead" key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
      <div className="about-editorial-body">
        <aside className="about-facts" aria-label="Profile details">
          <div><h2>EDUCATION</h2><p>Third-year student<br />Design Academy Eindhoven</p></div>
          <section className="about-skills" aria-labelledby="about-skills-heading">
            <h2 id="about-skills-heading">SKILLS</h2>
          <div className="about-skill-category"><h3>EXPERTISE</h3><p>World-building<br />3D environments &amp; CGI<br />Interactive experiences<br />Real-time technology<br />Writing &amp; storytelling<br />Graphic design<br />3D modelling<br />Animation<br />Video editing<br />Creative coding</p></div>
          <div className="about-skill-category"><h3>PROGRAMS I USE</h3><p>Unreal Engine<br />TouchDesigner<br />Blender<br />Three.js<br />p5.js<br />Figma<br />Rhino<br />AutoCAD<br />Adobe Premiere Pro<br />Adobe After Effects<br />Ableton Live<br />Adobe Photoshop<br />Visual Studio Code<br />GitHub<br />OpenAI<br />Anthropic</p></div>
          </section>
          {contact.cv && <a className="about-cv-link" href={contact.cv} download>DOWNLOAD CV</a>}
        </aside>
        <div className="about-editorial-copy">
          <section aria-labelledby="about-background-heading"><h2 id="about-background-heading">BACKGROUND</h2>{practice.about.background.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>
        </div>
      </div>
        </div>
      </ProjectOverlap>
    </article>
  )
}

function Contact() {
  return (
    <section className="page-section contact-page contact-editorial">
      <header className="secondary-heading">
        <div className="contact-heading-top secondary-kicker"><span>GET IN TOUCH</span><span>NETHERLANDS</span></div>
        <h1>CONTACT</h1>
        <p className="contact-availability">OPEN TO INTERNSHIPS, COLLABORATIONS AND CREATIVE OPPORTUNITIES.</p>
      </header>
      <div className="contact-destinations">
        <div className="contact-destination"><span>EMAIL</span><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
        <div className="contact-destination"><span>INSTAGRAM</span><a href={contact.instagram} target="_blank" rel="noreferrer">@{contact.instagramHandle}</a></div>
        {contact.linkedin && <div className="contact-destination"><span>LINKEDIN</span><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div>}
      </div>
    </section>
  )
}

function NotFound() {
  return <section className="page-section not-found"><p className="eyebrow"><span className="red">[404]</span> UNCHARTED TERRITORY</p><h1>Nothing here<br /><em>just yet.</em></h1><Link className="text-link" to="/">RETURN HOME ↗</Link></section>
}

export default function App() {
  return <><ScrollToTop /><Layout><Routes><Route path="/" element={<Home />} /><Route path="/work" element={<Work />} /><Route path="/project/:slug" element={<Project />} /><Route path="/lab" element={<Lab />} /><Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="*" element={<NotFound />} /></Routes></Layout></>
}
