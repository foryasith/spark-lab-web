import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import CartItem from '../components/cart/CartItem'
import EmptyState from '../components/common/EmptyState'
import useCart from '../hooks/useCart'
import useSeo from '../hooks/useSeo'
import analytics from '../utils/analytics'
import { getCartItemKey } from '../utils/cartStorage'
import { formatPriceLkr } from '../utils/formatPrice'
import { createWhatsAppCartUrl } from '../utils/whatsapp'
import './Cart.css'

function Cart() {
  useSeo({
    title: 'Shopping Cart | Spark Lab',
    description:
      'Review your selected components and proceed with direct WhatsApp ordering from Spark Lab Sri Lanka.',
  })
  const { cartItems, cartCount, cartSubtotal, hasUnpricedItems, clearCart, missingComponents, setMissingComponents } = useCart()
  const { openCheckoutReview } = useOutletContext()
  const { hash } = useLocation()
  const missingSection = useRef(null)
  const [componentDraft, setComponentDraft] = useState('')
  const componentName = componentDraft.trim()
  const hasCartItems = cartItems.length > 0
  const isSourcingLink = hash === '#missing-components'

  useEffect(() => {
    if (!isSourcingLink) return
    const frame = requestAnimationFrame(() => missingSection.current?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [isSourcingLink])

  function addMissingComponent(event) {
    event.preventDefault()
    if (!componentName) return
    setMissingComponents((current) => [...current, componentName])
    setComponentDraft('')
  }

  if (!hasCartItems && !isSourcingLink && missingComponents.length === 0) {
    return (
      <section className="cart-empty page-view tech-background section">
        <div className="container">
          <EmptyState
            Icon={ShoppingBag}
            headingLevel="h1"
            title="Your cart is empty."
            message="Browse Spark Lab components and add what you need for your next build."
            action={
              <Link className="btn btn-primary" to="/shop">
                Continue Shopping
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  return (
    <div className="cart-page tech-grid">
      <section className="cart-header section">
        <div className="container cart-header-content">
          <div>
            <p>Ready for Your Next Build</p>
            <h1>Shopping Cart</h1>
            <span>{cartCount} components selected</span>
          </div>
          <button className="cart-clear-button" type="button" onClick={() => {
            clearCart()
            setComponentDraft('')
          }}>
            <Trash2 aria-hidden="true" size={17} />
            Clear Cart
          </button>
        </div>
      </section>

      <section className="cart-content section" aria-label="Shopping cart items">
        <div className={hasCartItems ? 'container cart-layout' : 'container cart-layout cart-layout-sourcing'}>
          {hasCartItems && <div className="cart-items">
            {cartItems.map((item) => (
              <CartItem key={getCartItemKey(item)} item={item} />
            ))}
          </div>}

          <aside className="cart-summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">Cart Summary</h2>
            <div className="cart-summary-row">
              <span>{hasUnpricedItems && cartSubtotal !== null ? 'Confirmed prices subtotal' : 'Subtotal'}</span>
              <strong>{formatPriceLkr(!hasCartItems && missingComponents.length ? null : cartSubtotal, 'Price on request')}</strong>
            </div>
            <section id="missing-components" ref={missingSection}
              className="cart-missing-components" aria-labelledby="cart-missing-title">
              <h3 id="cart-missing-title">Add any missing component</h3>
              <form className="cart-missing-form" onSubmit={addMissingComponent}>
                <input
                  type="text"
                  aria-label="Missing component name"
                  placeholder="Component name"
                  maxLength={160}
                  value={componentDraft}
                  onChange={(event) => setComponentDraft(event.target.value)}
                />
                <button type="submit" disabled={!componentName}>
                  <Plus aria-hidden="true" size={16} />
                  Add
                </button>
              </form>
              {missingComponents.length > 0 && (
                <ul className="cart-missing-list">
                  {missingComponents.map((component, index) => (
                    <li key={`${index}-${component}`}>
                      <span>{component}</span>
                      <button type="button" aria-label={`Remove ${component}`}
                        onClick={() => setMissingComponents((current) => current.filter((_, position) => position !== index))}>
                        <X aria-hidden="true" size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <p>Delivery charges will be confirmed before order completion.</p>
            <button
              type="button"
              className="btn btn-primary cart-checkout-button"
              disabled={!hasCartItems && !missingComponents.length && !componentName}
              onClick={() => openCheckoutReview({
                url: createWhatsAppCartUrl(
                  cartItems,
                  componentName ? [...missingComponents, componentName] : missingComponents,
                ),
                onContinue: () => analytics.trackWhatsAppCartOrder(cartCount, cartSubtotal),
              })}
            >
              <MessageCircle aria-hidden="true" size={18} />
              Proceed via WhatsApp
            </button>
            <Link className="cart-continue-link" to="/shop">
              Continue Shopping
            </Link>
          </aside>
        </div>
      </section>
    </div>
  )
}

export default Cart
