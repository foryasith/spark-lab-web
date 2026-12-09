import { useEffect, useMemo, useState } from 'react'
import {
  BellRing,
  Bot,
  BookOpen,
  CarFront,
  CloudSun,
  DoorOpen,
  Droplets,
  Fan,
  Flame,
  Hand,
  HeartPulse,
  House,
  LayoutGrid,
  Lamp,
  Leaf,
  Lightbulb,
  LockKeyhole,
  PencilLine,
  RadioTower,
  Sprout,
  Star,
  Trash2,
  Waves,
} from 'lucide-react'
import AiProjectAdvisor from '../components/project/AiProjectAdvisor'
import ProjectBuildModal from '../components/project/ProjectBuildModal'
import ProjectCard from '../components/project/ProjectCard'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import LoadingState from '../components/common/LoadingState'
import { projectCategories, projects } from '../data/projects'
import useCatalog from '../hooks/useCatalog'
import useCart from '../hooks/useCart'
import useSeo from '../hooks/useSeo'
import analytics from '../utils/analytics'
import { getAllowedQuantity } from '../utils/cartStorage'
import { createProjectIdeaPrefill, getProjectCartLines, resolveProjectComponents } from '../utils/projectBuild'
import { loadStarredProjectIds, saveStarredProjectIds } from '../utils/projectStorage'
import './ProjectBuilder.css'

const projectIcons = {
  'street-light': Lamp,
  door: DoorOpen,
  dustbin: Trash2,
  fan: Fan,
  fire: Flame,
  greenhouse: Leaf,
  health: HeartPulse,
  home: House,
  leak: Droplets,
  learning: BookOpen,
  lock: LockKeyhole,
  parking: CarFront,
  pump: Waves,
  robot: Bot,
  plant: Sprout,
  sanitizer: Hand,
  water: BellRing,
  weather: CloudSun,
  rfid: RadioTower,
}

const PROJECT_BUILDER_MODE_STORAGE_KEY = 'spark-lab-project-builder-mode'
const STARRED_CATEGORY = 'starred'

function loadSharedProjectId() {
  const id = new URLSearchParams(window.location.search).get('project')
  return projects.find((project) => project.id === id)?.id
}

function loadBuilderMode() {
  try {
    return globalThis.localStorage?.getItem(PROJECT_BUILDER_MODE_STORAGE_KEY) === 'custom'
      ? 'custom'
      : 'explore'
  } catch {
    return 'explore'
  }
}

function saveBuilderMode(mode) {
  try {
    globalThis.localStorage?.setItem(PROJECT_BUILDER_MODE_STORAGE_KEY, mode)
  } catch {
    // The builder remains usable when browser storage is unavailable.
  }
}

