import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, ChevronRight, Clock3, Cpu, Layers3, Lightbulb, Radio, ShieldCheck,
  ShoppingCart, Sparkles, Wallet, X,
} from 'lucide-react'
import { formatPriceLkr } from '../../utils/formatPrice'
import { getProjectCartLines, summarizeProjectPrices } from '../../utils/projectBuild'
import ProjectComponentList from './ProjectComponentList'
import './ProjectBuildModal.css'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'components', label: 'Components' },
  { id: 'guide', label: 'Build Guide' },
  { id: 'upgrades', label: 'Upgrades' },
]
const flowIcons = [Radio, Layers3, Cpu, Lightbulb]
const upgradeIcons = [Layers3, Sparkles]

function ProjectOverview({ project }) {
  const { guide, projectFunctions, learningOutcomes } = project
  const architecture = [
    ['Sensor / Input', projectFunctions.input],
    ['Processing / Controller', projectFunctions.controller],
    ['Output', projectFunctions.output],
    ['Memory / Data', projectFunctions.memory],
  ]

  return (
    <div className="project-modal-stack">
      <section>
        <h3>Project Overview</h3>
        <p>{guide.overview}</p>
      </section>
      <section>
        <h3>How It Works</h3>
        <p>{guide.operation}</p>
        <h4>System Flow</h4>
        <ol className="project-modal-flow">
          {guide.flow.map((label, index) => {
            const Icon = flowIcons[index] ?? Layers3
            return (
              <li key={label}>
                <span><Icon size={16} aria-hidden="true" />{label}</span>
                {index < guide.flow.length - 1 && <ChevronRight size={16} aria-hidden="true" />}
              </li>
            )
          })}
        </ol>
      </section>
      <section>
        <h3>System Architecture</h3>
        <dl className="project-modal-architecture">
          {architecture.map(([label, value]) => value && (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </section>
      <div className="project-modal-pair">
        <section>
          <h3>What You Will Learn</h3>
          <ul>{learningOutcomes.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section>
          <h3>Real-World Applications</h3>
          <ul>{guide.applications.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      </div>
    </div>
  )
}

function ProjectGuide({ guide }) {
  return (
    <div className="project-modal-stack">
      <section>
        <h3>Build Guide</h3>
        <ol className="project-modal-steps">
          {guide.steps.map(([title, detail]) => (
            <li key={title}><h4>{title}</h4><p>{detail}</p></li>
          ))}
        </ol>
      </section>
      <section>
        <h3>Expected Result</h3>
        <p>{guide.result}</p>
      </section>
      <section>
        <h3>Common Mistakes</h3>
        <ul className="project-modal-tips">{guide.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
      </section>
      <section className="project-modal-safety">
        <ShieldCheck size={21} aria-hidden="true" />
        <div><h3>Safety & Compatibility</h3><p>{guide.safety}</p></div>
      </section>
    </div>
  )
}

function ProjectUpgrades({ guide }) {
  return (
    <section>
      <h3>Take Your Project Further</h3>
      <div className="project-modal-pair project-modal-upgrades">
        {guide.upgrades.map(([title, detail, needs], index) => {
          const Icon = upgradeIcons[index % upgradeIcons.length]
          return (
            <article key={title}>
              <Icon size={22} aria-hidden="true" />
              <h4>{title}</h4>
              <p>{detail}</p>
              <small><strong>You’ll need</strong> {needs}</small>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function ProjectComponents({
  requiredParts,
  optionalParts,
  cartLines,
  selectedProductSlugs,
  onToggleProduct,
  onChangeQuantity,
  unavailableComponentCount,
  onAddAvailableParts,
  onAddWithMissingParts,
  cartMessage,
}) {
  const availableRequired = requiredParts.filter(({ inStock }) => inStock).length
  const prices = summarizeProjectPrices(cartLines)
  const quantities = new Map(cartLines.map(({ product, quantity }) => [product.product_id, quantity]))
  const listProps = { selectedProductSlugs, quantities, onToggleProduct, onChangeQuantity }

  return (
    <div className="project-modal-stack">
      <div className="project-modal-availability">
        <label htmlFor="project-availability-progress">
          <strong>{availableRequired} of {requiredParts.length}</strong> required component types available
        </label>
        <progress id="project-availability-progress" value={availableRequired} max={requiredParts.length || 1} />
        <p>Quantities are shown in shop units. A kit or pack counts as one unit.</p>
      </div>
      <ProjectComponentList title="Required Components" components={requiredParts} {...listProps} />
      <ProjectComponentList title="Optional Components" components={optionalParts} {...listProps} />
      <section className="project-modal-price-summary">
        <h3>Pricing Summary</h3>
        <dl>
          <div><dt>Selected available components</dt><dd>{cartLines.length} types · {prices.unitCount} units</dd></div>
          <div><dt>Available components subtotal</dt><dd>{cartLines.length ? formatPriceLkr(prices.subtotal, 'Price on request') : 'No parts selected'}</dd></div>
          <div><dt>Missing components</dt><dd>{unavailableComponentCount} types</dd></div>
        </dl>
        {(unavailableComponentCount > 0 || prices.unpricedCount > 0) && (
          <p>Additional sourcing or unconfirmed prices may apply. The subtotal includes confirmed prices only.</p>
        )}
        <p>Can’t find a component? We’ll help you source it.</p>
        <div className="project-build-cart-buttons">
          <button className="btn btn-secondary" type="button" onClick={onAddAvailableParts} disabled={!cartLines.length}>
            <ShoppingCart aria-hidden="true" size={18} /> Add Available Parts to Cart
          </button>
          {unavailableComponentCount > 0 && (
            <button className="btn btn-outline" type="button" onClick={onAddWithMissingParts}>
              {cartLines.length ? 'Add Available & Missing Parts to Cart' : 'Add Missing Parts to Cart'}
            </button>
          )}
        </div>
        <div className="project-modal-cart-message" role="status">{cartMessage}</div>
      </section>
    </div>
  )
}

function ProjectBuildModal({ project, requiredParts, restoreFocusTo, onCustomize, onClose, ...componentProps }) {
  const dialog = useRef(null)
  const closeButton = useRef(null)
  const scroller = useRef(null)
  const quickInfo = useRef(null)
  const [activeTab, setActiveTab] = useState(0)
  const requiredEstimate = getProjectCartLines(requiredParts)
  const { subtotal, unpricedCount } = summarizeProjectPrices(requiredEstimate)
  const estimateIncomplete = requiredParts.some(({ inStock }) => !inStock)
    || requiredEstimate.some(({ requested, quantity }) => requested > quantity)
    || unpricedCount > 0
  const stats = [
    [Clock3, 'Est. Build Time', project.guide.time],
    [Cpu, 'Component Types', requiredParts.length],
    [Wallet, 'Budget Estimate', formatPriceLkr(subtotal, 'Price on request')],
  ]

  useEffect(() => {
    const element = dialog.current
    const previouslyFocused = restoreFocusTo ?? document.activeElement
    element.showModal()
    closeButton.current.focus()
    return () => {
      element.close()
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true })
      }
    }
  }, [restoreFocusTo])

  function selectTab(index) {
    setActiveTab(index)
    scroller.current.scrollTop = Math.min(scroller.current.scrollTop, quickInfo.current.offsetHeight)
  }

  function handleTabKeys(event) {
    let target
    if (event.key === 'ArrowRight') target = (activeTab + 1) % tabs.length
    else if (event.key === 'ArrowLeft') target = (activeTab + tabs.length - 1) % tabs.length
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = tabs.length - 1
    else return

    event.preventDefault()
    selectTab(target)
    event.currentTarget.querySelectorAll('[role="tab"]')[target].focus()
  }

  return (
    <dialog
      ref={dialog}
      className="project-build-modal"
      aria-labelledby="project-modal-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
      }}
    >
      <header className="project-build-modal-header">
        <div>
          <div className="project-modal-tags">
            <span>{project.difficulty} build</span>
            {project.categories.map((category) => <span key={category}>{category}</span>)}
          </div>
          <h2 id="project-modal-title">{project.name}</h2>
          <p>{project.description}</p>
        </div>
        <button ref={closeButton} className="project-build-modal-close" type="button" onClick={onClose} aria-label="Close project details">
          <X aria-hidden="true" size={21} />
        </button>
      </header>

      <div ref={scroller} className="project-build-modal-content">
        <div ref={quickInfo} className="project-modal-quick-info">
          <dl className="project-modal-stats">
            {stats.map(([Icon, label, value]) => (
              <div key={label}>
                <dt><Icon size={17} aria-hidden="true" /> {label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="project-modal-estimate-note">
            {estimateIncomplete
              ? 'Required parts estimate includes available items with confirmed prices. Additional sourcing costs may apply.'
              : 'Estimate covers required components at current catalog prices.'}
          </p>
        </div>

        <div className="project-modal-tabs" role="tablist" aria-label="Build details" onKeyDown={handleTabKeys}>
          {tabs.map(({ id, label }, index) => (
            <button key={id} id={`project-tab-${id}`} type="button" role="tab"
              aria-selected={index === activeTab} aria-controls={`project-panel-${id}`}
              tabIndex={index === activeTab ? 0 : -1} onClick={() => selectTab(index)}>
              {label}
            </button>
          ))}
        </div>

        {tabs.map(({ id }, index) => (
          <div key={id} id={`project-panel-${id}`} role="tabpanel" aria-labelledby={`project-tab-${id}`}
            hidden={activeTab !== index} tabIndex={activeTab === index ? 0 : -1}>
            {activeTab === index && (
              <>
                {id === 'overview' && <ProjectOverview project={project} />}
                {id === 'components' && <ProjectComponents requiredParts={requiredParts} {...componentProps} />}
                {id === 'guide' && <ProjectGuide guide={project.guide} />}
                {id === 'upgrades' && <ProjectUpgrades guide={project.guide} />}
              </>
            )}
          </div>
        ))}

        <section className="project-modal-customize">
          <div>
            <h3>Make This Project Your Own</h3>
            <p>Customize this project for your assignment, research, or business idea.</p>
          </div>
          <button className="btn btn-secondary" type="button" onClick={onCustomize}>
            <Sparkles size={18} aria-hidden="true" /> Customize with AI Project Builder
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </section>
      </div>
    </dialog>
  )
}

export default ProjectBuildModal
