import { useMemo, useRef, useState } from 'react';
import { getAllFurniture, getAllPets } from '../../curriculum/curriculumRepository';
import { useGame } from '../../state/GameContext';
import { computeSpatialSentence, getNextUnlockableGift } from './treehouseLogic';
import { clampNormalized } from '../../shared/hooks/usePointerDrag';
import { CharacterIllustration, WordIllustration } from '../../shared/art/WordIllustration';
import { StorybookButton } from '../../shared/components/StorybookButton';
import { sfxEngine } from '../../core/audio/sfxEngine';
import { voiceEngine } from '../../core/audio/voiceEngine';

const FURNITURE_TO_WORD: Record<string, string> = {
  'furn-bed': 'bed',
  'furn-chair': 'chair',
  'furn-lamp': 'lamp',
  'furn-sofa': 'sofa',
  'furn-table': 'table',
  'furn-rug': 'rug',
};

/** Interactive treehouse where kids hatch pets, place furniture, and hear English sentences. */
export function TreehouseScreen({ onBack }: { onBack: () => void }) {
  const { state, dispatch } = useGame();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [spokenBanner, setSpokenBanner] = useState('Tap or drag to play!');

  const pets = getAllPets();
  const furniture = getAllFurniture();
  const nextGift = getNextUnlockableGift(state);
  const canOpenGift =
    nextGift !== null && (state.parentUnlockAll || state.totalStars >= nextGift.starCost);

  const visibleItems = useMemo(() => {
    const base = state.treehouseLayout.filter((item) => {
      if (state.parentUnlockAll) return true;
      return item.kind === 'pet'
        ? state.unlockedPets.includes(item.itemId)
        : state.unlockedFurniture.includes(item.itemId);
    });
    if (!state.parentUnlockAll) return base;

    const existingIds = new Set(base.map((b) => b.itemId));
    const extras = [
      ...furniture
        .filter((f) => !existingIds.has(f.id))
        .map((f, idx) => ({
          itemId: f.id,
          kind: 'furniture' as const,
          x: 0.16 + (idx % 4) * 0.2,
          y: 0.65,
        })),
      ...pets
        .filter((p) => !existingIds.has(p.id))
        .map((p, idx) => ({
          itemId: p.id,
          kind: 'pet' as const,
          x: 0.25 + idx * 0.25,
          y: 0.35,
        })),
    ];
    return [...base, ...extras];
  }, [state.treehouseLayout, state.parentUnlockAll, state.unlockedPets, state.unlockedFurniture, furniture, pets]);

  const handleMove = (itemId: string, clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const norm = clampNormalized(
      (clientX - rect.left) / rect.width,
      (clientY - rect.top) / rect.height,
      0.1
    );
    const hasItem = state.treehouseLayout.some((p) => p.itemId === itemId);
    const updated = hasItem
      ? state.treehouseLayout.map((p) =>
          p.itemId === itemId ? { ...p, x: norm.x, y: norm.y } : p
        )
      : [
          ...state.treehouseLayout,
          {
            itemId,
            kind: (itemId.startsWith('pet-') ? 'pet' : 'furniture') as 'pet' | 'furniture',
            x: norm.x,
            y: norm.y,
          },
        ];
    dispatch({ type: 'UPDATE_TREEHOUSE_LAYOUT', layout: updated });
  };

  const handleRelease = (itemId: string) => {
    activePointerRef.current = null;
    setDraggingId(null);
    const item = visibleItems.find((p) => p.itemId === itemId);
    if (!item) return;

    if (item.kind === 'pet') {
      const petDef = pets.find((p) => p.id === itemId);
      const sentence = computeSpatialSentence(
        `The ${petDef?.species ?? 'pet'}`,
        { x: item.x, y: item.y },
        visibleItems,
        furniture
      );
      setSpokenBanner(sentence);
      void voiceEngine.speakText(sentence);
    } else {
      const furnDef = furniture.find((f) => f.id === itemId);
      if (furnDef) {
        setSpokenBanner(furnDef.phrase);
        void voiceEngine.speakWord(furnDef.audioKey, furnDef.phrase);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-2 relative">
      <div className="flex items-center justify-between gap-2">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>
        <div
          data-testid="treehouse-banner"
          className="px-4 py-2 rounded-full bg-white border-[3px] border-[#382C4E] font-black text-base"
        >
          {spokenBanner}
        </div>
        {nextGift && (
          <StorybookButton
            color={canOpenGift ? '#69DB7C' : '#FFFFFF'}
            disabled={!canOpenGift}
            onClick={() => {
              sfxEngine.play('fanfare');
              if (nextGift.kind === 'pet') dispatch({ type: 'UNLOCK_PET', petId: nextGift.id });
              else dispatch({ type: 'UNLOCK_FURNITURE', furnitureId: nextGift.id });
              setSpokenBanner(`Yay! ${nextGift.name}!`);
              void voiceEngine.speakText(nextGift.name);
            }}
          >
            <span data-testid="treehouse-gift-btn">🎁 {nextGift.starCost} ⭐</span>
          </StorybookButton>
        )}
      </div>

      <div
        ref={stageRef}
        data-testid="treehouse-stage"
        className="flex-1 rounded-[32px] border-4 border-[#382C4E] bg-gradient-to-b from-[#FFF3D6] to-[#E6CCB2] relative overflow-hidden"
      >
        {visibleItems.map((item) => {
          const isDragging = draggingId === item.itemId;
          return (
            <div
              key={item.itemId}
              style={{
                left: `${item.x * 100}%`,
                top: `${item.y * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
              onPointerDown={(e) => {
                if (activePointerRef.current !== null) return;
                activePointerRef.current = e.pointerId;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                setDraggingId(item.itemId);
              }}
              onPointerMove={(e) => {
                if (isDragging && activePointerRef.current === e.pointerId) {
                  handleMove(item.itemId, e.clientX, e.clientY);
                }
              }}
              onPointerUp={(e) => {
                if (activePointerRef.current === e.pointerId) {
                  handleRelease(item.itemId);
                }
              }}
              onPointerCancel={() => {
                activePointerRef.current = null;
                setDraggingId(null);
              }}
              className={`absolute cursor-grab active:cursor-grabbing ${
                isDragging ? 'scale-110 z-20' : 'z-10'
              }`}
            >
              {item.kind === 'pet' ? (
                <CharacterIllustration id={item.itemId} mood="happy" size={88} />
              ) : (
                <WordIllustration
                  wordId={FURNITURE_TO_WORD[item.itemId] ?? 'bed'}
                  size={92}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
