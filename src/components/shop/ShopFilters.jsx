import './ShopFilters.css'

function ShopFilters({
  categories,
  selectedCategory,
  onCategoryChange,
  subcategories,
  selectedSubcategory,
  onSubcategoryChange,
}) {
  return (
    <div className="shop-filters" aria-label="Product filters">
      <label className="shop-filter-control">
        <span className="sr-only">Category</span>
        <select
          value={selectedCategory}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      {subcategories.length > 0 && (
        <label className="shop-filter-control shop-subcategory-control">
          <span className="sr-only">Subcategory</span>
          <select
            value={selectedSubcategory}
            onChange={(event) => onSubcategoryChange(event.target.value)}
          >
            <option value="all">All Subcategories</option>
            {subcategories.map((subcategory) => (
              <option key={subcategory} value={subcategory}>{subcategory}</option>
            ))}
          </select>
        </label>
      )}

    </div>
  )
}

export default ShopFilters
