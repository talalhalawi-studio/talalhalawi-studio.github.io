import './ProjectIntroduction.css'

export default function ProjectIntroduction({ project }) {
  const statement = ['hidden-infrastructure', 'synthbody-exe', 'the-pale', 'buddha-animation'].includes(project.slug)
  const paragraphs = project.introduction || [project.description]
  return (
    <section className={`project-introduction${statement ? ' project-introduction--statement' : ''}`} aria-labelledby={statement ? undefined : `${project.slug}-introduction`} aria-label={statement ? `About ${project.title}` : undefined}>
      {!statement && <h2 id={`${project.slug}-introduction`}>INTRODUCTION</h2>}
      <div className="project-introduction-copy">
        {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
    </section>
  )
}
