import { useState } from 'react'
import { ArrowRight, Share2, Star } from 'lucide-react'
import './ProjectCard.css'

function ProjectCard({ project, Icon, isSelected, isStarred, onSelect, onToggleStar }) {
  const [shareMessage, setShareMessage] = useState('')
  const [manualShareUrl, setManualShareUrl] = useState('')

  async function shareProject() {
    const url = new URL(window.location.pathname, window.location.origin)
    url.searchParams.set('project', project.id)
    setShareMessage('')
    setManualShareUrl('')

    if (navigator.share) {
      try {
        await navigator.share({ title: project.name, url: url.href })
        return
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(url.href)
      setShareMessage('Link copied')
    } catch {
      setManualShareUrl(url.href)
      setShareMessage('Copy the project link below')
    }
  }

  return (
    <article className={`project-card${isSelected ? ' is-selected' : ''}`}>
      <div className="project-card-heading">
        <span className="project-card-icon">
          <Icon aria-hidden="true" size={27} strokeWidth={1.6} />
        </span>
        <span className="project-difficulty">{project.difficulty}</span>
      </div>
      <h2>{project.name}</h2>
      <p>{project.description}</p>
      <div className="project-card-footer">
        <button className="project-card-action" type="button" onClick={onSelect}
          aria-label={`View Build: ${project.name}`} aria-haspopup="dialog">
          View Build
          <ArrowRight aria-hidden="true" size={17} />
        </button>
        <div className="project-card-tools">
          <button type="button" aria-label={`Star ${project.name}`} aria-pressed={isStarred} onClick={onToggleStar}>
            <Star aria-hidden="true" size={18} />
          </button>
          <button type="button" aria-label={`Share ${project.name}`} onClick={shareProject}>
            <Share2 aria-hidden="true" size={18} />
          </button>
        </div>
      </div>
      <span className="project-card-share-status" role="status">{shareMessage}</span>
      {manualShareUrl && (
        <input className="project-card-share-link" aria-label={`${project.name} share link`}
          value={manualShareUrl} readOnly onFocus={(event) => event.target.select()} />
      )}
    </article>
  )
}

export default ProjectCard
