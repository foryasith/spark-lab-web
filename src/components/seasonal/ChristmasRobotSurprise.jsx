export default function ChristmasRobotSurprise({ ready }) {
  return (
    <div className="christmas-robot-surprise" data-ready={ready} aria-hidden="true">
      <span className="christmas-robot-hat">
        <svg viewBox="0 0 100 65" focusable="false">
          <path d="M14 47C19 22 32 8 50 7c15-1 26 8 38 25L77 38 62 26l13 22Z" fill="#c93638" />
          <path d="M60 24c-1 9 3 17 9 22h9L62 26Z" fill="#a5252c" />
          <path d="M13 46c15-4 43-4 62 0 5 1 7 6 6 10-1 5-5 7-10 6-20-3-38-3-56 0-5 1-9-2-10-6-1-5 3-9 8-10Z" fill="#fff" stroke="#eaded9" strokeWidth="2" />
          <circle cx="86" cy="36" r="9" fill="#fff" stroke="#eaded9" strokeWidth="2" />
        </svg>
      </span>
      {ready && (
        <div className="christmas-robot-bubble">
          <svg viewBox="0 0 240 116" preserveAspectRatio="none" focusable="false">
            <path d="M120 5C56 5 5 25 5 52s51 47 115 47c13 0 25-1 35-3 7 8 19 15 36 17-9-7-14-15-15-21 35-8 59-22 59-40 0-27-51-47-115-47Z" vectorEffect="non-scaling-stroke" />
          </svg>
          <strong>It's Christmas! 🎄</strong>
          <span>Let's build something magical.</span>
        </div>
      )}
    </div>
  )
}
