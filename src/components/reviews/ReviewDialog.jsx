import { useRef, useState } from 'react'

export default function ReviewDialog({ dialog, onSaved, checkout }) {
  const [rating, setRating] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const submissionId = useRef(null)

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const form = event.currentTarget
    const fields = new FormData(form)
    setSaving(true)
    setError('')
    try {
      submissionId.current ??= crypto.randomUUID()
      const response = await fetch('/api/reviews', {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: submissionId.current,
          name: fields.get('name'),
          comment: fields.get('comment'),
          rating,
        }),
      })
      if (!response.ok) throw new Error('Review could not be saved')
      onSaved(await response.json())
      submissionId.current = null
      form.reset()
      setRating(0)
      dialog.current.close()
    } catch {
      setError('Your review could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog className="review-dialog" ref={dialog} aria-labelledby="review-dialog-title"
      onCancel={(event) => { if (saving) event.preventDefault() }}>
      <form onSubmit={submit}>
        <h2 id="review-dialog-title">Review Spark Lab</h2>
        {checkout && <p>Leave an optional review about your experience so far before continuing to WhatsApp.</p>}
        <p>Your name and review will appear publicly.</p>
        <fieldset>
          <legend>Rating</legend>
          <div className="review-rating-input">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value}>
                <input type="radio" name="rating" value={value} required
                  checked={rating === value} onChange={() => setRating(value)}
                  aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`} />
                <span aria-hidden="true">{value <= rating ? '★' : '☆'}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label>Display name <input name="name" maxLength={60} required /></label>
        <label>Your review <textarea name="comment" rows={4} maxLength={1000} required /></label>
        {error && <p role="alert">{error}</p>}
        <div className="review-actions">
          {checkout && (
            <a className="btn btn-outline" href={checkout.url} target="_blank"
              rel="noopener noreferrer" data-review-continue onClick={(event) => {
                if (saving) { event.preventDefault(); return }
                checkout.onContinue?.()
                dialog.current.close()
              }}>
              Skip and continue to WhatsApp
            </a>
          )}
          <button className="btn btn-secondary" disabled={saving}>{saving ? 'Saving…' : 'Submit review'}</button>
          <button type="button" className="btn btn-outline" disabled={saving} onClick={() => dialog.current.close()}>Close</button>
        </div>
      </form>
    </dialog>
  )
}
