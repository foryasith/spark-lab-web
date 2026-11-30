import { readFile, rename, writeFile } from 'node:fs/promises'
import { createReviewsHandler } from '../api/reviews.js'

async function listReviews(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

let pending = Promise.resolve()

function saveReview(file, review) {
  const operation = pending.then(async () => {
    const entries = await listReviews(file)
    const existing = entries.find(({ id }) => id === review.id)
    if (existing) return { review: existing, created: false }
    const temporary = new URL(file)
    temporary.pathname += '.tmp.local'
    await writeFile(temporary, JSON.stringify([...entries, review]), 'utf8')
    await rename(temporary, file)
    return { review, created: true }
  })
  pending = operation.catch(() => {})
  return operation
}

export default function devReviews(file = new URL('../reviews.local', import.meta.url)) {
  return {
    name: 'spark-lab-dev-reviews',
    configureServer(server) {
      const handler = createReviewsHandler({
        list: () => listReviews(file),
        save: (review) => saveReview(file, review),
      })

      server.middlewares.use('/api/reviews', async (req, res) => {
        if (req.method === 'POST') {
          try {
            req.setEncoding('utf8')
            let body = ''
            for await (const chunk of req) {
              body += chunk
              if (body.length > 8192) break
            }
            req.body = JSON.parse(body)
          } catch {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Invalid review request.' }))
            return
          }
        }

        await handler(req, {
          setHeader: (name, value) => res.setHeader(name, value),
          status(code) {
            res.statusCode = code
            return this
          },
          json(data) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(data))
          },
        })
      })
    },
  }
}
