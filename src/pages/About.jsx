import { Boxes, CircleArrowRight, Headphones, Lightbulb, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import Reviews from '../components/reviews/Reviews'
import { reviewsEnabled } from '../config/reviews.js'
import useSeo from '../hooks/useSeo'
import './About.css'

const quickLinks = [
  {
    title: 'Shop Components',
    description: 'Boards, sensors, modules and maker essentials.',
    to: '/shop',
    Icon: Boxes,
  },
  {
    title: 'Explore Categories',
    description: 'Find the right part for your next build.',
    to: '/categories',
    Icon: Wrench,
  },
  {
    title: 'Project Builder',
    description: 'Plan a project and get component guidance.',
    to: '/project-builder',
    Icon: Lightbulb,
  },
  {
    title: 'Project Support',
    description: 'Talk to Spark Lab about your project idea.',
    to: '/project-support',
    Icon: Headphones,
  },
]

function About() {
  useSeo({
    title: 'About Spark Lab | Build. Test. Innovate.',
    description: 'Spark Lab helps students, makers and innovators build practical electronics, IoT and robotics projects.',
  })

  return (
    <div className="about-page tech-background">
      <section className="about-hero section">
        <div className="container about-hero-layout">
          <div>
            <span className="about-eyebrow">About Spark Lab</span>
            <h1>Build better ideas, one project at a time.</h1>
            <p>
              Spark Lab brings together electronics, IoT, robotics and practical
              guidance for students, makers and innovators in Sri Lanka.
            </p>
            <div className="about-hero-actions">
              <Link className="btn btn-secondary" to="/shop">Shop Components</Link>
              <Link className="btn btn-outline" to="/project-builder">Start a Project</Link>
            </div>
          </div>
          <div className="about-purpose-grid">
            <section className="about-purpose-card" aria-labelledby="about-vision-title">
              <h2 id="about-vision-title">Our Vision</h2>
              <p>To be the trusted partner that helps people turn their ideas into reality.</p>
            </section>
            <section className="about-purpose-card" aria-labelledby="about-mission-title">
              <h2 id="about-mission-title">Our Mission</h2>
              <p>
                To provide quality electronics, IoT, and robotics products and support customers
                from their first idea to the final build. We help customers explore options,
                choose the right components, and source parts that are unavailable on our site.
              </p>
            </section>
          </div>
        </div>
      </section>

      {reviewsEnabled && <Reviews />}

      <section className="about-quick-section section" aria-labelledby="about-quick-title">
        <div className="container">
          <header className="about-section-heading">
            <span className="about-eyebrow">Quick Access</span>
            <h2 id="about-quick-title">What would you like to do?</h2>
          </header>
          <div className="about-quick-grid">
            {quickLinks.map(({ title, description, to, Icon }) => (
              <Link className="about-quick-card" to={to} key={title}>
                <span className="about-quick-icon"><Icon aria-hidden="true" size={22} strokeWidth={1.6} /></span>
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
                <CircleArrowRight aria-hidden="true" size={20} />
              </Link>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}

export default About
