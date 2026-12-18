import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { clampNormalized, usePointerDrag } from '../hooks/usePointerDrag';
import { CharacterIllustration, WordIllustration } from '../art/WordIllustration';
import { AnimatedHandHint } from '../components/AnimatedHandHint';
import { StorybookButton } from '../components/StorybookButton';
import { StarBurstOverlay } from '../components/StarBurstOverlay';
import { WarmIntroCard } from '../components/WarmIntroCard';
import { getAllWords } from '../../curriculum/curriculumRepository';
import { sfxEngine } from '../../core/audio/sfxEngine';
import { voiceEngine } from '../../core/audio/voiceEngine';

describe('clampNormalized', () => {
  it('clamps coordinates inside safe margin bounds', () => {
    expect(clampNormalized(-0.2, 1.5, 0.08)).toEqual({ x: 0.08, y: 0.92 });
    expect(clampNormalized(0.5, 0.6, 0.08)).toEqual({ x: 0.5, y: 0.6 });
  });
});

describe('WordIllustration', () => {
  it('renders an SVG illustration for every word in the 60-word curriculum', () => {
    for (const word of getAllWords()) {
      const { unmount } = render(<WordIllustration wordId={word.id} />);
      expect(screen.getByTestId(`art-${word.id}`)).toBeInTheDocument();
      unmount();
    }
  });

  it('applies silhouette styling when silhouette is true', () => {
    render(<WordIllustration wordId="apple" silhouette />);
    const svg = screen.getByTestId('art-apple');
    expect(svg).toHaveClass('brightness-0', 'opacity-25');
  });
});

describe('CharacterIllustration', () => {
  it('renders all supported characters and moods', () => {
    const characters = ['monster', 'fox', 'dino', 'owl', 'monkey', 'cat', 'frog', 'elephant'] as const;
    const moods = ['happy', 'idle', 'silly', 'burp'] as const;

    for (const id of characters) {
      for (const mood of moods) {
        const { unmount } = render(<CharacterIllustration id={id} mood={mood} />);
        expect(screen.getByTestId(`char-${id}`)).toBeInTheDocument();
        unmount();
      }
    }
  });
});

describe('usePointerDrag', () => {
  function DragHarness({
    onDragStart,
    onDragMove,
    onDragEnd,
  }: {
    onDragStart?: (x: number, y: number) => void;
    onDragMove?: (x: number, y: number) => void;
    onDragEnd?: (x: number, y: number) => void;
  }) {
    const { offset, isDragging, handlers } = usePointerDrag({
      onDragStart,
      onDragMove,
      onDragEnd,
    });
    return (
      <div
        data-testid="drag-target"
        data-dragging={String(isDragging)}
        data-offset={`${offset.x},${offset.y}`}
        {...handlers}
      />
    );
  }

  function dispatchPointer(
    el: HTMLElement,
    type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
    props: { pointerId: number; clientX?: number; clientY?: number }
  ) {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, props);
    fireEvent(el, event);
  }

  it('tracks drag offset with pointer capture and resets on pointer up', () => {
    const onDragStart = vi.fn();
    const onDragMove = vi.fn();
    const onDragEnd = vi.fn();

    render(
      <DragHarness
        onDragStart={onDragStart}
        onDragMove={onDragMove}
        onDragEnd={onDragEnd}
      />
    );

    const el = screen.getByTestId('drag-target');
    const setPointerCapture = vi.fn();
    el.setPointerCapture = setPointerCapture;

    dispatchPointer(el, 'pointerdown', { pointerId: 1, clientX: 100, clientY: 120 });
    expect(setPointerCapture).toHaveBeenCalledWith(1);
    expect(el).toHaveAttribute('data-dragging', 'true');
    expect(onDragStart).toHaveBeenCalledWith(100, 120);

    // Ignores events from a different pointerId
    dispatchPointer(el, 'pointermove', { pointerId: 99, clientX: 200, clientY: 200 });
    expect(el).toHaveAttribute('data-offset', '0,0');

    dispatchPointer(el, 'pointermove', { pointerId: 1, clientX: 145, clientY: 95 });
    expect(el).toHaveAttribute('data-offset', '45,-25');
    expect(onDragMove).toHaveBeenCalledWith(145, 95);

    dispatchPointer(el, 'pointerup', { pointerId: 1, clientX: 150, clientY: 100 });
    expect(el).toHaveAttribute('data-dragging', 'false');
    expect(el).toHaveAttribute('data-offset', '0,0');
    expect(onDragEnd).toHaveBeenCalledWith(150, 100);
  });

  it('resets state on pointer cancel', () => {
    render(<DragHarness />);
    const el = screen.getByTestId('drag-target');
    el.setPointerCapture = vi.fn();

    dispatchPointer(el, 'pointerdown', { pointerId: 2, clientX: 20, clientY: 30 });
    dispatchPointer(el, 'pointermove', { pointerId: 2, clientX: 40, clientY: 50 });
    expect(el).toHaveAttribute('data-dragging', 'true');

    dispatchPointer(el, 'pointercancel', { pointerId: 2 });
    expect(el).toHaveAttribute('data-dragging', 'false');
    expect(el).toHaveAttribute('data-offset', '0,0');
  });
});

describe('Shared kid-friendly widgets', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders AnimatedHandHint only when visible', () => {
    const { rerender } = render(<AnimatedHandHint visible={false} />);
    expect(screen.queryByTestId('animated-hand-hint')).not.toBeInTheDocument();

    rerender(<AnimatedHandHint visible={true} />);
    expect(screen.getByTestId('animated-hand-hint')).toBeInTheDocument();
  });

  it('renders StorybookButton and plays tap sfx on click', () => {
    const tapSpy = vi.spyOn(sfxEngine, 'play').mockImplementation(() => {});
    const onClick = vi.fn();

    render(
      <StorybookButton onClick={onClick} ariaLabel="Play sound">
        <span>Tap Me</span>
      </StorybookButton>
    );

    const btn = screen.getByRole('button', { name: 'Play sound' });
    fireEvent.click(btn);
    expect(tapSpy).toHaveBeenCalledWith('tap');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders StarBurstOverlay and handles continue', () => {
    const onContinue = vi.fn();
    render(<StarBurstOverlay starsEarned={3} onContinue={onContinue} />);

    expect(screen.getByTestId('round-summary')).toBeInTheDocument();
    expect(screen.getByText('Great Job!')).toBeInTheDocument();
    expect(screen.getAllByText('⭐')).toHaveLength(3);

    fireEvent.click(screen.getByText('Back to Map'));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('renders WarmIntroCard, speaks word on mount, and triggers onReady', () => {
    const speakSpy = vi.spyOn(voiceEngine, 'speakWord').mockResolvedValue();
    const onReady = vi.fn();
    const apple = getAllWords().find((w) => w.id === 'apple')!;

    render(<WarmIntroCard word={apple} onReady={onReady} />);

    expect(screen.getByTestId('warm-intro-card')).toBeInTheDocument();
    expect(screen.getByTestId('art-apple')).toBeInTheDocument();
    expect(screen.getByText('apple')).toBeInTheDocument();
    expect(speakSpy).toHaveBeenCalledWith(apple.audioKey, apple.word);

    fireEvent.click(screen.getByTestId('warm-intro-go'));
    expect(onReady).toHaveBeenCalledTimes(1);
  });
});
