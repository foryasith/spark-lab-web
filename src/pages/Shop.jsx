import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import ProductGrid from '../components/product/ProductGrid'
import ChristmasScene from '../components/seasonal/ChristmasScene'
import ProductSearch from '../components/shop/ProductSearch'
import ShopFilters from '../components/shop/ShopFilters'
import ShopSort from '../components/shop/ShopSort'
import { shopCategoryNames } from '../data/categories'
import useCatalog from '../hooks/useCatalog'
import useSeo from '../hooks/useSeo'
import analytics from '../utils/analytics'
import { filterProducts, getProductCategories, getProductSubcategories } from '../utils/productFilters'
import { filterProductsBySearch } from '../utils/productSearch'
import { sortProducts } from '../utils/productSort'
import './Shop.css'

const productsPerPage = 100

function Shop() {
  useSeo({
    title: 'Shop Components & Kits | Spark Lab',
    description:
      'Browse development boards, sensors, modules, motors, robotics parts and prototyping supplies at Spark Lab Sri Lanka.',
  })
  const [searchParams, setSearchParams] = useSearchParams()
  const { activeTheme } = useOutletContext()
  const { products, isLoading, error, warning, reload } = useCatalog()
  const [searchTerm, setSearchTerm] = useState('')
  const [availability, setAvailability] = useState('all')
  const [sortOption, setSortOption] = useState('featured')
  const sourcingDialog = useRef(null)
  const toolbar = useRef(null)
  const categoryOptions = useMemo(
    () => [...new Set([...shopCategoryNames, ...getProductCategories(products)])].sort(
      (firstCategory, secondCategory) => firstCategory.localeCompare(secondCategory),
    ),
    [products],
  )
  const categoryFromUrl = searchParams.get('category')
  const selectedCategory = categoryOptions.includes(categoryFromUrl)
    ? categoryFromUrl
    : 'all'
  const subcategoryOptions = useMemo(
    () => getProductSubcategories(products, selectedCategory),
    [products, selectedCategory],
  )
  const subcategoryFromUrl = searchParams.get('subcategory')
  const selectedSubcategory = subcategoryOptions.includes(subcategoryFromUrl)
    ? subcategoryFromUrl
    : 'all'
  const searchedProducts = filterProductsBySearch(products, searchTerm)
  const filteredProducts = filterProducts(
    searchedProducts,
    selectedCategory,
    availability,
    selectedSubcategory,
  )
  const displayedProducts = sortProducts(filteredProducts, sortOption)
  const pageCount = Math.max(1, Math.ceil(displayedProducts.length / productsPerPage))
  const requestedPage = Number(searchParams.get('page'))
  const currentPage = Number.isSafeInteger(requestedPage)
    ? Math.min(pageCount, Math.max(1, requestedPage))
    : 1
  const pageStart = (currentPage - 1) * productsPerPage
  const pageProducts = displayedProducts.slice(pageStart, pageStart + productsPerPage)
  const searchIsActive = searchTerm.trim().length > 0
  const filtersAreActive = selectedCategory !== 'all' || availability !== 'all'
  const productCount = displayedProducts.length
  const productCountLabel = productCount === 1 ? 'product' : 'products'

  useEffect(() => {
    const dialog = sourcingDialog.current
    if (!dialog || dialog.open) return
    try {
      if (sessionStorage.getItem('spark-lab:shop-sourcing-tip')) return
      sessionStorage.setItem('spark-lab:shop-sourcing-tip', 'seen')
    } catch {
      // The dialog can still open when session storage is unavailable.
    }
    dialog.showModal()
  }, [])

  useEffect(() => {
    if (searchTerm.trim()) {
      analytics.trackSearchProducts(searchTerm, displayedProducts.length)
    }
  }, [searchTerm, displayedProducts.length])

  useEffect(() => {
    if (isLoading || error) return
    const invalidCategory = categoryFromUrl !== null && selectedCategory === 'all'
    const invalidSubcategory = subcategoryFromUrl !== null && selectedSubcategory === 'all'
    if (!invalidCategory && !invalidSubcategory) return

    const nextSearchParams = new URLSearchParams(searchParams)
    if (invalidCategory) nextSearchParams.delete('category')
    if (invalidSubcategory) nextSearchParams.delete('subcategory')
    setSearchParams(nextSearchParams, { replace: true })
  }, [categoryFromUrl, error, isLoading, searchParams, selectedCategory, selectedSubcategory, setSearchParams, subcategoryFromUrl])

  const handleCategoryChange = (category) => {
    const nextSearchParams = new URLSearchParams(searchParams)
    nextSearchParams.delete('page')
    nextSearchParams.delete('subcategory')

    if (category === 'all') {
      nextSearchParams.delete('category')
    } else {
      nextSearchParams.set('category', category)
    }

    setSearchParams(nextSearchParams)
  }

  function handleSubcategoryChange(subcategory) {
    const nextSearchParams = new URLSearchParams(searchParams)
    nextSearchParams.delete('page')
    if (subcategory === 'all') nextSearchParams.delete('subcategory')
    else nextSearchParams.set('subcategory', subcategory)
    setSearchParams(nextSearchParams)
  }

  function updatePage(page, { replace = false } = {}) {
    const nextSearchParams = new URLSearchParams(searchParams)
    if (page === 1) nextSearchParams.delete('page')
    else nextSearchParams.set('page', String(page))
    if (nextSearchParams.toString() !== searchParams.toString()) {
      setSearchParams(nextSearchParams, { replace })
    }
  }

  function changePage(page) {
    updatePage(page)
    toolbar.current?.focus({ preventScroll: true })
    toolbar.current?.scrollIntoView({ block: 'start' })
  }

  function changeSearch(value) {
    setSearchTerm(value)
    updatePage(1, { replace: true })
  }

  const clearFilters = () => {
    handleCategoryChange('all')
    setAvailability('all')
  }

  return (
    <div className="shop-page tech-grid">
      <dialog ref={sourcingDialog} className="shop-sourcing-dialog" aria-labelledby="shop-sourcing-title"
        aria-describedby="shop-sourcing-description">
        <form id="shop-sourcing-dismiss" method="dialog">
          <button className="shop-sourcing-close" aria-label="Close component sourcing tip" autoFocus>
            ×
          </button>
        </form>
        <h2 id="shop-sourcing-title">Can’t find a component?</h2>
        <p id="shop-sourcing-description">
          Add any missing components to your cart and send us your list on WhatsApp.
          We’d love to help you source the parts you need for your build.
        </p>
        <Link className="btn btn-secondary" to="/cart#missing-components">Request a component</Link>
        <button className="shop-sourcing-back" type="submit" form="shop-sourcing-dismiss">Keep shopping</button>
      </dialog>
      <section className="shop-catalog section" aria-label="Product catalog">
        <div className="container">
          {warning && <p className="shop-catalog-warning" role="status">{warning}</p>}
          <div className="shop-toolbar" role="group" aria-label="Shop filters" tabIndex={-1} ref={toolbar}>
            {activeTheme?.theme === 'christmas' && <ChristmasScene event={activeTheme} compact />}
            <ProductSearch
              value={searchTerm}
              onChange={changeSearch}
              onClear={() => changeSearch('')}
            />

            <p className="shop-result-count" aria-live="polite">
              <strong>{productCount}</strong>{' '}
              <span>{productCountLabel}{(searchIsActive || filtersAreActive) && ' found'}</span>
            </p>

            {filtersAreActive && (
              <button className="shop-clear-filters" type="button" onClick={clearFilters}>
                <RotateCcw aria-hidden="true" size={15} />
                Clear Filters
              </button>
            )}

            <ShopFilters
              categories={categoryOptions}
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
              subcategories={subcategoryOptions}
              selectedSubcategory={selectedSubcategory}
              onSubcategoryChange={handleSubcategoryChange}
              availability={availability}
              onAvailabilityChange={(value) => {
                setAvailability(value)
                updatePage(1, { replace: true })
              }}
            >
              <ShopSort value={sortOption} onChange={(value) => {
                setSortOption(value)
                updatePage(1, { replace: true })
              }} />
            </ShopFilters>
          </div>

          <ProductGrid
            shopLayout
            products={pageProducts}
            isLoading={isLoading}
            error={error}
            onRetry={reload}
            emptyTitle={
              searchIsActive || filtersAreActive ? 'No components found' : undefined
            }
            emptyMessage={
              filtersAreActive
                ? 'Try adjusting your category or availability filters.'
                : searchIsActive
                  ? 'Try another product name, category or keyword.'
                : undefined
            }
            emptyAction={
              searchIsActive ? (
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => changeSearch('')}
                >
                  Clear Search
                </button>
              ) : null
            }
          />
          {!isLoading && !error && pageCount > 1 && (
            <nav className="shop-pagination" aria-label="Product pages">
              <button className="btn btn-outline" type="button" aria-label="Previous product page"
                disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <div className="shop-page-count" aria-live="polite">
                <strong>Page {currentPage} of {pageCount}</strong>
                <span>{pageStart + 1}–{pageStart + pageProducts.length} of {displayedProducts.length} products</span>
              </div>
              <button className="btn btn-outline" type="button" aria-label="Next product page"
                disabled={currentPage === pageCount} onClick={() => changePage(currentPage + 1)}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </section>
    </div>
  )
}

export default Shop
