import EmptyState from '../common/EmptyState'
import ErrorState from '../common/ErrorState'
import LoadingState from '../common/LoadingState'
import ProductCard from './ProductCard'
import './ProductGrid.css'

function ProductGrid({
  products = [],
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = 'No products available yet.',
  emptyMessage = 'New components are being added to Spark Lab.',
  emptyAction,
  shopLayout = false,
}) {
  if (isLoading) {
    return <LoadingState variant="products" count={8} />
  }

  if (error) {
    return <ErrorState onRetry={onRetry} />
  }

  if (products.length === 0) {
    return (
      <EmptyState title={emptyTitle} message={emptyMessage} action={emptyAction} />
    )
  }

  const seenProducts = new Map()

  return (
    <div className="product-grid">
      {products.map((product) => {
        // Sheet rows can share an ID, so include the product's route in its key.
        const identity = JSON.stringify([product.product_id, product.slug])
        const occurrence = seenProducts.get(identity) ?? 0
        seenProducts.set(identity, occurrence + 1)
        return <ProductCard key={`${identity}:${occurrence}`} product={product} shopLayout={shopLayout} />
      })}
    </div>
  )
}

export default ProductGrid
