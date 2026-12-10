import { useRef } from 'react'
import { Search, X } from 'lucide-react'
import './ProductSearch.css'

function ProductSearch({ value, onChange, onClear }) {
  const input = useRef(null)

  function handleSubmit(event) {
    event.preventDefault()
    input.current?.blur()
  }

  return (
    <form className="product-search" role="search" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="product-search-input">
        Search products
      </label>
      <button className="product-search-submit" type="submit" aria-label="Submit product search">
        <Search aria-hidden="true" size={19} />
      </button>
      <input
        ref={input}
        id="product-search-input"
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search components, sensors, boards..."
      />
      {value && (
        <button type="button" onClick={onClear} aria-label="Clear product search">
          <X aria-hidden="true" size={17} />
        </button>
      )}
    </form>
  )
}

export default ProductSearch
