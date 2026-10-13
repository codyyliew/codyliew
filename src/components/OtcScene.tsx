const TREES = [40, 120, 210, 330, 470, 560, 690, 800, 910, 1010, 1120];

export default function OtcScene() {
  return (
    <svg
      className="otc-scene"
      viewBox="0 0 1200 400"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="otc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1d26" />
          <stop offset="0.6" stopColor="#12362f" />
          <stop offset="1" stopColor="#1d4a36" />
        </linearGradient>
      </defs>
      <rect width="1200" height="400" fill="url(#otc-sky)" />
      <circle cx="930" cy="95" r="34" fill="#f5e6b3" opacity="0.9" />
      <path d="M0 290 L170 150 L260 230 L400 110 L560 260 L700 170 L860 270 L1020 140 L1200 250 V400 H0Z" fill="#17402f" />
      <path d="M0 330 L130 250 L250 310 L420 220 L600 320 L780 240 L960 320 L1200 230 V400 H0Z" fill="#1b5139" />
      {TREES.map((x, i) => (
        <path
          key={x}
          d={`M${x} 372 l-${16 + (i % 3) * 4} 0 l${16 + (i % 3) * 4} -${60 + (i % 4) * 14} l${16 + (i % 3) * 4} ${60 + (i % 4) * 14}Z`}
          fill="#0f3325"
        />
      ))}
      <path d="M0 372 Q300 352 600 370 T1200 366 V400 H0Z" fill="#2f6b3f" />
      <path d="M0 388 Q400 374 800 388 T1200 384 V400 H0Z" fill="#25562f" />
    </svg>
  );
}
