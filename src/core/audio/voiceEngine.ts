export interface VoiceBackend {
  playClip: (audioKey: string, isCancelled: () => boolean) => Promise<void>;
  speakTts: (text: string) => void;
  cancelTts: () => void;
}

function defaultPlayClip(audioKey: string, isCancelled: () => boolean): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof Audio === 'undefined') {
      reject(new Error('Audio API unavailable'));
      return;
    }
    const audio = new Audio(`/audio/en/${audioKey}.m4a`);
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      audio.pause();
      if (ok) resolve();
      else reject(new Error(`Clip failed: ${audioKey}`));
    };
    const timer = window.setInterval(() => {
      if (isCancelled()) {
        window.clearInterval(timer);
        finish(true);
      }
    }, 50);
    audio.onended = () => {
      window.clearInterval(timer);
      finish(true);
    };
    audio.onerror = () => {
      window.clearInterval(timer);
      finish(false);
    };
    audio.play().catch(() => {
      window.clearInterval(timer);
      finish(false);
    });
  });
}

function defaultSpeakTts(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.88;
    utter.pitch = 1.12;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful silent fallback
  }
}

function defaultCancelTts() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export class VoiceEngine {
  private backend: VoiceBackend;
  private enabled = true;
  private generation = 0;

  constructor(backend?: VoiceBackend) {
    this.backend = backend ?? {
      playClip: defaultPlayClip,
      speakTts: defaultSpeakTts,
      cancelTts: defaultCancelTts,
    };
  }

  unlock() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // Ignore
      }
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) this.stop();
  }

  stop() {
    this.generation += 1;
    this.backend.cancelTts();
  }

  async speakWord(audioKey: string, fallbackText: string): Promise<void> {
    return this.speakSequence([audioKey], fallbackText);
  }

  async speakSequence(audioKeys: string[], fallbackText: string): Promise<void> {
    if (!this.enabled) return;
    const token = ++this.generation;
    const isCancelled = () => token !== this.generation || !this.enabled;
    this.backend.cancelTts();

    try {
      for (const key of audioKeys) {
        if (isCancelled()) return;
        await this.backend.playClip(key, isCancelled);
      }
    } catch {
      if (!isCancelled()) {
        this.backend.speakTts(fallbackText);
      }
    }
  }

  async speakText(text: string): Promise<void> {
    if (!this.enabled) return;
    this.generation += 1;
    this.backend.speakTts(text);
  }
}

export const voiceEngine = new VoiceEngine();
