import { Link } from 'react-router-dom'
import './NextProject.css'

export default function NextProject({ project }) {
  return (
    <Link className="project-next-link" to={`/project/${project.slug}`} aria-label={`Next project: ${project.title}`}>
      <span className="project-next-label">NEXT PROJECT / {project.number}</span>
      <span className="project-next-name">{project.title}</span>
      <span className="project-next-arrow" aria-hidden="true">↗</span>
    </Link>
  )
}
