export type SfxKind = 'pop' | 'chime' | 'boing' | 'whistle' | 'fanfare' | 'burp' | 'tap';

export class SfxEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  play(kind: SfxKind) {
    if (!this.enabled) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    const playTone = (freqStart: number, freqEnd: number, dur: number, type: OscillatorType, delay = 0, gainMax = 0.14) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + dur);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(gainMax, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (kind) {
      case 'tap':
        playTone(520, 620, 0.07, 'sine');
        break;
      case 'pop':
        playTone(380, 920, 0.11, 'sine');
        break;
      case 'chime':
        playTone(523.25, 659.25, 0.14, 'triangle', 0);
        playTone(783.99, 1046.5, 0.2, 'triangle', 0.09);
        break;
      case 'boing':
        playTone(220, 440, 0.18, 'sine');
        playTone(440, 180, 0.18, 'sine', 0.12);
        break;
      case 'whistle':
        playTone(660, 880, 0.2, 'triangle', 0);
        playTone(784, 1046, 0.25, 'triangle', 0.18);
        break;
      case 'fanfare':
        playTone(523.25, 523.25, 0.12, 'triangle', 0);
        playTone(659.25, 659.25, 0.12, 'triangle', 0.12);
        playTone(783.99, 1046.5, 0.35, 'triangle', 0.24);
        break;
      case 'burp':
        playTone(150, 85, 0.24, 'sawtooth', 0, 0.08);
        break;
    }
  }
}

export const sfxEngine = new SfxEngine();
