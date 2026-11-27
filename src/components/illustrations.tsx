// Small spot illustrations for empty states. Drawn for KerjaHub; colors follow the design tokens.

type Variant = "search" | "inbox" | "bookmark" | "board";

const INK = "#13213C";
const SIGNAL = "#FFC23D";
const MIST = "#E6EAF2";
const LINE = "#C9D1E3";

export function EmptyIllustration({ variant, className }: { variant: Variant; className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} width="160" height="120" aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="104" rx="56" ry="8" fill={MIST} />
      {variant === "search" && <SearchScene />}
      {variant === "inbox" && <InboxScene />}
      {variant === "bookmark" && <BookmarkScene />}
      {variant === "board" && <BoardScene />}
    </svg>
  );
}

function Note({ x, y, rotate, lines = 3 }: { x: number; y: number; rotate: number; lines?: number }) {
  return (
    <g transform={`rotate(${rotate} ${x + 22} ${y + 26})`}>
      <rect x={x} y={y} width="44" height="52" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <rect x={x + 8} y={y + 12} width="22" height="4" rx="2" fill={INK} />
      {Array.from({ length: lines }).map((_, i) => (
        <rect key={i} x={x + 8} y={y + 22 + i * 8} width={i === lines - 1 ? 16 : 28} height="3.5" rx="1.75" fill={LINE} />
      ))}
      <circle cx={x + 22} cy={y + 2} r="4.5" fill={SIGNAL} />
    </g>
  );
}

function SearchScene() {
  return (
    <>
      <Note x={42} y={30} rotate={-6} />
      <Note x={78} y={26} rotate={5} />
      <circle cx="104" cy="70" r="17" fill="#fff" fillOpacity="0.6" stroke={INK} strokeWidth="5" />
      <path d="M116 83l14 14" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    </>
  );
}

function InboxScene() {
  return (
    <>
      <Note x={58} y={14} rotate={-4} lines={2} />
      <path d="M36 66l12-22h64l12 22v26a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M36 66h26l6 10h24l6-10h26" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    </>
  );
}

function BookmarkScene() {
  return (
    <>
      <Note x={44} y={34} rotate={-8} />
      <path d="M86 22h34a3 3 0 0 1 3 3v74l-20-14-20 14V25a3 3 0 0 1 3-3z" fill={SIGNAL} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    </>
  );
}

function BoardScene() {
  return (
    <>
      <rect x="24" y="16" width="112" height="80" rx="8" fill={INK} />
      <Note x={36} y={26} rotate={-5} lines={2} />
      <Note x={82} y={30} rotate={4} lines={2} />
    </>
  );
}
