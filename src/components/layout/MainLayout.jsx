import { useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { reviewsEnabled } from '../../config/reviews.js'
import { ENABLE_CHRISTMAS_NAVBAR_LIGHTS } from '../../config/seasonalThemes.js'
import useSeasonalTheme from '../../hooks/useSeasonalTheme'
import FloatingWhatsApp from '../common/FloatingWhatsApp'
import ScrollToTop from '../common/ScrollToTop'
import ReviewDialog from '../reviews/ReviewDialog'
import Footer from './Footer'
import Navbar from './Navbar'
import './MainLayout.css'

function MainLayout() {
  const activeTheme = useSeasonalTheme()
  const reviewDialog = useRef(null)
  const [reviews, setReviews] = useState([])
  const [reviewStatus, setReviewStatus] = useState('loading')
  const [reviewNotice, setReviewNotice] = useState(null)
  const [reviewCheckout, setReviewCheckout] = useState(null)

  useEffect(() => {
    if (!reviewsEnabled) return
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

  useEffect(() => {
    if (!reviewNotice?.showMessage) return
    const timer = window.setTimeout(() => {
      setReviewNotice((current) => {
        if (current !== reviewNotice) return current
        return current.checkout ? { ...current, showMessage: false } : null
      })
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [reviewNotice])

  function saveReview(review) {
    setReviews((current) => [review, ...current.filter(({ id }) => id !== review.id)])
    setReviewStatus('ready')
    setReviewNotice({ checkout: reviewCheckout, showMessage: true })
  }

  function openReview() {
    setReviewNotice(null)
    setReviewCheckout(null)
    reviewDialog.current.showModal()
  }

  function openCheckoutReview(checkout) {
    if (!reviewsEnabled) {
      window.open(checkout.url, '_blank', 'noopener,noreferrer')
      checkout.onContinue?.()
      return
    }
    setReviewNotice(null)
    setReviewCheckout(checkout)
    reviewDialog.current.showModal()
  }

  function handleWhatsAppLink(event) {
    if (!reviewsEnabled) return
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
      <Navbar
        seasonalCartIcon={activeTheme?.cartIcon}
        showChristmasDecoration={ENABLE_CHRISTMAS_NAVBAR_LIGHTS && activeTheme?.theme === 'christmas'}
      />
      <main id="main-content" className="site-main" tabIndex="-1">
        <Outlet context={{ reviews, reviewStatus, openReview, openCheckoutReview, activeTheme }} />
      </main>
      <FloatingWhatsApp />
      <Footer />
      {reviewsEnabled && <ReviewDialog dialog={reviewDialog} onSaved={saveReview} checkout={reviewCheckout} />}
      {reviewNotice && <div className="review-notice">
        {reviewNotice.showMessage && <span role="status">Your review was published.</span>}
        {reviewNotice.checkout && <a href={reviewNotice.checkout.url} target="_blank"
          rel="noopener noreferrer" data-review-continue onClick={reviewNotice.checkout.onContinue}>
          Continue to WhatsApp
        </a>}
        <button type="button" onClick={() => setReviewNotice(null)} aria-label="Dismiss review notification">×</button>
      </div>}
    </div>
  )
}

export default MainLayout