function ProjectBuilder() {
  useSeo({
    title: 'AI Project Builder & Component Advisor | Spark Lab',
    description:
      'Get AI recommendations for your electronics and IoT project ideas, match catalog components, and submit request lists to Spark Lab.',
  })
  const [selectedProjectId, setSelectedProjectId] = useState(loadSharedProjectId)
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(Boolean(selectedProjectId))
  const [builderMode, setBuilderMode] = useState(() => selectedProjectId ? 'explore' : loadBuilderMode())
  const [projectCategory, setProjectCategory] = useState('')
  const [starredProjectIds, setStarredProjectIds] = useState(loadStarredProjectIds)
  const showingStarred = projectCategory === STARRED_CATEGORY
  const visibleProjects = projects.filter(({ id, categories }) => {
    if (showingStarred) return starredProjectIds.has(id)
    return !projectCategory || categories?.includes(projectCategory)
  })
  const emptyProjectState = showingStarred
    ? { title: 'No starred projects yet.', message: 'Tap the star on any project card to save it here.' }
    : projectCategory
      ? { title: 'No projects in this category.', message: 'Choose another category or view all projects.' }
      : { title: 'No project ideas yet.', message: 'New Spark Lab project ideas are being prepared.' }

  useEffect(() => {
    saveStarredProjectIds(starredProjectIds)
  }, [starredProjectIds])

  useEffect(() => {
    analytics.trackProjectBuilderOpened(builderMode)
    saveBuilderMode(builderMode)
  }, [builderMode])
  const [projectComponentSelection, setProjectComponentSelection] = useState({
    projectId: null,
    slugs: new Set(),
  })
  const [projectQuantities, setProjectQuantities] = useState(() => new Map())
  const [customProjectIdea, setCustomProjectIdea] = useState(null)
  const [projectTrigger, setProjectTrigger] = useState(null)
  const [cartMessage, setCartMessage] = useState('')
  const { addToCart, cartItems, setMissingComponents } = useCart()
  const { products, isLoading, error, reload } = useCatalog()

  const activeProductsBySlug = useMemo(
    () =>
      new Map(
        products.map((product) => [product.slug, product]),
      ),
    [products],
  )

  const selectedProject =
    projects.find((project) => project.id === selectedProjectId) ?? projects[0]

  const requiredParts = useMemo(() => resolveProjectComponents(
    selectedProject?.requiredComponents ?? [], activeProductsBySlug,
  ), [activeProductsBySlug, selectedProject])
  const optionalParts = useMemo(() => resolveProjectComponents(
    selectedProject?.optionalComponents ?? [], activeProductsBySlug,
  ), [activeProductsBySlug, selectedProject])
  const projectParts = useMemo(() => [...requiredParts, ...optionalParts], [requiredParts, optionalParts])
  const defaultProjectProductSlugs = useMemo(() => new Set(projectParts
    .filter(({ inStock }) => inStock)
    .map(({ product }) => product.slug)), [projectParts])

  const selectedProductSlugs =
    projectComponentSelection.projectId === selectedProject?.id
      ? projectComponentSelection.slugs
      : defaultProjectProductSlugs

  const cartLines = useMemo(() => getProjectCartLines(projectParts, selectedProductSlugs, projectQuantities),
    [projectParts, selectedProductSlugs, projectQuantities])
  const unavailableParts = projectParts.filter(({ inStock }) => !inStock)

  const handleProjectSelect = (projectId, trigger) => {
    setProjectTrigger(trigger)
    setSelectedProjectId(projectId)
    setProjectComponentSelection({ projectId: null, slugs: new Set() })
    setProjectQuantities(new Map())
    setCartMessage('')
    setIsProjectModalOpen(true)
  }

  function handleProjectQuantity(product, quantity) {
    setProjectQuantities((current) => new Map(current).set(product.slug, getAllowedQuantity(product, quantity)))
    setCartMessage('')
  }

  function customizeProject() {
    setCustomProjectIdea(createProjectIdeaPrefill(selectedProject))
    setIsProjectModalOpen(false)
    setBuilderMode('custom')
  }

  function toggleStarredProject(projectId) {
    setStarredProjectIds((currentIds) => {
      const nextIds = new Set(currentIds)
      if (nextIds.has(projectId)) nextIds.delete(projectId)
      else nextIds.add(projectId)
      return nextIds
    })
  }

  const handleToggleProduct = (productSlug) => {
    setProjectComponentSelection((currentSelection) => {
      const currentSlugs =
        currentSelection.projectId === selectedProject?.id
          ? currentSelection.slugs
          : defaultProjectProductSlugs
      const nextSlugs = new Set(currentSlugs)
      if (nextSlugs.has(productSlug)) nextSlugs.delete(productSlug)
      else nextSlugs.add(productSlug)
      return { projectId: selectedProject?.id ?? null, slugs: nextSlugs }
    })
    setCartMessage('')
  }

  function addProjectParts(includeMissing) {
    let unitsAdded = 0
    for (const { product, quantity } of cartLines) {
      const inCart = cartItems.find((item) => item.product.product_id === product.product_id)?.quantity ?? 0
      const quantityToAdd = getAllowedQuantity(product, inCart + quantity) - inCart
      if (quantityToAdd <= 0) continue
      addToCart(product, quantityToAdd)
      unitsAdded += quantityToAdd
    }

    if (includeMissing) {
      const names = unavailableParts.map(({ name, quantity }) => quantity > 1 ? `${quantity} × ${name}` : name)
      setMissingComponents((current) => [...new Set([...current, ...names])])
      setCartMessage(unitsAdded > 0
        ? 'Selected parts and missing part requests added to your cart.'
        : 'Missing part requests added to your cart.')
    } else {
      setCartMessage(unitsAdded > 0 ? 'Selected parts added to your cart.' : 'The available stock is already in your cart.')
    }
  }

  return (
    <div className="project-builder-page tech-grid">
      <section className="project-builder-intro section">
        <div className="container">
          <span className="project-builder-eyebrow">Project Builder</span>
          <h1>Build Your Next Project</h1>
          <p>
            Choose a project idea, explore the suggested components and start
            turning what you learn into a working build.
          </p>
          <div className="project-builder-modes" role="tablist" aria-label="Project builder mode">
            <button
              type="button"
              role="tab"
              aria-selected={builderMode === 'explore'}
              className={builderMode === 'explore' ? 'is-active' : ''}
              onClick={() => {
                setCustomProjectIdea(null)
                setBuilderMode('explore')
              }}
            >
              <LayoutGrid aria-hidden="true" size={18} />
              Explore Projects
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={builderMode === 'custom'}
              className={builderMode === 'custom' ? 'is-active' : ''}
              onClick={() => {
                setIsProjectModalOpen(false)
                setBuilderMode('custom')
              }}
            >
              <PencilLine aria-hidden="true" size={18} />
              Build Your Own Idea
            </button>
          </div>
        </div>
      </section>

      {builderMode === 'explore' ? (
        <section className="project-builder-content section" aria-labelledby="project-ideas-title">
        <div className="container">
          <div className="project-builder-section-heading">
            <div>
              <span>Choose a build</span>
              <h2 id="project-ideas-title">Project Ideas</h2>
            </div>
            <p>Start with one of these practical student and maker projects.</p>
          </div>

          {!isLoading && !error && projects.length > 0 && (
            <div className="project-category-options" role="group" aria-label="Project categories">
              {['', ...projectCategories].map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={projectCategory === category}
                  onClick={() => setProjectCategory(category)}
                >
                  {category || 'All Projects'}
                </button>
              ))}
              <button type="button" aria-pressed={showingStarred} onClick={() => setProjectCategory(STARRED_CATEGORY)}>
                <Star aria-hidden="true" size={16} />
                Starred
              </button>
              <p className="sr-only" role="status">{visibleProjects.length} project ideas shown</p>
            </div>
          )}

          {isLoading ? (
            <LoadingState message="Loading project components..." />
          ) : error ? (
            <ErrorState onRetry={reload} />
          ) : visibleProjects.length > 0 ? (
            <div className="project-builder-grid">
              {visibleProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  Icon={projectIcons[project.icon] ?? Lightbulb}
                  isSelected={isProjectModalOpen && project.id === selectedProject?.id}
                  isStarred={starredProjectIds.has(project.id)}
                  onSelect={(event) => handleProjectSelect(project.id, event.currentTarget)}
                  onToggleStar={() => toggleStarredProject(project.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState {...emptyProjectState} />
          )}

          {isProjectModalOpen && selectedProject && !isLoading && !error && (
            <ProjectBuildModal
              key={selectedProject.id}
              project={selectedProject}
              requiredParts={requiredParts}
              optionalParts={optionalParts}
              cartLines={cartLines}
              selectedProductSlugs={selectedProductSlugs}
              onToggleProduct={handleToggleProduct}
              onChangeQuantity={handleProjectQuantity}
              onAddAvailableParts={() => addProjectParts(false)}
              onAddWithMissingParts={() => addProjectParts(true)}
              cartMessage={cartMessage}
              unavailableComponentCount={unavailableParts.length}
              restoreFocusTo={projectTrigger}
              onCustomize={customizeProject}
              onClose={() => setIsProjectModalOpen(false)}
            />
          )}
        </div>
        </section>
      ) : (
        <section className="custom-project-section section" aria-labelledby="custom-project-title">
          <div className="container">
            <header className="project-builder-section-heading">
              <div>
                <span>Have Your Own Project Idea?</span>
                <h2 id="custom-project-title">Tell Us What You Want to Build</h2>
              </div>
              <p>
                Describe your idea and Spark Lab can help you identify the
                components and technology you may need.
              </p>
            </header>

            <AiProjectAdvisor initialIdea={customProjectIdea} />
          </div>
        </section>
      )}
    </div>
  )
}

export default ProjectBuilder
