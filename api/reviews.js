import googleReviewsStore from './_lib/googleReviewsStore.js'
import { reviewsEnabled } from '../src/config/reviews.js'

export function createReviewsHandler(store) {
  return (req, res) => {
    if (reviewsEnabled) return handleReviews(req, res, store)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(404).json({ error: 'Reviews are currently disabled.' })
  }
}

export default createReviewsHandler(googleReviewsStore)

async function handleReviews(req, res, store) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  try {
    if (req.method === 'GET') {
      return res.status(200).json(await store.list())
    }

    const { id, name, rating, comment } = req.body ?? {}
    if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id) ||
      typeof name !== 'string' || !name.trim() || name.length > 60 ||
      typeof comment !== 'string' || !comment.trim() || comment.length > 1000 ||
      !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Enter a name, a rating, and a written review.' })
    }

    const review = { id, name: name.trim(), rating, comment: comment.trim(), date: new Date().toISOString() }
    const saved = await store.save(review)
    return res.status(saved.created ? 201 : 200).json(saved.review)
  } catch (error) {
    console.error('[Spark Lab reviews]', error)
    return res.status(503).json({ error: 'Reviews are temporarily unavailable. Please try again.' })
  }
}
