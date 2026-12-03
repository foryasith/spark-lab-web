import { memo } from 'react'
import './ChristmasNavbarDecoration.css'

const colors = [
  'var(--color-gold, #f2b43a)',
  '#fff4d6',
  '#c94b45',
  'var(--color-gold-light, #ffd166)',
  '#438a65',
]

const lights = Array.from({ length: 24 }, (_, index) => {
  const x = (index + 0.5) / 24
  const wireHeight = 4 + 18 * x * (1 - x)
  return {
    '--led-x': `${x * 100}%`,
    '--led-y': `${wireHeight / 24 * 100}%`,
    '--led-color': colors[index % colors.length],
    '--led-delay': `-${(index % 10) * 0.6}s`,
  }
})

const ChristmasNavbarDecoration = memo(function ChristmasNavbarDecoration() {
  return (
    <div className="christmas-navbar-decoration" aria-hidden="true">
      <svg viewBox="0 0 1200 24" preserveAspectRatio="none" focusable="false">
        <path d="M0 4 Q600 13 1200 4" vectorEffect="non-scaling-stroke" />
      </svg>
      {lights.map((style) => (
        <span className="christmas-navbar-led" key={style['--led-x']} style={style} />
      ))}
    </div>
  )
})

export default ChristmasNavbarDecoration
