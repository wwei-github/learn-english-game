/** Renders an animated zero-text hand onboarding hint when visible. */
export function AnimatedHandHint({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div
      data-testid="animated-hand-hint"
      className="pointer-events-none select-none animate-hand-guide drop-shadow-md"
      aria-hidden="true"
    >
      <svg width="56" height="56" viewBox="0 0 64 64">
        <circle cx="24" cy="22" r="14" fill="#FFD166" opacity="0.55" />
        <path
          d="M24 14 C24 10 30 10 30 14 L30 30 L34 28 C37 27 40 29 40 32 L40 34 C43 33 46 35 46 38 L46 46 C46 54 39 58 31 58 C23 58 18 52 16 44 L13 35 C12 31 16 29 19 32 L24 37 Z"
          fill="#FFFFFF"
          stroke="#382C4E"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
