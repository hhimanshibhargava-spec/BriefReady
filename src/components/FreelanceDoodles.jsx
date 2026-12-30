/**
 * Subtle, warm terracotta/brown hand-drawn editorial doodles representing
 * freelance creative activities. Purely decorative (aria-hidden, pointer-events: none),
 * placed in outer whitespace so they never overlap headings, navigation, inputs,
 * buttons, analysis results, or history controls.
 */

export function HeroDoodles() {
  return (
    <div className="doodle-layer hero-doodles" aria-hidden="true">
      {/* 1. Developer working on a laptop */}
      <svg
        className="doodle doodle-dev"
        width="74"
        height="58"
        viewBox="0 0 74 58"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 10.5C14 9.1 15.1 8 16.5 8H57.5C58.9 8 60 9.1 60 10.5V37.5H14V10.5Z"
          stroke="#9E7E68"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 42.5L12.5 37.5H61.5L67.5 42.5C68 43.2 67.5 44.5 66.2 44.5H7.8C6.5 44.5 6 43.2 6.5 42.5Z"
          stroke="#9E7E68"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M28 19L23 23L28 27"
          stroke="#C9795B"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        <path
          d="M46 19L51 23L46 27"
          stroke="#C9795B"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        <path
          d="M40 16.5L34 29.5"
          stroke="#8E9E8B"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M19 50.5C28 49.5 46 49.5 55 50.5"
          stroke="#C4B5A5"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>

      {/* 2. Designer working on creative artwork */}
      <svg
        className="doodle doodle-designer"
        width="72"
        height="72"
        viewBox="0 0 72 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Easel stand */}
        <path d="M22 60L33 14" stroke="#9E7E68" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M50 60L39 14" stroke="#9E7E68" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M36 48V61" stroke="#B8A695" strokeWidth="1.15" strokeLinecap="round" />
        {/* Canvas */}
        <rect
          x="16"
          y="18"
          width="40"
          height="29"
          rx="2"
          fill="#F6F3EB"
          stroke="#9E7E68"
          strokeWidth="1.25"
        />
        {/* Hand-drawn abstract composition */}
        <path
          d="M22 39C26 30 32 35 37 26C41 20 46 28 50 24"
          stroke="#C9795B"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.85"
        />
        <circle cx="27" cy="26.5" r="3.2" stroke="#8E9E8B" strokeWidth="1.2" />
        {/* Small brush */}
        <path
          d="M58 29L48 40"
          stroke="#8C6750"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M46.5 41.5L48.5 39.5"
          stroke="#C9795B"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      {/* 3. Arranging documents and project notes */}
      <svg
        className="doodle doodle-notes"
        width="74"
        height="68"
        viewBox="0 0 74 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Back document */}
        <rect
          x="10"
          y="12"
          width="32"
          height="42"
          rx="2"
          transform="rotate(-7 10 12)"
          stroke="#B8A695"
          strokeWidth="1.2"
        />
        {/* Front document */}
        <rect
          x="26"
          y="14"
          width="34"
          height="44"
          rx="2"
          fill="#F6F3EB"
          stroke="#9E7E68"
          strokeWidth="1.25"
        />
        <path d="M33 24H53" stroke="#C9795B" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        <path d="M33 31H53" stroke="#9E7E68" strokeWidth="1.15" strokeLinecap="round" />
        <path d="M33 37.5H48" stroke="#9E7E68" strokeWidth="1.15" strokeLinecap="round" />
        <path d="M33 44H44" stroke="#8E9E8B" strokeWidth="1.15" strokeLinecap="round" />
        {/* Tiny paperclip mark */}
        <path
          d="M52 10V19C52 21 50.5 22 49 22C47.5 22 46 21 46 19V11.5"
          stroke="#C9795B"
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.8"
        />
      </svg>

      {/* 4. Sketching ideas */}
      <svg
        className="doodle doodle-sketch"
        width="74"
        height="64"
        viewBox="0 0 74 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Open sketchbook */}
        <path
          d="M8 20C18 16 28 17 36 22C44 17 54 16 64 20V50C54 46 44 47 36 52C28 47 18 46 8 50V20Z"
          stroke="#9E7E68"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path d="M36 22V52" stroke="#B8A695" strokeWidth="1.15" />
        {/* Loose sketch spiral on left page */}
        <path
          d="M17 35C18 30 25 29 27 33C29 37 23 41 20 38C18 36 20 33 23 34"
          stroke="#C9795B"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.85"
        />
        {/* Wire lines on right page */}
        <path d="M43 30H55M43 36H52" stroke="#8E9E8B" strokeWidth="1.15" strokeLinecap="round" />
        {/* Pencil */}
        <path
          d="M62 8L66 12L50 28L45 29.5L46.5 24.5L62 8Z"
          stroke="#9E7E68"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

export function HowItWorksDoodles() {
  return (
    <div className="doodle-layer how-doodles" aria-hidden="true">
      {/* 5. Photography and visual content */}
      <svg
        className="doodle doodle-photo"
        width="74"
        height="58"
        viewBox="0 0 74 58"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M10 20C10 18.3 11.3 17 13 17H23L27 11H47L51 17H61C62.7 17 64 18.3 64 20V46C64 47.7 62.7 49 61 49H13C11.3 49 10 47.7 10 46V20Z"
          stroke="#9E7E68"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <circle cx="37" cy="33" r="10.5" stroke="#9E7E68" strokeWidth="1.25" />
        <circle cx="37" cy="33" r="6" stroke="#C9795B" strokeWidth="1.2" opacity="0.85" />
        <circle cx="55.5" cy="24" r="1.8" fill="#8E9E8B" />
        {/* Subtle viewfinder corner ticks */}
        <path
          d="M4 11V6H9M65 6H70V11M4 47V52H9M65 52H70V47"
          stroke="#B8A695"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </div>
  )
}
