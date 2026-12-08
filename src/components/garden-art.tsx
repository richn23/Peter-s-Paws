// Small decorative drawings for the Gardens theme: a jasmine flower,
// a leafy vine and the Peter's Paws paw logo.

export function Jasmine({ size = 20, className, outline }: { size?: number; className?: string; outline?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <g fill="#FFFDF6" stroke={outline} strokeWidth={outline ? 0.5 : undefined}>
        <circle cx="12" cy="6.3" r="3.3" />
        <circle cx="17.4" cy="10.2" r="3.3" />
        <circle cx="15.3" cy="16.6" r="3.3" />
        <circle cx="8.7" cy="16.6" r="3.3" />
        <circle cx="6.6" cy="10.2" r="3.3" />
      </g>
      <circle cx="12" cy="12" r="2.4" fill="#F2C94C" />
    </svg>
  );
}

function JasmineAt({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g fill="#FFFDF6">
        <circle cx="12" cy="6.3" r="3.3" />
        <circle cx="17.4" cy="10.2" r="3.3" />
        <circle cx="15.3" cy="16.6" r="3.3" />
        <circle cx="8.7" cy="16.6" r="3.3" />
        <circle cx="6.6" cy="10.2" r="3.3" />
      </g>
      <circle cx="12" cy="12" r="2.4" fill="#F2C94C" />
    </g>
  );
}

export function JasmineVine({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      width="170"
      height="150"
      viewBox="0 0 170 150"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path d="M10 140 C50 110 70 70 120 50 S160 10 170 0" stroke="#4E8A5C" strokeWidth="2" fill="none" />
      <g fill="#3F7A4E">
        <ellipse cx="40" cy="112" rx="11" ry="5" transform="rotate(-35 40 112)" />
        <ellipse cx="62" cy="96" rx="11" ry="5" transform="rotate(30 62 96)" />
        <ellipse cx="86" cy="70" rx="12" ry="5" transform="rotate(-40 86 70)" />
        <ellipse cx="112" cy="62" rx="11" ry="5" transform="rotate(25 112 62)" />
        <ellipse cx="136" cy="34" rx="11" ry="5" transform="rotate(-30 136 34)" />
        <ellipse cx="150" cy="22" rx="10" ry="4.5" transform="rotate(35 150 22)" />
      </g>
      <JasmineAt x={66} y={72} scale={0.92} />
      <JasmineAt x={120} y={36} scale={0.84} />
      <JasmineAt x={28} y={100} scale={0.66} />
      <JasmineAt x={146} y={4} scale={0.66} />
      <JasmineAt x={96} y={46} scale={0.5} />
    </svg>
  );
}

export function PawLogo({ size = 40 }: { size?: number }) {
  const icon = Math.round(size * 0.6);
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-jasmine"
      style={{ width: size, height: size }}
    >
      <svg width={icon} height={icon} viewBox="0 0 24 24" fill="#2F6B3F" aria-hidden="true">
        <ellipse cx="12" cy="16" rx="5" ry="4" />
        <circle cx="6" cy="10" r="2.2" />
        <circle cx="10" cy="6.5" r="2.2" />
        <circle cx="14" cy="6.5" r="2.2" />
        <circle cx="18" cy="10" r="2.2" />
      </svg>
    </span>
  );
}
