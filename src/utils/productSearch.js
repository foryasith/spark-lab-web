const searchableProductFields = [
  'name',
  'brand',
  'sku',
  'product_id',
  'main_category',
  'subcategory',
  'short_description',
]

function searchWords(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .match(/(?:[\p{L}\p{M}\p{N}]|(?<=\p{N})\.(?=\p{N}))+/gu) ?? []
}

function hasOneTypingError(term, word) {
  // Keep part numbers and short codes exact.
  if (!/^[a-z]{5,}$/.test(term) || !/^[a-z]+$/.test(word)) return false
  if (Math.abs(term.length - word.length) > 1) return false

  let start = 0
  while (start < term.length && term[start] === word[start]) start += 1

  if (term.length > word.length) return term.slice(start + 1) === word.slice(start)
  if (term.length < word.length) return term.slice(start) === word.slice(start + 1)

  return term.slice(start + 1) === word.slice(start + 1) || (
    term[start] === word[start + 1] && term[start + 1] === word[start] &&
    term.slice(start + 2) === word.slice(start + 2)
  )
}

function matchesTerm({ words, compactFields }, term) {
  return words.some((word) => word.includes(term)) || (
    /\p{L}/u.test(term) && /\p{N}/u.test(term) &&
    compactFields.some((field) => field.includes(term))
  )
}

export function filterProductsBySearch(products, searchTerm) {
  const terms = searchWords(searchTerm)
  if (terms.length === 0) return products

  const compactQuery = terms.join('')
  const searchableProducts = products.map((product) => {
    const fields = searchableProductFields.map((field) => searchWords(product[field]))
    return { product, compactFields: fields.map((field) => field.join('')), words: fields.flat() }
  })

  const directMatches = searchableProducts.filter((entry) =>
    entry.compactFields.some((field) => field.includes(compactQuery)) ||
    terms.every((term) => matchesTerm(entry, term)),
  )
  if (directMatches.length > 0) return directMatches.map(({ product }) => product)

  return searchableProducts
    .filter((entry) => terms.every((term) =>
      matchesTerm(entry, term) || entry.words.some((word) => hasOneTypingError(term, word)),
    ))
    .map(({ product }) => product)
}
