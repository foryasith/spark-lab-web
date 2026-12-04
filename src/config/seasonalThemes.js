// Master switch for Christmas UI. The Sheet schedules when the theme is active.
export const ENABLE_CHRISTMAS_THEME = true
export const ENABLE_CHRISTMAS_NAVBAR_LIGHTS = false
const ENABLE_CHRISTMAS_SLEIGH_FLIGHT = false

export const seasonalCalendarUrl = import.meta.env?.VITE_SEASONAL_THEMES_CSV_URL ||
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vS-jix-buLNMtMC9RWeQAsA6Rs68FO9N0cImNaIZbPXBq_QWaLeVCefYR3wMCJxVCgK9ghiCtq6X5E1/pub?gid=176741159&single=true&output=csv'

const colomboFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit',
})

// These Drive originals are bundled so their alpha channel survives delivery.
const bundledChristmasImages = new Map([
  ['1YPFO7d3seLKad12Isw701V7HRcpD33pm', '/christmas/snowflake-1.png'],
  ['1vBFxaWU8wZW9qpR2jrmHPR1g_n5rl149', '/christmas/snowflake-2.png'],
  ['16_4JSTnabUTXX4zVvsyCofyNQEhCff0Y', '/christmas/snowflake-3.png'],
  ['1SmeYywRm-jqm1w6_KwBe9b6LMW2Grt2R', '/christmas/snowflake-4.png'],
  ['1Ut6ddc95o8wifhe6vcs5SHOE9F5j6jXc', '/christmas/snowflake-5.png'],
  ['1tVjz11BcLtR_cGDn6z6DKHGW12jb6CWz', '/christmas/santa-sleigh.webp'],
  ['1FWulAiL7P25agGRTbLCbYZZ3CgBwh5Gc', '/christmas/cart-sleigh.png'],
])

export function colomboDate(now = new Date()) {
  const parts = Object.fromEntries(colomboFormatter.formatToParts(now).map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

function normalizeDate(value = '') {
  const input = String(value).trim()
  const dayFirst = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(input)
  const iso = dayFirst
    ? `${dayFirst[3]}-${dayFirst[2].padStart(2, '0')}-${dayFirst[1].padStart(2, '0')}`
    : input
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const date = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : ''
}

function imageUrl(value = '') {
  const url = String(value).trim()
  if (url === '/christmas/santa-sleigh.png') return '/christmas/santa-sleigh.webp'
  if (/^\/(?!\/)[^\s\\]+$/.test(url)) return url
  if (!/^https:\/\/[^\s]+$/i.test(url)) return ''

  try {
    const parsed = new URL(url)
    const id = parsed.searchParams.get('id') ?? parsed.pathname.match(/\/d\/([\w-]+)/)?.[1]
    if (['drive.google.com', 'drive.usercontent.google.com', 'lh3.googleusercontent.com'].includes(parsed.hostname) &&
      /^[\w-]+$/.test(id ?? '')) {
      return bundledChristmasImages.get(id) ?? `https://drive.usercontent.google.com/download?export=download&id=${id}`
    }
    return url
  } catch {
    return ''
  }
}

export function selectSeasonalTheme(rows, date) {
  const eligible = rows.flatMap((row) => {
    if (!/^(true|yes|1)$/i.test(String(row.enabled).trim())) return []
    const event = row.event?.trim()
    const start = normalizeDate(row.start_date)
    const end = normalizeDate(row.end_date)
    if (!event || !start || !end || date < start || date > end) return []
    const theme = row.theme?.trim().toLowerCase()
    if (theme !== 'christmas') return []
    return [{
      theme,
      priority: Number(row.priority) || 0,
      snowflakeImages: (row.snowflake_image || row.snowflake_images || '').split('|').map(imageUrl).filter(Boolean),
      sleighImage: ENABLE_CHRISTMAS_SLEIGH_FLIGHT ? imageUrl(row.sleigh_image) : '',
      cartIcon: imageUrl(row.cart_icon) || '/christmas/cart-sleigh.png',
    }]
  }).sort((a, b) => b.priority - a.priority)

  return eligible[0]
}
