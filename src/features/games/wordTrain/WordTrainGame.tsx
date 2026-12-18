import { useState } from 'react';
import { getAllWords, getTrainBlocks } from '../../../curriculum/curriculumRepository';
import { validateWordTrain } from '../../../curriculum/wordTrainValidator';
import { isSillyModeAvailable } from '../../../state/progressReducer';
import { useGame } from '../../../state/GameContext';
import { useDeviceClass } from '../../../core/layout/SafePlayStage';
import type { IslandId, SentenceSlotRole, WordTrainBlock } from '../../../curriculum/types';
import { StorybookButton } from '../../../shared/components/StorybookButton';
import { StarBurstOverlay } from '../../../shared/components/StarBurstOverlay';
import { LiveSentenceStage } from './LiveSentenceStage';
import { sfxEngine } from '../../../core/audio/sfxEngine';
import { voiceEngine } from '../../../core/audio/voiceEngine';

const KNOWN_WORD_IDS = new Set(getAllWords().map((w) => w.id));

interface SlotColumnProps {
  blocks: WordTrainBlock[];
  selected?: WordTrainBlock;
  bgColor: string;
  highlighted: boolean;
  touchClass: string;
  onPick: (block: WordTrainBlock) => void;
}

function SlotColumn({
  blocks,
  selected,
  bgColor,
  highlighted,
  touchClass,
  onPick,
}: SlotColumnProps) {
  return (
    <div
      style={{ backgroundColor: bgColor }}
      className={`p-2 rounded-2xl border-2 border-[#382C4E] flex flex-wrap gap-1.5 ${
        highlighted ? 'ring-4 ring-[#FFD166]' : ''
      }`}
    >
      {blocks.map((block) => (
        <button
          key={block.id}
          type="button"
          data-testid={`train-block-${block.id}`}
          onClick={() => {
            onPick(block);
            void voiceEngine.speakWord(block.audioKey, block.text);
          }}
          className={`${touchClass} px-3 py-2 rounded-xl border-2 border-[#382C4E] font-extrabold text-sm ${
            selected?.id === block.id ? 'bg-[#FFE066]' : 'bg-white'
          }`}
        >
          {block.text}
        </button>
      ))}
    </div>
  );
}

/** Color-coded grammar train builder with magnetic agreement feedback and Silly Mode. */
export function WordTrainGame({
  islandId,
  onBack,
}: {
  islandId: IslandId;
  onBack: () => void;
}) {
  const { state, dispatch } = useGame();
  const deviceClass = useDeviceClass();
  const touchClass =
    deviceClass === 'expanded' ? 'min-h-[72px] min-w-[72px]' : 'min-h-[56px] min-w-[56px]';

  const sillyUnlocked = isSillyModeAvailable(state, islandId);
  const sillyActive = sillyUnlocked && state.sillyModeEnabled;
  const blocks = getTrainBlocks(islandId, sillyActive);

  const [subject, setSubject] = useState<WordTrainBlock | undefined>();
  const [verb, setVerb] = useState<WordTrainBlock | undefined>();
  const [complement, setComplement] = useState<WordTrainBlock | undefined>();
  const [activeSentence, setActiveSentence] = useState('');
  const [hintRole, setHintRole] = useState<SentenceSlotRole | null>(null);
  const [builtCount, setBuiltCount] = useState(0);
  const [doneStars, setDoneStars] = useState<number | null>(null);

  const slots: Array<{
    role: SentenceSlotRole;
    items: WordTrainBlock[];
    selected?: WordTrainBlock;
    bgColor: string;
    onPick: (block: WordTrainBlock) => void;
  }> = [
    {
      role: 'subject',
      items: blocks.filter((b) => b.role === 'subject'),
      selected: subject,
      bgColor: '#BDE6F9',
      onPick: setSubject,
    },
    {
      role: 'verb',
      items: blocks.filter((b) => b.role === 'verb'),
      selected: verb,
      bgColor: '#FFD8A8',
      onPick: setVerb,
    },
    {
      role: 'complement',
      items: blocks.filter((b) => b.role === 'complement'),
      selected: complement,
      bgColor: '#B7E4C7',
      onPick: setComplement,
    },
  ];

  const handleGo = () => {
    const check = validateWordTrain({ subject, verb, complement }, sillyActive);
    if (!check.valid) {
      sfxEngine.play('boing');
      setHintRole(check.suggestedHintRole ?? 'verb');
      return;
    }

    setHintRole(null);
    setActiveSentence(check.sentence);
    sfxEngine.play('whistle');
    void voiceEngine.speakSequence(
      [subject!.audioKey, verb!.audioKey, complement!.audioKey],
      check.sentence
    );

    for (const wordId of [subject?.actorId, complement?.propId]) {
      if (wordId && KNOWN_WORD_IDS.has(wordId)) {
        dispatch({
          type: 'RECORD_WORD_RESULT',
          wordId,
          isCorrect: true,
          firstTry: true,
          assisted: false,
          gameKind: 'word-train',
          skillTag: 'grammar',
        });
      }
    }

    const nextCount = builtCount + 1;
    setBuiltCount(nextCount);
    if (nextCount >= 3) {
      dispatch({ type: 'COMPLETE_WORD_TRAIN', islandId });
      dispatch({ type: 'ADD_STARS', amount: 4 });
      sfxEngine.play('fanfare');
      setDoneStars(4);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-2 relative">
      <div className="flex items-center justify-between gap-2">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>

        <div className="font-black text-lg">🚂 {builtCount} / 3</div>

        <StorybookButton
          color={sillyActive ? '#FFB5E8' : '#FFFFFF'}
          disabled={!sillyUnlocked}
          onClick={() => dispatch({ type: 'SET_SILLY_MODE', enabled: !state.sillyModeEnabled })}
        >
          <span>{sillyUnlocked ? `🤡 Silly: ${sillyActive ? 'ON' : 'OFF'}` : '🤡 🔒'}</span>
        </StorybookButton>
      </div>

      <LiveSentenceStage
        subject={subject}
        verb={verb}
        complement={complement}
        sentence={activeSentence}
      />

      {hintRole && (
        <div data-testid="train-bounce-hint" className="text-center text-sm font-black text-[#FF6B6B]">
          Oops! Match the glowing car!
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {slots.map((slot) => (
          <SlotColumn
            key={slot.role}
            blocks={slot.items}
            selected={slot.selected}
            bgColor={slot.bgColor}
            highlighted={hintRole === slot.role}
            touchClass={touchClass}
            onPick={slot.onPick}
          />
        ))}
      </div>

      <div className="flex justify-center">
        <StorybookButton color="#69DB7C" onClick={handleGo}>
          <span data-testid="train-go-btn" className="text-lg">
            🚂 Chug Chug!
          </span>
        </StorybookButton>
      </div>

      {doneStars !== null && <StarBurstOverlay starsEarned={doneStars} onContinue={onBack} />}
    </div>
  );
}
