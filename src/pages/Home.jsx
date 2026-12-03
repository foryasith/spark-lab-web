import FeaturedProducts from '../components/home/FeaturedProducts'
import Hero from '../components/home/Hero'
import Reviews from '../components/reviews/Reviews'
import { reviewsEnabled } from '../config/reviews.js'
import useSeo from '../hooks/useSeo'

function Home() {
  const { activeTheme } = useOutletContext()
  useSeo({
    title: 'Spark Lab | IoT, Robotics & Electronics Components Sri Lanka',
    description:
      'Shop electronics, IoT, robotics and maker components for student projects and innovative builds with Spark Lab Sri Lanka.',
  })

  return (
    <>
      <Hero seasonalTheme={activeTheme} />
      <FeaturedProducts />
      {reviewsEnabled && <Reviews featured />}
    </>
  )
}

export default Home
import { useOutletContext } from 'react-router-dom'
