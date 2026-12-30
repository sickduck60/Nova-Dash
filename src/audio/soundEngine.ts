import { ytPlayables } from '../sdk/ytPlayables';

/**
 * Zero-dependency Web Audio API procedural sound synthesizer.
 * Avoids external audio asset downloads and respects ytgame.system audio/pause state.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private userMuted = false;
  private platformEnabled = true;
  private gestureHooked = false;

  public init(userMuted: boolean): void {
    this.userMuted = userMuted;
    this.platformEnabled = ytPlayables.isAudioEnabled();

    ytPlayables.onAudioChange((enabled) => {
      this.platformEnabled = enabled;
      this.syncContextState();
    });

    ytPlayables.onPauseChange((paused) => {
      if (paused) {
        this.ctx?.suspend().catch(() => {});
      } else {
        this.syncContextState();
      }
    });

    if (!this.gestureHooked && typeof window !== 'undefined') {
      this.gestureHooked = true;
      const unlockOnGesture = () => {
        this.unlock();
      };
      window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
      window.addEventListener('touchstart', unlockOnGesture, { passive: true });
      window.addEventListener('keydown', unlockOnGesture, { passive: true });
    }
  }

  public setUserMuted(muted: boolean): void {
    this.userMuted = muted;
    this.syncContextState();
  }

  public isMuted(): boolean {
    return this.userMuted || !this.platformEnabled;
  }

  public unlock(): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // Play a silent 1-sample buffer to satisfy strict mobile browser unlock policies
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore if context is not ready yet
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
    compressor.knee.setValueAtTime(18, this.ctx.currentTime);
    compressor.ratio.setValueAtTime(6, this.ctx.currentTime);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.65, this.ctx.currentTime);

    this.masterGain.connect(compressor);
    compressor.connect(this.ctx.destination);
    return this.ctx;
  }

  private syncContextState(): void {
    if (!this.ctx) return;
    if (this.isMuted()) {
      this.ctx.suspend().catch(() => {});
    } else {
      this.ctx.resume().catch(() => {});
    }
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number
  ): void {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (!this.isMuted()) {
            this.scheduleTone(ctx, freqStart, freqEnd, duration, type, gainPeak);
          }
        })
        .catch(() => {});
      return;
    }

    this.scheduleTone(ctx, freqStart, freqEnd, duration, type, gainPeak);
  }

  private scheduleTone(
    ctx: AudioContext,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number
  ): void {
    const dest = this.masterGain ?? ctx.destination;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playShoot(): void {
    this.tone(760, 240, 0.075, 'triangle', 0.22);
  }

  public playHit(): void {
    this.tone(280, 95, 0.1, 'sawtooth', 0.26);
  }

  public playExplosion(): void {
    this.tone(190, 42, 0.24, 'sawtooth', 0.42);
  }

  public playCoin(): void {
    this.tone(920, 1420, 0.11, 'sine', 0.34);
  }

  public playDamage(): void {
    this.tone(175, 52, 0.3, 'square', 0.45);
  }

  public playClick(): void {
    this.tone(560, 760, 0.06, 'sine', 0.28);
  }

  public playLevelClear(): void {
    if (this.isMuted()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.tone(freq, freq * 1.03, 0.18, 'triangle', 0.32);
      }, idx * 80);
    });
  }

  public playRewardEarned(): void {
    if (this.isMuted()) return;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.tone(freq, freq * 1.04, 0.2, 'sine', 0.35);
      }, idx * 70);
    });
  }
}

export const soundEngine = new SoundEngine();
