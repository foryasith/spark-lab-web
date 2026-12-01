import { sign } from 'node:crypto'

const tokenUrl = 'https://oauth2.googleapis.com/token'
const scope = 'https://www.googleapis.com/auth/spreadsheets'
const headers = ['id', 'name', 'rating', 'comment', 'date']
let cachedToken

function encodeClaim(claim) {
  return Buffer.from(JSON.stringify(claim)).toString('base64url')
}

async function getAccessToken() {
  if (cachedToken?.refreshAt > Date.now()) return cachedToken.value

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim()
  const key = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim().replaceAll('\\n', '\n')
  if (!email || !key) throw new Error('Google Sheets credentials are missing')

  const issuedAt = Math.floor(Date.now() / 1000)
  const claims = encodeClaim({ iss: email, scope, aud: tokenUrl, iat: issuedAt, exp: issuedAt + 3600 })
  const message = `${encodeClaim({ alg: 'RS256', typ: 'JWT' })}.${claims}`
  const signature = sign('RSA-SHA256', Buffer.from(message), key).toString('base64url')
  const response = await fetch(tokenUrl, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${message}.${signature}`,
    }),
    signal: AbortSignal.timeout(4000),
  })
  if (!response.ok) throw new Error(`Google authentication failed (${response.status})`)

  const { access_token: value, expires_in: seconds } = await response.json()
  if (!value) throw new Error('Google did not return an access token')
  cachedToken = { value, refreshAt: Date.now() + (seconds - 60) * 1000 }
  return value
}

async function requestSheet(appendRow) {
  const spreadsheet = process.env.GOOGLE_REVIEWS_SPREADSHEET_ID?.trim()
  const tab = process.env.GOOGLE_REVIEWS_SHEET_TAB?.trim() || 'Reviews'
  if (!spreadsheet) throw new Error('Reviews spreadsheet ID is missing')

  const range = encodeURIComponent(`'${tab.replaceAll("'", "''")}'!A1:E`)
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheet)}/values/${range}`
  const authorization = `Bearer ${await getAccessToken()}`
  const response = appendRow
    ? await fetch(`${url}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
        method: 'POST',
        headers: { Authorization: authorization, 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: [appendRow] }),
        signal: AbortSignal.timeout(4000),
      })
    : await fetch(`${url}?valueRenderOption=UNFORMATTED_VALUE`, {
        headers: { Authorization: authorization },
        signal: AbortSignal.timeout(4000),
      })
  if (!response.ok) throw new Error(`Google Sheets request failed (${response.status})`)
  return response.json()
}

async function list() {
  const { values = [] } = await requestSheet()
  const [header = [], ...rows] = values
  if (!headers.every((column, index) => header[index] === column)) {
    throw new Error('Reviews tab must have id, name, rating, comment, date in A1:E1')
  }

  const reviews = new Map()
  for (const [id, name, score, comment, date] of rows) {
    const rating = Number(score)
    const time = typeof date === 'string' ? Date.parse(date) : NaN
    if (!id || typeof name !== 'string' || typeof comment !== 'string' ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 || !Number.isFinite(time)) continue
    const reviewId = String(id)
    if (!reviews.has(reviewId)) {
      reviews.set(reviewId, { id: reviewId, name, rating, comment, date: new Date(time).toISOString() })
    }
  }
  return [...reviews.values()]
}

export default {
  list,
  async save(review) {
    const existing = (await list()).find(({ id }) => id === review.id)
    if (existing) return { review: existing, created: false }

    const { id, name, rating, comment, date } = review
    await requestSheet([id, name, rating, comment, date])
    return { review, created: true }
  },
}
