import { describe, expect, it, vi } from 'vitest';
import { VoiceEngine } from '../voiceEngine';

describe('VoiceEngine', () => {
  it('falls back to speechSynthesis when clip playback fails', async () => {
    const spoken: string[] = [];
    const engine = new VoiceEngine({
      playClip: vi.fn().mockRejectedValue(new Error('missing clip')),
      speakTts: (text) => {
        spoken.push(text);
      },
      cancelTts: () => {},
    });

    await engine.speakWord('apple', 'apple');
    expect(spoken).toEqual(['apple']);
  });

  it('plays sequential audio clips without invoking TTS when clips succeed', async () => {
    const played: string[] = [];
    const speakTts = vi.fn();
    const engine = new VoiceEngine({
      playClip: async (key) => {
        played.push(key);
      },
      speakTts,
      cancelTts: () => {},
    });

    await engine.speakSequence(['the_cat', 'is_sleeping', 'on_the_bed'], 'The cat is sleeping on the bed!');
    expect(played).toEqual(['the_cat', 'is_sleeping', 'on_the_bed']);
    expect(speakTts).not.toHaveBeenCalled();
  });

  it('does not speak when disabled', async () => {
    const speakTts = vi.fn();
    const engine = new VoiceEngine({
      playClip: vi.fn(),
      speakTts,
      cancelTts: () => {},
    });
    engine.setEnabled(false);
    await engine.speakText('Hello');
    expect(speakTts).not.toHaveBeenCalled();
  });

  it('stops active sequence playback and cancels TTS when stop is called', async () => {
    const played: string[] = [];
    const cancelTts = vi.fn();
    const speakTts = vi.fn();
    let engine: VoiceEngine;
    engine = new VoiceEngine({
      playClip: async (key) => {
        played.push(key);
        engine.stop();
      },
      speakTts,
      cancelTts,
    });

    await engine.speakSequence(['the_cat', 'is_sleeping', 'on_the_bed'], 'The cat is sleeping on the bed!');
    expect(played).toEqual(['the_cat']);
    expect(cancelTts).toHaveBeenCalled();
    expect(speakTts).not.toHaveBeenCalled();
  });
});
