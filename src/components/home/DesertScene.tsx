/** An original, illustrated desert at golden hour: sky, sun, and layered dunes. Fills its parent. */
const DesertScene = () => (
  <svg viewBox="0 0 300 640" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
    <defs>
      <linearGradient id="ds-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9fb8c8" />
        <stop offset="0.2" stopColor="#e9cfb0" />
        <stop offset="0.32" stopColor="#f2c79a" />
      </linearGradient>
      <radialGradient id="ds-sun" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff6e6" />
        <stop offset="0.4" stopColor="#ffe3b8" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffe3b8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ds-dune-far" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d99a6c" />
        <stop offset="1" stopColor="#c07a4e" />
      </linearGradient>
      <linearGradient id="ds-dune-mid" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e3a774" />
        <stop offset="1" stopColor="#b8683e" />
      </linearGradient>
      <linearGradient id="ds-dune-near" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0" stopColor="#efbb86" />
        <stop offset="0.55" stopColor="#d58e5a" />
        <stop offset="1" stopColor="#9c5530" />
      </linearGradient>
    </defs>
    <rect width="300" height="640" fill="url(#ds-sky)" />
    {/* The card shows only the top half of the phone, so the landscape sits high. */}
    <g transform="translate(0 -170)">
    <circle cx="190" cy="300" r="70" fill="url(#ds-sun)" />
    <path d="M0 330 C60 300 110 320 160 305 C210 290 250 310 300 300 L300 820 L0 820 Z" fill="url(#ds-dune-far)" opacity="0.85" />
    <path d="M0 380 C70 350 120 395 190 360 C240 335 270 350 300 345 L300 820 L0 820 Z" fill="url(#ds-dune-mid)" />
    {/* Main dune with a sharp crest running diagonally */}
    <path d="M0 470 C80 420 140 440 200 400 C240 375 275 385 300 380 L300 820 L0 820 Z" fill="url(#ds-dune-near)" />
    <path d="M200 400 C215 470 250 540 300 600 L300 380 C275 385 240 375 200 400 Z" fill="#8f4a28" opacity="0.35" />
    </g>
  </svg>
);

export default DesertScene;
