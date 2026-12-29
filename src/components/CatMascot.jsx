function CatMascot() {
  return (
    <div className="cat-mascot" aria-hidden="true">
      <svg
        width="64"
        height="52"
        viewBox="0 0 64 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="cat-svg"
      >
        {/* Subtle wagging tail */}
        <path
          className="cat-tail"
          d="M46 38C52 38 56 34 55 27C54.5 23.5 52.5 22 51 23"
          stroke="#9A6246"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Body */}
        <ellipse cx="32" cy="36" rx="15" ry="11" fill="#A66A4B" />
        {/* Warm belly patch */}
        <ellipse cx="29" cy="39" rx="7.5" ry="6" fill="#D4A68A" />
        {/* Head */}
        <circle cx="24" cy="22" r="11.5" fill="#A66A4B" />
        {/* Ears */}
        <path d="M15 16L13.5 6.5L21.5 12.5Z" fill="#A66A4B" />
        <path d="M16 14.5L15 8.8L20 12.5Z" fill="#D4A68A" />
        <path d="M26 12L33 6.5L32.5 16Z" fill="#A66A4B" />
        <path d="M27.5 12.2L31.5 9L31.2 14.5Z" fill="#D4A68A" />
        {/* Gentle forehead stripes */}
        <path d="M22.5 12.5L23.2 16" stroke="#7A4932" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M25.2 12.6L24.8 15.8" stroke="#7A4932" strokeWidth="1.4" strokeLinecap="round" />
        {/* Eyes (subtle blink via CSS) */}
        <g className="cat-eyes">
          <circle cx="19.5" cy="22" r="1.6" fill="#2A241E" />
          <circle cx="27.5" cy="22" r="1.6" fill="#2A241E" />
          <circle cx="19.9" cy="21.4" r="0.5" fill="#FBF9F4" />
          <circle cx="27.9" cy="21.4" r="0.5" fill="#FBF9F4" />
        </g>
        {/* Nose & subtle smile */}
        <path d="M22.6 25.2L24.4 25.2L23.5 26.4Z" fill="#C9795B" />
        <path
          d="M21.8 27.1C22.4 27.9 23.1 27.8 23.5 27.1C23.9 27.8 24.6 27.9 25.2 27.1"
          stroke="#593524"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {/* Whiskers */}
        <path d="M16 24.5L10.5 23.5M16 26.2L10.5 27" stroke="#7A4932" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
        <path d="M31 24.5L36.5 23.5M31 26.2L36.5 27" stroke="#7A4932" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
        {/* Paws */}
        <ellipse cx="22" cy="46.2" rx="4.2" ry="2.4" fill="#8C563B" />
        <ellipse cx="32" cy="46.4" rx="4.2" ry="2.4" fill="#8C563B" />
        {/* Tiny sage collar tag */}
        <path d="M17.5 31.2C21.5 33.4 26.5 33.4 31 31.2" stroke="#24483C" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="33.8" r="1.9" fill="#C9795B" />
      </svg>
    </div>
  )
}

export default CatMascot
