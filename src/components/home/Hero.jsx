import { useState } from 'react'
import { GraduationCap, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import makerHeroImage from '../../assets/images/spark-lab-maker-hero.webp'
import obstacleRobotImage from '../../assets/images/spark-lab-obstacle-robot.webp'
import ChristmasScene, { ChristmasSleigh } from '../seasonal/ChristmasScene'
import ChristmasRobotSurprise from '../seasonal/ChristmasRobotSurprise'
import './Hero.css'

const trustItems = [
  { label: 'Islandwide Delivery', Icon: Truck },
  { label: 'Student Friendly', Icon: GraduationCap },
  { label: 'Quality Components', Icon: ShieldCheck },
]

function Hero({ seasonalTheme }) {
  const [assemblyComplete, setAssemblyComplete] = useState(false)
  const [robotLoaded, setRobotLoaded] = useState(false)

  function handleAssemblyEnd(event) {
    if (event.target === event.currentTarget && event.animationName === 'hero-assembly-ready') {
      setAssemblyComplete(true)
    }
  }

  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
      {seasonalTheme?.theme === 'christmas' && <ChristmasScene event={seasonalTheme} />}
      <div className="container hero-layout">
        <div className="hero-content">
          <h1 id="home-hero-title" className="hero-title">
            Turn Your Ideas
            <span className="hero-title-accent">Into Real Projects.</span>
          </h1>
          <p className="hero-description">
            Find electronics, IoT components, robotics parts and maker tools for
            your next build — made for students, makers and innovators.
          </p>

          {seasonalTheme?.theme === 'christmas' && seasonalTheme.sleighImage && (
            <div className="christmas-mobile-sleigh-lane" aria-hidden="true">
              <ChristmasSleigh key={seasonalTheme.sleighImage} source={seasonalTheme.sleighImage} />
            </div>
          )}

          <div className="hero-actions">
            <Link className="btn btn-primary" to="/shop">
              Shop Components
            </Link>
            <Link className="btn btn-outline" to="/project-builder">
              Explore Projects
            </Link>
          </div>

          <ul className="hero-trust-list" aria-label="Why shop with Spark Lab">
            {trustItems.map(({ label, Icon }) => (
              <li key={label}>
                <span className="hero-trust-icon">
                  <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit" aria-hidden="true" />
          <div className="hero-image-glow" aria-hidden="true" />
          <div
            className="hero-image-wrap hero-component-assembly"
            onAnimationEnd={handleAssemblyEnd}
            role="img"
            aria-label="Electronics components assembling into a finished obstacle-avoiding robot"
          >
            <img
              className="hero-product-image hero-assembly-part hero-assembly-sensor"
              src={makerHeroImage}
              alt=""
              aria-hidden="true"
            />
            <img
              className="hero-product-image hero-assembly-part hero-assembly-board"
              src={makerHeroImage}
              alt=""
              aria-hidden="true"
            />
            <img
              className="hero-product-image hero-assembly-part hero-assembly-servo"
              src={makerHeroImage}
              alt=""
              aria-hidden="true"
            />
            <img
              className="hero-product-image hero-assembly-part hero-assembly-chassis"
              src={makerHeroImage}
              alt=""
              aria-hidden="true"
            />
            <img
              className="hero-product-image hero-assembly-part hero-assembly-connectors"
              src={makerHeroImage}
              alt=""
              aria-hidden="true"
            />
            <img
              className="hero-product-image hero-final-robot"
              src={obstacleRobotImage}
              onLoad={() => setRobotLoaded(true)}
              alt=""
              aria-hidden="true"
            />
            {seasonalTheme?.theme === 'christmas' && robotLoaded && (
              <ChristmasRobotSurprise ready={assemblyComplete} />
            )}
          </div>
          <span className="hero-circuit-node hero-circuit-node-top" aria-hidden="true" />
          <span className="hero-circuit-node hero-circuit-node-bottom" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

export default Hero
