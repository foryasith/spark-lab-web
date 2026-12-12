export const CART_STORAGE_KEY = 'spark-lab-cart'

function productKey(product) {
  return product.slug || product.product_id
}

export function getCartItemKey({ product, color }) {
  return JSON.stringify([productKey(product), color?.toLowerCase() || ''])
}

export function getCartProductQuantity(items, product) {
  return items.reduce((total, item) => (
    productKey(item.product) === productKey(product) ? total + item.quantity : total
  ), 0)
}

export function resolveCartItems(items, resolveProduct) {
  const lines = new Map()
  const quantities = new Map()

  for (const item of items) {
    const product = resolveProduct(item.product)
    if (!product) continue

    const identity = productKey(product)
    const total = quantities.get(identity) ?? 0
    const quantity = getAllowedQuantity(product, total + item.quantity) - total
    if (quantity <= 0) continue

    const color = product.color_options?.find((option) => option.toLowerCase() === item.color?.toLowerCase()) ?? ''
    const key = getCartItemKey({ product, color })
    lines.set(key, { product, color, quantity: (lines.get(key)?.quantity ?? 0) + quantity })
    quantities.set(identity, total + quantity)
  }

  return [...lines.values()]
}

export function getAllowedQuantity(product, quantity) {
  const requestedQuantity = Math.max(1, Math.floor(Number(quantity) || 1))
  const availableStock = Number(product.stock_qty)
  if (!Number.isFinite(availableStock)) return requestedQuantity
  return Math.min(requestedQuantity, Math.max(0, Math.floor(availableStock)))
}

function normalizeStoredItem(item) {
  if (!item?.product?.product_id || !item.product.active) return null

  const quantity = getAllowedQuantity(item.product, item.quantity)

  if (quantity === 0) return null

  return { product: item.product, quantity, color: typeof item.color === 'string' ? item.color.trim() : '' }
}

export function loadCartItems(storage = globalThis.localStorage) {
  if (!storage) return []

  try {
    const storedCart = storage.getItem(CART_STORAGE_KEY)
    if (!storedCart) return []

    const parsedCart = JSON.parse(storedCart)
    if (!Array.isArray(parsedCart)) return []

    return parsedCart.map(normalizeStoredItem).filter(Boolean)
  } catch {
    return []
  }
}

export function saveCartItems(cartItems, storage = globalThis.localStorage) {
  if (!storage) return false

  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems))
    return true
  } catch {
    return false
  }
}
