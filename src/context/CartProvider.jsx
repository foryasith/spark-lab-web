import { useCallback, useEffect, useMemo, useState } from 'react'
import useCatalog from '../hooks/useCatalog'
import analytics from '../utils/analytics'
import { getAllowedQuantity, getCartItemKey, getCartProductQuantity, loadCartItems, resolveCartItems, saveCartItems } from '../utils/cartStorage'
import { getCatalogUnitPrice } from '../utils/formatPrice'
import CartContext from './cartContext'

function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCartItems)
  const [missingComponents, setMissingComponents] = useState([])
  const { products: catalogProducts, isLoading: isCatalogLoading, error: catalogError } = useCatalog()
  const catalogById = useMemo(
    () => new Map(catalogProducts.map((product) => [product.product_id, product])),
    [catalogProducts],
  )
  const catalogBySlug = useMemo(
    () => new Map(catalogProducts.map((product) => [product.slug, product])),
    [catalogProducts],
  )
  const resolveItems = useCallback((items) => {
    if (isCatalogLoading || catalogError) return items
    return resolveCartItems(items, (product) =>
      catalogBySlug.get(product.slug) || catalogById.get(product.product_id),
    )
  }, [catalogById, catalogBySlug, catalogError, isCatalogLoading])
  const resolvedCartItems = useMemo(() => resolveItems(cartItems), [cartItems, resolveItems])

  useEffect(() => {
    saveCartItems(resolvedCartItems)
  }, [resolvedCartItems])

  const addToCart = (product, quantity = 1, color = '') => {
    if (!product?.product_id || !product.active || !product.in_stock) return
    if (color && !product.color_options?.includes(color)) return

    const quantityToAdd = getAllowedQuantity(product, quantity)
    const inCart = getCartProductQuantity(resolvedCartItems, product)
    const availableToAdd = getAllowedQuantity(product, inCart + quantityToAdd) - inCart
    if (availableToAdd <= 0) return

    analytics.trackAddToCart(product, availableToAdd)
    setCartItems((currentItems) => resolveCartItems(
      [...resolveItems(currentItems), { product, quantity: availableToAdd, color }],
      (itemProduct) => itemProduct,
    ))
  }

  const removeFromCart = (item) => {
    const key = getCartItemKey(item)
    analytics.trackRemoveFromCart(item.product.product_id)
    setCartItems((currentItems) =>
      resolveItems(currentItems).filter((line) => getCartItemKey(line) !== key),
    )
  }

  const updateQuantity = (item, quantity) => {
    if (quantity <= 0) {
      removeFromCart(item)
      return
    }

    const key = getCartItemKey(item)
    setCartItems((currentItems) => {
      const items = resolveItems(currentItems)
      const total = getCartProductQuantity(items, item.product)
      return items.map((line) => {
        if (getCartItemKey(line) !== key) return line
        const otherQuantities = total - line.quantity
        return { ...line, quantity: getAllowedQuantity(line.product, otherQuantities + quantity) - otherQuantities }
      })
    })
  }

  const clearCart = () => {
    setCartItems([])
    setMissingComponents([])
  }

  const cartCount = useMemo(
    () => resolvedCartItems.reduce((total, item) => total + item.quantity, 0),
    [resolvedCartItems],
  )

  const { cartSubtotal, hasUnpricedItems } = useMemo(() => {
    const pricedItems = resolvedCartItems.flatMap(({ product, quantity }) => {
      const price = getCatalogUnitPrice(product)
      return price === null ? [] : [price * quantity]
    })
    const hasUnpricedItems = pricedItems.length < resolvedCartItems.length
    return {
      cartSubtotal: hasUnpricedItems && !pricedItems.length
        ? null
        : pricedItems.reduce((total, price) => total + price, 0),
      hasUnpricedItems,
    }
  }, [resolvedCartItems])

  const cartValue = {
    cartItems: resolvedCartItems,
    cartCount,
    cartSubtotal,
    hasUnpricedItems,
    missingComponents,
    setMissingComponents,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  }

  return <CartContext.Provider value={cartValue}>{children}</CartContext.Provider>
}

export default CartProvider
