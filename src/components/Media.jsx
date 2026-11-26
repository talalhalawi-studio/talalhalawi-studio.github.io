export default function Media({ media, visual = 'pale', label = 'PROJECT MEDIA COMING SOON', className = '' }) {
  return (
    <div className={`media media--${visual} ${className}`}>
      {media?.type === 'image' ? (
        <img src={media.src} alt={media.alt || ''} loading="lazy" />
      ) : media?.type === 'video' ? (
        <video src={media.src} aria-label={media.alt || label} controls playsInline preload="metadata" />
      ) : (
        <>
          <div className="media-art" aria-hidden="true"><span /><span /><span /></div>
          <span className="media-label"><span className="status-dot" /> {label}</span>
        </>
      )}
      <span className="media-cross media-cross--top" aria-hidden="true">+</span>
      <span className="media-cross media-cross--bottom" aria-hidden="true">+</span>
    </div>
  )
}
