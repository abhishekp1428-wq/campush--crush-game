const MUTE_KEY = 'campus_crush_games_muted_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean;

  constructor() {
    this.muted = this.readMutedPref();
  }

  private readMutedPref(): boolean {
    try {
      return window.localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
    try {
      window.localStorage.setItem(MUTE_KEY, value ? 'true' : 'false');
    } catch {
      // Ignore storage failures
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public tap(): void {
    this.playTone(520, 0.055, 'triangle', 0.06);
  }

  public pop(): void {
    this.playTone(660, 0.07, 'sine', 0.07);
    this.playTone(880, 0.08, 'sine', 0.05, 0.035);
  }

  public correct(): void {
    this.playTone(587.33, 0.1, 'triangle', 0.08, 0);
    this.playTone(783.99, 0.12, 'triangle', 0.08, 0.07);
    this.playTone(1046.5, 0.18, 'sine', 0.07, 0.14);
  }

  public miss(): void {
    this.playTone(260, 0.12, 'sawtooth', 0.045, 0);
    this.playTone(210, 0.16, 'sawtooth', 0.04, 0.08);
  }

  public hint(): void {
    this.playTone(493.88, 0.09, 'sine', 0.06, 0);
    this.playTone(659.25, 0.12, 'sine', 0.06, 0.08);
  }

  public win(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.08, idx * 0.085);
    });
  }
}

export const soundEngine = new SoundEngine();
