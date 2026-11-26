import { useEffect, useRef, useState } from 'react'
import { hiddenInfrastructureChapters as chapters } from '../data/hiddenInfrastructureChapters'
import './HiddenTranscript.css'

const sections = [
  ...chapters.map((chapter, index) => ({
    title: chapter.title,
    paragraphs: index === 3 ? chapter.paragraphs.slice(0, -1) : chapter.paragraphs,
  })),
  { title: 'OUTRO', paragraphs: [chapters[3].paragraphs.at(-1)] },
]

export default function HiddenTranscript() {
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)
  const trigger = useRef(null)
  const animation = useRef(null)
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (!open) return
    const element = dialog.current
    const previousOverflow = document.body.style.overflow
    element.showModal()
    element.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'
    if (!reduced()) animation.current = element.animate(
      [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }],
      { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' },
    )
    return () => {
      animation.current?.cancel()
      animation.current = null
      element.close()
      document.body.style.overflow = previousOverflow
      trigger.current?.focus({ preventScroll: true })
    }
  }, [open])
  const openTranscript = (event) => {
    trigger.current = event.currentTarget
    setOpen(true)
  }
  const close = () => {
    if (dialog.current.classList.contains('is-closing')) return
    if (reduced()) { setOpen(false); return }
    animation.current?.cancel()
    dialog.current.classList.add('is-closing')
    animation.current = dialog.current.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }],
      { duration: 260, easing: 'ease-out', fill: 'forwards' },
    )
    animation.current.finished.then(() => { dialog.current?.classList.remove('is-closing'); setOpen(false) }).catch(() => {})
  }
  return (
    <div className="hi-transcript-access">
      <div className="hi-transcript-editorial">
        <h2 className="hi-transcript-label">NARRATIVE / TRANSCRIPT</h2>
        <div className="hi-transcript-preview">
          <button className="hi-transcript-excerpt" aria-haspopup="dialog" aria-label="Read the full Hidden Infrastructure transcript" onClick={openTranscript}>
            {chapters[0].paragraphs[0]}
          </button>
          <button className="hi-transcript-open" aria-haspopup="dialog" onClick={openTranscript}>READ FULL TRANSCRIPT <span aria-hidden="true">↗</span></button>
        </div>
      </div>
      <dialog ref={dialog} className="hi-transcript" tabIndex={-1} aria-labelledby="hi-transcript-title"
        onCancel={(event) => { event.preventDefault(); close() }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return
          const bounds = event.currentTarget.getBoundingClientRect()
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
        }}>
        {open && <>
          <header className="hi-transcript-header">
            <h2 id="hi-transcript-title">Hidden Infrastructure transcript</h2>
            <button onClick={close} aria-label="Close transcript">EXIT <span aria-hidden="true">×</span></button>
          </header>
          <div className="hi-transcript-body" tabIndex={0} role="region" aria-label="Full narrative transcript">
            {sections.map((section, sectionIndex) => (
              <section key={section.title} aria-label={section.title.toLowerCase()}>
                {section.paragraphs.map((paragraph, i) => <p key={i}>{sectionIndex === 0 && i === 0 ? '“' : ''}{paragraph}{sectionIndex === sections.length - 1 && i === section.paragraphs.length - 1 ? '”' : ''}</p>)}
              </section>
            ))}
          </div>
        </>}
      </dialog>
    </div>
  )
}
