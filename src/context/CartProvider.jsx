import { useEffect, useMemo, useState } from 'react'
import useCatalog from '../hooks/useCatalog'
import analytics from '../utils/analytics'
import { getAllowedQuantity, loadCartItems, saveCartItems } from '../utils/cartStorage'
import { getCatalogUnitPrice } from '../utils/formatPrice'
import CartContext from './cartContext'

function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCartItems)
  const [missingComponents, setMissingComponents] = useState([])
  const { products: catalogProducts, isLoading: isCatalogLoading } = useCatalog()
  const catalogById = useMemo(
    () => new Map(catalogProducts.map((product) => [product.product_id, product])),
    [catalogProducts],
  )
  const catalogBySlug = useMemo(
    () => new Map(catalogProducts.map((product) => [product.slug, product])),
    [catalogProducts],
  )
  const resolvedCartItems = useMemo(() => {
    if (isCatalogLoading) return cartItems

    return cartItems.flatMap((item) => {
      const catalogProduct =
        catalogById.get(item.product.product_id) || catalogBySlug.get(item.product.slug)
      if (!catalogProduct) return []

      const quantity = getAllowedQuantity(catalogProduct, item.quantity)
      return quantity > 0 ? [{ product: catalogProduct, quantity }] : []
    })
  }, [cartItems, catalogById, catalogBySlug, isCatalogLoading])

  useEffect(() => {
    saveCartItems(resolvedCartItems)
  }, [resolvedCartItems])

  const addToCart = (product, quantity = 1) => {
    if (!product?.product_id || !product.active || !product.in_stock) return

    const quantityToAdd = getAllowedQuantity(product, quantity)
    if (quantityToAdd === 0) return

    analytics.trackAddToCart(product, quantityToAdd)

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => {
          const currentProduct =
            catalogById.get(item.product.product_id) || catalogBySlug.get(item.product.slug)
          return currentProduct?.product_id === product.product_id
        },
      )

      if (!existingItem) {
        return [...currentItems, { product, quantity: quantityToAdd }]
      }

      return currentItems.map((item) =>
        (catalogById.get(item.product.product_id) || catalogBySlug.get(item.product.slug))
          ?.product_id === product.product_id
          ? {
              product,
              quantity: getAllowedQuantity(product, item.quantity + quantityToAdd),
            }
          : item,
      )
    })
  }

  const removeFromCart = (productId) => {
    analytics.trackRemoveFromCart(productId)
    setCartItems((currentItems) =>
      currentItems.filter((item) => {
        const currentProduct =
          catalogById.get(item.product.product_id) || catalogBySlug.get(item.product.slug)
        return currentProduct?.product_id !== productId
      }),
    )
  }

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    setCartItems((currentItems) =>
      currentItems.map((item) => {
        const currentProduct =
          catalogById.get(item.product.product_id) || catalogBySlug.get(item.product.slug)
        return currentProduct?.product_id === productId
          ? { product: currentProduct, quantity: getAllowedQuantity(currentProduct, quantity) }
          : item
      }),
    )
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
