const lkrFormatter = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  maximumFractionDigits: 0,
})

export function getCatalogUnitPrice(product) {
  const price = product?.price_lkr
  return Number.isFinite(price) && price >= 0 ? price : null
}

export function formatPriceLkr(price, fallback = 'Contact for price') {
  if (price === null || price === undefined || price === '') return fallback

  const numericPrice = Number(price)
  return Number.isFinite(numericPrice) ? lkrFormatter.format(numericPrice) : fallback
}
