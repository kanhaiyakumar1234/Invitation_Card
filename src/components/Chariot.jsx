// Decorative chariot: wheels turn, horses gallop, flag flutters.
// The surrounding lane (CSS) drives it across the screen.
function Horse({ x, y, body, mane, delay = 0 }) {
  const leg = (lx, ly, phase) => (
    <g transform={`translate(${lx} ${ly})`}>
      <g className="leg" style={{ animationDelay: `${delay + phase}s` }}>
        <path d="M0 0 L1 22 L-1 40" fill="none" stroke={body} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="-1" cy="41" rx="4" ry="2.4" fill={mane} />
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M14 -2C2 6 -2 22 4 38C10 26 14 18 22 12Z" fill={mane} />
      {leg(22, 12, -0.35)}
      {leg(31, 14, 0)}
      {leg(56, 14, -0.35)}
      {leg(65, 12, 0)}
      <path d="M14 -6C22 -14 52 -14 66 -8C72 -4 72 8 64 14C50 20 26 20 16 12C10 8 10 -2 14 -6Z" fill={body} />
      <path d="M58 -8C62 -22 68 -34 76 -40L88 -32C80 -24 78 -12 74 4Z" fill={body} />
      <path d="M76 -40C82 -46 92 -44 100 -34C104 -28 102 -24 96 -24C90 -24 86 -28 82 -30Z" fill={body} />
      <path d="M80 -42L82 -53L86 -43Z" fill={body} />
      <path d="M60 -10C62 -24 68 -36 76 -42" fill="none" stroke={mane} strokeWidth="5" strokeLinecap="round" />
      <path d="M52 -10C58 -2 66 2 74 2" fill="none" stroke="#e6c878" strokeWidth="3" strokeLinecap="round" />
      <circle cx="66" cy="0" r="3" fill="#e6c878" />
      <circle cx="90" cy="-34" r="1.5" fill="#1b0a05" />
    </g>
  );
}

function Wheel({ cx }) {
  const spokes = [0, 45, 90, 135];
  return (
    <g className="wheel">
      <circle cx={cx} cy="120" r="22" fill="none" stroke="#e6c878" strokeWidth="4" />
      <circle cx={cx} cy="120" r="19" fill="none" stroke="#8a5a14" strokeWidth="1.2" />
      {spokes.map((a) => (
        <line
          key={a}
          x1={cx}
          y1="99"
          x2={cx}
          y2="141"
          stroke="#c9a24b"
          strokeWidth="2.5"
          transform={`rotate(${a} ${cx} 120)`}
        />
      ))}
      <circle cx={cx} cy="120" r="5" fill="#9b1b30" stroke="#e6c878" strokeWidth="2" />
    </g>
  );
}

export default function Chariot() {
  const beads = [];
  for (let x = 20; x <= 148; x += 12) beads.push(x);
  return (
    <svg className="chariot-svg" viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <ellipse cx="165" cy="144" rx="150" ry="4" fill="#000" opacity="0.14" />
      <path d="M150 104L240 94" stroke="#b8862b" strokeWidth="4" strokeLinecap="round" />

      <Horse x={192} y={84} body="#b9672c" mane="#3a1a08" delay={-0.2} />
      <Horse x={206} y={88} body="#7a3b12" mane="#241005" />

      <Wheel cx={52} />
      <Wheel cx={118} />

      <path d="M14 96H152L146 118H22Z" fill="#9b1b30" stroke="#e6c878" strokeWidth="3" strokeLinejoin="round" />
      <path d="M30 106H136" stroke="#e6c878" strokeWidth="1.5" strokeDasharray="2 5" strokeLinecap="round" />

      <path d="M58 96V76C58 70 66 68 72 70L74 96Z" fill="#e07a1f" />
      <circle cx="65" cy="62" r="6" fill="#f0c29a" />
      <path d="M59 59C60 53 70 53 71 59C68 57 62 57 59 59Z" fill="#2a1408" />
      <path d="M94 96L96 76C98 69 108 68 112 74L112 96Z" fill="#c2185b" />
      <circle cx="104" cy="62" r="6" fill="#f0c29a" />
      <path d="M98 60C99 53 110 53 110 60C108 56 101 56 98 60Z" fill="#2a1408" />
      <path d="M98 64C95 74 96 86 98 92" fill="none" stroke="#2a1408" strokeWidth="3" strokeLinecap="round" />

      <path d="M26 96V46M140 96V46" stroke="#e6c878" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 48Q83 -2 156 48Q83 38 10 48Z" fill="#b81f38" stroke="#e6c878" strokeWidth="3" strokeLinejoin="round" />
      {beads.map((x) => (
        <circle key={x} cx={x} cy="51" r="2.4" fill="#e6c878" />
      ))}
      <circle cx="83" cy="20" r="4" fill="#e6c878" />
      <path d="M83 20V4" stroke="#e6c878" strokeWidth="2" strokeLinecap="round" />
      <path className="flag" d="M83 4L106 9L83 15Z" fill="#ff9a1f" />
    </svg>
  );
}
