import { CharacterIllustration, WordIllustration } from '../../../shared/art/WordIllustration';
import type { WordTrainBlock } from '../../../curriculum/types';

/** Renders the live acted-out scene for the assembled WordTrain sentence. */
export function LiveSentenceStage({
  subject,
  verb,
  complement,
  sentence,
}: {
  subject?: WordTrainBlock;
  verb?: WordTrainBlock;
  complement?: WordTrainBlock;
  sentence: string;
}) {
  const actorId = subject?.actorId ?? 'cat';
  const propId = complement?.propId ?? 'bed';
  const isSilly = Boolean(subject?.isSillyOk || complement?.isSillyOk);

  return (
    <div
      data-testid="live-sentence-stage"
      className="bg-white/90 border-[3px] border-[#382C4E] rounded-3xl px-5 py-3 flex items-center justify-between gap-4 min-h-[112px]"
    >
      <div className="flex items-center gap-3">
        <div className={verb?.verbKind === 'action-jump' ? 'animate-gentle-bounce' : ''}>
          <CharacterIllustration id={actorId} mood={isSilly ? 'silly' : 'happy'} size={76} />
        </div>
        <span className="text-xl font-black text-[#FF8A7A]">
          {complement?.preposition === 'under' ? '⬇️' : complement?.preposition === 'in' ? '📦' : '➡️'}
        </span>
        <WordIllustration wordId={propId} size={68} />
      </div>
      <div className="text-xl font-black text-right flex-1">
        {sentence || 'Build a train!'}
      </div>
    </div>
  );
}
