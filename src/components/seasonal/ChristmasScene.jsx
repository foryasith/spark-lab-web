import { useState } from 'react'
import { Snowflake } from 'lucide-react'
import './ChristmasScene.css'

const flakes = [4, 12, 21, 32, 42, 54, 64, 72, 81, 90, 97]

function SnowflakeIcon({ source }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <>
      {source && (
        <img src={source} alt="" hidden={!loaded}
          onLoad={() => setLoaded(true)} onError={() => setLoaded(false)} />
      )}
      {!loaded && <Snowflake />}
    </>
  )
}

export function ChristmasSleigh({ source }) {
  return (
    <img className="christmas-sleigh" src={source} alt=""
      onError={(event) => { event.currentTarget.hidden = true }} />
  )
}

export default function ChristmasScene({ event, compact = false }) {
  const [paused, setPaused] = useState(false)

  return (
    <>
      <div className="christmas-scene" data-compact={compact} data-paused={paused} aria-hidden="true">
        {flakes.map((left, index) => {
          const icons = event.snowflakeImages
          const icon = icons.length ? icons[index % icons.length] : null
          return (
            <span className="christmas-flake" key={left} style={{
              '--flake-left': `${left}%`,
              '--flake-mobile-left': `${8 + index * 16}%`,
              '--flake-rest-top': `${4 + index % 3 * 3}px`,
              '--flake-duration': `${9 + index % 4 * 3}s`,
              '--flake-delay': `-${index * 2.7}s`,
              '--flake-size': `${16 + index % 4 * 5}px`,
            }}>
              <SnowflakeIcon key={icon} source={icon} />
            </span>
          )
        })}
        {!compact && event.sleighImage && (
          <ChristmasSleigh key={event.sleighImage} source={event.sleighImage} />
        )}
      </div>
      <button className="christmas-motion-toggle" type="button" onClick={() => setPaused(!paused)}>
        {paused ? 'Resume snow' : 'Pause snow'}
      </button>
    </>
  )
}
