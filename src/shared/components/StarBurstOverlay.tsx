import { StorybookButton } from './StorybookButton';

/** Celebratory round-complete overlay displaying earned stars and continue action. */
export function StarBurstOverlay({
  starsEarned,
  onContinue,
}: {
  starsEarned: number;
  onContinue: () => void;
}) {
  return (
    <div
      data-testid="round-summary"
      className="absolute inset-0 z-40 bg-[#382C4E]/45 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-[#FFF9EC] border-4 border-[#382C4E] rounded-[36px] px-10 py-8 shadow-xl flex flex-col items-center gap-5 max-w-md w-full">
        <div className="flex gap-3">
          {Array.from({ length: starsEarned }).map((_, idx) => (
            <span key={idx} className="text-5xl animate-gentle-bounce">
              ⭐
            </span>
          ))}
        </div>
        <div className="text-3xl font-black text-[#382C4E]">Great Job!</div>
        <StorybookButton color="#69DB7C" onClick={onContinue}>
          <span className="text-xl">Back to Map</span>
        </StorybookButton>
      </div>
    </div>
  );
}
