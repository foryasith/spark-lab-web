import { useRef, useState } from 'react'
import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import useCart from '../../hooks/useCart'
import { formatPriceLkr } from '../../utils/formatPrice'
import {
  getProductGalleryImages,
  getProductImageAlt,
  PRODUCT_PLACEHOLDER,
} from '../../utils/productImages'
import './ProductCard.css'

function ProductCard({ product = {}, shopLayout = false }) {
  const { addToCart } = useCart()
  const {
    name,
    slug,
    main_category: category,
    price_lkr: price,
    in_stock: inStock,
    featured,
    brand,
  } = product

  const gallery = getProductGalleryImages(product)
  const imageAlt = getProductImageAlt(product, name || 'Unnamed component')
  const [imageIndex, setImageIndex] = useState(0)
  const [failedImages, setFailedImages] = useState(() => new Set())
  const swipeStart = useRef(null)
  const lastSwipe = useRef(0)
  const activeIndex = Math.min(imageIndex, gallery.length - 1)
  const currentImage = gallery[activeIndex]
  const imgSrc = failedImages.has(currentImage) ? PRODUCT_PLACEHOLDER : currentImage

  const productName = String(name ?? '').trim() || 'Unnamed component'
  const productCategory = String(category ?? '').trim() || 'Components'
  const productBrand = String(brand ?? '').trim()
  const productSlug = String(slug ?? '').trim()
  const productPath = productSlug ? `/product/${productSlug}` : '/shop'

  const handleImageError = () => {
    if (imgSrc !== PRODUCT_PLACEHOLDER) {
      setFailedImages((previous) => new Set([...previous, currentImage]))
    }
  }

  function handleTouchStart(event) {
    const { clientX, clientY } = event.touches[0]
    swipeStart.current = { x: clientX, y: clientY }
    lastSwipe.current = 0
  }

  function handleTouchEnd(event) {
    if (!swipeStart.current || gallery.length < 2) return
    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - swipeStart.current.x
    const deltaY = touch.clientY - swipeStart.current.y
    swipeStart.current = null
    if (Math.abs(deltaX) < 35 || Math.abs(deltaX) <= Math.abs(deltaY)) return
    lastSwipe.current = Date.now()
    setImageIndex((activeIndex + (deltaX < 0 ? 1 : -1) + gallery.length) % gallery.length)
  }

  const image = <img key={currentImage} loading="lazy" src={imgSrc} alt={imageAlt} onError={handleImageError} />
  const featuredBadge = featured && <span className="product-featured-badge">Featured</span>
  const metadata = (
    <div className="product-card-meta">
      <span>{productCategory}</span>
      {productBrand && <span>{productBrand}</span>}
    </div>
  )
  const title = <h3 className="product-card-title">{productName}</h3>
  const purchaseInfo = (
    <div className="product-card-purchase-info">
      <p className="product-card-price">{formatPriceLkr(price)}</p>
      <span className={`product-stock-badge ${inStock ? 'is-in-stock' : 'is-out-of-stock'}`}>
        {inStock ? 'In Stock' : 'Out of Stock'}
      </span>
    </div>
  )

  return (
    <article className={`product-card${shopLayout ? ' product-card--shop' : ''}`}>
      {shopLayout ? (
        <>
          <Link className="product-card-heading" to={productPath} aria-label={`View ${productName}`}>
            {title}
            {metadata}
          </Link>
          <div className="product-card-media">
            {featuredBadge}
            <Link className="product-card-gallery-link" to={productPath}
              aria-label={`View ${productName}`}
              onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}
              onTouchCancel={() => { swipeStart.current = null }}
              onClick={(event) => {
                if (event.detail > 0 && Date.now() - lastSwipe.current < 400) event.preventDefault()
              }}>
              {image}
            </Link>
            {gallery.length > 1 && (
              <div className="product-card-gallery-dots" role="group" aria-label={`${productName} images`}>
                {gallery.map((url, index) => (
                  <button key={url} type="button" aria-label={`Show image ${index + 1} of ${gallery.length}`}
                    aria-pressed={index === activeIndex} onClick={() => setImageIndex(index)} />
                ))}
              </div>
            )}
          </div>
          {purchaseInfo}
        </>
      ) : (
        <Link className="product-card-details-link" to={productPath} aria-label={`View ${productName}`}>
          <div className="product-card-media">
            {featuredBadge}
            {image}
          </div>
          <div className="product-card-body">
            {metadata}
            {title}
            {purchaseInfo}
          </div>
        </Link>
      )}

      <div className="product-card-actions">
        {inStock && product.color_options?.length > 0 ? (
          <Link className="btn btn-secondary product-card-button" to={productPath}>
            Choose Color
          </Link>
        ) : (
          <button
            className="btn btn-secondary product-card-button"
            type="button"
            disabled={!inStock}
            onClick={() => addToCart(product)}
          >
            <ShoppingCart aria-hidden="true" size={16} />
            Add to Cart
          </button>
        )}
      </div>
    </article>
  )
}

export default ProductCard
