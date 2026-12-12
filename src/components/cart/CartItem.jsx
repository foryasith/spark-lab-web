import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import useCart from '../../hooks/useCart'
import { getCartProductQuantity } from '../../utils/cartStorage'
import { formatPriceLkr, getCatalogUnitPrice } from '../../utils/formatPrice'
import {
  getPrimaryProductImage,
  getProductImageAlt,
  PRODUCT_PLACEHOLDER,
} from '../../utils/productImages'
import QuantitySelector from './QuantitySelector'
import './CartItem.css'

function CartItem({ item }) {
  const { product, quantity, color } = item
  const { cartItems, removeFromCart, updateQuantity } = useCart()

  const primaryImage = getPrimaryProductImage(product)
  const imageAlt = getProductImageAlt(product, product?.name || 'Product')
  const [imgSrc, setImgSrc] = useState(primaryImage)

  const availableStock = Number(product.stock_qty)
  const hasStockLimit = Number.isFinite(availableStock)
  const productName = String(product.name ?? '').trim() || 'Unnamed component'
  const productLabel = color ? `${productName}, ${color}` : productName
  const productCategory = String(product.main_category ?? '').trim() || 'Components'
  const productSlug = String(product.slug ?? '').trim()
  const productPath = productSlug ? `/product/${productSlug}` : '/shop'
  const sku = String(product.sku ?? '').trim()
  const unitPrice = getCatalogUnitPrice(product)

  const handleImageError = () => {
    if (imgSrc !== PRODUCT_PLACEHOLDER) {
      setImgSrc(PRODUCT_PLACEHOLDER)
    }
  }

  return (
    <article className="cart-item">
      <Link className="cart-item-media" to={productPath}>
        <img
          loading="lazy"
          src={imgSrc}
          alt={imageAlt}
          onError={handleImageError}
        />
      </Link>

      <div className="cart-item-details">
        <p>{productCategory}</p>
        <h2>
          <Link to={productPath}>{productName}</Link>
        </h2>
        {(color || product.color_options?.length > 0) && <p>Color: {color || 'To confirm'}</p>}
        {sku && <span>SKU: {sku}</span>}
      </div>

      <p className="cart-item-unit-price">{formatPriceLkr(unitPrice, 'Price on request')}</p>

      <div className="cart-item-purchase">
        <QuantitySelector
          quantity={quantity}
          productName={productLabel}
          onDecrease={() => updateQuantity(item, quantity - 1)}
          onIncrease={() => updateQuantity(item, quantity + 1)}
          decreaseDisabled={quantity <= 1}
          increaseDisabled={hasStockLimit && getCartProductQuantity(cartItems, product) >= availableStock}
        />

        <p className={`cart-item-subtotal${unitPrice === null ? ' cart-item-subtotal--unpriced' : ''}`}>
          {formatPriceLkr(unitPrice === null ? null : unitPrice * quantity, 'Price on request')}
        </p>
      </div>

      <button
        className="cart-item-remove"
        type="button"
        onClick={() => removeFromCart(item)}
        aria-label={`Remove ${productLabel} from cart`}
      >
        <Trash2 aria-hidden="true" size={18} />
      </button>
    </article>
  )
}

export default CartItem
