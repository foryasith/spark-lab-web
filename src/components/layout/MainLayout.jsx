import { useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import FloatingWhatsApp from '../common/FloatingWhatsApp'
import ScrollToTop from '../common/ScrollToTop'
import ReviewDialog from '../reviews/ReviewDialog'
import Footer from './Footer'
import Navbar from './Navbar'
import './MainLayout.css'

function MainLayout() {
  const reviewDialog = useRef(null)
  const [reviews, setReviews] = useState([])
  const [reviewStatus, setReviewStatus] = useState('loading')
  const [reviewNotice, setReviewNotice] = useState('')
  const [reviewCheckout, setReviewCheckout] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    async function loadReviews() {
      try {
        const response = await fetch('/api/reviews', { signal: controller.signal })
        if (!response.ok) throw new Error('Reviews unavailable')
        const result = await response.json()
        if (controller.signal.aborted) return
        setReviews((current) => [...new Map([...result, ...current].map((review) => [review.id, review])).values()])
        setReviewStatus('ready')
      } catch {
        if (!controller.signal.aborted) setReviewStatus('error')
      }
    }
    loadReviews()
    return () => controller.abort()
  }, [])

  function saveReview(review) {
    setReviews((current) => [review, ...current.filter(({ id }) => id !== review.id)])
    setReviewStatus('ready')
    setReviewNotice({ checkout: reviewCheckout })
  }

  function openReview() {
    setReviewNotice('')
    setReviewCheckout(null)
    reviewDialog.current.showModal()
  }

  function openCheckoutReview(checkout) {
    setReviewNotice('')
    setReviewCheckout(checkout)
    reviewDialog.current.showModal()
  }

  function handleWhatsAppLink(event) {
    const link = event.target.closest?.('a[href]')
    if (event.defaultPrevented || link?.hasAttribute('data-review-continue') ||
      !link?.href.startsWith('https://wa.me/')) return
    event.preventDefault()
    openCheckoutReview({ url: link.href })
  }

  return (
    <div className="site-shell" onClick={handleWhatsAppLink}>
      <ScrollToTop />
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Navbar />
      <main id="main-content" className="site-main" tabIndex="-1">
        <Outlet context={{ reviews, reviewStatus, openReview, openCheckoutReview }} />
      </main>
      <FloatingWhatsApp />
      <Footer />
      <ReviewDialog dialog={reviewDialog} onSaved={saveReview} checkout={reviewCheckout} />
      {reviewNotice && <div className="review-notice">
        <span role="status">Your review was published.</span>
        {reviewNotice.checkout && <a href={reviewNotice.checkout.url} target="_blank"
          rel="noopener noreferrer" data-review-continue onClick={reviewNotice.checkout.onContinue}>
          Continue to WhatsApp
        </a>}
        <button type="button" onClick={() => setReviewNotice('')} aria-label="Dismiss review confirmation">×</button>
      </div>}
    </div>
  )
}

export default MainLayout
