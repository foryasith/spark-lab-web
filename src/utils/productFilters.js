export function getProductCategories(products) {
  return [...new Set(products.map((product) => product.main_category).filter(Boolean))].sort(
    (firstCategory, secondCategory) => firstCategory.localeCompare(secondCategory),
  )
}

export function getProductSubcategories(products, category) {
  if (category === 'all') return []

  return [...new Set(products
    .filter((product) => product.main_category === category)
    .map((product) => product.subcategory)
    .filter(Boolean))].sort((first, second) => first.localeCompare(second))
}

export function filterProducts(products, selectedCategory, availability, selectedSubcategory = 'all') {
  return products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'all' || product.main_category === selectedCategory

    const matchesAvailability =
      availability === 'all' ||
      (availability === 'in-stock' && product.in_stock) ||
      (availability === 'out-of-stock' && !product.in_stock)

    const matchesSubcategory =
      selectedSubcategory === 'all' || product.subcategory === selectedSubcategory

    return matchesCategory && matchesSubcategory && matchesAvailability
  })
}
