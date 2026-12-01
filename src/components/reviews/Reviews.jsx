import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import './Reviews.css'

function Stars({ rating }) {
  return <span className="review-stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {'★'.repeat(rating)}<span>{'★'.repeat(5 - rating)}</span>
  </span>
}

function ReviewItems({ reviews, className }) {
  return (
    <ul className={className}>
      {reviews.map(({ id, name, rating, comment }) => (
        <li key={id}>
          <Stars rating={rating} />
          <strong>{name}</strong>
          <p>{comment}</p>
        </li>
      ))}
    </ul>
  )
}

export default function Reviews({ featured = false }) {
  const { reviews, reviewStatus, openReview } = useOutletContext()
  const { hash, key } = useLocation()
  const panel = useRef(null)
  const [filter, setFilter] = useState(0)
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [disclosure, setDisclosure] = useState(null)
  const expanded = disclosure?.key === key ? disclosure.expanded : hash === '#reviews'
  const newest = (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id)
  const highest = (a, b) => b.rating - a.rating || newest(a, b)
  const ranked = [...reviews].sort(featured || sort === 'highest' ? highest : newest)
  const topReviews = featured ? [] : [...reviews].sort(highest).slice(0, 3)
  const filtered = filter ? ranked.filter((review) => review.rating === filter) : ranked
  const pageCount = Math.max(1, Math.ceil(filtered.length / 5))
  const currentPage = Math.min(page, pageCount)
  const visible = featured ? ranked.slice(0, 5) : filtered.slice((currentPage - 1) * 5, currentPage * 5)
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0

  useEffect(() => {
    const section = panel.current
    if (hash !== '#reviews' || !section) return
    const frame = requestAnimationFrame(() => section.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash, key])

  function showReviews(expanded) {
    setDisclosure({ key, expanded })
  }

  const status = (
    <>
      {reviewStatus === 'loading' && <p role="status">Loading reviews…</p>}
      {reviewStatus === 'error' && <p role="status">Reviews are temporarily unavailable.</p>}
      {reviewStatus === 'ready' && !reviews.length && <p>No reviews yet.</p>}
    </>
  )

  return (
    <section className="section reviews-section">
      <div className="container">
        {featured ? (
          <div className="review-featured-panel">
            <h2>Top customer reviews</h2>
            {status}
            {visible.length > 0 && <ReviewItems reviews={visible} className="review-featured-grid" />}
            <div className="review-actions">
              <Link to="/about#reviews" className="btn btn-outline">See all reviews</Link>
              <button type="button" className="btn btn-secondary" onClick={openReview}>Write a review</button>
            </div>
          </div>
        ) : (
          <section id="reviews" className="review-panel" ref={panel} aria-labelledby="reviews-title">
            <header className="review-panel-heading">
              <h2 id="reviews-title">Ratings &amp; Reviews</h2>
              <span>{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
            </header>
            <div className="review-overview">
              <div className="review-rating-summary">
                <div className="review-score">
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
              {topReviews.length > 0 && <ReviewItems reviews={topReviews} className="review-preview" />}
            </div>
            <div className="review-toolbar">
              <label>Rating
                <select value={filter} onChange={(event) => {
                  setFilter(Number(event.target.value))
                  setPage(1)
                  showReviews(true)
                }}>
                  <option value={0}>All stars</option>
                  {[5, 4, 3, 2, 1].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label>Sort by
                <select value={sort} onChange={(event) => {
                  setSort(event.target.value)
                  setPage(1)
                  showReviews(true)
                }}>
                  <option value="newest">Newest</option>
                  <option value="highest">Highest rating</option>
                </select>
              </label>
              <button type="button" className="btn btn-secondary" onClick={openReview}>Write a review</button>
              <button
                type="button"
                className="review-expand-button"
                aria-expanded={expanded}
                aria-controls="all-reviews"
                aria-label={expanded ? 'Collapse all reviews' : 'Expand all reviews'}
                onClick={() => showReviews(!expanded)}
              >
                {expanded ? <ChevronUp aria-hidden="true" size={20} /> : <ChevronDown aria-hidden="true" size={20} />}
              </button>
            </div>
            {status}
            <div id="all-reviews" hidden={!expanded}>
              {visible.length > 0 && <ReviewItems reviews={visible} className="review-list" />}
              {reviews.length > 0 && visible.length === 0 && <p>No reviews match this rating.</p>}
              {pageCount > 1 && (
                <nav className="review-pagination" aria-label="Review pages">
                  <button type="button" aria-label="Previous review page" disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}>
                    <ChevronLeft size={20} aria-hidden="true" />
                  </button>
                  <span aria-live="polite">Page {currentPage} of {pageCount}</span>
                  <button type="button" aria-label="Next review page" disabled={currentPage === pageCount}
                    onClick={() => setPage(currentPage + 1)}>
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </nav>
              )}
            </div>
          </section>
        )}
      </div>
    </section>
  )
}
