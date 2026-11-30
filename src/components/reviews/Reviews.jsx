import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import './Reviews.css'

function Stars({ rating }) {
  return <span className="review-stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {'★'.repeat(rating)}<span>{'★'.repeat(5 - rating)}</span>
  </span>
}

export default function Reviews({ featured = false }) {
  const { reviews, reviewStatus, openReview } = useOutletContext()
  const { hash, key } = useLocation()
  const panel = useRef(null)
  const [filter, setFilter] = useState(0)
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const newest = (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id)
  const highest = (a, b) => b.rating - a.rating || newest(a, b)
  const ranked = [...reviews].sort(featured || sort === 'highest' ? highest : newest)
  const filtered = filter ? ranked.filter((review) => review.rating === filter) : ranked
  const pageCount = Math.max(1, Math.ceil(filtered.length / 5))
  const currentPage = Math.min(page, pageCount)
  const visible = featured ? ranked.slice(0, 5) : filtered.slice((currentPage - 1) * 5, currentPage * 5)
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0

  useEffect(() => {
    const details = panel.current
    if (hash !== '#reviews' || !details) return
    details.open = true
    const frame = requestAnimationFrame(() => details.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash, key])

  const list = (
    <>
      {reviewStatus === 'loading' && <p role="status">Loading reviews…</p>}
      {reviewStatus === 'error' && <p role="status">Reviews are temporarily unavailable.</p>}
      {reviewStatus === 'ready' && !visible.length && <p>{reviews.length ? 'No reviews match this rating.' : 'No reviews yet.'}</p>}
      {visible.length > 0 && (
        <ul className="review-list">
          {visible.map(({ id, name, rating, comment }) => (
            <li key={id}>
              <Stars rating={rating} />
              <strong>{name}</strong>
              <p>{comment}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )

  return (
    <section className="section reviews-section">
      <div className="container">
        {featured ? (
          <>
            <h2>Top customer reviews</h2>
            {list}
            <div className="review-actions">
              <Link to="/about#reviews" className="btn btn-outline">See all reviews</Link>
              <button type="button" className="btn btn-secondary" onClick={openReview}>Write a review</button>
            </div>
          </>
        ) : (
          <details id="reviews" className="review-panel" ref={panel}>
            <summary>Ratings &amp; Reviews <span>{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span></summary>
            <div className="review-overview">
              <div>
                <div className="review-average">{average.toFixed(1)}<small>/5</small></div>
                <Stars rating={Math.round(average)} />
              </div>
              <div className="review-breakdown">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const count = reviews.filter((review) => review.rating === rating).length
                  return <div key={rating}>
                    <Stars rating={rating} />
                    <progress aria-label={`${rating}-star reviews`} value={count} max={reviews.length || 1} />
                    <span>{count}</span>
                  </div>
                })}
              </div>
            </div>
            <div className="review-toolbar">
              <label>Rating
                <select value={filter} onChange={(event) => { setFilter(Number(event.target.value)); setPage(1) }}>
                  <option value={0}>All stars</option>
                  {[5, 4, 3, 2, 1].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label>Sort by
                <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1) }}>
                  <option value="newest">Newest</option>
                  <option value="highest">Highest rating</option>
                </select>
              </label>
              <button type="button" className="btn btn-secondary" onClick={openReview}>Write a review</button>
            </div>
            {list}
            {pageCount > 1 && (
              <nav className="review-pagination" aria-label="Review pages">
                <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
                <span aria-live="polite">Page {currentPage} of {pageCount}</span>
                <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</button>
              </nav>
            )}
          </details>
        )}
      </div>
    </section>
  )
}
