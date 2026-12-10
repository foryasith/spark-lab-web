import { CircleHelp, PackageX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPriceLkr } from '../../utils/formatPrice'
import { getPrimaryProductImage, getProductImageAlt, PRODUCT_PLACEHOLDER } from '../../utils/productImages'
import './ProjectComponentList.css'

function ProjectComponentList({ title, components, selectedProductSlugs, quantities, onToggleProduct, onChangeQuantity }) {
  if (components.length === 0) return null

  return (
    <section className="project-component-section">
      <h3>{title}</h3>
      <ul>
        {components.map(({ name, product, quantity, inStock, onRequest, unitPrice }) => {
          const isSelected = inStock && selectedProductSlugs.has(product.slug)
          const status = inStock ? 'Available in Shop'
            : product ? 'Out of Stock'
              : onRequest ? 'Available on Request' : 'Not Currently Listed'
          const productPath = product ? `/product/${product.slug}` : null

          return (
            <li key={name} className={isSelected ? 'is-selected' : ''}>
              {inStock ? (
                <label className="project-component-select">
                  <input type="checkbox" checked={isSelected} onChange={() => onToggleProduct(product.slug)} />
                  <span className="sr-only">Select {name} for cart</span>
                </label>
              ) : product ? (
                <PackageX aria-hidden="true" size={18} />
              ) : (
                <CircleHelp aria-hidden="true" size={18} />
              )}
              {product && (
                <Link className="project-component-image" to={productPath} aria-label={`View ${name}`}>
                  <img loading="lazy" width="48" height="48"
                    src={getPrimaryProductImage(product)}
                    alt={getProductImageAlt(product, name)}
                    onError={(event) => {
                      if (event.currentTarget.getAttribute('src') !== PRODUCT_PLACEHOLDER) {
                        event.currentTarget.src = PRODUCT_PLACEHOLDER
                      }
                    }}
                  />
                </Link>
              )}
              <div className="project-component-details">
                {product ? <Link to={productPath}>{name}</Link> : <strong>{name}</strong>}
                <small className={inStock ? 'project-component-in-stock' : undefined}>{status}</small>
                <small className="project-component-meta">
                  <span>Build qty {quantity}</span>
                  <span>{formatPriceLkr(inStock ? unitPrice : null, 'Price on request')}{inStock && unitPrice !== null ? ' / unit' : ''}</span>
                </small>
                {!inStock && unitPrice !== null && <small>Catalog price {formatPriceLkr(unitPrice)} / unit</small>}
                {isSelected && (
                  <label className="project-component-quantity">
                    <span aria-hidden="true">Cart qty</span>
                    <span className="sr-only">Cart quantity for {name}</span>
                    <input type="number" min="1" max={Math.floor(product.stock_qty)} step="1"
                      value={quantities.get(product.product_id) ?? quantity}
                      onChange={(event) => onChangeQuantity(product, event.target.value)} />
                  </label>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default ProjectComponentList
