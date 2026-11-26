import { Link } from 'react-router-dom'
import Media from './Media'

export default function ProjectList({ projects, variant = 'default' }) {
  return (
    <div className={`project-list${variant === 'editorial' ? ' project-list--editorial' : ''}`}>
      {projects.map((project, index) => (
        <article className={`project-item ${index % 2 ? 'project-item--right' : ''}`} key={project.slug}>
          <Link className="project-image-link" to={`/project/${project.slug}`} aria-label={`View ${project.title}`}>
            <Media media={project.media} visual={project.visual} />
            <span className="image-arrow" aria-hidden="true">↗</span>
          </Link>
          <div className="project-info">
            <div className="project-index">({project.number})</div>
            <div><Link to={`/project/${project.slug}`} className="project-title">{project.title}</Link><p>{project.summary}</p></div>
            <span className="project-category">{project.category}</span>
          </div>
        </article>
      ))}
    </div>
  )
}
