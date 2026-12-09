import { getAllowedQuantity } from './cartStorage.js'
import { getCatalogUnitPrice } from './formatPrice.js'
import { initialProjectIdea } from './projectIdea.js'

export function resolveProjectComponents(components, productsBySlug) {
  return components.map((component) => {
    const product = productsBySlug.get(component.productSlug)
    const inStock = Boolean(product?.product_id && product.active && product.in_stock && getAllowedQuantity(product, 1) > 0)
    return {
      ...component,
      quantity: component.quantity ?? 1,
      product,
      inStock,
      unitPrice: getCatalogUnitPrice(product),
    }
  })
}

export function getProjectCartLines(components, selectedSlugs, quantities = new Map()) {
  const lines = new Map()
  for (const component of components) {
    const { product, inStock, unitPrice } = component
    if (!inStock || (selectedSlugs && !selectedSlugs.has(product.slug))) continue
    const previous = lines.get(product.product_id)
    const requested = previous
      ? previous.requested + (quantities.has(product.slug) ? 0 : component.quantity)
      : quantities.get(product.slug) ?? component.quantity
    lines.set(product.product_id, {
      product, unitPrice, requested, quantity: getAllowedQuantity(product, requested),
    })
  }
  return [...lines.values()]
}

export function summarizeProjectPrices(lines) {
  const pricedLines = lines.filter(({ unitPrice }) => unitPrice !== null)
  return {
    subtotal: pricedLines.length
      ? pricedLines.reduce((total, { quantity, unitPrice }) => total + quantity * unitPrice, 0)
      : null,
    unpricedCount: lines.length - pricedLines.length,
    unitCount: lines.reduce((total, { quantity }) => total + quantity, 0),
  }
}

export function createProjectIdeaPrefill(project) {
  const parts = (components) => components.map(({ name, quantity }) => `${quantity ?? 1} × ${name}`).join(', ')
  const { input, controller, output, memory } = project.projectFunctions
  return {
    ...initialProjectIdea,
    projectName: project.name,
    description: [
      project.description,
      project.guide.overview,
      `Required components: ${parts(project.requiredComponents)}.`,
      project.optionalComponents.length ? `Optional components: ${parts(project.optionalComponents)}.` : '',
      `System architecture: ${input} feeds ${controller}. Output: ${output}. Data: ${memory}.`,
      `Prototype guidance: ${project.guide.safety}`,
    ].filter(Boolean).join('\n\n'),
    expectedFunctionality: project.guide.result,
    experienceLevel: project.difficulty,
    preferredPlatform: controller === 'ESP32' ? 'ESP32' : 'Arduino',
  }
}
