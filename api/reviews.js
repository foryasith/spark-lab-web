const reviewKey = 'spark-lab:reviews'

async function redis(command) {
  const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = process.env
  if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
    throw new Error('Review storage is unavailable')
  }

  const response = await fetch(UPSTASH_REDIS_REST_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_REDIS_REST_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(8000),
  })
  const { result, error } = await response.json()
  if (!response.ok || error) throw new Error('Review storage request failed')
  return result
}

const redisStore = {
  async list() {
    const entries = await redis(['HVALS', reviewKey])
    return entries.map((entry) => JSON.parse(entry))
  },
  async save(review) {
    const saved = await redis(['HSETNX', reviewKey, review.id, JSON.stringify(review)])
    if (saved) return { review, created: true }
    const existing = await redis(['HGET', reviewKey, review.id])
    return { review: JSON.parse(existing), created: false }
  },
}

export function createReviewsHandler(store) {
  return (req, res) => handleReviews(req, res, store)
}

export default createReviewsHandler(redisStore)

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
  } catch {
    return res.status(503).json({ error: 'Reviews are temporarily unavailable. Please try again.' })
  }
}
